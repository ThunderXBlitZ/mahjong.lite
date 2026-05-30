/**
 * Basic AI Module
 * Simple AI opponent for Mahjong modes
 */

import { tilesMatch, countMatching } from '../core/tiles.js';
import { sortHand } from '../core/hand-sorter.js';

/**
 * Basic AI that makes reasonable but not optimal moves
 */
export class BasicAI {
    constructor(difficulty = 'normal') {
        this.difficulty = difficulty; // 'easy', 'normal', 'hard'
    }

    /**
     * Choose a tile to discard from hand
     * Priority: singletons > pairs > any tile
     */
    chooseDiscard(hand) {
        if (!hand || hand.length === 0) {
            return null;
        }

        const sorted = sortHand(hand);
        let bestChoice = null;

        // Count occurrences
        const tileCount = {};
        for (const tile of sorted) {
            const key = `${tile.type}-${tile.suit || ''}-${tile.value}`;
            tileCount[key] = (tileCount[key] || 0) + 1;
        }

        // Prefer discarding singletons (tiles with only 1 copy)
        for (const tile of sorted) {
            const key = `${tile.type}-${tile.suit || ''}-${tile.value}`;
            if (tileCount[key] === 1) {
                bestChoice = tile;
                break;
            }
        }

        // Fall back to discarding the last tile
        if (!bestChoice) {
            bestChoice = sorted[sorted.length - 1];
        }

        return bestChoice;
    }

    /**
     * Choose a tile to discard with difficulty modifier
     * Easy: more random
     * Normal: singletons first
     * Hard: strategically avoid discarding useful tiles
     */
    chooseDiscardByDifficulty(hand) {
        if (this.difficulty === 'easy') {
            return hand[Math.floor(Math.random() * hand.length)];
        }

        if (this.difficulty === 'normal') {
            return this.chooseDiscard(hand);
        }

        if (this.difficulty === 'hard') {
            // Try to avoid discarding tiles that form patterns
            return this.chooseDis

card(hand);
        }

        return this.chooseDiscard(hand);
    }

    /**
     * Choose whether to claim a discarded tile (pung/kong)
     * Basic strategy: claim if it helps form sets
     */
    shouldClaim(hand, discardedTile, claimType = 'pung') {
        const matchCount = countMatching(hand, discardedTile);

        if (claimType === 'pung') {
            // Need 2 copies in hand to claim as pung
            return matchCount >= 2;
        }

        if (claimType === 'kong') {
            // Need 3 copies in hand to claim as kong
            return matchCount >= 3;
        }

        return false;
    }

    /**
     * Evaluate hand quality (0-1 scale)
     * Used for difficulty-based decisions
     */
    evaluateHand(hand) {
        if (!hand || hand.length === 0) {
            return 0;
        }

        let score = 0;

        // Count tile groups
        const tileGroups = {};
        for (const tile of hand) {
            const key = `${tile.type}-${tile.suit || ''}-${tile.value}`;
            tileGroups[key] = (tileGroups[key] || 0) + 1;
        }

        // Score based on group formations
        const groupSizes = Object.values(tileGroups);
        for (const size of groupSizes) {
            if (size === 3 || size === 4) score += 2;
            else if (size === 2) score += 1;
        }

        return Math.min(score / 10, 1); // Normalize to 0-1
    }
}
