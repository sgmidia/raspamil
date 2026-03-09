# 🚀 Roteiro de Deploy - Plataforma Raspamil

Este documento contém o passo a passo completo para subir a aplicação Raspamil em ambiente local e produção.

---

## 📋 Índice

1. [Pré-requisitos](#pré-requisitos)
2. [Análise da Estrutura do Projeto](#análise-da-estrutura-do-projeto)
3. [Configuração do Ambiente Local](#configuração-do-ambiente-local)
4. [Correções Necessárias](#correções-necessárias)
5. [Execução Local](#execução-local)
6. [Deploy em Produção (Vercel)](#deploy-em-produção-vercel)
7. [Configuração de Serviços Externos](#configuração-de-serviços-externos)
8. [Checklist Final](#checklist-final)

---

## 📦 Pré-requisitos

### Software Necessário

- **Node.js**: Versão 18.x ou superior
  - Verificar: `node --version`
  - Download: https://nodejs.org/

- **pnpm**: Gerenciador de pacotes (já está sendo usado no projeto)
  - Instalar: `npm install -g pnpm`
  - Verificar: `pnpm --version`

- **Git**: Para controle de versão
  - Verificar: `git --version`

### Contas e Serviços Necessários

1. **PushinPay** (Pagamentos PIX)
   - Conta ativa na PushinPay
   - API Token gerado

2. **Vercel** (Deploy e Hosting)
   - Conta gratuita: https://vercel.com
   - Conectado ao GitHub/GitLab/Bitbucket

3. **Vercel Blob** (Armazenamento de Imagens)
   - Token de acesso (gerado automaticamente na Vercel)

4. **n8n** (Opcional - para webhooks intermediários)
   - URL do webhook: `https://n8nwebhook.autotimo.com/webhook/pix`

---

## 🔍 Análise da Estrutura do Projeto

### Tecnologias Utilizadas

- **Framework**: Next.js 14.2.35 (App Router)
- **Linguagem**: TypeScript 5.x
- **Estilização**: Tailwind CSS + shadcn/ui
- **Armazenamento**: localStorage (frontend apenas)
- **Pagamentos**: PushinPay API (PIX)
- **Upload de Imagens**: Vercel Blob Storage
- **Deploy**: Vercel (recomendado)

### Estrutura de Diretórios

```
raspamil.sbs/
├── app/                    # Páginas e rotas (App Router)
│   ├── api/               # API Routes
│   │   ├── pix/          # Endpoints de pagamento PIX
│   │   ├── upload/       # Upload de imagens
│   │   └── webhook/      # Webhooks
│   ├── admin/            # Painel administrativo
│   ├── profile/          # Perfil do usuário
│   └── ...
├── components/            # Componentes React
│   ├── ui/               # Componentes base (shadcn/ui)
│   ├── admin/            # Componentes administrativos
│   └── profile/          # Componentes do perfil
├── lib/                   # Utilitários e lógica de negócio
│   ├── data.ts           # CRUD operations (localStorage)
│   ├── types.ts          # Tipos TypeScript
│   └── themes.ts         # Sistema de temas
├── hooks/                 # React Hooks customizados
└── public/                # Arquivos estáticos
```

### Funcionalidades Principais

- ✅ Sistema de Rifas Online
- ✅ Raspadinhas Interativas
- ✅ Pagamentos PIX via PushinPay
- ✅ Programa de Afiliados (CPA)
- ✅ Painel Administrativo
- ✅ Sistema de Banners Rotativos
- ✅ Roleta de Prêmios
- ✅ Histórico de Transações

---

## ⚙️ Configuração do Ambiente Local

### Passo 1: Clonar o Repositório

```bash
# Se ainda não tiver o código local
git clone [URL_DO_REPOSITORIO]
cd raspamil.sbs
```

### Passo 2: Instalar Dependências

```bash
# Instalar todas as dependências
pnpm install

# Ou se preferir usar npm
npm install
```

### Passo 3: Criar Arquivo de Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```bash
# Windows PowerShell
New-Item -Path .env.local -ItemType File

# Linux/Mac
touch .env.local
```

### Passo 4: Configurar Variáveis de Ambiente

Adicione as seguintes variáveis no arquivo `.env.local`:

```env
# PushinPay - Token de API (OBRIGATÓRIO)
PUSHINPAY_API_KEY=59667|H9R2VJ4nvommTwkZsc4k7bKGUoH5DjRiYQC2RHa4ad099947

# PushinPay - URL Base (opcional, já está hardcoded)
PUSHINPAY_BASE_URL=https://api.pushinpay.com.br

# Vercel Blob - Token para upload de imagens (OBRIGATÓRIO para uploads)
BLOB_READ_WRITE_TOKEN=seu_token_aqui

# URL de Webhook (opcional, já configurado)
WEBHOOK_URL=https://n8nwebhook.autotimo.com/webhook/pix

# URL de Redirecionamento (desenvolvimento)
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
```

**⚠️ IMPORTANTE**: 
- O token do PushinPay está atualmente hardcoded no código
- Recomenda-se mover para variável de ambiente (ver seção de correções)

---

## 🔧 Correções Necessárias

### Correção 1: Mover Token PushinPay para Variável de Ambiente

**Arquivos que precisam ser atualizados:**

1. `app/api/pix/create/route.ts`
2. `app/api/pix/status/[id]/route.ts`
3. `app/api/pix/test/route.ts`
4. `app/api/pix/test-connection/route.ts`

**Exemplo de correção** (para `app/api/pix/create/route.ts`):

```typescript
// ANTES (hardcoded):
const PUSHINPAY_TOKEN = "59667|H9R2VJ4nvommTwkZsc4k7bKGUoH5DjRiYQC2RHa4ad099947"

// DEPOIS (variável de ambiente):
const PUSHINPAY_TOKEN = process.env.PUSHINPAY_API_KEY || ""
const PUSHINPAY_BASE_URL = process.env.PUSHINPAY_BASE_URL || "https://api.pushinpay.com.br"

// Adicionar validação:
if (!PUSHINPAY_TOKEN) {
  return NextResponse.json({ error: "PUSHINPAY_API_KEY não configurada" }, { status: 500 })
}
```

### Correção 2: Validar Variáveis de Ambiente no Startup

Criar um arquivo `lib/env.ts` para validar variáveis obrigatórias:

```typescript
export function validateEnv() {
  const required = ['PUSHINPAY_API_KEY']
  const missing = required.filter(key => !process.env[key])
  
  if (missing.length > 0) {
    throw new Error(`Variáveis de ambiente faltando: ${missing.join(', ')}`)
  }
}
```

---

## 🏃 Execução Local

### Passo 1: Verificar Configuração

```bash
# Verificar se as dependências estão instaladas
pnpm list

# Verificar se o arquivo .env.local existe
# Windows
Test-Path .env.local

# Linux/Mac
test -f .env.local && echo "Arquivo existe" || echo "Arquivo não existe"
```

### Passo 2: Executar em Modo Desenvolvimento

```bash
# Iniciar servidor de desenvolvimento
pnpm dev

# Ou com npm
npm run dev
```

O servidor estará disponível em: **http://localhost:3000**

### Passo 3: Verificar Funcionamento

1. Acesse http://localhost:3000
2. Teste o cadastro de usuário
3. Teste o login (admin padrão: ver `components/secure-init.tsx`)
4. Verifique o console do navegador para erros

### Credenciais de Admin Padrão

- **Email**: `admin@raspamil.com` (ou conforme `PRIMARY_ADMIN_IDENTIFIER`)
- **Senha**: `@Fuskinha56` (definida em `components/secure-init.tsx`)

**⚠️ IMPORTANTE**: Altere essas credenciais em produção!

---

## 🌐 Deploy em Produção (Vercel)

### Passo 1: Preparar o Código

```bash
# Verificar se não há erros de build
pnpm build

# Verificar lint
pnpm lint

# Fazer commit das alterações
git add .
git commit -m "Preparação para deploy"
git push
```

### Passo 2: Conectar Projeto na Vercel

1. Acesse https://vercel.com e faça login
2. Clique em **"Add New Project"**
3. Importe o repositório do GitHub/GitLab/Bitbucket
4. Configure o projeto:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (raiz)
   - **Build Command**: `pnpm build` (ou `npm run build`)
   - **Output Directory**: `.next` (padrão do Next.js)
   - **Install Command**: `pnpm install` (ou `npm install`)

### Passo 3: Configurar Variáveis de Ambiente na Vercel

No painel da Vercel, vá em **Settings > Environment Variables** e adicione:

| Variável | Valor | Ambiente |
|----------|-------|----------|
| `PUSHINPAY_API_KEY` | `59667\|H9R2VJ4nvommTwkZsc4k7bKGUoH5DjRiYQC2RHa4ad099947` | Production, Preview, Development |
| `PUSHINPAY_BASE_URL` | `https://api.pushinpay.com.br` | Production, Preview, Development |
| `BLOB_READ_WRITE_TOKEN` | [Token da Vercel Blob] | Production, Preview, Development |
| `WEBHOOK_URL` | `https://n8nwebhook.autotimo.com/webhook/pix` | Production |
| `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` | [URL da aplicação] | Production |

**Como obter o BLOB_READ_WRITE_TOKEN:**
1. Na Vercel, vá em **Storage > Blob**
2. Crie um novo Blob Store (se não existir)
3. Copie o token de leitura/escrita

### Passo 4: Fazer Deploy

1. Clique em **"Deploy"**
2. Aguarde o build completar
3. Acesse a URL fornecida pela Vercel (ex: `https://raspamil.vercel.app`)

### Passo 5: Configurar Domínio Customizado (Opcional)

1. No painel da Vercel, vá em **Settings > Domains**
2. Adicione seu domínio
3. Configure os registros DNS conforme instruções da Vercel

---

## 🔗 Configuração de Serviços Externos

### PushinPay - Configurar Webhook

1. Acesse o painel da PushinPay
2. Vá em **Configurações > Webhooks**
3. Adicione a URL do webhook:
   - **Produção**: `https://[seu-dominio]/api/webhook/pix`
   - **Desenvolvimento**: `http://localhost:3000/api/webhook/pix` (usando ngrok ou similar)

### n8n - Webhook Intermediário (Opcional)

Se estiver usando n8n como intermediário:

1. Configure o webhook no n8n para receber de PushinPay
2. Configure o n8n para enviar para sua aplicação
3. Atualize a URL no código se necessário

---

## ✅ Checklist Final

### Antes do Deploy

- [ ] Todas as dependências instaladas (`pnpm install`)
- [ ] Arquivo `.env.local` criado e configurado
- [ ] Token PushinPay movido para variável de ambiente (correção aplicada)
- [ ] Build local funcionando (`pnpm build`)
- [ ] Testes locais realizados (login, cadastro, PIX)
- [ ] Credenciais de admin alteradas (se necessário)

### Durante o Deploy

- [ ] Repositório conectado na Vercel
- [ ] Variáveis de ambiente configuradas na Vercel
- [ ] Build na Vercel concluído com sucesso
- [ ] URL de produção acessível

### Após o Deploy

- [ ] Testar acesso à aplicação
- [ ] Testar cadastro de usuário
- [ ] Testar login
- [ ] Testar criação de PIX
- [ ] Verificar webhook do PushinPay
- [ ] Testar upload de imagens (banners)
- [ ] Verificar painel administrativo
- [ ] Configurar domínio customizado (se aplicável)

### Segurança

- [ ] Tokens e senhas não estão hardcoded
- [ ] Variáveis sensíveis estão em `.env.local` (local) e Vercel (produção)
- [ ] Credenciais de admin foram alteradas
- [ ] Webhook validado (se necessário)

---

## 🐛 Troubleshooting

### Erro: "PUSHINPAY_API_KEY não configurada"

**Solução**: Verifique se a variável está configurada no `.env.local` (local) ou na Vercel (produção).

### Erro: "BLOB_READ_WRITE_TOKEN não encontrado"

**Solução**: 
- Local: Adicione no `.env.local`
- Produção: Configure na Vercel (Storage > Blob)

### Erro: Build falha na Vercel

**Solução**:
1. Verifique os logs de build na Vercel
2. Teste o build localmente: `pnpm build`
3. Verifique se todas as dependências estão no `package.json`

### Erro: Webhook não está funcionando

**Solução**:
1. Verifique a URL do webhook na PushinPay
2. Teste o endpoint manualmente: `POST /api/webhook/pix`
3. Verifique os logs na Vercel (Functions > Logs)

### Erro: localStorage não funciona

**Observação**: O projeto usa localStorage, que só funciona no navegador. Em produção, considere migrar para um banco de dados real (Supabase, PostgreSQL, etc.).

---

## 📚 Recursos Adicionais

- [Documentação Next.js](https://nextjs.org/docs)
- [Documentação Vercel](https://vercel.com/docs)
- [Documentação PushinPay](https://docs.pushinpay.com.br)
- [Documentação Vercel Blob](https://vercel.com/docs/storage/vercel-blob)

---

## 📝 Notas Importantes

1. **Armazenamento**: O projeto atual usa localStorage, que é limitado ao navegador. Para produção em escala, considere migrar para um banco de dados real.

2. **Segurança**: Tokens e senhas não devem estar hardcoded no código. Sempre use variáveis de ambiente.

3. **Webhooks**: Certifique-se de que a URL do webhook está acessível publicamente (não funciona com localhost sem ngrok).

4. **Backup**: Faça backup regular dos dados (especialmente se migrar para banco de dados).

---

**Última atualização**: Janeiro 2025
**Versão do Projeto**: 0.1.0
