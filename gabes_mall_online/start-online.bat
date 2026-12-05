@echo off
setlocal
cd /d "%~dp0"

echo Building Gabes Mall for same-origin online use...
set REACT_APP_API_URL=
call npm --prefix client install
if errorlevel 1 goto :error
call npm --prefix client run build
if errorlevel 1 goto :error

if "%PORT%"=="" set PORT=5000

echo.
echo Starting Gabes Mall on http://localhost:%PORT%
echo To expose it online, run: cloudflared tunnel --url http://localhost:%PORT%
echo.
node api/server.js
goto :eof

:error
echo Build failed. Check the output above.
pause
