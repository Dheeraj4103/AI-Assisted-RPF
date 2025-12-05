import mongoose, { Document, Schema } from 'mongoose';

export interface IEvaluationFeedback extends Document {
    rfpId: mongoose.Types.ObjectId;
    evaluationRoundNumber: number;
    aiRecommendedQuotationId: mongoose.Types.ObjectId;
    aiRecommendedScore: number;
    userSelectedQuotationId: mongoose.Types.ObjectId;
    userSelectedScore: number;
    divergenceScore: number; // Absolute difference in scores
    userFeedback: string; // Why user disagreed
    weightAdjustmentTriggered: boolean;
    newWeightsApplied?: mongoose.Types.ObjectId;
    tuningLogId?: mongoose.Types.ObjectId;
    createdAt: Date;
}

const evaluationFeedbackSchema = new Schema<IEvaluationFeedback>(
    {
        rfpId: {
            type: Schema.Types.ObjectId,
            ref: 'RFP',
            required: true,
            index: true
        },
        evaluationRoundNumber: {
            type: Number,
            required: true
        },
        aiRecommendedQuotationId: {
            type: Schema.Types.ObjectId,
            ref: 'Quotation',
            required: true
        },
        aiRecommendedScore: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },
        userSelectedQuotationId: {
            type: Schema.Types.ObjectId,
            ref: 'Quotation',
            required: true
        },
        userSelectedScore: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },
        divergenceScore: {
            type: Number,
            required: true
        },
        userFeedback: {
            type: String,
            required: true
        },
        weightAdjustmentTriggered: {
            type: Boolean,
            default: false
        },
        newWeightsApplied: {
            type: Schema.Types.ObjectId,
            ref: 'EvaluationWeights'
        },
        tuningLogId: {
            type: Schema.Types.ObjectId,
            ref: 'PromptTuningLog'
        }
    },
    { timestamps: false }
);

// Create indexes
evaluationFeedbackSchema.index({ rfpId: 1, evaluationRoundNumber: 1 });
evaluationFeedbackSchema.index({ rfpId: 1, weightAdjustmentTriggered: 1 });

export const EvaluationFeedback = mongoose.model<IEvaluationFeedback>(
    'EvaluationFeedback',
    evaluationFeedbackSchema
);
