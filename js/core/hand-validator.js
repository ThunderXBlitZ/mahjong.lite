/**
 * Hand Validation Module
 * Detects hand types and validates tile combinations
 */

import { TILE_TYPES, HAND_TYPES } from './constants.js';
import { getTileGroups, tilesMatch } from './tiles.js';

/**
 * Detect hand type from a selection of tiles
 * Returns hand type constant or null if not a valid hand
 */
export function detectHand(tiles) {
    if (!tiles || tiles.length < 2) {
        return null;
    }

    // 2 tiles: Pair
    if (tiles.length === 2) {
        if (isPair(tiles)) {
            return HAND_TYPES.PAIR;
        }
    }

    // 3 tiles: Pung or Chow
    if (tiles.length === 3) {
        if (isPung(tiles)) {
            return HAND_TYPES.PUNG;
        }
        if (isChow(tiles)) {
            return HAND_TYPES.CHOW;
        }
    }

    // 4 tiles: Kong or Two Pairs
    if (tiles.length === 4) {
        if (isKong(tiles)) {
            return HAND_TYPES.KONG;
        }
        if (isTwoPair(tiles)) {
            return HAND_TYPES.TWO_PAIR;
        }
    }

    // 5 tiles: Pung + Pair
    if (tiles.length === 5) {
        if (isPungPair(tiles)) {
            return HAND_TYPES.PUNG_PAIR;
        }
    }

    // 6 tiles: All Pungs (two pungs)
    if (tiles.length === 6) {
        if (isAllPungs(tiles)) {
            return HAND_TYPES.ALL_PUNGS;
        }
    }

    // 7 tiles: Full House (two pungs + one pair)
    if (tiles.length === 7) {
        if (isFullHouse(tiles)) {
            return HAND_TYPES.FULL_HOUSE;
        }
    }

    return null;
}

/**
 * Check if tiles form a Pair (2 identical tiles)
 */
export function isPair(tiles) {
    if (tiles.length !== 2) {
        return false;
    }
    return tilesMatch(tiles[0], tiles[1]);
}

/**
 * Check if tiles form a Pung (3 identical tiles)
 */
export function isPung(tiles) {
    if (tiles.length !== 3) {
        return false;
    }
    return tilesMatch(tiles[0], tiles[1]) && tilesMatch(tiles[1], tiles[2]);
}

/**
 * Check if tiles form a Kong (4 identical tiles)
 */
export function isKong(tiles) {
    if (tiles.length !== 4) {
        return false;
    }
    return tilesMatch(tiles[0], tiles[1]) &&
           tilesMatch(tiles[1], tiles[2]) &&
           tilesMatch(tiles[2], tiles[3]);
}

/**
 * Check if tiles form a Chow (3 consecutive number tiles of same suit)
 */
export function isChow(tiles) {
    if (tiles.length !== 3) {
        return false;
    }

    // All must be number type tiles
    if (!tiles.every(t => t.type === TILE_TYPES.NUMBER)) {
        return false;
    }

    // All must be same suit
    if (!tiles.every(t => t.suit === tiles[0].suit)) {
        return false;
    }

    // Values must be consecutive
    const values = tiles.map(t => t.value).sort((a, b) => a - b);
    return values[1] === values[0] + 1 && values[2] === values[1] + 1;
}

/**
 * Check if tiles form Two Pairs (2 + 2 identical tiles)
 */
export function isTwoPair(tiles) {
    if (tiles.length !== 4) {
        return false;
    }

    const groups = getTileGroups(tiles);
    return groups.length === 2 && groups.every(g => g.length === 2);
}

/**
 * Check if tiles form Pung + Pair (3 + 2 identical tiles)
 */
export function isPungPair(tiles) {
    if (tiles.length !== 5) {
        return false;
    }

    const groups = getTileGroups(tiles);
    if (groups.length !== 2) {
        return false;
    }

    // Should have one group of 3 and one group of 2
    return (groups[0].length === 3 && groups[1].length === 2);
}

/**
 * Check if tiles form All Pungs (two groups of 3 identical tiles)
 */
export function isAllPungs(tiles) {
    if (tiles.length !== 6) {
        return false;
    }

    const groups = getTileGroups(tiles);
    return groups.length === 2 && groups.every(g => g.length === 3);
}

/**
 * Check if tiles form Full House (2 pungs + 1 pair, or pung + 2 pairs)
 * Specifically: 3 + 3 + 1 arrangement that matches one of:
 *   - Pung, Pung, Pair (3-3-1)
 *   - Pung, Pair, Pair (3-2-2)
 */
export function isFullHouse(tiles) {
    if (tiles.length !== 7) {
        return false;
    }

    const groups = getTileGroups(tiles);

    // Must have exactly 3 groups
    if (groups.length !== 3) {
        return false;
    }

    // Check patterns: [3, 3, 1] or [3, 2, 2]
    const lengths = groups.map(g => g.length).sort((a, b) => b - a);

    return (lengths[0] === 3 && lengths[1] === 2 && lengths[2] === 2);
}

/**
 * Get all valid hand types that can be formed from tiles
 * Useful for checking if any subset forms a valid hand
 */
export function getValidHandTypes(tiles) {
    const validTypes = [];

    if (isPair(tiles)) validTypes.push(HAND_TYPES.PAIR);
    if (isPung(tiles)) validTypes.push(HAND_TYPES.PUNG);
    if (isKong(tiles)) validTypes.push(HAND_TYPES.KONG);
    if (isChow(tiles)) validTypes.push(HAND_TYPES.CHOW);
    if (isTwoPair(tiles)) validTypes.push(HAND_TYPES.TWO_PAIR);
    if (isPungPair(tiles)) validTypes.push(HAND_TYPES.PUNG_PAIR);
    if (isAllPungs(tiles)) validTypes.push(HAND_TYPES.ALL_PUNGS);
    if (isFullHouse(tiles)) validTypes.push(HAND_TYPES.FULL_HOUSE);

    return validTypes;
}
