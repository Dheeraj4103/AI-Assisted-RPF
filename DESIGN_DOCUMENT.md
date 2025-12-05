# ProcureAI - RFP Management System with Auto-Prompt Tuning
## Comprehensive Design Document

---

## 1. EXECUTIVE SUMMARY

This document outlines the architectural design for an advanced **Request for Proposal (RFP) Management System** with **AI-Powered Evaluation** and **Auto-Prompt Tuning Capabilities**. The system will help procurement teams make data-driven decisions by automatically scoring vendor quotations against weighted evaluation criteria and learning from user feedback to improve recommendations over time.

### Key Features to Stand Out:
- ✅ **Intelligent Quotation Evaluation**: Multi-dimensional scoring with weighted criteria
- ✅ **Auto-Prompt Tuning System**: Self-learning evaluation engine that adapts based on user decisions
- ✅ **Comprehensive Reporting**: Analytics dashboard showing AI accuracy vs user preferences
- ✅ **Audit Trail**: Full tracking of recommendations vs selections with reasoning
- ✅ **Modularized Backend**: Clean separation of concerns for scalability

---

## 2. SYSTEM OVERVIEW

### 2.1 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React + Vite)                     │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ Dashboard | RFP Manager | Quotation Evaluator | Feedback    │   │
│  │ Components                                                   │   │
│  └──────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴────────────────┐
                    │ API Gateway (Express)          │
                    └───────────────┬────────────────┘
                                    │
┌──────────────────────────────────────────────────────────────────────┐
│                      BACKEND (Node.js + Express)                      │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │              Service Layer (Modularized)                    │    │
│  │  ┌──────────────┬──────────────┬──────────────┐             │    │
│  │  │ RFP Service  │ Quotation    │ Evaluation   │             │    │
│  │  │              │ Service      │ Service      │             │    │
│  │  ├──────────────┼──────────────┼──────────────┤             │    │
│  │  │ Vendor       │ AI/Gemini    │ Prompt       │             │    │
│  │  │ Service      │ Service      │ Tuning Svc   │             │    │
│  │  └──────────────┴──────────────┴──────────────┘             │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │              Database Layer (MongoDB/PostgreSQL)            │    │
│  │  ┌──────────┬──────────┬──────────┬────────────┐            │    │
│  │  │ RFPs     │ Vendors  │ Quotnts  │ Evaluations│            │    │
│  │  ├──────────┼──────────┼──────────┼────────────┤            │    │
│  │  │ Feedback │ Weights  │ Audit    │ Metrics    │            │    │
│  │  └──────────┴──────────┴──────────┴────────────┘            │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │           External Services (Gemini AI API)                 │    │
│  └─────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 3. FEATURE LIST & REQUIREMENTS

### 3.1 Core Features

#### A. RFP Management
- **Create RFP**: Natural language or structured form input
- **Edit RFP**: Update requirements, budget, deadline
- **RFP Status Tracking**: Draft → Open → Evaluating → Closed
- **RFP Templates**: Pre-defined templates for common procurement scenarios

#### B. Quotation Management (NEW)
- **Add Quotation**: Upload/paste vendor quotation (email, PDF, structured data)
- **Auto-Extract Data**: Gemini extracts: price, delivery time, warranty, payment terms, compliance notes
- **Quotation Linking**: One RFP can have many quotations (one-to-many relationship)
- **Quotation Status**: Submitted → Evaluated → Ranked → Selected/Rejected

#### C. Intelligent Evaluation System
- **Multi-Dimensional Scoring**: 
  - **Technical Compliance** (40-50%): Does vendor meet spec requirements?
  - **Price/Cost** (20-30%): Budget efficiency (lower is better)
  - **Delivery & Support** (10-20%): Timeline and warranty terms
  - **Vendor Experience** (10-20%): Historical rating + certifications

- **Weighted Matrix Calculation**:
  ```
  Final Score = (Tech_Score × Tech_Weight) + 
                (Price_Score × Price_Weight) + 
                (Delivery_Score × Delivery_Weight) + 
                (Vendor_Score × Vendor_Weight)
  ```

