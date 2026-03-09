import type {
  Rifa,
  Numero,
  Raspadinha,
  UserRaspadinha,
  User,
  Transaction,
  Banner,
  PrizeWon,
  WheelPrize,
  WheelSpinResult,
  WithdrawalRequest,
  DepositPromotion,
  PendingPix,
  AffiliateReferral,
  Employee,
  EmployeeRole,
} from "./types"

// Persistência em localStorage (preview)
const LS_PREFIX = "rifa_online_v2_"

function lsGet<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback
  try {
    const raw = localStorage.getItem(LS_PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function lsSet<T>(key: string, value: T) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value))
  } catch {}
}
function lsRemove(key: string) {
  if (typeof window === "undefined") return
  try {
    localStorage.removeItem(LS_PREFIX + key)
  } catch {}
}

const SCRATCH_WINS_GLOBAL_KEY = "scratch_wins_global_enabled"

export function getScratchWinsGlobalEnabled(): boolean {
  return lsGet<boolean>(SCRATCH_WINS_GLOBAL_KEY, false)
}

export function setScratchWinsGlobalEnabled(enabled: boolean): void {
  lsSet<boolean>(SCRATCH_WINS_GLOBAL_KEY, enabled)
}

export function setUserScratchWinsLocal(userId: string, allowed: boolean): User {
  const users = getUsersLocal()
  const i = users.findIndex((u) => u.id === userId)
  if (i === -1) throw new Error("Usuário não encontrado")
  users[i].allow_scratch_wins = !!allowed
  users[i].updated_at = new Date().toISOString()
  lsSet("users", users)
  return users[i]
}

export function setUserScratchWinBonusLocal(userId: string, bonus: number): User {
  // Supports both 0–1 (fraction) or 0–100 (percent)
  // If the value is > 1, we treat it as percent and divide by 100.
  const normalized = bonus > 1 ? bonus / 100 : bonus
  const users = getUsersLocal()
  const i = users.findIndex((u) => u.id === userId)
  if (i === -1) throw new Error("Usuário não encontrado")

  const b = clamp01(Number.isFinite(normalized) ? normalized : 0)
  // Store as fraction 0–1
  ;(users[i] as any).scratch_win_chance_bonus = b
  users[i].updated_at = new Date().toISOString()
  lsSet("users", users)
  return users[i]
}

export function scrubBrandReferencesLocal(): void {
  if (typeof window === "undefined") return
  try {
    // Remove users that match forbidden names/emails
    const users = lsGet<User[]>("users", [])
    const cleanedUsers = users.filter((u) => {
      const uName = (u.username || "").toLowerCase()
      const uEmail = (u.email || "").toLowerCase()
      return !/gonex/i.test(uName) && !/ketlyn/i.test(uName) && !/gonex/i.test(uEmail) && !/ketlyn/i.test(uEmail)
    })
    if (cleanedUsers.length !== users.length) {
      lsSet("users", cleanedUsers)
    }

    // Scrub banners text
    const banners = lsGet<Banner[]>("banners", [])
    let changed = false
    const cleanse = (s?: string) =>
      (s || "")
        .replace(/gonex/gi, "")
        .replace(/ketlyn/gi, "")
        .trim()
    for (const b of banners) {
      const newTitle = cleanse(b.title)
      const newDesc = cleanse(b.description)
      if (newTitle !== b.title || newDesc !== b.description) {
        b.title = newTitle
        b.description = newDesc
        changed = true
      }
    }
    if (changed) lsSet("banners", banners)
  } catch {
    // ignore
  }
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))

export const PRIMARY_ADMIN_IDENTIFIER = "adminonline@gmail.com"
function isPrimaryAdmin(email: string): boolean {
  return email?.toLowerCase?.() === PRIMARY_ADMIN_IDENTIFIER.toLowerCase()
}

