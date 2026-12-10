@echo off
chcp 65001 >nul
title Respaldar tienda
echo.
echo  Creando respaldo de la tienda...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0herramientas\respaldar.ps1"
if errorlevel 1 (
  echo.
  echo  No se pudo crear el respaldo. Copia la carpeta completa a mano a un USB.
)
echo.
pause
