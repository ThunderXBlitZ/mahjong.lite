/**
 * Core Mahjong Game Constants
 * Shared across all game modes
 */

// Tile Suits
export const SUITS = ['dots', 'bamboo', 'chars'];

export const SUIT_SYMBOLS = {
    dots: '●',
    bamboo: '║',
    chars: '字'
};

// Honor Tiles
export const WINDS = ['E', 'S', 'W', 'N'];
export const DRAGONS = ['R', 'G', 'W'];

// Hand Type Identifiers
export const HAND_TYPES = {
    PAIR: 'pair',
    PUNG: 'pung',
    KONG: 'kong',
    CHOW: 'chow',
    TWO_PAIR: 'twoPair',
    PUNG_PAIR: 'pungPair',
    ALL_PUNGS: 'allPungs',
    FULL_HOUSE: 'fullHouse'
};

// Hand Type Names (for UI display)
export const HAND_NAMES = {
    pair: 'Pair',
    pung: 'Pung (3 same)',
    kong: 'Kong (4 same)',
    chow: 'Chow (sequence)',
    twoPair: 'Two Pairs',
    pungPair: 'Pung + Pair',
    allPungs: 'All Pungs',
    fullHouse: 'Full House'
};

// Base hand scores: [chips, mult]
export const HAND_SCORES = {
    pair: [10, 1],
    pung: [30, 2],
    kong: [60, 3],
    chow: [25, 1.5],
    twoPair: [25, 2],
    pungPair: [50, 3],
    allPungs: [100, 5],
    fullHouse: [80, 4]
};

// Tile type identifiers
export const TILE_TYPES = {
    NUMBER: 'number',
    WIND: 'wind',
    DRAGON: 'dragon'
};

// Dragon display symbols
export const DRAGON_SYMBOLS = {
    R: '中',
    G: '發',
    W: '白'
};
