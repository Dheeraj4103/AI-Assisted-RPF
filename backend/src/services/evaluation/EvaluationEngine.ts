import { ScoringCalculator, DimensionalScores } from './ScoringCalculator';
import { WeightedMatrix, Weights } from './WeightedMatrix';
import { IRFP } from '../../models/RFP';
import { IQuotation } from '../../models/Quotation';
import { EvaluationResult } from '../../models/EvaluationResult';

export interface EvaluationOutput {
    rfpId: string;
    evaluationRoundNumber: number;
    results: Array<{
        quotationId: string;
        scores: DimensionalScores;
        finalScore: number;
        rank: number;
        reasoning: string;
    }>;
    topRecommendation: {
        quotationId: string;
        finalScore: number;
        rank: number;
    };
    timestamp: Date;
}

export class EvaluationEngine {
    private scoringCalculator: ScoringCalculator;
    private weightedMatrix: WeightedMatrix;

    constructor(apiKey: string) {
        this.scoringCalculator = new ScoringCalculator(apiKey);
        this.weightedMatrix = new WeightedMatrix();
    }

    /**
     * Main evaluation orchestration
     */
    async evaluateQuotations(
        rfp: IRFP,
        quotations: IQuotation[],
        weights: Weights,
        evaluationRoundNumber: number = 1,
        vendorRatings: Map<string, number>
    ): Promise<EvaluationOutput> {
        try {
            // Step 1: Score each quotation on all dimensions
            const scoredQuotations = await Promise.all(
                quotations.map(async (quotation) => {
                    const vendorRating = vendorRatings.get(quotation.vendorId.toString()) || 3.0;
                    const { scores, reasoning } = await this.scoringCalculator.scoreAll(
                        rfp,
                        quotation,
                        vendorRating
                    );

                    return {
                        quotationId: quotation._id.toString(),
                        scores,
                        reasoning
                    };
                })
            );

            // Step 2: Apply weights and rank
            const rankedQuotations = this.weightedMatrix.calculateFinalScores(
                scoredQuotations.map((q) => ({
                    quotationId: q.quotationId,
                    scores: q.scores
                })),
                weights
            );

            // Step 3: Create output with full details
            const results = rankedQuotations.map((ranked) => {
                const scored = scoredQuotations.find((q) => q.quotationId === ranked.quotationId)!;
                return {
                    quotationId: ranked.quotationId,
                    scores: ranked.scores,
                    finalScore: ranked.finalScore,
                    rank: ranked.rank,
                    reasoning: scored.reasoning
                };
            });

            // Step 4: Identify top recommendation
            const topRecommendation = results[0];

            return {
                rfpId: rfp._id.toString(),
                evaluationRoundNumber,
                results,
                topRecommendation: {
                    quotationId: topRecommendation.quotationId,
                    finalScore: topRecommendation.finalScore,
                    rank: topRecommendation.rank
                },
                timestamp: new Date()
            };
        } catch (error) {
            console.error('Error during evaluation:', error);
            throw error;
        }
    }

    /**
     * Save evaluation results to database
     */
    async saveEvaluationResults(
        evaluation: EvaluationOutput,
        weights: Weights
    ): Promise<void> {
        try {
            await Promise.all(
                evaluation.results.map((result) =>
                    EvaluationResult.create({
                        rfpId: evaluation.rfpId,
                        quotationId: result.quotationId,
                        evaluationRoundNumber: evaluation.evaluationRoundNumber,
                        scores: {
                            technical: result.scores.technical,
                            price: result.scores.price,
                            delivery: result.scores.delivery,
                            vendor: result.scores.vendor
                        },
                        finalScore: result.finalScore,
                        rank: result.rank,
                        reasoning: result.reasoning,
                        weights: {
                            technical: weights.technical,
                            price: weights.price,
                            delivery: weights.delivery,
                            vendor: weights.vendor
                        }
                    })
                )
            );
        } catch (error) {
            console.error('Error saving evaluation results:', error);
            throw error;
        }
    }

    /**
     * Get the recommendation explanation
     */
    getRecommendationExplanation(evaluation: EvaluationOutput): string {
        const topResult = evaluation.results[0];
        const runner = evaluation.results[1];

        const explanation = `
Top Recommendation: Quotation ${topResult.quotationId}
Final Score: ${topResult.finalScore}/100
${topResult.reasoning}

${runner ? `Runner-up: Quotation ${runner.quotationId} (${runner.finalScore}/100)` : 'No runner-up available.'}
    `.trim();

        return explanation;
    }
}
