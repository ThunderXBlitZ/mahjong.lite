/**
 * Audio synth bank — procedurally generates the 12 SFX described in the
 * plan from oscillator graphs. This is the v0 audio while real samples
 * are being sourced in a follow-up.
 *
 * Each effect is a short Web Audio program that runs entirely on the
 * AudioContext from `audio.js` and respects the global SFX volume.
 * They are tone-targeted to:
 *   tile-click       soft stone tap
 *   tile-select      ringing chime
 *   meld-snap        magnetic thunk
 *   score-tick       rising bell pitched up per call
 *   score-complete   deep gong
 *   level-win        ascending choir stack
 *   shop-transition  stone door slide
 *   button-hover     whisper
 *   error            muted gong
 *   spirit-summon    ethereal swell
 *   draw             parchment slide
 *   shuffle          stones tumbling
 */

import { audio } from './audio.js';
import { getSettings } from './motion.js';

let installed = false;

export function installSynthBank() {
    if (installed) return;
    installed = true;

    // Replace `audio.play(name)` so it routes through these synth voices.
    const originalPlay = audio.play.bind(audio);
    audio.play = function (name, opts = {}) {
        // Prefer real registered sample if it exists
        if (audio.buffers && audio.buffers.has && audio.buffers.has(name)) {
            return originalPlay(name, opts);
        }
        const ctx = audio.ensureCtx();
        if (!ctx || !audio.master) return;
        const volume = getSettings().sfxVolume;
        if (volume <= 0) return;
        const synth = SYNTH_VOICES[name];
        if (!synth) return;
        try {
            synth(ctx, audio.master, opts);
        } catch (err) {
            // Synth failures must never break gameplay
            console.warn('synth failed for', name, err);
        }
    };
}

/** Helper: ADSR-shaped oscillator burst */
function tone(ctx, dest, {
    type = 'sine',
    freq = 440,
    detune = 0,
    duration = 0.12,
    attack = 0.005,
    release = 0.08,
    gain = 0.3
}) {
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;

    const g = ctx.createGain();
    g.gain.value = 0;

    osc.connect(g);
    g.connect(dest);

    const peak = gain;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + duration + release);

    osc.start(t0);
    osc.stop(t0 + duration + release + 0.05);
    return { osc, gain: g };
}

/** Helper: short noise burst with bandpass filter */
function noiseBurst(ctx, dest, {
    duration = 0.08,
    bandHz = 1200,
    bandQ = 6,
    gain = 0.2,
    attack = 0.003,
    release = 0.05
}) {
    const t0 = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * (duration + release));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1);

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = bandHz;
    filt.Q.value = bandQ;

    const g = ctx.createGain();
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + duration + release);

    src.connect(filt);
    filt.connect(g);
    g.connect(dest);
    src.start(t0);
    src.stop(t0 + duration + release + 0.05);
}

const SYNTH_VOICES = {
    'tile-click': (ctx, dest) => {
        noiseBurst(ctx, dest, { duration: 0.04, bandHz: 2400, bandQ: 9, gain: 0.18 });
        tone(ctx, dest, { type: 'sine', freq: 720, duration: 0.05, attack: 0.002, release: 0.05, gain: 0.10 });
    },

    'tile-select': (ctx, dest) => {
        tone(ctx, dest, { type: 'sine', freq: 880,  duration: 0.18, attack: 0.005, release: 0.30, gain: 0.18 });
        tone(ctx, dest, { type: 'sine', freq: 1320, duration: 0.16, attack: 0.005, release: 0.28, gain: 0.10 });
    },

    'meld-snap': (ctx, dest) => {
        tone(ctx, dest, { type: 'triangle', freq: 220, duration: 0.06, attack: 0.001, release: 0.08, gain: 0.32 });
        tone(ctx, dest, { type: 'sine',     freq: 110, duration: 0.07, attack: 0.001, release: 0.10, gain: 0.22 });
        noiseBurst(ctx, dest, { duration: 0.04, bandHz: 350, bandQ: 4, gain: 0.18 });
    },

    'score-tick': (ctx, dest, opts = {}) => {
        const pitch = opts.pitch || 1;
        const base = 660 * pitch;
        tone(ctx, dest, { type: 'sine', freq: base, duration: 0.10, attack: 0.003, release: 0.18, gain: 0.16 });
        tone(ctx, dest, { type: 'sine', freq: base * 1.5, duration: 0.08, attack: 0.003, release: 0.14, gain: 0.08 });
    },

    'score-complete': (ctx, dest) => {
        // Deep gong — low fundamental + harmonics + slow release
        const t0 = ctx.currentTime;
        [110, 220, 330, 660].forEach((f, i) => {
            tone(ctx, dest, {
                type: 'sine', freq: f,
                duration: 0.25, release: 0.7 + i * 0.05,
                gain: 0.22 / Math.sqrt(i + 1)
            });
        });
        noiseBurst(ctx, dest, { duration: 0.06, bandHz: 600, bandQ: 3, gain: 0.10 });
    },

    'level-win': (ctx, dest) => {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
            setTimeout(() => {
                tone(ctx, dest, { type: 'triangle', freq, duration: 0.15, release: 0.25, gain: 0.20 });
                tone(ctx, dest, { type: 'sine',     freq: freq * 2, duration: 0.12, release: 0.20, gain: 0.10 });
            }, i * 110);
        });
    },

    'shop-transition': (ctx, dest) => {
        // Slow filter sweep over noise — stone door rumble
        noiseBurst(ctx, dest, { duration: 0.45, bandHz: 200, bandQ: 1.4, gain: 0.18, attack: 0.05, release: 0.25 });
        tone(ctx, dest, { type: 'sine', freq: 80, duration: 0.45, release: 0.25, gain: 0.14 });
    },

    'button-hover': (ctx, dest) => {
        noiseBurst(ctx, dest, { duration: 0.04, bandHz: 6400, bandQ: 4, gain: 0.06, attack: 0.005, release: 0.05 });
    },

    'error': (ctx, dest) => {
        tone(ctx, dest, { type: 'square',   freq: 110, duration: 0.10, release: 0.12, gain: 0.18 });
        tone(ctx, dest, { type: 'triangle', freq: 165, duration: 0.10, release: 0.12, gain: 0.10 });
    },

    'spirit-summon': (ctx, dest) => {
        // Ethereal swell — detuned sines with slow attack
        const t0 = ctx.currentTime;
        [392, 587.33, 783.99].forEach((freq, i) => {
            tone(ctx, dest, {
                type: 'sine', freq,
                duration: 0.45, attack: 0.20, release: 0.55,
                gain: 0.12,
                detune: (i - 1) * 6
            });
        });
        noiseBurst(ctx, dest, { duration: 0.30, bandHz: 4000, bandQ: 2, gain: 0.06 });
    },

    'draw': (ctx, dest) => {
        noiseBurst(ctx, dest, { duration: 0.08, bandHz: 3000, bandQ: 2, gain: 0.10 });
    },

    'shuffle': (ctx, dest) => {
        // Multiple short noise bursts cascading
        for (let i = 0; i < 4; i++) {
            setTimeout(() => {
                noiseBurst(ctx, dest, {
                    duration: 0.06,
                    bandHz: 800 + Math.random() * 1500,
                    bandQ: 3,
                    gain: 0.10
                });
            }, i * 60);
        }
    }
};
