/**
 * Hand Rendering Module
 * Renders and manages hand tile display with selection
 */

import { renderTile, updateTileSelection, TILE_STYLES } from './tile-renderer.js';

/**
 * Render a complete hand of tiles to a container
 * Options:
 *   - selectedIndices: Set of indices that are selected
 *   - onTileClick: callback(index, tile)
 *   - hidden: bool (show tiles face-down)
 *   - style: CSS style
 */
export function renderHand(tiles, container, options = {}) {
    const {
        selectedIndices = new Set(),
        onTileClick = null,
        hidden = false,
        style = TILE_STYLES.STANDARD
    } = options;

    container.innerHTML = '';

    tiles.forEach((tile, index) => {
        const isSelected = selectedIndices.has(index);
        const tileEl = renderTile(tile, {
            hidden,
            selected: isSelected,
            style,
            clickable: !hidden && typeof onTileClick === 'function'
        });

        // Store index for later reference
        tileEl.dataset.index = index;

        // Add click handler if provided
        if (typeof onTileClick === 'function' && !hidden) {
            tileEl.addEventListener('click', (e) => {
                e.stopPropagation();
                onTileClick(index, tile);
            });
        }

        container.appendChild(tileEl);
    });
}

/**
 * Update tile selection state in container without re-rendering
 * More efficient than re-rendering entire hand
 */
export function updateHandSelection(container, selectedIndices) {
    const tileElements = container.querySelectorAll('.tile');

    tileElements.forEach((el, index) => {
        const isSelected = selectedIndices.has(index);
        updateTileSelection(el, isSelected);
    });
}

/**
 * Get currently selected tile indices from container
 */
export function getSelectedIndices(container) {
    const indices = new Set();
    const selectedElements = container.querySelectorAll('.tile.selected');

    selectedElements.forEach(el => {
        const index = parseInt(el.dataset.index, 10);
        if (!isNaN(index)) {
            indices.add(index);
        }
    });

    return indices;
}

/**
 * Get tile elements by indices
 */
export function getTileElements(container, indices) {
    const elements = [];
    const allElements = container.querySelectorAll('.tile');

    indices.forEach(index => {
        if (index >= 0 && index < allElements.length) {
            elements.push(allElements[index]);
        }
    });

    return elements;
}

/**
 * Clear hand container
 */
export function clearHand(container) {
    container.innerHTML = '';
}

/**
 * Render discard pile (horizontal display)
 */
export function renderDiscardPile(tiles, container, options = {}) {
    const { maxPerRow = 8, style = TILE_STYLES.STANDARD } = options;

    container.innerHTML = '';

    tiles.forEach((tile, index) => {
        const tileEl = renderTile(tile, {
            hidden: false,
            selected: false,
            style,
            clickable: false
        });

        tileEl.dataset.index = index;
        container.appendChild(tileEl);

        // Add line break for better layout
        if ((index + 1) % maxPerRow === 0) {
            const br = document.createElement('div');
            br.style.width = '100%';
            container.appendChild(br);
        }
    });
}

/**
 * Render revealed sets (melded tiles display)
 */
export function renderRevealedSets(sets, container, options = {}) {
    const { style = TILE_STYLES.STANDARD } = options;

    container.innerHTML = '';

    sets.forEach((set, setIndex) => {
        const setDiv = document.createElement('div');
        setDiv.className = 'revealed-set';
        setDiv.dataset.setIndex = setIndex;

        set.forEach((tile, tileIndex) => {
            const tileEl = renderTile(tile, {
                hidden: false,
                selected: false,
                style,
                clickable: false
            });

            tileEl.dataset.setIndex = setIndex;
            tileEl.dataset.tileIndex = tileIndex;
            setDiv.appendChild(tileEl);
        });

        container.appendChild(setDiv);
    });
}
