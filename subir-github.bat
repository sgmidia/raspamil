@echo off
chcp 65001 >nul
echo ========================================
echo   Subir projeto no GitHub
echo ========================================
echo.

cd /d "%~dp0"

where git >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Git nao encontrado. Instale em: https://git-scm.com/download/win
    pause
    exit /b 1
)

echo 1. Inicializando Git...
git init
if errorlevel 1 goto erro

echo.
echo 2. Adicionando arquivos...
git add .
if errorlevel 1 goto erro

echo.
echo 3. Criando primeiro commit...
git commit -m "Initial commit: Rifa Online Platform"
if errorlevel 1 (
    echo (Se falhar, pode ser que nao haja alteracoes - tente "git status")
    goto erro
)

echo.
echo 4. Definindo branch main...
git branch -M main

echo.
set REPO_URL=https://github.com/Gonexmidiaofc/raspamil.git
echo Repositorio: %REPO_URL%
echo (Se for outro, edite subir-github.bat e altere REPO_URL)
echo.

echo.
echo 5. Conectando ao GitHub...
git remote add origin "%REPO_URL%"
if errorlevel 1 (
    echo Se der erro "already exists", use: git remote set-url origin "%REPO_URL%"
    git remote set-url origin "%REPO_URL%" 2>nul
)

echo.
echo 6. Enviando para o GitHub...
git push -u origin main
if errorlevel 1 (
    echo.
    echo Se pedir login, use seu usuario do GitHub e um Personal Access Token como senha.
    echo Criar token: GitHub - Settings - Developer settings - Personal access tokens
    goto erro
)

echo.
echo ========================================
echo   Pronto! Projeto enviado ao GitHub.
echo ========================================
goto fim

:erro
echo.
echo Algo deu errado. Verifique as mensagens acima.
pause
exit /b 1

:fim
pause
exit /b 0
