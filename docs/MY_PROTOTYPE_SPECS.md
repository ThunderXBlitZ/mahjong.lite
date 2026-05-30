# Mahjong Spirits - Prototype Tech Specs

## Overview

A Balatro-inspired tile game using Mahjong tiles. Score points by forming melds (pairs, pungs, chows) to beat level targets.

**Core Loop:** Draw tiles → Form melds → Score (Chips × Mult) → Beat target → Shop → Next level

---

## Scope (MVP Demo)

Based on prototype requirements:
- Melds and hand gameplay with pung
- Shop with basic boosts
- 5 levels (progressive difficulty)
- Zen mode (no fail state)

---

## Game Systems

### 1. Tile Set (Simplified)

**For prototype, use 72 tiles (subset of full 144):**

| Type | Tiles | Count |
|------|-------|-------|
| Dots | 1-9 | 4 each = 36 |
| Bamboo | 1-9 | 4 each = 36 |

*Honours, Characters, and Flowers deferred to full game.*

### 2. Melds & Scoring

| Meld | Definition | Base Chips | Base Mult |
|------|------------|------------|-----------|
| Pair | 2 identical tiles | 10 | 1× |
| Chow | 3 consecutive same-suit | 20 | 2× |
| Pung | 3 identical tiles | 30 | 3× |
| Hand | 4 melds + 1 pair (14 tiles) | 100 | 5× |

**Score Formula:** `(Base Chips + Tile Bonuses) × (Base Mult × Spirit Mults)`

### 3. Turn Structure

```
Player Hand: 13 tiles (drawn from wall of 72)

Each Round:
1. View hand
2. Select tiles to form a meld (2-3 tiles)
3. Score the meld
4. Draw replacement tiles
5. Repeat until hands exhausted or target met

Constraints:
- Hands per round: 4
- Discards per round: 3
```

### 4. Level Progression

| Level | Target Score | Hands | Discards | Unlock |
|-------|-------------|-------|----------|--------|
| 1 | 100 | 4 | 3 | Start |
| 2 | 300 | 4 | 3 | Beat L1 |
| 3 | 800 | 4 | 2 | Beat L2 |
| 4 | 2,000 | 3 | 2 | Beat L3 |
| 5 | 5,000 | 3 | 2 | Beat L4 |

### 5. Spirits (Jokers Equivalent)

**Prototype includes 6 spirits:**

| Spirit | Effect | Rarity | Cost |
|--------|--------|--------|------|
| Red Dragon | +10 Mult | Common | $3 |
| Green Dragon | +20 Chips per meld | Common | $3 |
| White Dragon | +1 Hand per round | Uncommon | $5 |
| East Wind | ×1.5 Mult on Pungs | Uncommon | $5 |
| Lucky Cat | +$2 per meld scored | Rare | $7 |
| Phoenix | ×2 Mult (once per round) | Rare | $8 |

**Spirit Slots:** Max 3 active spirits

### 6. Shop System

**Appears after each level:**

```
Shop Contents:
- 2-3 random Spirits
- 1 "Reroll" option ($1)
- 1 "Skip" option (gain $1)

Starting Money: $4
Earn: $3 base + interest (10% of held money, max $5)
```

### 7. Zen Mode

- No fail state (unlimited attempts per level)
- No score leaderboard
- Progress saves between sessions
- Purpose: Learn mechanics, casual play

---

## Technical Architecture

### File Structure

```
/
├── index.html          (menu - exists)
├── zen.html            (zen mode entry)
├── js/
│   ├── tiles.js        (tile generation, shuffling)
│   ├── melds.js        (meld detection, scoring)
│   ├── game.js         (game state, turn logic)
│   ├── spirits.js      (spirit effects)
│   ├── shop.js         (shop logic)
│   ├── ui.js           (rendering, animations)
│   └── storage.js      (localStorage for progress)
├── css/
│   └── game.css        (styles)
└── assets/
    └── tiles/          (tile images or CSS sprites)
```

### Data Structures

