@echo off
title School Van Tracker - Database Seeder
color 0b
echo =======================================================
echo  SEEDING DATABASE FOR JEEJAL AMAN SCHOOL (GHOTKI -> ADILPUR)
echo =======================================================
cd backend
node utils/seed.js
echo.
echo Database seeded successfully!
pause
