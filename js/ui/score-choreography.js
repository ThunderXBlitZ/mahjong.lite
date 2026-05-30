/**
 * Score choreography — the per-meld scoring spectacle.
 *
 * Phases (timings at 1x animationSpeed):
 *   1. Magnetic snap            (0   - 200ms)
 *   2. Suit aura ramp           (200 - 400ms)
 *   3. Per-tile chip tick       (400 - 900ms, staggered 60ms apart)
 *   4. Multiplier slam          (900 - 1200ms)
 *   5. Resolution / dissolve    (1200 - 1500ms)
 *
 * Total ≤ 1500ms at 1x. Scales with `getAnimationSpeed()`.
 * Reduce-motion mode collapses the whole sequence into a single
 * 200ms fade-and-update.
 *
 * Public API:
 *   playMeldChoreography({ tiles, breakdown, totalScore, mult, scoreArea, scoreCounter, suitForCorner })
 *   showMultiplierSlam(scoreArea, value)
 *   spawnSpiritMotes(x, y, suit, count)
 */

import { audio } from './audio.js';
import { setSuitActivity } from './altar.js';
import { getAnimationSpeed, shouldAnimate, getParticleBudget } from './motion.js';

let stylesInjected = false;

function ensureChoreographyStyles() {
    if (stylesInjected) return;
    stylesInjected = true;
    const style = document.createElement('style');
    style.id = 'score-choreography-styles';
    style.textContent = CHOREOGRAPHY_CSS;
    document.head.appendChild(style);
}

const CHOREOGRAPHY_CSS = `
.choreo-snap {
    animation: choreoSnap 200ms var(--ease-spring) forwards;
}

@keyframes choreoSnap {
    0%   { transform: translateY(0) scale(1); }
    60%  { transform: translateY(-12px) scale(1.06); }
    100% { transform: translateY(-6px) scale(1.04); }
}

.choreo-aura {
    animation: choreoAura 600ms var(--ease-stone) forwards;
}

@keyframes choreoAura {
    0%   { filter: drop-shadow(0 0 0 currentColor); }
    50%  { filter: drop-shadow(0 0 18px currentColor) drop-shadow(0 0 36px currentColor); }
    100% { filter: drop-shadow(0 0 12px currentColor) drop-shadow(0 0 28px currentColor); }
}

.choreo-dissolve {
    animation: choreoDissolve 320ms var(--ease-stone) forwards;
}

@keyframes choreoDissolve {
    0%   { opacity: 1; transform: translateY(-6px) scale(1.04); filter: blur(0); }
    100% { opacity: 0; transform: translateY(-22px) scale(0.96); filter: blur(2px); }
}

.choreo-chip {
    position: fixed;
    pointer-events: none;
    z-index: 9000;
    font-family: var(--font-data);
    font-weight: 700;
    font-size: 1.05em;
    color: currentColor;
    text-shadow: 0 0 8px currentColor, 0 0 16px currentColor;
    will-change: transform, opacity;
}

.choreo-mote {
    position: fixed;
    pointer-events: none;
    z-index: 9000;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    box-shadow: 0 0 10px currentColor, 0 0 20px currentColor;
    will-change: transform, opacity;
}

.choreo-mult-slam {
    position: fixed;
    z-index: 9100;
    pointer-events: none;
    font-family: var(--font-data);
    font-weight: 700;
    color: var(--spirit-gold);
    text-shadow:
        0 0 16px var(--spirit-gold-glow),
        0 0 32px var(--spirit-gold-glow);
    animation: choreoMultSlam 380ms var(--ease-spring) forwards;
    transform-origin: center;
}

@keyframes choreoMultSlam {
    0%   { transform: translate(-50%, -50%) scale(2.4); opacity: 0; }
    25%  { transform: translate(-50%, -50%) scale(0.9); opacity: 1; }
    55%  { transform: translate(-50%, -50%) scale(1.15); opacity: 1; }
    100% { transform: translate(-50%, -50%) scale(1.0); opacity: 0; }
}

.choreo-flash {
    position: fixed;
    inset: 0;
    z-index: 8500;
    pointer-events: none;
    background: radial-gradient(ellipse at center, rgba(253, 230, 138, 0.35) 0%, transparent 60%);
    opacity: 0;
    animation: choreoFlash 400ms var(--ease-stone) forwards;
}

@keyframes choreoFlash {
    0%   { opacity: 0; }
    20%  { opacity: 1; }
    100% { opacity: 0; }
}

.choreo-shake { animation: choreoShake 280ms ease-out; }

@keyframes choreoShake {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-6px) rotate(-0.3deg); }
    40% { transform: translateX(6px)  rotate(0.3deg); }
    60% { transform: translateX(-4px) rotate(-0.2deg); }
    80% { transform: translateX(4px)  rotate(0.2deg); }
}

.reduce-motion .choreo-snap,
.reduce-motion .choreo-aura,
.reduce-motion .choreo-dissolve,
.reduce-motion .choreo-mult-slam,
.reduce-motion .choreo-flash,
.reduce-motion .choreo-shake { animation: none !important; }
`;