// ---------- Helpers: Semana (segunda-feira 00:00) ----------
function startOfWeekMonday(d = new Date()) {
  const date = new Date(d)
  const day = date.getDay()
  const diff = (day + 6) % 7
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - diff)
  return date
}
function weekId(date = new Date()) {
  const s = startOfWeekMonday(date)
  const yyyy = s.getFullYear()
  const mm = String(s.getMonth() + 1).padStart(2, "0")
  const dd = String(s.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}
function normalizeDesc(desc?: string) {
  return desc
    ? desc
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
    : ""
}

// -------------------- Users --------------------
const seedUsers: User[] = lsGet("users", [
  {
    id: "admin-root",
    email: PRIMARY_ADMIN_IDENTIFIER,
    username: "adminonline",
    balance: 99999.99,
    raffle_bonus_balance: 0,
    isAdmin: true,
    isBlocked: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    total_deposits: 0,
    scratchcard_losses: 0,
    wheel_week_id: weekId(),
    wheel_week_deposit_total: 0,
    wheel_spins_available: 0,
    wheel_spins_awarded: 0,
    affiliate_commission_rate: 0.05,
    referral_deposit_reward_awarded: false,
    bonus_balance: 0,
    signup_bonus_granted: false,
    affiliate_signups: 0,
  },
])

export function getUsersLocal(): User[] {
  return lsGet("users", seedUsers)
}
export function getUserByIdLocal(userId: string): User | undefined {
  const user = getUsersLocal().find((u) => u.id === userId)
  if (!user) return undefined
  const raspadinhas = getUserRaspadinhasLocal(userId)
  return { ...user, raspadinhas }
}
export function getUserByEmailLocal(email: string): User | undefined {
  return getUsersLocal().find((u) => u.email === email)
}
export function getUserByAffiliateCodeLocal(code: string): User | undefined {
  const users = getUsersLocal()
  return users.find((u) => (u.affiliate_code || "").toUpperCase() === (code || "").toUpperCase())
}
export function createUserLocal(email: string, username: string): User {
  const users = getUsersLocal()
  const makeAdmin = isPrimaryAdmin(email)
  const newUser: User = {
    id: generateId(), // Usando generateId() em vez de uuidv4()
    email,
    username,
    balance: makeAdmin ? 99999.99 : 0.0,
    raffle_bonus_balance: 0,
    isAdmin: makeAdmin,
    isBlocked: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    total_deposits: 0,
    scratchcard_losses: 0,
    wheel_week_id: weekId(),
    wheel_week_deposit_total: 0,
    wheel_spins_available: 0,
    wheel_spins_awarded: 0,
    affiliate_commission_rate: 0.05,
    referral_deposit_reward_awarded: false,
    bonus_balance: 0,
    signup_bonus_granted: false,
    affiliate_signups: 0,
  }
  users.push(newUser)
  lsSet("users", users)
  return newUser
}
export function updateUserLocal(updatedUser: User): User {
  let users = getUsersLocal()
  users = users.map((u) => (u.id === updatedUser.id ? updatedUser : u))
  lsSet("users", users)
  return updatedUser
}
export function toggleAdminStatusLocal(userId: string, makeAdmin: boolean): boolean {
  const users = getUsersLocal()
  const i = users.findIndex((u) => u.id === userId)
  if (i !== -1) {
    // Não permite rebaixar o admin principal
    if (isPrimaryAdmin(users[i].email) && !makeAdmin) {
      console.warn("🚫 Tentativa de rebaixar o admin principal bloqueada.")
      return false
    }
    users[i].isAdmin = makeAdmin
    // Ao promover, garante saldo mínimo
    if (makeAdmin) {
      users[i].balance = users[i].balance < 1000 ? 1000 : users[i].balance
    }
    users[i].updated_at = new Date().toISOString()
    lsSet("users", users)
    return true
  }
  return false
}

export function toggleUserBlockStatusLocal(userId: string, isBlocked: boolean): boolean {
  const users = getUsersLocal()
  const i = users.findIndex((u) => u.id === userId)
  if (i !== -1) {
    // Não permite bloquear o admin principal
    if (isPrimaryAdmin(users[i].email) && isBlocked) {
      console.warn("🚫 Tentativa de bloquear o admin principal bloqueada.")
      return false
    }
    users[i].isBlocked = isBlocked
    users[i].updated_at = new Date().toISOString()
    lsSet("users", users)
    return true
  }
  return false
}
export function atualizarUsuario(updatedUser: User): User {
  return updateUserLocal(updatedUser)
}

// ---------- Afiliados (helpers) ----------
function randomAffiliateCode(length = 6) {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
  let out = ""
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}
export function generateAffiliateCodeLocal(userId: string): User {
  const users = getUsersLocal()
  const i = users.findIndex((u) => u.id === userId)
  if (i === -1) throw new Error("Usuário não encontrado")
  // ensure unique
  let code = randomAffiliateCode()
  const codes = new Set(users.map((u) => u.affiliate_code).filter(Boolean) as string[])
  while (codes.has(code)) code = randomAffiliateCode()
  users[i].affiliate_code = code
  users[i].updated_at = new Date().toISOString()
  lsSet("users", users)
  return users[i]
}
export function ensureAffiliateCodesForAllLocal(): void {
  const users = getUsersLocal()
  const codes = new Set(users.map((u) => u.affiliate_code).filter(Boolean) as string[])
  let changed = false
  users.forEach((u) => {
    if (!u.affiliate_code) {
      let code = randomAffiliateCode()
      while (codes.has(code)) code = randomAffiliateCode()
      u.affiliate_code = code
      codes.add(code)
      u.updated_at = new Date().toISOString()
      changed = true
    }
    if (u.affiliate_commission_rate == null) u.affiliate_commission_rate = 0.05
  })
  if (changed) lsSet("users", users)
}
export function setAffiliateRateLocal(userId: string, rate: number): User {
  const users = getUsersLocal()
  const i = users.findIndex((u) => u.id === userId)
  if (i === -1) throw new Error("Usuário não encontrado")
  users[i].affiliate_commission_rate = rate
  users[i].updated_at = new Date().toISOString()
  lsSet("users", users)
  return users[i]
}
export function assignReferralLocal(referrerId: string, referredUserId: string): User {
  if (referrerId === referredUserId) throw new Error("Não é possível indicar a si mesmo.")
  const users = getUsersLocal()
  const referrer = users.find((u) => u.id === referrerId)
  const referred = users.find((u) => u.id === referredUserId)
  if (!referrer || !referred) throw new Error("Usuário não encontrado")
  if (!referred.referred_by) {
    referred.referred_by = referrer.id
    referred.updated_at = new Date().toISOString()
    lsSet("users", users)
  }
  return referred
}

// ---------- Roleta Diária ----------
const defaultWheelPrizes: WheelPrize[] = [
  { id: "p0", title: "Sem prêmio", value: 0, color: "#64748b", chance: 60 },
  { id: "p1", title: "R$ 1,00", value: 1, color: "#10b981", chance: 22 },
  { id: "p3", title: "R$ 3,00", value: 3, color: "#3b82f6", chance: 12 },
  { id: "p8", title: "R$ 8,00", value: 8, color: "#f59e0b", chance: 4 },
  { id: "p20", title: "R$ 20,00", value: 20, color: "#ef4444", chance: 1 },
  { id: "p200", title: "R$ 200,00", value: 200, color: "#8b5cf6", chance: 1 },
]
export function getWheelPrizes(): WheelPrize[] {
  return lsGet("wheel_prizes", defaultWheelPrizes)
}
export function setWheelPrizes(prizes: WheelPrize[]) {
  lsSet("wheel_prizes", prizes)
}
export function resetWheelPrizesToDefault() {
  lsRemove("wheel_prizes")
}
function awardWheelSpinsOnDeposit(user: User, depositAmount: number, date = new Date()) {
  const currentWeek = weekId(date)
  if (user.wheel_week_id !== currentWeek) {
    user.wheel_week_id = currentWeek
    user.wheel_week_deposit_total = 0
    user.wheel_spins_available = 0
    user.wheel_spins_awarded = 0
  }
  const beforeTotal = user.wheel_week_deposit_total || 0
  const afterTotal = beforeTotal + depositAmount
  user.wheel_week_deposit_total = afterTotal

  const unit = 20
  const beforeUnits = Math.floor(beforeTotal / unit)
  const afterUnits = Math.floor(afterTotal / unit)
  const newlyEarned = Math.max(0, afterUnits - (user.wheel_spins_awarded || 0))
  if (newlyEarned > 0) {
    user.wheel_spins_available = (user.wheel_spins_available || 0) + newlyEarned
    user.wheel_spins_awarded = (user.wheel_spins_awarded || 0) + newlyEarned
  }
}

export function spinDailyWheelLocal(userId: string): WheelSpinResult {
  const users = getUsersLocal()
  const i = users.findIndex((u) => u.id === userId)
  if (i === -1) throw new Error("Usuário não encontrado")
  const user = users[i]
  const spins = user.wheel_spins_available || 0
  if (spins < 1) throw new Error("Sem giros disponíveis. Deposite R$2 para ganhar giros.")
  const prizes = getWheelPrizes()
  const totalWeight = prizes.reduce((s, p) => s + Math.max(0, p.chance), 0) || 1
  let r = Math.random() * totalWeight
  let selected = prizes[0]
  for (const p of prizes) {
    const w = Math.max(0, p.chance)
    if (r < w) {
      selected = p
      break
    }
    r -= w
  }
  user.wheel_spins_available = Math.max(0, (user.wheel_spins_available || 0) - 1)
  user.last_wheel_spin_at = new Date().toISOString()
  if (selected.value > 0) {
    user.balance += selected.value
    adicionarTransacaoLocal(user.id, selected.value, "prize", `Roleta Diária - ${selected.title}`)
  }
  users[i] = { ...user, updated_at: new Date().toISOString() }
  lsSet("users", users)
  return { prize: selected, newSpinsAvailable: user.wheel_spins_available || 0 }
}
export function grantWheelSpinsLocal(userId: string, amount: number): number {
  const users = getUsersLocal()
  const i = users.findIndex((u) => u.id === userId)
  if (i === -1) throw new Error("Usuário não encontrado")
  const current = users[i].wheel_spins_available || 0
  users[i].wheel_spins_available = current + Math.max(0, amount)
  users[i].updated_at = new Date().toISOString()
  lsSet("users", users)
  return users[i].wheel_spins_available || 0
}

// -------------------- Sequência por depósito (raspadinha) --------------------
type PrizeSeqState = {
  usedUnits: number
  cycleIndex: number
  winIndices: number[]
  cycleLength: number
}

function seqKey(userId: string, prizeId: string) {
  return `seq_state_${userId}_${prizeId}`
}

function getPrizeSeqState(userId: string, prizeId: string): PrizeSeqState | null {
  return lsGet<PrizeSeqState | null>(seqKey(userId, prizeId), null)
}

function setPrizeSeqState(userId: string, prizeId: string, state: PrizeSeqState | null) {
  if (state === null) {
    lsRemove(seqKey(userId, prizeId))
    return
  }
  lsSet(seqKey(userId, prizeId), state)
}

function randomWinIndices(length: number, wins: number): number[] {
  const len = Math.max(1, length)
  const totalWins = Math.max(0, Math.min(wins, len))
  const idxs = new Set<number>()
  while (idxs.size < totalWins) {
    idxs.add(Math.floor(Math.random() * len))
  }
  return Array.from(idxs).sort((a, b) => a - b)
}

export function shouldWinBySequence(
  userId: string,
  prizeId: string,
  userTotalDeposits: number,
  sequenceUnitAmount: number, // exemplo: 50 (R$)
  sequenceCycle: number, // exemplo: 10 (tamanho do ciclo)
  sequenceWins: number, // exemplo: 2  (quantas vitórias no ciclo)
): boolean {
  const unit = Math.max(1, sequenceUnitAmount)
  const totalUnits = Math.floor((userTotalDeposits || 0) / unit)

  // Se o usuário não atingiu ao menos 1 unidade de depósito, não participa da sequência
  if (totalUnits <= 0) return false

  let state = getPrizeSeqState(userId, prizeId)

  // Inicializa o estado se inexistente
  if (!state) {
    state = {
      usedUnits: 1,
      cycleIndex: 0,
      cycleLength: Math.max(1, sequenceCycle),
      winIndices: randomWinIndices(Math.max(1, sequenceCycle), Math.max(0, sequenceWins)),
    }
    setPrizeSeqState(userId, prizeId, state)
  } else {
    // Se terminou o ciclo atual, verifica se o usuário já acumulou unidades novas de depósito
    if (state.cycleIndex >= state.cycleLength) {
      if (state.usedUnits < totalUnits) {
        state.usedUnits += 1
        state.cycleIndex = 0
        state.cycleLength = Math.max(1, sequenceCycle)
        state.winIndices = randomWinIndices(state.cycleLength, Math.max(0, sequenceWins))
      } else {
        // Ainda não tem "unidade" nova de depósito para reiniciar outro ciclo
        return false
      }
    }
  }

  const isWin = state.winIndices.includes(state.cycleIndex)
  state.cycleIndex += 1
  setPrizeSeqState(userId, prizeId, state)

  return isWin
}

// -------------------- Saldo / Transações ----------
export function addTransactionLocal(
  userId: string,
  transaction: {
    amount: number
    type: Transaction["type"]
    description: string
    created_at?: string
  },
) {
  const transactions = lsGet<Transaction[]>("transactions", [])
  const newTransaction: Transaction = {
    id: generateId(),
    user_id: userId,
    amount: transaction.amount,
    type: transaction.type,
    description: transaction.description,
    created_at: transaction.created_at || new Date().toISOString(),
  }
  transactions.push(newTransaction)
  lsSet("transactions", transactions)
}

export function adicionarTransacaoLocal(
  userId: string,
  amount: number,
  type: Transaction["type"],
  description: string,
) {
  const transactions = lsGet<Transaction[]>("transactions", [])
  const newTransaction: Transaction = {
    id: generateId(), // Usando generateId() em vez de uuidv4()
    user_id: userId,
    amount,
    type,
    description,
    created_at: new Date().toISOString(),
  }
  transactions.push(newTransaction)
  lsSet("transactions", transactions)
}
export function addRaffleBonusLocal(userId: string, amount: number, reason = "Bônus de Rifas"): User {
  const users = getUsersLocal()
  const i = users.findIndex((u) => u.id === userId)
  if (i === -1) throw new Error("Usuário não encontrado")
  users[i].raffle_bonus_balance = (users[i].raffle_bonus_balance || 0) + amount
  users[i].updated_at = new Date().toISOString()
  lsSet("users", users)
  adicionarTransacaoLocal(userId, amount, "prize", reason)
  return users[i]
}
// Para usar na compra de rifas: consome primeiro o bônus de rifas, depois o saldo normal.
export function chargeRifaPurchaseLocal(
  userId: string,
  amount: number,
): { chargedFromBonus: number; chargedFromBalance: number; newUser: User } {
  const users = getUsersLocal()
  const i = users.findIndex((u) => u.id === userId)
  if (i === -1) throw new Error("Usuário não encontrado.")

  const u = users[i]
  const bonus = u.raffle_bonus_balance || 0
  const fromBonus = Math.min(bonus, amount)
  const fromBalance = amount - fromBonus

  if (u.balance < fromBalance) throw new Error("Saldo insuficiente para compra de rifa.")

  u.raffle_bonus_balance = bonus - fromBonus
  u.balance = u.balance - fromBalance
  u.updated_at = new Date().toISOString()
  lsSet("users", users)

  adicionarTransacaoLocal(userId, -amount, "purchase", "Compra de números de rifa")
  return { chargedFromBonus: fromBonus, chargedFromBalance: fromBalance, newUser: u }
}
export function getUserTransactionsLocal(userId: string): Transaction[] {
  const all = lsGet<Transaction[]>("transactions", [])
  return all.filter((t) => t.user_id === userId)
}

/** Todas as transações (para processo financeiro) */
export function getAllTransactionsLocal(): Transaction[] {
  return lsGet<Transaction[]>("transactions", [])
}

export type FinancialEntryExit = {
  entradas: { total: number; depositos: number; bonus: number }
  saidas: { total: number; saques: number; premios: number }
  saldoLiquido: number
  movimentos: { id: string; data: string; tipo: string; descricao: string; valor: number; userId: string }[]
}

/** Resumo financeiro por período: entradas (depósitos + bônus) e saídas (saques + prêmios) */
export function getFinancialSummaryByDateRange(
  startDateISO: string,
  endDateISO: string,
): FinancialEntryExit {
  const all = getAllTransactionsLocal()
  const start = new Date(startDateISO + "T00:00:00").getTime()
  const end = new Date(endDateISO + "T23:59:59.999").getTime()
  const inRange = (t: Transaction) => {
    const ts = new Date(t.created_at).getTime()
    return ts >= start && ts <= end
  }

  let totalDepositos = 0
  let totalBonus = 0
  let totalSaques = 0
  let totalPremios = 0

  const movimentos: FinancialEntryExit["movimentos"] = []

  for (const t of all) {
    if (!inRange(t)) continue
    const desc = t.description || ""
    const tipo = t.type

    if (tipo === "deposit" && t.amount > 0) {
      totalDepositos += t.amount
      movimentos.push({
        id: t.id,
        data: t.created_at,
        tipo: "Depósito",
        descricao: desc,
        valor: t.amount,
        userId: t.user_id,
      })
    } else if (tipo === "bonus" && t.amount > 0) {
      totalBonus += t.amount
      movimentos.push({
        id: t.id,
        data: t.created_at,
        tipo: "Bônus",
        descricao: desc,
        valor: t.amount,
        userId: t.user_id,
      })
    } else if (tipo === "prize" && t.amount > 0) {
      totalPremios += t.amount
      movimentos.push({
        id: t.id,
        data: t.created_at,
        tipo: "Prêmio",
        descricao: desc,
        valor: -t.amount,
        userId: t.user_id,
      })
    }
  }

  // Saques aprovados (tabela withdrawal_requests) podem não estar só em transactions
  const requests = getWithdrawalRequests()
  const approvedInRange = requests.filter(
    (r) => r.status === "approved" && new Date(r.processed_at || r.requested_at).getTime() >= start && new Date(r.processed_at || r.requested_at).getTime() <= end,
  )
  for (const r of approvedInRange) {
    totalSaques += r.amount
    movimentos.push({
      id: r.id,
      data: r.processed_at || r.requested_at,
      tipo: "Saque",
      descricao: `Saque aprovado - ${r.pix_key_type}`,
      valor: -r.amount,
      userId: r.user_id,
    })
  }

  const entradasTotal = totalDepositos + totalBonus
  const saidasTotal = totalSaques + totalPremios
  movimentos.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())

  return {
    entradas: { total: entradasTotal, depositos: totalDepositos, bonus: totalBonus },
    saidas: { total: saidasTotal, saques: totalSaques, premios: totalPremios },
    saldoLiquido: entradasTotal - saidasTotal,
    movimentos: movimentos.slice(0, 200),
  }
}

