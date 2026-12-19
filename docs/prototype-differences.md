# Site da BOOST: alterações em relação ao protótipo

O protótipo (github.com/onenotzero/website) foi reconstruído em Astro como site estático, alojado na Cloudflare. O design, a paginação e as animações são os do protótipo: as posições e os tamanhos dos elementos foram medidos contra ele no computador e no telemóvel e coincidem.

## Acrescentado ao protótipo

- **Versão em inglês** em `/en/`, com todos os textos, descrições das fotografias e textos da interface traduzidos. As traduções são provisórias e ficam para o estúdio rever.
- **Botão de língua** (novo no design): uma pílula no cabeçalho, igual às pílulas das secções e colocada antes do ícone de pesquisa, que mostra a outra língua ("EN" nas páginas em português, "PT" nas páginas em inglês). Leva à mesma página, e à mesma secção, na outra língua, e continua visível no telemóvel.
- **A morada nova**, Rua do Centro Cultural 15A, 1700-106 Lisboa, no cartão de contacto e no rodapé.
- **O logótipo** escreve-se BOOST, em maiúsculas, no mesmo tipo de letra (Inter 900), no cabeçalho e no rodapé.
- **O ícone do site** (favicon e ícone do ecrã principal do telemóvel): o B do logótipo, claro sobre um quadrado preto.
- **Instagram e LinkedIn do estúdio** no rodapé, por baixo do email e do telefone, como texto no mesmo estilo (abrem num separador novo).
- **A morada abre o Google Maps** (num separador novo). No cartão de contacto está sublinhada como o email e o telefone acima dela; no rodapé mantém o aspecto anterior.
- **Ligações dentro do texto**, como no Google Doc: na biografia de João Bravo da Costa (RIBA Europe Chapter, Architectural Association, os projectos e as publicações) e em Cultura, nas áreas de trabalho (Television Cultural Centre). Aparecem sublinhadas a cheio, num traço fino, e abrem num separador novo. O protótipo não tinha ligações no texto corrido.

- **Formulário de contacto** (novo no design): uma linha no fundo do cartão de contacto, por baixo do texto e da fotografia, com nome, e-mail, telefone (opcional) e mensagem. A mensagem chega por e-mail ao estúdio, e responder-lhe responde a quem escreveu. Quem escreve recebe uma resposta automática com uma cópia da mensagem, em português ou inglês conforme a página. Uma verificação do Cloudflare, normalmente invisível, trava os envios automáticos. Sem JavaScript o formulário não aparece e fica o e-mail do cartão.

- **Editor de conteúdo** em https://booststudio.pt/admin/: os textos, as fotografias, os projectos, os sócios e os contactos editam-se no browser, nas duas línguas. Cada alteração pode ser vista numa pré-visualização do site antes de ser publicada. O guia está em `docs/editor.md`.

- **Lista de todos os projectos** em `/projectos/` (`/en/projects/`), aberta pelo botão Projectos do cabeçalho, pelo menu, pelo rodapé e por «Ver projectos» na abertura (antes levavam à secção dos projectos em destaque na página inicial), e pela ligação no fim de cada página de projecto. No topo, um carrossel com os projectos em destaque (três à vista no computador, com setas; um no telemóvel, a deslizar com o dedo). Por baixo, um projecto por linha, com fotografia, nome, tipologia, anos, estado e o início da descrição, em colunas alinhadas no computador. Ordem cronológica, a entrega mais recente no topo. Entraram os 35 projectos do site antigo, cada um com página própria (por agora só com a capa e a descrição curta). Seis aparecem em destaque, como cartões na página inicial, sob o título «Projectos em destaque» (antes «Projectos»): «Rocio», Rua de São Paulo 91, Arcus Park, «Blue Villas», «The Frame» e «Jungle Lofts».

