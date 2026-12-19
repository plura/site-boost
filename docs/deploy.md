# Publicar

O site é publicado como Worker do Cloudflare (plano gratuito), construído a partir deste repositório. As páginas são ficheiros estáticos; o único código no servidor é `worker/index.ts`, que recebe o formulário de contacto em `/api/contact`. A configuração está em `wrangler.jsonc`.

- Cada envio para `main` publica o site.
- Os outros ramos geram um endereço de pré-visualização (Worker → Deployments).
- Se a construção falhar, o site anterior continua online.
- Mudar uma variável só tem efeito na construção seguinte.

## Criar o Worker

Workers & Pages → Create → Import a repository → este repositório:

| Campo | Valor |
|---|---|
| Project name | `site-boost` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Variáveis de construção (Settings → Build → Variables and secrets):

| Variável | Valor |
|---|---|
| `SITE_URL` | `https://booststudio.pt` em produção; nas pré-visualizações pode ficar vazio (usa `localhost`) |
| `ROBOTS_NOINDEX` | `false` em produção; nas pré-visualizações fica vazio, que equivale a `true` (o `robots.txt` só indica o `sitemap.xml` com `false`) |
| `NODE_VERSION` | `24`, se a construção não ler o `.nvmrc` |
| `CF_ANALYTICS_TOKEN` | só em produção: o *token* do site no Cloudflare Web Analytics (ver «Estatísticas»); sem ele o site não conta visitas |
| `TURNSTILE_SITE_KEY` | chave pública do Turnstile (ver abaixo); sem ela fica a chave de teste, que aceita tudo |

## Formulário de contacto

