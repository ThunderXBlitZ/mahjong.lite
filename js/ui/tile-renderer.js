/**
 * Tile Rendering Module
 * Renders individual tiles to HTML with styling
 */

import { SUIT_SYMBOLS, DRAGON_SYMBOLS, TILE_TYPES } from '../core/constants.js';

/**
 * Render styles/themes for tiles
 */
export const TILE_STYLES = {
    STANDARD: 'standard',
    SIMPLE: 'simple',
    HIDDEN: 'hidden'
};

/**
 * Create HTML element for a tile
 * Options:
 *   - hidden: bool (show back of tile)
 *   - selected: bool (add selected class)
 *   - enhanced: bool (add enhanced class)
 *   - style: string (CSS class prefix)
 *   - clickable: bool (add data-clickable)
 */
export function renderTile(tile, options = {}) {
    const {
        hidden = false,
        selected = false,
        enhanced = false,
        style = TILE_STYLES.STANDARD,
        clickable = true
    } = options;

    const div = document.createElement('div');
    div.className = 'tile';

    // Add style class
    if (style && style !== TILE_STYLES.STANDARD) {
        div.classList.add(`tile-${style}`);
    }

    // Add state classes
    if (selected) div.classList.add('selected');
    if (enhanced) div.classList.add('enhanced');
    if (clickable) div.classList.add('clickable');

    // Store tile id
    div.dataset.tileId = tile.id;

    if (hidden) {
        div.classList.add('tile-hidden');
        div.innerHTML = '<span class="tile-back">🀄</span>';
    } else {
        // Render visible tile
        div.innerHTML = renderTileContent(tile);

        // Add color class based on tile type
        const colorClass = getTileColorClass(tile);
        if (colorClass) {
            div.classList.add(colorClass);
        }
    }

    return div;
}

/**
 * Create HTML content for a visible tile
 */
function renderTileContent(tile) {
    if (tile.type === TILE_TYPES.NUMBER) {
        return `
            <span class="tile-suit">${tile.suit.charAt(0).toUpperCase()}</span>
            <span class="tile-value tile-${tile.suit}">${tile.value}</span>
            <span class="tile-symbol tile-${tile.suit}">${SUIT_SYMBOLS[tile.suit]}</span>
        `;
    } else if (tile.type === TILE_TYPES.WIND) {
        return `
            <span class="tile-suit">Wind</span>
            <span class="tile-value tile-wind">${tile.value}</span>
            <span class="tile-symbol tile-wind">風</span>
        `;
    } else if (tile.type === TILE_TYPES.DRAGON) {
        return `
            <span class="tile-suit">Dragon</span>
            <span class="tile-value tile-dragon">${tile.value}</span>
            <span class="tile-symbol tile-dragon">${DRAGON_SYMBOLS[tile.value]}</span>
        `;
    }
    return '';
}

/**
 * Get CSS color class for a tile
 */
function getTileColorClass(tile) {
    if (tile.type === TILE_TYPES.NUMBER) {
        return `tile-${tile.suit}`;
    } else if (tile.type === TILE_TYPES.WIND) {
        return 'tile-wind';
    } else if (tile.type === TILE_TYPES.DRAGON) {
        return 'tile-dragon';
    }
    return null;
}

/**
 * Update tile DOM element to reflect selection state
 */
export function updateTileSelection(tileElement, selected) {
    if (selected) {
        tileElement.classList.add('selected');
    } else {
        tileElement.classList.remove('selected');
    }
}

/**
 * Update tile DOM element to reflect enhanced state
 */
export function updateTileEnhanced(tileElement, enhanced) {
    if (enhanced) {
        tileElement.classList.add('enhanced');
    } else {
        tileElement.classList.remove('enhanced');
    }
}

/**
 * Create a hidden tile placeholder (for opponent/wall display)
 */
export function createHiddenTile(style = TILE_STYLES.STANDARD) {
    const div = document.createElement('div');
    div.className = 'tile tile-hidden';
    if (style && style !== TILE_STYLES.STANDARD) {
        div.classList.add(`tile-${style}`);
    }
    div.innerHTML = '<span class="tile-back">🀄</span>';
    return div;
}
