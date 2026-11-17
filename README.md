# BOOST — site

Site da BOOST, estúdio de arquitectura em Lisboa. Feito com [Astro](https://astro.build), gera páginas estáticas e é publicado no Cloudflare Pages.

## Correr localmente

Requer Node 24 (ver `.nvmrc`).

```sh
npm install
npm run dev        # http://localhost:4321, recarrega ao editar
npm run build      # verifica os tipos e gera o site em dist/
npm run preview    # serve dist/ tal como vai ser publicado
```

## Editar o conteúdo

Todo o texto está em `src/content/`, em ficheiros markdown com um cabeçalho (frontmatter) validado. Se um campo faltar ou estiver errado, `npm run dev` e `npm run build` mostram o erro e o ficheiro.

Os textos da interface (botões, rótulos, mensagens) estão em `src/i18n/ui.ts`.

## Publicar

O site é publicado no Cloudflare Pages a partir deste repositório.

Configuração do projecto no Cloudflare Pages (Workers & Pages → Create → Pages → Connect to Git):

| Campo | Valor |
|---|---|
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |

Variáveis de ambiente (Settings → Variables and Secrets):

| Variável | Valor |
|---|---|
| `SITE_URL` | endereço público do site, por exemplo `https://booststudio.pt` (sem ele usa o endereço `*.pages.dev`) |
| `ROBOTS_NOINDEX` | `true` enquanto o site não deve aparecer nos motores de busca; `false` para o abrir |

Cada envio para `main` publica o site; os outros ramos ficam com um endereço de pré-visualização próprio.
