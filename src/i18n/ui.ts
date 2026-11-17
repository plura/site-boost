/* Interface strings: everything on screen that is not content. Add a language by adding a dictionary of the same shape. */
import type { Status, Typology } from '../lib/vocabulary';

const pt = {
  wordmark: 'boost',
  aria: {
    search: 'Procurar',
    menu: 'Abrir menu',
    close: 'Fechar',
    home: 'BOOST, página inicial'
  },
  search: {
    placeholder: 'Procurar',
    clear: 'De novo',
    empty: 'Sem resultados.',
    featured: 'Projectos'
  },
  projects: {
    heading: 'Projectos',
    view: 'Ver projecto',
    viewAll: 'Ver projectos'
  },
  provisional: 'Provisório — confirmar',
  pendingLink: 'Destino por definir',
  notFound: 'Página não encontrada',
  typology: {
    habitacao: 'Habitação',
    turismo: 'Turismo',
    escritorios: 'Escritórios',
    reabilitacao: 'Reabilitação',
    cultura: 'Cultura'
  } satisfies Record<Typology, string>,
  status: {
    'em-projecto': 'Em projecto',
    'em-licenciamento': 'Em licenciamento',
    'em-obra': 'Em obra',
    concluido: 'Concluído'
  } satisfies Record<Status, string>
};

export type UiStrings = typeof pt;
export const languages = { pt } satisfies Record<string, UiStrings>;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'pt';

/**
 * Interface strings for a language.
 * @param lang Language code.
 * @returns The dictionary for that language.
 */
export function useUi(lang: Lang = defaultLang): UiStrings {
  return languages[lang];
}

/**
 * Document title for an inner page.
 * @param title Page name.
 * @param siteName Site name.
 * @returns "Page — Site".
 */
export function pageTitle(title: string, siteName: string): string {
  return `${title} — ${siteName}`;
}
