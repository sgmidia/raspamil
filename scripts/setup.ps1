# Script de Setup - Plataforma Raspamil
# Execute: .\scripts\setup.ps1

Write-Host "🚀 Configurando ambiente para Raspamil..." -ForegroundColor Cyan
Write-Host ""

# Verificar Node.js
Write-Host "📦 Verificando Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js instalado: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js não encontrado!" -ForegroundColor Red
    Write-Host "   Instale Node.js em: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "   Versão recomendada: 18.x ou superior" -ForegroundColor Yellow
    exit 1
}

# Verificar pnpm
Write-Host ""
Write-Host "📦 Verificando pnpm..." -ForegroundColor Yellow
try {
    $pnpmVersion = pnpm --version
    Write-Host "✅ pnpm instalado: $pnpmVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠️  pnpm não encontrado. Instalando..." -ForegroundColor Yellow
    npm install -g pnpm
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ pnpm instalado com sucesso!" -ForegroundColor Green
    } else {
        Write-Host "❌ Erro ao instalar pnpm" -ForegroundColor Red
        exit 1
    }
}

# Navegar para o diretório do projeto
Write-Host ""
Write-Host "📁 Navegando para o diretório do projeto..." -ForegroundColor Yellow
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptPath
Set-Location $projectRoot
Write-Host "✅ Diretório: $projectRoot" -ForegroundColor Green

# Verificar se package.json existe
if (-not (Test-Path "package.json")) {
    Write-Host "❌ package.json não encontrado!" -ForegroundColor Red
    Write-Host "   Certifique-se de estar no diretório correto do projeto" -ForegroundColor Yellow
    exit 1
}

# Instalar dependências
Write-Host ""
Write-Host "📦 Instalando dependências..." -ForegroundColor Yellow
pnpm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Dependências instaladas com sucesso!" -ForegroundColor Green
} else {
    Write-Host "❌ Erro ao instalar dependências" -ForegroundColor Red
    exit 1
}

# Verificar variáveis de ambiente
Write-Host ""
Write-Host "🔍 Verificando variáveis de ambiente..." -ForegroundColor Yellow
if (Test-Path ".env.local") {
    Write-Host "✅ Arquivo .env.local encontrado" -ForegroundColor Green
} else {
    Write-Host "⚠️  Arquivo .env.local não encontrado" -ForegroundColor Yellow
    Write-Host "   Crie o arquivo .env.local com as variáveis necessárias" -ForegroundColor Yellow
    Write-Host "   Consulte ROTEIRO_DEPLOY.md para mais informações" -ForegroundColor Yellow
}

# Validar ambiente
Write-Host ""
Write-Host "✅ Validando configuração..." -ForegroundColor Yellow
node scripts/validate-env.js
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Algumas variáveis de ambiente podem estar faltando" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Setup concluído!" -ForegroundColor Green
Write-Host ""
Write-Host "Próximos passos:" -ForegroundColor Cyan
Write-Host "  1. Configure o arquivo .env.local (se ainda não fez)" -ForegroundColor White
Write-Host "  2. Execute: pnpm dev" -ForegroundColor White
Write-Host "  3. Acesse: http://localhost:3000" -ForegroundColor White
Write-Host ""
