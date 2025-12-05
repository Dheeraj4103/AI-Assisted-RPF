import mongoose, { Document, Schema } from 'mongoose';

export interface IVendor extends Document {
    organizationId: mongoose.Types.ObjectId;
    name: string;
    email: string;
    contactPerson: string;
    phone: string;
    website?: string;
    historicalRating: number; // 0-5 stars
    certifications: string[];
    pastProjectsCount: number;
    averageDeliveryTime: number; // in days
    createdAt: Date;
    updatedAt: Date;
}

const vendorSchema = new Schema<IVendor>(
    {
        organizationId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true
        },
        name: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            lowercase: true
        },
        contactPerson: {
            type: String,
            required: true
        },
        phone: {
            type: String,
            required: true
        },
        website: String,
        historicalRating: {
            type: Number,
            default: 3.0,
            min: 0,
            max: 5
        },
        certifications: [String],
        pastProjectsCount: {
            type: Number,
            default: 0
        },
        averageDeliveryTime: {
            type: Number,
            default: 14
        }
    },
    { timestamps: true }
);

// Create indexes
vendorSchema.index({ organizationId: 1, email: 1 }, { unique: true });
vendorSchema.index({ historicalRating: -1 });

export const Vendor = mongoose.model<IVendor>('Vendor', vendorSchema);