```javascript
// Tile
{
  id: "dots-3-2",      // suit-rank-instance
  suit: "dots",        // dots | bamboo
  rank: 3,             // 1-9
  selected: false
}

// Meld
{
  type: "pung",        // pair | chow | pung
  tiles: [tile, tile, tile],
  chips: 30,
  mult: 3
}

// Spirit
{
  id: "red-dragon",
  name: "Red Dragon",
  effect: { type: "add_mult", value: 10 },
  rarity: "common",
  cost: 3
}

// GameState
{
  level: 1,
  score: 0,
  target: 100,
  money: 4,
  hand: [],            // current 13 tiles
  wall: [],            // remaining tiles
  spirits: [],         // max 3
  handsLeft: 4,
  discardsLeft: 3
}
```

### Key Functions

```javascript
// tiles.js
createDeck()           // Generate 72 tiles
shuffle(deck)          // Fisher-Yates shuffle
drawTiles(n)           // Draw n tiles from wall

// melds.js
detectMelds(hand)      // Find all possible melds
isPair(tiles)          // Check if valid pair
isChow(tiles)          // Check if valid chow
isPung(tiles)          // Check if valid pung
scoreMeld(meld, spirits) // Calculate chips × mult

// game.js
startLevel(n)          // Initialize level n
playMeld(tiles)        // Submit selected tiles as meld
discard(tiles)         // Discard selected tiles, draw new
endRound()             // Check win/loss, proceed
applySpirits(meld)     // Apply spirit effects to score

// shop.js
generateShop()         // Create shop offerings
buySpirit(spirit)      // Purchase and equip spirit
reroll()               // Refresh shop ($1)
skip()                 // Skip shop (+$1)
```

---

## UI Wireframe

```
┌─────────────────────────────────────────────────┐
│  LEVEL 1          SCORE: 150 / 100      $4      │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌───┐ ┌───┐ ┌───┐                             │
│  │ S │ │ S │ │ S │  ← Spirits (max 3)          │
│  └───┘ └───┘ └───┘                             │
│                                                 │
│  Hands: ●●●○    Discards: ●●○                  │
│                                                 │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌───┬───┬───┬───┬───┬───┬───┬───┬───┬───┬───┬───┬───┐
│  │ 1 │ 2 │ 3 │ 3 │ 3 │ 5 │ 6 │ 7 │ 8 │ 8 │ 9 │ 9 │ 9 │ ← Hand
│  │ D │ D │ D │ D │ D │ B │ B │ B │ B │ B │ B │ B │ B │
│  └───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┘
│                                                 │
│      [ PLAY MELD ]        [ DISCARD ]          │
│                                                 │
└─────────────────────────────────────────────────┘
```

**Shop Screen:**
```
┌─────────────────────────────────────────────────┐
│  SHOP                                    $7     │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌─────────────┐  ┌─────────────┐              │
│  │ Red Dragon  │  │ East Wind   │              │
│  │ +10 Mult    │  │ ×1.5 Pung   │              │
│  │    $3       │  │    $5       │              │
│  └─────────────┘  └─────────────┘              │
│                                                 │
│  [ Reroll $1 ]              [ Skip +$1 ]       │
│                                                 │
│                [ CONTINUE ]                     │
└─────────────────────────────────────────────────┘
```

---

## Implementation Order

1. **Phase 1: Core Tiles**
   - Tile data structure
   - Deck generation (72 tiles)
   - Hand rendering (13 tiles)
   - Tile selection UI

2. **Phase 2: Meld System**
   - Meld detection (pair, chow, pung)
   - Scoring calculation
   - Play meld action
   - Draw replacement tiles

3. **Phase 3: Game Loop**
   - Level targets
   - Hands/discards tracking
   - Win/lose conditions
   - Level progression

4. **Phase 4: Spirits & Shop**
   - Spirit effects
   - Shop generation
   - Buy/reroll/skip actions
   - Spirit slots UI

5. **Phase 5: Polish**
   - Animations (tile flip, score pop)
   - Sound effects (optional)
   - localStorage persistence
   - Zen mode toggle

---

## Success Criteria

Demo is complete when:
- [x] Player can form melds from 13-tile hand
- [x] Score displays as Chips × Mult
- [x] 5 levels with increasing targets (actually 10 levels implemented)
- [x] Shop appears with 2+ spirits
- [x] Spirits modify scoring
- [x] Progress persists (localStorage)
- [x] Zen mode has no fail state

---

## Out of Scope (Full Game)

- Full 144 tile set (honours, characters, flowers)
- Kong melds
- Boss blinds with special rules
- Story mode / roguelike map
- Multiplayer versus mode
- Achievements / unlocks
- Tarot / planet card equivalents
