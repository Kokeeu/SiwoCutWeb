@echo off
cd /d "%~dp0" || exit /b 1
if not exist "node_modules\.bin\astro.cmd" (
  echo Instala las dependencias con npm.cmd ci en esta carpeta.
  pause
  exit /b 1
)
call npm.cmd run dev
if errorlevel 1 pause
