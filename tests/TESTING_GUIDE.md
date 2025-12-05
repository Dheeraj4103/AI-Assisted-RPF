# RFP Backend API Test Suite - Complete Guide

## Overview

This test suite provides comprehensive testing for the RFP Backend API with the following core workflows:

1. **Create RFP from Natural Language** - Parse and create RFP from detailed text descriptions
2. **Edit RFP** - Update RFP details, requirements, and budget
3. **Save RFP** - Verify persistence of RFP data in database
4. **Add Quotations** - Add vendor quotations to RFP for comparison
5. **Evaluate RFP** - Run evaluation engine to rank quotations

## Getting Started

### Step 1: Install Dependencies

```bash
cd tests
pip install -r requirements.txt
```

### Step 2: Start the Backend Server

```bash
cd backend
npm install
npm run dev
```

The backend will start on `http://localhost:3000`

### Step 3: Run the Test Suite

```bash
cd tests
python test_backend_api.py
```

Or use the quick start script:

```bash
cd tests
python run_tests.py
```

## Test Structure

### 1. Health Check
Verifies the backend API is running and responding.

**Purpose**: Initial connectivity check

**Request**: 
```http
GET http://localhost:3000/api/health
```

**Expected Response**:
```json
{
  "status": "ok",
  "message": "RFP Backend is running",
  "timestamp": "2025-12-03T10:30:00.000Z"
}
```

---

### 2. Create RFP from Natural Language

Creates a complete RFP from natural language description with structured line items.

**Purpose**: Test RFP creation with detailed requirements

**Request**:
```http
POST /api/rfps
Content-Type: application/json

{
  "title": "Enterprise Software Development Project",
  "description": "We are looking for a software development partner to build a scalable web application with modern tech stack, database design, API development, security, responsive design, CI/CD pipeline, and 3 months support...",
  "budget": 100000,
  "deadline": "2025-12-31T00:00:00Z",
  "items": [
    {
      "description": "Frontend Development",
      "specification": "React-based responsive UI",
      "quantity": 1
    },
    {
      "description": "Backend Development",
      "specification": "REST API with Node.js/Python",
      "quantity": 1
    },
    {
      "description": "Database Design",
      "specification": "MongoDB or PostgreSQL",
      "quantity": 1
    }
  ],
  "organizationId": "org-001"
}
```

**Expected Response** (201 Created):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Enterprise Software Development Project",
    "description": "...",
    "budget": 100000,
    "status": "Draft",
    "items": [...],
    "createdAt": "2025-12-03T10:30:00.000Z",
    "updatedAt": "2025-12-03T10:30:00.000Z"
  }
}
```

**RFP Features**:
- Detailed natural language description
- Budget allocation ($100,000)
- Deadline (90 days)
- Multiple line items for different components
- Default organization assignment
- Initial status: Draft

---

### 3. Edit RFP

Updates the created RFP with new information, requirements, and revised budget.

**Purpose**: Test RFP modification after creation

**Request**:
```http
PATCH /api/rfps/507f1f77bcf86cd799439011
Content-Type: application/json

{
  "title": "Enterprise Software Development Project - UPDATED",
  "description": "Updated RFP with additional requirements for machine learning integration",
  "budget": 150000,
  "mandatoryRequirements": [
    "AWS cloud deployment",
    "TLS encryption",
    "OAuth 2.0 authentication"
  ],
  "preferredRequirements": [
    "GraphQL API",
    "Machine Learning capabilities",
    "Real-time notifications"
  ]
}
```

**Updates Applied**:
- ✓ Title updated with suffix
- ✓ Description updated with ML requirements
- ✓ Budget increased to $150,000
- ✓ Mandatory requirements added (3 items)
- ✓ Preferred requirements added (3 items)

**Expected Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Enterprise Software Development Project - UPDATED",
    "budget": 150000,
    "mandatoryRequirements": [
      "AWS cloud deployment",
      "TLS encryption",
      "OAuth 2.0 authentication"
    ],
    ...
  }
}
```

