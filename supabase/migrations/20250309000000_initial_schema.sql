-- Migração inicial: tabelas para a plataforma Rifa Online
-- Rode no SQL Editor do Supabase (Dashboard > SQL Editor) ou via: supabase db push

-- Usuários
CREATE TABLE IF NOT EXISTS public.users (
  id text PRIMARY KEY,
  email text NOT NULL,
  username text NOT NULL,
  balance numeric NOT NULL DEFAULT 0,
  raffle_bonus_balance numeric NOT NULL DEFAULT 0,
  is_admin boolean NOT NULL DEFAULT false,
  is_blocked boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  total_deposits numeric NOT NULL DEFAULT 0,
  scratchcard_losses numeric NOT NULL DEFAULT 0,
  wheel_week_id text NOT NULL DEFAULT '',
  wheel_week_deposit_total numeric NOT NULL DEFAULT 0,
  wheel_spins_available integer NOT NULL DEFAULT 0,
  wheel_spins_awarded integer NOT NULL DEFAULT 0,
  affiliate_commission_rate numeric NOT NULL DEFAULT 0.05,
  referral_deposit_reward_awarded boolean NOT NULL DEFAULT false,
  affiliate_code text,
  referred_by text,
  bonus_balance numeric NOT NULL DEFAULT 0,
  signup_bonus_granted boolean NOT NULL DEFAULT false,
  affiliate_signups integer NOT NULL DEFAULT 0,
  affiliate_earnings numeric NOT NULL DEFAULT 0,
  affiliate_pending numeric NOT NULL DEFAULT 0,
  allow_scratch_wins boolean DEFAULT true,
  scratch_win_chance_bonus numeric
);

-- Transações
CREATE TABLE IF NOT EXISTS public.transactions (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('deposit','withdrawal','prize','purchase','bonus')),
  amount numeric NOT NULL,
  description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Solicitações de saque
