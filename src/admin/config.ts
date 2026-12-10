/* Sveltia CMS configuration for /admin. It mirrors the schemas in src/content.config.ts: a field the CMS writes must
   pass them, so a change to one belongs in the other. Fields marked i18n: true are stored in index.en.md too; the
   rest (the default) only in index.pt.md, which is what the strict *En schemas expect. Fields are listed in the
   order they appear in the files, so a save keeps that order. */
import type { CmsConfig, Field } from '@sveltia/cms';
import { useUi } from '../i18n/ui';
import { STATUSES, TYPOLOGIES, YEAR_MAX, YEAR_MIN } from '../lib/vocabulary';

const ui = useUi('pt');

/* a translated field required in Portuguese only: an empty English value is left out and the site shows the Portuguese */
const TRANSLATED = { i18n: true, required: ['pt'] };
const OPTIONAL = { i18n: true, required: false };

/* home-section photos stay in src/assets/images/<project>/ until their project has a page; files refer to them
   from three folders down */
const SHARED_IMAGES = { media_folder: '/src/assets/images', public_folder: '../../../assets/images' };

// project years: the same range as the schema
const YEAR = { min: YEAR_MIN, max: YEAR_MAX };

const SEO_LIMIT = 160;
const SEO_HINT = `Até ${SEO_LIMIT} caracteres; os motores de pesquisa cortam o resto.`;

/** Running text: paragraphs and links only, the formatting the design has. */
const prose = (name: string, label: string, options: Partial<Field> = {}): Field =>
  ({ name, label, widget: 'markdown', buttons: ['link'], editor_components: [], ...TRANSLATED, ...options }) as Field;

/** Lines of a large statement, one per line on the page. */
const lines = (name: string, label: string): Field => ({
  name,
  label,
  widget: 'list',
  min: 1,
  ...TRANSLATED,
  field: { name: 'line', label: 'Linha', widget: 'string' }
});

/** Subfields of a photograph: the file is shared by both languages, the alt text and credit are translated. */
const photoFields = (media = {}): Field[] => [
  { name: 'src', label: 'Ficheiro', widget: 'image', ...media },
  { name: 'alt', label: 'Descrição (texto alternativo)', widget: 'string', ...TRANSLATED },
  { name: 'credit', label: 'Crédito', widget: 'string', ...OPTIONAL }
];

/** One photograph. */
const photo = (name: string, label: string, media = {}, required = true): Field => ({
  name,
  label,
  widget: 'object',
  ...(required ? TRANSLATED : OPTIONAL),
  fields: photoFields(media)
});

/** A list of photographs; `min`/`max` match the schema's limits. */
const photos = (name: string, label: string, limits: { min?: number; max?: number }, media = {}): Field => ({
  name,
  label,
  widget: 'list',
  ...(limits.min ? TRANSLATED : OPTIONAL),
  ...limits,
  summary: '{{fields.alt}}',
  fields: photoFields(media)
});

/** Links: the label is translated, the address is shared; an empty address is shown as "por definir". */
const links = (name: string, label: string): Field => ({
  name,
  label,
  widget: 'list',
  ...OPTIONAL,
  summary: '{{fields.label}}',
  fields: [
    { name: 'label', label: 'Texto', widget: 'string', ...TRANSLATED },
    {
      name: 'href',
      label: 'Destino',
      hint: 'Um endereço (https://…), uma página do site (/projectos/) ou uma secção (/#contacto). Vazio: aparece como «por definir».',
      widget: 'string',
      required: false
    }
  ]
});

/** A home section's file, both languages; `kind` is kept as it is and picks the section's schema. */
const section = (kind: string, label: string, previewPath: string, fields: Field[]) => ({
  name: kind,
  label,
  file: `src/content/sections/${kind}/index.{{locale}}.md`,
  preview_path: previewPath,
  i18n: true,
  ...SHARED_IMAGES,
  fields: [{ name: 'kind', widget: 'hidden', default: kind } as Field, ...fields]
});

const title = (label = 'Título'): Field => ({ name: 'title', label, hint: 'O nome da secção no menu.', widget: 'string', ...TRANSLATED });
const lead = (hint?: string): Field => ({ name: 'lead', label: 'Introdução', hint, widget: 'text', ...TRANSLATED });

