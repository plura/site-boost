# Editar o conteúdo

Referência dos ficheiros por detrás do editor. Para editar pelo editor em `/admin/`, ver [editor.md](editor.md).

Todo o texto está em `src/content/`. Cada entrada é uma pasta com um ficheiro por língua: `index.pt.md` e `index.en.md` (`site/` usa `index.pt.yaml` e `index.en.yaml`). O ficheiro tem um cabeçalho entre `---` com os campos, seguido dos parágrafos. Os campos estão definidos em `src/content.config.ts`; se um faltar ou estiver errado, `npm run dev` e `npm run build` mostram o erro e o ficheiro.

| Pasta | O que contém |
|---|---|
| `site/` | nome, título e descrição da página inicial, e-mail, telefone, morada e ligação para o mapa (`mapUrl`, opcional), perfis do estúdio (`social`: Instagram, LinkedIn) (`index.pt.yaml`) |
| `projects/<slug>/` | um projecto e as suas imagens (em `images/`); o nome da pasta é o endereço (`/projectos/<slug>/`) |
| `sections/projects/` | a página `/projectos/`, com a lista de todos os projectos: título, introdução, descrição (opcional) |
| `people/<nome>/` | um sócio: nome, função, ligações; o texto é a biografia |
| `sections/opening/` | abertura: frase, lema, fotografias, ligações; o texto é o parágrafo de introdução |
| `sections/studio/` | estúdio: título, frase, introdução, duas fotografias |
| `sections/team/` | equipa: título, fotografias da faixa; o texto é o parágrafo |
| `sections/method/` | método: título, frase, introdução, fotografia (opcional); o texto são os parágrafos |
| `sections/areas/` | áreas de trabalho: título e lista |
| `sections/contact/` | contacto: título, texto, fotografia |

## Projectos

Campos: `name`, `title` (obrigatório nos projectos em destaque), `typology` (`habitacao`, `turismo`, `escritorios`, `reabilitacao`, `cultura`, `equipamentos`, `comercio`), `location`, `status` (`em-projecto`, `em-licenciamento`, `em-obra`, `concluido`, `concurso`), `result` (opcional, nos concursos: «3.º lugar»), `start` e `end` (anos, opcionais; sem `end` a lista mostra «Desde <start>»), `featured` (aparece na página inicial, no menu e nos outros projectos de cada página; todos os projectos têm página e aparecem na lista e na pesquisa), `order` (só nos projectos em destaque), `cover`, `gallery` (ainda não aparece no site: a galeria está por desenhar), `credits`, `lead` (o primeiro parágrafo, em letra grande) e, opcional, `description` (para motores de pesquisa; sem ela usa-se o início do `lead`).

A lista em `/projectos/` ordena-se sozinha: `end` mais recente no topo; no mesmo ano, por estado (concluído, em obra, em licenciamento, em projecto, concurso) e depois por `start`; os projectos sem `end` ficam no fim.

Para acrescentar um projecto, copiar uma pasta existente, mudar-lhe o nome e trocar as imagens.

## Imagens

As de um projecto (fotografias, imagens 3D, desenhos) ficam em `images/`, dentro da pasta do projecto; as restantes (abertura, estúdio, equipa, método, contacto) em `src/assets/images/<projecto>/`, até esse projecto ter página própria. São referidas com o caminho relativo ao ficheiro e um texto alternativo obrigatório:

```yaml
cover:
  src: ./images/obra-vista-aerea.jpg
  alt: Vista aérea da obra da Casa em West Cliffs, com o mar ao fundo
  credit: Nome do fotógrafo   # opcional
```

Basta guardar o original (o editor reduz a 2560 px e converte em WebP o que lá se carrega); o site gera as versões AVIF/WebP nos tamanhos necessários. Os nomes originais das fotografias estão em [photo-names.md](photo-names.md).

## Ligações

`href: null` (ou vazio) mostra a ligação sublinhada a pontos e sem destino («por definir»). Dentro do texto corrido (o texto depois do cabeçalho e o `text` das áreas de trabalho), uma ligação escreve-se `[texto](https://…)`; as que levam a outros sites abrem num separador novo. No `index.en.md` repete-se a ligação com o texto traduzido.

## Textos da interface

Os textos que não são conteúdo (botões, rótulos, mensagens, nomes das tipologias e dos estados) estão em `src/i18n/ui.ts`.

## Versão inglesa

Está em `/en/` (`/en/projects/<slug>/`). Cada `index.en.md` tem só os campos traduzidos (nomes, títulos, textos, textos alternativos das fotografias, rótulos das ligações) e o texto; o resto (tipologia, estado, ordem, fotografias, endereços das ligações) vem do `index.pt.md`.

- As listas correspondem às do `index.pt.md` pela ordem: a terceira fotografia do `index.en.md` é a terceira do `index.pt.md`.
- Um campo do `index.pt.md` que não exista no `index.en.md` aparece em português.
- As traduções actuais são provisórias.
