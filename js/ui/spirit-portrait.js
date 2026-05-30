/**
 * Spirit portrait module.
 *
 * Each spirit is rendered as a self-contained inline SVG entity inside
 * a stone-tablet frame. Six portraits are hand-illustrated and animated
 * (the prototype-spec spirits and the most prominent gameplay ones); all
 * other spirits in the live shop fall back to a procedural sigil that
 * uses the spirit's rarity-tinted glyph and elemental color.
 *
 * API:
 *   renderSpirit(spirit, opts) -> HTMLElement (the framed portrait)
 *   renderSpiritCard(spirit, opts) -> HTMLElement (full card with name + effect)
 *   playSpiritSummon(cardElement) -> Promise that resolves once the
 *                                     summon flourish completes.
 */

import { getAnimationSpeed, shouldAnimate } from './motion.js';
import { audio } from './audio.js';
import { spawnSpiritMotes } from './score-choreography.js';

const VIEW = 100;

const RARITY_COLOR = {
    common:    '#9ca3af',
    uncommon:  '#4ade80',
    rare:      '#fde68a',
    legendary: '#c084fc'
};

const RARITY_LABEL = {
    common:    'common',
    uncommon:  'uncommon',
    rare:      'rare',
    legendary: 'legendary'
};

let stylesInjected = false;

function ensureSpiritStyles() {
    if (stylesInjected) return;
    stylesInjected = true;
    const style = document.createElement('style');
    style.id = 'spirit-portrait-styles';
    style.textContent = SPIRIT_CSS;
    document.head.appendChild(style);
}

function escapeXml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ============================================================
 *  Six hand-crafted portraits for the prototype-spec spirits +
 *  prominent live spirits. Each returns the inner <g> markup that
 *  will be wrapped in the standard stone-tablet frame.
 * ============================================================ */

function portraitRedDragon() {
    return `
  <g class="portrait-anim portrait-red-dragon">
    <defs>
      <radialGradient id="rdGlow" cx="50%" cy="55%" r="55%">
        <stop offset="0%" stop-color="#fed7aa" stop-opacity="0.7"/>
        <stop offset="100%" stop-color="#7c2d12" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="50" cy="55" r="36" fill="url(#rdGlow)"/>
    <path class="rd-flame" d="M50 25 C 38 38, 38 52, 50 60 C 62 52, 62 38, 50 25 Z"
          fill="#fb923c" opacity="0.9"/>
    <path class="rd-flame-inner" d="M50 32 C 44 42, 44 52, 50 56 C 56 52, 56 42, 50 32 Z"
          fill="#fde68a" opacity="0.85"/>
    <path d="M28 70 Q 50 58, 72 70 Q 60 80, 50 76 Q 40 80, 28 70 Z"
          fill="#fb923c" opacity="0.8"/>
    <circle cx="44" cy="46" r="1.6" fill="#0a0a0f"/>
    <circle cx="56" cy="46" r="1.6" fill="#0a0a0f"/>
  </g>`;
}

function portraitGreenDragon() {
    return `
  <g class="portrait-anim portrait-green-dragon">
    <defs>
      <linearGradient id="gdJade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#86efac"/>
        <stop offset="100%" stop-color="#166534"/>
      </linearGradient>
    </defs>
    <path class="gd-coil" d="M50 18 Q 30 30, 32 50 Q 35 70, 50 76 Q 65 70, 68 50 Q 70 30, 50 18 Z"
          fill="url(#gdJade)" opacity="0.92"/>
    <path d="M40 38 Q 50 30, 60 38 Q 56 46, 50 46 Q 44 46, 40 38 Z" fill="#bbf7d0" opacity="0.6"/>
    <circle cx="44" cy="42" r="1.8" fill="#0a0a0f"/>
    <circle cx="56" cy="42" r="1.8" fill="#0a0a0f"/>
    <path d="M46 56 Q 50 60, 54 56" stroke="#0a0a0f" stroke-width="1" fill="none"/>
    <path d="M50 76 Q 48 84, 52 88 Q 56 84, 50 76" fill="#4ade80" opacity="0.7"/>
  </g>`;
}

