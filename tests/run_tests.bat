@echo off
REM RFP Backend API Test Suite Runner - Windows Batch Script
REM This script will run the test suite with proper error handling

setlocal enabledelayedexpansion

echo.
echo ========================================================================
echo RFP Backend API Test Suite - Windows Launcher
echo ========================================================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH
    echo Please install Python 3.7+ from https://www.python.org
    echo Make sure to check "Add Python to PATH" during installation
    echo.
    pause
    exit /b 1
)

REM Check if requests library is installed
python -c "import requests" >nul 2>&1
if errorlevel 1 (
    echo [WARNING] requests library not found
    echo Installing dependencies...
    pip install -r requirements.txt
    if errorlevel 1 (
        echo [ERROR] Failed to install dependencies
        pause
        exit /b 1
    )
)

REM Check if backend is running
echo Checking backend status...
python -c "import requests; requests.get('http://localhost:3000/api/health', timeout=3)" >nul 2>&1
if errorlevel 1 (
    echo [WARNING] Backend is not running
    echo.
    echo To start the backend:
    echo   cd ..\backend
    echo   npm install
    echo   npm run dev
    echo.
    echo Waiting 10 seconds... (you can start the backend now)
    timeout /t 10
)

REM Run the test suite
echo.
echo ========================================================================
echo Running Test Suite...
echo ========================================================================
echo.

python test_backend_api.py

REM Capture exit code
set exitcode=%errorlevel%

echo.
if %exitcode% equ 0 (
    echo ========================================================================
    echo [SUCCESS] Tests completed
    echo ========================================================================
) else (
    echo ========================================================================
    echo [ERROR] Tests failed with exit code %exitcode%
    echo ========================================================================
)

echo.
pause
exit /b %exitcode%
