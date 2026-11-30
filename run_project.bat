@echo off
title School Van Tracker - Full-Stack Launcher
color 0a
echo =======================================================
echo  LAUNCHING SCHOOL VAN TRACKER SYSTEM (MERN FULL-STACK)
echo  Jeejal Aman Public Higher Secondary School (Ghotki -> Adilpur)
echo =======================================================
echo.
echo [1/2] Starting Node.js + Express + Socket.IO Backend Server...
start "Van Tracker - Backend (Port 5000)" cmd /k "cd /d %~dp0backend && npm run dev"

timeout /t 3 /nobreak >nul

echo [2/2] Starting React + Vite Frontend Application...
start "Van Tracker - Frontend (Port 5173)" cmd /k "cd /d %~dp0frontend && npm run dev"

timeout /t 2 /nobreak >nul
echo.
echo =======================================================
echo  Servers are starting in their respective terminal windows:
echo  - PC Browser:        http://localhost:5173
echo  - Mobile Phone Link: http://192.168.0.112:5173
echo    (Note: Mobile aur PC aik hi Wi-Fi par hone chahiye)
echo  - Backend API:       http://localhost:5000/api
echo  - Socket.IO:         ws://localhost:5000
echo =======================================================
echo Press any key to open the web portal in your browser...
pause >nul
start http://localhost:5173
