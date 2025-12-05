# Backend Implementation Guide
## Step-by-Step Setup & Architecture

---

## PART A: PROJECT SETUP

### A1. Initialize Node.js Project

```bash
# Create backend directory
mkdir backend
cd backend

# Initialize package.json
npm init -y

# Install core dependencies
npm install express typescript ts-node @types/express @types/node

# Install database
npm install mongoose dotenv

# Install Gemini AI
npm install @google/generative-ai

# Install utilities
npm install uuid cors helmet mongoose-paginate

# Dev dependencies
npm install --save-dev @types/mongoose @types/uuid ts-node-dev

# Create TypeScript config
npx tsc --init
```

### A2. Create Folder Structure

```bash
mkdir -p src/{config,models,services,controllers,routes,middleware,utils}
mkdir -p src/services/{rfp,quotation,evaluation,learning,ai,analytics,vendor}
mkdir -p tests/{unit,integration}
```

---

## PART B: CORE MODELS

### B1. Base Model Structure (`src/models/Base.model.ts`)

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IBaseDocument extends Document {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export const baseSchema = {
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
};
```

### B2. RFP Model (`src/models/RFP.model.ts`)

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ILineItem {
  id: string;
  name: string;
  quantity: number;
  specs: string;
  unitBudget?: number;
}

export interface IRFP extends Document {
  organizationId: string;
  title: string;
  description: string;
  budget: number;
  deadline: Date;
  status: 'Draft' | 'Open' | 'Evaluating' | 'Closed';
  items: ILineItem[];
  mandatoryRequirements: string[];
  preferredRequirements: string[];
  evaluationWeights: Types.ObjectId;  // Reference to EvaluationWeights
  quotations: Types.ObjectId[];       // References to Quotations
  createdAt: Date;
  updatedAt: Date;
}

const rfpSchema = new Schema<IRFP>(
  {
    organizationId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String },
    budget: { type: Number, required: true },
    deadline: { type: Date, required: true },
    status: {
      type: String,
      enum: ['Draft', 'Open', 'Evaluating', 'Closed'],
      default: 'Draft'
    },
    items: [
      {
        id: String,
        name: String,
        quantity: Number,
        specs: String,
        unitBudget: Number
      }
    ],
    mandatoryRequirements: [String],
    preferredRequirements: [String],
    evaluationWeights: {
      type: Schema.Types.ObjectId,
      ref: 'EvaluationWeights'
    },
    quotations: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Quotation'
      }
    ]
  },
  { timestamps: true }
);

export const RFP = mongoose.model<IRFP>('RFP', rfpSchema);
```

### B3. Quotation Model (`src/models/Quotation.model.ts`)

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IExtractedData {
  totalPrice: number;
  deliveryDaysFromNow: number;
  warrantyMonths: number;
  paymentTerms: string;
  certifications: string[];
  specialNotes: string;
}

export interface IQuotation extends Document {
  rfpId: Types.ObjectId;
  vendorId: Types.ObjectId;
  vendorName: string;
  rawContent: string;
  submittedAt: Date;
  extractedData: IExtractedData;
  evaluationId?: Types.ObjectId;  // Reference to most recent evaluation
  status: 'Submitted' | 'Evaluated' | 'Ranked' | 'Selected' | 'Rejected';
  selectedAt?: Date;
  rejectedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const quotationSchema = new Schema<IQuotation>(
  {
    rfpId: {
      type: Schema.Types.ObjectId,
      ref: 'RFP',
      required: true,
      index: true
    },
    vendorId: {
      type: Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true
    },
    vendorName: { type: String, required: true },
    rawContent: { type: String, required: true },
    submittedAt: { type: Date, default: Date.now },
    extractedData: {
      totalPrice: Number,
      deliveryDaysFromNow: Number,
      warrantyMonths: Number,
      paymentTerms: String,
      certifications: [String],
      specialNotes: String
    },
    evaluationId: {
      type: Schema.Types.ObjectId,
      ref: 'EvaluationResult'
    },
    status: {
      type: String,
      enum: ['Submitted', 'Evaluated', 'Ranked', 'Selected', 'Rejected'],
      default: 'Submitted'
    },
    selectedAt: Date,
    rejectedAt: Date
  },
  { timestamps: true }
);

export const Quotation = mongoose.model<IQuotation>(
  'Quotation',
  quotationSchema
);
```

### B4. EvaluationWeights Model (`src/models/EvaluationWeights.model.ts`)

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IEvaluationWeights extends Document {
  organizationId: string;
  rfpId?: Types.ObjectId;  // If null, applies org-wide
  technicalCompliance: number;
  price: number;
  deliverySupport: number;
  vendorExperience: number;
  isDefault: boolean;
  source: 'Manual' | 'AutoTuned';
  createdAt: Date;
  updatedAt: Date;
}

const weightsSchema = new Schema<IEvaluationWeights>(
  {
    organizationId: { type: String, required: true, index: true },
    rfpId: {
      type: Schema.Types.ObjectId,
      ref: 'RFP'
    },
    technicalCompliance: { type: Number, required: true, min: 0, max: 100 },
    price: { type: Number, required: true, min: 0, max: 100 },
    deliverySupport: { type: Number, required: true, min: 0, max: 100 },
    vendorExperience: { type: Number, required: true, min: 0, max: 100 },
    isDefault: { type: Boolean, default: false },
    source: {
      type: String,
      enum: ['Manual', 'AutoTuned'],
      default: 'Manual'
    }
  },
  { timestamps: true }
);

// Validate sum equals 100
weightsSchema.pre('save', function (next) {
  const sum =
    this.technicalCompliance +
    this.price +
    this.deliverySupport +
    this.vendorExperience;
  if (Math.abs(sum - 100) > 1) {
    next(new Error('Weights must sum to 100'));
  }
  next();
});

export const EvaluationWeights = mongoose.model<IEvaluationWeights>(
  'EvaluationWeights',
  weightsSchema
);
```

### B5. EvaluationResult Model (`src/models/EvaluationResult.model.ts`)

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IReasoning {
  techReasoning: string;
  priceReasoning: string;
  deliveryReasoning: string;
  vendorReasoning: string;
  overallAnalysis: string;
}

export interface IScores {
  technicalCompliance: number;
  price: number;
  deliverySupport: number;
  vendorExperience: number;
}

export interface IEvaluationResult extends Document {
  rfpId: Types.ObjectId;
  quotationId: Types.ObjectId;
  scores: IScores;
  finalScore: number;
  reasoning: IReasoning;
  rank: number;
  evaluatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const evaluationResultSchema = new Schema<IEvaluationResult>(
  {
    rfpId: {
      type: Schema.Types.ObjectId,
      ref: 'RFP',
      required: true,
      index: true
    },
    quotationId: {
      type: Schema.Types.ObjectId,
      ref: 'Quotation',
      required: true,
      index: true
    },
    scores: {
      technicalCompliance: Number,
      price: Number,
      deliverySupport: Number,
      vendorExperience: Number
    },
    finalScore: Number,
    reasoning: {
      techReasoning: String,
      priceReasoning: String,
      deliveryReasoning: String,
      vendorReasoning: String,
      overallAnalysis: String
    },
    rank: Number,
    evaluatedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const EvaluationResult = mongoose.model<IEvaluationResult>(
  'EvaluationResult',
  evaluationResultSchema
);
```

### B6. EvaluationFeedback Model (`src/models/EvaluationFeedback.model.ts`)

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IEvaluationFeedback extends Document {
  rfpId: Types.ObjectId;
  aiRecommendedQuotationId: Types.ObjectId;
  userSelectedQuotationId: Types.ObjectId;
  aiRecommendedScore: number;
  userSelectedScore: number;
  userFeedback: string;
  feedbackAt: Date;
  weightAdjustmentTriggered: boolean;
  newWeightsApplied?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const feedbackSchema = new Schema<IEvaluationFeedback>(
  {
    rfpId: {
      type: Schema.Types.ObjectId,
      ref: 'RFP',
      required: true,
      index: true
    },
    aiRecommendedQuotationId: {
      type: Schema.Types.ObjectId,
      ref: 'Quotation'
    },
    userSelectedQuotationId: {
      type: Schema.Types.ObjectId,
      ref: 'Quotation'
    },
    aiRecommendedScore: Number,
    userSelectedScore: Number,
    userFeedback: String,
    feedbackAt: { type: Date, default: Date.now },
    weightAdjustmentTriggered: { type: Boolean, default: false },
    newWeightsApplied: {
      type: Schema.Types.ObjectId,
      ref: 'EvaluationWeights'
    }
  },
  { timestamps: true }
);

export const EvaluationFeedback = mongoose.model<IEvaluationFeedback>(
  'EvaluationFeedback',
  feedbackSchema
);
```

### B7. PromptTuningLog Model (`src/models/PromptTuningLog.model.ts`)

```typescript
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IPromptTuningLog extends Document {
  organizationId: string;
  rfpId?: Types.ObjectId;
  feedbackCount: number;
  averageDivergence: number;
  patterns: string[];
  previousWeights: Types.ObjectId;
  newWeights: Types.ObjectId;
  reasoning: string;
  confidenceScore: number;
  adjustedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const tuningLogSchema = new Schema<IPromptTuningLog>(
  {
    organizationId: { type: String, required: true, index: true },
    rfpId: {
      type: Schema.Types.ObjectId,
      ref: 'RFP'
    },
    feedbackCount: Number,
    averageDivergence: Number,
    patterns: [String],
    previousWeights: {
      type: Schema.Types.ObjectId,
      ref: 'EvaluationWeights'
    },
    newWeights: {
      type: Schema.Types.ObjectId,
      ref: 'EvaluationWeights'
    },
    reasoning: String,
    confidenceScore: Number,
    adjustedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const PromptTuningLog = mongoose.model<IPromptTuningLog>(
  'PromptTuningLog',
  tuningLogSchema
);
```

---

## PART C: CORE SERVICES

### C1. ScoringCalculator (`src/services/evaluation/ScoringCalculator.ts`)

```typescript
import { GeminiService } from '../ai/GeminiService';
import { IQuotation } from '../../models/Quotation.model';
import { IRFP } from '../../models/RFP.model';

export interface IDimensionalScores {
  quotationId: string;
  vendorName: string;
  scores: {
    technicalCompliance: number;
    price: number;
    deliverySupport: number;
    vendorExperience: number;
  };
}

export class ScoringCalculator {
  constructor(private geminiService: GeminiService) {}

  async scoreAll(
    quotations: IQuotation[],
    rfp: IRFP
  ): Promise<IDimensionalScores[]> {
    return Promise.all(
      quotations.map((q) => this.scoreQuotation(q, rfp))
    );
  }

  private async scoreQuotation(
    quotation: IQuotation,
    rfp: IRFP
  ): Promise<IDimensionalScores> {
    return {
      quotationId: quotation._id.toString(),
      vendorName: quotation.vendorName,
      scores: {
        technicalCompliance: await this.scoreTechnical(quotation, rfp),
        price: this.scorePrice(quotation, rfp),
        deliverySupport: this.scoreDelivery(quotation, rfp),
        vendorExperience: this.scoreVendor(quotation)
      }
    };
  }

  private async scoreTechnical(
    q: IQuotation,
    rfp: IRFP
  ): Promise<number> {
    // Use Gemini to compare specs
    const score = await this.geminiService.evaluateTechnicalCompliance(
      q.extractedData.specialNotes,
      rfp.mandatoryRequirements,
      rfp.items
    );
    return Math.min(100, Math.max(0, score));
  }

  private scorePrice(q: IQuotation, rfp: IRFP): number {
    // Normalize: lower price = higher score
    // Max budget gets 100, twice budget gets 0
    if (q.extractedData.totalPrice > rfp.budget * 2) return 0;
    if (q.extractedData.totalPrice >= rfp.budget) {
      return Math.max(0, 100 - (q.extractedData.totalPrice - rfp.budget) * 50 / rfp.budget);
    }
    return 100;
  }

  private scoreDelivery(q: IQuotation, rfp: IRFP): number {
    // Combined score for delivery time + warranty
    const daysScore = Math.min(100, Math.max(0, 100 - q.extractedData.deliveryDaysFromNow * 2));
    const warrantyScore = Math.min(100, q.extractedData.warrantyMonths * 10);
    return (daysScore * 0.6 + warrantyScore * 0.4);
  }

  private scoreVendor(q: IQuotation): number {
    // Placeholder: would fetch vendor rating from DB
    // For now, return 75 as default
    return 75;
  }
}
```

### C2. WeightedMatrix (`src/services/evaluation/WeightedMatrix.ts`)

```typescript
import { IDimensionalScores } from './ScoringCalculator';
import { IEvaluationWeights } from '../../models/EvaluationWeights.model';

export interface IRankedResult extends IDimensionalScores {
  finalScore: number;
  rank: number;
}

export class WeightedMatrix {
  calculateFinalScores(
    dimensionalScores: IDimensionalScores[],
    weights: IEvaluationWeights
  ): IRankedResult[] {
    // Apply weights
    const scored = dimensionalScores.map((d) => ({
      ...d,
      finalScore:
        (d.scores.technicalCompliance * weights.technicalCompliance) / 100 +
        (d.scores.price * weights.price) / 100 +
        (d.scores.deliverySupport * weights.deliverySupport) / 100 +
        (d.scores.vendorExperience * weights.vendorExperience) / 100
    }));

    // Sort by final score descending
    const ranked = scored.sort((a, b) => b.finalScore - a.finalScore);

    // Add rank
    return ranked.map((r, index) => ({
      ...r,
      rank: index + 1
    }));
  }
}
```

### C3. EvaluationEngine (`src/services/evaluation/EvaluationEngine.ts`)

```typescript
import { ScoringCalculator } from './ScoringCalculator';
import { WeightedMatrix } from './WeightedMatrix';
import { GeminiService } from '../ai/GeminiService';
import { IQuotation } from '../../models/Quotation.model';
import { IRFP } from '../../models/RFP.model';
import { IEvaluationWeights } from '../../models/EvaluationWeights.model';
import { EvaluationResult, IEvaluationResult } from '../../models/EvaluationResult.model';

export class EvaluationEngine {
  constructor(
    private scoringCalculator: ScoringCalculator,
    private weightedMatrix: WeightedMatrix,
    private geminiService: GeminiService
  ) {}

  async evaluateQuotations(
    rfp: IRFP,
    quotations: IQuotation[],
    weights: IEvaluationWeights
  ): Promise<IEvaluationResult[]> {
    // 1. Score all dimensions
    const dimensionalScores = await this.scoringCalculator.scoreAll(
      quotations,
      rfp
    );

    // 2. Apply weights and rank
    const rankedScores = this.weightedMatrix.calculateFinalScores(
      dimensionalScores,
      weights
    );

    // 3. Get AI reasoning for each
    const results: IEvaluationResult[] = [];
    for (const ranked of rankedScores) {
      const quotation = quotations.find(
        (q) => q._id.toString() === ranked.quotationId
      )!;
      const reasoning = await this.geminiService.generateDetailedReasoning(
        quotation,
        ranked,
        rfp,
        weights
      );

      const result = new EvaluationResult({
        rfpId: rfp._id,
        quotationId: quotation._id,
        scores: ranked.scores,
        finalScore: ranked.finalScore,
        reasoning,
        rank: ranked.rank
      });

      results.push(await result.save());
    }

    return results;
  }
}
```

### C4. PromptTuner - THE STAR (`src/services/learning/PromptTuner.ts`)

```typescript
import { FeedbackCollector } from './FeedbackCollector';
import { PatternAnalyzer } from './PatternAnalyzer';
import { WeightOptimizer } from './WeightOptimizer';
import { GeminiService } from '../ai/GeminiService';
import { EvaluationFeedback, IEvaluationFeedback } from '../../models/EvaluationFeedback.model';
import { EvaluationWeights, IEvaluationWeights } from '../../models/EvaluationWeights.model';
import { PromptTuningLog, IPromptTuningLog } from '../../models/PromptTuningLog.model';
import { logger } from '../../utils/logger';

export class PromptTuner {
  private readonly TUNING_THRESHOLD = 5;
  private readonly CONFIDENCE_MIN = 0.65;
  private readonly TUNING_COOLDOWN_DAYS = 7;

  constructor(
    private feedbackCollector: FeedbackCollector,
    private patternAnalyzer: PatternAnalyzer,
    private weightOptimizer: WeightOptimizer,
    private geminiService: GeminiService
  ) {}

  async considerFeedbackForTuning(
    feedback: IEvaluationFeedback
  ): Promise<IPromptTuningLog | null> {
    try {
      logger.info('Evaluating feedback for potential weight tuning', {
        feedbackId: feedback._id
      });

      // 1. Check if tuning should happen
      const shouldTune = await this.shouldTune(feedback.rfpId.toString());
      if (!shouldTune) {
        logger.debug('Tuning not triggered yet');
        return null;
      }

      // 2. Get recent feedbacks
      const recentFeedbacks = await this.feedbackCollector.getRecentFeedbacks(
        feedback.rfpId.toString(),
        10
      );

      // 3. Analyze patterns
      const patterns = this.patternAnalyzer.findPatterns(recentFeedbacks);
      logger.info('Patterns found', { patterns });

      if (patterns.length === 0) {
        logger.debug('No clear patterns found');
        return null;
      }

      // 4. Calculate new weights
      const currentWeights = await this.getCurrentWeights(feedback.rfpId.toString());
      const optimization = await this.weightOptimizer.calculateOptimalWeights(
        currentWeights,
        patterns,
        recentFeedbacks
      );

      // 5. Validate new weights
      if (!this.validateWeights(optimization.newWeights)) {
        logger.warn('Proposed weights failed validation', optimization.newWeights);
        return null;
      }

      // 6. Save new weights
      const savedWeights = await new EvaluationWeights({
        organizationId: currentWeights.organizationId,
        rfpId: feedback.rfpId,
        ...optimization.newWeights,
        source: 'AutoTuned'
      }).save();

      // 7. Log the tuning
      const tuningLog = new PromptTuningLog({
        organizationId: currentWeights.organizationId,
        rfpId: feedback.rfpId,
        feedbackCount: recentFeedbacks.length,
        averageDivergence: this.calculateAverageDivergence(recentFeedbacks),
        patterns: patterns,
        previousWeights: currentWeights._id,
        newWeights: savedWeights._id,
        reasoning: optimization.explanation,
        confidenceScore: optimization.confidence,
        adjustedAt: new Date()
      });

      const savedLog = await tuningLog.save();
      logger.info('Weight tuning completed', { tuningLogId: savedLog._id });

      // 8. Update feedback record
      feedback.weightAdjustmentTriggered = true;
      feedback.newWeightsApplied = savedWeights._id;
      await feedback.save();

      return savedLog;
    } catch (error) {
      logger.error('Error in PromptTuner.considerFeedbackForTuning', error);
      return null;
    }
  }

  private async shouldTune(rfpId: string): Promise<boolean> {
    // 1. Enough feedbacks?
    const recentFeedbacks = await this.feedbackCollector.getRecentFeedbacks(rfpId, 100);
    if (recentFeedbacks.length < this.TUNING_THRESHOLD) {
      logger.debug(`Not enough feedbacks: ${recentFeedbacks.length}/${this.TUNING_THRESHOLD}`);
      return false;
    }

    // 2. Recent tuning? (throttle)
    const lastTuning = await PromptTuningLog.findOne({ rfpId }).sort({ adjustedAt: -1 });
    if (lastTuning) {
      const daysSinceLastTuning = (Date.now() - lastTuning.adjustedAt.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceLastTuning < this.TUNING_COOLDOWN_DAYS) {
        logger.debug(`Recently tuned: ${daysSinceLastTuning.toFixed(1)} days ago`);
        return false;
      }
    }

    // 3. Confident in patterns?
    const patterns = this.patternAnalyzer.findPatterns(recentFeedbacks);
    const confidence = this.patternAnalyzer.calculateConfidence(patterns);
    if (confidence < this.CONFIDENCE_MIN) {
      logger.debug(`Low confidence: ${(confidence * 100).toFixed(1)}%`);
      return false;
    }

    logger.info(`Tuning threshold reached - confidence: ${(confidence * 100).toFixed(1)}%`);
    return true;
  }

  private validateWeights(weights: Partial<IEvaluationWeights>): boolean {
    const sum =
      (weights.technicalCompliance || 0) +
      (weights.price || 0) +
      (weights.deliverySupport || 0) +
      (weights.vendorExperience || 0);

    return (
      (weights.technicalCompliance || 0) >= 20 &&
      (weights.technicalCompliance || 0) <= 70 &&
      (weights.price || 0) >= 15 &&
      (weights.price || 0) <= 50 &&
      (weights.deliverySupport || 0) >= 5 &&
      (weights.deliverySupport || 0) <= 40 &&
      (weights.vendorExperience || 0) >= 5 &&
      (weights.vendorExperience || 0) <= 40 &&
      Math.abs(sum - 100) < 1
    );
  }

  private calculateAverageDivergence(feedbacks: IEvaluationFeedback[]): number {
    const divergences = feedbacks.map(
      (f) => Math.abs(f.aiRecommendedScore - f.userSelectedScore)
    );
    return divergences.reduce((a, b) => a + b, 0) / divergences.length;
  }

  private async getCurrentWeights(
    rfpId: string
  ): Promise<IEvaluationWeights> {
    // Try RFP-specific weights first
    let weights = await EvaluationWeights.findOne({ rfpId, isDefault: false });

    // Fall back to org default
    if (!weights) {
      weights = await EvaluationWeights.findOne({
        rfpId: null,
        isDefault: true
      });
    }

    // Last resort: hard-coded defaults
    if (!weights) {
      weights = new EvaluationWeights({
        organizationId: 'default',
        technicalCompliance: 40,
        price: 30,
        deliverySupport: 15,
        vendorExperience: 15,
        isDefault: true,
        source: 'Manual'
      });
    }

    return weights;
  }
}
```

---

## PART D: SIMPLE EXAMPLES

### Example: Quick Start Service

```typescript
// src/services/QuickStartService.ts
import { RFP } from '../models/RFP.model';
import { EvaluationWeights } from '../models/EvaluationWeights.model';

export class QuickStartService {
  async initializeOrganization(organizationId: string) {
    // Create default evaluation weights
    const defaultWeights = new EvaluationWeights({
      organizationId,
      technicalCompliance: 40,
      price: 30,
      deliverySupport: 15,
      vendorExperience: 15,
      isDefault: true,
      source: 'Manual'
    });

    await defaultWeights.save();
    return defaultWeights;
  }

  async createSampleRFP(organizationId: string) {
    const rfp = new RFP({
      organizationId,
      title: 'Sample RFP - Office Laptops',
      description: 'Need 50 high-performance laptops for engineering team',
      budget: 75000,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      status: 'Open',
      items: [
        {
          id: '1',
          name: 'MacBook Pro M3',
          quantity: 50,
          specs: '16GB RAM, 512GB SSD',
          unitBudget: 1500
        }
      ],
      mandatoryRequirements: [
        '16GB RAM minimum',
        '512GB SSD storage',
        'Intel i7 or equivalent'
      ],
      preferredRequirements: [
        'Touch screen',
        'Premium build quality',
        'Extended warranty'
      ]
    });

    return await rfp.save();
  }
}
```

---

## Conclusion

This structure gives you:
✅ **Modular services** - Each service has one job
✅ **Testable** - Easy to mock dependencies
✅ **Scalable** - Add new services without modifying existing ones
✅ **Enterprise-ready** - Proper error handling, logging, validation

**Next: Implement the API Controllers and Routes!**
