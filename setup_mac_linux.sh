#!/bin/bash
set -e
echo "=== FreelanceCRM Setup ==="

echo ""
echo "[1/3] Setting up backend..."
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
deactivate
cd ..

echo ""
echo "[2/3] Setting up frontend..."
cd frontend
npm install
cd ..

echo ""
echo "[3/3] Done!"
echo ""
echo "To run the app, open two terminals:"
echo ""
echo "  Terminal 1 (backend):"
echo "    cd backend && source venv/bin/activate && python manage.py runserver"
echo ""
echo "  Terminal 2 (frontend):"
echo "    cd frontend && npm start"
echo ""
echo "Then open http://localhost:3000"
