import { Pattern } from './PatternAnalyzer';
import { Weights } from '../evaluation/WeightedMatrix';

export interface WeightOptimizationInput {
    patterns: Pattern[];
    currentWeights: Weights;
    divergenceCount: number;
    tuningConfidence: number;
}

export interface OptimizedWeights extends Weights {
    changeReasoning: string;
    adjustments: {
        technical: number; // percentage change
        price: number;
        delivery: number;
        vendor: number;
    };
}

/**
 * WeightOptimizer - Calculates optimal weights based on detected patterns
 * Applies safeguards and bounds to prevent invalid adjustments
 */
export class WeightOptimizer {
    // Weight bounds to prevent excessive adjustments
    private readonly WEIGHT_BOUNDS = {
        technical: { min: 20, max: 70 },
        price: { min: 15, max: 50 },
        delivery: { min: 5, max: 40 },
        vendor: { min: 5, max: 40 }
    };

    /**
     * Calculate optimized weights based on patterns
     */
    calculateOptimizedWeights(input: WeightOptimizationInput): OptimizedWeights {
        try {
            // Validate preconditions
            if (input.divergenceCount < 5) {
                throw new Error('Need at least 5 divergences for tuning');
            }
            if (input.tuningConfidence < 65) {
                throw new Error('Confidence too low for tuning');
            }
            if (input.patterns.length === 0) {
                throw new Error('No patterns detected');
            }

            // Start with current weights
            let newWeights: Weights = { ...input.currentWeights };

            // Apply adjustments based on patterns
            const adjustments = this.calculateAdjustments(input.patterns, input.currentWeights);

            newWeights.technical = Math.max(
                this.WEIGHT_BOUNDS.technical.min,
                Math.min(this.WEIGHT_BOUNDS.technical.max, newWeights.technical + adjustments.technical)
            );

            newWeights.price = Math.max(
                this.WEIGHT_BOUNDS.price.min,
                Math.min(this.WEIGHT_BOUNDS.price.max, newWeights.price + adjustments.price)
            );

            newWeights.delivery = Math.max(
                this.WEIGHT_BOUNDS.delivery.min,
                Math.min(this.WEIGHT_BOUNDS.delivery.max, newWeights.delivery + adjustments.delivery)
            );

            newWeights.vendor = Math.max(
                this.WEIGHT_BOUNDS.vendor.min,
                Math.min(this.WEIGHT_BOUNDS.vendor.max, newWeights.vendor + adjustments.vendor)
            );

            // Normalize to sum to 100
            newWeights = this.normalizeWeights(newWeights);

            // Validate
            this.validateWeights(newWeights);

            // Calculate reasoning
            const changeReasoning = this.generateReasoningForChanges(input.patterns, adjustments);

            return {
                ...newWeights,
                changeReasoning,
                adjustments
            };
        } catch (error) {
            console.error('Error optimizing weights:', error);
            throw error;
        }
    }

    /**
     * Calculate weight adjustments based on patterns
     */
    private calculateAdjustments(
        patterns: Pattern[],
        _currentWeights: Weights
    ): { technical: number; price: number; delivery: number; vendor: number } {
        const adjustments = {
            technical: 0,
            price: 0,
            delivery: 0,
            vendor: 0
        };

        // Apply adjustments for each detected pattern
        patterns.forEach((pattern) => {
            // Adjustment amount based on confidence (scale 0-10)
            const adjustmentAmount = (pattern.confidence / 100) * 10;

            switch (pattern.dimension) {
                case 'Price':
                    // User wants lower price - increase price weight
                    adjustments.price += adjustmentAmount;
                    adjustments.technical -= adjustmentAmount * 0.5; // Slightly reduce others
                    break;

                case 'Delivery':
                    // User wants faster delivery - increase delivery weight
                    adjustments.delivery += adjustmentAmount;
                    adjustments.price -= adjustmentAmount * 0.5;
                    break;

                case 'Technical':
                    // User wants better quality - increase technical weight
                    adjustments.technical += adjustmentAmount;
                    adjustments.price -= adjustmentAmount * 0.3;
                    break;

                case 'Vendor':
                    // User wants proven vendors - increase vendor weight
                    adjustments.vendor += adjustmentAmount;
                    adjustments.price -= adjustmentAmount * 0.3;
                    break;
            }
        });

        return adjustments;
    }

