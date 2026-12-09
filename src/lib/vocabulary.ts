/* Fixed vocabularies stored as keys in content; their labels live in src/i18n/ui.ts. */
export const TYPOLOGIES = ['habitacao', 'turismo', 'escritorios', 'reabilitacao', 'cultura', 'equipamentos', 'comercio'] as const;
export const STATUSES = ['em-projecto', 'em-licenciamento', 'em-obra', 'concluido', 'concurso'] as const;

export type Typology = (typeof TYPOLOGIES)[number];
export type Status = (typeof STATUSES)[number];
