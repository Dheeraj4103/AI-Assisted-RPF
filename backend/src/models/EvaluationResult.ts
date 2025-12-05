import mongoose, { Document, Schema } from 'mongoose';

export interface IEvaluationResult extends Document {
    rfpId: mongoose.Types.ObjectId;
    quotationId: mongoose.Types.ObjectId;
    evaluationRoundNumber: number;
    scores: {
        technical: number;
        price: number;
        delivery: number;
        vendor: number;
    };
    finalScore: number;
    rank: number;
    reasoning: string;
    weights: {
        technical: number;
        price: number;
        delivery: number;
        vendor: number;
    };
    createdAt: Date;
}

const scoresSchema = new Schema({
    technical: { type: Number, required: true, min: 0, max: 100 },
    price: { type: Number, required: true, min: 0, max: 100 },
    delivery: { type: Number, required: true, min: 0, max: 100 },
    vendor: { type: Number, required: true, min: 0, max: 100 }
});

const weightsSchema = new Schema({
    technical: { type: Number, required: true },
    price: { type: Number, required: true },
    delivery: { type: Number, required: true },
    vendor: { type: Number, required: true }
});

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
            required: true
        },
        evaluationRoundNumber: {
            type: Number,
            required: true,
            default: 1
        },
        scores: scoresSchema,
        finalScore: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },
        rank: {
            type: Number,
            required: true
        },
        reasoning: {
            type: String,
            required: true
        },
        weights: weightsSchema
    },
    { timestamps: false }
);

// Create indexes
evaluationResultSchema.index({ rfpId: 1, evaluationRoundNumber: 1 });
evaluationResultSchema.index({ quotationId: 1 });

export const EvaluationResult = mongoose.model<IEvaluationResult>(
    'EvaluationResult',
    evaluationResultSchema
);
