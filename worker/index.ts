/*
 * The site's Worker. Cloudflare serves the static build directly; only /api/* runs this (run_worker_first in
 * wrangler.jsonc). POST /api/contact checks the Turnstile token and e-mails the message to the studio via Resend.
 */

interface Env {
  /** The static build, for paths under /api/ that are not handled here. */
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** Recipient of contact messages. */
  CONTACT_TO: string;
  /** Sender, on a domain verified in Resend. */
  CONTACT_FROM: string;
  /** Resend API key (secret). */
  RESEND_API_KEY?: string;
  /** Turnstile secret key (secret). */
  TURNSTILE_SECRET?: string;
  /** "1" logs messages instead of sending them (local development only). */
  MAIL_DRY_RUN?: string;
}

/** Error codes the form maps to its own messages (ui.ts → contactForm.errors). */
type ContactError = 'invalid' | 'check' | 'failed';

const LIMITS = { name: 200, email: 254, phone: 40, message: 5000, token: 2048 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/**
 * A trimmed text field, '' when missing or a file.
 * @param form Posted form.
 * @param key Field name.
 * @returns The value.
 */
const text = (form: FormData, key: string): string => {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
};

/**
 * Asks Turnstile whether the token is valid (it also expires after 300 s and works once).
 * @param token Token from the widget.
 * @param ip Visitor IP, when known.
 * @param secret Turnstile secret key.
 * @returns True when the check passed.
 */
async function human(token: string, ip: string | null, secret: string): Promise<boolean> {
  if (!token || token.length > LIMITS.token) return false;
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  try {
    const res = await fetch(SITEVERIFY, { method: 'POST', body });
    return ((await res.json()) as { success?: boolean }).success === true;
  } catch {
    return false;
  }
}

/**
 * Handles a contact form post.
 * @param request The POST request (multipart or urlencoded).
 * @param env Bindings, variables and secrets.
 * @returns JSON: { ok: true } or { ok: false, error }.
 */
async function contact(request: Request, env: Env): Promise<Response> {
  const fail = (error: ContactError, status: number): Response => Response.json({ ok: false, error }, { status });

  // only this site's own pages post here
  if (request.headers.get('Origin') !== new URL(request.url).origin) return fail('invalid', 403);
  if (Number(request.headers.get('Content-Length') ?? 0) > 32_000) return fail('invalid', 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail('invalid', 400);
  }
  const name = text(form, 'name');
  const email = text(form, 'email');
  const phone = text(form, 'phone');
  const message = text(form, 'message');
  if (
    !name || name.length > LIMITS.name ||
    !EMAIL.test(email) || email.length > LIMITS.email ||
    phone.length > LIMITS.phone ||
    !message || message.length > LIMITS.message
  ) return fail('invalid', 422);

  if (!env.TURNSTILE_SECRET || !env.CONTACT_TO || !env.CONTACT_FROM) {
    console.error('contact: TURNSTILE_SECRET, CONTACT_TO or CONTACT_FROM is not set');
    return fail('failed', 500);
  }
  if (!(await human(text(form, 'cf-turnstile-response'), request.headers.get('CF-Connecting-IP'), env.TURNSTILE_SECRET))) {
    return fail('check', 403);
  }

  // the page it came from tells the language (/en/) and whether it was a project page
  const lines = [`Nome: ${name}`, `E-mail: ${email}`];
  if (phone) lines.push(`Telefone: ${phone}`);
  lines.push(`Página: ${request.headers.get('Referer') ?? '-'}`, '', message);
  const mail = {
    from: env.CONTACT_FROM,
    to: [env.CONTACT_TO],
    reply_to: email,
    subject: `Mensagem do site: ${name.replace(/\s+/g, ' ')}`,
    text: lines.join('\n')
  };

  if (env.MAIL_DRY_RUN === '1') {
    console.log('contact (dry run):', JSON.stringify(mail, null, 2));
    return Response.json({ ok: true });
  }
  if (!env.RESEND_API_KEY) {
    console.error('contact: RESEND_API_KEY is not set');
    return fail('failed', 500);
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(mail)
  });
  if (!res.ok) {
    console.error('contact: Resend', res.status, await res.text());
    return fail('failed', 502);
  }
  return Response.json({ ok: true });
}

export default {
  /**
   * Routes /api/* requests.
   * @param request Incoming request.
   * @param env Bindings, variables and secrets.
   * @returns The response.
   */
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname === '/api/contact') {
      return request.method === 'POST' ? contact(request, env) : new Response(null, { status: 405, headers: { Allow: 'POST' } });
    }
    return env.ASSETS.fetch(request);
  }
};