function portraitWhiteDragon() {
    return `
  <g class="portrait-anim portrait-white-dragon">
    <defs>
      <radialGradient id="wdSpec" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stop-color="#e9d5ff" stop-opacity="0.85"/>
        <stop offset="60%" stop-color="#a78bfa" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#4c1d95" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="50" cy="52" r="38" fill="url(#wdSpec)"/>
    <path class="wd-veil" d="M30 56 Q 50 36, 70 56 Q 64 78, 50 76 Q 36 78, 30 56 Z"
          fill="#c4b5fd" opacity="0.45"/>
    <circle cx="42" cy="50" r="2" fill="#fde68a"/>
    <circle cx="58" cy="50" r="2" fill="#fde68a"/>
    <path d="M44 62 Q 50 66, 56 62" stroke="#e9d5ff" stroke-width="1" fill="none" opacity="0.7"/>
  </g>`;
}

function portraitEastWind() {
    return `
  <g class="portrait-anim portrait-east-wind">
    <defs>
      <linearGradient id="ewSwirl" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#bae6fd"/>
        <stop offset="100%" stop-color="#075985"/>
      </linearGradient>
    </defs>
    <path class="ew-curl" d="M30 50 Q 40 30, 60 38 Q 75 45, 70 60 Q 60 75, 45 70 Q 32 65, 38 52 Q 45 42, 58 48"
          stroke="url(#ewSwirl)" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M28 56 Q 40 50, 52 56" stroke="#7dd3fc" stroke-width="1.6" fill="none" opacity="0.7"/>
    <path d="M48 70 Q 60 64, 72 70" stroke="#7dd3fc" stroke-width="1.6" fill="none" opacity="0.5"/>
    <text x="50" y="58" text-anchor="middle" font-family="serif" font-size="18" fill="#bae6fd" opacity="0.55">東</text>
  </g>`;
}

function portraitLuckyCat() {
    return `
  <g class="portrait-anim portrait-lucky-cat">
    <ellipse cx="50" cy="62" rx="22" ry="20" fill="#1e1b2e" stroke="#fde68a" stroke-width="0.8"/>
    <path d="M32 50 L 36 38 L 42 46 Z" fill="#1e1b2e" stroke="#fde68a" stroke-width="0.8"/>
    <path d="M68 50 L 64 38 L 58 46 Z" fill="#1e1b2e" stroke="#fde68a" stroke-width="0.8"/>
    <circle class="lc-eye" cx="44" cy="58" r="2" fill="#fde68a"/>
    <circle class="lc-eye" cx="56" cy="58" r="2" fill="#fde68a"/>
    <path d="M48 66 Q 50 68, 52 66" stroke="#fde68a" stroke-width="0.8" fill="none"/>
    <path class="lc-paw" d="M64 70 Q 68 64, 72 68 L 70 76 L 64 76 Z" fill="#1e1b2e" stroke="#fde68a" stroke-width="0.8"/>
    <text x="50" y="32" text-anchor="middle" font-family="serif" font-size="10" fill="#fde68a" opacity="0.7">福</text>
  </g>`;
}

function portraitPhoenix() {
    return `
  <g class="portrait-anim portrait-phoenix">
    <defs>
      <linearGradient id="phxBody" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fde68a"/>
        <stop offset="100%" stop-color="#c084fc"/>
      </linearGradient>
    </defs>
    <path class="phx-wing-l" d="M50 50 Q 28 48, 22 30 Q 35 38, 48 44 Z" fill="url(#phxBody)" opacity="0.85"/>
    <path class="phx-wing-r" d="M50 50 Q 72 48, 78 30 Q 65 38, 52 44 Z" fill="url(#phxBody)" opacity="0.85"/>
    <path d="M50 30 Q 46 50, 50 70 Q 54 50, 50 30 Z" fill="url(#phxBody)"/>
    <path d="M50 70 Q 44 80, 38 88 Q 50 78, 50 70 Z" fill="#fb923c" opacity="0.8"/>
    <path d="M50 70 Q 56 80, 62 88 Q 50 78, 50 70 Z" fill="#fb923c" opacity="0.8"/>
    <circle cx="50" cy="36" r="2" fill="#0a0a0f"/>
    <path d="M52 36 L 58 34 L 52 38 Z" fill="#fde68a"/>
  </g>`;
}

const HAND_PORTRAITS = {
    red_dragon:    { svg: portraitRedDragon,    aura: '#fb923c' },
    green_dragon:  { svg: portraitGreenDragon,  aura: '#4ade80' },
    white_dragon:  { svg: portraitWhiteDragon,  aura: '#c084fc' },
    east_wind:     { svg: portraitEastWind,     aura: '#38bdf8' },
    lucky_cat:     { svg: portraitLuckyCat,     aura: '#fde68a' },
    phoenix:       { svg: portraitPhoenix,      aura: '#fde68a' }
};