---

### 4. Get All RFPs (Verify Save)

Retrieves all RFPs to verify persistence of created and edited RFP.

**Purpose**: Verify data is saved in database

**Request**:
```http
GET /api/rfps
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Enterprise Software Development Project - UPDATED",
      "status": "Draft",
      "budget": 150000,
      ...
    },
    ...
  ]
}
```

**Verification**:
- ✓ RFP exists in database
- ✓ Updated title is present
- ✓ Updated budget (150000) is reflected
- ✓ All modifications persisted

---

### 5. Add Quotation to RFP

Adds the first vendor quotation to the RFP with extracted data.

**Purpose**: Test quotation submission and data extraction

**Request**:
```http
POST /api/quotations
Content-Type: application/json

{
  "rfpId": "507f1f77bcf86cd799439011",
  "vendorId": "vendor-001",
  "rawContent": "QUOTATION\nCompany: Tech Solutions Inc.\nProject: Enterprise Software Development\n\nPRICING BREAKDOWN:\n- Frontend Development (3 months): $35,000\n- Backend Development (3 months): $40,000\n- Database Design & Setup: $10,000\n- Testing & QA: $8,000\n- Project Management: $5,000\n- Contingency (5%): $4,900\n\nTOTAL: $102,900\n\nDELIVERY SCHEDULE:\n- Month 1: UI/UX Design & Frontend Setup\n- Month 2: Backend API Development\n- Month 3: Integration & Testing\n- Month 4: Deployment & Optimization\n\nDelivery: 120 days from project start\nWARRANTY: 12 months\nSUPPORT LEVEL: Premium (24/7)",
  "extractedData": {
    "price": 102900,
    "deliveryDays": 120,
    "warranty": 12,
    "supportLevel": "Premium",
    "specialTerms": "24/7 support included, 5% contingency buffer"
  }
}
```

**Quotation Details**:
- Vendor: Tech Solutions Inc.
- Total Price: $102,900
- Delivery: 120 days
- Warranty: 12 months
- Support: Premium (24/7)
- Components: Frontend ($35K), Backend ($40K), Database ($10K), Testing ($8K), PM ($5K)

**Expected Response** (201 Created):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "rfpId": "507f1f77bcf86cd799439011",
    "vendorId": "vendor-001",
    "status": "Submitted",
    "extractedData": {
      "price": 102900,
      "deliveryDays": 120,
      "warranty": 12,
      "supportLevel": "Premium"
    },
    ...
  }
}
```

---

### 6. Add Multiple Quotations

Adds 2 additional vendor quotations for comparison.

**Purpose**: Test handling multiple quotations for evaluation

**Quotation 2 - Innovation Labs**:
- Price: $98,000
- Delivery: 100 days
- Support: Standard

**Quotation 3 - DevPro Services**:
- Price: $110,000
- Delivery: 110 days
- Support: Premium

**Expected**: Both quotations added successfully (status: 201 for each)

---

### 7. Get Quotations for RFP

Retrieves all quotations submitted for the RFP.

**Purpose**: Verify all quotations are saved and retrievable

**Request**:
```http
GET /api/rfps/507f1f77bcf86cd799439011/quotations
```

**Expected Response** (200 OK):
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "vendorId": "vendor-001",
      "extractedData": {
        "price": 102900,
        "deliveryDays": 120,
        "supportLevel": "Premium"
      },
      "status": "Submitted",
      ...
    },
    {
      "_id": "507f1f77bcf86cd799439013",
      "vendorId": "vendor-002",
      "extractedData": {
        "price": 98000,
        "deliveryDays": 100,
        "supportLevel": "Standard"
      },
      ...
    },
    {
      "_id": "507f1f77bcf86cd799439014",
      "vendorId": "vendor-003",
      "extractedData": {
        "price": 110000,
        "deliveryDays": 110,
        "supportLevel": "Premium"
      },
      ...
    }
  ]
}
```

