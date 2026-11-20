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
| `TURNSTILE_SITE_KEY` | chave pública do Turnstile (ver abaixo); sem ela fica a chave de teste, que aceita tudo |

## Formulário de contacto

O formulário envia para o Worker, que confirma com o Cloudflare Turnstile que quem envia é uma pessoa e manda a mensagem por e-mail através do [Resend](https://resend.com), com o endereço de quem escreveu como resposta. O e-mail do estúdio é Google Workspace: o Resend só precisa de registos DNS próprios, não mexe nos `MX`.

1. **Turnstile:** Cloudflare → Turnstile → Add widget, com o domínio (e o `workers.dev` enquanto for esse o endereço), modo *Managed*. Dá uma chave pública (`TURNSTILE_SITE_KEY`, variável de construção) e uma secreta.
2. **Resend:** criar conta, Domains → Add domain → `booststudio.pt`, e acrescentar no DNS os registos que indicar (`TXT`/`MX` num subdomínio `send.`, DKIM). Criar uma API key só com permissão de envio.
3. **Segredos do Worker** (Settings → Variables and secrets, tipo *Secret*; ficam fora do repositório e não se perdem a cada publicação): `TURNSTILE_SECRET` e `RESEND_API_KEY`.
4. O destinatário (`CONTACT_TO`) e o remetente (`CONTACT_FROM`, no domínio verificado) estão em `wrangler.jsonc`. Mudar o e-mail em `src/content/site/` não muda o destinatário.

Sem os segredos o formulário responde com erro e indica o e-mail do estúdio. Para o testar localmente: copiar `.dev.vars.example` para `.dev.vars` e correr `npm run preview:worker` (http://localhost:8787); as mensagens aparecem no terminal em vez de serem enviadas.

## Domínio e DNS

- O domínio `booststudio.pt` está registado no Dominios.PT; o DNS está na Cloudflare (conta Boost) desde 2026-11-20.
- `booststudio.pt` e `www.booststudio.pt` são Custom Domains do Worker `site-boost`. "Always Use HTTPS" está activo.
- `www.booststudio.pt` redirecciona (301) para `https://booststudio.pt` através de uma Redirect Rule da zona («www to apex»), mantendo o caminho e a query string.
- **O e-mail é Google Workspace.** Não alterar nem apagar os registos `MX`, o `TXT` `google-site-verification`, nem os `CNAME` `mail` e `drive` (`ghs.googlehosted.com`). Não activar o Email Routing da Cloudflare.
- `backup.booststudio.pt` é um registo `A` para o antigo alojamento cPanel e tem de ficar DNS only (nuvem cinzenta), para o AutoSSL do cPanel continuar a renovar o certificado.
- Os pormenores e os passos para reverter estão no plura-private (`booststudio-dns-cloudflare.md`).

## Antes de abrir o site ao público

- Definir `SITE_URL` com o domínio definitivo e `ROBOTS_NOINDEX=false`.
- Formulário de contacto: Turnstile e Resend configurados com o domínio, e uma mensagem de teste recebida.
- Política de privacidade: o formulário recolhe dados pessoais; por agora só tem uma frase por baixo.
- Registar o domínio no Google Search Console e submeter `https://booststudio.pt/sitemap.xml`.
- Créditos das fotografias: os campos existem (`credit` em cada fotografia, `credits` em cada projecto), mas ainda não estão preenchidos nem aparecem no site.
- Destino da ligação «Ver percurso» (João Bravo da Costa).
