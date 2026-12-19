@echo off
setlocal
set "MYSQL=C:\xampp\mysql\bin\mysql.exe"
set "ROOT=%~dp0"

call "%ROOT%reset_empty.bat"
if errorlevel 1 exit /b 1

for /f "delims=" %%F in ('dir /b /on "%ROOT%seeds\*.sql"') do (
    "%MYSQL%" -u root OrderProcessingSystem < "%ROOT%seeds\%%F"
    if errorlevel 1 exit /b 1
)

exit /b 0
