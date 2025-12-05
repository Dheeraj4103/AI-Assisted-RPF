export enum RFPStatus {
  DRAFT = 'Draft',
  OPEN = 'Open',
  EVALUATING = 'Evaluating',
  CLOSED = 'Closed'
}

export interface LineItem {
  description: string;
  quantity: number;
  specification: string;
}

export interface RFP {
  id: string;
  organizationId?: string; // Optional for frontend creation, required by backend
  title: string;
  description: string;
  budget: number;
  status: RFPStatus;
  createdAt: string;
  items: LineItem[];
  requirements: string[]; // Extracted constraints like "Net 30", "1 year warranty"
  deadline: string;
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  rating: number; // Historical rating
  tags: string[];
}

export interface Proposal {
  id: string;
  rfpId: string;
  vendorId: string;
  vendorName: string;
  rawContent: string;
  extractedData: {
    totalPrice: number;
    deliveryTimeDays: number;
    warrantyMonths: number;
    paymentTerms: string;
    technicalComplianceScore: number; // 0-100 derived by AI
    notes: string;
  };
  aiAnalysis: string;
  score: number; // Final weighted score
  status?: 'Submitted' | 'Evaluated' | 'Ranked' | 'Selected' | 'Rejected';
}

// The core of the Auto-Tuning System
export interface EvaluationWeights {
  technicalCompliance: number; // 40-50% typically
  price: number; // 20-30% typically
  deliverySupport: number; // 10-20% typically
  vendorExperience: number; // 10-20% typically
}

export const DEFAULT_WEIGHTS: EvaluationWeights = {
  technicalCompliance: 40,
  price: 30,
  deliverySupport: 15,
  vendorExperience: 15
};
