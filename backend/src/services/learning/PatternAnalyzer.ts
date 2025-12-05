import { IEvaluationFeedback } from '../../models/EvaluationFeedback';

export interface Pattern {
    dimension: string;
    description: string;
    confidence: number; // 0-100
    evidenceCount: number;
    examples: string[];
}

export interface PatternAnalysisResult {
    patterns: Pattern[];
    overallConfidence: number; // 0-100
    totalDivergences: number;
    recommendation: string;
}

/**
 * PatternAnalyzer - Detects patterns in user feedback
 * Identifies what dimensions users prioritize based on their decisions
 */
export class PatternAnalyzer {
    /**
     * Analyze divergences to find patterns
     */
    async analyzeFeedback(divergences: IEvaluationFeedback[]): Promise<PatternAnalysisResult> {
        try {
            if (divergences.length === 0) {
                return {
                    patterns: [],
                    overallConfidence: 0,
                    totalDivergences: 0,
                    recommendation: 'Not enough data for analysis'
                };
            }

            const patterns: Pattern[] = [];

            // Pattern 1: Cost sensitivity - user prefers cheaper options
            const costPattern = await this.detectCostSensitivity(divergences);
            if (costPattern.confidence > 0) patterns.push(costPattern);

            // Pattern 2: Speed priority - user prefers faster delivery
            const speedPattern = await this.detectSpeedPriority(divergences);
            if (speedPattern.confidence > 0) patterns.push(speedPattern);

            // Pattern 3: Quality focus - user prefers higher specs/ratings
            const qualityPattern = await this.detectQualityFocus(divergences);
            if (qualityPattern.confidence > 0) patterns.push(qualityPattern);

            // Pattern 4: Vendor loyalty - user prefers familiar vendors
            const vendorPattern = await this.detectVendorLoyalty(divergences);
            if (vendorPattern.confidence > 0) patterns.push(vendorPattern);

            // Calculate overall confidence
            const overallConfidence =
                patterns.length > 0
                    ? patterns.reduce((sum, p) => sum + p.confidence, 0) / patterns.length
                    : 0;

            // Generate recommendation
            const recommendation = this.generateRecommendation(patterns, divergences.length);

            return {
                patterns,
                overallConfidence: Math.round(overallConfidence),
                totalDivergences: divergences.length,
                recommendation
            };
        } catch (error) {
            console.error('Error analyzing patterns:', error);
            throw error;
        }
    }

    /**
     * Detect cost sensitivity pattern
     */
    private async detectCostSensitivity(divergences: IEvaluationFeedback[]): Promise<Pattern> {
        const costPreferenceCount = divergences.filter((fb) => {
            // If user selected cheaper option, that's cost sensitive
            return fb.userSelectedScore < fb.aiRecommendedScore && fb.userFeedback.toLowerCase().includes('price');
        }).length;

        const confidence = (costPreferenceCount / divergences.length) * 100;

        return {
            dimension: 'Price',
            description: 'User consistently prefers cost-effective solutions',
            confidence: Math.round(Math.max(0, confidence)),
            evidenceCount: costPreferenceCount,
            examples: [
                'Selected cheaper option over better specs',
                'Prioritized price in feedback comments',
                'Chose vendor with lower cost'
            ]
        };
    }

    /**
     * Detect speed priority pattern
     */
    private async detectSpeedPriority(divergences: IEvaluationFeedback[]): Promise<Pattern> {
        const speedPreferenceCount = divergences.filter((fb) => {
            // If user feedback mentions speed/delivery and their choice was faster
            return (
                fb.userFeedback.toLowerCase().includes('speed') ||
                fb.userFeedback.toLowerCase().includes('delivery') ||
                fb.userFeedback.toLowerCase().includes('fast')
            );
        }).length;

        const confidence = (speedPreferenceCount / divergences.length) * 100;

        return {
            dimension: 'Delivery',
            description: 'User prioritizes fast delivery times',
            confidence: Math.round(Math.max(0, confidence)),
            evidenceCount: speedPreferenceCount,
            examples: [
                'Selected faster delivery option',
                'Explicitly requested speed priority',
                'Chose quick turnaround despite other trade-offs'
            ]
        };
    }

    /**
     * Detect quality focus pattern
     */
    private async detectQualityFocus(divergences: IEvaluationFeedback[]): Promise<Pattern> {
        const qualityPreferenceCount = divergences.filter((fb) => {
            // If user selected higher score option, they prefer quality
            return (
                fb.userSelectedScore > fb.aiRecommendedScore &&
                (fb.userFeedback.toLowerCase().includes('quality') ||
                    fb.userFeedback.toLowerCase().includes('spec') ||
                    fb.userFeedback.toLowerCase().includes('warranty'))
            );
        }).length;

        const confidence = (qualityPreferenceCount / divergences.length) * 100;

        return {
            dimension: 'Technical',
            description: 'User prioritizes quality and specifications',
            confidence: Math.round(Math.max(0, confidence)),
            evidenceCount: qualityPreferenceCount,
            examples: [
                'Selected option with better specifications',
                'Chose vendor with higher warranty',
                'Prioritized quality over cost'
            ]
        };
    }

    /**
     * Detect vendor loyalty pattern
     */
    private async detectVendorLoyalty(divergences: IEvaluationFeedback[]): Promise<Pattern> {
        const vendorPreferenceCount = divergences.filter((fb) => {
            // If user's selections come from same vendors repeatedly
            return fb.userFeedback.toLowerCase().includes('vendor') || fb.userFeedback.toLowerCase().includes('experience');
        }).length;

        const confidence = (vendorPreferenceCount / divergences.length) * 100;

        return {
            dimension: 'Vendor',
            description: 'User prefers established vendors with proven track record',
            confidence: Math.round(Math.max(0, confidence)),
            evidenceCount: vendorPreferenceCount,
            examples: [
                'Consistently chose familiar vendors',
                'Prioritized vendor experience',
                'Selected based on past relationship'
            ]
        };
    }

    /**
     * Generate recommendation based on patterns
     */
    private generateRecommendation(patterns: Pattern[], totalDivergences: number): string {
        if (patterns.length === 0) {
            return 'Not enough pattern evidence to recommend weight changes';
        }

        if (totalDivergences < 5) {
            return `Only ${totalDivergences} divergences detected. Need 5+ for reliable tuning.`;
        }

        const topPattern = patterns.sort((a, b) => b.confidence - a.confidence)[0];

        return `Strong pattern detected: ${topPattern.description} (${topPattern.confidence}% confidence). Recommend increasing ${topPattern.dimension} weight.`;
    }

    /**
     * Calculate confidence for tuning
     */
    calculateTuningConfidence(patterns: Pattern[], divergenceCount: number): number {
        if (divergenceCount < 5) return 0; // Minimum threshold
        if (patterns.length === 0) return 0; // No patterns

        // Average pattern confidence, weighted by divergence count
        const baseConfidence = patterns.reduce((sum, p) => sum + p.confidence, 0) / patterns.length;
        const divergenceBonus = Math.min(15, (divergenceCount - 5) * 2); // Bonus for more data

        return Math.round(Math.min(100, baseConfidence + divergenceBonus));
    }
}