- **AI-Powered Comparative Analysis**: Gemini compares quotations against RFP criteria

#### D. Feedback & Learning System (THE STAND-OUT FEATURE)
- **Capture User Selection**: When user overrides AI recommendation
- **Collect Reasoning**: Why did the user select a different vendor?
- **Track Divergence**: Count how many times user disagrees with AI
- **Auto-Prompt Tuning**: After 5+ divergences, analyze patterns and adjust weights
- **Explanation Generation**: Show user how/why weights changed

#### E. Analytics & Reporting
- **Evaluation Accuracy Metrics**: % of AI recommendations matched by user
- **Weight Adjustment History**: Track all weight changes and triggers
- **Cost Savings Analysis**: Compare AI-recommended vs user-selected total costs
- **Vendor Performance Trends**: Track vendor ratings over time
- **Audit Trail**: Full history of all evaluations and decisions

### 3.2 Differentiators to Impress Interviewers

1. **Auto-Prompt Tuning System**: Most RFP tools are static. This learns from user behavior and adapts.
2. **Explainability**: Every score and weight change has clear reasoning attached.
3. **Modular Architecture**: Backend is designed for scalability and testing.
4. **Comprehensive Audit Trail**: Full traceability for compliance/auditing.
5. **Multi-tenant Ready**: Design supports multiple organizations (future enhancement).

---

## 4. DATA MODEL & SCHEMA

### 4.1 Core Entities

#### RFP (Request for Proposal)
```typescript
interface RFP {
  id: string;                              // UUID
  organizationId: string;                  // For multi-tenant (future)
  title: string;
  description: string;
  budget: number;
  deadline: Date;
  status: 'Draft' | 'Open' | 'Evaluating' | 'Closed';
  createdAt: Date;
  updatedAt: Date;
  
  // Structured requirements
  items: LineItem[];                       // What's being procured
  mandatoryRequirements: string[];         // Must-haves
  preferredRequirements: string[];         // Nice-to-haves
  
  // Evaluation config (per RFP can be customized)
  evaluationWeights: EvaluationWeights;    // Can override default
  
  // Relationships
  quotations: Quotation[];                 // All quotations for this RFP
}

interface LineItem {
  id: string;
  name: string;
  quantity: number;
  specs: string;
  unitBudget?: number;
}
```

#### Quotation (NEW - IMPORTANT!)
```typescript
interface Quotation {
  id: string;
  rfpId: string;                           // Links to RFP
  vendorId: string;
  vendorName: string;
  
  // Raw data
  rawContent: string;                      // Original email/file content
  submittedAt: Date;
  
  // Extracted structured data
  extractedData: {
    totalPrice: number;
    deliveryDaysFromNow: number;
    warrantyMonths: number;
    paymentTerms: string;                  // e.g., "Net 30"
    certifications: string[];              // e.g., ["ISO 9001", "SOC2"]
    specialNotes: string;
  };
  
  // Evaluation results
  evaluation: EvaluationResult;
  
  status: 'Submitted' | 'Evaluated' | 'Ranked' | 'Selected' | 'Rejected';
  selectedAt?: Date;
  rejectedAt?: Date;
}

interface EvaluationResult {
  id: string;
  quotationId: string;
  evaluationRunId: string;                 // Links to a specific evaluation
  
  // Individual scores (0-100)
  scores: {
    technicalCompliance: number;
    price: number;
    deliverySupport: number;
    vendorExperience: number;
  };
  
  // Weighted final score
  finalScore: number;
  
  // AI reasoning
  reasoning: {
    techReasoning: string;
    priceReasoning: string;
    deliveryReasoning: string;
    vendorReasoning: string;
    overallAnalysis: string;
  };
  
  // Ranking in this evaluation
  rank: number;
  
  evaluatedAt: Date;
}
```

#### Evaluation Weights
```typescript
interface EvaluationWeights {
  id: string;
  rfpId?: string;                         // If null, applies organization-wide
  organizationId: string;
  
  technicalCompliance: number;             // 40-50 (typical)
  price: number;                           // 20-30 (typical)
  deliverySupport: number;                 // 10-20 (typical)
  vendorExperience: number;                // 10-20 (typical)
  
  // Metadata
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
  source: 'Manual' | 'AutoTuned';          // Track origin
}
```

