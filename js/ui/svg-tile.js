/**
 * Spirit-tablet SVG tile renderer.
 *
 * Each tile is a self-contained inline SVG of a stone tablet with a
 * carved inset border, a centered Unicode mahjong glyph, and a
 * suit-colored glow on a duplicate of the glyph beneath the main one.
 *
 * Renders to roughly 64x88 logical units inside a 60x84 CSS box,
 * scaling crisply to any size since it is true vector.
 *
 * States:
 *   idle, hover (CSS), selected (suit aura on the SVG), enhanced (gold
 *   ember pulse), face-down (matte stone with a single rune).
 *
 * Each tile carries:
 *   - `data-tile-id` for state lookup
 *   - `role="button"` and `aria-label` for accessibility
 *   - keyboard focus support (tabindex=0)
 */

import { TILE_TYPES, SUIT_SYMBOLS, DRAGON_SYMBOLS } from '../core/constants.js';

const VIEW_W = 64;
const VIEW_H = 88;

const SUIT_CLASS = {
    dots: 'suit-dots',
    bamboo: 'suit-bamboo',
    chars: 'suit-chars',
    wind: 'suit-wind',
    dragon: 'suit-dragon'
};

const SUIT_LABEL = {
    dots: 'Dots',
    bamboo: 'Bamboo',
    chars: 'Characters',
    wind: 'Wind',
    dragon: 'Dragon'
};

const WIND_NAMES = { E: 'East', S: 'South', W: 'West', N: 'North' };
const DRAGON_NAMES = { R: 'Red Dragon', G: 'Green Dragon', W: 'White Dragon' };

/**
 * Unicode Mahjong glyph block: U+1F000–U+1F02B
 *  - 1F000–1F003: East/South/West/North wind
 *  - 1F004: Red Dragon (中)
 *  - 1F005: Green Dragon (發)
 *  - 1F006: White Dragon (白)
 *  - 1F007–1F00F: Characters 1-9
 *  - 1F010–1F018: Bamboo 1-9
 *  - 1F019–1F021: Dots 1-9
 */
function tileGlyph(tile) {
    if (tile.type === TILE_TYPES.NUMBER) {
        const v = tile.value;
        if (tile.suit === 'chars')   return String.fromCodePoint(0x1F006 + v);
        if (tile.suit === 'bamboo')  return String.fromCodePoint(0x1F00F + v);
        if (tile.suit === 'dots')    return String.fromCodePoint(0x1F018 + v);
    }
    if (tile.type === TILE_TYPES.WIND) {
        const idx = { E: 0, S: 1, W: 2, N: 3 }[tile.value] ?? 0;
        return String.fromCodePoint(0x1F000 + idx);
    }
    if (tile.type === TILE_TYPES.DRAGON) {
        const idx = { R: 4, G: 5, W: 6 }[tile.value] ?? 4;
        return String.fromCodePoint(0x1F000 + idx);
    }
    return '?';
}

function tileFallbackGlyph(tile) {
    if (tile.type === TILE_TYPES.NUMBER) return SUIT_SYMBOLS[tile.suit] || '?';
    if (tile.type === TILE_TYPES.WIND) return '風';
    if (tile.type === TILE_TYPES.DRAGON) return DRAGON_SYMBOLS[tile.value] || '?';
    return '?';
}

function tileSuitClass(tile) {
    if (tile.type === TILE_TYPES.NUMBER) return SUIT_CLASS[tile.suit];
    if (tile.type === TILE_TYPES.WIND) return SUIT_CLASS.wind;
    if (tile.type === TILE_TYPES.DRAGON) return SUIT_CLASS.dragon;
    return '';
}

function tileAriaLabel(tile) {
    if (tile.type === TILE_TYPES.NUMBER) return `${SUIT_LABEL[tile.suit]} ${tile.value}`;
    if (tile.type === TILE_TYPES.WIND) return `${WIND_NAMES[tile.value] || tile.value} Wind`;
    if (tile.type === TILE_TYPES.DRAGON) return DRAGON_NAMES[tile.value] || `${tile.value} Dragon`;
    return 'Tile';
}

function tileSecondaryLabel(tile) {
    if (tile.type === TILE_TYPES.NUMBER) {
        return `${tile.suit.charAt(0).toUpperCase()}${tile.suit.slice(1)}`;
    }
    if (tile.type === TILE_TYPES.WIND) return WIND_NAMES[tile.value] || 'Wind';
    if (tile.type === TILE_TYPES.DRAGON) return DRAGON_NAMES[tile.value] || 'Dragon';
    return '';
}

function tilePrimaryLabel(tile) {
    if (tile.type === TILE_TYPES.NUMBER) return String(tile.value);
    if (tile.type === TILE_TYPES.WIND) return tile.value;
    if (tile.type === TILE_TYPES.DRAGON) return tile.value;
    return '?';
}

