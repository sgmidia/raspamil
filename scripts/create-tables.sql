-- Criação das tabelas para o sistema de rifas online

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    balance REAL DEFAULT 0.0,
    isAdmin BOOLEAN DEFAULT FALSE,
    isBlocked BOOLEAN DEFAULT FALSE,
    total_deposits REAL DEFAULT 0.0,
    scratchcard_losses INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de rifas
CREATE TABLE IF NOT EXISTS rifas (
    id TEXT PRIMARY KEY,
    titulo TEXT NOT NULL,
    descricao TEXT,
    premio TEXT NOT NULL,
    prize_image_url TEXT,
    prize_images TEXT, -- JSON array de URLs das imagens
    prize_quantity INTEGER DEFAULT 1,
    valor_numero REAL NOT NULL,
    total_tickets INTEGER NOT NULL,
    status TEXT CHECK(status IN ('ativa', 'finalizada', 'cancelada')) DEFAULT 'ativa',
    numero_sorteado INTEGER,
    data_sorteio TEXT,
    imageUrl TEXT,
    categoria TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de números das rifas
CREATE TABLE IF NOT EXISTS numeros (
    id TEXT PRIMARY KEY,
    rifa_id TEXT NOT NULL,
    numero INTEGER NOT NULL,
    status TEXT CHECK(status IN ('disponivel', 'reservado', 'vendido')) DEFAULT 'disponivel',
    user_id TEXT,
    nome_comprador TEXT,
    telefone_comprador TEXT,
    reservado_ate TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (rifa_id) REFERENCES rifas(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE(rifa_id, numero)
);

-- Tabela de raspadinhas
CREATE TABLE IF NOT EXISTS raspadinhas (
    id TEXT PRIMARY KEY,
    tipo TEXT NOT NULL,
    valor REAL NOT NULL,
    ativa BOOLEAN DEFAULT TRUE,
    imageUrl TEXT,
    categoria TEXT,
    prizes TEXT NOT NULL, -- JSON array de prêmios
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de raspadinhas dos usuários
CREATE TABLE IF NOT EXISTS user_raspadinhas (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    raspadinha_id TEXT NOT NULL,
    prizes_won TEXT DEFAULT '[]', -- JSON array de prêmios ganhos
    total_premio_ganho REAL DEFAULT 0.0,
    raspada BOOLEAN DEFAULT FALSE,
    raspada_em TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (raspadinha_id) REFERENCES raspadinhas(id) ON DELETE CASCADE
);

-- Tabela de transações
CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    type TEXT CHECK(type IN ('deposit', 'withdrawal', 'purchase', 'prize')) NOT NULL,
    amount REAL NOT NULL,
    description TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabela de banners
CREATE TABLE IF NOT EXISTS banners (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    link_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_numeros_rifa_id ON numeros(rifa_id);
CREATE INDEX IF NOT EXISTS idx_numeros_user_id ON numeros(user_id);
CREATE INDEX IF NOT EXISTS idx_numeros_status ON numeros(status);
CREATE INDEX IF NOT EXISTS idx_user_raspadinhas_user_id ON user_raspadinhas(user_id);
CREATE INDEX IF NOT EXISTS idx_user_raspadinhas_raspada ON user_raspadinhas(raspada);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
CREATE INDEX IF NOT EXISTS idx_rifas_status ON rifas(status);
CREATE INDEX IF NOT EXISTS idx_banners_active ON banners(is_active);
