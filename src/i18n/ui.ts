/* Interface strings: everything on screen that is not content. Add a language by adding a dictionary of the same shape. */
import type { Status, Typology } from '../lib/vocabulary';

const pt = {
  meta: { htmlLang: 'pt-PT', ogLocale: 'pt_PT' },
  /* how this language is offered in the header pill (on pages in the other language) */
  language: { code: 'PT', name: 'Versão em português' },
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

const en: UiStrings = {
  meta: { htmlLang: 'en-GB', ogLocale: 'en_GB' },
  language: { code: 'EN', name: 'English version' },
  wordmark: 'boost',
  aria: {
    search: 'Search',
    menu: 'Open menu',
    close: 'Close',
    home: 'BOOST, home page'
  },
  search: {
    placeholder: 'Search',
    clear: 'Clear',
    empty: 'No results.',
    featured: 'Projects'
  },
  projects: {
    heading: 'Projects',
    view: 'View project',
    viewAll: 'View projects'
  },
  provisional: 'Provisional — to confirm',
  pendingLink: 'Destination to be defined',
  notFound: 'Page not found',
  typology: {
    habitacao: 'Housing',
    turismo: 'Tourism',
    escritorios: 'Offices',
    reabilitacao: 'Refurbishment',
    cultura: 'Culture'
  },
  status: {
    'em-projecto': 'In design',
    'em-licenciamento': 'In planning',
    'em-obra': 'Under construction',
    concluido: 'Completed'
  }
};

export const languages = { pt, en } satisfies Record<string, UiStrings>;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'pt';

/**
 * The page's language from Astro.currentLocale.
 * @param locale Astro.currentLocale.
 * @returns A supported language, the default when unknown.
 */
export const langOf = (locale: string | undefined): Lang => (locale && locale in languages ? (locale as Lang) : defaultLang);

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