/**
 * Render a single spirit tablet. Returns an HTMLElement (a div wrapper
 * around the inline SVG so legacy `.tile.selected` / `.tile.enhanced`
 * class hooks keep working).
 */
export function renderSpiritTile(tile, opts = {}) {
    const {
        selected = false,
        enhanced = false,
        faceDown = false,
        small = false,
        clickable = true
    } = opts;

    const wrapper = document.createElement('div');
    wrapper.className = 'spirit-tile';
    if (selected) wrapper.classList.add('selected');
    if (enhanced) wrapper.classList.add('enhanced');
    if (faceDown) wrapper.classList.add('face-down');
    if (small) wrapper.classList.add('small');
    if (clickable) {
        wrapper.classList.add('clickable');
        wrapper.tabIndex = 0;
        wrapper.setAttribute('role', 'button');
    }
    wrapper.dataset.tileId = tile.id;

    const suitClass = tileSuitClass(tile);
    if (suitClass) wrapper.classList.add(suitClass);

    const ariaLabel = faceDown ? 'Face-down spirit tablet' : tileAriaLabel(tile);
    wrapper.setAttribute('aria-label', ariaLabel);

    wrapper.innerHTML = faceDown
        ? renderFaceDownSvg(tile)
        : renderFaceUpSvg(tile);

    return wrapper;
}

function renderFaceUpSvg(tile) {
    const glyph = tileGlyph(tile);
    const fallback = tileFallbackGlyph(tile);
    const primary = tilePrimaryLabel(tile);
    const secondary = tileSecondaryLabel(tile);
    const filterId = `tile-glow-${tile.id}`;
    const gradId = `tile-stone-${tile.id}`;
    const innerGradId = `tile-inner-${tile.id}`;

    return `
<svg class="spirit-tile-svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%"   stop-color="#3a3556"/>
      <stop offset="55%"  stop-color="#2a2640"/>
      <stop offset="100%" stop-color="#181428"/>
    </linearGradient>
    <linearGradient id="${innerGradId}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="rgba(255,255,255,0.10)"/>
      <stop offset="50%"  stop-color="rgba(255,255,255,0.02)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.35)"/>
    </linearGradient>
    <filter id="${filterId}" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="1.6" result="b"/>
      <feMerge>
        <feMergeNode in="b"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- Stone tablet body -->
  <rect x="1.5" y="1.5" width="${VIEW_W - 3}" height="${VIEW_H - 3}" rx="6" ry="6"
        fill="url(#${gradId})"
        stroke="#4a4566" stroke-width="0.8"/>

  <!-- Carved inset shadow -->
  <rect x="4.5" y="4.5" width="${VIEW_W - 9}" height="${VIEW_H - 9}" rx="4" ry="4"
        fill="url(#${innerGradId})"
        stroke="rgba(0,0,0,0.35)" stroke-width="0.6"/>

  <!-- Subtle stone-grain noise (low-cost) -->
  <rect x="4.5" y="4.5" width="${VIEW_W - 9}" height="${VIEW_H - 9}" rx="4" ry="4"
        fill="rgba(255,255,255,0.015)"/>

  <!-- Suit secondary label up top -->
  <text x="${VIEW_W / 2}" y="14"
        text-anchor="middle"
        font-family="IM Fell English, Georgia, serif"
        font-style="italic"
        font-size="6"
        fill="rgba(220, 210, 180, 0.45)"
        letter-spacing="0.5">${escapeXml(secondary)}</text>

  <!-- Aura layer (glow underneath the glyph) -->
  <g class="spirit-tile-aura" filter="url(#${filterId})">
    <text x="${VIEW_W / 2}" y="${VIEW_H / 2 + 6}"
          text-anchor="middle"
          font-family="'Noto Sans Mahjong','Segoe UI Symbol',serif"
          font-size="36"
          fill="currentColor"
          opacity="0.55">${escapeXml(glyph)}</text>
  </g>

  <!-- Primary glyph -->
  <text x="${VIEW_W / 2}" y="${VIEW_H / 2 + 6}"
        text-anchor="middle"
        font-family="'Noto Sans Mahjong','Segoe UI Symbol',serif"
        font-size="36"
        fill="currentColor">${escapeXml(glyph)}</text>

  <!-- Numeric / letter rank in the corner -->
  <text x="${VIEW_W / 2}" y="${VIEW_H - 8}"
        text-anchor="middle"
        font-family="Space Mono, monospace"
        font-size="9"
        font-weight="700"
        fill="currentColor"
        opacity="0.85">${escapeXml(primary)}</text>

  <!-- Hidden fallback for systems without Mahjong glyphs - swapped via CSS detection -->
  <text class="spirit-tile-fallback" x="${VIEW_W / 2}" y="${VIEW_H / 2 + 6}"
        text-anchor="middle"
        font-family="serif"
        font-size="34"
        font-weight="700"
        fill="currentColor"
        opacity="0">${escapeXml(fallback)}</text>
</svg>
`;
}

