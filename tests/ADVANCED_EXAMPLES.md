# RFP Backend API Test Suite - Advanced Usage Examples

## Table of Contents

1. [Running Individual Tests](#running-individual-tests)
2. [Programmatic Usage](#programmatic-usage)
3. [Custom Test Scripts](#custom-test-scripts)
4. [CI/CD Integration](#cicd-integration)
5. [Performance Testing](#performance-testing)
6. [Data Analysis](#data-analysis)
7. [Troubleshooting Examples](#troubleshooting-examples)

---

## Running Individual Tests

You can run specific tests instead of the full suite:

### Example 1: Run Only Health Check

```python
from test_backend_api import RFPTestSuite

suite = RFPTestSuite()
result = suite.test_health_check()

if result.passed:
    print("✓ Backend is running")
else:
    print("✗ Backend is down")
```

### Example 2: Run Only RFP Creation

```python
from test_backend_api import RFPTestSuite

suite = RFPTestSuite()
suite.test_health_check()  # Must run first
suite.test_create_rfp_from_natural_language()
print(f"Created RFP: {suite.rfp_id}")
```

### Example 3: Run Tests Except Evaluation

```python
from test_backend_api import RFPTestSuite

suite = RFPTestSuite()
suite.test_health_check()
suite.test_create_rfp_from_natural_language()
suite.test_edit_rfp()
suite.test_get_all_rfps()
suite.test_add_quotation()
suite.test_add_multiple_quotations()
suite.test_get_quotations()

suite.print_summary()
```

---

## Programmatic Usage

### Example 1: Direct API Client Usage

```python
from test_backend_api import RFPAPIClient

# Create client
client = RFPAPIClient()

# Check health
if client.health_check():
    print("Backend is healthy")
else:
    print("Backend is down")

# Create RFP
response = client.create_rfp(
    title="Website Redesign",
    description="We need a modern website redesign",
    budget=50000,
    deadline_days=60
)

if response["status_code"] == 201:
    rfp_id = response["data"]["data"]["_id"]
    print(f"RFP created: {rfp_id}")
```

### Example 2: Error Handling

```python
from test_backend_api import RFPAPIClient

client = RFPAPIClient()

try:
    # Attempt to create RFP with invalid data
    response = client.create_rfp(
        title="",  # Invalid: empty title
        description="Test",
        budget=0
    )
    
    if response["status_code"] != 201:
        print(f"Error: {response['data'].get('error', 'Unknown error')}")
        print(f"Status: {response['status_code']}")
except Exception as e:
    print(f"Exception: {str(e)}")
```

### Example 3: Batch Operations

```python
from test_backend_api import RFPAPIClient

client = RFPAPIClient()

# Create multiple RFPs
rfp_ids = []
for i in range(5):
    response = client.create_rfp(
        title=f"Project {i+1}",
        description=f"Project {i+1} requirements",
        budget=100000 + (i * 10000)
    )
    
    if response["status_code"] == 201:
        rfp_ids.append(response["data"]["data"]["_id"])
        print(f"✓ Created RFP {i+1}/{5}")
    else:
        print(f"✗ Failed RFP {i+1}/{5}")

print(f"\nTotal RFPs created: {len(rfp_ids)}")
```

---

## Custom Test Scripts

### Example 1: Test Specific RFP Operations

Create a file `test_specific_rfp.py`:

```python
#!/usr/bin/env python3
"""Test specific RFP operations"""

from test_backend_api import RFPAPIClient, TestResult

def test_rfp_workflow():
    """Complete RFP workflow test"""
    
    client = RFPAPIClient()
    
    # Step 1: Create RFP
    print("Creating RFP...")
    response = client.create_rfp(
        title="Mobile App Development",
        description="Build a cross-platform mobile application",
        budget=75000,
        deadline_days=120,
        items=[
            {
                "description": "iOS Development",
                "specification": "Swift, native iOS",
                "quantity": 1
            },
            {
                "description": "Android Development",
                "specification": "Kotlin, native Android",
                "quantity": 1
            }
        ]
    )
    
    if response["status_code"] != 201:
        print("✗ Failed to create RFP")
        return False
    
    rfp_id = response["data"]["data"]["_id"]
    print(f"✓ RFP created: {rfp_id}")
    
    # Step 2: Add quotations
    print("\nAdding quotations...")
    quotations = [
        {
            "vendor": "vendor-1",
            "company": "Mobile Solutions Ltd",
            "price": 80000,
            "days": 150
        },
        {
            "vendor": "vendor-2",
            "company": "App Dev Co",
            "price": 75000,
            "days": 120
        }
    ]
    
    for quote in quotations:
        response = client.add_quotation(
            rfp_id=rfp_id,
            vendor_id=quote["vendor"],
            raw_content=f"Quote from {quote['company']}: ${quote['price']}",
            extracted_data={
                "price": quote["price"],
                "deliveryDays": quote["days"],
                "warranty": 6,
                "supportLevel": "Standard"
            }
        )
        
        if response["status_code"] in [200, 201]:
            print(f"✓ Added quotation from {quote['company']}")
        else:
            print(f"✗ Failed to add quotation from {quote['company']}")
    
    # Step 3: Retrieve quotations
    print("\nRetrieving quotations...")
    response = client.get_quotations(rfp_id)
    
    if response["status_code"] == 200:
        count = len(response["data"].get("data", []))
        print(f"✓ Retrieved {count} quotations")
    else:
        print("✗ Failed to retrieve quotations")
    
    # Step 4: Evaluate
    print("\nEvaluating RFP...")
    response = client.evaluate_rfp(rfp_id)
    
    if response["status_code"] in [200, 201]:
        print("✓ Evaluation completed")
    else:
        print("✗ Evaluation failed")
    
    return True

if __name__ == "__main__":
    success = test_rfp_workflow()
    exit(0 if success else 1)
```

Run with:
```bash
python test_specific_rfp.py
```

### Example 2: Load Test

Create a file `test_load.py`:

```python
#!/usr/bin/env python3
"""Simple load test for RFP creation"""

import time
from test_backend_api import RFPAPIClient

def load_test(num_rfps=10):
    """Create multiple RFPs and measure performance"""
    
    client = RFPAPIClient()
    results = {
        "success": 0,
        "failed": 0,
        "total_time": 0
    }
    
    print(f"Creating {num_rfps} RFPs...")
    print("-" * 50)
    
    for i in range(num_rfps):
        start_time = time.time()
        
        response = client.create_rfp(
            title=f"Load Test RFP {i+1}",
            description="Test RFP for load testing",
            budget=100000
        )
        
        elapsed = time.time() - start_time
        
        if response["status_code"] == 201:
            results["success"] += 1
            status = "✓"
        else:
            results["failed"] += 1
            status = "✗"
        
        print(f"[{status}] RFP {i+1}: {elapsed:.3f}s")
        results["total_time"] += elapsed
    
    print("-" * 50)
    print(f"Success: {results['success']}/{num_rfps}")
    print(f"Failed: {results['failed']}/{num_rfps}")
    print(f"Total Time: {results['total_time']:.2f}s")
    print(f"Avg Time: {results['total_time']/num_rfps:.3f}s")

if __name__ == "__main__":
    load_test(num_rfps=10)
```

Run with:
```bash
python test_load.py
```

---

## CI/CD Integration

### GitHub Actions Example

Create `.github/workflows/test-api.yml`:

```yaml
name: API Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      mongodb:
        image: mongo:5.0
        options: >-
          --health-cmd mongosh
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 27017:27017

    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.11'
    
    - name: Install Python dependencies
      run: |
        cd tests
        pip install -r requirements.txt
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    
    - name: Install backend dependencies
      run: |
        cd backend
        npm install
    
    - name: Start backend
      run: |
        cd backend
        npm run dev &
        sleep 10  # Wait for server to start
    
    - name: Run API tests
      run: |
        cd tests
        python test_backend_api.py
    
    - name: Upload test results
      if: always()
      uses: actions/upload-artifact@v3
      with:
        name: test-results
        path: tests/
```

### Jenkins Pipeline Example

Create `Jenkinsfile`:

```groovy
pipeline {
    agent any
    
    stages {
        stage('Setup') {
            steps {
                sh 'pip install -r tests/requirements.txt'
                sh 'cd backend && npm install'
            }
        }
        
        stage('Start Backend') {
            steps {
                sh 'cd backend && npm run dev &'
                sh 'sleep 10'
            }
        }
        
        stage('Run Tests') {
            steps {
                sh 'cd tests && python test_backend_api.py'
            }
        }
    }
    
    post {
        always {
            archiveArtifacts artifacts: 'tests/**', allowEmptyArchive: true
        }
    }
}
```

---

## Performance Testing

### Example: Measure API Response Times

Create `test_performance.py`:

```python
#!/usr/bin/env python3
"""Measure API response times"""

import time
from test_backend_api import RFPAPIClient

def measure_endpoint(name, func):
    """Measure execution time of a function"""
    start = time.time()
    result = func()
    elapsed = time.time() - start
    
    status = "✓" if result["status_code"] < 400 else "✗"
    print(f"[{status}] {name}: {elapsed*1000:.2f}ms (Status: {result['status_code']})")
    return elapsed

def performance_test():
    """Test API performance"""
    
    client = RFPAPIClient()
    
    print("API Performance Test")
    print("=" * 50)
    
    # Health check
    health_time = measure_endpoint(
        "Health Check",
        lambda: client.health_check() and {"status_code": 200} or {"status_code": 500}
    )
    
    # Create RFP
    response = client.create_rfp(
        title="Performance Test RFP",
        description="Testing API performance",
        budget=100000
    )
    rfp_id = response["data"]["data"]["_id"] if response["status_code"] == 201 else None
    create_time = measure_endpoint("Create RFP", lambda: response)
    
    if not rfp_id:
        print("Cannot continue without RFP")
        return
    
    # Add quotation
    add_quote_time = measure_endpoint(
        "Add Quotation",
        lambda: client.add_quotation(
            rfp_id,
            "vendor-test",
            "Test quotation",
            {"price": 50000, "deliveryDays": 60, "warranty": 6, "supportLevel": "Standard"}
        )
    )
    
    # Get quotations
    get_quote_time = measure_endpoint(
        "Get Quotations",
        lambda: client.get_quotations(rfp_id)
    )
    
    # Evaluate
    eval_time = measure_endpoint(
        "Evaluate RFP",
        lambda: client.evaluate_rfp(rfp_id)
    )
    
    # Summary
    print("=" * 50)
    total = health_time + create_time + add_quote_time + get_quote_time + eval_time
    print(f"Total Time: {total*1000:.2f}ms")
    print(f"Average: {(total/5)*1000:.2f}ms")

if __name__ == "__main__":
    performance_test()
```

---

## Data Analysis

### Example: Analyze Test Results

Create `analyze_results.py`:

```python
#!/usr/bin/env python3
"""Analyze test results and generate report"""

from test_backend_api import RFPTestSuite
import json
from datetime import datetime

def analyze_results(results):
    """Analyze test results"""
    
    total = len(results)
    passed = sum(1 for r in results if r.passed)
    failed = total - passed
    
    analysis = {
        "timestamp": datetime.now().isoformat(),
        "total_tests": total,
        "passed": passed,
        "failed": failed,
        "pass_rate": (passed / total * 100) if total > 0 else 0,
        "tests": []
    }
    
    for result in results:
        analysis["tests"].append({
            "name": result.name,
            "passed": result.passed,
            "status_code": result.response_code,
            "message": result.message
        })
    
    return analysis

def main():
    """Run tests and analyze results"""
    
    suite = RFPTestSuite()
    suite.run_all_tests()
    
    # Analyze
    analysis = analyze_results(suite.results)
    
    # Save results
    with open("test_results.json", "w") as f:
        json.dump(analysis, f, indent=2)
    
    # Print summary
    print("\nTest Analysis:")
    print(f"  Total: {analysis['total_tests']}")
    print(f"  Passed: {analysis['passed']}")
    print(f"  Failed: {analysis['failed']}")
    print(f"  Pass Rate: {analysis['pass_rate']:.1f}%")
    print(f"\nResults saved to: test_results.json")

if __name__ == "__main__":
    main()
```

Run with:
```bash
python analyze_results.py
```

---

## Troubleshooting Examples

### Example 1: Debug Connection Issues

Create `debug_connection.py`:

```python
#!/usr/bin/env python3
"""Debug API connection issues"""

import requests
import socket

def check_connectivity():
    """Check backend connectivity"""
    
    host = "localhost"
    port = 3000
    
    print("Connection Diagnostics")
    print("=" * 50)
    
    # Check DNS
    print(f"\n1. DNS Resolution:")
    try:
        ip = socket.gethostbyname(host)
        print(f"   ✓ {host} -> {ip}")
    except Exception as e:
        print(f"   ✗ Failed: {e}")
        return
    
    # Check port
    print(f"\n2. Port Connectivity:")
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    result = sock.connect_ex((host, port))
    sock.close()
    
    if result == 0:
        print(f"   ✓ Port {port} is open")
    else:
        print(f"   ✗ Port {port} is closed/unreachable")
        return
    
    # Check API
    print(f"\n3. API Health Check:")
    try:
        response = requests.get(
            f"http://{host}:{port}/api/health",
            timeout=5
        )
        print(f"   ✓ Status: {response.status_code}")
        print(f"   ✓ Response: {response.json()}")
    except requests.exceptions.Timeout:
        print(f"   ✗ Timeout (server slow)")
    except requests.exceptions.ConnectionError:
        print(f"   ✗ Connection refused")
    except Exception as e:
        print(f"   ✗ Error: {e}")

if __name__ == "__main__":
    check_connectivity()
```

### Example 2: Validate API Schema

Create `validate_schema.py`:

```python
#!/usr/bin/env python3
"""Validate API response schema"""

from test_backend_api import RFPAPIClient
import json

def validate_rfp_schema(rfp_data):
    """Validate RFP response schema"""
    
    required_fields = [
        "_id", "title", "description", "budget",
        "deadline", "status", "createdAt", "updatedAt"
    ]
    
    missing = [f for f in required_fields if f not in rfp_data]
    
    if missing:
        print(f"✗ Missing fields: {missing}")
        return False
    else:
        print(f"✓ All required fields present")
        return True

def validate_responses():
    """Validate API responses"""
    
    client = RFPAPIClient()
    
    print("API Schema Validation")
    print("=" * 50)
    
    # Validate health check
    print("\n1. Health Check Response:")
    try:
        client.health_check()
        print("   ✓ Valid")
    except Exception as e:
        print(f"   ✗ Invalid: {e}")
    
    # Validate RFP creation
    print("\n2. Create RFP Response:")
    response = client.create_rfp(
        title="Validation Test",
        description="Schema validation",
        budget=50000
    )
    
    if response["status_code"] == 201:
        rfp = response["data"].get("data", {})
        validate_rfp_schema(rfp)
    else:
        print(f"   ✗ Failed: Status {response['status_code']}")

if __name__ == "__main__":
    validate_responses()
```

---

## Summary

These examples demonstrate:

- **Individual test execution** - Run specific tests
- **Programmatic usage** - Use API client directly
- **Custom scripts** - Create specialized tests
- **CI/CD integration** - Automate testing
- **Performance testing** - Measure response times
- **Data analysis** - Analyze results
- **Troubleshooting** - Debug issues

For more information, see the main documentation in `README.md` and `TESTING_GUIDE.md`.
