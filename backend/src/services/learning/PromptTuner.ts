import { FeedbackCollector } from './FeedbackCollector';
import { PatternAnalyzer, PatternAnalysisResult } from './PatternAnalyzer';
import { WeightOptimizer, OptimizedWeights } from './WeightOptimizer';
import { EvaluationWeights } from '../../models/EvaluationWeights';
import { PromptTuningLog } from '../../models/PromptTuningLog';
import { Weights } from '../evaluation/WeightedMatrix';
import mongoose from 'mongoose';

export interface TuningResult {
    tuned: boolean;
    previousWeightsId?: string;
    newWeightsId?: string;
    message: string;
    patterns?: PatternAnalysisResult;
    tuningLogId?: string;
    userNotification?: string;
}

/**
 * PromptTuner - THE DIFFERENTIATOR
 * Automatically learns from user feedback and optimizes evaluation weights
 * This is what makes the system stand out in interviews!
 */
export class PromptTuner {
    private feedbackCollector: FeedbackCollector;
    private patternAnalyzer: PatternAnalyzer;
    private weightOptimizer: WeightOptimizer;

    // Safeguards
    private readonly MIN_DIVERGENCES = 5; // Need at least 5 divergences
    private readonly MIN_CONFIDENCE = 65; // 65% confidence required
    private readonly TUNING_COOLDOWN_DAYS = 7; // Can't tune more often than every 7 days

    constructor() {
        this.feedbackCollector = new FeedbackCollector();
        this.patternAnalyzer = new PatternAnalyzer();
        this.weightOptimizer = new WeightOptimizer();
    }

