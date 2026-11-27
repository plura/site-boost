/*
 * GitHub sign-in for the content editor (/admin, Sveltia CMS), through a GitHub App installed on this repository only.
 * GET /api/auth sends the popup to GitHub, GET /api/callback swaps the code for a token and hands it to the editor
 * window, POST /api/auth renews an expired token (GitHub App tokens last 8 hours); the client secret never leaves here.
 *
 * Adapted from sveltia-cms-auth (MIT, Copyright (c) 2026 Kohei Yoshino, github.com/sveltia/sveltia-cms-auth). The editor
 * is served from this Worker's own origin, so that origin is the only one trusted, instead of an ALLOWED_DOMAINS list.
 */

export interface AuthEnv {
  /** GitHub App client ID (wrangler.jsonc vars). */
  GITHUB_CLIENT_ID?: string;
  /** GitHub App client secret (secret). */
  GITHUB_CLIENT_SECRET?: string;
}

const PROVIDER = 'github';
const CSRF_COOKIE = /\bcsrf-token=github_([0-9a-f]{32})\b/;
const COOKIE_ATTRIBUTES = 'HttpOnly; Path=/api/; SameSite=Lax; Secure';

/* codes the editor translates on its sign-in screen; the text is the fallback */
const ERRORS = {
  UNSUPPORTED_BACKEND: 'Your Git backend is not supported by the authenticator.',
  MISCONFIGURED_CLIENT: 'GitHub App client ID or secret is not configured.',
  AUTH_CODE_REQUEST_FAILED: 'Failed to receive an authorization code. Please try again later.',
  CSRF_DETECTED: 'Potential CSRF attack detected. Authentication flow aborted.',
  TOKEN_REQUEST_FAILED: 'Failed to request an access token. Please try again later.',
  MALFORMED_RESPONSE: 'Server responded with malformed data. Please try again later.'
};
type ErrorCode = keyof typeof ERRORS;

/** @param value Any JSON value. @returns A JavaScript literal safe inside an inline script. */
const serialize = (value: unknown): string => JSON.stringify(value ?? null).replaceAll('<', '\\u003c');

/**
 * The popup page: answers the editor's handshake with the result, only when the editor is on this origin.
 * @param result Token (and refresh token) on success, or the error.
 * @returns HTML response; it also deletes the CSRF cookie.
 */
function popup(result: { token?: string; refreshToken?: string; error?: string; errorCode?: ErrorCode }): Response {
  const state = result.error ? 'error' : 'success';
  const message = `authorization:${PROVIDER}:${state}:${JSON.stringify({ provider: PROVIDER, ...result })}`;
  const html = `<!doctype html><html><body><script>
    (() => {
      const handshake = ${serialize(`authorizing:${PROVIDER}`)};
      window.addEventListener('message', ({ data, origin }) => {
        if (data === handshake && origin === location.origin) window.opener?.postMessage(${serialize(message)}, origin);
      });
      window.opener?.postMessage(handshake, location.origin);
    })();
  </script></body></html>`;
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html;charset=UTF-8',
      'Cache-Control': 'no-store',
      'Set-Cookie': `csrf-token=deleted; Max-Age=0; ${COOKIE_ATTRIBUTES}`
    }
  });
}

/** @param code Error code. @returns The popup reporting it. */
const fail = (code: ErrorCode): Response => popup({ error: ERRORS[code], errorCode: code });

/** @param env Bindings. @returns Whether both app credentials are set. */
const configured = (env: AuthEnv): boolean => !!env.GITHUB_CLIENT_ID && !!env.GITHUB_CLIENT_SECRET;

/**
 * Asks GitHub for a user token, adding the app credentials.
 * @param params `code`, or `grant_type` and `refresh_token`.
 * @param env Bindings.
 * @returns GitHub's response, or undefined if the request failed.
 */