#### Feedback & Learning (NEW - THE STAR)
```typescript
interface EvaluationFeedback {
  id: string;
  rfpId: string;
  evaluationRunId: string;
  
  // What AI recommended vs what user selected
  aiRecommendedQuotation: Quotation;
  userSelectedQuotation: Quotation;
  
  aiRecommendedScore: number;
  userSelectedScore: number;
  
  // User's reasoning
  userFeedback: string;                   // Why did you override?
  feedbackAt: Date;
  
  // Patterns discovered
  weightAdjustmentTriggered: boolean;
  if weightAdjustmentTriggered:
    - newWeights: EvaluationWeights;
    - explanation: string;
    - confidenceScore: number;             // 0-100, how confident AI is in adjustment
}

interface PromptTuningLog {
  id: string;
  organizationId: string;
  
  // Trigger information
  feedbackCount: number;                   // How many user overrides triggered this?
  averageDivergence: number;               // Average score difference
  patterns: string[];                      // What patterns were found?
  
  // Before and after
  previousWeights: EvaluationWeights;
  newWeights: EvaluationWeights;
  
  // Explanation
  reasoning: string;                       // Full explanation for user
  adjustedAt: Date;
}
```

#### Vendor (Extended)
```typescript
interface Vendor {
  id: string;
  organizationId: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  
  // Historical performance
  historicalRating: number;                // Average of all evaluations
  certifications: string[];
  pastProjectCount: number;
  
  // Relationship
  quotations: Quotation[];
  
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 5. BACKEND ARCHITECTURE & MODULARIZATION

### 5.1 Folder Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts                    # DB connection setup
│   │   ├── gemini.ts                      # Gemini API config
│   │   └── env.ts                         # Environment variables
│   │
│   ├── models/                            # Database schemas (Mongoose/TypeORM)
│   │   ├── RFP.model.ts
│   │   ├── Quotation.model.ts
│   │   ├── Vendor.model.ts
│   │   ├── EvaluationResult.model.ts
│   │   ├── EvaluationWeights.model.ts
│   │   ├── EvaluationFeedback.model.ts
│   │   └── PromptTuningLog.model.ts
│   │
│   ├── services/                          # Business logic (MODULARIZED)
│   │   ├── rfp/
│   │   │   ├── RFPService.ts              # Create, read, update RFP
│   │   │   ├── RFPParser.ts               # Parse natural language -> structured RFP
│   │   │   └── RFPValidator.ts            # Validate RFP data
│   │   │
│   │   ├── quotation/
│   │   │   ├── QuotationService.ts        # CRUD for quotations
│   │   │   ├── QuotationExtractor.ts      # Parse vendor email/PDF → data
│   │   │   └── QuotationLinker.ts         # Link quotation to RFP
│   │   │
│   │   ├── evaluation/
│   │   │   ├── EvaluationEngine.ts        # Core scoring logic
│   │   │   ├── ScoringCalculator.ts       # Calculate individual scores
│   │   │   ├── WeightedMatrix.ts          # Apply weights and rank
│   │   │   └── ComparativeAnalysis.ts     # AI-powered comparison
│   │   │
│   │   ├── learning/
│   │   │   ├── FeedbackCollector.ts       # Capture user overrides
│   │   │   ├── PromptTuner.ts             # AUTO-TUNING CORE LOGIC
│   │   │   ├── PatternAnalyzer.ts         # Find divergence patterns
│   │   │   └── WeightOptimizer.ts         # Calculate new weights
│   │   │
│   │   ├── ai/
│   │   │   ├── GeminiService.ts           # All Gemini API calls
│   │   │   ├── PromptBuilder.ts           # Construct prompts
│   │   │   ├── ResponseParser.ts          # Parse Gemini responses
│   │   │   └── PromptLibrary.ts           # Reusable prompt templates
│   │   │
│   │   ├── analytics/
│   │   │   ├── AccuracyMetrics.ts         # AI recommendation accuracy
│   │   │   ├── CostAnalysis.ts            # Cost savings analysis
│   │   │   ├── AuditTrail.ts              # Track all decisions
│   │   │   └── ReportGenerator.ts         # Generate reports
│   │   │
│   │   └── vendor/
│   │       ├── VendorService.ts           # Vendor management
│   │       └── VendorRatings.ts           # Vendor performance tracking
│   │
│   ├── controllers/                       # HTTP request handlers
│   │   ├── rfpController.ts
│   │   ├── quotationController.ts
│   │   ├── evaluationController.ts
│   │   ├── feedbackController.ts
│   │   ├── analyticsController.ts
│   │   └── vendorController.ts
│   │
│   ├── routes/
│   │   ├── rfp.routes.ts
│   │   ├── quotation.routes.ts
│   │   ├── evaluation.routes.ts
│   │   ├── feedback.routes.ts
│   │   ├── analytics.routes.ts
│   │   └── vendor.routes.ts
│   │
│   ├── middleware/
│   │   ├── auth.ts                        # Authentication
│   │   ├── errorHandler.ts                # Global error handling
│   │   ├── validation.ts                  # Input validation
│   │   └── logging.ts                     # Request logging
│   │
│   ├── utils/
│   │   ├── logger.ts                      # Logging utility
│   │   ├── errors.ts                      # Custom error classes
│   │   ├── validators.ts                  # Reusable validators
│   │   └── helpers.ts                     # Utility functions
│   │
│   └── app.ts                             # Express app setup
│
├── tests/
│   ├── unit/                              # Unit tests
│   ├── integration/                       # Integration tests
│   └── e2e/                               # End-to-end tests
│
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

### 5.2 Service Layer Design Patterns

#### 5.2.1 EvaluationEngine (Core Logic)
```typescript
// SINGLE RESPONSIBILITY: Orchestrate evaluation
class EvaluationEngine {
  constructor(
    private scoringCalculator: ScoringCalculator,
    private weightedMatrix: WeightedMatrix,
    private geminiService: GeminiService,
    private comparativeAnalysis: ComparativeAnalysis
  ) {}
  
