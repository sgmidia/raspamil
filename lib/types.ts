export interface User {
  id: string
  email: string
  username: string
  balance: number
  raffle_bonus_balance: number
  isAdmin: boolean
  isBlocked: boolean
  created_at: string
  updated_at: string
  total_deposits: number
  scratchcard_losses: number
  wheel_week_id: string
  wheel_week_deposit_total: number
  wheel_spins_available: number
  wheel_spins_awarded: number
  affiliate_commission_rate: number
  referral_deposit_reward_awarded: boolean
  affiliate_code?: string
  raspadinhas?: UserRaspadinha[]
  // Scratchcard permissions and per-user chance tuning
  allow_scratch_wins?: boolean
  scratch_win_chance_bonus?: number // 0–1 fraction (e.g., 0.15 for +15%)
  referred_by?: string
  bonus_balance: number // Saldo de bônus restrito para rifa de R$ 1,00
  signup_bonus_granted: boolean // Se já recebeu o bônus de cadastro
  affiliate_signups: number // Total de usuários que se cadastraram pelo link
  affiliate_earnings: number // Total ganho com afiliados
  affiliate_pending: number // Comissões pendentes
}

export interface Banner {
  id: string
  title: string
  description: string
  image_url: string
  link_url: string
  is_active: boolean
  order_index: number
  created_at: string
  updated_at: string
}

export interface Rifa {
  id: string
  titulo: string
  descricao: string
  premio: string
  prize_image_url: string
  prize_images: string[]
  prize_quantity: number
  valor_numero: number
  total_tickets: number
  status: "ativa" | "finalizada" | "cancelada"
  numero_sorteado?: number
  data_sorteio: string | null
  imageUrl: string
  created_at: string
  updated_at: string
  categoria: string
}

export interface Numero {
  id: string
  rifa_id: string
  numero: number
  status: "disponivel" | "reservado" | "pago" | "vendido"
  user_id: string | null
  nome_comprador: string | null
  telefone_comprador: string | null
  reservado_ate: string | null
  created_at: string
  updated_at: string
}

export type PrizeGatingMode = "base" | "deposit-chance" | "sequence"

export interface Prize {
  id: string
  description: string
  amount: number
  imageUrl?: string
  chance: number
  gatingMode: PrizeGatingMode
  depositUnit?: number
  perUnitChancePercent?: number
  sequenceUnitAmount?: number
  sequenceCycle?: number
  sequenceWins?: number
}

export interface Raspadinha {
  id: string
  tipo: string
  valor: number
  imageUrl: string
  ativa: boolean
  prizes: Prize[]
  created_at: string
  updated_at: string
  categoria: string
}

export interface PrizeWon {
  description: string
  amount: number
  imageUrl?: string
}

export interface UserRaspadinha {
  id: string
  user_id: string
  raspadinha_id: string
  prizes_won: PrizeWon[]
  total_premio_ganho: number
  raspada: boolean
  raspada_em: string | null
  created_at: string
  updated_at: string
}

export interface WithdrawalRequest {
  id: string
  user_id: string
  amount: number
  pix_key: string
  pix_key_type: "cpf" | "cnpj" | "email" | "phone" | "random"
  status: "pending" | "approved" | "rejected"
  rejection_reason?: string
  requested_at: string
  processed_at?: string
  processed_by?: string
  user_data?: User
}

export interface Transaction {
  id: string
  user_id: string
  type: "deposit" | "withdrawal" | "prize" | "purchase" | "bonus"
  amount: number
  description: string
  created_at: string
}

export interface WheelPrize {
  id: string
  title: string
  value: number
  color: string
  chance: number
  image_url?: string
}

export interface WheelSpinResult {
  prize: WheelPrize
  newSpinsAvailable: number
}

export interface DepositPromotion {
  id: string
  name: string
  minDeposit: number
  bonusAmount: number
  bonusPercentage: number
  isActive: boolean
  description: string
  createdAt: string
  isFirstDeposit: boolean
}

export interface PendingPix {
  id: string
  userId: string
  username: string
  email: string
  amount: number
  valueInCents: number
  qr_code: string
  qr_code_base64: string
  status: "created" | "paid" | "expired"
  created_at: string
  confirmed_at?: string
  confirmed_by?: string
}

export interface AffiliateReferral {
  id: string
  referrer_id: string // ID do usuário que indicou
  referred_id: string // ID do usuário indicado
  referred_username: string
  referred_email: string
  status: "pending" | "active" | "inactive"
  total_deposited: number // Total depositado pelo indicado
  commission_earned: number // Comissão já paga ao indicador
  commission_pending: number // Comissão pendente
  created_at: string
  first_deposit_at?: string
  last_deposit_at?: string
}

/** Cargos internos de funcionários (equipe) */
export type EmployeeRole = "gerente" | "gerente_afiliados"

export interface Employee {
  id: string
  user_id: string
  role: EmployeeRole
  created_at: string
  updated_at: string
}
