/**
 * Hand Sorting Module
 * Sorts tiles for display and validation
 */

import { TILE_TYPES } from './constants.js';

/**
 * Sort hand tiles by suit and value
 * Order: numbered suits (dots, bamboo, chars by 1-9), winds (E,S,W,N), dragons (R,G,W)
 */
export function sortHand(tiles) {
    return [...tiles].sort((a, b) => {
        // Type priority: number < wind < dragon
        const typeOrder = { [TILE_TYPES.NUMBER]: 0, [TILE_TYPES.WIND]: 1, [TILE_TYPES.DRAGON]: 2 };
        const typeA = typeOrder[a.type];
        const typeB = typeOrder[b.type];

        if (typeA !== typeB) {
            return typeA - typeB;
        }

        // Within number tiles: sort by suit (dots, bamboo, chars)
        if (a.type === TILE_TYPES.NUMBER) {
            const suitOrder = { dots: 0, bamboo: 1, chars: 2 };
            const suitA = suitOrder[a.suit];
            const suitB = suitOrder[b.suit];

            if (suitA !== suitB) {
                return suitA - suitB;
            }

            // Same suit: sort by value
            return a.value - b.value;
        }

        // Within wind tiles: sort by order E, S, W, N
        if (a.type === TILE_TYPES.WIND) {
            const windOrder = { E: 0, S: 1, W: 2, N: 3 };
            return windOrder[a.value] - windOrder[b.value];
        }

        // Within dragon tiles: sort by order R, G, W
        if (a.type === TILE_TYPES.DRAGON) {
            const dragonOrder = { R: 0, G: 1, W: 2 };
            return dragonOrder[a.value] - dragonOrder[b.value];
        }

        return 0;
    });
}
