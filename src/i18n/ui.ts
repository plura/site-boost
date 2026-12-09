/* Interface strings: everything on screen that is not content. Add a language by adding a dictionary of the same shape. */
import type { Status, Typology } from '../lib/vocabulary';

const pt = {
  meta: { htmlLang: 'pt-PT', ogLocale: 'pt_PT' },
  /* how this language is offered in the header pill (on pages in the other language) */
  language: { code: 'PT', name: 'Versão em português' },
  wordmark: 'BOOST',
  aria: {
    search: 'Procurar',
    menu: 'Abrir menu',
    close: 'Fechar',
    home: 'BOOST, página inicial',
    previous: 'Anterior',
    next: 'Seguinte'
  },
  search: {
    placeholder: 'Procurar',
    clear: 'De novo',
    empty: 'Sem resultados.',
    featured: 'Projectos'
  },
  projects: {
    heading: 'Projectos',
    /* the cards on the home page, the carousel on the list and the other projects at the end of a project */
    featured: 'Projectos em destaque',
    view: 'Ver projecto',
    viewAll: 'Ver projectos',
    /* the list page: the link to it, and the years of a project still under way */
    all: 'Todos os projectos',
    since: 'Desde {year}'
  },
  contactForm: {
    intro: 'Ou envie-nos uma mensagem.',
    name: 'Nome',
    email: 'E-mail',
    phone: 'Telefone',
    optional: 'opcional',
    message: 'Mensagem',
    privacy: 'Usamos estes dados apenas para responder à sua mensagem.',
    send: 'Enviar',
    sending: 'A enviar…',
    sent: 'Obrigado. Responderemos em breve.',
    /* {email} is replaced by the studio's address */
    errors: {
      invalid: 'Verifique os campos e tente de novo.',
      check: 'Não foi possível confirmar o envio. Tente de novo.',
      failed: 'A mensagem não foi enviada. Tente de novo ou escreva para {email}.',
      limit: 'Demasiadas mensagens seguidas. Tente de novo daqui a um minuto.'
    }
  },
  /* e-mails sent by the contact form: the studio's copy (always pt) and the automatic reply */
  email: {
    studioKicker: 'Mensagem do site',
    studioSubject: 'Mensagem do site',
    sentFrom: 'Enviada a partir de',
    replyKicker: 'Mensagem recebida',
    replySubject: 'Recebemos a sua mensagem',
    hello: 'Olá',
    replyIntro: 'Obrigado pelo contacto. Recebemos a sua mensagem e responderemos em breve. Fica aqui uma cópia.',
    poweredBy: 'Powered by'
  },
  pendingLink: 'Destino por definir',
  notFound: 'Página não encontrada',
  typology: {
    habitacao: 'Habitação',
    turismo: 'Turismo',
    escritorios: 'Escritórios',
    reabilitacao: 'Reabilitação',
    cultura: 'Cultura',
    equipamentos: 'Equipamentos',
    comercio: 'Comércio'
  } satisfies Record<Typology, string>,
  status: {
    'em-projecto': 'Em projecto',
    'em-licenciamento': 'Em licenciamento',
    'em-obra': 'Em obra',
    concluido: 'Concluído',
    concurso: 'Concurso'
  } satisfies Record<Status, string>
};

export type UiStrings = typeof pt;

const en: UiStrings = {
  meta: { htmlLang: 'en-GB', ogLocale: 'en_GB' },
  language: { code: 'EN', name: 'English version' },
  wordmark: 'BOOST',
  aria: {
    search: 'Search',
    menu: 'Open menu',
    close: 'Close',
    home: 'BOOST, home page',
    previous: 'Previous',
    next: 'Next'
  },
  search: {
    placeholder: 'Search',
    clear: 'Clear',
    empty: 'No results.',
    featured: 'Projects'
  },
  projects: {
    heading: 'Projects',
    featured: 'Featured projects',
    view: 'View project',
    viewAll: 'View projects',
    all: 'All projects',
    since: 'Since {year}'
  },
  contactForm: {
    intro: 'Or send us a message.',
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    optional: 'optional',
    message: 'Message',
    privacy: 'We use these details only to reply to your message.',
    send: 'Send',
    sending: 'Sending…',
    sent: 'Thank you. We will reply soon.',
    errors: {
      invalid: 'Please check the fields and try again.',
      check: 'We could not confirm the message was sent by a person. Please try again.',
      failed: 'The message was not sent. Please try again or write to {email}.',
      limit: 'Too many messages in a row. Please try again in a minute.'
    }
  },
  email: {
    studioKicker: 'Website message',
    studioSubject: 'Website message',
    sentFrom: 'Sent from',
    replyKicker: 'Message received',
    replySubject: 'We have received your message',
    hello: 'Hello',
    replyIntro: 'Thank you for getting in touch. We have received your message and will reply soon. Here is a copy.',
    poweredBy: 'Powered by'
  },
  pendingLink: 'Destination to be defined',
  notFound: 'Page not found',
  typology: {
    habitacao: 'Housing',
    turismo: 'Tourism',
    escritorios: 'Offices',
    reabilitacao: 'Refurbishment',
    cultura: 'Culture',
    equipamentos: 'Public buildings',
    comercio: 'Retail'
  },
  status: {
    'em-projecto': 'In design',
    'em-licenciamento': 'In planning',
    'em-obra': 'Under construction',
    concluido: 'Completed',
    concurso: 'Competition'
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
