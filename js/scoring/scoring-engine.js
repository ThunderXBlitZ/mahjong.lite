/**
 * Base Scoring Engine
 * Abstract interface for game-mode-specific scoring systems
 */

import { HAND_SCORES, HAND_NAMES } from '../core/constants.js';
import { getTileValue } from '../core/tiles.js';

/**
 * Base ScoringEngine class
 * Subclasses should override calculateScore method
 */
export class ScoringEngine {
    constructor() {
        this.handScores = HAND_SCORES;
        this.handNames = HAND_NAMES;
    }

    /**
     * Calculate score for a hand
     * Should be implemented by subclasses
     */
    calculateScore(tiles, handType, context = {}) {
        throw new Error('calculateScore must be implemented by subclass');
    }

    /**
     * Get display name for a hand type
     */
    getHandName(handType) {
        return this.handNames[handType] || 'Unknown';
    }

    /**
     * Get base score for a hand type
     * Returns { chips, mult }
     */
    getBaseScore(handType) {
        const score = this.handScores[handType];
        if (!score) {
            return { chips: 0, mult: 0 };
        }
        return { chips: score[0], mult: score[1] };
    }

    /**
     * Get tile values sum for a hand
     */
    getTileValuesSum(tiles) {
        return tiles.reduce((sum, tile) => sum + getTileValue(tile), 0);
    }

    /**
     * Calculate base score with tile values added
     */
    calculateBaseScore(tiles, handType, levelModifier = 0) {
        const base = this.getBaseScore(handType);

        const score = {
            chips: base.chips + (levelModifier * 10),
            mult: base.mult + (levelModifier * 0.5)
        };

        // Add tile values
        const tileValues = this.getTileValuesSum(tiles);
        score.chips += tileValues;

        // Add enhanced tile bonus
        const enhancedCount = tiles.filter(t => t.enhanced).length;
        score.chips += enhancedCount * 20;

        return score;
    }

    /**
     * Format score for display
     */
    formatScore(score) {
        return {
            chips: Math.floor(score.chips),
            mult: Math.round(score.mult * 10) / 10,
            total: Math.floor(score.chips * score.mult)
        };
    }
}

/**
 * Simple Scoring Engine (used by Versus and basic modes)
 * No special effects, just base scores
 */
export class SimpleScoringEngine extends ScoringEngine {
    calculateScore(tiles, handType, context = {}) {
        const score = this.getBaseScore(handType);

        // Add tile values
        const tileValues = this.getTileValuesSum(tiles);
        score.chips += tileValues;

        return this.formatScore(score);
    }
}
