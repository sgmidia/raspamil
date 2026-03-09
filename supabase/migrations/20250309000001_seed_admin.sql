-- Inserir usuário admin inicial (opcional). Rode só se quiser começar com um admin.
-- Ajuste o email se necessário (deve ser o mesmo de PRIMARY_ADMIN_IDENTIFIER no código).
INSERT INTO public.users (
  id, email, username, balance, raffle_bonus_balance, is_admin, is_blocked,
  created_at, updated_at, total_deposits, scratchcard_losses, wheel_week_id,
  wheel_week_deposit_total, wheel_spins_available, wheel_spins_awarded,
  affiliate_commission_rate, referral_deposit_reward_awarded, bonus_balance,
  signup_bonus_granted, affiliate_signups, affiliate_earnings, affiliate_pending
)
SELECT
  'admin-root',
  'adminonline@gmail.com',
  'adminonline',
  99999.99,
  0,
  true,
  false,
  now(),
  now(),
  0,
  0,
  '',
  0,
  0,
  0,
  0.05,
  false,
  0,
  false,
  0,
  0,
  0
WHERE NOT EXISTS (SELECT 1 FROM public.users WHERE id = 'admin-root');