- **Menos movimento para quem o pede.** Quem tem activa a opção «reduzir movimento» do sistema (Windows, macOS, iOS, Android) vê o site sem scroll suave, sem cursor próprio, sem cortina nem fotografia a crescer entre páginas, sem fotografias a mudar sozinhas e sem efeitos ao fazer scroll. O conteúdo e o design são os mesmos.

- **Estatísticas de visitas**, com o Cloudflare Web Analytics: páginas vistas, origem das visitas e velocidade real das páginas. Sem cookies e sem identificar visitantes, por isso sem aviso de consentimento. Vêem-se na conta Cloudflare do estúdio.

## Alterado a pedido do estúdio

- **Método** tem outra fotografia entre a introdução e os parágrafos: a escada em madeira, em vez do interior revestido a madeira.

## Como foi reconstruído, e porquê

- **Endereços reais.** Cada projecto tem o seu endereço (`/projectos/casa-em-west-cliffs/`) e as secções passam a `/#estudio` em vez de `#/estudio`. Os links partilhados mostram o título e a fotografia certos no WhatsApp, no LinkedIn e afins, e os motores de pesquisa podem indexar cada página quando for permitido.
- **Abrir um projecto carrega uma página nova.** A cortina ou a fotografia que cresce continuam a tapar a mudança. O Chrome e o Edge carregam a página seguinte antecipadamente, por isso é instantâneo; no Safari e no Firefox a cortina pode ficar um momento mais.
- **As fotografias são optimizadas automaticamente.** Os originais ficam guardados; o site serve AVIF/WebP no tamanho que cada ecrã precisa, em vez dos 11 MB de JPEG.
- **Todas as fotografias têm descrição** (para leitores de ecrã e motores de pesquisa), escrita a partir do inventário de fotografias.
- **Cada página tem título, descrição e imagem de pré-visualização próprios.** A descrição de um projecto vem do primeiro parágrafo, salvo se for escrita uma à parte.
- **Os motores de pesquisa e as ferramentas de IA recebem os dados do estúdio e de cada projecto de forma estruturada** (schema.org): o estúdio na página inicial e, em cada projecto, o nome, o local, a tipologia, o estado e o estúdio como autor. O ficheiro `/llms.txt` resume o estúdio e lista todos os projectos, em português e em inglês, com a descrição de cada um.
- **O site lê-se sem JavaScript.** O protótipo mostrava uma página em branco.
- **Os textos alteram-se no editor de conteúdo** e ficam guardados em ficheiros markdown no repositório, em vez de serem importados do Google Doc.
- **Os ficheiros das fotografias mudaram de nome** e estão agrupados por projecto; o ficheiro `docs/photo-names.md` faz a correspondência entre cada nome novo e o original.

## Mantido como no protótipo

- As ligações ainda sem destino (como «Ver percurso») aparecem com sublinhado pontilhado e não são clicáveis.
- A caixa de pesquisa não recebe o foco quando a pesquisa abre.

## Pedido ao estúdio

- Os créditos das fotografias, e onde devem aparecer.
- O destino de "Ver percurso" (João Bravo da Costa). Sugestão: uma página própria, como as dos projectos, com a biografia completa.
- Uma política de privacidade, para ligar a partir do formulário de contacto.

## Ainda por fazer

- Uma galeria de fotografias nas páginas de projecto (precisa de design). O editor já aceita fotografias para a galeria, mas ainda não aparecem no site.

## Ideias para mais tarde

- **Página de projectos:** uma grelha com todos os projectos, cada um com ligação para a sua página.
- **Página de equipa:** os dois sócios e os restantes elementos da equipa, cada um com ligação para a sua página.
- **Página individual de cada membro da equipa** (sócio ou não), com o percurso e a biografia completa. Seria o destino de «Ver percurso», que hoje não tem ligação.
- **Notícias ou blog:** uma área com artigos sobre obras, prémios, publicações e a vida do estúdio, cada um com a sua página, e uma página com a lista de todos. Os artigos seriam escritos e publicados no editor, como os projectos.
