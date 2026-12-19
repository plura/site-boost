# Editar o site

O texto e as fotografias do site editam-se no editor de conteúdo, em https://booststudio.pt/admin/. O editor funciona no browser do computador e não requer instalação.

## Sumário

- [Acesso](#acesso)
- [Organização do editor](#organização-do-editor): áreas, entradas e língua da interface
- [Conteúdo editável](#conteúdo-editável)
- [Português e inglês](#português-e-inglês)
- [Texto](#texto) e [Fotografias](#fotografias)
- Áreas: [Projectos](#projectos), [Lista de projectos](#lista-de-projectos), [Página inicial](#página-inicial), [Sócios](#sócios), [Definições](#definições)
- [Guardar e publicar](#guardar-e-publicar): passos, [pré-visualização](#pré-visualização) e avisos
- [Ajuda](#ajuda)

## Acesso

1. É necessária uma conta GitHub com acesso ao site. O acesso é dado pela Plura, a partir do nome de utilizador da conta.
2. No editor, clicar em **Iniciar sessão com GitHub** (*Sign In with GitHub*).
3. Na primeira utilização, o GitHub pede autorização para a app *Plura CMS - BOOST Studio*: clicar em **Authorize**. A app só tem acesso ao site da BOOST e a nenhuma outra parte da conta.

Cada alteração fica registada com a data e o nome de quem a fez, e é sempre possível repor uma versão anterior (através da Plura).

## Organização do editor

- À esquerda ficam as áreas (Projectos, Página inicial, Lista de projectos, Sócios, Definições); ao centro, as entradas da área seleccionada. Uma entrada abre-se para edição ao clicar nela.
- A interface aparece em português ou em inglês, conforme a língua do browser. A língua muda-se no menu da conta (a fotografia no canto superior direito), em *Definições* (*Settings*).

| Português | Inglês | Função |
|---|---|---|
| Guardar | Save | guarda a alteração sem mudar o site |
| Publicar | Publish | põe no site as alterações guardadas |
| Guardar e publicar | Save and Publish | faz as duas coisas de uma vez |
| Rascunho | Draft | assinala uma entrada com alterações guardadas e ainda não publicadas |
| Novo | New | cria um projecto ou um sócio |

## Conteúdo editável

| Área | Conteúdo |
|---|---|
| **Projectos** | um projecto por entrada: nome, título, ficha, datas, fotografias, texto |
| **Lista de projectos** | o título e a introdução da página `/projectos/` |
| **Página inicial** | as secções Abertura, Estúdio, Equipa, Método, Áreas de trabalho e Contacto |
| **Sócios** | nome, função, biografia e ligações de cada sócio |
| **Definições** | contactos, redes sociais, e título e descrição para os motores de pesquisa |

O design, a ordem das secções e os textos da interface (botões, menu, mensagens do formulário) não se editam no editor; ficam a cargo da Plura.

## Português e inglês

Cada entrada abre com as duas línguas lado a lado.

- O português é obrigatório e o inglês é opcional: um campo em inglês deixado vazio aparece em português no site.
- As traduções inglesas actuais são provisórias e podem ser revistas livremente.
- As fotografias e as ligações são comuns às duas línguas; só as descrições e os textos se traduzem. Ao mudar a ordem das fotografias, convém confirmar que as descrições em inglês acompanharam a mudança.

## Texto

- **Frases grandes** (Abertura, Estúdio, Método): cada item da lista corresponde a uma linha no site.
- **Texto corrido:** parágrafos e ligações. Para criar uma ligação, seleccionar as palavras e usar o botão de ligação. O site não usa negrito, títulos nem listas dentro do texto, pelo que o editor não os disponibiliza.
- **Ligação por definir:** numa lista de ligações, um *Destino* vazio faz a ligação aparecer com sublinhado pontilhado e sem clique, até ter destino.

## Fotografias

- Carregar o ficheiro original, em JPEG. O editor reduz-o a 2560 px (o maior tamanho que o site usa) e converte-o em WebP antes de o guardar, por isso uma fotografia de 10 MB passa a ter cerca de 1 MB e várias podem ser guardadas de uma só vez. O nome do ficheiro fica sem espaços, acentos nem símbolos. O site gera depois as versões leves para cada ecrã.
- Enquanto o editor estiver aberto, não se deve alterar no computador (no Bridge, por exemplo) um ficheiro já escolhido: o browser deixa de o conseguir ler e a gravação falha.
- A **descrição** é obrigatória: é o que ouve quem usa um leitor de ecrã e o que os motores de pesquisa lêem. Basta uma frase simples sobre o que se vê.
- O **crédito** (autor da fotografia) é opcional.

## Projectos

- **Novo** cria um projecto. O endereço da página (`/projectos/<nome>/`) é gerado a partir do nome no momento da criação, só com letras sem acentos, algarismos e hífens («Rocio», Pátio do Salema dá `rocio-patio-do-salema`), e não muda depois, mesmo que o nome mude.
- **Fotografia de capa:** obrigatória. Aparece no cartão da página inicial e no topo da página do projecto.
- **Galeria:** ainda não aparece no site, porque a galeria das páginas de projecto está por desenhar. As fotografias acrescentadas desde já ficam guardadas e passam a aparecer quando a galeria existir.
- **Título:** a frase por baixo do nome. Obrigatório nos projectos em destaque, porque aparece no cartão; nos outros, opcional.
- **Estado** e **Resultado:** nos concursos, o resultado (por exemplo «3.º lugar») aparece a seguir ao estado: «Concurso, 3.º lugar».
- **Início** e **Entrega:** só o ano. A lista mostra «2019–2025», um só ano quando começa e acaba no mesmo, e «Desde 2021» enquanto não há entrega.
- **Em destaque:** o projecto aparece como cartão na página inicial, no carrossel da lista de projectos e no menu, e nos «outros projectos» no fim de cada página de projecto. Todos os projectos, em destaque ou não, têm página própria e aparecem na lista e na pesquisa. O filtro *Em destaque*, no topo da área, mostra só esses.
- **Ordem:** só conta nos projectos em destaque; os números mais baixos aparecem primeiro.
- **Descrição para motores de pesquisa:** opcional, até 160 caracteres. Na sua falta, usa-se o início da introdução. Convém escrevê-la: é o texto que aparece nos resultados do Google, nas pré-visualizações dos links e no resumo do site para ferramentas de IA (`/llms.txt`). Deve dizer o que é o projecto, onde fica e o que a BOOST fez.

## Lista de projectos

A página `/projectos/` abre com um carrossel dos projectos em destaque e mostra depois todos os projectos, um por linha: fotografia, nome, tipologia, anos, estado e o início da descrição. A ordem é automática: a entrega mais recente no topo; no mesmo ano, concluídos, depois em obra, em licenciamento, em projecto e concursos; os projectos ainda sem entrega ficam no fim. Para mudar a posição de um projecto, mudar-lhe as datas ou o estado.

Na área **Lista de projectos** editam-se o título da página, a introdução e a descrição para os motores de pesquisa.
- **Descrição para motores de pesquisa:** opcional, até 160 caracteres. Na sua falta, usa-se o início da introdução.

## Página inicial

Cada secção tem campos próprios, e o editor só permite guardar dentro destes limites:

| Secção | Fotografias | Notas |
|---|---|---|
| **Abertura** | pelo menos 1, em alternância automática | o *Lema* é a frase a toda a largura, a seguir às fotografias |
| **Estúdio** | exactamente 2 | |
| **Equipa** | pelo menos 4, numa faixa | |
| **Método** | 1, opcional | aparece entre a introdução e os parágrafos |
| **Áreas de trabalho** | nenhuma | cada área tem um nome e um texto, que pode incluir ligações |
| **Contacto** | 1 | o e-mail, o telefone e a morada editam-se em Definições |

O *Título* de cada secção é também o nome que aparece no menu.

## Sócios

- Nome, função, biografia e ligações. Os sócios aparecem pela ordem do campo *Ordem*.
- «Ver percurso» fica sem destino (sublinhado pontilhado) até existir uma página para o percurso.

## Definições

Os contactos (e-mail, telefone, morada e ligação para o mapa), o Instagram e o LinkedIn, e o título e a descrição da página inicial para os motores de pesquisa (até 160 caracteres).

## Guardar e publicar

Guardar não altera o site: as alterações ficam pendentes até serem verificadas e publicadas.

### Passos

1. **Guardar** regista a alteração à parte, sem a publicar. O editor não permite guardar enquanto faltar um campo obrigatório e assinala os campos em falta.
2. A entrada passa a ter a etiqueta **Rascunho** e, ao lado, um ícone a rodar enquanto a [pré-visualização](#pré-visualização) é preparada (2 a 4 minutos). Quando fica pronta, o ícone dá lugar a uma seta, que a abre.
3. Com a alteração confirmada, abrir a entrada e clicar em **Publicar**. O site actualiza-se em 2 a 4 minutos. Caso contrário, continuar a editar e guardar de novo.

### Pré-visualização

A pré-visualização é uma cópia completa do site, já com a alteração guardada, num endereço próprio (do tipo `https://cms-projects-<projecto>-site-boost.boost-152.workers.dev`). Serve para ver o resultado tal como vai ficar, antes de o publicar.

- Abre na página da entrada alterada: um projecto na sua página, uma secção da página inicial no ponto onde aparece.
- Cada entrada tem a sua própria pré-visualização, que mostra apenas as alterações dessa entrada. Uma alteração por publicar não aparece no site, mesmo que entretanto se publiquem outras.
- Cada nova gravação da mesma entrada actualiza a mesma pré-visualização, no mesmo endereço.
- O endereço pode ser enviado a quem precise de ver a alteração antes de ser publicada; não é preciso iniciar sessão para o abrir. Os motores de pesquisa não o indexam.
- Na pré-visualização, o formulário de contacto não envia mensagens.
- Se o ícone continuar a rodar ao fim de alguns minutos, basta recarregar a página do editor.

### Guardar e publicar de uma vez

**Guardar e publicar** guarda e publica sem passar pela pré-visualização. Serve para correcções pequenas que não precisam de verificação prévia, como uma gralha.

### Avisos

Se aparecer o aviso *The entry has been changed since you opened it*, clicar em **OK** e depois em **Publicar**. O que foi guardado não se perde.

## Ajuda

Dúvidas, ou alterações que o editor não permita, ficam a cargo da Plura. O que falta fazer no site (galeria, páginas novas) está listado em [Alterações em relação ao protótipo](prototype-differences.md#ainda-por-fazer).
