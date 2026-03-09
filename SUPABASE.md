# Usar Supabase (incluindo em local)

Sim, dá para usar Supabase **mesmo rodando o app em local** (localhost). O app em sua máquina só precisa das variáveis de ambiente apontando para o projeto Supabase na nuvem.

## 1. Criar projeto no Supabase

1. Acesse [supabase.com](https://supabase.com) e crie uma conta (se ainda não tiver).
2. Crie um **novo projeto** (New project).
3. Anote:
   - **Project URL** (ex.: `https://xxxxx.supabase.co`)
   - **anon public key** (em Settings > API: "Project API keys" > `anon` `public`)

## 2. Configurar variáveis em local

1. Na raiz do projeto, copie o exemplo de env:
   ```bash
   copy .env.example .env.local
   ```
2. Edite `.env.local` e preencha:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
   (Use a URL e a chave **anon** do passo 1.)

## 3. Rodar as migrações no Supabase

As tabelas precisam existir no banco. Duas opções:

### Opção A – SQL Editor no dashboard

1. No projeto Supabase, abra **SQL Editor**.
2. Abra o arquivo `supabase/migrations/20250309000000_initial_schema.sql`, copie todo o conteúdo e cole no editor.
3. Clique em **Run**.
4. (Opcional) Para criar o usuário admin inicial, abra `supabase/migrations/20250309000001_seed_admin.sql`, copie, cole em uma nova query e rode.

### Opção B – CLI do Supabase

Se tiver o [Supabase CLI](https://supabase.com/docs/guides/cli) instalado e o projeto linkado:

```bash
supabase db push
```

## 4. Rodar o app em local

```bash
npm run dev
```

Abra `http://localhost:3000`. Com `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` definidos, o cliente Supabase (`lib/supabase.ts`) será usado. O restante da integração (ler/escrever nas tabelas em vez de localStorage) pode ser feita aos poucos; a migração e as políticas RLS já deixam o banco pronto.

## Resumo

| Onde roda      | Onde ficam os dados |
|----------------|----------------------|
| Localhost      | Supabase (nuvem)     |
| Vercel/outro   | Mesmo Supabase      |

Ou seja: em local você configura `.env.local` e roda as migrações. Para subir o app na nuvem, veja a seção abaixo.

---

# Colocar o app na nuvem (deploy)

Depois que o Supabase estiver configurado e as migrações rodadas, você pode publicar o app em um provedor de nuvem. O app na nuvem usa **as mesmas variáveis** do Supabase (URL e anon key).

## Deploy na Vercel (recomendado para Next.js)

1. **Subir o código no GitHub**  
   Crie um repositório e envie o projeto (se ainda não fez):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/SEU_USUARIO/SEU_REPO.git
   git push -u origin main
   ```

2. **Conectar na Vercel**  
   - Acesse [vercel.com](https://vercel.com) e faça login (pode usar conta GitHub).  
   - Clique em **Add New** → **Project**.  
   - Importe o repositório do GitHub e avance (Framework Preset: Next.js).

3. **Configurar variáveis de ambiente**  
   Na tela de configuração do projeto (ou depois em **Settings** → **Environment Variables**), adicione:
   - **Name:** `NEXT_PUBLIC_SUPABASE_URL`  
     **Value:** `https://seu-projeto.supabase.co` (a mesma URL do Supabase).
   - **Name:** `NEXT_PUBLIC_SUPABASE_ANON_KEY`  
     **Value:** a chave **anon public** do Supabase (a mesma do `.env.local`).

4. **Fazer o deploy**  
   Clique em **Deploy**. A Vercel vai buildar e publicar; no fim você ganha um link tipo `https://seu-projeto.vercel.app`.

5. **Próximos deploys**  
   A cada `git push` na branch conectada, a Vercel faz um novo deploy automático.

## Outras nuvens (Netlify, Railway, etc.)

A ideia é a mesma:

1. Conectar o repositório Git ao serviço.  
2. Configurar **Environment Variables** no painel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. O build costuma ser `npm run build` e o start `npm run start` (Next.js).

O Supabase continua sendo o mesmo projeto; só o **lugar onde o Next.js roda** que muda (sua máquina → Vercel/Netlify/etc.).

## Próximos passos (código)

- Conectar as funções em `lib/data.ts` às tabelas do Supabase (substituir `lsGet`/`lsSet` por chamadas ao cliente Supabase).
- Opcional: usar Supabase Auth para login em vez de apenas usuário por email.

Se quiser, posso indicar por onde começar a trocar `lib/data.ts` para usar Supabase.
