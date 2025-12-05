import mongoose, { Document, Schema } from 'mongoose';

export interface IEvaluationWeights extends Document {
    organizationId: mongoose.Types.ObjectId;
    rfpId?: mongoose.Types.ObjectId;
    technicalCompliance: number; // 20-70
    price: number; // 15-50
    deliverySupport: number; // 5-40
    vendorExperience: number; // 5-40
    isDefault: boolean;
    source: 'Manual' | 'AutoTuned';
    tuningLogId?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const evaluationWeightsSchema = new Schema<IEvaluationWeights>(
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
        technicalCompliance: {
            type: Number,
            required: true,
            default: 40,
            min: 20,
            max: 70
        },
        price: {
            type: Number,
            required: true,
            default: 30,
            min: 15,
            max: 50
        },
        deliverySupport: {
            type: Number,
            required: true,
            default: 15,
            min: 5,
            max: 40
        },
        vendorExperience: {
            type: Number,
            required: true,
            default: 15,
            min: 5,
            max: 40
        },
        isDefault: {
            type: Boolean,
            default: false
        },
        source: {
            type: String,
            enum: ['Manual', 'AutoTuned'],
            default: 'Manual'
        },
        tuningLogId: {
            type: Schema.Types.ObjectId,
            ref: 'PromptTuningLog'
        }
    },
    { timestamps: true }
);

// Validate that weights sum to 100
evaluationWeightsSchema.pre<IEvaluationWeights>('save', async function () {
    const sum = this.technicalCompliance + this.price + this.deliverySupport + this.vendorExperience;
    if (sum !== 100) {
        throw new Error(`Weights must sum to 100, got ${sum}`);
    }
});

// Create indexes
evaluationWeightsSchema.index({ organizationId: 1, isDefault: 1 });
evaluationWeightsSchema.index({ rfpId: 1 });

export const EvaluationWeights = mongoose.model<IEvaluationWeights>(
    'EvaluationWeights',
    evaluationWeightsSchema
);
