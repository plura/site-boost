# Publicar

O site é publicado como Worker do Cloudflare (só ficheiros estáticos, plano gratuito), construído a partir deste repositório. A configuração está em `wrangler.jsonc`.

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
| `SITE_URL` | endereço público: o `https://site-boost.<subdomínio>.workers.dev` até haver domínio, depois `https://booststudio.pt` |
| `ROBOTS_NOINDEX` | `true` enquanto o site não deve aparecer nos motores de busca; `false` para o abrir (o `robots.txt` passa então a indicar o `sitemap.xml`) |
| `NODE_VERSION` | `24`, se a construção não ler o `.nvmrc` |

## Ligar o domínio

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
