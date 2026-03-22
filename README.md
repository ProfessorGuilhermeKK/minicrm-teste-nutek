# MiniCRM — Teste Técnico Nutek

Sistema simplificado de gestão de contatos com autenticação, painel web e automações (n8n). Arquitetura em microserviços: Auth Service, API Gateway (Cloudflare Worker), Frontend (React) e fluxos n8n.

## Stack

- **Auth Service:** Node.js 22, Express, TypeScript, Prisma (PostgreSQL), Redis, JWT (HS256), bcrypt, Zod
- **API Gateway:** Cloudflare Worker, Hono, jose (JWT no edge)
- **Frontend:** React 19, Vite 6, TypeScript, Tailwind CSS 4, React Hook Form, Zod, Axios
- **Automações:** n8n (Docker), webhooks → PostgreSQL
- **Infra local:** Docker Compose, Traefik (reverse proxy)

## Como rodar localmente

### Pré-requisitos

- Docker e Docker Compose
- Node.js 22+ (para rodar o Worker e o Frontend fora do Docker, se quiser)
- Conta Cloudflare (para deploy do Worker e do Frontend)

### 1. Variáveis de ambiente

Na raiz do projeto:

```bash
cp .env.example .env
```

Ajuste se necessário (em especial `JWT_SECRET`; use o mesmo valor no Worker).

### 2. Subir o backend

```bash
docker compose up -d
```

Isso sobe:

- **Traefik** — http://traefik.localhost:8080 (dashboard)
- **PostgreSQL** — porta 5432 (interno)
- **Redis** — porta 6379 (interno)
- **Auth Service** — http://auth.localhost
- **n8n** — http://n8n.localhost

Aguarde os healthchecks do Postgres e do Redis e a aplicação das migrations do Prisma.

### 3. Configurar e ativar os fluxos n8n

1. Acesse http://n8n.localhost
2. Crie uma credencial **Postgres**:
   - Host: `postgres`
   - Database: `minicrm`
   - User e senha: conforme o `.env` (ex.: `minicrm` / `minicrm`)
   - Port: `5432`
3. Em **Workflows**, importe os JSONs da pasta `n8n-flows/`:
   - `create-contact.json`
   - `list-contacts.json`
   - `delete-contact.json`
4. Em cada workflow, abra o(s) nó(s) **Postgres** e associe a credencial criada.
5. Ative os três workflows (toggle **Active**).

### 4. API Gateway (Worker) em modo dev

O Worker faz proxy para o Auth Service e para o n8n. Em desenvolvimento local use o Wrangler com as URLs do Traefik:

```bash
cd api-gateway
cp .dev.vars.example .dev.vars
# Edite .dev.vars e use o mesmo JWT_SECRET do .env da raiz
npm install
npm run dev
```

O Worker ficará em http://localhost:8787. O frontend (Vite) está configurado para enviar requisições para essa porta (proxy).

### 5. Frontend

```bash
cd frontend
npm install
npm run dev
```

Acesse http://localhost:5173. O proxy do Vite envia `/auth` para o Auth Service e `/contacts` para o Worker (8787).

---

## Deploy (produção)

### Worker (API Gateway)

- No dashboard da Cloudflare, crie um Worker e configure os **Secrets** (ou use `wrangler secret put`):
  - `AUTH_SERVICE_URL` — URL pública do Auth Service (ex.: tunnel ou serviço deployado)
  - `N8N_BASE_URL` — URL pública do n8n (ex.: tunnel ou instância deployada)
  - `JWT_SECRET` — mesmo valor usado no Auth Service
- Na raiz: `cd api-gateway && npm run deploy`
- A URL do Worker será algo como: `https://minicrm-gateway.<seu-subdominio>.workers.dev`

### Frontend (Cloudflare Pages)

- Build com a URL do API Gateway:  
  `VITE_API_URL=https://minicrm-gateway.xxx.workers.dev npm run build` (no diretório `frontend`)
- Deploy do conteúdo de `frontend/dist` no Cloudflare Pages (via dashboard ou `wrangler pages deploy`).

### GitHub Actions (diferencial)

- No repositório GitHub, configure os **Secrets**: `CF_API_TOKEN`, `CF_ACCOUNT_ID`.
- Opcionalmente, configure a variável `VITE_API_URL` (ou use o default no workflow) para o build do frontend.
- Os workflows em `.github/workflows/` fazem deploy do Worker e do Frontend em cada push na `main`.

---

## URLs (exemplo após deploy)

| Item        | URL (exemplo) |
|------------|----------------|
| Worker     | `https://minicrm-gateway.<subdominio>.workers.dev` |
| Frontend   | `https://minicrm.pages.dev` (ou o domínio configurado no Pages) |

Substitua pelos seus valores e inclua no README ao enviar o teste.

---

## Estrutura do repositório

```
├── auth-service/          # Serviço de autenticação (Node + Express + Prisma + Redis)
├── api-gateway/           # Cloudflare Worker (Hono)
├── frontend/              # SPA React + Vite
├── n8n-flows/             # JSON dos fluxos n8n (importar no n8n)
├── .github/workflows/     # CI/CD (deploy Worker e Frontend)
├── docker-compose.yml
├── .env.example
└── README.md
```

## Decisões técnicas

- **JWT em memória no frontend** e refresh token em `localStorage`; interceptor Axios renova o token em 401 e redireciona para `/login` se o refresh falhar.
- **API Gateway** faz proxy de `/auth/*` para o Auth Service e de `/contacts` (GET/POST/DELETE) para os webhooks do n8n, injetando `x-user-id` e `x-user-email` a partir do JWT.
- **n8n** usa o mesmo PostgreSQL do Auth Service; credencial Postgres configurada manualmente no n8n após importar os fluxos.
- **Traefik** roteia por host (`auth.localhost`, `n8n.localhost`) para desenvolvimento local.

---

**Boa sorte.**
