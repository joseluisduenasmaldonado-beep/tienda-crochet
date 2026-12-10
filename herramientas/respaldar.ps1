# Crea un .zip con fecha de toda la tienda (sin .git) en la carpeta hermana
# "respaldos-tienda-crochet". Lo invoca RESPALDAR.cmd.
$ErrorActionPreference = 'Stop'
$raiz = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path.TrimEnd('\')
$fecha = Get-Date -Format 'yyyy-MM-dd_HHmm'
$carpeta = Join-Path ([System.IO.Path]::GetDirectoryName($raiz)) 'respaldos-tienda-crochet'
New-Item -ItemType Directory -Force -Path $carpeta | Out-Null
$zip = Join-Path $carpeta ('tienda-crochet_' + $fecha + '.zip')
$items = Get-ChildItem -LiteralPath $raiz -Force | Where-Object { $_.Name -ne '.git' }
Compress-Archive -LiteralPath $items.FullName -DestinationPath $zip -Force
Write-Host ''
Write-Host ('  Respaldo creado: ' + $zip)
Write-Host ('  Tamano: ' + [math]::Round((Get-Item -LiteralPath $zip).Length / 1KB) + ' KB')
Write-Host ''
Write-Host '  Guarda ese archivo .zip en un USB o en Google Drive.'
