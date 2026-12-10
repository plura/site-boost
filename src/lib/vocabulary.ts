/* Fixed vocabularies stored as keys in content; their labels live in src/i18n/ui.ts. */
export const TYPOLOGIES = ['habitacao', 'turismo', 'escritorios', 'reabilitacao', 'cultura', 'equipamentos', 'comercio'] as const;
export const STATUSES = ['em-projecto', 'em-licenciamento', 'em-obra', 'concluido', 'concurso'] as const;

/* the range a project's start and delivery years must fall in (schema and editor) */
export const YEAR_MIN = 2000;
export const YEAR_MAX = 2100;

export type Typology = (typeof TYPOLOGIES)[number];
export type Status = (typeof STATUSES)[number];
