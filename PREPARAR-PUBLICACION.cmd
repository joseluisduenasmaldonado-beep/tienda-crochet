@echo off
chcp 65001 >nul
title Preparar publicacion
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Hace falta Node.js. Descarga la version LTS en https://nodejs.org e instalala con Siguiente, Siguiente, Instalar.
  echo  Luego vuelve a hacer doble clic en este archivo.
  echo.
  pause
  exit /b 1
)
node herramientas\validar.mjs
if errorlevel 1 (
  echo.
  echo  Corrige los errores de arriba y vuelve a ejecutar este archivo.
  pause
  exit /b 1
)
node herramientas\sincronizar-metadatos.mjs
echo.
echo  Listo. Ahora sube la carpeta completa siguiendo docs\GUIA-PUBLICAR.md
echo.
pause
