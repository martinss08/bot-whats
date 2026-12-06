# Bot de Ofertas — laboratório local com WAHA

Este ambiente é apenas para estudo e teste com um número de laboratório controlado por você. WAHA usa uma integração não oficial com WhatsApp Web; não é produto/API oficial da Meta. Pode haver desconexões, mudanças de protocolo e restrições de conta. Não conecte o único número comercial do cliente neste laboratório.

## Requisitos
- Docker Engine e Docker Compose plugin
- Node.js 22+

## 1. Preparar segredos

```bash
cp .env.example .env
openssl rand -hex 32
```

Use o valor gerado como `WAHA_API_KEY` e defina senhas fortes no `.env`.

## 2. Subir WAHA, PostgreSQL e Redis

```bash
docker compose pull
docker compose up -d
docker compose ps
```

WAHA fica localmente em `http://localhost:3001`. Dashboard: `http://localhost:3001/dashboard`.

Use o usuário/senha definidos no `.env`. A API utiliza o header `X-Api-Key`.

## 3. Criar uma sessão de laboratório

Pelo Dashboard, crie uma sessão chamada `default` e inicie-a. Quando aparecer o QR Code, conecte apenas um número de teste que você controla, pelo menu **Aparelhos conectados** do WhatsApp.

Também é possível consultar o estado:

```bash
curl -H "X-Api-Key: $WAHA_API_KEY" http://localhost:3001/api/sessions/default
```

Para obter QR em JSON/base64, consulte a documentação da versão instalada: `GET /api/default/auth/qr` com `Accept: application/json`.

## 4. Verificar segurança

- Não exponha a porta 3001 à internet.
- Não compartilhe QR Code, tokens, cookies ou o arquivo `.env`.
- Use apenas contatos de teste que autorizaram receber a mensagem.
- Comece com uma mensagem manual para seu próprio número de laboratório.
- Não faça disparos em massa neste laboratório.

## 5. Próximas etapas
1. Confirmar sessão `WORKING`.
2. Implementar Webhook WAHA para receber mensagens.
3. Implementar contatos com consentimento registrado.
4. Criar fluxo de campanha com confirmação explícita.
5. Adicionar fila e limites de taxa somente depois dos testes.

## Referências
- WAHA Quick Start: https://waha.devlike.pro/docs/overview/quick-start/
- WAHA Sessions: https://waha.devlike.pro/docs/how-to/sessions/
- WAHA Receive Messages: https://waha.devlike.pro/docs/how-to/receive-messages/
- WAHA Security: https://waha.devlike.pro/docs/how-to/security/
