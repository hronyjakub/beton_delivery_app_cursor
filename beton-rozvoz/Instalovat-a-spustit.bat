@echo off
setlocal enableextensions
chcp 65001 >nul

cd /d "%~dp0"

echo ==============================================
echo  Beton Rozvoz - Instalace a spusteni
echo ==============================================

echo.
echo [1/6] Kontrola Node.js...
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nenalezen v PATH.
  echo Pokusim se instalovat Node.js LTS pres winget...

  where winget >nul 2>nul
  if errorlevel 1 (
    echo CHYBA: winget neni dostupny.
    echo Nainstaluj prosim Node.js LTS rucne z https://nodejs.org/ a spust tento BAT znovu.
    pause
    exit /b 1
  )

  winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements --silent
  if errorlevel 1 (
    echo CHYBA: Instalace Node.js pres winget selhala.
    echo Zkus instalaci rucne: https://nodejs.org/
    pause
    exit /b 1
  )

  rem Vezmeme cerstve nainstalovany node pro tento proces
  if exist "C:\Program Files\nodejs\node.exe" (
    set "PATH=C:\Program Files\nodejs;%PATH%"
  )
)

where node >nul 2>nul
if errorlevel 1 (
  echo CHYBA: Node.js stale neni dostupny. Otevri novy terminal nebo restartuj PC a zkus znovu.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  if exist "C:\Program Files\nodejs\npm.cmd" (
    set "PATH=C:\Program Files\nodejs;%PATH%"
  )
)

where npm >nul 2>nul
if errorlevel 1 (
  echo CHYBA: npm neni dostupne.
  pause
  exit /b 1
)

echo OK: Node a npm jsou dostupne.
node -v
npm -v

echo.
echo [2/6] Instalace balicku (npm install)...
call npm install
if errorlevel 1 (
  echo CHYBA: npm install selhal.
  pause
  exit /b 1
)

echo.
echo [3/6] Vytvoreni databazoveho schematu (prisma db push)...
call npx prisma db push
if errorlevel 1 (
  echo CHYBA: prisma db push selhal.
  pause
  exit /b 1
)

echo.
echo [4/6] Nahrani demo dat (npm run db:seed)...
call npm run db:seed
if errorlevel 1 (
  echo UPOZORNENI: Seed selhal, pokracuji dal.
)

echo.
echo [5/6] Spoustim aplikaci (npm run dev)...
echo URL by mela byt typicky http://localhost:3000

echo.
echo [6/6] Prihlaseni demo:
echo   admin@demo.cz / demo123
echo   operator@demo.cz / demo123

echo.
call npm run dev

endlocal
