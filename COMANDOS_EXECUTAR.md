# 📝 Comandos para Executar - Resumo

## ⚠️ Status Atual

Após análise, foram identificados os seguintes pontos:

### ❌ Pré-requisitos Faltando

1. **Node.js não está instalado ou não está no PATH**
   - Solução: Instale Node.js 18.x ou superior
   - Download: https://nodejs.org/

2. **pnpm não está instalado**
   - Solução: Após instalar Node.js, execute: `npm install -g pnpm`

3. **Diretório do projeto não está acessível via terminal**
   - Problema: Encoding de caracteres especiais no caminho
   - Solução: Use o script `scripts/setup.ps1` que resolve automaticamente

---

## 🚀 Comandos para Executar (Após Instalar Node.js)

### 1. Instalar pnpm (se ainda não tiver)
```powershell
npm install -g pnpm
```

### 2. Executar Script de Setup Automático
```powershell
.\scripts\setup.ps1
```

Este script irá:
- ✅ Verificar Node.js e pnpm
- ✅ Instalar pnpm se necessário
- ✅ Navegar para o diretório correto
- ✅ Instalar todas as dependências
- ✅ Validar variáveis de ambiente

### 3. Ou Executar Manualmente

#### Navegar para o diretório do projeto
```powershell
# Opção 1: Usar o caminho completo (pode ter problemas com encoding)
cd "C:\Users\alexm\OneDrive\Área de Trabalho\PROEJTO - RASPAMIL\PLATAFORMA\raspamil.sbs"

# Opção 2: Usar o script setup.ps1 (recomendado)
.\scripts\setup.ps1
```

#### Instalar dependências
```powershell
pnpm install
```

#### Validar ambiente
```powershell
pnpm validate-env
```

#### Executar em desenvolvimento
```powershell
pnpm dev
```

#### Build de produção
```powershell
pnpm build
```

---

## 📋 Checklist de Instalação

- [ ] **Instalar Node.js 18.x ou superior**
  - Download: https://nodejs.org/
  - Verificar: `node --version`

- [ ] **Instalar pnpm globalmente**
  - Comando: `npm install -g pnpm`
  - Verificar: `pnpm --version`

- [ ] **Executar script de setup**
  - Comando: `.\scripts\setup.ps1`

- [ ] **Criar arquivo .env.local**
  - Copie as variáveis do `ROTEIRO_DEPLOY.md`
  - Configure `PUSHINPAY_API_KEY` e outras variáveis

- [ ] **Validar configuração**
  - Comando: `pnpm validate-env`

- [ ] **Executar aplicação**
  - Comando: `pnpm dev`
  - Acesse: http://localhost:3000

---

## 🔧 Solução de Problemas

### Problema: "node não é reconhecido"
**Solução**: 
1. Instale Node.js de https://nodejs.org/
2. Reinicie o terminal/PowerShell
3. Verifique: `node --version`

### Problema: "pnpm não é reconhecido"
**Solução**:
1. Instale pnpm: `npm install -g pnpm`
2. Verifique: `pnpm --version`

### Problema: "Diretório não encontrado"
**Solução**:
1. Use o script `scripts/setup.ps1` que resolve automaticamente
2. Ou navegue manualmente usando o File Explorer e abra o PowerShell no diretório

### Problema: Encoding de caracteres
**Solução**:
- O script `setup.ps1` resolve automaticamente
- Ou use o caminho curto do Windows (8.3)

---

## 📚 Documentação Completa

Para instruções detalhadas, consulte:
- **ROTEIRO_DEPLOY.md** - Guia completo de deploy
- **RESUMO_EXECUTIVO.md** - Guia rápido

---

**Última atualização**: Janeiro 2025
