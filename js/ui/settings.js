/**
 * Settings modal — toggles Reduce Motion, SFX volume, animation speed.
 * Persists to localStorage via motion.js (single source of truth).
 *
 * Usage:
 *   import { mountSettings } from './settings.js';
 *   mountSettings();
 *
 * Mounts a fixed-position gear in the top-right corner and the modal
 * markup. Hidden until the gear is clicked.
 */

import { getSettings, updateSettings } from './motion.js';

let mounted = false;

export function mountSettings() {
    if (mounted) return;
    mounted = true;

    const gear = document.createElement('button');
    gear.className = 'settings-gear';
    gear.setAttribute('aria-label', 'Open settings');
    gear.innerHTML = '⚙';

    const modal = document.createElement('div');
    modal.className = 'settings-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-label', 'Settings');
    modal.innerHTML = `
        <div class="stone-panel stone-panel-strong settings-card">
            <div class="settings-title">Settings</div>

            <div class="settings-row">
                <span class="settings-row-label">Reduce Motion</span>
                <button class="settings-toggle" data-setting="reduceMotion" aria-label="Toggle reduce motion"></button>
            </div>

            <div class="settings-row">
                <span class="settings-row-label">SFX Volume</span>
                <span style="display: flex; align-items: center; gap: 12px;">
                    <input type="range" min="0" max="1" step="0.05" class="settings-slider" data-setting="sfxVolume">
                    <span class="settings-row-value" data-display="sfxVolume">70%</span>
                </span>
            </div>

            <div class="settings-row">
                <span class="settings-row-label">Animation Speed</span>
                <div class="settings-segmented" role="group" aria-label="Animation speed">
                    <button class="settings-segmented-option" data-setting="animationSpeed" data-value="0.5">0.5x</button>
                    <button class="settings-segmented-option" data-setting="animationSpeed" data-value="1">1x</button>
                    <button class="settings-segmented-option" data-setting="animationSpeed" data-value="1.5">1.5x</button>
                </div>
            </div>

            <div class="settings-actions">
                <button class="spirit-btn" data-action="close">Close</button>
            </div>
        </div>
    `;

    document.body.appendChild(gear);
    document.body.appendChild(modal);

    function open() { modal.classList.add('active'); refresh(); }
    function close() { modal.classList.remove('active'); }

    function refresh() {
        const s = getSettings();
        const toggle = modal.querySelector('[data-setting="reduceMotion"]');
        toggle.classList.toggle('on', !!s.reduceMotion);

        const slider = modal.querySelector('[data-setting="sfxVolume"]');
        slider.value = s.sfxVolume;
        modal.querySelector('[data-display="sfxVolume"]').textContent = `${Math.round(s.sfxVolume * 100)}%`;

        modal.querySelectorAll('[data-setting="animationSpeed"]').forEach((btn) => {
            btn.classList.toggle('active', Number(btn.dataset.value) === Number(s.animationSpeed));
        });
    }

    gear.addEventListener('click', open);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) close();
    });
    modal.querySelector('[data-action="close"]').addEventListener('click', close);

    modal.querySelector('[data-setting="reduceMotion"]').addEventListener('click', () => {
        const s = getSettings();
        updateSettings({ reduceMotion: !s.reduceMotion });
        refresh();
    });

    modal.querySelector('[data-setting="sfxVolume"]').addEventListener('input', (e) => {
        updateSettings({ sfxVolume: Number(e.target.value) });
        refresh();
    });

    modal.querySelectorAll('[data-setting="animationSpeed"]').forEach((btn) => {
        btn.addEventListener('click', () => {
            updateSettings({ animationSpeed: Number(btn.dataset.value) });
            refresh();
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) close();
    });

    refresh();
}
