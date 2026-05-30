/**
 * Sacred altar scene — the persistent background environment for the
 * Spirit World gameplay layer.
 *
 * Elements:
 *   - Concentric ring of carved runes (slow rotation, low opacity)
 *   - Four corner glyph stones, one per element. Each can be lit by
 *     calling `setSuitActivity(suit, intensity)` (0..1) — the choreographer
 *     uses this to pulse the corner that matches the played meld's suit.
 *   - Center wall stack — an isometric pile of face-down tablets sized to
 *     the remaining wall count. `setWallCount(n)` updates it.
 *   - Edge fog — two radial overlays drifting in opposite directions.
 *
 * All animations gated through `motion.js` — `reduce-motion` collapses
 * to a static rendering.
 */

import { shouldAnimate } from './motion.js';

let altarRoot = null;
let suitElements = null;
let wallElement = null;

const SUIT_COLOR_VAR = {
    bamboo: '--spirit-wood',
    dots:   '--spirit-water',
    chars:  '--spirit-fire',
    wind:   '--spirit-void',
    dragon: '--spirit-void'
};

const SUIT_LABELS = {
    bamboo: 'BAMBOO',
    dots:   'DOTS',
    chars:  'CHARS',
    void:   'VOID'
};

export function mountAltar(container) {
    if (altarRoot) return altarRoot;
    if (typeof container === 'string') container = document.querySelector(container);
    if (!container) container = document.body;

    ensureAltarStyles();

    altarRoot = document.createElement('div');
    altarRoot.className = 'sacred-altar';
    altarRoot.setAttribute('aria-hidden', 'true');
    altarRoot.innerHTML = ALTAR_SVG;

    container.appendChild(altarRoot);

    suitElements = {
        bamboo: altarRoot.querySelector('[data-corner="bamboo"]'),
        dots:   altarRoot.querySelector('[data-corner="dots"]'),
        chars:  altarRoot.querySelector('[data-corner="chars"]'),
        void:   altarRoot.querySelector('[data-corner="void"]')
    };
    wallElement = altarRoot.querySelector('[data-wall]');

    return altarRoot;
}

/**
 * Light a suit's corner rune. Intensity 0..1 — 0 dim, 1 full glow.
 * Briefly elevated and decayed by the choreographer.
 */
export function setSuitActivity(suit, intensity = 1) {
    if (!suitElements) return;
    const cornerKey = (suit === 'wind' || suit === 'dragon') ? 'void' : suit;
    const el = suitElements[cornerKey];
    if (!el) return;
    el.style.setProperty('--corner-intensity', String(Math.max(0, Math.min(1, intensity))));
    if (intensity > 0 && shouldAnimate()) {
        el.classList.remove('pulse');
        // restart animation by triggering reflow
        void el.offsetWidth;
        el.classList.add('pulse');
    }
}

export function setWallCount(n) {
    if (!wallElement) return;
    const visible = Math.max(0, Math.min(8, Math.ceil(n / 8)));
    wallElement.dataset.layers = String(visible);
    wallElement.querySelectorAll('[data-layer]').forEach((layer) => {
        const idx = Number(layer.dataset.layer);
        layer.style.opacity = idx <= visible ? '1' : '0.05';
    });
}

const ALTAR_SVG = `
<svg class="altar-svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="altarStone" cx="50%" cy="50%" r="62%">
      <stop offset="0%"   stop-color="#1f1b30" stop-opacity="1"/>
      <stop offset="55%"  stop-color="#15121f" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#06060b" stop-opacity="1"/>
    </radialGradient>

    <radialGradient id="altarVignette" cx="50%" cy="50%" r="80%">
      <stop offset="65%" stop-color="rgba(0,0,0,0)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.85)"/>
    </radialGradient>

    <radialGradient id="fogA" cx="20%" cy="80%" r="55%">
      <stop offset="0%" stop-color="rgba(192, 132, 252, 0.10)"/>
      <stop offset="100%" stop-color="rgba(192, 132, 252, 0)"/>
    </radialGradient>

    <radialGradient id="fogB" cx="80%" cy="20%" r="55%">
      <stop offset="0%" stop-color="rgba(56, 189, 248, 0.10)"/>
      <stop offset="100%" stop-color="rgba(56, 189, 248, 0)"/>
    </radialGradient>

    <filter id="altarGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3.5"/>
    </filter>
  </defs>

  <!-- Stone surface -->
  <rect width="1000" height="1000" fill="url(#altarStone)"/>

  <!-- Drifting fog layers -->
  <rect class="fog fog-a" width="1000" height="1000" fill="url(#fogA)"/>
  <rect class="fog fog-b" width="1000" height="1000" fill="url(#fogB)"/>

  <!-- Carved rune rings -->
  <g class="ring ring-outer" transform="translate(500 500)" fill="none" stroke="#fde68a" stroke-width="0.5" opacity="0.20">
    <circle r="430"/>
    <circle r="420" stroke-dasharray="1 18"/>
    <circle r="408" stroke-dasharray="6 6" opacity="0.6"/>
  </g>

  <g class="ring ring-mid" transform="translate(500 500)" fill="none" stroke="#c084fc" stroke-width="0.4" opacity="0.18">
    <circle r="320"/>
    <circle r="310" stroke-dasharray="2 10"/>
  </g>

  <g class="ring ring-inner" transform="translate(500 500)" fill="none" stroke="#38bdf8" stroke-width="0.35" opacity="0.15">
    <circle r="220" stroke-dasharray="3 7"/>
    <circle r="208"/>
  </g>

  <!-- Corner glyph stones, one per element -->
  ${cornerStone(110, 110, 'bamboo', '#4ade80', '木')}
  ${cornerStone(890, 110, 'dots',   '#38bdf8', '水')}
  ${cornerStone(110, 890, 'chars',  '#fb923c', '火')}
  ${cornerStone(890, 890, 'void',   '#c084fc', '霊')}

  <!-- Center wall stack -->
  <g data-wall transform="translate(500 500)">
    ${wallStack()}
  </g>

  <!-- Vignette on top -->
  <rect width="1000" height="1000" fill="url(#altarVignette)"/>
</svg>
`;

