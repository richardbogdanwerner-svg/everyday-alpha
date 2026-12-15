@echo off
setlocal
title EVERYDAY
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found.
  echo Install Node.js 20 or newer from https://nodejs.org and run this file again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies. This happens once and can take a few minutes.
  call npm install
  if errorlevel 1 (
    echo Install failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)

if not exist ".env.local" (
  if exist ".env.example" copy ".env.example" ".env.local" >nul
)

if not exist ".next" (
  echo Building the app. This happens once and can take a few minutes.
  call npm run build
  if errorlevel 1 (
    echo Build failed. Read the messages above.
    pause
    exit /b 1
  )
)

echo.
echo EVERYDAY is starting at http://localhost:3000
echo Phone or tablet on the same Wi-Fi: http://YOUR-PC-IP:3000
echo   Find YOUR-PC-IP with the command: ipconfig
echo Keep this window open while you use the app.
echo Close this window to stop the app.
echo.
start "" http://localhost:3000
call npm start -- -H 0.0.0.0 -p 3000
pause