/** Considera depósito real por descrição (PIX, recarga, etc.) e exclui prêmios */
export function isRealDepositTransaction(t: Transaction): boolean {
  const d = (t.description || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
  const isPrize =
    t.type === "prize" || d.includes("premio") || d.includes("roleta")
  return (
    t.amount > 0 &&
    (d.includes("deposito") ||
      d.includes("deposit") ||
      d.includes("pix") ||
      d.includes("recarga")) &&
    !isPrize
  )
}

export type DepositByDay = { date: string; total: number; count: number }

/** Últimos N dias com depósitos agregados por dia (para gráficos do dashboard) */
export function getDepositsAggregatedByDay(days = 30): DepositByDay[] {
  const all = lsGet<Transaction[]>("transactions", [])
  const deposits = all.filter(isRealDepositTransaction)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const map = new Map<string, { total: number; count: number }>()
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    map.set(key, { total: 0, count: 0 })
  }
  for (const t of deposits) {
    const key = new Date(t.created_at).toISOString().slice(0, 10)
    const cur = map.get(key)
    if (cur) {
      cur.total += t.amount
      cur.count += 1
    } else {
      map.set(key, { total: t.amount, count: 1 })
    }
  }
  const sorted = Array.from(map.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, { total, count }]) => ({ date, total, count }))
  return sorted
}