/* Map live game spirit IDs to a hand portrait when one fits naturally. */
const LIVE_PORTRAIT_ALIASES = {
    dragon_heart:  'red_dragon',
    dot_boost:     'white_dragon',
    bamboo_boost:  'green_dragon',
    char_boost:    'red_dragon',
    twin_spirits:  'lucky_cat',
    pair_mult:     'lucky_cat',
    wind_walker:   'east_wind',
    four_winds:    'east_wind',
    kong_power:    'east_wind',
    mega_mult:     'phoenix',
    chip_lord:     'phoenix'
};

/* ============================================================
 *  Procedural sigil — used for spirits without a hand portrait.
 *
 *  Each sigil is composed of:
 *   - a slowly rotating outer ring of runes
 *   - a central glyph keyed to the spirit's id (deterministic)
 *   - a colored inner aura keyed to the spirit's rarity
 *
 *  The result is recognizably "this spirit" without requiring a unique
 *  illustration; combined with the spirit's name and effect it's enough
 *  to feel like an artifact rather than a placeholder.
 * ============================================================ */

const SIGIL_GLYPHS = ['卍', '☯', '✦', '꙰', '✧', '⚛', '☉', '✺', '❂', '⚝', '☽', '⚙', '✶', '✷', '◉'];

function hashId(id) {
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    return h;
}

function portraitProcedural(spirit) {
    const rarityColor = RARITY_COLOR[spirit.rarity] || '#fde68a';
    const seed = hashId(spirit.id || spirit.name || '?');
    const glyph = SIGIL_GLYPHS[seed % SIGIL_GLYPHS.length];
    const accent = rarityColor;
    const auraId = `sigil-aura-${seed.toString(36)}`;
    return `
  <g class="portrait-anim portrait-procedural">
    <defs>
      <radialGradient id="${auraId}" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="50" cy="52" r="36" fill="url(#${auraId})"/>
    <g class="sigil-ring" style="transform-origin: 50px 52px;">
      <circle cx="50" cy="52" r="32" fill="none" stroke="${accent}" stroke-width="0.6" opacity="0.5"/>
      <circle cx="50" cy="52" r="30" fill="none" stroke="${accent}" stroke-width="0.4" stroke-dasharray="2 5" opacity="0.6"/>
    </g>
    <g class="sigil-counter" style="transform-origin: 50px 52px;">
      <circle cx="50" cy="52" r="22" fill="none" stroke="${accent}" stroke-width="0.4" stroke-dasharray="1 4" opacity="0.4"/>
    </g>
    <text x="50" y="60" text-anchor="middle"
          font-family="serif"
          font-size="32"
          fill="${accent}"
          opacity="0.92">${escapeXml(glyph)}</text>
  </g>`;
}

/* ============================================================
 *  Renderers
 * ============================================================ */

function tabletFrame(innerSvg, opts = {}) {
    const { rarity = 'common', auraColor = '#fde68a' } = opts;
    return `
<svg class="spirit-portrait-svg" viewBox="0 0 ${VIEW} ${VIEW}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="spStone-${Math.random().toString(36).slice(2,8)}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3a3556"/>
      <stop offset="60%" stop-color="#2a2640"/>
      <stop offset="100%" stop-color="#181428"/>
    </linearGradient>
  </defs>
  <rect x="3" y="3" width="${VIEW - 6}" height="${VIEW - 6}" rx="8" fill="#1e1b2e" stroke="${auraColor}" stroke-width="0.6" opacity="0.95"/>
  <rect x="6" y="6" width="${VIEW - 12}" height="${VIEW - 12}" rx="6" fill="rgba(0,0,0,0.25)" stroke="rgba(255,255,255,0.05)" stroke-width="0.4"/>
  ${innerSvg}
</svg>
`;
}

export function renderSpirit(spirit, opts = {}) {
    ensureSpiritStyles();
    const aliasId = LIVE_PORTRAIT_ALIASES[spirit.id] || spirit.id;
    const hand = HAND_PORTRAITS[aliasId];
    const inner = hand ? hand.svg() : portraitProcedural(spirit);
    const auraColor = hand ? hand.aura : (RARITY_COLOR[spirit.rarity] || '#fde68a');

    const wrap = document.createElement('div');
    wrap.className = `spirit-portrait spirit-portrait-${spirit.rarity || 'common'}`;
    wrap.style.setProperty('--portrait-aura', auraColor);
    wrap.dataset.spiritId = spirit.id;
    wrap.innerHTML = tabletFrame(inner, { rarity: spirit.rarity, auraColor });
    return wrap;
}

/**
 * Full spirit card — portrait + name + effect + rarity ribbon.
 * Replaces inline `.spirit-card` markup in standard mode.
 */
