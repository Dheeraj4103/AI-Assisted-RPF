import { EvaluationFeedback, IEvaluationFeedback } from '../../models/EvaluationFeedback';
import mongoose from 'mongoose';

export interface FeedbackInput {
    rfpId: string;
    evaluationRoundNumber: number;
    aiRecommendedQuotationId: string;
    aiRecommendedScore: number;
    userSelectedQuotationId: string;
    userSelectedScore: number;
    userFeedback: string;
}

export interface FeedbackWithDivergence extends FeedbackInput {
    divergenceScore: number;
}

/**
 * FeedbackCollector - Captures and stores user feedback after evaluations
 * Tracks divergences between AI recommendations and user selections
 */
export class FeedbackCollector {
    /**
     * Record user feedback for an evaluation
     */
    async recordFeedback(input: FeedbackInput): Promise<IEvaluationFeedback> {
        try {
            // Calculate divergence
            const divergenceScore = Math.abs(input.aiRecommendedScore - input.userSelectedScore);

            const feedback = new EvaluationFeedback({
                rfpId: new mongoose.Types.ObjectId(input.rfpId),
                evaluationRoundNumber: input.evaluationRoundNumber,
                aiRecommendedQuotationId: new mongoose.Types.ObjectId(input.aiRecommendedQuotationId),
                aiRecommendedScore: input.aiRecommendedScore,
                userSelectedQuotationId: new mongoose.Types.ObjectId(input.userSelectedQuotationId),
                userSelectedScore: input.userSelectedScore,
                divergenceScore,
                userFeedback: input.userFeedback,
                weightAdjustmentTriggered: false,
                createdAt: new Date()
            });

            await feedback.save();
            console.log(`✅ Feedback recorded for RFP ${input.rfpId}, divergence: ${divergenceScore.toFixed(2)}`);
            return feedback;
        } catch (error) {
            console.error('Error recording feedback:', error);
            throw error;
        }
    }

    /**
     * Get all feedback for an RFP (optionally filtered by round)
     */
    async getFeedbackForRFP(rfpId: string, evaluationRoundNumber?: number): Promise<IEvaluationFeedback[]> {
        try {
            const query: any = { rfpId: new mongoose.Types.ObjectId(rfpId) };
            if (evaluationRoundNumber !== undefined) {
                query.evaluationRoundNumber = evaluationRoundNumber;
            }

            return await EvaluationFeedback.find(query).sort({ createdAt: -1 });
        } catch (error) {
            console.error('Error fetching feedback:', error);
            throw error;
        }
    }

    /**
     * Get divergences (feedback where user disagreed with AI)
     */
    async getDivergences(rfpId: string): Promise<IEvaluationFeedback[]> {
        try {
            return await EvaluationFeedback.find({
                rfpId: new mongoose.Types.ObjectId(rfpId),
                $expr: { $ne: ['$aiRecommendedQuotationId', '$userSelectedQuotationId'] }
            }).sort({ createdAt: -1 });
        } catch (error) {
            console.error('Error fetching divergences:', error);
            throw error;
        }
    }

    /**
     * Get recent divergences within a time window (for pattern analysis)
     */
    async getRecentDivergences(
        organizationId: string,
        daysBack: number = 30
    ): Promise<IEvaluationFeedback[]> {
        try {
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - daysBack);

            // Find RFPs for this organization created in the time window
            const { RFP } = await import('../../models/RFP');
            const rfps = await RFP.find({
                organizationId: new mongoose.Types.ObjectId(organizationId),
                createdAt: { $gte: cutoffDate }
            }).select('_id');

            const rfpIds = rfps.map((rfp) => rfp._id);

            // Find divergences in those RFPs
            return await EvaluationFeedback.find({
                rfpId: { $in: rfpIds },
                $expr: { $ne: ['$aiRecommendedQuotationId', '$userSelectedQuotationId'] }
            }).sort({ createdAt: -1 });
        } catch (error) {
            console.error('Error fetching recent divergences:', error);
            throw error;
        }
    }

    /**
     * Count divergences for an RFP
     */
    async countDivergences(rfpId: string): Promise<number> {
        try {
            return await EvaluationFeedback.countDocuments({
                rfpId: new mongoose.Types.ObjectId(rfpId),
                $expr: { $ne: ['$aiRecommendedQuotationId', '$userSelectedQuotationId'] }
            });
        } catch (error) {
            console.error('Error counting divergences:', error);
            throw error;
        }
    }

    /**
     * Mark feedback as triggering weight adjustment
     */
    async markAsAdjustmentTrigger(feedbackId: string, tuningLogId: string): Promise<IEvaluationFeedback | null> {
        try {
            return await EvaluationFeedback.findByIdAndUpdate(
                feedbackId,
                {
                    weightAdjustmentTriggered: true,
                    tuningLogId: new mongoose.Types.ObjectId(tuningLogId)
                },
                { new: true }
            );
        } catch (error) {
            console.error('Error marking feedback:', error);
            throw error;
        }
    }

    /**
     * Get average divergence for an RFP (measure of user satisfaction)
     */
    async getAverageDivergence(rfpId: string): Promise<number> {
        try {
            const feedbacks = await this.getDivergences(rfpId);
            if (feedbacks.length === 0) return 0;

            const total = feedbacks.reduce((sum, fb) => sum + fb.divergenceScore, 0);
            return total / feedbacks.length;
        } catch (error) {
            console.error('Error calculating average divergence:', error);
            throw error;
        }
    }
}
