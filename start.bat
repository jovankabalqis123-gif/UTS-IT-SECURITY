@echo off
echo ╔════════════════════════════════════════════════════════════╗
echo ║          TTD-7C Digital Signature System - Start           ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js tidak ditemukan!
    echo    Download dari: https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js detected: 
node --version
echo.

REM Check if keys exist
if not exist "private_key.pem" (
    echo ⚠️  Private keys belum di-generate!
    echo.
    echo Pilih opsi:
    echo 1. Generate keys dengan Setup Wizard
    echo 2. Exit
    echo.
    set /p choice="Pilihan (1/2): "
    
    if "!choice!"=="1" (
        node setup-wizard.js
    ) else (
        echo Setup dibatalkan.
        pause
        exit /b 1
    )
)

echo.
echo 🚀 Starting TTD-7C Server...
echo.
echo Main UI: http://localhost:3000
echo Position Tool: http://localhost:3000/position-tool
echo.
echo Press Ctrl+C to stop server
echo.

node server.js

pause
