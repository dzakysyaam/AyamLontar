#!/bin/bash

echo "========================================"
echo "  AyamLoncat POS - Setup Script"
echo "========================================"
echo ""

echo "[1/5] Installing Backend dependencies..."
cd Backend
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install backend dependencies"
    exit 1
fi

echo ""
echo "[2/5] Checking .env file..."
if [ ! -f .env ]; then
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo ""
    echo "========================================"
    echo "  IMPORTANT: Edit .env file now!"
    echo "========================================"
    echo "Please edit POS/Backend/.env and fill in:"
    echo "  - JWT_SECRET (random string, min 32 chars)"
    echo "  - SETUP_KEY (any string you remember)"
    echo "  - Database connection info (PGHOST, PGPASSWORD, etc)"
    echo ""
    read -p "Press Enter to continue after editing .env..."
else
    echo ".env file already exists, skipping..."
fi

echo ""
echo "[3/5] Installing Frontend dependencies..."
cd ../Frontend
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install frontend dependencies"
    exit 1
fi

echo ""
echo "[4/5] Building CSS..."
npm run build:css
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to build CSS"
    exit 1
fi

echo ""
echo "[5/5] Setup complete!"
echo ""
echo "========================================"
echo "  Next Steps:"
echo "========================================"
echo "1. Edit POS/Backend/.env with your database info"
echo "2. Run: cd Backend && npm run init-db"
echo "3. Run: cd Backend && npm run dev"
echo "4. Open: http://localhost:3000/setup"
echo ""