async function requestToken(params: Record<string, string>, env: AuthEnv): Promise<Response | undefined> {
  try {
    return await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...params, client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET })
    });
  } catch {
    return undefined;
  }
}

/**
 * First step: redirects the popup to GitHub with a CSRF token, also kept in a 10-minute cookie.
 * @param request Incoming request.
 * @param env Bindings.
 * @returns Redirect, or the popup with an error.
 */
function start(request: Request, env: AuthEnv): Response {
  if (new URL(request.url).searchParams.get('provider') !== PROVIDER) return fail('UNSUPPORTED_BACKEND');
  if (!configured(env)) return fail('MISCONFIGURED_CLIENT');
  const csrf = crypto.randomUUID().replaceAll('-', '');
  const params = new URLSearchParams({ client_id: env.GITHUB_CLIENT_ID!, state: csrf });
  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://github.com/login/oauth/authorize?${params}`,
      'Set-Cookie': `csrf-token=${PROVIDER}_${csrf}; Max-Age=600; ${COOKIE_ATTRIBUTES}`
    }
  });
}

/**
 * Second step: checks the CSRF token and swaps GitHub's code for a user token.
 * @param request Incoming request (GitHub's redirect).
 * @param env Bindings.
 * @returns The popup with the token or the error.
 */
async function callback(request: Request, env: AuthEnv): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const code = params.get('code');
  const state = params.get('state');
  const csrf = request.headers.get('Cookie')?.match(CSRF_COOKIE)?.[1];
  if (!code || !state) return fail('AUTH_CODE_REQUEST_FAILED');
  if (!csrf || state !== csrf) return fail('CSRF_DETECTED');
  if (!configured(env)) return fail('MISCONFIGURED_CLIENT');
  const response = await requestToken({ code }, env);
  if (!response) return fail('TOKEN_REQUEST_FAILED');
  const result = (await response.json().catch(() => undefined)) as Record<string, string> | undefined;
  if (!result?.access_token && !result?.error) return fail('MALFORMED_RESPONSE');
  // GitHub's own error (e.g. access denied) is passed on as text
  return result.error ? popup({ error: result.error }) : popup({ token: result.access_token, refreshToken: result.refresh_token });
}

/**
 * Renews an expired token; the editor calls it with fetch from this origin.
 * @param request Incoming request with `grant_type` and `refresh_token` as JSON.
 * @param env Bindings.
 * @returns GitHub's JSON as is (it reports a bad refresh token with 200 and `error`), or an error.
 */
async function refresh(request: Request, env: AuthEnv): Promise<Response> {
  const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
  if (request.headers.get('Origin') !== new URL(request.url).origin) return json({ error: 'unsupported_domain' }, 403);
  const params = (await request.json().catch(() => undefined)) as Record<string, unknown> | undefined;
  if (params?.grant_type !== 'refresh_token' || typeof params.refresh_token !== 'string' || !params.refresh_token) {
    return json({ error: 'invalid_request' }, 400);
  }
  if (!configured(env)) return json({ error: 'misconfigured_client' }, 500);
  const response = await requestToken({ grant_type: 'refresh_token', refresh_token: params.refresh_token }, env);
  const result = await response?.json().catch(() => undefined);
  if (!response || !result) return json({ error: 'token_request_failed' }, 502);
  return json(result, response.status);
}

/**
 * Routes the sign-in requests.
 * @param request Incoming request.
 * @param env Bindings.
 * @returns The response, or undefined when the path is not a sign-in route.
 */
export async function cmsAuth(request: Request, env: AuthEnv): Promise<Response | undefined> {
  const { pathname } = new URL(request.url);
  if (pathname === '/api/auth') {
    if (request.method === 'GET') return start(request, env);
    if (request.method === 'POST') return refresh(request, env);
    return new Response(null, { status: 405, headers: { Allow: 'GET, POST' } });
  }
  if (pathname === '/api/callback') return callback(request, env);
  return undefined;
}