function cornerStone(cx, cy, suit, color, glyph) {
    return `
  <g class="corner-stone" data-corner="${suit}" transform="translate(${cx} ${cy})" style="--corner-color: ${color};">
    <circle r="58" fill="rgba(20, 18, 32, 0.85)" stroke="${color}" stroke-width="0.8" opacity="0.55"/>
    <circle class="corner-glow" r="44" fill="${color}" opacity="0" filter="url(#altarGlow)"/>
    <circle r="40" fill="none" stroke="${color}" stroke-width="0.6" stroke-dasharray="3 6" opacity="0.7"/>
    <text x="0" y="14" text-anchor="middle"
          font-family="serif"
          font-size="42"
          fill="${color}"
          opacity="0.7">${glyph}</text>
  </g>
    `;
}

function wallStack() {
    let layers = '';
    const tilesPerLayer = 6;
    const total = 8;
    for (let i = 0; i < total; i++) {
        const yOff = -i * 4;
        const opacity = 0.18 + (i * 0.04);
        layers += `
    <g data-layer="${i + 1}" transform="translate(0 ${yOff})">
      ${[...Array(tilesPerLayer)].map((_, j) => {
        const x = -55 + j * 22;
        return `<rect x="${x}" y="-14" width="20" height="28" rx="3" fill="#1c1830" stroke="rgba(253, 230, 138, 0.18)" stroke-width="0.4" opacity="${opacity.toFixed(2)}"/>`;
      }).join('')}
    </g>`;
    }
    return layers;
}

const ALTAR_CSS = `
.sacred-altar {
    position: fixed;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    overflow: hidden;
}

.altar-svg {
    width: 100%;
    height: 100%;
    display: block;
}

.altar-svg .ring { transform-box: fill-box; transform-origin: 50% 50%; }
.altar-svg .ring-outer { animation: altarRingOuter 240s linear infinite; }
.altar-svg .ring-mid   { animation: altarRingMid 180s linear infinite reverse; }
.altar-svg .ring-inner { animation: altarRingInner 140s linear infinite; }

@keyframes altarRingOuter { from { transform: translate(500px, 500px) rotate(0deg); } to { transform: translate(500px, 500px) rotate(360deg); } }
@keyframes altarRingMid   { from { transform: translate(500px, 500px) rotate(0deg); } to { transform: translate(500px, 500px) rotate(360deg); } }
@keyframes altarRingInner { from { transform: translate(500px, 500px) rotate(0deg); } to { transform: translate(500px, 500px) rotate(360deg); } }

.altar-svg .fog {
    mix-blend-mode: screen;
    animation: altarFogDrift 30s ease-in-out infinite alternate;
}
.altar-svg .fog-b { animation-duration: 42s; animation-direction: alternate-reverse; }

@keyframes altarFogDrift {
    from { transform: translate(-2%, 1%); opacity: 0.7; }
    to   { transform: translate(2%, -1%); opacity: 1.0; }
}

.altar-svg .corner-stone {
    --corner-intensity: 0.18;
}

.altar-svg .corner-stone .corner-glow {
    opacity: calc(var(--corner-intensity) * 0.65);
    transition: opacity 600ms var(--ease-stone);
}

.altar-svg .corner-stone.pulse .corner-glow {
    animation: altarCornerPulse 900ms var(--ease-stone);
}

@keyframes altarCornerPulse {
    0%   { opacity: calc(var(--corner-intensity) * 0.6); transform: scale(1); }
    35%  { opacity: 0.85;                                transform: scale(1.18); }
    100% { opacity: calc(var(--corner-intensity) * 0.6); transform: scale(1); }
}

.reduce-motion .altar-svg .ring,
.reduce-motion .altar-svg .fog,
.reduce-motion .altar-svg .corner-stone.pulse .corner-glow { animation: none; }
`;

function ensureAltarStyles() {
    if (document.getElementById('sacred-altar-styles')) return;
    const style = document.createElement('style');
    style.id = 'sacred-altar-styles';
    style.textContent = ALTAR_CSS;
    document.head.appendChild(style);
}
