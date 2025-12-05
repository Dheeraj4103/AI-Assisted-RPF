import { DimensionalScores } from './ScoringCalculator';

export interface EvaluationScores {
    quotationId: string;
    scores: DimensionalScores;
    finalScore: number;
    rank: number;
}

export interface Weights {
    technical: number;
    price: number;
    delivery: number;
    vendor: number;
}

export class WeightedMatrix {
    /**
     * Apply weights to dimensional scores and calculate final score
     */
    calculateFinalScores(
        evaluations: Array<{
            quotationId: string;
            scores: DimensionalScores;
        }>,
        weights: Weights
    ): EvaluationScores[] {
        // Validate weights
        const totalWeight = weights.technical + weights.price + weights.delivery + weights.vendor;
        if (totalWeight !== 100) {
            throw new Error(`Weights must sum to 100, got ${totalWeight}`);
        }

        // Convert weights to percentages (0-1)
        const normalizedWeights = {
            technical: weights.technical / 100,
            price: weights.price / 100,
            delivery: weights.delivery / 100,
            vendor: weights.vendor / 100
        };

        // Calculate final scores
        const scoredEvaluations = evaluations.map((evaluation) => ({
            quotationId: evaluation.quotationId,
            scores: evaluation.scores,
            finalScore: this.calculateWeightedScore(evaluation.scores, normalizedWeights)
        }));

        // Sort by final score (highest first) and assign ranks
        const rankedEvaluations = scoredEvaluations
            .sort((a, b) => b.finalScore - a.finalScore)
            .map((evaluation, index) => ({
                ...evaluation,
                rank: index + 1
            }));

        return rankedEvaluations;
    }

    /**
     * Calculate weighted score from dimensional scores
     */
    private calculateWeightedScore(
        scores: DimensionalScores,
        weights: { technical: number; price: number; delivery: number; vendor: number }
    ): number {
        const finalScore =
            scores.technical * weights.technical +
            scores.price * weights.price +
            scores.delivery * weights.delivery +
            scores.vendor * weights.vendor;

        return Math.round(finalScore * 100) / 100; // Round to 2 decimals
    }

    /**
     * Get scoring breakdown for display/explanation
     */
    getScoreBreakdown(
        scores: DimensionalScores,
        weights: Weights
    ): {
        technical: { score: number; weight: number; contribution: number };
        price: { score: number; weight: number; contribution: number };
        delivery: { score: number; weight: number; contribution: number };
        vendor: { score: number; weight: number; contribution: number };
        total: number;
    } {
        const normalizedWeights = {
            technical: weights.technical / 100,
            price: weights.price / 100,
            delivery: weights.delivery / 100,
            vendor: weights.vendor / 100
        };

        return {
            technical: {
                score: scores.technical,
                weight: weights.technical,
                contribution: Math.round(scores.technical * normalizedWeights.technical)
            },
            price: {
                score: scores.price,
                weight: weights.price,
                contribution: Math.round(scores.price * normalizedWeights.price)
            },
            delivery: {
                score: scores.delivery,
                weight: weights.delivery,
                contribution: Math.round(scores.delivery * normalizedWeights.delivery)
            },
            vendor: {
                score: scores.vendor,
                weight: weights.vendor,
                contribution: Math.round(scores.vendor * normalizedWeights.vendor)
            },
            total: this.calculateWeightedScore(scores, normalizedWeights)
        };
    }
}
