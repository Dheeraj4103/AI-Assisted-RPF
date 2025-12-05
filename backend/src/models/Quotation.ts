import mongoose, { Document, Schema } from 'mongoose';

export interface IQuotation extends Document {
    rfpId: mongoose.Types.ObjectId;
    vendorId: mongoose.Types.ObjectId;
    rawContent: string;
    extractedData: {
        totalPrice: number;
        deliveryTimeDays: number;
        warrantyMonths: number;
        paymentTerms: string;
        technicalComplianceScore?: number;
        notes?: string;
    };
    status: 'Submitted' | 'Evaluated' | 'Ranked' | 'Selected' | 'Rejected';
    mostRecentEvaluationId?: mongoose.Types.ObjectId;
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
            required: true,
            index: true
        },
        rawContent: {
            type: String,
            required: true
        },
        extractedData: {
            totalPrice: {
                type: Number,
                required: true
            },
            deliveryTimeDays: {
                type: Number,
                required: true
            },
            warrantyMonths: {
                type: Number,
                required: true
            },
            paymentTerms: {
                type: String,
                required: true
            },
            technicalComplianceScore: {
                type: Number,
                required: false // Optional as it might be calculated later or extracted
            },
            notes: {
                type: String,
                required: false
            }
        },
        status: {
            type: String,
            enum: ['Submitted', 'Evaluated', 'Ranked', 'Selected', 'Rejected'],
            default: 'Submitted'
        },
        mostRecentEvaluationId: {
            type: Schema.Types.ObjectId,
            ref: 'EvaluationResult'
        }
    },
    { timestamps: true }
);

// Create indexes for common queries
quotationSchema.index({ rfpId: 1, status: 1 });
quotationSchema.index({ vendorId: 1 });

export const Quotation = mongoose.model<IQuotation>('Quotation', quotationSchema);