**Verification**:
- ✓ 3 quotations present
- ✓ Price variations: $98K, $102.9K, $110K
- ✓ Delivery times: 100, 120, 110 days
- ✓ Support levels: Standard, Premium, Premium

---

### 8. Evaluate RFP (Bonus)

Runs the evaluation engine on all RFP quotations to rank them.

**Purpose**: Test evaluation logic with multiple quotations

**Request**:
```http
POST /api/rfps/507f1f77bcf86cd799439011/evaluate
Content-Type: application/json

{}
```

**Evaluation Criteria**:
- Technical Compliance: 40%
- Price: 30%
- Delivery/Support: 15%
- Vendor Experience: 15%

**Expected Response** (200 OK):
```json
{
  "success": true,
  "evaluation": {
    "rfpId": "507f1f77bcf86cd799439011",
    "quotations": [
      {
        "quotationId": "507f1f77bcf86cd799439012",
        "vendorId": "vendor-001",
        "scores": {
          "technical": 40,
          "price": 24,
          "delivery": 13,
          "vendor": 12
        },
        "finalScore": 89,
        "rank": 1
      },
      ...
    ]
  },
  "recommendation": "Quotation from Tech Solutions Inc. is recommended..."
}
```

---

## Test Execution Flow

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Health Check                                              │
│    └─ Verify backend is running                             │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ├─ FAIL → Stop (Backend not running)
                 │
                 └─ PASS ↓
┌────────────────────────────────────────────────────────────┐
│ 2. Create RFP from Natural Language                         │
│    └─ Create RFP with $100K budget, 90-day deadline        │
│    └─ Output: RFP ID stored for subsequent tests           │
└────────────────┬─────────────────────────────────────────┘
                 │
                 ├─ FAIL → Subsequent tests skipped
                 │
                 └─ PASS ↓
┌────────────────────────────────────────────────────────────┐
│ 3. Edit RFP                                                 │
│    └─ Update title, budget ($150K), add requirements       │
│    └─ Verify modifications persist                         │
└────────────────┬─────────────────────────────────────────┘
                 │
                 └─ PASS ↓
┌────────────────────────────────────────────────────────────┐
│ 4. Get All RFPs (Verify Save)                              │
│    └─ Retrieve all RFPs and verify persistence             │
│    └─ Count = 1+ (including our test RFP)                 │
└────────────────┬─────────────────────────────────────────┘
                 │
                 └─ PASS ↓
┌────────────────────────────────────────────────────────────┐
│ 5. Add Quotation to RFP                                    │
│    └─ Add vendor-001 quotation ($102,900)                 │
│    └─ Support level: Premium, Delivery: 120 days          │
└────────────────┬─────────────────────────────────────────┘
                 │
                 ├─ FAIL → Quotation tests may fail
                 │
                 └─ PASS ↓
┌────────────────────────────────────────────────────────────┐
│ 6. Add Multiple Quotations                                 │
│    └─ Add vendor-002 ($98K) and vendor-003 ($110K)        │
│    └─ Total quotations: 3                                 │
└────────────────┬─────────────────────────────────────────┘
                 │
                 └─ PASS ↓
┌────────────────────────────────────────────────────────────┐
│ 7. Get Quotations for RFP                                  │
│    └─ Retrieve all 3 quotations                            │
│    └─ Verify extraction and storage                        │
└────────────────┬─────────────────────────────────────────┘
                 │
                 └─ PASS ↓
┌────────────────────────────────────────────────────────────┐
│ 8. Evaluate RFP (Bonus)                                    │
│    └─ Run evaluation engine                                │
│    └─ Rank quotations based on criteria                    │
└────────────────────────────────────────────────────────────┘
                 │
                 └─ PASS ↓
          ┌──────────────┐
          │ Print Summary│
          └──────────────┘
