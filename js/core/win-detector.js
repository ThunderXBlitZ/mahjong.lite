/**
 * Win Detection Module
 * Detects valid 14-tile Mahjong winning hands
 */

import { tilesMatch } from './tiles.js';
import { sortHand } from './hand-sorter.js';

/**
 * Check if a hand can form a winning Mahjong (14-tile hand with revealed sets)
 * hand: array of tiles (player hand)
 * revealedSets: array of tile arrays (sets already claimed/melded)
 * Returns: true if hand can form 4 sets + 1 pair
 */
export function canMahjong(hand, revealedSets = []) {
    const totalTiles = hand.length + revealedSets.flat().length;

    // Must have exactly 14 tiles
    if (totalTiles !== 14) {
        return false;
    }

    // Calculate how many sets still needed
    const setsNeeded = 4 - revealedSets.length;

    // Try to form remaining sets + 1 pair from hand
    return canFormSetsAndPair(sortHand([...hand]), setsNeeded);
}

/**
 * Recursive function to check if tiles can form N sets + 1 pair
 * tiles: sorted array of tiles
 * setsNeeded: number of sets (pung/kong/chow) still needed
 * Returns: true if formation is possible
 */
export function canFormSetsAndPair(tiles, setsNeeded) {
    // Base case: all tiles used
    if (tiles.length === 0 && setsNeeded === 0) {
        return true;
    }

    // Base case: exactly 2 tiles left and no sets needed - they must form a pair
    if (tiles.length === 2 && setsNeeded === 0) {
        return tilesMatch(tiles[0], tiles[1]);
    }

    // Invalid state: not enough tiles or too many sets needed
    if (tiles.length < 2) {
        return false;
    }

    // Try to form a pair with first two tiles
    if (tilesMatch(tiles[0], tiles[1])) {
        const remaining = tiles.slice(2);
        if (canFormSetsAndPair(remaining, setsNeeded)) {
            return true;
        }
    }

    // Try to form a pung (3 identical) with first tile
    if (tiles.length >= 3 &&
        tilesMatch(tiles[0], tiles[1]) &&
        tilesMatch(tiles[1], tiles[2]) &&
        setsNeeded > 0) {
        const remaining = tiles.slice(3);
        if (canFormSetsAndPair(remaining, setsNeeded - 1)) {
            return true;
        }
    }

    // Try to form a chow (sequence) with first tile
    if (tiles.length >= 3 && setsNeeded > 0) {
        const first = tiles[0];

        // Only number tiles can form chows
        if (typeof first.value === 'number') {
            // Find second and third tiles of the sequence
            const secondIdx = tiles.findIndex(
                t => t.suit === first.suit && t.value === first.value + 1
            );
            const thirdIdx = tiles.findIndex(
                t => t.suit === first.suit && t.value === first.value + 2
            );

            if (secondIdx !== -1 && thirdIdx !== -1) {
                // Remove the three tiles used in the chow
                const remaining = tiles.filter(
                    (_, i) => i !== 0 && i !== secondIdx && i !== thirdIdx
                );
                if (canFormSetsAndPair(remaining, setsNeeded - 1)) {
                    return true;
                }
            }
        }
    }

    return false;
}

/**
 * Check if a hand is already a complete winning hand (all 14 tiles)
 * This is used when checking if a hand in hand (not revealed) is winning
 * Assumes all 14 tiles are in hand, no revealed sets
 */
export function isWinningHand(hand) {
    if (hand.length !== 14) {
        return false;
    }
    return canFormSetsAndPair(sortHand([...hand]), 4);
}
