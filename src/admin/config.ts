/* Sveltia CMS configuration for /admin. It mirrors the schemas in src/content.config.ts: a field the CMS writes must
   pass them, so a change to one belongs in the other. Fields marked i18n: true are stored in index.en.md too; the
   rest (the default) only in index.pt.md, which is what the strict *En schemas expect. */
import type { CmsConfig, Field } from '@sveltia/cms';
import { useUi } from '../i18n/ui';
import { STATUSES, TYPOLOGIES } from '../lib/vocabulary';

const ui = useUi('pt');

/** A photograph: the file is shared by both languages, the alt text and credit are translated. */
const photo = (name: string, label: string, required = true): Field => ({
  name,
  label,
  widget: 'object',
  required,
  i18n: true,
  fields: [
    { name: 'src', label: 'Ficheiro', widget: 'image' },
    { name: 'alt', label: 'Descrição (texto alternativo)', widget: 'string', i18n: true },
    { name: 'credit', label: 'Crédito', widget: 'string', required: false, i18n: true }
  ]
});

export const config: CmsConfig = {
  load_config_file: false,
  // the branch moves to main when the CMS goes live; until then edits stay on the cms branch
  backend: { name: 'github', repo: 'plura/site-boost', branch: 'cms' },
  media_folder: 'src/assets/images',
  i18n: { structure: 'multiple_files', locales: ['pt', 'en'], default_locale: 'pt' },
  // an empty optional field is left out of the file, so an untranslated field falls back to Portuguese
  output: { omit_empty_optional_fields: true },
  collections: [
    {
      name: 'projects',
      label: 'Projectos',
      label_singular: 'Projecto',
      folder: 'src/content/projects',
      // <slug>/index.pt.md + index.en.md; the folder name is the project's address
      path: '{{slug}}/index',
      extension: 'md',
      format: 'frontmatter',
      identifier_field: 'name',
      media_folder: 'images',
      public_folder: './images',
      i18n: true,
      sortable_fields: ['order', 'name'],
      fields: [
        { name: 'name', label: 'Nome', widget: 'string', i18n: true },
        { name: 'title', label: 'Título', widget: 'string', i18n: true },
        {
          name: 'typology',
          label: 'Tipologia',
          widget: 'select',
          options: TYPOLOGIES.map(value => ({ value, label: ui.typology[value] }))
        },
        { name: 'location', label: 'Lugar', widget: 'string', i18n: true },
        {
          name: 'status',
          label: 'Estado',
          widget: 'select',
          options: STATUSES.map(value => ({ value, label: ui.status[value] }))
        },
        {
          name: 'featured',
          label: 'Em destaque',
          hint: 'Aparece na página inicial, no menu e na pesquisa.',
          widget: 'boolean',
          default: false
        },
        { name: 'order', label: 'Ordem', widget: 'number', value_type: 'int' },
        photo('cover', 'Fotografia de capa'),
        {
          name: 'gallery',
          label: 'Galeria',
          widget: 'list',
          required: false,
          i18n: true,
          fields: (photo('photo', 'Fotografia') as { fields: Field[] }).fields
        },
        { name: 'credits', label: 'Créditos', widget: 'string', required: false, i18n: true },
        { name: 'lead', label: 'Introdução', hint: 'O primeiro parágrafo, em letra grande.', widget: 'text', i18n: true },
        {
          name: 'description',
          label: 'Descrição para motores de busca',
          hint: 'Opcional; sem ela usa-se o início da introdução.',
          widget: 'text',
          required: false,
          i18n: true
        },
        { name: 'body', label: 'Texto', widget: 'markdown', required: false, i18n: true }
      ]
    }
  ]
};
