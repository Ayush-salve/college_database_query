@echo off
cd /d "%~dp0"

echo ============================================================
echo   Student Internship Management System - Local Launcher
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Download Node.js LTS from https://nodejs.org/ and try again.
  pause
  exit /b 1
)

if not exist ".env.local" (
  echo [WARNING] .env.local not found!
  echo Copying .env.example to .env.local...
  copy ".env.example" ".env.local" >nul
  echo Please edit .env.local with your Supabase URL and keys to enable login and database features.
  echo.
)

if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
)

echo Starting development server at http://localhost:3000 ...
echo Keep this window open while using the app.
echo.
call npm run dev
pause
