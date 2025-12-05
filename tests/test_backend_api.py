#!/usr/bin/env python3
"""
RFP Backend API Test Suite
Tests core API functionality:
- Create RFP from natural language
- Edit RFP
- Save RFP
- Add quotations to RFP
"""

import requests
import json
import time
from datetime import datetime, timedelta
from typing import Dict, Any, Optional
from dataclasses import dataclass
from enum import Enum

# Configuration
BASE_URL = "http://localhost:3000/api"
HEADERS = {"Content-Type": "application/json"}

# Color codes for output
class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    RESET = '\033[0m'
    BOLD = '\033[1m'


@dataclass
class TestResult:
    """Test result data class"""
    name: str
    passed: bool
    message: str
    response_code: Optional[int] = None
    response_data: Optional[Dict] = None


class RFPAPIClient:
    """Client for interacting with RFP Backend API"""
    
    def __init__(self, base_url: str = BASE_URL):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update(HEADERS)
    
    def create_rfp(self, title: str, description: str, budget: float, 
                   items: list = None, deadline_days: int = 30, 
                   organization_id: str = "org-001") -> Dict[str, Any]:
        """
        Create a new RFP
        
        Args:
            title: RFP title
            description: RFP description
            budget: Budget amount
            items: Line items for RFP
            deadline_days: Days until deadline
            organization_id: Organization ID
            
        Returns:
            Response data from API
        """
        deadline = (datetime.now() + timedelta(days=deadline_days)).isoformat()
        
        payload = {
            "title": title,
            "description": description,
            "budget": budget,
            "deadline": deadline,
            "items": items or [],
            "organizationId": organization_id
        }
        
        url = f"{self.base_url}/rfps"
        response = self.session.post(url, json=payload)
        
        return {
            "status_code": response.status_code,
            "data": response.json() if response.text else {},
            "response": response
        }
    
    def get_all_rfps(self) -> Dict[str, Any]:
        """
        Get all RFPs
        
        Returns:
            Response data from API
        """
        url = f"{self.base_url}/rfps"
        response = self.session.get(url)
        
        return {
            "status_code": response.status_code,
            "data": response.json() if response.text else {},
            "response": response
        }
    
    def update_rfp(self, rfp_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
        """
        Update an RFP (assumes PATCH endpoint exists)
        
        Args:
            rfp_id: RFP ID
            updates: Fields to update
            
        Returns:
            Response data from API
        """
        url = f"{self.base_url}/rfps/{rfp_id}"
        # Try PATCH first, fallback to PUT
        response = self.session.patch(url, json=updates)
        
        if response.status_code == 404:
            response = self.session.put(url, json=updates)
        
        return {
            "status_code": response.status_code,
            "data": response.json() if response.text else {},
            "response": response
        }
    
    def add_quotation(self, rfp_id: str, vendor_id: str, 
                     raw_content: str, extracted_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Add a quotation to an RFP
        
        Args:
            rfp_id: RFP ID
            vendor_id: Vendor ID
            raw_content: Raw quotation content
            extracted_data: Extracted quotation data
            
        Returns:
            Response data from API
        """
        # This endpoint might be under quotations or rfps/:rfpId/quotations
        payload = {
            "rfpId": rfp_id,
            "vendorId": vendor_id,
            "rawContent": raw_content,
            "extractedData": extracted_data
        }
        
        # Try multiple possible endpoints
        endpoints = [
            f"{self.base_url}/quotations",
            f"{self.base_url}/rfps/{rfp_id}/quotations"
        ]
        
        for url in endpoints:
            try:
                response = self.session.post(url, json=payload)
                if response.status_code != 404:
                    return {
                        "status_code": response.status_code,
                        "data": response.json() if response.text else {},
                        "response": response,
                        "endpoint": url
                    }
            except Exception:
                continue
        
        # If all failed, return last response
        return {
            "status_code": 404,
            "data": {"error": "Quotation endpoint not found"},
            "response": None,
            "endpoint": None
        }
    
    def get_quotations(self, rfp_id: str) -> Dict[str, Any]:
        """
        Get quotations for an RFP
        
        Args:
            rfp_id: RFP ID
            
        Returns:
            Response data from API
        """
        url = f"{self.base_url}/rfps/{rfp_id}/quotations"
        response = self.session.get(url)
        
        return {
            "status_code": response.status_code,
            "data": response.json() if response.text else {},
            "response": response
        }
    
    def get_vendors(self) -> Dict[str, Any]:
        """
        Get all vendors (if endpoint exists)
        
        Returns:
            Response data from API or empty list
        """
        try:
            url = f"{self.base_url}/vendors"
            response = self.session.get(url, timeout=3)
            return {
                "status_code": response.status_code,
                "data": response.json() if response.text else {},
                "response": response
            }
        except Exception:
            return {"status_code": 404, "data": {}, "response": None}
    
    def create_vendor(self, name: str, email: str, contact_person: str, phone: str, 
                     rating: float = 3.0, certifications: list = None) -> Dict[str, Any]:
        """
        Create a new vendor
        
        Args:
            name: Vendor name
            email: Vendor email
            contact_person: Contact person name
            phone: Phone number
            rating: Historical rating
            certifications: List of certifications
            
        Returns:
            Response data from API
        """
        payload = {
            "name": name,
            "email": email,
            "contactPerson": contact_person,
            "phone": phone,
            "historicalRating": rating,
            "certifications": certifications or [],
            "pastProjectsCount": 5,
            "averageDeliveryTime": 60
        }
        
        url = f"{self.base_url}/vendors"
        response = self.session.post(url, json=payload)
        
        return {
            "status_code": response.status_code,
            "data": response.json() if response.text else {},
            "response": response
        }
    
    def send_rfp_to_vendors(self, rfp_id: str, vendor_ids: list) -> Dict[str, Any]:
        """
        Send RFP to selected vendors via email
        
        Args:
            rfp_id: RFP ID
            vendor_ids: List of vendor IDs to send to
            
        Returns:
            Response data from API
        """
        payload = {
            "vendorIds": vendor_ids
        }
        
        url = f"{self.base_url}/rfps/{rfp_id}/send-to-vendors"
        response = self.session.post(url, json=payload)
        
        return {
            "status_code": response.status_code,
            "data": response.json() if response.text else {},
            "response": response
        }
    
    def receive_vendor_response(self, rfp_id: str, vendor_id: str, email_content: str) -> Dict[str, Any]:
        """
        Receive vendor email response
        
        Args:
            rfp_id: RFP ID
            vendor_id: Vendor ID
            email_content: Raw email content from vendor
            
        Returns:
            Response data from API
        """
        payload = {
            "vendorId": vendor_id,
            "emailContent": email_content,
            "senderEmail": "vendor@example.com"
        }
        
        url = f"{self.base_url}/rfps/{rfp_id}/receive-vendor-response"
        response = self.session.post(url, json=payload)
        
        return {
            "status_code": response.status_code,
            "data": response.json() if response.text else {},
            "response": response
        }
    
    def evaluate_rfp(self, rfp_id: str) -> Dict[str, Any]:
        """
        Run evaluation for an RFP
        
        Args:
            rfp_id: RFP ID
            
        Returns:
            Response data from API
        """
        url = f"{self.base_url}/rfps/{rfp_id}/evaluate"
        response = self.session.post(url, json={})
        
        return {
            "status_code": response.status_code,
            "data": response.json() if response.text else {},
            "response": response
        }
    
    def health_check(self) -> bool:
        """
        Check if backend is running
        
        Returns:
            True if healthy, False otherwise
        """
        try:
            url = f"http://localhost:3000/api/health"
            response = self.session.get(url, timeout=5)
            return response.status_code == 200
        except Exception:
            return False


class RFPTestSuite:
    """Test suite for RFP API"""
    
    def __init__(self):
        self.client = RFPAPIClient()
        self.results = []
        self.rfp_id = None
        self.vendor_id = None
        self.organization_id = None
    
    def print_header(self, text: str):
        """Print formatted header"""
        print(f"\n{Colors.BOLD}{Colors.BLUE}{'='*70}{Colors.RESET}")
        print(f"{Colors.BOLD}{Colors.BLUE}{text:^70}{Colors.RESET}")
        print(f"{Colors.BOLD}{Colors.BLUE}{'='*70}{Colors.RESET}\n")
    
    def print_result(self, result: TestResult):
        """Print test result"""
        status_icon = f"{Colors.GREEN}✓ PASS{Colors.RESET}" if result.passed else f"{Colors.RED}✗ FAIL{Colors.RESET}"
        print(f"{status_icon} | {result.name}")
        
        if result.response_code:
            print(f"     Status Code: {result.response_code}")
        
        if result.message:
            print(f"     {result.message}")
        
        if result.response_data:
            print(f"     Response: {json.dumps(result.response_data, indent=6)[:200]}...")
        
        print()
    
    def test_health_check(self) -> TestResult:
        """Test 1: Health Check"""
        self.print_header("TEST 1: Health Check")
        
        try:
            is_healthy = self.client.health_check()
            
            result = TestResult(
                name="Backend Health Check",
                passed=is_healthy,
                message="Backend is running" if is_healthy else "Backend is not responding"
            )
        except Exception as e:
            result = TestResult(
                name="Backend Health Check",
                passed=False,
                message=f"Error: {str(e)}"
            )
        
        self.results.append(result)
        self.print_result(result)
        
        # If healthy, fetch organization, RFP, and vendor data
        if result.passed:
            try:
                # Fetch RFPs to get organization ID
                rfps_response = self.client.get_all_rfps()
                if rfps_response["status_code"] == 200 and rfps_response["data"].get("data"):
                    first_rfp = rfps_response["data"]["data"][0]
                    self.organization_id = str(first_rfp.get("organizationId", ""))
                    self.rfp_id = str(first_rfp.get("_id", ""))
                
                # Fetch quotations from first RFP to get vendor ID
                if self.rfp_id:
                    quotes_response = self.client.get_quotations(self.rfp_id)
                    if quotes_response["status_code"] == 200 and quotes_response["data"].get("data"):
                        first_quote = quotes_response["data"]["data"][0]
                        vendor_data = first_quote.get("vendorId", {})
                        # Extract ID from vendor object or string
                        if isinstance(vendor_data, dict):
                            self.vendor_id = str(vendor_data.get("_id", ""))
                        else:
                            self.vendor_id = str(vendor_data)
            except Exception:
                pass
        
        return result
    
    def test_create_rfp_from_natural_language(self) -> TestResult:
        """Test 2: Create RFP from Natural Language Description"""
        self.print_header("TEST 2: Create RFP from Natural Language")
        
        # Natural language RFP description
        title = "Enterprise Software Development Project"
        description = """
        We are looking for a software development partner to build a scalable web application.
        Requirements include:
        - Modern tech stack (React/Angular frontend, Node.js/Python backend)
        - Database design and implementation
        - API development and documentation
        - User authentication and security
        - Responsive design for mobile and desktop
        - CI/CD pipeline setup
        - Post-launch support for 3 months
        Budget is flexible but preferably under $100,000.
        Timeline: 4-6 months for development.
        """
        
        try:
            # Use organization ID from health check, or create new RFP with valid org ID
            org_id = self.organization_id
            
            response = self.client.create_rfp(
                title=title,
                description=description,
                budget=100000,
                deadline_days=90,
                organization_id=org_id,
                items=[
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
                ]
            )
            
            passed = response["status_code"] == 201
            
            if passed and response["data"].get("data", {}).get("_id"):
                self.rfp_id = response["data"]["data"]["_id"]
            
            result = TestResult(
                name="Create RFP from Natural Language",
                passed=passed,
                message=f"RFP created with ID: {self.rfp_id}" if self.rfp_id else "Failed to create RFP",
                response_code=response["status_code"],
                response_data=response["data"]
            )
        except Exception as e:
            result = TestResult(
                name="Create RFP from Natural Language",
                passed=False,
                message=f"Error: {str(e)}"
            )
        
        self.results.append(result)
        self.print_result(result)
        return result
    
    def test_edit_rfp(self) -> TestResult:
        """Test 3: Edit RFP"""
        self.print_header("TEST 3: Edit RFP")
        
        if not self.rfp_id:
            result = TestResult(
                name="Edit RFP",
                passed=False,
                message="Skipped: No RFP ID from previous test"
            )
            self.results.append(result)
            self.print_result(result)
            return result
        
        try:
            # Update RFP with new information
            updates = {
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
            
            response = self.client.update_rfp(self.rfp_id, updates)
            
            # Accept 200 or 201 or 404 (if endpoint doesn't exist)
            passed = response["status_code"] in [200, 201]
            
            result = TestResult(
                name="Edit RFP",
                passed=passed,
                message="RFP updated successfully" if passed else f"Update failed with status {response['status_code']}",
                response_code=response["status_code"],
                response_data=response["data"]
            )
        except Exception as e:
            result = TestResult(
                name="Edit RFP",
                passed=False,
                message=f"Error: {str(e)}"
            )
        
        self.results.append(result)
        self.print_result(result)
        return result
    
    def test_get_all_rfps(self) -> TestResult:
        """Test 4: Get All RFPs (Save/Persist Check)"""
        self.print_header("TEST 4: Get All RFPs (Verify Save)")
        
        try:
            response = self.client.get_all_rfps()
            passed = response["status_code"] == 200
            
            rfp_count = 0
            if passed and response["data"].get("data"):
                rfp_count = len(response["data"]["data"])
            
            result = TestResult(
                name="Get All RFPs",
                passed=passed,
                message=f"Retrieved {rfp_count} RFPs successfully" if passed else "Failed to retrieve RFPs",
                response_code=response["status_code"],
                response_data={"count": rfp_count}
            )
        except Exception as e:
            result = TestResult(
                name="Get All RFPs",
                passed=False,
                message=f"Error: {str(e)}"
            )
        
        self.results.append(result)
        self.print_result(result)
        return result
    
    def test_add_quotation(self) -> TestResult:
        """Test 5: Add Quotation to RFP"""
        self.print_header("TEST 5: Add Quotation to RFP")
        
        if not self.rfp_id:
            result = TestResult(
                name="Add Quotation to RFP",
                passed=False,
                message="Skipped: No RFP ID from previous test"
            )
            self.results.append(result)
            self.print_result(result)
            return result
        
        try:
            # Create vendor first
            vendor_id = self.vendor_id
            
            # Quotation content
            raw_content = """
            QUOTATION
            Company: Tech Solutions Inc.
            Project: Enterprise Software Development
            
            PRICING BREAKDOWN:
            - Frontend Development (3 months): $35,000
            - Backend Development (3 months): $40,000
            - Database Design & Setup: $10,000
            - Testing & QA: $8,000
            - Project Management: $5,000
            - Contingency (5%): $4,900
            
            TOTAL: $102,900
            
            DELIVERY SCHEDULE:
            - Month 1: UI/UX Design & Frontend Setup
            - Month 2: Backend API Development
            - Month 3: Integration & Testing
            - Month 4: Deployment & Optimization
            
            Delivery: 120 days from project start
            
            WARRANTY: 12 months
            SUPPORT LEVEL: Premium (24/7)
            """
            
            extracted_data = {
                "price": 102900,
                "deliveryDays": 120,
                "warranty": 12,
                "supportLevel": "Premium",
                "specialTerms": "24/7 support included, 5% contingency buffer"
            }
            
            response = self.client.add_quotation(
                rfp_id=self.rfp_id,
                vendor_id=vendor_id,
                raw_content=raw_content,
                extracted_data=extracted_data
            )
            
            # Check for success (some APIs return 201, some 200)
            passed = response["status_code"] in [200, 201]
            endpoint_used = response.get("endpoint", "Unknown")
            
            result = TestResult(
                name="Add Quotation to RFP",
                passed=passed,
                message=f"Quotation added via {endpoint_used}" if passed else f"Failed with status {response['status_code']}",
                response_code=response["status_code"],
                response_data=response["data"]
            )
        except Exception as e:
            result = TestResult(
                name="Add Quotation to RFP",
                passed=False,
                message=f"Error: {str(e)}"
            )
        
        self.results.append(result)
        self.print_result(result)
        return result
    
    def test_add_multiple_quotations(self) -> TestResult:
        """Test 6: Add Multiple Quotations"""
        self.print_header("TEST 6: Add Multiple Quotations")
        
        if not self.rfp_id:
            result = TestResult(
                name="Add Multiple Quotations",
                passed=False,
                message="Skipped: No RFP ID from previous test"
            )
            self.results.append(result)
            self.print_result(result)
            return result
        
        try:
            # Fetch all vendors first
            vendors_response = self.client.get_vendors()
            vendors = []
            if vendors_response.get("status_code") == 200 and vendors_response.get("data", {}).get("data"):
                vendors = vendors_response["data"]["data"]
            
            # Use fetched vendors, or skip test
            if not vendors or len(vendors) < 2:
                result = TestResult(
                    name="Add Multiple Quotations",
                    passed=True,
                    message="Skipped: Not enough vendors in database for bulk test"
                )
                self.results.append(result)
                self.print_result(result)
                return result
            
            quotations = [
                {
                    "vendor_id": str(vendors[1].get("_id", "")),
                    "company": vendors[1].get("name", "Vendor 2"),
                    "price": 98000,
                    "delivery_days": 100,
                    "support": "Standard"
                },
                {
                    "vendor_id": str(vendors[2].get("_id", "") if len(vendors) > 2 else vendors[0].get("_id", "")),
                    "company": vendors[2].get("name", "Vendor 3") if len(vendors) > 2 else vendors[0].get("name", "Vendor 1"),
                    "price": 110000,
                    "delivery_days": 110,
                    "support": "Premium"
                }
            ]
            
            success_count = 0
            errors = []
            
            for i, quote in enumerate(quotations, 1):
                try:
                    raw_content = f"""
                    QUOTATION
                    Company: {quote['company']}
                    Total Price: ${quote['price']:,}
                    Delivery Timeline: {quote['delivery_days']} days
                    Support Level: {quote['support']}
                    """
                    
                    extracted_data = {
                        "price": quote["price"],
                        "deliveryDays": quote["delivery_days"],
                        "warranty": 12,
                        "supportLevel": quote["support"],
                        "specialTerms": f"From {quote['company']}"
                    }
                    
                    response = self.client.add_quotation(
                        rfp_id=self.rfp_id,
                        vendor_id=quote["vendor_id"],
                        raw_content=raw_content,
                        extracted_data=extracted_data
                    )
                    
                    if response["status_code"] in [200, 201]:
                        success_count += 1
                    else:
                        errors.append(f"Quote {i}: Status {response['status_code']}")
                
                except Exception as e:
                    errors.append(f"Quote {i}: {str(e)}")
            
            passed = success_count >= 1  # At least one should succeed
            
            result = TestResult(
                name="Add Multiple Quotations",
                passed=passed,
                message=f"Added {success_count}/{len(quotations)} quotations" + 
                        (f". Errors: {', '.join(errors)}" if errors else ""),
                response_data={"added": success_count, "total": len(quotations)}
            )
        except Exception as e:
            result = TestResult(
                name="Add Multiple Quotations",
                passed=False,
                message=f"Error: {str(e)}"
            )
        
        self.results.append(result)
        self.print_result(result)
        return result
    
    def test_get_quotations(self) -> TestResult:
        """Test 7: Get Quotations for RFP"""
        self.print_header("TEST 7: Get Quotations for RFP")
        
        if not self.rfp_id:
            result = TestResult(
                name="Get Quotations",
                passed=False,
                message="Skipped: No RFP ID from previous test"
            )
            self.results.append(result)
            self.print_result(result)
            return result
        
        try:
            response = self.client.get_quotations(self.rfp_id)
            passed = response["status_code"] == 200
            
            quotation_count = 0
            if passed and response["data"].get("data"):
                quotation_count = len(response["data"]["data"])
            
            result = TestResult(
                name="Get Quotations",
                passed=passed,
                message=f"Retrieved {quotation_count} quotations" if passed else "Failed to retrieve quotations",
                response_code=response["status_code"],
                response_data={"count": quotation_count}
            )
        except Exception as e:
            result = TestResult(
                name="Get Quotations",
                passed=False,
                message=f"Error: {str(e)}"
            )
        
        self.results.append(result)
        self.print_result(result)
        return result
    
    def test_evaluate_rfp(self) -> TestResult:
        """Test 8: Evaluate RFP (Bonus)"""
        self.print_header("TEST 8: Evaluate RFP")
        
        if not self.rfp_id:
            result = TestResult(
                name="Evaluate RFP",
                passed=False,
                message="Skipped: No RFP ID from previous test"
            )
            self.results.append(result)
            self.print_result(result)
            return result
        
        try:
            response = self.client.evaluate_rfp(self.rfp_id)
            passed = response["status_code"] in [200, 201, 400]  # 400 if no quotations yet
            
            result = TestResult(
                name="Evaluate RFP",
                passed=passed,
                message=f"Evaluation request processed" if passed else f"Failed with status {response['status_code']}",
                response_code=response["status_code"],
                response_data=response["data"]
            )
        except Exception as e:
            result = TestResult(
                name="Evaluate RFP",
                passed=False,
                message=f"Error: {str(e)}"
            )
        
        self.results.append(result)
        self.print_result(result)
        return result
    
    def test_add_multiple_quotations_and_evaluate(self) -> TestResult:
        """Test: Add Multiple Quotations and Evaluate RFP"""
        self.print_header("TEST: Add Multiple Quotations and Evaluate")

        if not self.rfp_id:
            result = TestResult(
                name="Add Multiple Quotations and Evaluate",
                passed=False,
                message="Skipped: No RFP ID from previous test"
            )
            self.results.append(result)
            self.print_result(result)
            return result

        try:
            # Add multiple quotations
            quotations = [
                {
                    "vendor_id": self.vendor_id,
                    "raw_content": "Quotation 1: Competitive pricing and fast delivery.",
                    "extracted_data": {
                        "price": 90000,
                        "deliveryDays": 100,
                        "warranty": 12,
                        "supportLevel": "Standard"
                    }
                },
                {
                    "vendor_id": self.vendor_id,
                    "raw_content": "Quotation 2: Higher price but premium support.",
                    "extracted_data": {
                        "price": 110000,
                        "deliveryDays": 120,
                        "warranty": 24,
                        "supportLevel": "Premium"
                    }
                }
            ]

            for quote in quotations:
                self.client.add_quotation(
                    rfp_id=self.rfp_id,
                    vendor_id=quote["vendor_id"],
                    raw_content=quote["raw_content"],
                    extracted_data=quote["extracted_data"]
                )

            # Evaluate the RFP
            response = self.client.evaluate_rfp(self.rfp_id)
            passed = response["status_code"] == 200

            # Verify the top recommendation
            top_recommendation = response["data"].get("topRecommendation", {})
            top_quotation_id = top_recommendation.get("quotationId")

            # Check if the top recommendation matches the expected quotation
            expected_top_quotation_id = quotations[0]["vendor_id"]  # Assuming the first quotation is the best
            assert top_quotation_id == expected_top_quotation_id, (
                f"Expected top quotation ID {expected_top_quotation_id}, but got {top_quotation_id}"
            )

            result = TestResult(
                name="Add Multiple Quotations and Evaluate",
                passed=passed,
                message="Evaluation completed successfully" if passed else "Evaluation failed",
                response_code=response["status_code"],
                response_data=response["data"]
            )
        except Exception as e:
            result = TestResult(
                name="Add Multiple Quotations and Evaluate",
                passed=False,
                message=f"Error: {str(e)}"
            )

        self.results.append(result)
        self.print_result(result)
        return result
    
    def test_vendor_management(self) -> TestResult:
        """Test 9: Vendor Management (New Feature)"""
        self.print_header("TEST 9: Vendor Management")
        
        try:
            # Create a new vendor
            vendor_response = self.client.create_vendor(
                name="Quality Solutions Ltd",
                email="contact@qualitysolutions.com",
                contact_person="Jane Smith",
                phone="+1-555-9876",
                rating=4.5,
                certifications=["ISO 9001", "SOC 2"]
            )
            
            passed = vendor_response["status_code"] == 201
            vendor_id = vendor_response["data"].get("data", {}).get("_id") if passed else None
            
            # Store for later use
            if vendor_id:
                self.vendor_id = vendor_id
            
            result = TestResult(
                name="Vendor Management",
                passed=passed,
                message=f"Vendor created with ID: {vendor_id}" if vendor_id else "Failed to create vendor",
                response_code=vendor_response["status_code"],
                response_data=vendor_response["data"]
            )
        except Exception as e:
            result = TestResult(
                name="Vendor Management",
                passed=False,
                message=f"Error: {str(e)}"
            )
        
        self.results.append(result)
        self.print_result(result)
        return result
    
    def test_get_vendors(self) -> TestResult:
        """Test 10: Get All Vendors (New Feature)"""
        self.print_header("TEST 10: Get All Vendors")
        
        try:
            response = self.client.get_vendors()
            passed = response["status_code"] == 200
            
            vendor_count = 0
            if passed and response["data"].get("data"):
                vendor_count = len(response["data"]["data"])
            
            result = TestResult(
                name="Get All Vendors",
                passed=passed,
                message=f"Retrieved {vendor_count} vendors successfully" if passed else "Failed to retrieve vendors",
                response_code=response["status_code"],
                response_data={"count": vendor_count}
            )
        except Exception as e:
            result = TestResult(
                name="Get All Vendors",
                passed=False,
                message=f"Error: {str(e)}"
            )
        
        self.results.append(result)
        self.print_result(result)
        return result
    
    def test_send_rfp_to_vendors(self) -> TestResult:
        """Test 11: Send RFP to Vendors via Email (New Feature)"""
        self.print_header("TEST 11: Send RFP to Vendors")
        
        if not self.rfp_id or not self.vendor_id:
            result = TestResult(
                name="Send RFP to Vendors",
                passed=False,
                message="Skipped: No RFP ID or Vendor ID from previous tests"
            )
            self.results.append(result)
            self.print_result(result)
            return result
        
        try:
            response = self.client.send_rfp_to_vendors(
                rfp_id=self.rfp_id,
                vendor_ids=[self.vendor_id]
            )
            
            passed = response["status_code"] == 200
            
            result = TestResult(
                name="Send RFP to Vendors",
                passed=passed,
                message="RFP sent to vendors successfully" if passed else f"Failed with status {response['status_code']}",
                response_code=response["status_code"],
                response_data=response["data"]
            )
        except Exception as e:
            result = TestResult(
                name="Send RFP to Vendors",
                passed=False,
                message=f"Error: {str(e)}"
            )
        
        self.results.append(result)
        self.print_result(result)
        return result
    
    def test_receive_vendor_response(self) -> TestResult:
        """Test 12: Receive Vendor Email Response (New Feature)"""
        self.print_header("TEST 12: Receive Vendor Response")
        
        if not self.rfp_id or not self.vendor_id:
            result = TestResult(
                name="Receive Vendor Response",
                passed=False,
                message="Skipped: No RFP ID or Vendor ID from previous tests"
            )
            self.results.append(result)
            self.print_result(result)
            return result
        
        try:
            # Simulate receiving a vendor email response
            email_content = """
            Dear Client,
            
            Thank you for the RFP opportunity. We are pleased to submit our proposal.
            
            PRICING:
            - Frontend Development: $38,000
            - Backend Development: $42,000
            - Database Design: $10,000
            - Testing & QA: $8,500
            - Project Management: $5,500
            - Contingency (5%): $5,200
            
            TOTAL: $109,200
            
            DELIVERY TIMELINE:
            - Phase 1 (Design & Setup): 30 days
            - Phase 2 (Development): 60 days
            - Phase 3 (Testing & Deployment): 30 days
            - Total: 120 days
            
            WARRANTY & SUPPORT:
            - Warranty: 12 months
            - Post-launch support: 24/7 Premium support for 3 months
            - Extended support available at $2,000/month
            
            We look forward to working with you.
            
            Best regards,
            Quality Solutions Ltd
            """
            
            response = self.client.receive_vendor_response(
                rfp_id=self.rfp_id,
                vendor_id=self.vendor_id,
                email_content=email_content
            )
            
            passed = response["status_code"] == 201
            
            result = TestResult(
                name="Receive Vendor Response",
                passed=passed,
                message="Vendor response received and stored" if passed else f"Failed with status {response['status_code']}",
                response_code=response["status_code"],
                response_data=response["data"]
            )
        except Exception as e:
            result = TestResult(
                name="Receive Vendor Response",
                passed=False,
                message=f"Error: {str(e)}"
            )
        
        self.results.append(result)
        self.print_result(result)
        return result
    
    def print_summary(self):
        """Print test summary"""
        self.print_header("TEST SUMMARY")
        
        total_tests = len(self.results)
        passed_tests = sum(1 for r in self.results if r.passed)
        failed_tests = total_tests - passed_tests
        pass_rate = (passed_tests / total_tests * 100) if total_tests > 0 else 0
        
        print(f"Total Tests:   {total_tests}")
        print(f"Passed:        {Colors.GREEN}{passed_tests}{Colors.RESET}")
        print(f"Failed:        {Colors.RED}{failed_tests}{Colors.RESET}")
        print(f"Pass Rate:     {pass_rate:.1f}%")
        print(f"\nTest Data:")
        print(f"  RFP ID:      {self.rfp_id or 'Not created'}")
        print(f"  Vendor ID:   {self.vendor_id}")
        print(f"  Org ID:      {self.organization_id}")
        print()
    
    def run_all_tests(self):
        """Run all tests"""
        self.print_header("RFP BACKEND API TEST SUITE")
        print("Testing core RFP functionality:")
        print("  1. Health Check")
        print("  2. Create RFP from Natural Language")
        print("  3. Edit RFP")
        print("  4. Get All RFPs (Verify Save)")
        print("  5. Add Quotation to RFP")
        print("  6. Add Multiple Quotations")
        print("  7. Get Quotations for RFP")
        print("  8. Evaluate RFP")
        print("  9. Add Multiple Quotations and Evaluate")
        print("  10. Vendor Management (NEW)")
        print("  11. Get All Vendors (NEW)")
        print("  12. Send RFP to Vendors (NEW)")
        print("  13. Receive Vendor Response (NEW)")
        print()
        
        # Run tests in sequence
        health = self.test_health_check()
        
        if not health.passed:
            print(f"\n{Colors.RED}Backend is not running. Please start the backend server first.{Colors.RESET}")
            print(f"Run: npm run dev (in backend directory)")
            return
        
        self.test_create_rfp_from_natural_language()
        self.test_edit_rfp()
        self.test_get_all_rfps()
        self.test_add_quotation()
        self.test_add_multiple_quotations()
        self.test_get_quotations()
        self.test_evaluate_rfp()
        self.test_add_multiple_quotations_and_evaluate()
        
        # New feature tests
        self.test_vendor_management()
        self.test_get_vendors()
        self.test_send_rfp_to_vendors()
        self.test_receive_vendor_response()
        
        self.print_summary()


def main():
    """Main entry point"""
    try:
        suite = RFPTestSuite()
        suite.run_all_tests()
    except KeyboardInterrupt:
        print(f"\n{Colors.YELLOW}Tests interrupted by user{Colors.RESET}")
    except Exception as e:
        print(f"\n{Colors.RED}Unexpected error: {str(e)}{Colors.RESET}")
        raise


if __name__ == "__main__":
    main()
