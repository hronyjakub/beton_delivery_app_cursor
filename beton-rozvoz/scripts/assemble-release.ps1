# Sestaví složku release/BetonRozvoz (portable Windows) = Node runtime + Next standalone + DB schéma.
# Předpoklad: už proběhlo `npm run build` (next build).

$ErrorActionPreference = "Stop"
$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
Set-Location $Root

$NodeVer = "v20.18.1"
$NodeZip = "node-$NodeVer-win-x64.zip"
$NodeDirName = "node-$NodeVer-win-x64"
$NodeUrl = "https://nodejs.org/dist/$NodeVer/$NodeZip"

$Out = Join-Path $Root "release\BetonRozvoz"
$Runtime = Join-Path $Out "runtime"
$App = Join-Path $Out "app"
$Standalone = Join-Path $Root ".next\standalone"
$Static = Join-Path $Root ".next\static"

if (-not (Test-Path $Standalone)) {
  Write-Error "Chybí .next\standalone. Spusť: npm run build"
}

Write-Host "Čistím $Out ..."
if (Test-Path $Out) {
  Remove-Item $Out -Recurse -Force
}
New-Item -ItemType Directory -Path $Runtime -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $App "data") -Force | Out-Null

Write-Host "Kopíruji Next standalone -> $App ..."
Copy-Item -Path (Join-Path $Standalone "*") -Destination $App -Recurse -Force

Write-Host "Kopíruji .next/static ..."
New-Item -ItemType Directory -Path (Join-Path $App ".next") -Force | Out-Null
Copy-Item -Path $Static -Destination (Join-Path $App ".next\static") -Recurse -Force

Write-Host "Stahuji portable Node $NodeVer (pouze při prvním sestavení) ..."
$CacheDir = Join-Path $Root "release\_cache"
New-Item -ItemType Directory -Path $CacheDir -Force | Out-Null
$ZipPath = Join-Path $CacheDir $NodeZip
if (-not (Test-Path $ZipPath)) {
  Invoke-WebRequest -Uri $NodeUrl -OutFile $ZipPath
}
Expand-Archive -Path $ZipPath -DestinationPath $Runtime -Force
if (-not (Test-Path $NodeExe)) {
  Write-Error "Po rozbalení Node chybí node.exe v $Runtime\$NodeDirName"
}

$NodeExe = Join-Path $Runtime $NodeDirName "node.exe"
$RelNode = "runtime\$NodeDirName\node.exe"
$DbFile = Join-Path $App "data\beton.db"
$DbUrl = "file:" + ($DbFile.Replace("\", "/"))

Write-Host "Vytvářím .env v balíčku..."
$Secret = -join ((48..57 + 65..90 + 97..122 | Get-Random -Count 48 | ForEach-Object { [char]$_ }))
$EnvLines = @(
  "DATABASE_URL=`"$DbUrl`"",
  "SESSION_SECRET=`"$Secret`""
)
Set-Content -Path (Join-Path $App ".env") -Value ($EnvLines -join "`r`n") -Encoding UTF8

Write-Host "Inicializuji SQLite schéma (prisma db push) na $DbFile ..."
$env:DATABASE_URL = $DbUrl
& (Join-Path $Root "node_modules\.bin\prisma.cmd") db push --schema (Join-Path $Root "prisma\schema.prisma")
if ($LASTEXITCODE -ne 0) {
  Write-Error "prisma db push selhal. Nainstaluj závislosti: npm install"
}

Write-Host "Seed demo účtů (npm run db:seed)..."
$env:DATABASE_URL = $DbUrl
Push-Location $Root
npm run db:seed
if ($LASTEXITCODE -ne 0) {
  Write-Host "Seed selhal (volitelné). Účty můžeš založit ručně v adminu."
}
Pop-Location

$RelNode = "runtime\$NodeDirName\node.exe"
$Spustit = @"
@echo off
setlocal
set PORT=3055
set HOSTNAME=127.0.0.1
cd /d "%~dp0app"
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:%PORT%/"
"%~dp0$RelNode" server.js
endlocal
"@
Set-Content -Path (Join-Path $Out "Spustit.bat") -Value $Spustit -Encoding OEM

$Readme = @"
Beton rozvoz – portable (Windows)

1) Dvojklik na Spustit.bat
2) Po chvilce se otevře prohlížeč na http://127.0.0.1:3055
3) Přihlášení (po seedu): admin@demo.cz / demo123

Instalátor .exe: nainstaluj Inno Setup, otevři packaging\beton-rozvoz.iss a zkompiluj (Build > Compile).

Technické: data\beton.db leží vedle serveru; SESSION_SECRET je v app\.env v balíčku.
"@
Set-Content -Path (Join-Path $Out "Precti-me.txt") -Value $Readme -Encoding UTF8

Write-Host ""
Write-Host "Hotovo: $Out"
Write-Host "Spusť: release\BetonRozvoz\Spustit.bat"
Write-Host "Instalátor: zkompiluj packaging\beton-rozvoz.iss (Inno Setup)"
