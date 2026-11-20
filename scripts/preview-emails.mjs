/*
 * Renders every e-mail with sample data into emails/preview/ (gitignored): one HTML file per case, a screenshot of
 * each at desktop and phone width (headless Edge or Chrome), and index.html showing them side by side. The page uses
 * images rather than iframes because Chrome prints iframes badly; in print it is A4 landscape, one case per page.
 * Run `npm run emails:preview` (it compiles the templates first).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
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
const WIDTHS = { d: 680, m: 375 };
const BG = '#f6f6f6';
const SCALE = 2;

const browser = [
  `${process.env['ProgramFiles(x86)']}\\Microsoft\\Edge\\Application\\msedge.exe`,
  `${process.env.ProgramFiles}\\Microsoft\\Edge\\Application\\msedge.exe`,
  `${process.env.ProgramFiles}\\Google\\Chrome\\Application\\chrome.exe`,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].find(p => p && existsSync(p));
if (!browser) throw new Error('preview: Edge or Chrome not found');
const profile = resolve(tmpdir(), 'bst-email-preview');

const dir = resolve('emails/preview');
mkdirSync(`${dir}/img`, { recursive: true });

/**
 * Screenshots an e-mail at a given width, trimmed to its content with an even margin.
 * @param {string} file Case name (its HTML is in the preview folder).
 * @param {'d'|'m'} kind Desktop or phone.
 * @returns {Promise<{src: string, width: number, height: number}>} The image and its CSS size.
 */
async function shoot(file, kind) {
  // the frame gives the e-mail a real viewport of that width (windows can't go below ~500 px)
  const wrapper = `${dir}/_${file}-${kind}.html`;
  writeFileSync(wrapper, `<!doctype html><body style="margin:0;background:${BG}"><iframe src="${file}.html" scrolling="no" style="display:block;width:${WIDTHS[kind]}px;height:3000px;border:0"></iframe>`);
  const raw = `${dir}/_${file}-${kind}.png`;
  execFileSync(browser, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', `--force-device-scale-factor=${SCALE}`,
    `--window-size=${Math.max(WIDTHS[kind], 500)},3000`, `--user-data-dir=${profile}`, `--screenshot=${raw}`,
    pathToFileURL(wrapper).href
  ], { stdio: 'ignore' });
  const src = `img/${file}-${kind}.png`;
  const pad = 24 * SCALE;
  const info = await sharp(raw)
    .trim({ background: BG, threshold: 2 })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: BG })
    .toFile(`${dir}/${src}`);
  rmSync(wrapper);
  rmSync(raw);
  return { src, width: info.width / SCALE, height: info.height / SCALE };
}

const sections = [];
for (const [file, title, html, values] of cases) {
  writeFileSync(`${dir}/${file}.html`, render(html, values));
  sections.push({ file, title, d: await shoot(file, 'd'), m: await shoot(file, 'm') });
}

/* print: fit each case into A4 landscape (297 x 210 mm, 12 mm margin, room for the title) */
const MM = 25.4 / 96;
const printScale = s =>
  Math.min(1, (297 - 24 - 8) / ((s.d.width + s.m.width) * MM), (210 - 24 - 16) / (Math.max(s.d.height, s.m.height) * MM));
const img = (s, k, label) =>
  `<figure><small>${label}</small><img class="${k}" src="${s[k].src}" width="${s[k].width}" height="${s[k].height}" alt=""></figure>`;

writeFileSync(
  `${dir}/index.html`,
  `<!doctype html><meta charset="utf-8"><title>E-mails BOOST</title>
<style>
body{margin:0;padding:24px;background:#ddd;font:14px/1.4 system-ui,sans-serif}
h2{margin:32px 0 8px}
.row{display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap}
figure{margin:0}small{display:block;color:#555;margin-bottom:4px}
img{display:block;height:auto;box-shadow:0 1px 4px #0003}
@page{size:A4 landscape;margin:0}
@media print{
  html,body{background:#ddd;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  body{padding:0}
  section{box-sizing:border-box;height:calc(210mm - 1px);padding:12mm;display:flex;flex-direction:column;justify-content:center;align-items:center;overflow:hidden}
  section+section{break-before:page}
  h2{margin:0 0 4mm;align-self:stretch;text-align:center}
  .row{flex-wrap:nowrap;gap:8mm}
  img{box-shadow:none}
${sections.map((s, i) => `  #c${i} .d{width:${(s.d.width * printScale(s)).toFixed(1)}px}#c${i} .m{width:${(s.m.width * printScale(s)).toFixed(1)}px}`).join('\n')}
}
</style>
${sections.map((s, i) => `<section id="c${i}"><h2>${s.title}</h2><div class="row">${img(s, 'd', 'Computador')}${img(s, 'm', 'Telemóvel (375px)')}</div></section>`).join('\n')}
`
);
console.log(`preview: ${dir}\\index.html`);
