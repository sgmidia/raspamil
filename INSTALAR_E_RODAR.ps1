# Script Completo - Instalar Node.js e Subir Aplicação
# Execute como Administrador: .\INSTALAR_E_RODAR.ps1

Write-Host "🚀 Instalando Node.js e configurando aplicação..." -ForegroundColor Cyan
Write-Host ""

# Verificar se está executando como administrador
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "⚠️  Este script precisa ser executado como Administrador" -ForegroundColor Yellow
    Write-Host "   Clique com botão direito > Executar como Administrador" -ForegroundColor Yellow
    pause
    exit 1
}

# Verificar se Node.js já está instalado
Write-Host "📦 Verificando Node.js..." -ForegroundColor Yellow
$nodePath = "C:\Program Files\nodejs\node.exe"
if (Test-Path $nodePath) {
    Write-Host "✅ Node.js já está instalado!" -ForegroundColor Green
    $nodeVersion = & $nodePath --version
    Write-Host "   Versão: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "📥 Instalando Node.js LTS..." -ForegroundColor Yellow
    try {
        winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements --silent
        Start-Sleep -Seconds 5
        
        # Atualizar PATH
        $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
        
        if (Test-Path $nodePath) {
            Write-Host "✅ Node.js instalado com sucesso!" -ForegroundColor Green
        } else {
            Write-Host "❌ Erro na instalação. Tente instalar manualmente:" -ForegroundColor Red
            Write-Host "   https://nodejs.org/" -ForegroundColor Yellow
            exit 1
        }
    } catch {
        Write-Host "❌ Erro ao instalar Node.js: $_" -ForegroundColor Red
        Write-Host "   Instale manualmente em: https://nodejs.org/" -ForegroundColor Yellow
        exit 1
    }
}

# Verificar Node.js
$nodeVersion = & node --version
$npmVersion = & npm --version
Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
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
    exit 1
}

# Navegar para o diretório do projeto
Write-Host ""
Write-Host "📁 Configurando projeto..." -ForegroundColor Yellow
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath
Write-Host "✅ Diretório: $scriptPath" -ForegroundColor Green

# Verificar package.json
if (-not (Test-Path "package.json")) {
    Write-Host "❌ package.json não encontrado!" -ForegroundColor Red
    exit 1
}

# Criar .env.local se não existir
Write-Host ""
Write-Host "⚙️  Configurando variáveis de ambiente..." -ForegroundColor Yellow
if (-not (Test-Path ".env.local")) {
    Write-Host "📝 Criando arquivo .env.local..." -ForegroundColor Yellow
    @"
# PushinPay - Token de API
PUSHINPAY_API_KEY=59667|H9R2VJ4nvommTwkZsc4k7bKGUoH5DjRiYQC2RHa4ad099947

# PushinPay - URL Base
PUSHINPAY_BASE_URL=https://api.pushinpay.com.br

# Vercel Blob - Token (configure depois se necessário)
BLOB_READ_WRITE_TOKEN=

# Webhook URL
WEBHOOK_URL=https://n8nwebhook.autotimo.com/webhook/pix

# URL de Redirecionamento
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
"@ | Out-File -FilePath ".env.local" -Encoding UTF8
    Write-Host "✅ Arquivo .env.local criado!" -ForegroundColor Green
} else {
    Write-Host "✅ Arquivo .env.local já existe" -ForegroundColor Green
}

# Instalar dependências
Write-Host ""
Write-Host "📦 Instalando dependências do projeto..." -ForegroundColor Yellow
pnpm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Erro ao instalar dependências" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Dependências instaladas!" -ForegroundColor Green

# Iniciar servidor
Write-Host ""
Write-Host "🚀 Iniciando servidor de desenvolvimento..." -ForegroundColor Cyan
Write-Host "   Acesse: http://localhost:3000" -ForegroundColor Green
Write-Host ""
Write-Host "   Pressione Ctrl+C para parar o servidor" -ForegroundColor Yellow
Write-Host ""

pnpm dev