    /**
     * Normalize weights to sum to 100
     */
    private normalizeWeights(weights: Weights): Weights {
        const sum = weights.technical + weights.price + weights.delivery + weights.vendor;
        const scale = 100 / sum;

        return {
            technical: Math.round(weights.technical * scale),
            price: Math.round(weights.price * scale),
            delivery: Math.round(weights.delivery * scale),
            vendor: Math.round(weights.vendor * scale)
        };
    }

    /**
     * Validate that weights are valid
     */
    private validateWeights(weights: Weights): void {
        const sum = weights.technical + weights.price + weights.delivery + weights.vendor;

        if (sum !== 100) {
            throw new Error(`Weights must sum to 100, got ${sum}`);
        }

        // Validate bounds
        if (weights.technical < this.WEIGHT_BOUNDS.technical.min || weights.technical > this.WEIGHT_BOUNDS.technical.max) {
            throw new Error(`Technical weight ${weights.technical} out of bounds [${this.WEIGHT_BOUNDS.technical.min}-${this.WEIGHT_BOUNDS.technical.max}]`);
        }

        if (weights.price < this.WEIGHT_BOUNDS.price.min || weights.price > this.WEIGHT_BOUNDS.price.max) {
            throw new Error(`Price weight ${weights.price} out of bounds [${this.WEIGHT_BOUNDS.price.min}-${this.WEIGHT_BOUNDS.price.max}]`);
        }

        if (weights.delivery < this.WEIGHT_BOUNDS.delivery.min || weights.delivery > this.WEIGHT_BOUNDS.delivery.max) {
            throw new Error(`Delivery weight ${weights.delivery} out of bounds [${this.WEIGHT_BOUNDS.delivery.min}-${this.WEIGHT_BOUNDS.delivery.max}]`);
        }

        if (weights.vendor < this.WEIGHT_BOUNDS.vendor.min || weights.vendor > this.WEIGHT_BOUNDS.vendor.max) {
            throw new Error(`Vendor weight ${weights.vendor} out of bounds [${this.WEIGHT_BOUNDS.vendor.min}-${this.WEIGHT_BOUNDS.vendor.max}]`);
        }
    }

    /**
     * Generate human-readable reasoning for weight changes
     */
    private generateReasoningForChanges(patterns: Pattern[], adjustments: any): string {
        const changes: string[] = [];

        if (adjustments.technical !== 0) {
            const direction = adjustments.technical > 0 ? 'increased' : 'decreased';
            changes.push(`Technical compliance weight ${direction} by ${Math.abs(adjustments.technical).toFixed(1)}`);
        }

        if (adjustments.price !== 0) {
            const direction = adjustments.price > 0 ? 'increased' : 'decreased';
            changes.push(`Price weight ${direction} by ${Math.abs(adjustments.price).toFixed(1)}`);
        }

        if (adjustments.delivery !== 0) {
            const direction = adjustments.delivery > 0 ? 'increased' : 'decreased';
            changes.push(`Delivery weight ${direction} by ${Math.abs(adjustments.delivery).toFixed(1)}`);
        }

        if (adjustments.vendor !== 0) {
            const direction = adjustments.vendor > 0 ? 'increased' : 'decreased';
            changes.push(`Vendor experience weight ${direction} by ${Math.abs(adjustments.vendor).toFixed(1)}`);
        }

        const patternSummary = patterns.map((p) => `${p.description} (${p.confidence}%)`).join(', ');

        return `Based on patterns: ${patternSummary}. Adjustments: ${changes.join('; ')}.`;
    }

    /**
     * Check if weight change is significant enough to apply
     */
    isSignificantChange(oldWeights: Weights, newWeights: Weights, threshold: number = 5): boolean {
        const changes = {
            technical: Math.abs(oldWeights.technical - newWeights.technical),
            price: Math.abs(oldWeights.price - newWeights.price),
            delivery: Math.abs(oldWeights.delivery - newWeights.delivery),
            vendor: Math.abs(oldWeights.vendor - newWeights.vendor)
        };

        return Object.values(changes).some((change) => change >= threshold);
    }
}
