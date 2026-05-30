/**
 * Motion module — single source of truth for "should this animation run?"
 *
 * Three signals feed every visual decision:
 *   1. The OS / user `prefers-reduced-motion` query
 *   2. The persisted in-game Reduce Motion toggle
 *   3. A one-shot startup benchmark that estimates frame budget on this device
 *
 * Consumers read `getMotionLevel()` (returns 'full' | 'reduced'),
 * gate calls with `shouldAnimate()`, and scale particle counts by
 * `getParticleBudget()` (0..1 multiplier).
 */

const SETTINGS_KEY = 'mahjang-settings';

const DEFAULT_SETTINGS = {
    reduceMotion: false,
    sfxVolume: 0.7,
    animationSpeed: 1.0
};

let cachedSettings = null;
let cachedBudget = null;
let listeners = new Set();

function readSettings() {
    if (cachedSettings) return cachedSettings;
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        cachedSettings = raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
    } catch {
        cachedSettings = { ...DEFAULT_SETTINGS };
    }
    return cachedSettings;
}

function writeSettings(next) {
    cachedSettings = { ...readSettings(), ...next };
    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(cachedSettings));
    } catch {
        /* ignore */
    }
    applyReduceMotionClass();
    listeners.forEach((fn) => {
        try { fn(cachedSettings); } catch { /* noop */ }
    });
}

export function getSettings() {
    return { ...readSettings() };
}

export function updateSettings(patch) {
    writeSettings(patch);
}

export function onSettingsChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

export function prefersReducedMotion() {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function getMotionLevel() {
    const s = readSettings();
    if (s.reduceMotion) return 'reduced';
    if (prefersReducedMotion()) return 'reduced';
    return 'full';
}

export function shouldAnimate() {
    return getMotionLevel() === 'full';
}

export function getAnimationSpeed() {
    const s = readSettings();
    const speed = Number(s.animationSpeed);
    if (!Number.isFinite(speed) || speed <= 0) return 1;
    return speed;
}

/**
 * Scale a base duration by the user's animation-speed setting.
 * speed=2 means animations finish in half the time.
 */
export function scaleDuration(ms) {
    if (!shouldAnimate()) return Math.min(ms, 200);
    return ms / getAnimationSpeed();
}

/**
 * Particle budget — a 0..1 multiplier consumers apply to particle counts.
 * Reduced motion forces 0. Otherwise we run a one-shot benchmark and scale.
 */
export function getParticleBudget() {
    if (!shouldAnimate()) return 0;
    if (cachedBudget != null) return cachedBudget;
    cachedBudget = runBenchmark();
    return cachedBudget;
}

function runBenchmark() {
    if (typeof performance === 'undefined' || typeof window === 'undefined') return 1;
    const samples = [];
    const start = performance.now();
    let count = 0;
    let last = start;
    while (performance.now() - start < 32 && count < 8) {
        const now = performance.now();
        samples.push(now - last);
        last = now;
        count++;
    }
    const median = samples.sort((a, b) => a - b)[Math.floor(samples.length / 2)] || 16;
    if (median <= 18) return 1;
    if (median <= 25) return 0.7;
    if (median <= 35) return 0.45;
    return 0.25;
}

function applyReduceMotionClass() {
    if (typeof document === 'undefined') return;
    const reduce = getMotionLevel() === 'reduced';
    document.documentElement.classList.toggle('reduce-motion', reduce);
}

if (typeof window !== 'undefined' && window.matchMedia) {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.addEventListener) {
        mq.addEventListener('change', () => applyReduceMotionClass());
    }
}

if (typeof document !== 'undefined') {
    if (document.readyState !== 'loading') {
        applyReduceMotionClass();
    } else {
        document.addEventListener('DOMContentLoaded', applyReduceMotionClass, { once: true });
    }
}