O formulário envia para o Worker, que confirma com o Cloudflare Turnstile que quem envia é uma pessoa e manda a mensagem por e-mail através do [Resend](https://resend.com), com o endereço de quem escreveu como resposta. O e-mail do estúdio é Google Workspace: o Resend só precisa de registos DNS próprios, não mexe nos `MX`.

1. **Turnstile:** Cloudflare → Turnstile → Add widget, com o domínio (e o `workers.dev` enquanto for esse o endereço), modo *Managed*. Dá uma chave pública (`TURNSTILE_SITE_KEY`, variável de construção) e uma secreta.
2. **Resend:** criar conta, Domains → Add domain → `booststudio.pt`, e acrescentar no DNS os registos que indicar (`TXT`/`MX` num subdomínio `send.`, DKIM). Criar uma API key só com permissão de envio.
3. **Segredos do Worker** (Settings → Variables and secrets, tipo *Secret*; ficam fora do repositório e não se perdem a cada publicação): `TURNSTILE_SECRET` e `RESEND_API_KEY`.
Cada mensagem gera dois e-mails, feitos em MJML e compilados para `worker/emails/` em cada construção (`npm run emails`), cada um com uma versão em texto simples ao lado:

- `emails/studio.mjml`: o que o estúdio recebe, sempre em português.
- `emails/reply.mjml`: a resposta automática a quem escreveu, com uma cópia da mensagem, na língua da página de onde escreveu.
- Cabeçalho, rodapé (contactos, redes sociais, ©) e estilos comuns estão em `emails/_partials/`. Os textos vêm de `src/i18n/ui.ts` (`email`) e os contactos de `src/content/site/`.

Como a resposta automática vai para o endereço que for escrito, cada IP só pode enviar 3 mensagens por minuto (`ratelimits` em `wrangler.jsonc`).

4. O destinatário (`CONTACT_TO`) e o remetente (`CONTACT_FROM`, no domínio verificado) estão em `wrangler.jsonc`. Mudar o e-mail em `src/content/site/` não muda o destinatário.

Sem os segredos o formulário responde com erro e indica o e-mail do estúdio. Para o testar localmente: copiar `.dev.vars.example` para `.dev.vars` e correr `npm run preview:worker` (http://localhost:8787); as mensagens aparecem no terminal em vez de serem enviadas.

## Estatísticas

O site usa o [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) (gratuito): páginas vistas, de onde vêm as visitas, países, e a velocidade real das páginas (Core Web Vitals). Não usa cookies nem identifica visitantes, por isso não precisa de aviso de consentimento; convém referi-lo na política de privacidade.

1. Cloudflare → Analytics & Logs → Web Analytics → Add a site → `booststudio.pt`, com a instalação manual (sem injecção automática, para as visitas não contarem a dobrar).
2. Copiar o `token` do excerto de código mostrado para a variável de construção `CF_ANALYTICS_TOKEN` (ambiente de produção) e publicar de novo.

- As pré-visualizações e as construções locais ficam sem a variável e não contam visitas.
- O código está em `src/components/layout/Analytics.astro`. Só carrega quando a página é mostrada: as páginas preparadas em segundo plano (*speculation rules*) e nunca abertas não contam.
- As pesquisas no Google que trazem visitas vêem-se na Search Console, não aqui.

## Editor de conteúdo (/admin)

O botão «Iniciar sessão com GitHub» passa pelo próprio Worker (`/api/auth`, `/api/callback`, em `worker/cms-auth.ts`), através de uma GitHub App instalada só neste repositório: quem entra só pode mexer no conteúdo e nos pull requests deste site, nada mais da sua conta.

1. **Criar a app:** GitHub → Settings (da conta dona do repositório) → Developer settings → GitHub Apps → New GitHub App:
   - *GitHub App name:* um nome único no GitHub, por exemplo `BOOST Conteudo`. É o que aparece ao autorizar.
   - *Homepage URL:* o endereço do site.
   - *Callback URL:* `https://<endereço>/api/callback`, um por endereço onde o editor vai ser usado (o `workers.dev`, depois o domínio; até 10).
   - *Expire user authorization tokens:* ligado (as sessões duram 8 horas e renovam-se sozinhas).
   - *Request user authorization (OAuth) during installation:* desligado. *Webhook → Active:* desligado.
   - *Repository permissions:* `Contents` e `Pull requests` em *Read and write*; `Commit statuses` em *Read-only*, para o editor encontrar as pré-visualizações (`Metadata` fica em *Read-only*, obrigatório).
   - *Where can this GitHub App be installed:* *Any account* (app pública). Com *Only on this account* a app é privada e o GitHub mostra um 404 a quem não pertence à conta dona, mesmo sendo colaborador. Pública não dá acesso a nada: a app continua instalada só neste repositório.
2. **Instalar:** na página da app → Install App → só o repositório `site-boost`.
3. **Credenciais:** o *Client ID* vai para `GITHUB_CLIENT_ID` em `wrangler.jsonc` (não é secreto); *Generate a new client secret* vai para o segredo do Worker `GITHUB_CLIENT_SECRET`.
4. **Quem edita** precisa de conta GitHub com acesso de escrita ao repositório (Settings → Collaborators). As alterações ficam em nome dessa conta.

Sem as credenciais o editor mostra um erro ao iniciar sessão. Localmente, «Trabalhar com repositório local» edita os ficheiros do disco sem iniciar sessão.

**Publicação** (`publish_mode: preview` em `src/admin/config.ts`): cada gravação vai para um ramo `cms/<colecção>/<entrada>` com um pull request; o Cloudflare constrói a pré-visualização e «Publicar» junta o pull request a `main`. O editor encontra a pré-visualização por um *commit status* `Deploy preview`, que `.github/workflows/cms-preview.yml` copia do comentário do Cloudflare no pull request. Para gravar directamente em `main`, mudar para `publish_mode: 'simple'` (publicar ou fechar antes os pull requests abertos pelo editor).

- Não pode existir um ramo chamado `cms`: o Git não o deixa coexistir com os ramos `cms/…` do editor.

## Pré-visualizações dos ramos

Cada envio para um ramo que não seja `main` gera uma pré-visualização em `https://<ramo>-site-boost.boost-152.workers.dev` (o Cloudflare corre `wrangler preview`). As pré-visualizações não herdam as variáveis de produção: têm as suas no bloco `previews` de `wrangler.jsonc`.

- O formulário de contacto não envia e-mails nas pré-visualizações (`MAIL_DRY_RUN`): nem para o estúdio nem a resposta automática.
- O único segredo de que precisam é `GITHUB_CLIENT_SECRET`, para entrar no editor. No Cloudflare: Variables and secrets, ambiente *Previews*.
- Para o botão do GitHub funcionar numa pré-visualização, o endereço `https://<ramo>-site-boost.boost-152.workers.dev/api/callback` tem de estar nos *Callback URLs* da GitHub App.

## Domínio e DNS

- O domínio `booststudio.pt` está registado no Dominios.PT; o DNS está na Cloudflare (conta Boost) desde 2026-11-20.
- `booststudio.pt` e `www.booststudio.pt` são Custom Domains do Worker `site-boost`. "Always Use HTTPS" está activo.
- `www.booststudio.pt` redirecciona (301) para `https://booststudio.pt` através de uma Redirect Rule da zona («www to apex»), mantendo o caminho e a query string.
- **O e-mail é Google Workspace.** Não alterar nem apagar os registos `MX`, o `TXT` `google-site-verification`, nem os `CNAME` `mail` e `drive` (`ghs.googlehosted.com`). Não activar o Email Routing da Cloudflare.
- **Registos do site** (não apagar): `resend._domainkey` (`TXT`, DKIM), `send` e `rsend` (`CNAME` para `*.forge.rmta.net`) são do Resend, o envio do formulário; `_dmarc` (`TXT`, `v=DMARC1; p=none;`) é a política do domínio, só informativa; um `TXT` `google-site-verification` na raiz é da Search Console. Todos desde 2026-11-20.
- O Resend está na região UE (Irlanda), com o domínio verificado e uma API key `site-boost` só de envio. O Turnstile tem o widget «booststudio.pt contact form» (modo *Managed*, `booststudio.pt` e `www`).
- `backup.booststudio.pt` é um registo `A` para o antigo alojamento cPanel e tem de ficar DNS only (nuvem cinzenta), para o AutoSSL do cPanel continuar a renovar o certificado.
- Os pormenores e os passos para reverter estão no plura-private (`booststudio-dns-cloudflare.md`).

## Antes de abrir o site ao público

- Feito em 2026-11-20: `SITE_URL` e `ROBOTS_NOINDEX=false`, Search Console com o `sitemap.xml`, Turnstile e Resend.
- Formulário de contacto: uma mensagem de teste recebida.
- Política de privacidade: o formulário recolhe dados pessoais; por agora só tem uma frase por baixo.
- E-mail do estúdio (Google Workspace, fora do site): falta o `SPF` na raiz (`v=spf1 include:_spf.google.com ~all`) e, provavelmente, a DKIM do Google; sem eles, os e-mails do estúdio vão mais facilmente para spam.
- Créditos das fotografias: os campos existem (`credit` em cada fotografia, `credits` em cada projecto), mas ainda não estão preenchidos nem aparecem no site.
- Destino da ligação «Ver percurso» (João Bravo da Costa).
