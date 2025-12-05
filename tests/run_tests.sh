#!/bin/bash

# RFP Backend API Test Suite Runner - Unix/Linux/Mac Script
# This script will run the test suite with proper error handling

set -e

echo ""
echo "========================================================================"
echo "RFP Backend API Test Suite - Unix/Linux/Mac Launcher"
echo "========================================================================"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] Python 3 is not installed"
    echo "Please install Python 3.7+ using:"
    echo "  - macOS: brew install python3"
    echo "  - Ubuntu/Debian: sudo apt-get install python3"
    echo "  - Other: https://www.python.org/downloads/"
    echo ""
    exit 1
fi

# Check Python version
PYTHON_VERSION=$(python3 -c 'import sys; print(".".join(map(str, sys.version_info[:2])))')
echo "[✓] Python ${PYTHON_VERSION} found"

# Check if requests library is installed
if ! python3 -c "import requests" 2>/dev/null; then
    echo "[WARNING] requests library not found"
    echo "Installing dependencies..."
    pip3 install -r requirements.txt
fi

# Check if backend is running
echo "Checking backend status..."
if ! python3 -c "import requests; requests.get('http://localhost:3000/api/health', timeout=3)" 2>/dev/null; then
    echo "[WARNING] Backend is not running"
    echo ""
    echo "To start the backend:"
    echo "  cd ../backend"
    echo "  npm install"
    echo "  npm run dev"
    echo ""
    echo "Waiting 10 seconds... (you can start the backend now)"
    sleep 10
fi

# Run the test suite
echo ""
echo "========================================================================"
echo "Running Test Suite..."
echo "========================================================================"
echo ""

python3 test_backend_api.py
EXIT_CODE=$?

echo ""
if [ $EXIT_CODE -eq 0 ]; then
    echo "========================================================================"
    echo "[✓ SUCCESS] Tests completed"
    echo "========================================================================"
else
    echo "========================================================================"
    echo "[✗ ERROR] Tests failed with exit code $EXIT_CODE"
    echo "========================================================================"
fi

echo ""
exit $EXIT_CODE