/** Totais de depósitos (últimos 30 dias) para resumo do dashboard */
export function getDepositSummaryLast30Days(): {
  totalAmount: number
  totalCount: number
  depositorCount: number
} {
  const all = lsGet<Transaction[]>("transactions", [])
  const deposits = all.filter(isRealDepositTransaction)
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - 30)
  const recent = deposits.filter(
    (t) => new Date(t.created_at).getTime() >= cutoff.getTime(),
  )
  const totalAmount = recent.reduce((s, t) => s + t.amount, 0)
  const userIds = new Set(recent.map((t) => t.user_id))
  return {
    totalAmount,
    totalCount: recent.length,
    depositorCount: userIds.size,
  }
}

/** Depósitos agregados por dia em um intervalo de datas (YYYY-MM-DD) */
export function getDepositsAggregatedByDateRange(
  startDateISO: string,
  endDateISO: string,
): DepositByDay[] {
  const all = lsGet<Transaction[]>("transactions", [])
  const deposits = all.filter(isRealDepositTransaction)
  const start = new Date(startDateISO + "T00:00:00").getTime()
  const end = new Date(endDateISO + "T23:59:59.999").getTime()
  const map = new Map<string, { total: number; count: number }>()
  const d = new Date(start)
  while (d.getTime() <= end) {
    const key = d.toISOString().slice(0, 10)
    map.set(key, { total: 0, count: 0 })
    d.setDate(d.getDate() + 1)
  }
  for (const t of deposits) {
    const ts = new Date(t.created_at).getTime()
    if (ts < start || ts > end) continue
    const key = new Date(t.created_at).toISOString().slice(0, 10)
    const cur = map.get(key)
    if (cur) {
      cur.total += t.amount
      cur.count += 1
    } else {
      map.set(key, { total: t.amount, count: 1 })
    }
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, { total, count }]) => ({ date, total, count }))
}

/** Resumo de depósitos em um intervalo de datas (YYYY-MM-DD) */
export function getDepositSummaryByDateRange(
  startDateISO: string,
  endDateISO: string,
): { totalAmount: number; totalCount: number; depositorCount: number } {
  const all = lsGet<Transaction[]>("transactions", [])
  const deposits = all.filter(isRealDepositTransaction)
  const start = new Date(startDateISO + "T00:00:00").getTime()
  const end = new Date(endDateISO + "T23:59:59.999").getTime()
  const recent = deposits.filter((t) => {
    const ts = new Date(t.created_at).getTime()
    return ts >= start && ts <= end
  })
  const totalAmount = recent.reduce((s, t) => s + t.amount, 0)
  const userIds = new Set(recent.map((t) => t.user_id))
  return {
    totalAmount,
    totalCount: recent.length,
    depositorCount: userIds.size,
  }
}

// -------------------- Funcionários (equipe interna) --------------------
export function getEmployeesLocal(): Employee[] {
  return lsGet<Employee[]>("employees", [])
}

export function getEmployeeByUserIdLocal(userId: string): Employee | undefined {
  return getEmployeesLocal().find((e) => e.user_id === userId)
}

export function addEmployeeLocal(userId: string, role: EmployeeRole): Employee {
  const employees = getEmployeesLocal()
  if (employees.some((e) => e.user_id === userId)) {
    throw new Error("Este usuário já é funcionário.")
  }
  const now = new Date().toISOString()
  const employee: Employee = {
    id: generateId(),
    user_id: userId,
    role,
    created_at: now,
    updated_at: now,
  }
  employees.push(employee)
  lsSet("employees", employees)
  return employee
}

export function updateEmployeeRoleLocal(employeeId: string, role: EmployeeRole): Employee | undefined {
  const employees = getEmployeesLocal()
  const i = employees.findIndex((e) => e.id === employeeId)
  if (i === -1) return undefined
  employees[i].role = role
  employees[i].updated_at = new Date().toISOString()
  lsSet("employees", employees)
  return employees[i]
}

export function removeEmployeeLocal(employeeId: string): boolean {
  const employees = getEmployeesLocal().filter((e) => e.id !== employeeId)
  if (employees.length === getEmployeesLocal().length) return false
  lsSet("employees", employees)
  return true
}

export function updateUserBalanceLocal(userId: string, amount: number, description?: string): boolean {
  console.log("[v0] 🔧 updateUserBalanceLocal chamada:", { userId, amount, description })

  const users = getUsersLocal()
  const i = users.findIndex((u) => u.id === userId)

  if (i === -1) {
    console.log("[v0] ❌ Usuário não encontrado:", userId)
    return false
  }

  const user = users[i]
  const oldBalance = user.balance
  user.balance += amount
  user.updated_at = new Date().toISOString()

  console.log("[v0] 💰 Saldo atualizado:", {
    userId,
    oldBalance,
    newBalance: user.balance,
    amount,
  })

  adicionarTransacaoLocal(userId, amount, amount > 0 ? "deposit" : "withdrawal", description || "Transação")

  const nd = normalizeDesc(description)
  const isDeposit =
    amount > 0 && (nd.includes("deposito") || nd.includes("deposit") || nd.includes("pix") || nd.includes("recarga"))

  if (isDeposit) {
    const promotionBonus = calculateDepositBonus(amount, userId)
    if (promotionBonus.bonusAmount > 0) {
      user.balance += promotionBonus.bonusAmount
      console.log("[v0] 🎁 Bônus aplicado:", promotionBonus.bonusAmount)

      // Registrar o bônus como transação separada
      const bonusDescription = promotionBonus.appliedPromotion?.isFirstDeposit
        ? `Bônus Primeiro Depósito: +R$ ${promotionBonus.bonusAmount.toFixed(2)} (${promotionBonus.appliedPromotion.title})`
        : `Bônus Promocional: +R$ ${promotionBonus.bonusAmount.toFixed(2)} (${promotionBonus.appliedPromotion?.title || "Promoção"})`

      adicionarTransacaoLocal(userId, promotionBonus.bonusAmount, "bonus", bonusDescription)
    }

    // Atualiza depósitos e giros por depósito
    user.total_deposits = (user.total_deposits || 0) + amount
    awardWheelSpinsOnDeposit(user, amount, new Date())

    processAffiliateCommission(userId, amount)

    // Bônus de Indicação: quando o indicado atingir R$25 depositados, paga R$10 em rifas ao indicador (uma única vez)
    if (user.referred_by && !user.referral_deposit_reward_awarded && (user.total_deposits || 0) >= 25) {
      const referrer = users.find((u) => u.id === user.referred_by)
      if (referrer) {
        addRaffleBonusLocal(referrer.id, 10, `Bônus de indicação: depósito do indicado atingiu R$ 25,00`)
        referrer.affiliate_signups = (referrer.affiliate_signups || 0) + 1
        referrer.updated_at = new Date().toISOString()
        user.referral_deposit_reward_awarded = true
        console.log("[v0] 🤝 Bônus de indicação aplicado")
      }
    }
  }

  users[i] = user
  lsSet("users", users)

  console.log("[v0] ✅ updateUserBalanceLocal concluída com sucesso")
  return true
}
export function depositViaPixLocal(userId: string, amount: number, description = "Depósito via PIX") {
  updateUserBalanceLocal(userId, amount, description)
  const user = getUserByIdLocal(userId)
  if (!user) throw new Error("Usuário não encontrado")
  return user
}

