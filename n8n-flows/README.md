# Fluxos n8n — MiniCRM

Importe estes JSONs no n8n (em **Workflows** → **Import from File** ou colar no editor).

**Antes de ativar os fluxos:**

1. Crie uma credencial **Postgres** no n8n apontando para o mesmo banco do Docker Compose:
   - Host: `postgres` (nome do serviço no compose)
   - Database: `minicrm`
   - User: `minicrm`
   - Password: `minicrm`
   - Port: `5432`

2. Em cada workflow, abra o nó **Postgres** e selecione essa credencial.

3. Ative os três workflows (toggle **Active** no canto superior direito).

Os webhooks ficarão em: `http://n8n.localhost/webhook/...` (ou a URL do seu n8n).