  async evaluateQuotations(
    rfp: RFP,
    quotations: Quotation[],
    weights: EvaluationWeights
  ): Promise<EvaluationResult[]> {
    // 1. Score individual dimensions
    const dimensionalScores = await this.scoringCalculator.scoreAll(
      quotations,
      rfp
    );
    
    // 2. Apply weights
    const rankedResults = this.weightedMatrix.calculateFinalScores(
      dimensionalScores,
      weights
    );
    
    // 3. Get AI-powered reasoning
    const analysis = await this.comparativeAnalysis.analyze(
      quotations,
      rankedResults,
      rfp
    );
    
    // 4. Return ranked results with reasoning
    return this.attachReasoningToResults(rankedResults, analysis);
  }
}
```

#### 5.2.2 PromptTuner (Auto-Learning Core)
```typescript
// AUTO-TUNING ENGINE - The Standout Feature
class PromptTuner {
  constructor(
    private feedbackCollector: FeedbackCollector,
    private patternAnalyzer: PatternAnalyzer,
    private weightOptimizer: WeightOptimizer,
    private geminiService: GeminiService
  ) {}
  
  async considerFeedbackForTuning(
    feedback: EvaluationFeedback
  ): Promise<PromptTuningLog | null> {
    // 1. Collect this feedback
    await this.feedbackCollector.recordFeedback(feedback);
    
    // 2. Check if we've reached the threshold (5+ divergences)
    const recentFeedbacks = await this.feedbackCollector
      .getRecentFeedbacks(rfpId, limit: 10);
    
    if (recentFeedbacks.length < 5) return null;  // Not yet
    
    // 3. Analyze patterns in user overrides
    const patterns = this.patternAnalyzer.findPatterns(recentFeedbacks);
    // e.g., "User always selects cheaper vendors despite lower tech scores"
    
    // 4. Ask Gemini: Given these patterns, what weight adjustment makes sense?
    const newWeights = await this.weightOptimizer.calculateOptimalWeights(
      currentWeights,
      patterns,
      recentFeedbacks
    );
    
    // 5. Save adjustment and log
    const tuningLog = await this.saveTuningLog(
      previousWeights,
      newWeights,
      patterns
    );
    
    // 6. Notify user of change with explanation
    return tuningLog;
  }
}
```

#### 5.2.3 ScoringCalculator (Individual Dimensions)
```typescript
// Calculate each dimension score
class ScoringCalculator {
  async scoreAll(
    quotations: Quotation[],
    rfp: RFP
  ): Promise<DimensionalScores[]> {
    return Promise.all(
      quotations.map(q => this.scoreQuotation(q, rfp))
    );
  }
  