CREATE TABLE IF NOT EXISTS public.withdrawal_requests (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  pix_key text NOT NULL,
  pix_key_type text NOT NULL CHECK (pix_key_type IN ('cpf','cnpj','email','phone','random')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  rejection_reason text,
  requested_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  processed_by text
);

-- Banners
CREATE TABLE IF NOT EXISTS public.banners (
  id text PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  link_url text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Rifas
CREATE TABLE IF NOT EXISTS public.rifas (
  id text PRIMARY KEY,
  titulo text NOT NULL,
  descricao text NOT NULL DEFAULT '',
  premio text NOT NULL DEFAULT '',
  prize_image_url text NOT NULL DEFAULT '',
  prize_images jsonb NOT NULL DEFAULT '[]',
  prize_quantity integer NOT NULL DEFAULT 1,
  valor_numero numeric NOT NULL,
  total_tickets integer NOT NULL,
  status text NOT NULL DEFAULT 'ativa' CHECK (status IN ('ativa','finalizada','cancelada')),
  numero_sorteado integer,
  data_sorteio timestamptz,
  image_url text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  categoria text NOT NULL DEFAULT ''
);

-- Números das rifas
CREATE TABLE IF NOT EXISTS public.numeros (
  id text PRIMARY KEY,
  rifa_id text NOT NULL REFERENCES public.rifas(id) ON DELETE CASCADE,
  numero integer NOT NULL,
  status text NOT NULL DEFAULT 'disponivel' CHECK (status IN ('disponivel','reservado','pago','vendido')),
  user_id text REFERENCES public.users(id) ON DELETE SET NULL,
  nome_comprador text,
  telefone_comprador text,
  reservado_ate timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Raspadinhas
CREATE TABLE IF NOT EXISTS public.raspadinhas (
  id text PRIMARY KEY,
  tipo text NOT NULL DEFAULT '',
  valor numeric NOT NULL,
  image_url text NOT NULL DEFAULT '',
  ativa boolean NOT NULL DEFAULT true,
  prizes jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  categoria text NOT NULL DEFAULT ''
);

-- Raspadinhas por usuário
CREATE TABLE IF NOT EXISTS public.user_scratchcards (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  raspadinha_id text NOT NULL REFERENCES public.raspadinhas(id) ON DELETE CASCADE,
  prizes_won jsonb NOT NULL DEFAULT '[]',
  total_premio_ganho numeric NOT NULL DEFAULT 0,
  raspada boolean NOT NULL DEFAULT false,
  raspada_em timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Promoções de depósito
CREATE TABLE IF NOT EXISTS public.deposit_promotions (
  id text PRIMARY KEY,
  name text NOT NULL,
  min_deposit numeric NOT NULL,
  bonus_amount numeric NOT NULL,
  bonus_percentage numeric NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  is_first_deposit boolean NOT NULL DEFAULT false
);

-- PIX pendentes
CREATE TABLE IF NOT EXISTS public.pending_pix (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  username text NOT NULL,
  email text NOT NULL,
  amount numeric NOT NULL,
  value_in_cents integer NOT NULL,
  qr_code text NOT NULL DEFAULT '',
  qr_code_base64 text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'created' CHECK (status IN ('created','paid','expired')),
  created_at timestamptz NOT NULL DEFAULT now(),
  confirmed_at timestamptz,
  confirmed_by text
);

-- Afiliados / indicações
CREATE TABLE IF NOT EXISTS public.affiliate_referrals (
  id text PRIMARY KEY,
  referrer_id text NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  referred_id text NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  referred_username text NOT NULL,
  referred_email text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','inactive')),
  total_deposited numeric NOT NULL DEFAULT 0,
  commission_earned numeric NOT NULL DEFAULT 0,
  commission_pending numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  first_deposit_at timestamptz,
  last_deposit_at timestamptz
);

-- Funcionários
CREATE TABLE IF NOT EXISTS public.employees (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('gerente','gerente_afiliados')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Prêmios da roleta (configuração global)
CREATE TABLE IF NOT EXISTS public.wheel_prizes (
  id text PRIMARY KEY,
  title text NOT NULL,
  value numeric NOT NULL,
  color text NOT NULL DEFAULT '#000',
  chance numeric NOT NULL,
  image_url text,
  "order" integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Índices para consultas comuns
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON public.transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_withdrawal_requests_status ON public.withdrawal_requests(status);
CREATE INDEX IF NOT EXISTS idx_withdrawal_requests_user_id ON public.withdrawal_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_numeros_rifa_id ON public.numeros(rifa_id);
CREATE INDEX IF NOT EXISTS idx_user_scratchcards_user_id ON public.user_scratchcards(user_id);

-- Habilitar RLS (Row Level Security) – políticas podem ser adicionadas depois
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rifas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.numeros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.raspadinhas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_scratchcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deposit_promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pending_pix ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wheel_prizes ENABLE ROW LEVEL SECURITY;

-- Políticas permissivas para uso com anon key (desenvolvimento / single-tenant).
-- Em produção você pode restringir por auth.uid() ou por role.
CREATE POLICY "users_allow_anon" ON public.users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "transactions_allow_anon" ON public.transactions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "withdrawal_requests_allow_anon" ON public.withdrawal_requests FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "banners_allow_anon" ON public.banners FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "rifas_allow_anon" ON public.rifas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "numeros_allow_anon" ON public.numeros FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "raspadinhas_allow_anon" ON public.raspadinhas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "user_scratchcards_allow_anon" ON public.user_scratchcards FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "deposit_promotions_allow_anon" ON public.deposit_promotions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "pending_pix_allow_anon" ON public.pending_pix FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "affiliate_referrals_allow_anon" ON public.affiliate_referrals FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "employees_allow_anon" ON public.employees FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "wheel_prizes_allow_anon" ON public.wheel_prizes FOR ALL USING (true) WITH CHECK (true);
