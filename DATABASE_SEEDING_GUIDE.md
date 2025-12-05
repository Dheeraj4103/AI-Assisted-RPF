# Database Seeding Guide

This document explains how to seed MongoDB with sample data for the RFP Management System.

---

## Quick Start

### Prerequisites
1. MongoDB must be running locally on `mongodb://localhost:27017` or set `MONGODB_URI` in `.env`
2. Backend dependencies installed (`npm install`)

### Run Seed Script

```bash
cd d:\RFP\backend
npm run seed
```

**Expected Output:**
```
✅ Connected to MongoDB
🧹 Cleared existing data
✅ Created 5 vendors
✅ Created 3 RFPs
✅ Created 4 quotations
✅ Created 3 evaluation weight sets
✅ Created 4 evaluation results
✅ Created 5 feedback entries
✅ Created 2 tuning log entries

✅ Database seeded successfully!

📊 Summary:
   - Vendors: 5
   - RFPs: 3
   - Quotations: 4
   - Evaluation Weights: 3
   - Evaluation Results: 4
   - Feedback Entries: 5
   - Tuning Log Entries: 2
```

---

## Sample Data Overview

### Vendors (5 Total)

1. **TechSolutions Inc** ⭐ Premium
   - Rating: 4.8/5 (Highest)
   - Certifications: ISO 9001, ISO 27001, SOC 2 Type II
   - Past Projects: 150
   - Avg Delivery: 7 days
   - Support: Premium

2. **BudgetBytes LLC** 💰 Budget
   - Rating: 3.5/5 (Lowest)
   - Certifications: ISO 9001
   - Past Projects: 45
   - Avg Delivery: 14 days
   - Support: Standard

3. **Enterprise Gear Co** 🏢 Enterprise
   - Rating: 4.5/5
   - Certifications: ISO 9001, ISO 27001
   - Past Projects: 120
   - Avg Delivery: 10 days
   - Support: Premium

4. **QuickShip Electronics** ⚡ Fast
   - Rating: 4.2/5
   - Certifications: ISO 9001
   - Past Projects: 200
   - Avg Delivery: 5 days (Fastest)
   - Support: Standard

5. **Premium Logistics Ltd** 👑 Premium
   - Rating: 4.6/5
   - Certifications: ISO 9001, ISO 27001, SOC 2 Type II
   - Past Projects: 95
   - Avg Delivery: 8 days
   - Support: Premium

---

### RFPs (3 Total)

#### RFP 1: Office Laptop Upgrade Q4 2025
- **Status:** Evaluating (has evaluation results)
- **Budget:** $75,000
- **Deadline:** Dec 15, 2025
- **Item:** MacBook Pro 16" M3 Max (50 units)
- **Requirements:** Net 30 payment, 3-year AppleCare+, on-site support, express delivery
- **Quotations:** 4 vendor responses
- **Learning:** Has 5 divergences → 2 tuning cycles applied ✅

#### RFP 2: Software Development Tools License
- **Status:** Open
- **Budget:** $50,000
- **Deadline:** Dec 20, 2025
- **Item:** Professional IDE License (100 seats)
- **Requirements:** 24/7 support, cloud backup, team collaboration, flexible scaling

#### RFP 3: Network Infrastructure Upgrade
- **Status:** Open
- **Budget:** $120,000
- **Deadline:** Dec 30, 2025
- **Items:** Network switches (5x), Enterprise routers (2x)
- **Requirements:** Installation included, 5-year warranty, training for IT team

---

### Quotations (4 Total - All for RFP 1)

| Vendor | Price | Delivery | Warranty | Support | Status |
|--------|-------|----------|----------|---------|--------|
| TechSolutions Inc | $72,500 | 7 days | 36 mo | Premium | Submitted |
| BudgetBytes LLC | $68,000 | 14 days | 24 mo | Standard | Submitted |
| Enterprise Gear Co | $74,000 | 10 days | 36 mo | Premium | Submitted |
| QuickShip Electronics | $71,000 | 5 days | 24 mo | Standard | Submitted |

---

### Evaluation Results (4 Total)

**AI Evaluation Scores (4-dimensional):**

| Rank | Vendor | Technical | Price | Delivery | Vendor | Final Score |
|------|--------|-----------|-------|----------|--------|-------------|
| 1 🥇 | TechSolutions Inc | 95 | 88 | 90 | 98 | **91.95** |
| 2 🥈 | Enterprise Gear Co | 92 | 85 | 85 | 95 | **89.85** |
| 3 🥉 | QuickShip Electronics | 88 | 90 | 98 | 80 | **88.50** |
| 4 | BudgetBytes LLC | 85 | 95 | 70 | 65 | **82.25** |

