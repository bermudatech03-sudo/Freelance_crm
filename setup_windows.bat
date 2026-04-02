@echo off
echo === FreelanceCRM Setup ===

echo.
echo [1/3] Setting up backend...
cd backend
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
echo Backend ready!

echo.
echo [2/3] Setting up frontend...
cd ..\frontend
npm install
echo Frontend ready!

echo.
echo [3/3] Done! 
echo.
echo To run the app:
echo   Terminal 1: cd backend ^& venv\Scripts\activate ^& python manage.py runserver
echo   Terminal 2: cd frontend ^& npm start
echo.
echo Then open http://localhost:3000
pause
