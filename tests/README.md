# RFP Backend API Test Suite

A comprehensive Python test suite for testing the RFP Backend API functionality.

## Features

This test suite validates the following core API functionality:

1. **Health Check** - Verifies the backend server is running
2. **Create RFP from Natural Language** - Creates a complete RFP with detailed description and line items
3. **Edit RFP** - Updates RFP details including requirements and budget
4. **Get All RFPs** - Retrieves all RFPs (verifies persistence)
5. **Add Quotation to RFP** - Adds a single vendor quotation with extracted data
6. **Add Multiple Quotations** - Adds multiple vendor quotations for comparison
7. **Get Quotations** - Retrieves all quotations for an RFP
8. **Evaluate RFP** - Runs evaluation engine on RFP (bonus test)

## Prerequisites

- Python 3.7+
- Backend API running on `http://localhost:3000`
- MongoDB database connected (for persistence)

## Installation

1. Navigate to the tests directory:
```bash
cd tests
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

## Usage

### Start the Backend Server

First, ensure the backend is running:

```bash
cd backend
npm install
npm run dev
```

The server should start on `http://localhost:3000`

### Run the Test Suite

```bash
python test_backend_api.py
```

### Expected Output

The test suite will:
- Print a formatted header with test information
- Execute each test sequentially
- Display pass/fail status with detailed messages
- Print a summary with pass rate
- Show the created RFP ID and other test data

### Example Output

```
======================================================================
                    RFP BACKEND API TEST SUITE
======================================================================

Testing core RFP functionality:
  1. Health Check
  2. Create RFP from Natural Language
  3. Edit RFP
  4. Get All RFPs (Verify Save)
  5. Add Quotation to RFP
  6. Add Multiple Quotations
  7. Get Quotations for RFP
  8. Evaluate RFP

======================================================================
                          TEST 1: Health Check
======================================================================

✓ PASS | Backend Health Check
     Status Code: 200

...

======================================================================
                            TEST SUMMARY
======================================================================

Total Tests:   8
Passed:        7
Failed:        1
Pass Rate:     87.5%

Test Data:
  RFP ID:      507f1f77bcf86cd799439011
  Vendor ID:   vendor-001
  Org ID:      org-001
```

## Test Details

### Test 1: Health Check
- **Purpose**: Verify backend is running
- **Endpoint**: `GET /api/health`
- **Expected Status**: 200

### Test 2: Create RFP from Natural Language
- **Purpose**: Create a new RFP with natural language description
- **Endpoint**: `POST /api/rfps`
- **Request Data**:
  - Title: "Enterprise Software Development Project"
  - Description: Detailed natural language requirements
  - Budget: $100,000
  - Deadline: 90 days from now
  - Line Items: Frontend, Backend, Database
- **Expected Status**: 201

### Test 3: Edit RFP
- **Purpose**: Update RFP with additional requirements
- **Endpoint**: `PATCH /api/rfps/:rfpId` or `PUT /api/rfps/:rfpId`
- **Request Data**:
  - Updated title and description
  - New budget: $150,000
  - Mandatory and preferred requirements
- **Expected Status**: 200 or 201

### Test 4: Get All RFPs
- **Purpose**: Verify RFP persistence
- **Endpoint**: `GET /api/rfps`
- **Expected Status**: 200

### Test 5: Add Quotation to RFP
- **Purpose**: Add a vendor quotation
- **Endpoint**: `POST /api/quotations` or `POST /api/rfps/:rfpId/quotations`
- **Request Data**:
  - Vendor ID: vendor-001
  - Raw quotation content
  - Extracted data (price: $102,900, delivery: 120 days, support: Premium)
- **Expected Status**: 200 or 201

### Test 6: Add Multiple Quotations
- **Purpose**: Add multiple vendor quotations for comparison
- **Endpoint**: `POST /api/quotations` or `POST /api/rfps/:rfpId/quotations`
- **Quotations Added**: 2 additional quotations from different vendors
- **Expected Status**: 200 or 201 for each

### Test 7: Get Quotations
- **Purpose**: Retrieve all quotations for an RFP
- **Endpoint**: `GET /api/rfps/:rfpId/quotations`
- **Expected Status**: 200

### Test 8: Evaluate RFP
- **Purpose**: Run evaluation engine on RFP quotations
- **Endpoint**: `POST /api/rfps/:rfpId/evaluate`
- **Expected Status**: 200 or 201 (or 400 if no quotations)

## Customization

You can customize the test suite by:

1. **Modify test data**: Edit the string literals and dictionaries in each test method
2. **Add new tests**: Create new test methods following the pattern of existing tests
3. **Change API base URL**: Modify the `BASE_URL` constant
4. **Adjust headers**: Modify the `HEADERS` dictionary
5. **Add authentication**: Add token handling in the `RFPAPIClient.__init__` method

## Troubleshooting

### Backend Connection Error

If you see "Backend is not responding":
1. Ensure backend is running: `npm run dev` in backend directory
2. Check if port 3000 is available
3. Verify MongoDB is running

### Test Failures

- **Create RFP Failed**: Check request payload matches API schema
- **Edit RFP Failed**: Verify PATCH/PUT endpoint exists or use correct endpoint
- **Add Quotation Failed**: Check if quotation endpoint path is correct
- **Evaluate Failed**: Ensure quotations exist before evaluating

### Database Issues

If tests don't persist data:
1. Verify MongoDB connection in backend
2. Check database seeding: `npm run seed`
3. Review backend logs for connection errors

## Test Results Interpretation

- **✓ PASS**: Test completed successfully
- **✗ FAIL**: Test failed, check message for details
- **Status Code**: HTTP response code (200=OK, 201=Created, 400=Bad Request, 404=Not Found, 500=Server Error)

## Performance Notes

- Tests run sequentially to maintain dependencies
- Health check is performed first
- RFP creation must succeed before other tests can run
- Total execution time: ~5-10 seconds (depends on API response times)

## Contributing

To add new tests:

1. Create a new method in `RFPTestSuite` class
2. Follow naming convention: `test_<feature_name>`
3. Use `TestResult` dataclass for consistent output
4. Call `self.print_result(result)` to display output
5. Append to `self.results` for summary
6. Add test call in `run_all_tests` method

## License

Part of the RFP Management System project.
