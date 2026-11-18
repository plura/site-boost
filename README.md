# BOOST — site

Site da BOOST, estúdio de arquitectura em Lisboa. Feito com [Astro](https://astro.build), gera páginas estáticas e é publicado como Worker do Cloudflare.

## Correr localmente

Requer Node 24 (ver `.nvmrc`).

```sh
npm install
npm run dev        # http://localhost:4321, recarrega ao editar
npm run build      # verifica os tipos e gera o site em dist/
npm run preview    # serve dist/ tal como vai ser publicado
```

## Editar o conteúdo

Todo o texto está em `src/content/`. Cada entrada é uma pasta com um ficheiro por língua: `pt.md` e `en.md` (`site/` usa `pt.yaml` e `en.yaml`). O ficheiro tem um cabeçalho entre `---` com os campos, seguido dos parágrafos. Os campos estão definidos em `src/content.config.ts`; se um faltar ou estiver errado, `npm run dev` e `npm run build` mostram o erro e o ficheiro.

| Pasta | O que contém |
|---|---|
| `site/` | nome, título e descrição da página inicial, e-mail, telefone, morada e ligação para o mapa (`mapUrl`, opcional), perfis do estúdio (`social`: Instagram, LinkedIn) (`pt.yaml`) |
| `projects/<slug>/` | um projecto e as suas imagens (em `images/`); o nome da pasta é o endereço (`/projectos/<slug>/`) |
| `people/<nome>/` | um sócio: nome, função, ligações; o texto é a biografia |
| `sections/opening/` | abertura: frase, lema, fotografias, ligações; o texto é o parágrafo de introdução |
| `sections/studio/` | estúdio: título, frase, introdução, duas fotografias |
| `sections/team/` | equipa: título, fotografias da faixa; o texto é o parágrafo |
| `sections/method/` | método: título, frase, introdução, fotografia; o texto são os parágrafos |
| `sections/areas/` | áreas de trabalho: título e lista |
| `sections/contact/` | contacto: título, texto, fotografia |

**Projectos.** Campos: `name`, `title`, `typology` (`habitacao`, `turismo`, `escritorios`, `reabilitacao`, `cultura`), `location`, `status` (`em-projecto`, `em-licenciamento`, `em-obra`, `concluido`), `featured` (aparece na página inicial, no menu e na pesquisa), `order`, `cover`, `gallery`, `credits`, `lead` (o primeiro parágrafo, em letra grande) e, opcional, `description` (para motores de busca; sem ela usa-se o início do `lead`). Para acrescentar um projecto, copiar uma pasta existente, mudar-lhe o nome e trocar as imagens.

**Imagens.** As de um projecto (fotografias, imagens 3D, desenhos) ficam em `images/`, dentro da pasta do projecto; as restantes (abertura, estúdio, equipa, método, contacto) em `src/assets/images/<projecto>/`, até esse projecto ter página própria. São referidas com o caminho relativo ao ficheiro e um texto alternativo obrigatório:

```yaml
cover:
  src: ./images/obra-vista-aerea.jpg
  alt: Vista aérea da obra da Casa em West Cliffs, com o mar ao fundo
  credit: Nome do fotógrafo   # opcional
```

Basta guardar o original; o site gera as versões AVIF/WebP nos tamanhos necessários.

**Ligações.** `href: null` mostra a ligação sublinhada a pontos e sem destino («por definir»). Dentro do texto corrido (o texto depois do cabeçalho e o `text` das áreas de trabalho), uma ligação escreve-se `[texto](https://…)`; as que levam a outros sites abrem num separador novo. No `en.md` repete-se a ligação com o texto traduzido.

**Interface.** Os textos que não são conteúdo (botões, rótulos, mensagens, nomes das tipologias e dos estados) estão em `src/i18n/ui.ts`.

**Versão inglesa.** Está em `/en/` (`/en/projects/<slug>/`). Cada `en.md` tem só os campos traduzidos (nomes, títulos, textos, textos alternativos das fotografias, rótulos das ligações) e o texto; o resto (tipologia, estado, ordem, fotografias, endereços das ligações) vem do `pt.md`. As listas correspondem às do `pt.md` pela ordem: a terceira fotografia do `en.md` é a terceira do `pt.md`. Um campo do `pt.md` que não exista no `en.md` aparece em português. As traduções actuais são provisórias. O botão EN/PT no cabeçalho leva à mesma página (e à mesma secção) na outra língua.

### Nomes originais das fotografias

As fotografias foram renomeadas; esta tabela ajuda a encontrar o original (por exemplo, para os créditos). Os caminhos sem pasta indicada são relativos a `src/assets/images/`.

| Original | No site |
|---|---|
| `imgi_12_BOOST-WCD50_OBRA-12_COVER.jpg` | `src/content/projects/casa-em-west-cliffs/images/obra-vista-aerea.jpg` |
| `RAB10A-4.jpg` | `src/content/projects/rua-alexandre-braga/images/edificio-entardecer.jpg` |
| `imgi_21_BOOST-RSP91_23.jpg` | `rsp91/interior-laranja.jpg` |
| `imgi_3_BOOST-RSP91_03.jpg` | `rsp91/fachada-azulejo.jpg` |
| `imgi_31_BOOST-RSP91_33.jpg` | `rsp91/sala-de-refeicoes.jpg` |
| `imgi_10_JungleLoftsARX_FN0729 (1).jpg` | `jungle-lofts/terracos.jpg` |
| `imgi_23_JungleLoftsARX_FN1460.jpg` | `jungle-lofts/fachada-arcos.jpg` |
| `imgi_14_JungleLoftsARX_FN0588.jpg` | `jungle-lofts/edificio-jardim.jpg` |
| `imgi_21_JungleLoftsARX_FN1368.jpg` | `jungle-lofts/escada.jpg` |
| `imgi_7_BOOST-PDP_20250729_ARX-THE-FRAME-011.jpg` | `the-frame/exterior.jpg` |
| `imgi_25_BOOST-PDP_20250729_ARX-THE-FRAME-055.jpg` | `the-frame/varandas.jpg` |
| `imgi_23_BOOST-PDP_20250729_ARX-THE-FRAME-057.jpg` | `the-frame/interior-madeira.jpg` |
| `imgi_137_ALEGROSINTRA_011-1.jpg` | `alegro-sintra/estrutura.jpg` |
| `imgi_30_ALEGROSINTRA_025.jpg` | `alegro-sintra/corredor.jpg` |
| `imgi_9_ALEGROSINTRA_006.jpg` | `alegro-sintra/atrio.jpg` |
| `imgi_6_BOOST-AC60_IMG_2179.jpg` | `ac60/escritorio.jpg` |
| `imgi_3_BOOST-AAA23_001.jpg` | `aaa23/atrio-arcos.jpg` |

## Publicar

O site é publicado como Worker do Cloudflare (só ficheiros estáticos, plano gratuito), construído a partir deste repositório. A configuração está em `wrangler.jsonc`.

Criar o Worker (Workers & Pages → Create → Import a repository → este repositório):

| Campo | Valor |
|---|---|
| Project name | `site-boost` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Variáveis de construção (Settings → Build → Variables and secrets):

| Variável | Valor |
|---|---|
| `SITE_URL` | endereço público: o `https://site-boost.<subdomínio>.workers.dev` até haver domínio, depois `https://booststudio.pt` |
| `ROBOTS_NOINDEX` | `true` enquanto o site não deve aparecer nos motores de busca; `false` para o abrir (o `robots.txt` passa então a indicar o `sitemap.xml`) |
| `NODE_VERSION` | `24`, se a construção não ler o `.nvmrc` |

Cada envio para `main` publica o site; os outros ramos geram um endereço de pré-visualização (Worker → Deployments). Se a construção falhar, o site anterior continua online. Mudar uma variável só tem efeito na construção seguinte.

### Ligar o domínio

1. Add a domain → o domínio, plano Free. O Cloudflare importa os registos DNS actuais.
2. Antes de continuar, confirmar que estão lá os registos do e-mail (`MX`, `SPF`/`TXT`, `DKIM`, `mail`, `autodiscover`): o e-mail continua no alojamento actual e deixa de funcionar se faltarem.
3. No registo do domínio (onde foi comprado), trocar os servidores de nomes pelos dois que o Cloudflare indicar.
4. Com o domínio activo: Worker → Settings → Domains & Routes → Add → Custom domain, com o domínio e o `www`.
5. Mudar `SITE_URL` para o domínio e voltar a construir.

## Antes de abrir o site ao público

- Definir `SITE_URL` com o domínio definitivo e `ROBOTS_NOINDEX=false`.
- Registar o domínio no Google Search Console e submeter `https://booststudio.pt/sitemap.xml`.
- Créditos das fotografias: os campos existem (`credit` em cada fotografia, `credits` em cada projecto), mas ainda não estão preenchidos nem aparecem no site.
- Destino da ligação «Ver percurso» (João Bravo da Costa).
