import mongoose, { Document, Schema } from 'mongoose';

export interface IPromptTuningLog extends Document {
    organizationId: mongoose.Types.ObjectId;
    rfpId?: mongoose.Types.ObjectId;
    feedbackCount: number;
    patterns: {
        description: string;
        confidence: number; // 0-100
        evidenceCount: number;
    }[];
    previousWeightsId: mongoose.Types.ObjectId;
    newWeightsId: mongoose.Types.ObjectId;
    reasoning: string;
    confidenceScore: number; // Overall confidence in the tuning
    adjustedAt: Date;
    usedInEvaluations: number; // Track how many evaluations used this tuning
    performanceImprovement?: number; // Accuracy improvement after tuning
    createdAt: Date;
}

const patternSchema = new Schema({
    description: { type: String, required: true },
    confidence: { type: Number, required: true, min: 0, max: 100 },
    evidenceCount: { type: Number, required: true }
});

const promptTuningLogSchema = new Schema<IPromptTuningLog>(
    {
        organizationId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true
        },
        rfpId: {
            type: Schema.Types.ObjectId,
            ref: 'RFP'
        },
        feedbackCount: {
            type: Number,
            required: true
        },
        patterns: [patternSchema],
        previousWeightsId: {
            type: Schema.Types.ObjectId,
            ref: 'EvaluationWeights',
            required: true
        },
        newWeightsId: {
            type: Schema.Types.ObjectId,
            ref: 'EvaluationWeights',
            required: true
        },
        reasoning: {
            type: String,
            required: true
        },
        confidenceScore: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },
        adjustedAt: {
            type: Date,
            default: Date.now
        },
        usedInEvaluations: {
            type: Number,
            default: 0
        },
        performanceImprovement: Number
    },
    { timestamps: true }
);

// Create indexes
promptTuningLogSchema.index({ organizationId: 1, adjustedAt: -1 });
promptTuningLogSchema.index({ rfpId: 1 });

export const PromptTuningLog = mongoose.model<IPromptTuningLog>(
    'PromptTuningLog',
    promptTuningLogSchema
);
