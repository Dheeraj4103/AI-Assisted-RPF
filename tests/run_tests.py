#!/usr/bin/env python3
"""
Quick start guide for running the RFP Backend API Tests

This script will:
1. Check if Python 3.7+ is installed
2. Check if requests library is installed
3. Check if backend is running
4. Run the test suite
"""

import sys
import subprocess
import importlib.util


def check_python_version():
    """Check Python version"""
    print("Checking Python version...")
    if sys.version_info >= (3, 7):
        print(f"✓ Python {sys.version.split()[0]} is compatible\n")
        return True
    else:
        print(f"✗ Python 3.7+ required (found {sys.version.split()[0]})\n")
        return False


def check_requests_library():
    """Check if requests library is installed"""
    print("Checking dependencies...")
    try:
        import requests
        print("✓ requests library is installed\n")
        return True
    except ImportError:
        print("✗ requests library not found")
        print("  Install with: pip install -r requirements.txt\n")
        return False


def check_backend_running():
    """Check if backend is running"""
    print("Checking backend server...")
    try:
        import requests
        response = requests.get("http://localhost:3000/api/health", timeout=3)
        if response.status_code == 200:
            print("✓ Backend is running at http://localhost:3000\n")
            return True
    except Exception as e:
        pass
    
    print("✗ Backend is not running")
    print("  Start the backend with: cd backend && npm run dev\n")
    return False


def run_tests():
    """Run the test suite"""
    print("=" * 70)
    print("Running RFP Backend API Test Suite...")
    print("=" * 70 + "\n")
    
    try:
        result = subprocess.run([sys.executable, "test_backend_api.py"], check=False)
        return result.returncode == 0
    except Exception as e:
        print(f"✗ Error running tests: {e}\n")
        return False


def main():
    """Main entry point"""
    print("\n" + "=" * 70)
    print("RFP Backend API Test Suite - Quick Start")
    print("=" * 70 + "\n")
    
    # Check prerequisites
    checks = [
        check_python_version(),
        check_requests_library(),
        check_backend_running()
    ]
    
    if not all(checks):
        print("\nPlease fix the issues above and try again.")
        sys.exit(1)
    
    # Run tests
    success = run_tests()
    
    print("\n" + "=" * 70)
    if success:
        print("✓ Tests completed successfully!")
    else:
        print("✗ Some tests failed. Review the output above.")
    print("=" * 70 + "\n")
    
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