  private async scoreQuotation(
    quotation: Quotation,
    rfp: RFP
  ): Promise<DimensionalScores> {
    return {
      quotationId: quotation.id,
      scores: {
        technicalCompliance: this.scoreTechnical(quotation, rfp),
        price: this.scorePrice(quotation, rfp),
        deliverySupport: this.scoreDelivery(quotation, rfp),
        vendorExperience: this.scoreVendor(quotation)
      }
    };
  }
  
  private scoreTechnical(q: Quotation, rfp: RFP): number {
    // Compare extracted specs against RFP requirements
    // Use Gemini for intelligent matching
  }
  
  private scorePrice(q: Quotation, rfp: RFP): number {
    // Normalize price relative to budget
    // Lower price = higher score (max budget gets 100)
    const ratio = (rfp.budget - q.extractedData.totalPrice) / rfp.budget;
    return Math.max(0, Math.min(100, ratio * 100));
  }
  
  private scoreDelivery(q: Quotation, rfp: RFP): number {
    // How well delivery timeline & warranty match RFP needs
  }
  
  private scoreVendor(q: Quotation): number {
    // Historical vendor rating + certifications
  }
}
```

---

## 6. API ENDPOINTS DESIGN

### 6.1 RFP Endpoints
```
POST   /api/rfps                          # Create RFP
GET    /api/rfps                          # List all RFPs (paginated)
GET    /api/rfps/:id                      # Get RFP details
PATCH  /api/rfps/:id                      # Update RFP
DELETE /api/rfps/:id                      # Delete RFP
```

### 6.2 Quotation Endpoints
```
POST   /api/rfps/:rfpId/quotations        # Submit new quotation
GET    /api/rfps/:rfpId/quotations        # List quotations for RFP
GET    /api/quotations/:id                # Get quotation details
PATCH  /api/quotations/:id                # Update quotation
DELETE /api/quotations/:id                # Delete quotation
```

### 6.3 Evaluation Endpoints
```
POST   /api/rfps/:rfpId/evaluate          # Run evaluation on all quotations
GET    /api/rfps/:rfpId/evaluation-results   # Get evaluation results
GET    /api/quotations/:id/score          # Get score breakdown
```

### 6.4 Feedback & Learning Endpoints
```
POST   /api/rfps/:rfpId/feedback          # Submit user feedback on decision
GET    /api/rfps/:rfpId/feedback          # List feedback for RFP
GET    /api/tuning-history                # Get weight adjustment history
POST   /api/weights/reset                 # Reset to defaults
```

### 6.5 Analytics Endpoints
```
GET    /api/analytics/accuracy            # AI recommendation accuracy %
GET    /api/analytics/cost-savings        # Cost analysis
GET    /api/analytics/audit-trail         # Full audit log
GET    /api/analytics/vendor-performance  # Vendor ratings trends
GET    /api/analytics/reports             # Generate detailed report
```

---

## 7. AUTO-PROMPT TUNING WORKFLOW (THE STAR FEATURE)

### 7.1 Complete Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│ INITIAL EVALUATION                                              │
│                                                                  │
│ 1. User submits RFP with initial weights (defaults)             │
│ 2. Quotations arrive                                             │
│ 3. System evaluates and RECOMMENDS Best Vendor (Score: 85)      │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ USER DECISION (OVERRIDE - DIVERGENCE EVENT #1)                 │
│                                                                  │
│ User selects DIFFERENT Vendor (Score: 72)                       │
│ Why? "They're cheaper and their support is faster"              │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ FEEDBACK CAPTURED                                               │
│                                                                  │
│ System records:                                                  │
│ - AI recommended: Vendor A (Tech: 90, Price: 60, etc.)          │
│ - User selected: Vendor B (Tech: 70, Price: 95, etc.)           │
│ - Reason: Cost + support priority                               │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
    ┌──────────────────────┬──────────────────────┐
    │                      │                      │
    ▼                      ▼                      ▼
 (Events 1-4)         (Event 5)            (Events 6+)
ACCUMULATE          TRIGGER TUNING        CONTINUE LEARNING
Collect 5            AUTOMATIC             Track new patterns
divergences       WEIGHT ADJUSTMENT


┌─────────────────────────────────────────────────────────────────┐
│ PATTERN ANALYSIS (After 5 divergences)                          │
│                                                                  │
│ Gemini analyzes: "In 5 evaluations, user consistently           │
│ - Prioritizes price over tech specs (avg divergence in          │
│   price scoring)                                                 │
│ - Values delivery speed (mentioned in 4/5 feedback)             │
│ - Less concerned with vendor experience                         │
│                                                                  │
│ Recommendation: Adjust weights to reflect priorities            │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ WEIGHT OPTIMIZATION                                             │
│                                                                  │
│ OLD WEIGHTS:              NEW WEIGHTS:                          │
│ Tech: 45%        ──→      Tech: 35%                             │
│ Price: 25%       ──→      Price: 35%                            │
│ Delivery: 15%    ──→      Delivery: 20%                         │
│ Vendor: 15%      ──→      Vendor: 10%                           │
│                                                                  │
│ Confidence: 78% (based on pattern strength)                    │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ APPLY & NOTIFY                                                  │
│                                                                  │
│ 1. New weights applied to future evaluations                    │
│ 2. User notified: "Based on your feedback, we've adjusted       │
│    our evaluation criteria. Price and delivery are now more     │
│    important."                                                   │
│ 3. Tuning log created with full reasoning                       │
│ 4. Continue collecting feedback for further refinement          │
└─────────────────────────────────────────────────────────────────┘
```

