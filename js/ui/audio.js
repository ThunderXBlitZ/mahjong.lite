/**
 * Audio bank — a thin sample player wrapping Web Audio.
 *
 * Phase 1 ships with no committed samples; `play()` is a no-op until
 * `register()` is called with an ArrayBuffer (or URL) for a given name.
 * Phase 5 will source the 12 SFX listed in the plan and register them.
 *
 * Each sample slot supports per-call gain and pitch variation, so the
 * same hit can sound subtly different across rapid fire-events
 * (score ticks, tile clicks).
 */

import { getSettings, onSettingsChange } from './motion.js';

const SAMPLE_NAMES = [
    'tile-click',
    'tile-select',
    'meld-snap',
    'score-tick',
    'score-complete',
    'level-win',
    'shop-transition',
    'button-hover',
    'error',
    'spirit-summon',
    'draw',
    'shuffle'
];

class AudioBank {
    constructor() {
        this.ctx = null;
        this.master = null;
        this.buffers = new Map();
        this.unlocked = false;
        this.volume = getSettings().sfxVolume;

        onSettingsChange((s) => {
            this.volume = s.sfxVolume;
            if (this.master) this.master.gain.value = this.volume;
        });

        if (typeof window !== 'undefined') {
            const unlock = () => this.unlock();
            ['pointerdown', 'keydown', 'touchstart'].forEach((evt) =>
                window.addEventListener(evt, unlock, { once: true, passive: true })
            );
        }
    }

    ensureCtx() {
        if (this.ctx) return this.ctx;
        const Ctor = typeof window !== 'undefined'
            ? (window.AudioContext || window.webkitAudioContext)
            : null;
        if (!Ctor) return null;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume;
        this.master.connect(this.ctx.destination);
        return this.ctx;
    }

    unlock() {
        const ctx = this.ensureCtx();
        if (!ctx) return;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        this.unlocked = true;
    }

    /**
     * Register a sample under a name.
     * `source` may be:
     *   - an ArrayBuffer (decoded immediately)
     *   - a string URL (fetched + decoded lazily)
     */
    async register(name, source) {
        if (!SAMPLE_NAMES.includes(name)) {
            console.warn(`AudioBank: unknown sample name "${name}"`);
        }
        const ctx = this.ensureCtx();
        if (!ctx) return;
        try {
            let arrayBuffer;
            if (typeof source === 'string') {
                const res = await fetch(source);
                arrayBuffer = await res.arrayBuffer();
            } else if (source instanceof ArrayBuffer) {
                arrayBuffer = source;
            } else {
                return;
            }
            const buffer = await ctx.decodeAudioData(arrayBuffer);
            this.buffers.set(name, buffer);
        } catch (err) {
            console.warn(`AudioBank: failed to register "${name}"`, err);
        }
    }

    play(name, opts = {}) {
        if (this.volume <= 0) return;
        const ctx = this.ensureCtx();
        if (!ctx) return;
        const buffer = this.buffers.get(name);
        if (!buffer) return;
        const { gain = 1, pitch = 1 } = opts;

        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = pitch;

        const g = ctx.createGain();
        g.gain.value = gain;

        src.connect(g);
        g.connect(this.master);
        try {
            src.start();
        } catch {
            /* already running, ignore */
        }
    }
}

export const audio = new AudioBank();
export const SAMPLE_BANK = SAMPLE_NAMES;
