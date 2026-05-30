# Mahjang — Spirit World Prototype

A roguelike Mahjong game with a Spirit World aesthetic.
You play melds on a sacred altar; clearing levels lets you summon spirits
that warp the scoring rules.

## Modes (current prototype)

- **Standard** (`standard.html`) — Full Spirit-World tuned mode. Melds, pungs,
  pair, chow, kong, dragon trio, four winds, and other live combos. Shop
  between levels offers spirits + hand-type upgrades.
- **Index** (`index.html`) — Spirit World main menu.
- Other modes (daily, puzzle, roguelike, speed, versus) are stubs.

## What ships in this prototype

- Melds and hand gameplay (pair, pung, chow, kong, dragon trio, winds, etc.)
- Shop with spirit summons + hand-type upgrades
- Levels 1-10 with escalating chip targets

## The Spirit-World UI Layer

A vanilla ES-module design system that overlays the existing game logic.

- `css/spirit-world.css` — palette tokens, typography, shared chrome.
- `js/ui/motion.js` — settings (Reduce Motion, SFX volume, animation speed),
  one-shot device benchmark, particle budget scaler, settings persistence.
- `js/ui/audio.js` + `js/ui/audio-synth.js` — Web Audio bank with
  procedurally-synthesised SFX for the 12 game events. Real samples can
  be registered via `audio.register(name, source)` and they take
  precedence over the synth voices.
- `js/ui/settings.js` — gear icon + modal in the top right.
- `js/ui/svg-tile.js` — inline-SVG tiles with carved stone gradient
  + suit-coloured Unicode mahjong glyphs, hover/selected/enhanced/
  face-down states, ARIA labels.
- `js/ui/altar.js` — top-down altar background: rotating rune rings,
  four corner suit stones (bamboo / dots / chars / void), drifting fog,
  central wall stack synced to the live deck count.
- `js/ui/score-choreography.js` — five-stage scoring sequence
  (snap → aura → chip ticks → mult slam → dissolve), auto-scaled by
  animation-speed setting and collapsed to a fade in Reduce-Motion mode.
- `js/ui/spirit-portrait.js` — animated SVG portraits inside stone-tablet
  frames with rarity ribbons. Six hand-illustrated portraits (red /
  green / white dragon, east wind, lucky cat, phoenix) plus a
  procedural sigil for everything else, deterministic by spirit id.

`standard.html` exposes the design-system entry points to its legacy
non-module script through the `window.SpiritWorld` object.

## Accessibility

- Reduce Motion toggle (in Settings) collapses every animation to a
  short fade and freezes ambient ring/fog motion.
- Animation-speed segmented control: 0.5x / 1x / 1.5x.
- SFX volume slider (0-100%, persisted to `localStorage`).
- All tiles are focusable (`tabindex=0`), labelled with `aria-label`,
  and selectable via Enter or Space.
- An off-screen ARIA live region announces hand played, level cleared,
  spirit summoned, and error states.
- Score element is itself `aria-live="polite"` so screen readers
  announce score changes.
- Particle budget auto-scales on first launch via a frame-budget
  benchmark; mid-tier mobile devices automatically get fewer motes.

## Files of note

- `index.html` — main menu (Spirit World re-skin)
- `standard.html` — gameplay
- `js/ui/*.js` — design system
- `css/spirit-world.css` — design tokens

## Running

Open `index.html` in any modern browser. No build step.