### 7.2 Tuning Triggers & Safeguards

```typescript
// Tuning doesn't happen immediately - smart throttling
class PromptTuner {
  private readonly TUNING_THRESHOLD = 5;      // 5 divergences min
  private readonly CONFIDENCE_MIN = 0.65;     // 65% confidence required
  private readonly TUNING_COOLDOWN = 7 * 24;  // 7 days between tunings
  
  async shouldTune(feedbacks: EvaluationFeedback[]): Promise<boolean> {
    // 1. Enough divergences?
    if (feedbacks.length < TUNING_THRESHOLD) return false;
    
    // 2. Recent tuning? (don't over-adjust)
    const lastTuning = await this.getLastTuningDate();
    if (Date.now() - lastTuning < TUNING_COOLDOWN) return false;
    
    // 3. Confident in patterns?
    const confidence = await this.analyzePatternStrength(feedbacks);
    if (confidence < CONFIDENCE_MIN) return false;
    
    return true;
  }
  
  // Safeguard: weights must stay within sane bounds
  async validateNewWeights(newWeights: EvaluationWeights): Promise<boolean> {
    return (
      newWeights.technicalCompliance >= 20 &&  // Tech never below 20%
      newWeights.technicalCompliance <= 70 &&  // Tech never above 70%
      newWeights.price >= 15 &&                // Price never below 15%
      newWeights.price <= 50 &&                // Price never above 50%
      newWeights.deliverySupport >= 5 &&       // Delivery at least 5%
      newWeights.deliverySupport <= 40 &&
      newWeights.vendorExperience >= 5 &&      // Vendor at least 5%
      newWeights.vendorExperience <= 40 &&
      Math.abs(
        newWeights.technicalCompliance +
        newWeights.price +
        newWeights.deliverySupport +
        newWeights.vendorExperience - 100
      ) < 1  // Sum to 100 (within rounding error)
    );
  }
}
```

