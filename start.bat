@echo off
cd /d "%~dp0"

echo ================================
echo Claudio Music Radio
echo ================================
echo.

if not exist "config\api-keys.json" (
    copy config\api-keys.json.example config\api-keys.json >nul
    echo [NOTE] Config created. Please edit config\api-keys.json
    echo.
)

echo [1/2] Starting backend server...
start "Claudio Server" cmd /k "cd /d %~dp0 && node server\index.js"

timeout /t 2 /nobreak >nul

echo [2/2] Starting frontend...
start "Claudio Client" cmd /k "cd /d %~dp0client && npm run dev"

echo.
echo ================================
echo Done!
echo Frontend: http://localhost:5173
echo Backend: http://localhost:3001
echo ================================
echo.

pause