function renderFaceDownSvg(tile) {
    const gradId = `back-stone-${tile.id || Math.random().toString(36).slice(2, 7)}`;
    return `
<svg class="spirit-tile-svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%"   stop-color="#1c1830"/>
      <stop offset="100%" stop-color="#0c0918"/>
    </linearGradient>
  </defs>
  <rect x="1.5" y="1.5" width="${VIEW_W - 3}" height="${VIEW_H - 3}" rx="6" ry="6"
        fill="url(#${gradId})"
        stroke="#3a3556" stroke-width="0.8"/>
  <rect x="6" y="6" width="${VIEW_W - 12}" height="${VIEW_H - 12}" rx="4" ry="4"
        fill="none" stroke="rgba(253, 230, 138, 0.18)" stroke-width="0.5" stroke-dasharray="2 3"/>
  <text x="${VIEW_W / 2}" y="${VIEW_H / 2 + 4}"
        text-anchor="middle"
        font-family="serif"
        font-size="22"
        fill="rgba(253, 230, 138, 0.45)">霊</text>
</svg>
`;
}

function escapeXml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

/**
 * Returns the CSS the renderer needs. Importable + injectable once
 * per page; idempotent.
 */
export function ensureSpiritTileStyles() {
    if (document.getElementById('spirit-tile-styles')) return;
    const style = document.createElement('style');
    style.id = 'spirit-tile-styles';
    style.textContent = SPIRIT_TILE_CSS;
    document.head.appendChild(style);
}

const SPIRIT_TILE_CSS = `
.spirit-tile {
    --tile-w: 60px;
    --tile-h: 84px;
    width: var(--tile-w);
    height: var(--tile-h);
    position: relative;
    user-select: none;
    cursor: pointer;
    transition: transform 220ms var(--ease-spring),
                filter 220ms var(--ease-stone);
    color: var(--ink-primary);
    display: inline-block;
}

.spirit-tile.small { --tile-w: 44px; --tile-h: 62px; }

.spirit-tile-svg {
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
}

.spirit-tile.suit-bamboo { color: var(--spirit-wood); }
.spirit-tile.suit-dots   { color: var(--spirit-water); }
.spirit-tile.suit-chars  { color: var(--spirit-fire); }
.spirit-tile.suit-wind,
.spirit-tile.suit-dragon { color: var(--spirit-void); }

.spirit-tile.clickable:hover {
    transform: translateY(-8px) rotateX(4deg) scale(1.04);
    filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.55));
}

.spirit-tile.selected {
    transform: translateY(-16px) rotateX(4deg) scale(1.07);
    filter:
        drop-shadow(0 14px 22px rgba(0, 0, 0, 0.55))
        drop-shadow(0 0 18px currentColor)
        drop-shadow(0 0 32px currentColor);
    animation: spiritTileSelected 1.6s ease-in-out infinite;
}

@keyframes spiritTileSelected {
    0%, 100% { filter: drop-shadow(0 14px 22px rgba(0,0,0,0.55)) drop-shadow(0 0 18px currentColor) drop-shadow(0 0 32px currentColor); }
    50%      { filter: drop-shadow(0 14px 22px rgba(0,0,0,0.55)) drop-shadow(0 0 26px currentColor) drop-shadow(0 0 48px currentColor); }
}

.spirit-tile.enhanced {
    filter: drop-shadow(0 0 20px var(--spirit-gold-glow));
    animation: spiritTileEnhanced 2.4s ease-in-out infinite;
}

@keyframes spiritTileEnhanced {
    0%, 100% { filter: drop-shadow(0 0 18px var(--spirit-gold-glow)); }
    50%      { filter: drop-shadow(0 0 28px var(--spirit-gold-glow)) drop-shadow(0 0 46px rgba(253, 230, 138, 0.55)); }
}

.spirit-tile.tile-enter { animation: spiritTileEnter 360ms var(--ease-spring) both; }

@keyframes spiritTileEnter {
    0%   { opacity: 0; transform: translateY(-22px) rotateX(-22deg) scale(0.85); }
    100% { opacity: 1; transform: translateY(0) rotateX(0) scale(1); }
}

.reduce-motion .spirit-tile,
.reduce-motion .spirit-tile.selected,
.reduce-motion .spirit-tile.enhanced { animation: none; }

.reduce-motion .spirit-tile.clickable:hover { transform: none; }
`;
