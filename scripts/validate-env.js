#!/usr/bin/env node

/**
 * Script de validação de variáveis de ambiente
 * Execute: node scripts/validate-env.js
 */

const fs = require('fs');
const path = require('path');

const requiredVars = [
  'PUSHINPAY_API_KEY',
];

const optionalVars = [
  'PUSHINPAY_BASE_URL',
  'BLOB_READ_WRITE_TOKEN',
  'WEBHOOK_URL',
  'NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL',
];

function loadEnvFile() {
  const envPath = path.join(process.cwd(), '.env.local');
  
  if (!fs.existsSync(envPath)) {
    console.warn('⚠️  Arquivo .env.local não encontrado!');
    console.log('📝 Crie um arquivo .env.local baseado no .env.example');
    return {};
  }

  const envContent = fs.readFileSync(envPath, 'utf-8');
  const env = {};
  
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      if (key && valueParts.length > 0) {
        env[key.trim()] = valueParts.join('=').trim();
      }
    }
  });

  return env;
}

function validateEnv() {
  console.log('🔍 Validando variáveis de ambiente...\n');
  
  const env = loadEnvFile();
  const missing = [];
  const present = [];
  const empty = [];

  // Verificar variáveis obrigatórias
  requiredVars.forEach(varName => {
    const value = process.env[varName] || env[varName];
    if (!value) {
      missing.push(varName);
    } else if (value.trim() === '' || value === `seu_${varName.toLowerCase()}_aqui`) {
      empty.push(varName);
    } else {
      present.push(varName);
    }
  });

  // Verificar variáveis opcionais
  const optionalPresent = [];
  optionalVars.forEach(varName => {
    const value = process.env[varName] || env[varName];
    if (value && value.trim() !== '' && value !== `seu_${varName.toLowerCase()}_aqui`) {
      optionalPresent.push(varName);
    }
  });

  // Exibir resultados
  console.log('📋 RESULTADO DA VALIDAÇÃO:\n');

  if (present.length > 0) {
    console.log('✅ Variáveis obrigatórias configuradas:');
    present.forEach(varName => {
      const value = process.env[varName] || env[varName];
      const masked = varName.includes('TOKEN') || varName.includes('KEY') 
        ? `${value.substring(0, 10)}...` 
        : value;
      console.log(`   ✓ ${varName} = ${masked}`);
    });
    console.log('');
  }

  if (optionalPresent.length > 0) {
    console.log('ℹ️  Variáveis opcionais configuradas:');
    optionalPresent.forEach(varName => {
      const value = process.env[varName] || env[varName];
      const masked = varName.includes('TOKEN') || varName.includes('KEY') 
        ? `${value.substring(0, 10)}...` 
        : value;
      console.log(`   • ${varName} = ${masked}`);
    });
    console.log('');
  }

  if (empty.length > 0) {
    console.log('⚠️  Variáveis obrigatórias vazias ou com valor padrão:');
    empty.forEach(varName => {
      console.log(`   ✗ ${varName} (preencha com valor real)`);
    });
    console.log('');
  }

  if (missing.length > 0) {
    console.log('❌ Variáveis obrigatórias faltando:');
    missing.forEach(varName => {
      console.log(`   ✗ ${varName}`);
    });
    console.log('');
  }

  // Resultado final
  if (missing.length === 0 && empty.length === 0) {
    console.log('✅ Todas as variáveis obrigatórias estão configuradas!');
    console.log('🚀 Você pode executar: pnpm dev\n');
    return 0;
  } else {
    console.log('❌ Corrija as variáveis acima antes de continuar.\n');
    return 1;
  }
}

// Executar validação
const exitCode = validateEnv();
process.exit(exitCode);
