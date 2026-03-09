# Rifa Online Platform

Plataforma completa de rifas online com sistema de pagamentos PIX, raspadinhas, programa de afiliados e gestão administrativa.

## Recursos Principais

### Para Usuários
- **Rifas Online**: Compre números da sorte com valores variados (R$ 1,00 a R$ 50,00)
- **Raspadinhas Interativas**: Jogos de raspadinha com prêmios instantâneos
- **Programa de Afiliados**: Convide amigos e ganhe comissões automáticas (CPA)
- **Pagamentos PIX**: Depósitos e saques via PIX com confirmação automática
- **Bônus de Cadastro**: R$ 3,00 de bônus + 1 raspadinha grátis para novos usuários
- **Sistema de Rodas**: Gire a roleta para ganhar prêmios especiais
- **Histórico Completo**: Acompanhe todas as suas transações e movimentações

### Para Administradores
- **Dashboard Completo**: Visão geral de todas as operações da plataforma
- **Gerenciamento de Usuários**: Bloquear, promover e gerenciar contas
- **Controle de Saques**: Aprovar ou rejeitar solicitações de saque
- **PIX Pendentes**: Confirmar pagamentos manualmente quando necessário
- **Banners Rotativos**: Gerenciar banners promocionais da home
- **Raspadinhas**: Criar e gerenciar jogos de raspadinha
- **Afiliados**: Configurar taxas CPA e acompanhar performance
- **Relatórios LTV**: Métricas detalhadas de valor de vida do cliente
- **Gerenciamento de Dados**: Limpar dados de pagamento e zerar saldos

## Tecnologias

- **Framework**: Next.js 14.2.35 (App Router)
- **Linguagem**: TypeScript
- **Estilização**: Tailwind CSS + shadcn/ui
- **Armazenamento**: LocalStorage (frontend)
- **Pagamentos**: PushinPay (PIX)
- **Deploy**: Vercel

## Estrutura do Projeto

```
├── app/                    # Páginas e rotas da aplicação
│   ├── page.tsx           # Home com banners e rifas
│   ├── numeros/           # Página de seleção de números
│   ├── raspadinhas/       # Página de raspadinhas
│   ├── depositar/         # Página de depósito PIX
│   ├── profile/           # Perfil do usuário
│   ├── admin/             # Painel administrativo
│   └── api/               # API routes (PIX, webhooks)
├── components/            # Componentes React
│   ├── ui/               # Componentes base (shadcn/ui)
│   ├── admin/            # Componentes administrativos
│   └── profile/          # Componentes do perfil
├── lib/                   # Utilitários e lógica
│   ├── data.ts           # Funções de dados (CRUD)
│   ├── types.ts          # Definições de tipos TypeScript
│   └── themes.ts         # Sistema de temas
└── hooks/                 # React hooks customizados
    └── use-auth.tsx      # Hook de autenticação
```

## Instalação Local

```bash
# Clone o repositório
git clone [URL_DO_REPOSITORIO]

# Instale as dependências
npm install
# ou
bun install

# Configure as variáveis de ambiente
# Crie um arquivo .env.local com:
PUSHINPAY_API_KEY=sua_chave_api
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000

# Execute o servidor de desenvolvimento
npm run dev
# ou
bun dev
```

Acesse [http://localhost:3000](http://localhost:3000) no navegador.

## Deploy: subir no GitHub e deixar o site no ar (Vercel)

### 1. Subir o projeto no GitHub

No terminal, na pasta do projeto (`raspamil.sbs`):

```bash
# Inicializar Git (se ainda não tiver)
git init

# Adicionar todos os arquivos
git add .

# Primeiro commit
git commit -m "Initial commit: Rifa Online Platform"

# Criar o repositório no GitHub:
# - Acesse https://github.com/new
# - Nome sugerido: raspamil ou rifa-online
# - NÃO marque "Add a README" (você já tem um)
# - Crie o repositório

# Conectar sua pasta ao repositório (troque SEU_USUARIO e NOME_DO_REPO pelo seu)
git remote add origin https://github.com/SEU_USUARIO/NOME_DO_REPO.git

# Enviar o código (branch main)
git branch -M main
git push -u origin main
```

Se o GitHub pedir autenticação, use um **Personal Access Token** (Settings → Developer settings → Personal access tokens) ou **GitHub CLI** (`gh auth login`).

### 2. Deploy na Vercel

1. Acesse [vercel.com](https://vercel.com) e faça login (pode usar “Continue with GitHub”).
2. Clique em **Add New…** → **Project**.
3. **Import** o repositório que você criou no GitHub (ele aparece na lista).
4. Confirme o **Framework Preset**: Next.js (a Vercel detecta automaticamente).
5. Em **Environment Variables**, adicione as variáveis que você usa (ex.: `PUSHINPAY_API_KEY`, `BLOB_READ_WRITE_TOKEN`, etc.). Use as mesmas do seu `.env.local`, mas **nunca** commite o `.env.local` (ele já está no `.gitignore`).
6. Clique em **Deploy**.
7. Quando terminar, a Vercel mostra a URL do site (ex.: `seu-projeto.vercel.app`). Você pode alterar o nome em **Settings → Domains**.

A partir daí, **cada push na branch `main`** no GitHub gera um deploy automático na Vercel e o site fica sempre atualizado.

## Variáveis de Ambiente

```env
# PushinPay (Pagamentos PIX)
PUSHINPAY_API_KEY=your_api_key_here

# Redirect URL para desenvolvimento
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000

# Vercel Blob (Upload de imagens)
BLOB_READ_WRITE_TOKEN=your_token_here
```

## Sistema de Afiliados (CPA)

O programa de afiliados funciona da seguinte forma:

1. **Usuário João** compartilha seu link de afiliado
2. **Douglas** se cadastra pelo link de João
3. **Douglas** deposita R$ 30,00
4. **João** recebe automaticamente 10% (R$ 3,00) de comissão

### Configuração de CPA

- Taxa padrão: 10% de cada depósito
- Configurável por usuário no painel admin
- Comissões creditadas automaticamente
- Histórico completo de indicações

## Fluxo de Pagamento PIX

1. Usuário solicita depósito
2. Sistema gera QR Code PIX via PushinPay
3. PIX é registrado como "pendente"
4. Quando pago, webhook confirma automaticamente
5. Saldo é creditado + bônus (se aplicável)
6. Admin pode confirmar manualmente se necessário

## Segurança

- Senhas nunca são expostas (armazenadas no localStorage)
- Webhook PIX com validação de origem
- Controle de permissões de admin
- Validações de saldo antes de transações
- Logs detalhados de todas as operações

## Suporte

Para problemas ou dúvidas:
- Abra uma issue no GitHub
- Entre em contato com o administrador do sistema

## Licença

Todos os direitos reservados © 2025 Rifa Online Platform
```

```tsx file="" isHidden