**Applied Weights:**
- Technical: 45%
- Price: 25%
- Delivery: 15%
- Vendor: 15%

**Reasoning Samples:**
- TechSolutions: "Excellent technical match, strong vendor reputation, reasonable pricing, and good delivery timeline."
- QuickShip: "Fastest delivery with good pricing but moderate technical capabilities."

---

### Evaluation Feedback (5 Total - Learning Data)

Shows how user diverged from AI recommendations:

| #  | AI Recommended | User Selected | Divergence | Feedback | Reason |
|----|----|----|----|----|----|
| 1  | TechSolutions | TechSolutions | 0 | Trusted vendor | User agreed with AI |
| 2  | TechSolutions | QuickShip | 3.45 | Need speed | Speed Priority |
| 3  | TechSolutions | BudgetBytes | 9.7 | Cost critical | Cost Sensitivity |
| 4  | TechSolutions | QuickShip | 3.45 | Speed to market | Speed Priority |
| 5  | TechSolutions | BudgetBytes | 9.7 | Budget constraints | Cost Sensitivity |

**Pattern Analysis:**
- Cost Sensitivity divergences: 3/5 (60%)
- Speed Priority divergences: 2/5 (40%)
- Total divergences: 5 (meets threshold for auto-tuning)

---

### Auto-Tuning History (2 Cycles)

#### Tuning Cycle 1 (Nov 30, 2025)
**Trigger:** 5 divergences with 75% average confidence

**Patterns Detected:**
- Cost Sensitivity: 78% confidence
  - User selected cheaper options in 3/5 evaluations
- Speed Priority: 72% confidence
  - User prioritized fast delivery when available

**Weight Adjustments:**
| Dimension | Before | After | Change |
|-----------|--------|-------|--------|
| Technical | 45% | 42% | -3% |
| Price | 25% | 30% | +5% ↑ |
| Delivery | 15% | 18% | +3% ↑ |
| Vendor | 15% | 10% | -5% |

**Reasoning:**
"System detected strong cost sensitivity (78% confidence) and moderate speed priority (72% confidence). Adjusted price weight from 25% to 30% and delivery weight from 15% to 18%."

#### Tuning Cycle 2 (Dec 1, 2025)
**Trigger:** 8 total divergences with 82% average confidence

**Patterns Detected:**
- Cost Sensitivity: 85% confidence (stronger signal)
  - 5 consecutive cost-focused decisions

**Weight Adjustments:**
| Dimension | Before | After | Change |
|-----------|--------|-------|--------|
| Technical | 42% | 40% | -2% |
| Price | 30% | 35% | +5% ↑ |
| Delivery | 18% | 17% | -1% |
| Vendor | 10% | 8% | -2% |

**Reasoning:**
"Continued cost sensitivity pattern now at 85% confidence after 8 total divergences. Further adjusted price weight from 30% to 35%."

---

## Database Collections

### RFPs Collection
```javascript
{
  _id: ObjectId,
  title: "Office Laptop Upgrade Q4 2025",
  description: "Need 50 high-performance laptops...",
  budget: 75000,
  status: "Evaluating",
  deadline: Date,
  requirements: [String],
  lineItems: [{ name, quantity, specs }],
  organizationId: "org-001",
  createdAt: Date
}
```

### Quotations Collection
```javascript
{
  _id: ObjectId,
  rfpId: ObjectId,
  vendorId: ObjectId,
  vendorName: "TechSolutions Inc",
  price: 72500,
  deliveryDays: 7,
  warrantyMonths: 36,
  supportLevel: "Premium",
  status: "Submitted",
  createdAt: Date
}
```

### Vendors Collection
```javascript
{
  _id: ObjectId,
  name: "TechSolutions Inc",
  email: "sales@techsolutions.com",
  rating: 4.8,
  certifications: ["ISO 9001", "ISO 27001"],
  pastProjectsCount: 150,
  averageDeliveryDays: 7,
  supportLevel: "Premium"
}
```

### EvaluationWeights Collection
```javascript
{
  _id: ObjectId,
  rfpId: ObjectId,
  organizationId: "org-001",
  technical: 45,
  price: 25,
  delivery: 15,
  vendor: 15,
  source: "Manual" or "AutoTuned",
  version: 1
}
```

