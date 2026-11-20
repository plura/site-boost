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
/* print: A4 landscape, grey edge to edge, one case per page, desktop and phone side by side, centred. A transform
   scales the frames with their e-mails (zoom would shrink the frame but not the page inside it). */
@page{size:A4 landscape;margin:0}
@media print{
  html,body{background:#ddd;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  body{padding:0}
  section{position:relative;height:calc(210mm - 1px);overflow:hidden}
  section+section{break-before:page}
  .in{position:absolute;left:50%;top:50%;width:1143px;padding:32px;box-sizing:border-box;transform:translate(-50%,-50%) scale(.62)}
  h2{margin-top:0}
  .row{flex-wrap:nowrap}
  iframe{box-shadow:none}
}</style>
${cases.map(([file, title]) => `<section><div class="in"><h2>${title}</h2><div class="row"><div><small>Computador</small>${frame(file, 'd')}</div><div><small>Telemóvel (375px)</small>${frame(file, 'm')}</div></div></div></section>`).join('\n')}
<script>
  /* fit each frame to its e-mail */
  const fit = f => { f.style.height = f.contentDocument.body.scrollHeight + 'px'; };
  document.querySelectorAll('iframe').forEach(f => f.addEventListener('load', () => fit(f)));
  addEventListener('load', () => document.querySelectorAll('iframe').forEach(fit));
</script>`
);
console.log(`preview: ${dir}/index.html`);