// ---------- Rifas --------------------
const seedRifas: Rifa[] = lsGet("rifas", [
  {
    id: "rifa-iphone-15",
    titulo: "Rifa do iPhone 15 Pro Max",
    descricao: "Concorra a um iPhone 15 Pro Max de 256GB!",
    premio: "iPhone 15 Pro Max 256GB",
    prize_image_url: "/iphone-15-pro-max.png",
    prize_images: ["/iphone-15-pro-max.png"],
    prize_quantity: 1,
    valor_numero: 10.0,
    total_tickets: 1000,
    status: "ativa",
    numero_sorteado: null,
    data_sorteio: null,
    imageUrl: "/iphone-15-pro-max.png",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    categoria: "eletronico",
  },
  {
    id: "rifa-pix-1000",
    titulo: "Rifa PIX de R$1.000",
    descricao: "Concorra a R$1.000 via PIX!",
    premio: "R$ 1.000,00",
    prize_image_url: "/pix-1000.png",
    prize_images: ["/pix-1000.png"],
    prize_quantity: 1,
    valor_numero: 5.0,
    total_tickets: 200,
    status: "ativa",
    numero_sorteado: null,
    data_sorteio: null,
    imageUrl: "/pix-1000.png",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    categoria: "pix",
  },
])
export function carregarRifas(): Rifa[] {
  return lsGet("rifas", seedRifas)
}
export function getRifaById(id: string): Rifa | undefined {
  return carregarRifas().find((r) => r.id === id)
}
export function adicionarRifa(rifa: Omit<Rifa, "id" | "created_at" | "updated_at">): Rifa {
  const rifas = carregarRifas()
  const newRifa: Rifa = {
    id: generateId(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...rifa,
  }
  rifas.push(newRifa)
  lsSet("rifas", rifas)
  return newRifa
}
export function atualizarRifa(updatedRifa: Rifa) {
  let rifas = carregarRifas()
  rifas = rifas.map((r) => (r.id === updatedRifa.id ? { ...updatedRifa, updated_at: new Date().toISOString() } : r))
  lsSet("rifas", rifas)
}
export function deletarRifa(id: string) {
  let rifas = carregarRifas()
  const before = rifas.length
  rifas = rifas.filter((r) => r.id !== id)
  lsSet("rifas", rifas)
  let numeros = carregarTodosNumeros()
  numeros = numeros.filter((n) => n.rifa_id !== id)
  lsSet("numeros", numeros)
  if (before === rifas.length) {
    console.warn("Nenhuma rifa removida (id não encontrado).")
  }
}

// -------------------- Números --------------------
const seedNumeros: Numero[] = lsGet("numeros", [])
export function carregarTodosNumeros(): Numero[] {
  return lsGet("numeros", seedNumeros)
}
export function salvarTodosNumeros(numeros: Numero[]) {
  lsSet("numeros", numeros)
}
export function carregarNumerosDaRifa(rifaId: string): Numero[] {
  const todos = carregarTodosNumeros()
  const rifa = getRifaById(rifaId)
  if (!rifa) return []
  const existentes = todos.filter((n) => n.rifa_id === rifaId)
  if (existentes.length < rifa.total_tickets) {
    const setExist = new Set(existentes.map((n) => n.numero))
    for (let i = 0; i < rifa.total_tickets; i++) {
      if (!setExist.has(i)) {
        const novo: Numero = {
          id: generateId(),
          rifa_id: rifaId,
          numero: i,
          status: "disponivel",
          user_id: null,
          nome_comprador: null,
          telefone_comprador: null,
          reservado_ate: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        todos.push(novo)
      }
    }
    lsSet("numeros", todos)
    return todos.filter((n) => n.rifa_id === rifaId)
  }
  return existentes
}
export function salvarNumerosDaRifa(rifaId: string, numerosAtualizados: Numero[]) {
  let todos = carregarTodosNumeros()
  todos = todos.filter((n) => n.rifa_id !== rifaId)
  todos.push(...numerosAtualizados)
  lsSet("numeros", todos)
}
export function obterNumerosUsuario(userId: string): Numero[] {
  return carregarTodosNumeros().filter((n) => n.user_id === userId)
}

// -------------------- Raspadinhas --------------------
const seedRaspadinhas: Raspadinha[] = lsGet("raspadinhas", [
  {
    id: "raspadinha-sorte",
    tipo: "Raspa da Sorte",
    valor: 2.0,
    ativa: true,
    imageUrl: "/raspa-da-sorte.png",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    categoria: "pix",
    prizes: [
      {
        id: generateId(), // Usando generateId()
        description: "R$ 5,00",
        amount: 5.0,
        chance: 0.15,
        imageUrl: "/generic-prize-drawing.png",
        gatingMode: "base",
      },
      {
        id: generateId(), // Usando generateId()
        description: "iPhone 15 Pro",
        amount: 0,
        chance: 0.001,
        imageUrl: "/iphone-15-pro.png",
        gatingMode: "sequence",
        sequenceUnitAmount: 50,
        sequenceCycle: 10,
        sequenceWins: 2,
      },
      {
        id: generateId(), // Usando generateId()
        description: "R$ 10,00",
        amount: 10.0,
        chance: 0.01,
        gatingMode: "deposit-chance",
        depositUnit: 100,
        perUnitChancePercent: 1,
      },
    ],
  },
  {
    id: "raspadinha-ouro",
    tipo: "Ouro Rápido",
    valor: 5.0,
    ativa: true,
    imageUrl: "/ouro-rapido.png",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    categoria: "pix",
    prizes: [
      { id: generateId(), description: "R$ 10,00", amount: 10.0, chance: 0.2, gatingMode: "base" }, // Usando generateId()
      {
        id: generateId(), // Usando generateId()
        description: 'Smart TV 65"',
        amount: 0,
        chance: 0.002,
        imageUrl: "/smart-tv-65.png",
        gatingMode: "deposit-chance",
        depositUnit: 100,
        perUnitChancePercent: 1,
      },
      { id: generateId(), description: "R$ 13,00", amount: 13.0, chance: 0.02, gatingMode: "base" }, // Usando generateId()
    ],
  },
])
export function getRaspadinhas(): Raspadinha[] {
  return lsGet("raspadinhas", seedRaspadinhas)
}
export function raspadinhasDisponiveis(): Raspadinha[] {
  return getRaspadinhas().filter((r) => r.ativa)
}
export function getRaspadinhaById(id: string): Raspadinha | undefined {
  return getRaspadinhas().find((sc) => sc.id === id)
}
export function adicionarRaspadinha(raspadinha: Omit<Raspadinha, "id" | "created_at" | "updated_at">): Raspadinha {
  const raspadinhas = getRaspadinhas()
  const newRaspadinha: Raspadinha = {
    id: generateId(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...raspadinha,
  }
  raspadinhas.push(newRaspadinha)
  lsSet("raspadinhas", raspadinhas)
  return newRaspadinha
}
export function atualizarRaspadinha(updatedRaspadinha: Raspadinha) {
  let raspadinhas = getRaspadinhas()
  raspadinhas = raspadinhas.map((r) =>
    r.id === updatedRaspadinha.id ? { ...updatedRaspadinha, updated_at: new Date().toISOString() } : r,
  )
  lsSet("raspadinhas", raspadinhas)
}
export function deletarRaspadinha(id: string) {
  let raspadinhas = getRaspadinhas()
  raspadinhas = raspadinhas.filter((r) => r.id !== id)
  lsSet("raspadinhas", raspadinhas)
}

// -------------------- User Raspadinhas --------------------
const seedUserScratchcards: UserRaspadinha[] = lsGet("user_scratchcards", [])
export function carregarRaspadinhasCompradas(): UserRaspadinha[] {
  return lsGet("user_scratchcards", seedUserScratchcards)
}
export function getUserRaspadinhasLocal(userId: string): UserRaspadinha[] {
  return carregarRaspadinhasCompradas().filter((sc) => sc.user_id === userId)
}
export function buyRaspadinhaLocal(userId: string, raspadinhaId: string, price: number): UserRaspadinha {
  const user = getUserByIdLocal(userId)
  if (!user) throw new Error("Usuário não encontrado.")
  if (user.balance < price) throw new Error("Saldo insuficiente.")
  const newRaspadinhaComprada: UserRaspadinha = {
    id: generateId(),
    user_id: userId,
    raspadinha_id: raspadinhaId,
    prizes_won: [],
    total_premio_ganho: 0,
    raspada: false,
    raspada_em: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  const all = carregarRaspadinhasCompradas()
  all.push(newRaspadinhaComprada)
  lsSet("user_scratchcards", all)
  updateUserBalanceLocal(userId, -price, `Compra de raspadinha ${getRaspadinhaById(raspadinhaId)?.tipo || ""}`)
  return newRaspadinhaComprada
}
export function rasparRaspadinhaLocal(
  userRaspadinhaId: string,
  prizesWonFromInteractive: PrizeWon[],
  totalPrizeFromInteractive: number,
): UserRaspadinha {
  const all = carregarRaspadinhasCompradas()
  const index = all.findIndex((sc) => sc.id === userRaspadinhaId)
  if (index === -1) throw new Error("Raspadinha do usuário não encontrada.")
  if (all[index].raspada) throw new Error("Raspadinha já foi raspada.")
  const userId = all[index].user_id
  const user = getUserByIdLocal(userId)
  if (!user) throw new Error("Usuário associado à raspadinha não encontrado.")

  const winsAllowed = getScratchWinsGlobalEnabled() || !!user.allow_scratch_wins
  const totalPrize = winsAllowed ? totalPrizeFromInteractive : 0

  if (totalPrize === 0) {
    user.scratchcard_losses = (user.scratchcard_losses || 0) + 1
  } else {
    user.scratchcard_losses = 0
  }
  updateUserLocal(user)
  all[index].raspada = true
  all[index].prizes_won = winsAllowed ? prizesWonFromInteractive : []
  all[index].total_premio_ganho = totalPrize
  all[index].raspada_em = new Date().toISOString()
  all[index].updated_at = new Date().toISOString()
  lsSet("user_scratchcards", all)
  if (totalPrize > 0) {
    updateUserBalanceLocal(userId, totalPrize, `Prêmio de raspadinha`)
  }
  return all[index]
}

// -------------------- Banners --------------------
const defaultBanners: Banner[] = []
export function getBanners(): Banner[] {
  return lsGet("banners", defaultBanners)
}
export function carregarBanners(): Banner[] {
  return getBanners()
}
export function createBanner(banner: Omit<Banner, "id" | "created_at" | "updated_at">): Banner {
  const banners = getBanners()
  const newBanner: Banner = {
    id: generateId(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...banner,
  }
  banners.push(newBanner)
  lsSet("banners", banners)
  return newBanner
}
export function updateBanner(id: string, updatedBanner: Banner): Banner {
  const banners = getBanners()
  const index = banners.findIndex((b) => b.id === id)
  if (index === -1) throw new Error("Banner não encontrado")
  banners[index] = { ...updatedBanner, updated_at: new Date().toISOString() }
  lsSet("banners", banners)
  return banners[index]
}
export function deleteBanner(id: string) {
  let banners = getBanners()
  banners = banners.filter((b) => b.id !== id)
  lsSet("banners", banners)
}

// -------------------- Saques --------------------
const seedWithdrawals: WithdrawalRequest[] = lsGet("withdrawal_requests", [])

export function getWithdrawalRequests(): WithdrawalRequest[] {
  const requests = lsGet<WithdrawalRequest[]>("withdrawal_requests", seedWithdrawals)
  // Anexa user_data dinamicamente para consumo no Admin
  return requests.map((r) => ({
    ...r,
    user_data: getUserByIdLocal(r.user_id),
  }))
}

export function createWithdrawalRequest(
  userId: string,
  amount: number,
  pixKey: string,
  pixKeyType: WithdrawalRequest["pix_key_type"],
): WithdrawalRequest {
  const user = getUserByIdLocal(userId)
  if (!user) throw new Error("Usuário não encontrado")
  if (amount < 10) throw new Error("Valor mínimo para saque é R$ 10,00")
  if (user.balance < amount) throw new Error("Saldo insuficiente")

  const newRequest: WithdrawalRequest = {
    id: generateId(),
    user_id: userId,
    amount,
    pix_key: pixKey,
    pix_key_type: pixKeyType,
    status: "pending",
    requested_at: new Date().toISOString(),
    // user_data será anexado por getWithdrawalRequests(); manter aqui é opcional
    user_data: user,
  }

  const requests = lsGet<WithdrawalRequest[]>("withdrawal_requests", seedWithdrawals)
  requests.push(newRequest)
  lsSet("withdrawal_requests", requests)

  // Deduz do saldo e registra a transação de "saque solicitado"
  updateUserBalanceLocal(userId, -amount, "Saque solicitado - Aguardando aprovação")

  return newRequest
}

export function processWithdrawalRequest(
  requestId: string,
  adminId: string,
  approve: boolean,
  rejectionReason?: string,
): WithdrawalRequest {
  const requests = lsGet<WithdrawalRequest[]>("withdrawal_requests", seedWithdrawals)
  const index = requests.findIndex((r) => r.id === requestId)
  if (index === -1) throw new Error("Solicitação não encontrada")
  if (requests[index].status !== "pending") throw new Error("Solicitação já processada")

  const request = requests[index]

  if (approve) {
    request.status = "approved"
    request.processed_at = new Date().toISOString()
    request.processed_by = adminId
    // Registra a transação de saque aprovado (valor já foi deduzido quando solicitou)
    adicionarTransacaoLocal(request.user_id, -request.amount, "withdrawal", "Saque aprovado via PIX")
  } else {
    request.status = "rejected"
    request.rejection_reason = rejectionReason
    request.processed_at = new Date().toISOString()
    request.processed_by = adminId
    // Devolve o valor ao usuário
    updateUserBalanceLocal(request.user_id, request.amount, "Saque rejeitado - Valor devolvido")
  }

  lsSet("withdrawal_requests", requests)
  return {
    ...request,
    user_data: getUserByIdLocal(request.user_id),
  }
}

export function criarUsuario(email: string, username: string) {
  return createUserLocal(email, username)
}

export function loginUsuario(email: string) {
  return getUserByEmailLocal(email) || null
}

export function obterUsuarioPorId(userId: string) {
  return getUserByIdLocal(userId)
}

export function obterRaspadinhasUsuario(userId: string) {
  return getUserRaspadinhasLocal(userId)
}

export function obterTransacoes(userId: string) {
  return getUserTransactionsLocal(userId)
}

// Reseta a lista de usuários para um único admin.
export function resetUsersToSingleAdmin(email: string, username = "adminonline", initialBalance = 99999.99): User {
  const admin: User = {
    id: generateId(),
    email,
    username,
    balance: initialBalance,
    raffle_bonus_balance: 0,
    isAdmin: true,
    isBlocked: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    total_deposits: 0,
    scratchcard_losses: 0,
    wheel_week_id: weekId(),
    wheel_week_deposit_total: 0,
    wheel_spins_available: 0,
    wheel_spins_awarded: 0,
    affiliate_commission_rate: 0.05,
    referral_deposit_reward_awarded: false,
    bonus_balance: 0,
    signup_bonus_granted: false,
    affiliate_signups: 0,
  }
  // Substitui inteiramente a lista no localStorage
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(LS_PREFIX + "users", JSON.stringify([admin]))
    } catch {}
  }
  return admin
}

// Armazena senha simples por email (compatível com login existente por email; validação de senha pode ser adicionada depois)
export function setUserPasswordLocal(email: string, password: string) {
  if (typeof window === "undefined") return
  try {
    const key = LS_PREFIX + "user_passwords"
    const raw = localStorage.getItem(key)
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {}
    map[email.toLowerCase()] = password
    localStorage.setItem(key, JSON.stringify(map))
  } catch {}
}

export function getUserPasswordLocal(email: string): string | null {
  if (typeof window === "undefined") return null
  try {
    const key = LS_PREFIX + "user_passwords"
    const raw = localStorage.getItem(key)
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {}
    return map[email.toLowerCase()] ?? null
  } catch {
    return null
  }
}

type RecentWinner = {
  id: string
  userName: string
  prizeTitle: string
  amount: number
  imageUrl?: string
  created_at: string
}

export function getRecentWinnersLocal(limit = 20): RecentWinner[] {
  // Read prize transactions
  const txRaw = lsGet<Transaction[]>("transactions", [])
  const prizeTx = txRaw
    .filter((t) => t.type === "prize")
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, limit)

  return prizeTx.map((tx, index) => {
    const user = getUserByIdLocal(tx.user_id)
    return {
      id: `winner-${tx.id}-${index}`,
      userName: user?.username || user?.email || `Usuário${tx.user_id}`,
      prizeTitle: tx.description.includes("Raspadinha") ? "Raspadinha" : "Prêmio",
      amount: Math.abs(tx.amount),
      imageUrl: "/images/money-bills.png",
      created_at: tx.created_at,
    }
  })
}

// -------------------- Deposit Promotions --------------------
const seedPromotions: DepositPromotion[] = [
  {
    id: "promo_1",
    name: "Deposite 100 vire 300",
    minDeposit: 100,
    bonusAmount: 200,
    bonusPercentage: 0,
    isActive: true,
    description: "Deposite R$ 100 e ganhe R$ 200 de bônus!",
    createdAt: new Date().toISOString(),
    isFirstDeposit: false,
  },
  {
    id: "promo_2",
    name: "Bônus de 50%",
    minDeposit: 50,
    bonusAmount: 0,
    bonusPercentage: 50,
    isActive: false,
    description: "50% de bônus em qualquer depósito acima de R$ 50",
    createdAt: new Date().toISOString(),
    isFirstDeposit: false,
  },
  {
    id: "promo_3",
    name: "Bônus de Primeiro Depósito",
    minDeposit: 1,
    bonusAmount: 50,
    bonusPercentage: 0,
    isActive: true,
    description: "Deposite qualquer valor e ganhe R$ 50 de bônus!",
    createdAt: new Date().toISOString(),
    isFirstDeposit: true,
  },
]

export function getDepositPromotions(): DepositPromotion[] {
  return lsGet("deposit_promotions", [])
}

export function saveDepositPromotions(promotions: DepositPromotion[]): void {
  lsSet("deposit_promotions", promotions)
}

export function calculateDepositBonus(
  depositAmount: number,
  userId?: string,
): {
  bonusAmount: number
  appliedPromotion?: DepositPromotion
} {
  const promotions = getDepositPromotions().filter((p) => p.isActive && depositAmount >= p.minDeposit)

  if (promotions.length === 0) {
    return { bonusAmount: 0 }
  }

  let isFirstDeposit = false
  if (userId) {
    const user = getUserByIdLocal(userId)
    isFirstDeposit = !user || (user.total_deposits || 0) === 0
  }

  // Find the best promotion (highest bonus)
  let bestPromotion = promotions[0]
  let bestBonus = 0

  for (const promotion of promotions) {
    if (promotion.isFirstDeposit && !isFirstDeposit) continue
    if (!promotion.isFirstDeposit && isFirstDeposit && promotions.some((p) => p.isFirstDeposit)) continue

    let bonus = promotion.bonusAmount
    if (promotion.bonusPercentage > 0) {
      bonus += (depositAmount * promotion.bonusPercentage) / 100
    }
    if (bonus > bestBonus) {
      bestBonus = bonus
      bestPromotion = promotion
    }
  }

  return {
    bonusAmount: bestBonus,
    appliedPromotion: bestPromotion,
  }
}

export function grantSignupBonusLocal(userId: string): void {
  const user = getUserByIdLocal(userId)
  if (!user) throw new Error("Usuário não encontrado.")

  // Dar R$ 3,00 de bônus (restrito para rifa de R$ 1,00)
  user.bonus_balance = (user.bonus_balance || 0) + 3.0
  user.signup_bonus_granted = true
  updateUserLocal(user)

  // Registrar transação do bônus
  adicionarTransacaoLocal(userId, 3.0, "bonus", "Bônus de cadastro - R$ 3,00 (uso restrito à rifa de R$ 1,00)")

  // Dar uma raspadinha gratuita
  const activeRaspadinhas = getRaspadinhas().filter((r) => r.ativa)
  if (activeRaspadinhas.length > 0) {
    const freeRaspadinha = activeRaspadinhas[0]
    try {
      const newUserRaspadinha = buyRaspadinhaLocal(userId, freeRaspadinha.id, 0) // Preço 0 = grátis

      // Garantir que a raspadinha gratuita tenha um prêmio pequeno
      const bonusPrizeAmount = Number.parseFloat((Math.random() * (1.5 - 0.5) + 0.5).toFixed(2))
      const bonusPrize: PrizeWon = {
        description: `Bônus de R$ ${bonusPrizeAmount.toFixed(2)}`,
        amount: bonusPrizeAmount,
      }
      newUserRaspadinha.prizes_won = [bonusPrize]
      newUserRaspadinha.total_premio_ganho = bonusPrizeAmount

      // Salvar a raspadinha atualizada
      const all = carregarRaspadinhasCompradas()
      const index = all.findIndex((r) => r.id === newUserRaspadinha.id)
      if (index !== -1) {
        all[index] = newUserRaspadinha
        lsSet("user_scratchcards", all)
      }

      adicionarTransacaoLocal(userId, 0, "prize", `Raspadinha gratuita de cadastro: ${freeRaspadinha.tipo}`)
    } catch (error) {
      console.error("Erro ao dar raspadinha gratuita:", error)
    }
  }
}

export function canUseBonusForRifa(userId: string, rifaValor: number): boolean {
  const user = getUserByIdLocal(userId)
  if (!user || !user.bonus_balance || user.bonus_balance <= 0) return false

  // Bônus só pode ser usado na rifa de R$ 1,00
  return rifaValor === 1.0
}

// -------------------- PIX Management Functions --------------------
export function getPendingPixLocal(): PendingPix[] {
  return lsGet("pending_pix", [])
}

export function addPendingPixLocal(pix: PendingPix): void {
  const pendingPix = getPendingPixLocal()
  pendingPix.push(pix)
  lsSet("pending_pix", pendingPix)
}

export function removePendingPixLocal(pixId: string): void {
  const pendingPix = getPendingPixLocal()
  const filtered = pendingPix.filter((p) => p.id !== pixId)
  lsSet("pending_pix", filtered)
}

export function confirmPendingPixLocal(pixId: string, confirmedBy: string): boolean {
  const pendingPix = getPendingPixLocal()
  const pixIndex = pendingPix.findIndex((p) => p.id === pixId)

  if (pixIndex === -1) return false

  const pix = pendingPix[pixIndex]
  const paymentValue = pix.amount

  // Credit user balance
  const success = updateUserBalanceLocal(
    pix.userId,
    paymentValue,
    `Depósito PIX Manual (Admin) - R$ ${paymentValue.toFixed(2)}`,
  )

  if (success) {
    // Apply bonus if applicable
    const promotionBonus = calculateDepositBonus(paymentValue, pix.userId)

    // Remove from pending list
    pendingPix.splice(pixIndex, 1)
    lsSet("pending_pix", pendingPix)

    // Add transaction record
    addTransactionLocal(pix.userId, {
      amount: paymentValue,
      type: "deposit",
      description: `Depósito PIX confirmado pelo admin - R$ ${paymentValue.toFixed(2)}`,
      created_at: new Date().toISOString(),
    })

    return true
  }

  return false
}

// -------------------- Management Functions --------------------
export function clearAllPaymentDataLocal(): void {
  console.log("[v0] 🗑️ Limpando todos os dados de pagamento...")

  // Limpa PIX pendentes
  lsSet("pending_pix", [])

  // Limpa transações de pagamento (mantém apenas transações não relacionadas a pagamento)
  const transactions = lsGet<Transaction[]>("transactions", [])
  const filteredTransactions = transactions.filter(
    (t) => !["deposit", "pending_deposit", "pix_deposit"].includes(t.type),
  )
  lsSet("transactions", filteredTransactions)

  // Reseta total_deposits de todos os usuários
  const users = getUsersLocal()
  users.forEach((u) => {
    u.total_deposits = 0
    u.wheel_week_deposit_total = 0
  })
  lsSet("users", users)

  console.log("[v0] ✅ Dados de pagamento limpos com sucesso")
}

export function resetAllBalancesLocal(): void {
  console.log("[v0] 🗑️ Zerando todos os saldos...")

  const users = getUsersLocal()
  users.forEach((u) => {
    // Mantém saldo do admin principal
    if (u.email?.toLowerCase() === PRIMARY_ADMIN_IDENTIFIER.toLowerCase()) {
      u.balance = 99999.99
    } else {
      u.balance = 0
      u.raffle_bonus_balance = 0
      u.bonus_balance = 0
    }
    u.updated_at = new Date().toISOString()
  })
  lsSet("users", users)

  console.log("[v0] ✅ Saldos zerados com sucesso")
}

// ** Adicionando funções para gerenciar afiliados com sistema de CPA **
export function getAffiliateReferrals(): AffiliateReferral[] {
  return lsGet<AffiliateReferral[]>("affiliate_referrals", [])
}

export const getAffiliateReferralsLocal = getAffiliateReferrals

export function getAffiliateReferralsByReferrer(referrerId: string): AffiliateReferral[] {
  return getAffiliateReferrals().filter((r) => r.referrer_id === referrerId)
}

export function createAffiliateReferral(referrerId: string, referredId: string): AffiliateReferral {
  const referrals = getAffiliateReferrals()
  const referred = getUserByIdLocal(referredId)
  if (!referred) throw new Error("Usuário indicado não encontrado")

  const newReferral: AffiliateReferral = {
    id: generateId(),
    referrer_id: referrerId,
    referred_id: referredId,
    referred_username: referred.username,
    referred_email: referred.email,
    status: "pending",
    total_deposited: 0,
    commission_earned: 0,
    commission_pending: 0,
    created_at: new Date().toISOString(),
  }

  referrals.push(newReferral)
  lsSet("affiliate_referrals", referrals)
  return newReferral
}

// ** Lógica de CPA: quando indicado deposita, indicador ganha comissão baseada na taxa CPA **
export function processAffiliateCommission(referredUserId: string, depositAmount: number): void {
  const referred = getUserByIdLocal(referredUserId)
  if (!referred || !referred.referred_by) return

  const referrer = getUserByIdLocal(referred.referred_by)
  if (!referrer) return

  // Taxa de comissão padrão (10% ou conforme configurado)
  const commissionRate = referrer.affiliate_commission_rate || 0.1
  const commissionAmount = depositAmount * commissionRate

  console.log(`[v0] 🤝 Processando comissão de afiliado: R$ ${commissionAmount.toFixed(2)}`)

  // Atualiza saldo do indicador
  referrer.balance += commissionAmount
  referrer.affiliate_earnings = (referrer.affiliate_earnings || 0) + commissionAmount
  referrer.updated_at = new Date().toISOString()
  updateUserLocal(referrer)

  // Registra transação
  adicionarTransacaoLocal(
    referrer.id,
    commissionAmount,
    "bonus",
    `Comissão de afiliado - ${referred.username} depositou R$ ${depositAmount.toFixed(2)}`,
  )

  // Atualiza registro de afiliado
  const referrals = getAffiliateReferrals()
  const referralIndex = referrals.findIndex((r) => r.referrer_id === referrer.id && r.referred_id === referredUserId)

  if (referralIndex !== -1) {
    referrals[referralIndex].total_deposited += depositAmount
    referrals[referralIndex].commission_earned += commissionAmount
    referrals[referralIndex].status = "active"
    if (!referrals[referralIndex].first_deposit_at) {
      referrals[referralIndex].first_deposit_at = new Date().toISOString()
    }
    referrals[referralIndex].last_deposit_at = new Date().toISOString()
    lsSet("affiliate_referrals", referrals)
  } else {
    // Cria registro se não existir
    const newReferral = createAffiliateReferral(referrer.id, referredUserId)
    newReferral.total_deposited = depositAmount
    newReferral.commission_earned = commissionAmount
    newReferral.status = "active"
    newReferral.first_deposit_at = new Date().toISOString()
    newReferral.last_deposit_at = new Date().toISOString()
    const allReferrals = getAffiliateReferrals()
    const idx = allReferrals.findIndex((r) => r.id === newReferral.id)
    if (idx !== -1) {
      allReferrals[idx] = newReferral
      lsSet("affiliate_referrals", allReferrals)
    }
  }
}

export function getAffiliateLTV(userId: string): {
  totalReferrals: number
  totalDeposits: number
  totalCommissions: number
  avgDepositPerReferral: number
  referrals: AffiliateReferral[]
} {
  const referrals = getAffiliateReferralsByReferrer(userId)
  const totalReferrals = referrals.length
  const totalDeposits = referrals.reduce((sum, r) => sum + r.total_deposited, 0)
  const totalCommissions = referrals.reduce((sum, r) => sum + r.commission_earned, 0)
  const avgDepositPerReferral = totalReferrals > 0 ? totalDeposits / totalReferrals : 0

  return {
    totalReferrals,
    totalDeposits,
    totalCommissions,
    avgDepositPerReferral,
    referrals,
  }
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}