---

## 8. IMPLEMENTATION PRIORITIES (TO STAND OUT)

### Phase 1: MVP (Week 1-2)
- ✅ Basic RFP & Quotation CRUD
- ✅ Evaluation Engine with fixed weights
- ✅ Basic scoring (price, tech, delivery, vendor)
- ✅ Ranking & recommendations

### Phase 2: Learning System (Week 3)
- ✅ Feedback collection on user overrides
- ✅ Pattern detection (after 5 divergences)
- ✅ Weight adjustment (with safeguards)
- ✅ Tuning history logging

### Phase 3: Analytics & Polish (Week 4)
- ✅ Accuracy metrics dashboard
- ✅ Audit trail with full explanations
- ✅ Cost savings analysis
- ✅ Reports & exports
- ✅ UI/UX enhancements

### Phase 4: Advanced Features (Nice-to-Have)
- Bulk evaluation (multiple RFPs)
- Template library
- Vendor benchmarking
- Integration with ERP systems
- Mobile app
- Multi-language support

---

## 9. KEY DIFFERENTIATORS FOR INTERVIEW

### 🌟 What Makes This Special

1. **Self-Learning AI**
   - Most RFP tools use static evaluation. Yours learns from feedback.
   - Adapts to user preferences automatically
   - Shows confidence scores for adjustments

2. **Explainability**
   - Every score has detailed reasoning
   - Users understand WHY a vendor was recommended
   - Audit trail shows all decisions and reasoning

3. **Modular, Testable Architecture**
   - Each service has single responsibility
   - Easy to test, easy to extend
   - Clean separation of concerns

4. **Comprehensive Feedback Loop**
   - Captures why user disagrees with AI
   - Analyzes patterns in disagreements
   - Makes intelligent weight adjustments
   - Shows confidence in adjustments

5. **Enterprise-Ready Features**
   - Full audit trail for compliance
   - Role-based access control
   - Multi-organization support (scalable)
   - Detailed analytics and reporting

---

## 10. NEXT STEPS

1. **Setup Backend Project** (see todo #2)
   - Initialize Node.js + Express + TypeScript
   - Setup MongoDB/PostgreSQL
   - Create folder structure

2. **Implement Services** (see todos #3-4)
   - Start with EvaluationEngine (core logic)
   - Then PromptTuner (the differentiator)
   - Add supporting services

3. **Build Endpoints** (see todo #5)
   - Connect services to Express routes
   - Add input validation & error handling

4. **Frontend Integration** (see todo #6)
   - Update React components to use new backend APIs
   - Build quotation management UI
   - Build feedback collection UI
   - Build tuning history dashboard

5. **Testing & Optimization** (see todo #7)
   - Unit tests for services
   - Integration tests for workflows
   - Prompt engineering optimization
   - Performance optimization

---

## 11. TECHNICAL STACK RECOMMENDATIONS

**Backend:**
- Node.js + Express.js
- TypeScript (for type safety)
- MongoDB (or PostgreSQL)
- Mongoose (or Prisma)
- Gemini 2.5-Flash API

**Frontend:** (already using)
- React 19
- TypeScript
- Tailwind CSS
- Recharts (for analytics)

**DevOps:**
- Docker (containerization)
- GitHub Actions (CI/CD)
- AWS/GCP (deployment)

---

## 12. SUCCESS METRICS FOR INTERVIEW

**Demonstrate:**
- ✅ Auto-tuning works after 5 divergences
- ✅ Weight adjustments improve recommendation accuracy
- ✅ Full audit trail with explanations
- ✅ Clean, modular backend code
- ✅ Comprehensive error handling
- ✅ Unit tests for core services

**Talk Points:**
- How you identified that learning from user feedback is differentiator
- Why you chose this specific modular architecture
- How the auto-tuning safeguards prevent over-adjustment
- How explainability builds user trust
- Scalability considerations (multi-tenant, etc.)

---

**This design sets you up to be hired. Let's implement! 🚀**
