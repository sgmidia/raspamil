# Script para executar após Node.js estar instalado
# Execute: .\EXECUTAR_AGORA.ps1

Write-Host "🚀 Configurando e iniciando aplicação..." -ForegroundColor Cyan
Write-Host ""

# Atualizar PATH
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
if (Test-Path "C:\Program Files\nodejs") {
    $env:Path += ";C:\Program Files\nodejs"
}

# Verificar Node.js
Write-Host "📦 Verificando Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js não encontrado!" -ForegroundColor Red
    Write-Host "   Por favor, instale Node.js de https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "   E reinicie este terminal" -ForegroundColor Yellow
    pause
    exit 1
}

# Verificar npm
$npmVersion = npm --version
Write-Host "✅ npm: $npmVersion" -ForegroundColor Green

# Instalar pnpm
Write-Host ""
Write-Host "📦 Instalando pnpm..." -ForegroundColor Yellow
npm install -g pnpm
if ($LASTEXITCODE -eq 0) {
    $pnpmVersion = pnpm --version
    Write-Host "✅ pnpm instalado: $pnpmVersion" -ForegroundColor Green
} else {
    Write-Host "❌ Erro ao instalar pnpm" -ForegroundColor Red
    pause
    exit 1
}

# Verificar se estamos no diretório correto
if (-not (Test-Path "package.json")) {
    Write-Host "❌ package.json não encontrado!" -ForegroundColor Red
    Write-Host "   Certifique-se de estar no diretório do projeto" -ForegroundColor Yellow
    pause
    exit 1
}

# Verificar .env.local
if (-not (Test-Path ".env.local")) {
    Write-Host "⚠️  Criando .env.local..." -ForegroundColor Yellow
    @"
# PushinPay - Token de API
PUSHINPAY_API_KEY=59667|H9R2VJ4nvommTwkZsc4k7bKGUoH5DjRiYQC2RHa4ad099947

# PushinPay - URL Base
PUSHINPAY_BASE_URL=https://api.pushinpay.com.br

# Vercel Blob - Token
BLOB_READ_WRITE_TOKEN=

# Webhook URL
WEBHOOK_URL=https://n8nwebhook.autotimo.com/webhook/pix

# URL de Redirecionamento
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
"@ | Out-File -FilePath .env.local -Encoding UTF8
    Write-Host "✅ .env.local criado!" -ForegroundColor Green
} else {
    Write-Host "✅ .env.local já existe" -ForegroundColor Green
}

# Instalar dependências
Write-Host ""
Write-Host "📦 Instalando dependências do projeto..." -ForegroundColor Yellow
pnpm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Erro ao instalar dependências" -ForegroundColor Red
    pause
    exit 1
}
Write-Host "✅ Dependências instaladas!" -ForegroundColor Green

# Iniciar servidor
Write-Host ""
Write-Host "🚀 Iniciando servidor de desenvolvimento..." -ForegroundColor Cyan
Write-Host "   🌐 Acesse: http://localhost:3000" -ForegroundColor Green
Write-Host ""
Write-Host "   Pressione Ctrl+C para parar o servidor" -ForegroundColor Yellow
Write-Host ""

pnpm dev
