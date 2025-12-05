import { GoogleGenerativeAI } from '@google/generative-ai';
import { IQuotation } from '../../models/Quotation';
import { IRFP } from '../../models/RFP';

export interface DimensionalScores {
    technical: number;
    price: number;
    delivery: number;
    vendor: number;
}

export class ScoringCalculator {
    private gemini: GoogleGenerativeAI;

    constructor(apiKey: string) {
        if (!apiKey) {
            throw new Error('API key is missing. Please set GEMINI_API_KEY in the environment variables.');
        }

        this.gemini = new GoogleGenerativeAI(apiKey);
    }

    /**
     * Score all dimensions for a quotation
     */
    async scoreAll(
        rfp: IRFP,
        quotation: IQuotation,
        vendorRating: number
    ): Promise<{ scores: DimensionalScores; reasoning: string }> {
        try {
            const technicalScore = await this.scoreTechnical(rfp, quotation);
            const priceScore = await this.scorePrice(rfp, quotation);
            const deliveryScore = await this.scoreDelivery(quotation);
            const vendorScore = await this.scoreVendor(vendorRating, quotation);

            const reasoning = `
Technical: ${technicalScore}/100 - Meets ${technicalScore > 75 ? 'all' : 'most'} requirements
Price: ${priceScore}/100 - ${priceScore > 75 ? 'Competitive' : 'Moderate'} pricing
Delivery: ${deliveryScore}/100 - ${quotation.extractedData.deliveryTimeDays} days delivery
Vendor: ${vendorScore}/100 - Rating: ${vendorRating}/5 stars
      `.trim();

            return {
                scores: {
                    technical: technicalScore,
                    price: priceScore,
                    delivery: deliveryScore,
                    vendor: vendorScore
                },
                reasoning
            };
        } catch (error) {
            console.error('Error scoring quotation:', error);
            throw error;
        }
    }

    /**
     * Score technical compliance (40-50% weight)
     */
    private async scoreTechnical(rfp: IRFP, quotation: IQuotation): Promise<number> {
        try {
            if (!this.gemini) {
                throw new Error('GoogleGenerativeAI client is not initialized. Please check your API key.');
            }

            const model = this.gemini.getGenerativeModel({ model: 'gemini-2.5-flash' });

            const prompt = `
You are a procurement expert. Score the technical compliance of this quotation against RFP requirements.

RFP Requirements:
${rfp.mandatoryRequirements.map((r: string, i: number) => `${i + 1}. ${r}`).join('\n')}

Quotation Details:
- Price: $${quotation.extractedData.totalPrice}
- Delivery: ${quotation.extractedData.deliveryTimeDays} days
- Warranty: ${quotation.extractedData.warrantyMonths} months
- Payment Terms: ${quotation.extractedData.paymentTerms}

Based on how well this quotation meets the mandatory requirements, provide a score 0-100.
Consider: specification match, warranty period, support level quality.

Respond with only a number between 0-100.
      `.trim();

            const result = await model.generateContent(prompt);
            const score = parseInt(result.response.text().trim());

            return Math.max(0, Math.min(100, score || 75));
        } catch (error) {
            console.error('Error scoring technical compliance:', error);
            return 75; // Default middle score on error
        }
    }

    /**
     * Score price competitiveness (20-30% weight)
     */
    private async scorePrice(rfp: IRFP, quotation: IQuotation): Promise<number> {
        try {
            // Calculate price ratio relative to budget
            const priceRatio = quotation.extractedData.totalPrice / rfp.budget;

            // Score: higher is better for lower prices
            if (priceRatio < 0.8) {
                return 95; // Well under budget
            } else if (priceRatio < 0.95) {
                return 85; // Under budget
            } else if (priceRatio < 1.0) {
                return 80; // Near budget
            } else if (priceRatio < 1.15) {
                return 65; // Slightly over
            } else if (priceRatio < 1.3) {
                return 50; // Moderately over
            } else {
                return 35; // Significantly over
            }
        } catch (error) {
            console.error('Error scoring price:', error);
            return 70;
        }
    }

    /**
     * Score delivery capability (10-20% weight)
     */
    private async scoreDelivery(quotation: IQuotation): Promise<number> {
        try {
            const deliveryDays = quotation.extractedData.deliveryTimeDays;

            // Scoring based on delivery time
            if (deliveryDays <= 5) {
                return 95; // Excellent - very fast
            } else if (deliveryDays <= 10) {
                return 85; // Good - fast
            } else if (deliveryDays <= 20) {
                return 75; // Acceptable
            } else if (deliveryDays <= 30) {
                return 65; // Slow
            } else if (deliveryDays <= 45) {
                return 50; // Very slow
            } else {
                return 35; // Unacceptable
            }
        } catch (error) {
            console.error('Error scoring delivery:', error);
            return 70;
        }
    }

    /**
     * Score vendor experience and reliability (10-20% weight)
     */
    private async scoreVendor(vendorRating: number, quotation: IQuotation): Promise<number> {
        try {
            // Base score from rating (0-5 stars to 0-100)
            const ratingScore = (vendorRating / 5) * 100;

            // Warranty impact: longer warranty = more confident vendor
            const warrantyBonus = Math.min(10, (quotation.extractedData.warrantyMonths / 24) * 10);

            // Support level impact (removed as it's no longer in schema)
            const supportScore = 0;

            const totalScore = ratingScore + warrantyBonus + supportScore;

            return Math.max(0, Math.min(100, totalScore));
        } catch (error) {
            console.error('Error scoring vendor:', error);
            return 70;
        }
    }
}
