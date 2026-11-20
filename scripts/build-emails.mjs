/*
 * Compiles the e-mail templates (emails/*.mjml, partials in emails/_partials/) into worker/emails/templates.ts,
 * one HTML string per template and language. [[x]] placeholders are filled here from the interface strings
 * (src/i18n/ui.ts) and the studio's details (src/content/site/*.yaml); {{x}} ones are left for the Worker.
 * Runs before every build; the output is generated, so it is gitignored.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import mjml2html from 'mjml';
import { parse } from 'yaml';
import { loadEnv } from 'vite';
import { languages } from '../src/i18n/ui.ts';

/* which languages each template is built in: the studio always reads Portuguese */
const BUILDS = { studio: ['pt'], reply: Object.keys(languages) };

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const site = (env.SITE_URL || 'http://localhost:4321').replace(/\/$/, '');

/**
 * Reads a language's site file over the Portuguese one (the en file holds only translated fields).
 * @param {string} lang Language code.
 * @returns {Record<string, any>} Site data.
 */
const siteData = lang => {
  const pt = parse(readFileSync('src/content/site/pt.yaml', 'utf8'));
  return lang === 'pt' ? pt : { ...pt, ...parse(readFileSync(`src/content/site/${lang}.yaml`, 'utf8')) };
};

/** @param {string} value @returns {string} The value escaped for HTML. */
const escapeHtml = value =>
  String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * The [[x]] values for one template in one language.
 * @param {string} name Template name.
 * @param {string} lang Language code.
 * @returns {Record<string, string>} Values.
 */
function strings(name, lang) {
  const ui = languages[lang];
  const { contact, social } = siteData(lang);
  const profile = label => social.find(p => p.label === label)?.href ?? site;
  return {
    home: `${site}${lang === 'pt' ? '/' : `/${lang}/`}`,
    kicker: name === 'studio' ? ui.email.studioKicker : ui.email.replyKicker,
    labelName: ui.contactForm.name,
    labelEmail: ui.contactForm.email,
    labelPhone: ui.contactForm.phone,
    labelMessage: name === 'studio' ? ui.contactForm.message : ui.email.yourMessage,
    sentFrom: ui.email.sentFrom,
    replyHint: ui.email.replyHint,
    replySubject: ui.email.replySubject,
    hello: ui.email.hello,
    replyIntro: ui.email.replyIntro,
    address: contact.address,
    mapUrl: contact.mapUrl ?? site,
    studioEmail: contact.email,
    studioPhone: contact.phone,
    studioPhoneUri: contact.phone.replace(/[^\d+]/g, ''),
    instagram: profile('Instagram'),
    linkedin: profile('LinkedIn'),
    year: String(new Date().getFullYear())
  };
}

const out = {};
for (const [name, langs] of Object.entries(BUILDS)) {
  const path = `emails/${name}.mjml`;
  // MJML 5 skips mj-include by default (ignoreIncludes: true)
  const { html, errors } = await mjml2html(readFileSync(path, 'utf8'), {
    validationLevel: 'strict',
    filePath: path,
    ignoreIncludes: false
  });
  if (errors.length) {
    console.error(`${path}:\n${errors.map(e => e.formattedMessage).join('\n')}`);
    process.exit(1);
  }
  out[name] = {};
  for (const lang of langs) {
    const values = strings(name, lang);
    out[name][lang] = html.replace(/\[\[(\w+)\]\]/g, (_, key) => {
      if (!(key in values)) throw new Error(`${path}: no value for [[${key}]]`);
      return escapeHtml(values[key]);
    });
  }
}

mkdirSync('worker/emails', { recursive: true });
writeFileSync(
  'worker/emails/templates.ts',
  `/* Generated from emails/*.mjml by scripts/build-emails.mjs. Do not edit. */\n` +
    `export default ${JSON.stringify(out)} as { studio: { pt: string }; reply: Record<string, string> };\n`
);
console.log(`emails: ${Object.entries(BUILDS).map(([n, l]) => `${n} (${l.join(', ')})`).join(', ')} -> worker/emails/templates.ts`);