const SUIT_COLOR_VAR = {
    bamboo: 'var(--spirit-wood)',
    dots:   'var(--spirit-water)',
    chars:  'var(--spirit-fire)',
    wind:   'var(--spirit-void)',
    dragon: 'var(--spirit-void)'
};

function tileSuit(tile) {
    if (!tile) return 'wind';
    if (tile.type === 'number') return tile.suit;
    return tile.type;
}

function tileColorFor(tile) {
    return SUIT_COLOR_VAR[tileSuit(tile)] || 'var(--spirit-gold)';
}

function tileCornerKey(tile) {
    const suit = tileSuit(tile);
    return (suit === 'wind' || suit === 'dragon') ? 'void' : suit;
}

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function reducedFlow(opts) {
    const { tiles, totalScore, scoreArea, scoreCounter, onScoreCommit } = opts;
    if (typeof onScoreCommit === 'function') onScoreCommit(totalScore);
    if (scoreCounter && totalScore != null) {
        scoreCounter.textContent = String(totalScore);
    }
    if (scoreArea) {
        const flash = document.createElement('div');
        flash.className = 'choreo-flash';
        scoreArea.appendChild(flash);
        setTimeout(() => flash.remove(), 250);
    }
    audio.play('score-complete');
    return delay(200);
}

/**
 * Run the full meld choreography.
 *
 * Required:
 *   tiles            HTMLElement[] of the tiles being scored (in DOM order)
 *   breakdown        [{ tile, chips, mult }] per-tile data; length should match tiles
 *   totalScore       final score number to commit (after spirits)
 *   scoreArea        the play area element used for shake / flash
 *   scoreCounter     the element whose text shows the running running score
 *
 * Optional:
 *   prevScore        previous total score (used to animate counter)
 *   mult             total multiplier; the slam will display "× {mult}"
 *   tileData         alternative to breakdown when only colors per tile matter
 *   onScoreCommit(score)  called once the new score should be reflected in state
 */