export const config: CmsConfig = {
  load_config_file: false,
  backend: {
    name: 'github',
    repo: 'plura/site-boost',
    branch: 'main',
    // "Sign in with GitHub" goes through this site's own Worker (worker/cms-auth.ts), on whatever address it is served
    base_url: location.origin,
    auth_endpoint: 'api/auth',
    // the commit status set by .github/workflows/cms-preview.yml
    preview_context: 'Deploy preview'
  },
  /* each save opens a pull request with its own preview (the link comes from .github/workflows/cms-preview.yml);
     Publish merges it. direct_publish adds save-and-publish for small fixes; complete drafts keep previews building */
  publish_mode: { type: 'preview', direct_publish: true, allow_incomplete_drafts: false },
  media_folder: 'src/assets/images',
  media_libraries: {
    default: {
      config: {
        /* photographs are scaled down in the browser before they are saved: a save sends every new file in one
           request, and camera or render files of 5 to 10 MB each made it fail. 2560 px is the largest size the
           site serves (Photo.astro); quality stays high because astro:assets compresses again. File names are
           made safe for addresses (no spaces, accents or symbols). */
        transformations: { raster_image: { format: 'webp', quality: 90, width: 2560, height: 2560 } },
        slugify_filename: true
      }
    }
  },
  /* a project's folder name is its address: plain letters, digits and hyphens (no accents, quotes or «»), so
     "«Rocio», Pátio do Salema" becomes rocio-patio-do-salema */
  slug: { encoding: 'ascii', clean_accents: true },
  i18n: { structure: 'multiple_files', locales: ['pt', 'en'], default_locale: 'pt' },
  // an empty optional field is left out of the file, so an untranslated field falls back to Portuguese
  output: { omit_empty_optional_fields: true },
  collections: [
    {
      name: 'projects',
      label: 'Projectos',
      label_singular: 'Projecto',
      icon: 'apartment',
      folder: 'src/content/projects',
      // <slug>/index.pt.md + index.en.md; the folder name is the project's address
      path: '{{slug}}/index',
      extension: 'md',
      format: 'frontmatter',
      identifier_field: 'name',
      media_folder: 'images',
      public_folder: './images',
      preview_path: '/projectos/{{slug}}/',
      i18n: true,
      sortable_fields: ['name', 'end', 'start', 'order'],
      view_filters: [{ label: 'Em destaque', field: 'featured', pattern: true }],
      fields: [
        { name: 'name', label: 'Nome', hint: 'Aparece na lista de projectos e no topo da página do projecto.', widget: 'string', ...TRANSLATED },
        {
          name: 'title',
          label: 'Título',
          hint: 'A frase por baixo do nome, na página e no cartão. Obrigatório nos projectos em destaque.',
          widget: 'string',
          ...OPTIONAL
        },
        {
          name: 'typology',
          label: 'Tipologia',
          widget: 'select',
          options: TYPOLOGIES.map(value => ({ value, label: ui.typology[value] }))
        },
        { name: 'location', label: 'Lugar', widget: 'string', ...TRANSLATED },
        {
          name: 'status',
          label: 'Estado',
          widget: 'select',
          options: STATUSES.map(value => ({ value, label: ui.status[value] }))
        },
        { name: 'result', label: 'Resultado', hint: 'Só nos concursos, por exemplo «3.º lugar».', widget: 'string', ...OPTIONAL },
        { name: 'start', label: 'Início', hint: 'Ano.', widget: 'number', value_type: 'int', ...YEAR, required: false },
        {
          name: 'end',
          label: 'Entrega',
          hint: 'Ano, igual ou depois do início. Vazio enquanto o projecto decorre («Desde 2021»). A lista põe as entregas mais recentes no topo.',
          widget: 'number',
          value_type: 'int',
          ...YEAR,
          required: false
        },
        {
          name: 'featured',
          label: 'Em destaque',
          hint: 'Aparece na página inicial, no menu, no carrossel da lista e nos outros projectos no fim de cada página. Todos os projectos têm página própria e aparecem na lista e na pesquisa.',
          widget: 'boolean',
          default: false
        },
        {
          name: 'order',
          label: 'Ordem',
          hint: 'Só nos projectos em destaque: os números mais baixos aparecem primeiro. A lista ordena-se pelas datas.',
          widget: 'number',
          value_type: 'int',
          required: false
        },
        photo('cover', 'Fotografia de capa'),
        // the project page has no gallery yet (it needs a design); photos added now wait for it
        { ...photos('gallery', 'Galeria', {}), hint: 'Ainda não aparece no site: a galeria está por desenhar.' },
        { name: 'credits', label: 'Créditos', widget: 'string', ...OPTIONAL },
        lead('O primeiro parágrafo, em letra grande.'),
        {
          name: 'description',
          label: 'Descrição para motores de pesquisa',
          hint: `Opcional. ${SEO_HINT} Sem ela usa-se o início da introdução.`,
          widget: 'text',
          // the same limit projectDescription() uses when it cuts the lead
          maxlength: SEO_LIMIT,
          ...OPTIONAL
        },
        prose('body', 'Texto', { required: false })
      ]
    },
    {
      name: 'sections',
      label: 'Página inicial',
      icon: 'home',
      format: 'frontmatter',
      i18n: true,
      files: [
        section('opening', 'Abertura', '/', [
          lines('titleLines', 'Frase'),
          { name: 'motto', label: 'Lema', hint: 'A frase a toda a largura, a seguir às fotografias.', widget: 'text', ...TRANSLATED },
          photos('images', 'Fotografias', { min: 1 }, SHARED_IMAGES),
          links('links', 'Ligações'),
          prose('body', 'Introdução')
        ]),
        section('studio', 'Estúdio', '/#estudio', [
          title(),
          lines('headingLines', 'Frase'),
          lead(),
          photos('images', 'Fotografias', { min: 2, max: 2 }, SHARED_IMAGES)
        ]),
        section('team', 'Equipa', '/', [
          title(),
          photos('images', 'Fotografias da faixa', { min: 4 }, SHARED_IMAGES),
          prose('body', 'Texto')
        ]),
        section('method', 'Método', '/#metodo', [
          title(),
          lines('headingLines', 'Frase'),
          lead(),
          photo('image', 'Fotografia', SHARED_IMAGES, false),
          prose('body', 'Texto', { required: false })
        ]),
        section('areas', 'Áreas de trabalho', '/#areas-de-trabalho', [
          title(),
          {
            name: 'items',
            label: 'Áreas',
            widget: 'list',
            min: 1,
            ...TRANSLATED,
            summary: '{{fields.title}}',
            fields: [
              { name: 'title', label: 'Nome', widget: 'string', ...TRANSLATED },
              prose('text', 'Texto')
            ]
          }
        ]),
        section('contact', 'Contacto', '/#contacto', [title(), lead(), photo('image', 'Fotografia', SHARED_IMAGES)])
      ]
    },
    {
      name: 'pages',
      label: 'Lista de projectos',
      icon: 'list',
      format: 'frontmatter',
      i18n: true,
      files: [
        section('projects', 'Lista de projectos', '/projectos/', [
          { ...title(), hint: 'O título da página.' },
          { name: 'lead', label: 'Introdução', widget: 'text', ...OPTIONAL },
          {
            name: 'description',
            label: 'Descrição para motores de pesquisa',
            hint: `Opcional. ${SEO_HINT}`,
            widget: 'text',
            maxlength: SEO_LIMIT,
            ...OPTIONAL
          }
        ])
      ]
    },
    {
      name: 'people',
      label: 'Sócios',
      label_singular: 'Sócio',
      icon: 'person',
      folder: 'src/content/people',
      path: '{{slug}}/index',
      extension: 'md',
      format: 'frontmatter',
      identifier_field: 'name',
      preview_path: '/',
      i18n: true,
      sortable_fields: ['order', 'name'],
      fields: [
        { name: 'name', label: 'Nome', widget: 'string', ...TRANSLATED },
        { name: 'role', label: 'Função', widget: 'string', ...TRANSLATED },
        { name: 'order', label: 'Ordem', widget: 'number', value_type: 'int' },
        links('links', 'Ligações'),
        prose('body', 'Biografia')
      ]
    },
    {
      name: 'site',
      label: 'Definições',
      icon: 'settings',
      i18n: true,
      files: [
        {
          name: 'site',
          label: 'Contactos, redes e motores de pesquisa',
          file: 'src/content/site/index.{{locale}}.yaml',
          preview_path: '/',
          i18n: true,
          format: 'yaml',
          fields: [
            { name: 'name', label: 'Nome do estúdio', widget: 'string', ...TRANSLATED },
            {
              name: 'seo',
              label: 'Motores de pesquisa (página inicial)',
              widget: 'object',
              ...TRANSLATED,
              fields: [
                { name: 'title', label: 'Título', widget: 'string', ...TRANSLATED },
                { name: 'description', label: 'Descrição', hint: SEO_HINT, widget: 'text', maxlength: SEO_LIMIT, ...TRANSLATED }
              ]
            },
            {
              name: 'contact',
              label: 'Contactos',
              widget: 'object',
              fields: [
                { name: 'email', label: 'E-mail', widget: 'string', type: 'email' },
                { name: 'phone', label: 'Telefone', widget: 'string' },
                { name: 'address', label: 'Morada', widget: 'string' },
                { name: 'mapUrl', label: 'Ligação para o mapa', hint: 'A morada abre este endereço.', widget: 'string', type: 'url', required: false }
              ]
            },
            {
              name: 'social',
              label: 'Redes sociais',
              hint: 'No rodapé, por esta ordem.',
              widget: 'list',
              required: false,
              summary: '{{fields.label}}',
              fields: [
                { name: 'label', label: 'Nome', widget: 'string' },
                { name: 'href', label: 'Endereço', widget: 'string', type: 'url' }
              ]
            }
          ]
        }
      ]
    }
  ]
};
