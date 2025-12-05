import mongoose, { Document, Schema } from 'mongoose';

export interface ILineItem {
    description: string;
    specification: string;
    quantity: number;
}

export interface IRFP extends Document {
    organizationId: mongoose.Types.ObjectId;
    title: string;
    description: string;
    items: ILineItem[];
    budget: number;
    deadline: Date;
    status: 'Draft' | 'Published' | 'Closed' | 'Evaluated';
    mandatoryRequirements: string[];
    preferredRequirements: string[];
    evaluationWeightsId?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const lineItemSchema = new Schema<ILineItem>({
    description: { type: String, required: true },
    specification: { type: String, required: true },
    quantity: { type: Number, required: true, default: 1 }
});

const rfpSchema = new Schema<IRFP>(
    {
        organizationId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true
        },
        title: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        items: [lineItemSchema],
        budget: {
            type: Number,
            required: true
        },
        deadline: {
            type: Date,
            required: true
        },
        status: {
            type: String,
            enum: ['Draft', 'Published', 'Closed', 'Evaluated'],
            default: 'Draft'
        },
        mandatoryRequirements: [String],
        preferredRequirements: [String],
        evaluationWeightsId: {
            type: Schema.Types.ObjectId,
            ref: 'EvaluationWeights'
        }
    },
    { timestamps: true }
);

// Create indexes for common queries
rfpSchema.index({ organizationId: 1, status: 1 });
rfpSchema.index({ deadline: 1 });

export const RFP = mongoose.model<IRFP>('RFP', rfpSchema);