export function renderSpiritCard(spirit, opts = {}) {
    ensureSpiritStyles();
    const card = document.createElement('div');
    card.className = `spirit-card-v2 spirit-card-rarity-${spirit.rarity || 'common'}`;
    card.dataset.spiritId = spirit.id;

    const portrait = renderSpirit(spirit, opts);
    portrait.classList.add('spirit-card-portrait');

    const meta = document.createElement('div');
    meta.className = 'spirit-card-meta';
    meta.innerHTML = `
        <div class="spirit-card-name">${escapeXml(spirit.name)}</div>
        <div class="spirit-card-effect">${escapeXml(spirit.effect)}</div>
        <div class="spirit-card-rarity">${escapeXml(RARITY_LABEL[spirit.rarity] || 'common')}</div>
    `;

    card.appendChild(portrait);
    card.appendChild(meta);
    return card;
}

/**
 * Summon flourish for when a spirit is purchased: column of gold motes
 * rising into the card from below, then a final scale-in pulse.
 */
export function playSpiritSummon(cardElement) {
    if (!cardElement) return Promise.resolve();
    const speed = getAnimationSpeed();
    if (!shouldAnimate()) {
        cardElement.classList.add('summoned');
        return Promise.resolve();
    }
    audio.play('spirit-summon', { gain: 0.85 });

    const rect = cardElement.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    spawnSpiritMotes(cx, cy + rect.height * 0.4, 'void', 14);

    cardElement.classList.add('summoning');
    return new Promise((resolve) => {
        setTimeout(() => {
            cardElement.classList.remove('summoning');
            cardElement.classList.add('summoned');
            resolve();
        }, 600 / speed);
    });
}