### EvaluationResults Collection
```javascript
{
  _id: ObjectId,
  rfpId: ObjectId,
  quotationId: ObjectId,
  vendorName: "TechSolutions Inc",
  scores: {
    technical: 95,
    price: 88,
    delivery: 90,
    vendor: 98
  },
  finalScore: 91.95,
  rank: 1,
  reasoning: "Excellent technical match...",
  appliedWeights: { technical: 45, price: 25, ... },
  createdAt: Date
}
```

### EvaluationFeedback Collection
```javascript
{
  _id: ObjectId,
  rfpId: ObjectId,
  aiRecommendedQuotationId: ObjectId,
  userSelectedQuotationId: ObjectId,
  divergenceScore: 3.45,
  userFeedback: "Need faster delivery for urgent project",
  agreedWithAI: false,
  createdAt: Date
}
```

### PromptTuningLog Collection
```javascript
{
  _id: ObjectId,
  rfpId: ObjectId,
  timestamp: Date,
  previousWeights: { technical: 45, price: 25, ... },
  newWeights: { technical: 42, price: 30, ... },
  patterns: [
    {
      type: "Cost Sensitivity",
      confidence: 78,
      description: "User selected cheaper options in 3 out of 5 evaluations"
    }
  ],
  overallConfidence: 75,
  divergencesAnalyzed: 5,
  reasoning: "System detected strong cost sensitivity...",
  userNotified: true,
  createdAt: Date
}
```

---

## Using Sample Data with Frontend

The frontend components can display this sample data:

### Dashboard Tab
- Shows 3 RFPs in the list
- RFP 1 shows "Evaluating" status
- RFP 2 & 3 show "Open" status

### Evaluation Tab
- Can view RFP 1's quotations (4 vendors)
- Shows evaluation results with 4-dimensional scores
- TechSolutions Inc ranked #1 with 91.95 score

### Analytics Tab
- Shows tuning history with 2 cycles
- Displays pattern detection (Cost Sensitivity at 78-85%)
- Shows weight evolution (price increased from 25% to 35%)
- Metrics: 18% accuracy improvement (example)

---

## Resetting Data

To clear all data and start fresh:

```bash
# Option 1: Run seed again (clears then repopulates)
npm run seed

# Option 2: Manual MongoDB commands
# Connect to MongoDB shell and run:
db.rfps.deleteMany({})
db.quotations.deleteMany({})
db.vendors.deleteMany({})
db.evaluationweights.deleteMany({})
db.evaluationresults.deleteMany({})
db.evaluationfeedbacks.deleteMany({})
db.prompttuninglogs.deleteMany({})
```

---

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Ensure MongoDB is running
```bash
# Windows
mongod

# Or if installed as service
net start MongoDB
```

### Import Errors
```
Cannot find module '../models'
```
**Solution:** Make sure you run the seed script from the backend directory:
```bash
cd d:\RFP\backend
npm run seed
```

### TypeScript Errors
Run the build first:
```bash
npm run build
```

---

## Next Steps

1. ✅ **Seed Data** - Run `npm run seed`
2. ✅ **Start Backend** - Run `npm run dev`
3. ✅ **Start Frontend** - Run `npm run dev` (in frontend folder)
4. **Test Endpoints:**
   - GET `/api/health` → See if server is running
   - POST `/api/rfps/:rfpId/evaluate` → Run evaluation
   - GET `/api/rfps/:rfpId/evaluation-results` → See results

---

## Data Insights

### Why This Sample Data?

✅ **Complete Workflow:**
- Shows RFPs in different states (Open, Evaluating)
- Shows quotations with varying vendors
- Shows evaluation with 4-dimensional scoring
- Shows user feedback with divergences
- Shows auto-tuning with pattern detection

✅ **Realistic Scenarios:**
- Vendor quality differences (4.8 vs 3.5 rating)
- Price variations ($68k to $74k)
- Delivery time trade-offs (5 to 14 days)
- User preference patterns (cost vs speed)

✅ **Learning System Demo:**
- 5 divergences trigger tuning
- 2 clear patterns detected
- 2 tuning cycles showing weight evolution
- Confidence scores showing pattern strength

✅ **Interview Showcase:**
- Can demo evaluation workflow
- Can show learning in action
- Can discuss trade-offs and patterns
- Can explain auto-tuning decisions

---

**Created:** Database Seeding Guide  
**Version:** 1.0  
**Status:** Ready to Use ✅
