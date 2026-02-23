@echo off
echo ========================================
echo   AyamLoncat POS - Setup Script
echo ========================================
echo.

echo [1/5] Installing Backend dependencies...
cd Backend
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)

echo.
echo [2/5] Checking .env file...
if not exist .env (
    echo Creating .env from .env.example...
    copy .env.example .env >nul
    echo.
    echo ========================================
    echo   IMPORTANT: Edit .env file now!
    echo ========================================
    echo Please edit POS\Backend\.env and fill in:
    echo   - JWT_SECRET (random string, min 32 chars)
    echo   - SETUP_KEY (any string you remember)
    echo   - Database connection info (PGHOST, PGPASSWORD, etc)
    echo.
    pause
) else (
    echo .env file already exists, skipping...
)

echo.
echo [3/5] Installing Frontend dependencies...
cd ..\Frontend
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)

echo.
echo [4/5] Building CSS...
call npm run build:css
if errorlevel 1 (
    echo ERROR: Failed to build CSS
    pause
    exit /b 1
)

echo.
echo [5/5] Setup complete!
echo.
echo ========================================
echo   Next Steps:
echo ========================================
echo 1. Edit POS\Backend\.env with your database info
echo 2. Run: cd Backend ^&^& npm run init-db
echo 3. Run: cd Backend ^&^& npm run dev
echo 4. Open: http://localhost:5000/setup
echo.
pause

