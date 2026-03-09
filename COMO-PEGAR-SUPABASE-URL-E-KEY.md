# Onde pegar a URL e a Anon Key do Supabase

O projeto **não** guarda sua URL nem sua chave no código. Você pega no painel do Supabase:

1. Acesse **[supabase.com](https://supabase.com)** e entre na sua conta.
2. Abra o **projeto** (ou crie um novo com **New project**).
3. No menu lateral: **Settings** (ícone de engrenagem) → **API**.
4. Na seção **Project URL**:
   - Copie o valor (ex.: `https://abcdefghijk.supabase.co`) → use em **NEXT_PUBLIC_SUPABASE_URL**.
5. Na seção **Project API keys**:
   - A chave **anon** **public** (pode clicar em "Reveal") → use em **NEXT_PUBLIC_SUPABASE_ANON_KEY**.

Depois coloque no seu **.env.local** (na raiz do projeto):

```env
NEXT_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

O arquivo `.env.local` não é enviado para o Git (está no `.gitignore`), então sua chave fica só na sua máquina e, na Vercel, você configura as mesmas variáveis no painel.
