/**
 * Tile Management Module
 * Handles tile creation, deck generation, and tile utilities
 */

import { SUITS, WINDS, DRAGONS, TILE_TYPES } from './constants.js';

/**
 * Shuffle array in place (Fisher-Yates)
 */
export function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

/**
 * Create a single tile object
 */
export function createTile(type, suit, value, index, enhanced = false) {
    let id;

    if (type === TILE_TYPES.NUMBER) {
        id = `${suit}-${value}-${index}`;
    } else if (type === TILE_TYPES.WIND) {
        id = `wind-${value}-${index}`;
    } else if (type === TILE_TYPES.DRAGON) {
        id = `dragon-${value}-${index}`;
    }

    return {
        id,
        type,
        suit: suit || null,
        value,
        enhanced
    };
}

/**
 * Create a standard 136-tile Mahjong deck
 * Options: { shuffle: true, copies: 4 }
 */
export function createDeck(options = {}) {
    const { shuffle: doShuffle = true, copies = 4 } = options;
    const deck = [];

    // Suited tiles (dots, bamboo, chars)
    for (const suit of SUITS) {
        for (let value = 1; value <= 9; value++) {
            for (let i = 0; i < copies; i++) {
                deck.push(createTile(TILE_TYPES.NUMBER, suit, value, i));
            }
        }
    }

    // Wind tiles
    for (const wind of WINDS) {
        for (let i = 0; i < copies; i++) {
            deck.push(createTile(TILE_TYPES.WIND, null, wind, i));
        }
    }

    // Dragon tiles
    for (const dragon of DRAGONS) {
        for (let i = 0; i < copies; i++) {
            deck.push(createTile(TILE_TYPES.DRAGON, null, dragon, i));
        }
    }

    return doShuffle ? shuffle(deck) : deck;
}

/**
 * Create a unique key for a tile (for grouping/comparison)
 * Format: "type-suit-value" or "type-value" for honors
 */
export function tileKey(tile) {
    if (tile.type === TILE_TYPES.NUMBER) {
        return `${tile.type}-${tile.suit}-${tile.value}`;
    }
    return `${tile.type}-${tile.value}`;
}

/**
 * Check if two tiles are identical (same type, suit, and value)
 */
export function tilesMatch(tileA, tileB) {
    return tileA.type === tileB.type &&
           tileA.suit === tileB.suit &&
           tileA.value === tileB.value;
}

/**
 * Count how many tiles in a hand match a given tile
 */
export function countMatching(hand, tile) {
    return hand.filter(t => tilesMatch(t, tile)).length;
}

/**
 * Group tiles by their key
 * Returns: { key: [tile, tile, ...], ... }
 */
export function groupTilesByKey(tiles) {
    const groups = {};
    for (const tile of tiles) {
        const key = tileKey(tile);
        if (!groups[key]) {
            groups[key] = [];
        }
        groups[key].push(tile);
    }
    return groups;
}

/**
 * Get unique tile groups (for detecting hand types)
 * Returns array of groups sorted by count descending
 */
export function getTileGroups(tiles) {
    const groups = groupTilesByKey(tiles);
    return Object.values(groups).sort((a, b) => b.length - a.length);
}

/**
 * Draw tiles from a deck (modifies deck in place, returns drawn tiles)
 */
export function drawTilesFromDeck(deck, count) {
    const tiles = [];
    for (let i = 0; i < count && deck.length > 0; i++) {
        tiles.push(deck.pop());
    }
    return tiles;
}

/**
 * Get the numeric value of a tile for scoring
 * Number tiles: face value (1-9)
 * Wind/Dragon tiles: 10 points
 */
export function getTileValue(tile) {
    if (tile.type === TILE_TYPES.NUMBER) {
        return tile.value;
    }
    // Wind and Dragon tiles worth 10
    return 10;
}
