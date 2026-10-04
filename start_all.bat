@echo off
setlocal enabledelayedexpansion

:: Navigate to the directory where this script is located
cd /d "%~dp0"

title Thuthiyin Geethangal Web - Development Server

echo ==============================================================
echo   Thuthiyin Geethangal Web (PWA) - Local Development Server
echo ==============================================================
echo.

:: 1. Verify Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found in your PATH.
    echo Please install Node.js v18 or higher from https://nodejs.org
    echo.
    pause
    exit /b 1
)

:: 2. Verify dependencies are installed
if not exist "node_modules\" (
    echo [INFO] node_modules not detected. Installing dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] npm install failed.
        pause
        exit /b %errorlevel%
    )
    echo [INFO] Dependencies installed successfully.
    echo.
)

:: 3. Check for .env.local configuration
if not exist ".env.local" (
    if exist ".env.example" (
        echo [INFO] .env.local not found. Creating from .env.example...
        copy /y ".env.example" ".env.local" >nul
        echo [INFO] Created .env.local.
    )
)

echo.
echo ==============================================================
echo   Starting local dev server at:
echo   - Local:    http://localhost:3000
echo.
echo   For preliminary iPhone/iPad visual testing only:
echo   - Ensure your device is on the same Wi-Fi network.
echo   - Open Safari and navigate to: http://^<YOUR-PC-IP^>:3000
echo   - Full PWA install/offline testing requires an approved HTTPS URL.
echo.
echo   Press Ctrl+C to stop the server.
echo ==============================================================
echo.

:: 4. Start Next.js development server
call npm run dev

if %errorlevel% neq 0 (
    echo.
    echo [INFO] Development server exited with code %errorlevel%.
    pause
)
