# BOOST — site

Site da BOOST, estúdio de arquitectura em Lisboa, em português e inglês. Feito com [Astro](https://astro.build): gera páginas estáticas, sem base de dados, publicadas como Worker do Cloudflare a cada envio para `main`. O único código no servidor recebe o formulário de contacto e faz o login do editor de conteúdo (`/admin/`, Sveltia CMS).

## Correr localmente

Requer Node 24 (ver `.nvmrc`).

```sh
npm install
npm run dev        # http://localhost:4321, recarrega ao editar
npm run build      # verifica os tipos e gera o site em dist/
npm run preview    # serve dist/ tal como vai ser publicado
npm run preview:worker  # idem, com o Worker (formulário de contacto) em http://localhost:8787; requer .dev.vars
```

## Como está organizado

- **Conteúdo:** todo o texto e as fotografias estão em ficheiros markdown e YAML em `src/content/`, uma pasta por entrada (projecto, sócio, secção da página inicial) com um ficheiro por língua. O código não tem texto escrito à mão.
- **Páginas:** a página inicial, a lista de projectos e uma página por projecto, em cada língua (`/`, `/projectos/`, `/projectos/<slug>/`, `/en/`, `/en/projects/`, `/en/projects/<slug>/`).
- **Componentes:** cada parte do site (cabeçalho, menu, pesquisa, secções, cartões) é um componente com o seu CSS e, quando precisa, um pequeno script.
- **Scripts:** um núcleo partilhado (scroll suave, transições entre páginas, revelações) em `src/scripts/`.

```
src/
  content/          conteúdo: site/, projects/, people/, sections/ (index.pt.md + index.en.md por pasta)
  content.config.ts campos de cada tipo de conteúdo
  assets/images/    fotografias ainda sem página de projecto
  i18n/             textos da interface (ui.ts) e endereços por língua (routes.ts)
  lib/              acesso ao conteúdo, navegação, pesquisa
  layouts/          estrutura comum das páginas (cabeçalho, SEO, rodapé)
  components/       layout/, ui/, sections/, home/, project/
  views/            página inicial e página de projecto, partilhadas pelas duas línguas
  pages/            rotas (finas: só chamam as views)
  scripts/          scripts do browser
  styles/           CSS global (tokens, tipos de letra, grelha) e por componente
  admin/            configuração do editor de conteúdo (campos de cada tipo, espelho de content.config.ts)
worker/             Worker do Cloudflare: o formulário de contacto (/api/contact) e o login do editor (/api/auth)
.github/workflows/  liga cada alteração do editor à sua pré-visualização (cms-preview.yml)
emails/             modelos MJML dos e-mails do formulário (compilados para worker/emails/ ao construir)
public/             tipos de letra, ícones, _headers
docs/               documentação detalhada
```

## Documentação

- [Editar o site](docs/editor.md): guia do editor em `/admin/`, para o cliente.
- [Editar o conteúdo](docs/content.md): pastas, campos, imagens, ligações, versão inglesa (os ficheiros por detrás do editor).
- [Publicar](docs/deploy.md): Cloudflare, variáveis, formulário de contacto, domínio e DNS, lista antes do lançamento.
- [Alterações em relação ao protótipo](docs/prototype-differences.md): para o cliente; inclui o que está por fazer e as ideias para mais tarde.
- [Nomes originais das fotografias](docs/photo-names.md).
