@echo off
chcp 65001 >nul
title Validar tienda
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Para validar los datos hace falta Node.js, que no esta instalado en este computador.
  echo  1. Entra a https://nodejs.org y descarga la version LTS.
  echo  2. Instalala con las opciones por defecto - Siguiente, Siguiente, Instalar.
  echo  3. Cierra esta ventana y vuelve a hacer doble clic en VALIDAR.cmd
  echo.
  pause
  exit /b 1
)
node herramientas\validar.mjs
echo.
pause
