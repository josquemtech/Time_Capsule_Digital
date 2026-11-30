@echo off
setlocal
title Tempora - Time Capsule Digital
cd /d "%~dp0"

echo ========================================================
echo   Tempora — Time Capsule Digital
echo   Demarrage de Tempora avec Laragon
echo ========================================================
echo.

if not exist "node_modules\next\dist\bin\next" (
  echo Les dependances ne sont pas installees. Lancez npm install dans ce dossier.
  pause
  exit /b 1
)

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-tempora.ps1"
if errorlevel 1 (
  pause
  exit /b 1
)

start "" "http://Time_Capsule_Digital.test"