const SPIRIT_CSS = `
.spirit-portrait {
    position: relative;
    width: 100%;
    aspect-ratio: 1;
    color: var(--portrait-aura, #fde68a);
}

.spirit-portrait-svg {
    width: 100%;
    height: 100%;
    display: block;
    filter: drop-shadow(0 0 12px var(--portrait-aura, rgba(253, 230, 138, 0.4)));
}

.portrait-anim { transform-origin: 50px 52px; }

.spirit-portrait .portrait-red-dragon .rd-flame {
    animation: rdFlameFlick 1.6s ease-in-out infinite;
    transform-origin: 50px 50px;
}
.spirit-portrait .portrait-red-dragon .rd-flame-inner {
    animation: rdFlameFlick 1.1s ease-in-out infinite reverse;
    transform-origin: 50px 50px;
}

@keyframes rdFlameFlick {
    0%, 100% { transform: scaleY(1) skewX(0deg); }
    50%      { transform: scaleY(1.06) skewX(-2deg); }
}

.spirit-portrait .portrait-green-dragon .gd-coil {
    animation: gdBreathe 4s ease-in-out infinite;
    transform-origin: 50px 50px;
}

@keyframes gdBreathe {
    0%, 100% { transform: scale(1); }
    50%      { transform: scale(1.04); }
}

.spirit-portrait .portrait-white-dragon .wd-veil {
    animation: wdDrift 5s ease-in-out infinite;
    transform-origin: 50px 60px;
}

@keyframes wdDrift {
    0%, 100% { opacity: 0.45; transform: translateY(0); }
    50%      { opacity: 0.65; transform: translateY(-2px); }
}

.spirit-portrait .portrait-east-wind .ew-curl {
    stroke-dasharray: 200;
    stroke-dashoffset: 0;
    animation: ewSwirl 6s linear infinite;
}

@keyframes ewSwirl {
    from { stroke-dashoffset: 0; }
    to   { stroke-dashoffset: -200; }
}

.spirit-portrait .portrait-lucky-cat .lc-paw {
    animation: lcWave 1.6s ease-in-out infinite;
    transform-origin: 68px 70px;
}
.spirit-portrait .portrait-lucky-cat .lc-eye {
    animation: lcGlow 2s ease-in-out infinite;
}

@keyframes lcWave {
    0%, 100% { transform: rotate(0deg); }
    50%      { transform: rotate(-18deg); }
}
@keyframes lcGlow {
    0%, 100% { filter: drop-shadow(0 0 1px #fde68a); }
    50%      { filter: drop-shadow(0 0 6px #fde68a); }
}

.spirit-portrait .portrait-phoenix .phx-wing-l {
    animation: phxWingL 1.4s ease-in-out infinite;
    transform-origin: 50px 50px;
}
.spirit-portrait .portrait-phoenix .phx-wing-r {
    animation: phxWingR 1.4s ease-in-out infinite;
    transform-origin: 50px 50px;
}

@keyframes phxWingL {
    0%, 100% { transform: rotate(0deg); }
    50%      { transform: rotate(-8deg); }
}
@keyframes phxWingR {
    0%, 100% { transform: rotate(0deg); }
    50%      { transform: rotate(8deg); }
}

.spirit-portrait .portrait-procedural .sigil-ring {
    animation: sigilRingSpin 22s linear infinite;
}
.spirit-portrait .portrait-procedural .sigil-counter {
    animation: sigilRingSpin 14s linear infinite reverse;
}

@keyframes sigilRingSpin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
}

.reduce-motion .spirit-portrait * { animation: none !important; }

/* ----- Spirit cards (full card with name + effect) ----- */

.spirit-card-v2 {
    width: 100%;
    background:
        linear-gradient(145deg, var(--stone-chrome-light) 0%, var(--stone-chrome) 70%, #14111f 100%);
    border: 1px solid var(--stone-edge);
    border-radius: 10px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    transition: transform 220ms var(--ease-spring),
                border-color 220ms var(--ease-stone),
                box-shadow 220ms var(--ease-stone);
    box-shadow: 0 4px 16px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05);
    position: relative;
    overflow: hidden;
}

.spirit-card-v2::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 10px;
    box-shadow: inset 0 0 0 1px rgba(120,110,90,0.08);
    pointer-events: none;
}

.spirit-card-v2:hover {
    transform: translateY(-2px);
    border-color: var(--portrait-aura, var(--spirit-gold));
    box-shadow: 0 8px 24px rgba(0,0,0,0.55), 0 0 24px var(--portrait-aura, var(--spirit-gold-glow));
}

.spirit-card-v2 .spirit-card-portrait {
    width: 70%;
    margin: 0 auto;
    aspect-ratio: 1;
}

.spirit-card-v2 .spirit-card-name {
    font-family: var(--font-display);
    font-size: 1em;
    text-align: center;
    color: var(--ink-primary);
    letter-spacing: 0.04em;
}

.spirit-card-v2 .spirit-card-effect {
    font-family: var(--font-data);
    font-size: 0.72em;
    text-align: center;
    color: var(--ink-secondary);
    line-height: 1.4;
    min-height: 2.2em;
}

.spirit-card-v2 .spirit-card-rarity {
    font-family: var(--font-display);
    font-style: italic;
    font-size: 0.7em;
    text-align: center;
    text-transform: lowercase;
    letter-spacing: 0.2em;
    padding: 4px 8px;
    margin: 4px -10px -10px;
    border-top: 1px solid var(--stone-edge);
    background: rgba(0,0,0,0.3);
}

.spirit-card-rarity-common    { --portrait-aura: #9ca3af; }
.spirit-card-rarity-common    .spirit-card-rarity { color: #9ca3af; }
.spirit-card-rarity-uncommon  { --portrait-aura: var(--spirit-wood); }
.spirit-card-rarity-uncommon  .spirit-card-rarity { color: var(--spirit-wood); }
.spirit-card-rarity-rare      { --portrait-aura: var(--spirit-gold); }
.spirit-card-rarity-rare      .spirit-card-rarity { color: var(--spirit-gold); }
.spirit-card-rarity-legendary { --portrait-aura: var(--spirit-void); }
.spirit-card-rarity-legendary .spirit-card-rarity {
    color: var(--spirit-void);
    text-shadow: 0 0 10px var(--spirit-void-glow);
}
.spirit-card-rarity-legendary {
    animation: spiritCardLegendary 3s ease-in-out infinite;
}

@keyframes spiritCardLegendary {
    0%, 100% { box-shadow: 0 4px 16px rgba(0,0,0,0.5), 0 0 16px var(--spirit-void-glow); }
    50%      { box-shadow: 0 4px 18px rgba(0,0,0,0.55), 0 0 28px var(--spirit-void-glow); }
}

.reduce-motion .spirit-card-rarity-legendary { animation: none; }

/* Summon flourish */
.spirit-card-v2.summoning {
    animation: spiritSummon 600ms var(--ease-spring) forwards;
}

@keyframes spiritSummon {
    0%   { opacity: 0; transform: scale(0.6) translateY(40px); }
    60%  { opacity: 1; transform: scale(1.08) translateY(-4px); }
    100% { opacity: 1; transform: scale(1) translateY(0); }
}

.reduce-motion .spirit-card-v2.summoning { animation: none; opacity: 1; transform: none; }
`;