export async function playMeldChoreography(opts) {
    ensureChoreographyStyles();
    const speed = getAnimationSpeed();
    const fullMotion = shouldAnimate();

    if (!fullMotion) {
        await reducedFlow(opts);
        return;
    }

    const {
        tiles = [],
        breakdown = [],
        totalScore = 0,
        prevScore = 0,
        mult = 1,
        scoreArea,
        scoreCounter,
        onScoreCommit
    } = opts;

    // ---- Phase 1: magnetic snap ----
    tiles.forEach((el) => {
        if (!el) return;
        el.classList.add('choreo-snap');
    });
    audio.play('meld-snap', { gain: 0.9 });
    await delay(220 / speed);

    // ---- Phase 2: suit aura ----
    tiles.forEach((el, i) => {
        if (!el) return;
        el.classList.add('choreo-aura');
        const data = breakdown[i];
        if (data && data.tile) setSuitActivity(tileCornerKey(data.tile), 0.9);
    });
    await delay(180 / speed);

    // ---- Phase 3: per-tile chip ticks ----
    let runningScore = prevScore;
    const targetEl = scoreCounter;
    const targetRect = targetEl ? targetEl.getBoundingClientRect() : null;

    for (let i = 0; i < tiles.length; i++) {
        const tileEl = tiles[i];
        const data = breakdown[i];
        if (!tileEl || !data) continue;

        const chip = document.createElement('div');
        chip.className = 'choreo-chip';
        chip.textContent = `+${data.chips}`;
        chip.style.color = tileColorFor(data.tile);

        const startRect = tileEl.getBoundingClientRect();
        chip.style.left = `${startRect.left + startRect.width / 2 - 18}px`;
        chip.style.top = `${startRect.top - 6}px`;
        document.body.appendChild(chip);

        const dx = targetRect ? (targetRect.left + targetRect.width / 2 - (startRect.left + startRect.width / 2)) : 0;
        const dy = targetRect ? (targetRect.top + targetRect.height / 2 - (startRect.top + startRect.height / 2)) : -120;

        chip.animate([
            { transform: 'translate(0,0) scale(1)',         opacity: 1 },
            { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - 20}px) scale(1.15)`, opacity: 1, offset: 0.55 },
            { transform: `translate(${dx}px, ${dy}px) scale(0.6)`,  opacity: 0 }
        ], {
            duration: 420 / speed,
            easing: 'cubic-bezier(0.4, 0.1, 0.2, 1)',
            fill: 'forwards'
        });

        // Pitch-rises 1.0 -> 1.4 across the run for a "rising bell stack"
        const pitch = 1 + (i / Math.max(1, tiles.length - 1)) * 0.45;
        audio.play('score-tick', { pitch, gain: 0.7 });

        // Increment displayed score on impact
        setTimeout(() => {
            runningScore += data.chips * data.mult;
            if (targetEl) targetEl.textContent = String(Math.round(runningScore));
            chip.remove();
        }, 420 / speed);

        await delay(60 / speed);
    }

    // wait out the final chip
    await delay(420 / speed);

    // Final score commit (locks in the canonical totalScore)
    if (typeof onScoreCommit === 'function') onScoreCommit(totalScore);
    if (targetEl) targetEl.textContent = String(totalScore);

    // ---- Phase 4: multiplier slam ----
    if (scoreArea) {
        const rect = scoreArea.getBoundingClientRect();
        const slam = document.createElement('div');
        slam.className = 'choreo-mult-slam';
        slam.style.left = `${rect.left + rect.width / 2}px`;
        slam.style.top = `${rect.top + rect.height / 2}px`;
        slam.style.fontSize = `${Math.min(96, Math.max(48, rect.height * 0.55))}px`;
        slam.textContent = `× ${mult}`;
        document.body.appendChild(slam);
        setTimeout(() => slam.remove(), 600 / speed);

        const flash = document.createElement('div');
        flash.className = 'choreo-flash';
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), 460 / speed);

        if (totalScore - prevScore >= 100) {
            scoreArea.classList.add('choreo-shake');
            setTimeout(() => scoreArea.classList.remove('choreo-shake'), 320 / speed);
        }
    }
    audio.play('score-complete');
    await delay(280 / speed);

    // ---- Phase 5: dissolve into spirit motes ----
    const budget = getParticleBudget();
    tiles.forEach((el, i) => {
        if (!el) return;
        const data = breakdown[i];
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        spawnSpiritMotes(cx, cy, data ? tileSuit(data.tile) : 'void', Math.round(8 * budget));
        el.classList.add('choreo-dissolve');
    });
    await delay(320 / speed);

    // Decay corner runes
    breakdown.forEach((d) => {
        if (d && d.tile) setSuitActivity(tileCornerKey(d.tile), 0.18);
    });
}

/**
 * Spawn N glowing motes from (x, y) drifting upward in a colored burst.
 */
export function spawnSpiritMotes(x, y, suit = 'void', count = 8) {
    ensureChoreographyStyles();
    if (count <= 0) return;
    const speed = getAnimationSpeed();
    const color = SUIT_COLOR_VAR[suit] || 'var(--spirit-gold)';
    for (let i = 0; i < count; i++) {
        const mote = document.createElement('div');
        mote.className = 'choreo-mote';
        mote.style.color = color;
        mote.style.left = `${x}px`;
        mote.style.top = `${y}px`;
        document.body.appendChild(mote);

        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const distance = 60 + Math.random() * 70;
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance - 40;

        mote.animate([
            { transform: 'translate(0, 0) scale(1.2)', opacity: 1 },
            { transform: `translate(${dx}px, ${dy}px) scale(0)`, opacity: 0 }
        ], {
            duration: (700 + Math.random() * 300) / speed,
            easing: 'cubic-bezier(0.2, 0.6, 0.2, 1)',
            fill: 'forwards'
        }).onfinish = () => mote.remove();
    }
}
