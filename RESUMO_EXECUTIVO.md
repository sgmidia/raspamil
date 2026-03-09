# 📋 Resumo Executivo - Deploy Raspamil

## 🎯 Objetivo
Este documento fornece um resumo rápido dos passos essenciais para subir a aplicação Raspamil.

---

## ⚡ Início Rápido (5 minutos)

### 1. Instalar Dependências
```bash
pnpm install
```

### 2. Configurar Variáveis de Ambiente
Crie o arquivo `.env.local` na raiz do projeto:

```env
PUSHINPAY_API_KEY=59667|H9R2VJ4nvommTwkZsc4k7bKGUoH5DjRiYQC2RHa4ad099947
PUSHINPAY_BASE_URL=https://api.pushinpay.com.br
BLOB_READ_WRITE_TOKEN=seu_token_vercel_blob
WEBHOOK_URL=https://n8nwebhook.autotimo.com/webhook/pix
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
```

### 3. Validar Configuração
```bash
pnpm validate-env
```

### 4. Executar Localmente
```bash
pnpm dev
```

Acesse: **http://localhost:3000**

---

## 🚀 Deploy na Vercel (10 minutos)

### 1. Preparar Código
```bash
pnpm build
git add .
git commit -m "Preparação para deploy"
git push
```

### 2. Conectar na Vercel
1. Acesse https://vercel.com
2. Clique em "Add New Project"
3. Importe seu repositório
4. Configure:
   - Framework: Next.js
   - Build Command: `pnpm build`
   - Install Command: `pnpm install`

### 3. Configurar Variáveis
No painel da Vercel: **Settings > Environment Variables**

Adicione todas as variáveis do `.env.local`

### 4. Deploy
Clique em "Deploy" e aguarde!

---

## ⚠️ Ações Importantes

### 🔴 URGENTE - Antes do Deploy
- [ ] Mover token PushinPay para variável de ambiente (atualmente hardcoded)
- [ ] Alterar credenciais de admin padrão
- [ ] Configurar webhook na PushinPay

### 🟡 IMPORTANTE
- [ ] Obter token do Vercel Blob (para uploads)
- [ ] Testar fluxo completo localmente
- [ ] Verificar build: `pnpm build`

---

## 📚 Documentação Completa

Para instruções detalhadas, consulte: **[ROTEIRO_DEPLOY.md](./ROTEIRO_DEPLOY.md)**

---

## 🆘 Problemas Comuns

| Problema | Solução |
|----------|---------|
| `PUSHINPAY_API_KEY não configurada` | Verifique `.env.local` ou variáveis na Vercel |
| Build falha | Execute `pnpm build` localmente para ver erros |
| Webhook não funciona | Verifique URL pública (não funciona com localhost) |
| Upload não funciona | Configure `BLOB_READ_WRITE_TOKEN` |

---

## 📞 Suporte

- Documentação completa: `ROTEIRO_DEPLOY.md`
- Script de validação: `pnpm validate-env`
- Logs de erro: Console do navegador + Logs da Vercel

---

**Última atualização**: Janeiro 2025
