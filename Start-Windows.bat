@echo off
title AuraSync — Music Visualizer
cd /d "%~dp0"

echo ============================================
echo   AuraSync — Starting Music Visualizer
echo ============================================
echo.

where python >nul 2>nul
if %errorlevel% neq 0 (
    echo [!] Python 3 is not installed on this PC.
    echo.
    echo Please install Python 3 from: https://www.python.org/downloads/
    echo ^(Check "Add Python to PATH" during installation^)
    echo.
    pause
    exit /b 1
)

echo Opening http://127.0.0.1:8888/ in your browser...
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://127.0.0.1:8888/"

echo Server is running! Keep this window open while using AuraSync.
echo Press Ctrl+C to stop.
echo.
python server.py
pause