    /**
     * Main entry point - consider feedback and potentially auto-tune weights
     * This orchestrates the entire learning process
     */
    async considerFeedbackForTuning(rfpId: string, organizationId: string): Promise<TuningResult> {
        try {
            console.log(`🔍 Analyzing feedback for RFP ${rfpId}...`);

            // Step 1: Get all divergences for this RFP
            const divergences = await this.feedbackCollector.getDivergences(rfpId);
            const divergenceCount = divergences.length;

            console.log(`📊 Found ${divergenceCount} divergences`);

            // Step 2: Check if we meet minimum threshold
            if (divergenceCount < this.MIN_DIVERGENCES) {
                return {
                    tuned: false,
                    message: `Only ${divergenceCount} divergences. Need ${this.MIN_DIVERGENCES} for tuning.`
                };
            }

            // Step 3: Analyze patterns in the feedback
            const analysis = await this.patternAnalyzer.analyzeFeedback(divergences);
            const tuningConfidence = this.patternAnalyzer.calculateTuningConfidence(analysis.patterns, divergenceCount);

            console.log(`🎯 Pattern Analysis: ${tuningConfidence}% confidence`);

            // Step 4: Check confidence threshold
            if (tuningConfidence < this.MIN_CONFIDENCE) {
                return {
                    tuned: false,
                    message: `Pattern confidence ${tuningConfidence}% is below ${this.MIN_CONFIDENCE}% threshold`,
                    patterns: analysis
                };
            }

            // Step 5: Check cooldown - don't tune too frequently
            const lastTuningId = await this.getLastTuningLog(organizationId);
            if (lastTuningId) {
                const canTune = await this.checkCooldownExpired(lastTuningId);
                if (!canTune) {
                    return {
                        tuned: false,
                        message: `Tuning on cooldown. Check again in 7 days.`,
                        patterns: analysis
                    };
                }
            }

            // Step 6: Get current weights
            const currentWeights = await this.getCurrentWeights(rfpId, organizationId);

            // Step 7: Calculate optimized weights
            const optimizedWeights = this.weightOptimizer.calculateOptimizedWeights({
                patterns: analysis.patterns,
                currentWeights,
                divergenceCount,
                tuningConfidence
            });

            // Step 8: Check if change is significant
            if (!this.weightOptimizer.isSignificantChange(currentWeights, optimizedWeights)) {
                return {
                    tuned: false,
                    message: 'Weight changes too small to apply (< 5% per weight)',
                    patterns: analysis
                };
            }

            // Step 9: Save new weights
            const newWeightsDoc = await EvaluationWeights.create({
                organizationId: new mongoose.Types.ObjectId(organizationId),
                rfpId: new mongoose.Types.ObjectId(rfpId),
                technicalCompliance: optimizedWeights.technical,
                price: optimizedWeights.price,
                deliverySupport: optimizedWeights.delivery,
                vendorExperience: optimizedWeights.vendor,
                isDefault: false,
                source: 'AutoTuned'
            });

            // Step 10: Save tuning log
            const currentWeightsDoc = await this.getCurrentWeightsDoc(rfpId, organizationId);
            const tuningLog = await PromptTuningLog.create({
                organizationId: new mongoose.Types.ObjectId(organizationId),
                rfpId: new mongoose.Types.ObjectId(rfpId),
                feedbackCount: divergenceCount,
                patterns: analysis.patterns,
                previousWeightsId: currentWeightsDoc?._id || new mongoose.Types.ObjectId(),
                newWeightsId: newWeightsDoc._id,
                reasoning: optimizedWeights.changeReasoning,
                confidenceScore: tuningConfidence,
                adjustedAt: new Date()
            });

            // Step 11: Mark feedback records
            await Promise.all(
                divergences.map((fb) => this.feedbackCollector.markAsAdjustmentTrigger(fb._id.toString(), tuningLog._id.toString()))
            );

            // Step 12: Generate user notification
            const userNotification = this.generateUserNotification(optimizedWeights, analysis.patterns, tuningConfidence);

            console.log(`✅ AUTO-TUNING COMPLETED: ${userNotification}`);

            return {
                tuned: true,
                previousWeightsId: currentWeightsDoc?._id?.toString(),
                newWeightsId: newWeightsDoc._id.toString(),
                message: 'Weights successfully auto-tuned!',
                patterns: analysis,
                tuningLogId: tuningLog._id.toString(),
                userNotification
            };
        } catch (error) {
            console.error('Error during tuning consideration:', error);
            return {
                tuned: false,
                message: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }

    /**
     * Get current weights for an RFP or organization
     */
    private async getCurrentWeights(rfpId: string, organizationId: string): Promise<Weights> {
        try {
            // Try to get RFP-specific weights first
            let weights = await EvaluationWeights.findOne({
                rfpId: new mongoose.Types.ObjectId(rfpId)
            }).sort({ createdAt: -1 });

            // If none, get organization default
            if (!weights) {
                weights = await EvaluationWeights.findOne({
                    organizationId: new mongoose.Types.ObjectId(organizationId),
                    isDefault: true
                });
            }

            // If still none, use hardcoded defaults
            if (!weights) {
                return {
                    technical: 40,
                    price: 30,
                    delivery: 15,
                    vendor: 15
                };
            }

            return {
                technical: weights.technicalCompliance,
                price: weights.price,
                delivery: weights.deliverySupport,
                vendor: weights.vendorExperience
            };
        } catch (error) {
            console.error('Error getting current weights:', error);
            // Return defaults on error
            return { technical: 40, price: 30, delivery: 15, vendor: 15 };
        }
    }

    /**
     * Get current weights document (for ID reference)
     */
    private async getCurrentWeightsDoc(rfpId: string, organizationId: string) {
        let weights = await EvaluationWeights.findOne({
            rfpId: new mongoose.Types.ObjectId(rfpId)
        }).sort({ createdAt: -1 });

        if (!weights) {
            weights = await EvaluationWeights.findOne({
                organizationId: new mongoose.Types.ObjectId(organizationId),
                isDefault: true
            });
        }

        return weights;
    }

    /**
     * Get the last tuning for cooldown check
     */
    private async getLastTuningLog(organizationId: string): Promise<any> {
        return await PromptTuningLog.findOne({
            organizationId: new mongoose.Types.ObjectId(organizationId)
        }).sort({ adjustedAt: -1 });
    }

    /**
     * Check if cooldown has expired
     */
    private async checkCooldownExpired(lastTuningId: any): Promise<boolean> {
        const lastTuning = await PromptTuningLog.findById(lastTuningId);
        if (!lastTuning) return true;

        const daysSinceLastTuning = Math.floor((Date.now() - lastTuning.adjustedAt.getTime()) / (1000 * 60 * 60 * 24));
        return daysSinceLastTuning >= this.TUNING_COOLDOWN_DAYS;
    }

    /**
     * Generate user-friendly notification about tuning
     */
    private generateUserNotification(optimizedWeights: OptimizedWeights, patterns: any[], confidence: number): string {
        const topPattern = patterns.sort((a, b) => b.confidence - a.confidence)[0];

        return `
✨ AI Learning Update!

Based on your recent decisions, we've detected a pattern:
${topPattern.description}

We've automatically adjusted the evaluation weights to better match your priorities:
- ${optimizedWeights.technical}% Technical Compliance (was ${this.getDefaultWeight('technical')})
- ${optimizedWeights.price}% Price (was ${this.getDefaultWeight('price')})
- ${optimizedWeights.delivery}% Delivery (was ${this.getDefaultWeight('delivery')})
- ${optimizedWeights.vendor}% Vendor Experience (was ${this.getDefaultWeight('vendor')})

Confidence: ${confidence}%
${optimizedWeights.changeReasoning}

Future recommendations will use these updated weights. You can always reset to defaults.
    `.trim();
    }

    /**
     * Helper to get default weight
     */
    private getDefaultWeight(dimension: string): number {
        const defaults: Record<string, number> = {
            technical: 40,
            price: 30,
            delivery: 15,
            vendor: 15
        };
        return defaults[dimension] || 0;
    }
}
