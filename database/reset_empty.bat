@echo off
setlocal
set "MYSQL=C:\xampp\mysql\bin\mysql.exe"
set "ROOT=%~dp0"

"%MYSQL%" -u root -e "DROP DATABASE IF EXISTS OrderProcessingSystem;"
if errorlevel 1 exit /b 1

"%MYSQL%" -u root < "%ROOT%OrderProcessingSystem_Schema.sql"
if errorlevel 1 exit /b 1

exit /b 0
