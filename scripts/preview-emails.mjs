/*
 * Renders every e-mail with sample data into emails/preview/ (gitignored) and an index.html that shows each one
 * at desktop and phone width. Run `npm run emails:preview` (it compiles the templates first).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import templates from '../worker/emails/templates.ts';
import { escapeHtml, render } from '../worker/render.ts';

const message =
  'Olá,\n\nEstamos a pensar reabilitar um apartamento em Campo de Ourique e gostávamos de perceber como trabalham.\n' +
  'Podemos marcar uma conversa esta semana?\n\nObrigada,\nAna';
const email = 'ana.silva@example.com';
const vars = {
  preview: message.replace(/\s+/g, ' ').slice(0, 140),
  name: 'Ana Silva',
  email,
  emailUri: encodeURIComponent(email).replace('%40', '@'),
  phone: '+351 912 345 678',
  phoneUri: '+351912345678',
  page: 'https://booststudio.pt/projectos/casa-em-west-cliffs/',
  message: escapeHtml(message).replace(/\r?\n/g, '<br />')
};

const cases = [
  ['studio', 'Para o estúdio', templates.studio.pt, vars],
  ['studio-sem-telefone', 'Para o estúdio, sem telefone', templates.studio.pt, { ...vars, phone: '' }],
  ...Object.entries(templates.reply).map(([lang, html]) => [`reply-${lang}`, `Resposta automática (${lang})`, html, vars])
];

const dir = 'emails/preview';
mkdirSync(dir, { recursive: true });
const rendered = Object.fromEntries(cases.map(([file, , html, values]) => [file, render(html, values)]));
for (const [file, html] of Object.entries(rendered)) writeFileSync(`${dir}/${file}.html`, html);

/* srcdoc frames share the page's origin, so the page can measure them even when opened from file:// */
const frame = (file, cls) =>
  `<iframe class="${cls}" scrolling="no" srcdoc="${rendered[file].replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></iframe>`;

writeFileSync(
  `${dir}/index.html`,
  `<!doctype html><meta charset="utf-8"><title>E-mails BOOST</title>
<style>body{margin:0;padding:24px;background:#ddd;font:14px/1.4 system-ui,sans-serif}h2{margin:32px 0 8px}
.row{display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap}iframe{border:0;background:#fff;box-shadow:0 1px 4px #0003}
.d{width:680px}.m{width:375px}iframe{height:600px}small{display:block;color:#555;margin-bottom:4px}
/* print: grey edge to edge, one case per page, any orientation. A transform scales the frames with their e-mails
   (zoom would shrink the frame but not the page inside it); the section keeps the scaled height (--h, measured on
   load) so page breaks fall between cases. No @page size, so the print dialog still offers landscape. */
@page{margin:0}
@media print{
  html,body{background:#ddd;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  body{padding:0}
  section{height:calc(var(--h) * var(--s));overflow:hidden;break-inside:avoid}
  section+section{break-before:page}
  .in{width:calc(100% / var(--s));padding:32px;box-sizing:border-box;transform:scale(var(--s));transform-origin:0 0}
  h2{margin-top:0}
  .row{flex-wrap:nowrap}
  iframe{box-shadow:none}
}
@media print and (orientation:portrait){:root{--s:.66}}
@media print and (orientation:landscape){:root{--s:.54}}</style>
${cases.map(([file, title]) => `<section><div class="in"><h2>${title}</h2><div class="row"><div><small>Computador</small>${frame(file, 'd')}</div><div><small>Telemóvel (375px)</small>${frame(file, 'm')}</div></div></div></section>`).join('\n')}
<script>
  /* fit each frame to its e-mail, then record each case's unscaled print height: padding, title, label and the
     taller frame (in print the frames sit side by side whatever the window width is now) */
  const measure = () => document.querySelectorAll('section').forEach(s => {
    const tallest = Math.max(...[...s.querySelectorAll('iframe')].map(f => f.offsetHeight));
    const head = s.querySelector('h2').offsetHeight + 8 + s.querySelector('small').offsetHeight + 4;
    s.style.setProperty('--h', 64 + head + tallest + 'px');
  });
  const fit = f => { f.style.height = f.contentDocument.body.scrollHeight + 'px'; measure(); };
  document.querySelectorAll('iframe').forEach(f => f.addEventListener('load', () => fit(f)));
  addEventListener('load', () => document.querySelectorAll('iframe').forEach(fit));
</script>`
);
console.log(`preview: ${dir}/index.html`);
