/*
 * The site's Worker. Cloudflare serves the static build directly; only /api/* runs this (run_worker_first in
 * wrangler.jsonc). POST /api/contact checks the rate limit and the Turnstile token, e-mails the message to the
 * studio via Resend, then sends the visitor an automatic reply with a copy, in the language of the page.
 * /api/auth and /api/callback sign the content editor in with GitHub (cms-auth.ts).
 */
import { cmsAuth, type AuthEnv } from './cms-auth';
import templates from './emails/templates';
import { escapeHtml, render } from './render';
import { languages, type Lang } from '../src/i18n/ui';

interface Env extends AuthEnv {
  /** The static build, for paths under /api/ that are not handled here. */
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** Messages per IP per minute (ratelimits in wrangler.jsonc). */
  CONTACT_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> };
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
type ContactError = 'invalid' | 'check' | 'failed' | 'limit';

/** A Resend e-mail. */
interface Mail {
  from: string;
  to: string[];
  reply_to: string;
  subject: string;
  html: string;
  text: string;
}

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
 * Sends one e-mail through Resend, or logs it in a dry run.
 * @param mail The e-mail.
 * @param env Bindings, variables and secrets.
 * @returns True when Resend accepted it.
 */
async function send(mail: Mail, env: Env): Promise<boolean> {
  if (env.MAIL_DRY_RUN === '1') {
    console.log('mail (dry run):', JSON.stringify({ ...mail, html: `${mail.html.length} characters` }, null, 2));
    return true;
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(mail)
  });
  if (!res.ok) console.error('mail: Resend', res.status, await res.text());
  return res.ok;
}

/**
 * Handles a contact form post.
 * @param request The POST request (multipart or urlencoded).
 * @param env Bindings, variables and secrets.
 * @returns JSON: { ok: true } or { ok: false, error }.
 */
async function contact(request: Request, env: Env): Promise<Response> {
  const fail = (error: ContactError, status: number): Response => Response.json({ ok: false, error }, { status });
  const origin = new URL(request.url).origin;

  // only this site's own pages post here
  if (request.headers.get('Origin') !== origin) return fail('invalid', 403);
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
  const lang: Lang = text(form, 'lang') in languages ? (text(form, 'lang') as Lang) : 'pt';
  if (
    !name || name.length > LIMITS.name ||
    !EMAIL.test(email) || email.length > LIMITS.email ||
    phone.length > LIMITS.phone ||
    !message || message.length > LIMITS.message
  ) return fail('invalid', 422);

  // the auto-reply goes to whatever address was typed, so keep anyone from using the form to send mail in bulk
  const ip = request.headers.get('CF-Connecting-IP');
  if (env.CONTACT_LIMIT && !(await env.CONTACT_LIMIT.limit({ key: ip ?? 'unknown' })).success) return fail('limit', 429);

  if (!env.TURNSTILE_SECRET || !env.CONTACT_TO || !env.CONTACT_FROM || (!env.RESEND_API_KEY && env.MAIL_DRY_RUN !== '1')) {
    console.error('contact: TURNSTILE_SECRET, RESEND_API_KEY, CONTACT_TO or CONTACT_FROM is not set');
    return fail('failed', 500);
  }
  if (!(await human(text(form, 'cf-turnstile-response'), ip, env.TURNSTILE_SECRET))) return fail('check', 403);

  // the page it came from tells whether it was a project page; only this site's pages count
  const referer = request.headers.get('Referer') ?? '';
  const page = referer.startsWith(`${origin}/`) ? referer : '';
  const vars = {
    preview: message.replace(/\s+/g, ' ').slice(0, 140),
    name,
    email,
    emailUri: encodeURIComponent(email).replace('%40', '@'),
    phone,
    phoneUri: phone.replace(/[^\d+]/g, ''),
    page,
    message: escapeHtml(message).replace(/\r?\n/g, '<br />')
  };
  const pt = languages.pt;
  const ui = languages[lang];

  const lines = [`${pt.contactForm.name}: ${name}`, `${pt.contactForm.email}: ${email}`];
  if (phone) lines.push(`${pt.contactForm.phone}: ${phone}`);
  if (page) lines.push(`${pt.email.sentFrom}: ${page}`);
  const studio: Mail = {
    from: env.CONTACT_FROM,
    to: [env.CONTACT_TO],
    reply_to: email,
    subject: `${pt.email.studioSubject}: ${name.replace(/\s+/g, ' ')}`,
    html: render(templates.studio.pt, vars),
    text: [...lines, '', message].join('\n')
  };
  if (!(await send(studio, env))) return fail('failed', 502);

  // the reply is a courtesy: if it fails, the studio already has the message
  await send({
    from: env.CONTACT_FROM,
    to: [email],
    reply_to: env.CONTACT_TO,
    subject: `${ui.email.replySubject} | BOOST`,
    html: render(templates.reply[lang] ?? templates.reply.pt!, vars),
    text: [
      `${ui.email.hello} ${name},`, '', ui.email.replyIntro, '',
      `${ui.contactForm.name}: ${name}`, `${ui.contactForm.email}: ${email}`,
      ...(phone ? [`${ui.contactForm.phone}: ${phone}`] : []), '', message
    ].join('\n')
  }, env);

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
    return (await cmsAuth(request, env)) ?? env.ASSETS.fetch(request);
  }
};