```

## Understanding Test Results

### Pass/Fail Indicators

- **✓ PASS**: Test completed successfully
- **✗ FAIL**: Test encountered an error

### HTTP Status Codes

| Code | Meaning | Context |
|------|---------|---------|
| 200 | OK | Successful GET or status change |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request data |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Backend error |

### Common Failures and Solutions

**Test 1 Failed: "Backend is not running"**
- Solution: Start backend with `npm run dev` in backend directory

**Test 2 Failed: "Failed to create RFP"**
- Check: Request payload is valid
- Check: RFP model accepts all fields
- Check: Database connection is active

**Test 3 Failed: "Update failed with status 404"**
- Possible: PATCH endpoint doesn't exist, try PUT instead
- Check: RFP ID is valid and exists

**Test 5 Failed: "Quotation endpoint not found"**
- Check: Quotation route is registered
- Try: Check both `/api/quotations` and `/api/rfps/:rfpId/quotations`

**Test 8 Failed: "No quotations found"**
- Solution: Ensure quotations from Test 5-6 succeeded first
- Check: Quotation data was saved to database

## Test Data Summary

### Created Entities

1. **RFP**
   - ID: Generated by API
   - Title: "Enterprise Software Development Project"
   - Budget: $150,000 (updated from $100,000)
   - Status: Draft → (Evaluated after Test 8)
   - Deadline: 90 days from test run

2. **Quotations** (3 total)
   - Vendor 001: $102,900 (120 days, Premium)
   - Vendor 002: $98,000 (100 days, Standard)
   - Vendor 003: $110,000 (110 days, Premium)

3. **Evaluation Results** (after Test 8)
   - Ranking scores for each quotation
   - Final recommendation

## Running Tests Programmatically

You can import and run tests in your own Python code:

```python
from test_backend_api import RFPTestSuite, RFPAPIClient

# Create test suite
suite = RFPTestSuite()

# Run all tests
suite.run_all_tests()

# Access results
for result in suite.results:
    print(f"{result.name}: {'PASS' if result.passed else 'FAIL'}")
```

## Extending the Test Suite

To add new tests:

1. Create a method in `RFPTestSuite` class:
```python
def test_new_feature(self) -> TestResult:
    """Test description"""
    self.print_header("TEST N: Feature Name")
    
    try:
        # Test logic
        response = self.client.some_method()
        passed = response["status_code"] == 200
        
        result = TestResult(
            name="Feature Name",
            passed=passed,
            message="Success message",
            response_code=response["status_code"]
        )
    except Exception as e:
        result = TestResult(name="Feature Name", passed=False, message=str(e))
    
    self.results.append(result)
    self.print_result(result)
    return result
```

2. Add call to `run_all_tests()`:
```python
def run_all_tests(self):
    # ... existing tests ...
    self.test_new_feature()
    # ... summary ...
```

## Performance Metrics

Typical execution time per test:
- Health Check: ~100ms
- Create RFP: ~500ms
- Edit RFP: ~300ms
- Get All RFPs: ~200ms
- Add Quotation: ~400ms (per quotation)
- Get Quotations: ~200ms
- Evaluate RFP: ~2000ms (API + AI processing)

**Total**: 5-15 seconds depending on backend performance

## Cleanup

Tests automatically create test data. To clean up:

1. Delete RFPs in MongoDB:
```bash
# From MongoDB shell
db.rfps.deleteMany({ organizationId: "org-001" })
db.quotations.deleteMany({ rfpId: <rfp_id> })
```

2. Or use backend seed script to reset:
```bash
npm run seed
```

## Troubleshooting

### Port 3000 Already in Use

```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill process (get PID from above)
taskkill /PID <PID> /F
```

### MongoDB Connection Error

```bash
# Start MongoDB locally
mongod

# Or check connection string in backend/.env
```

### Tests Hang

Press `Ctrl+C` to interrupt tests. Check backend logs for issues.

## Support

For issues:
1. Check the backend logs: `npm run dev` output
2. Review MongoDB connection
3. Verify all required endpoints are implemented
4. Check request/response format matches API spec

---

**Last Updated**: December 3, 2025
**Test Suite Version**: 1.0.0
**Python Version**: 3.7+
