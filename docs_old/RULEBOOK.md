# MAHJONG SPIRITS
## Official Rulebook

```
╔══════════════════════════════════════════════════════════════╗
║                    A ROGUELIKE TILE GAME                     ║
║                  Inspired by Balatro & Mahjong               ║
╚══════════════════════════════════════════════════════════════╝
```

---

# TABLE OF CONTENTS

1. [Introduction](#1-introduction)
2. [Game Setup](#2-game-setup)
3. [The Tiles](#3-the-tiles)
4. [Valid Hands](#4-valid-hands)
5. [Scoring System](#5-scoring-system)
6. [Spirits](#6-spirits)
7. [The Shop](#7-the-shop)
8. [Level Progression](#8-level-progression)
9. [Strategy Guide](#9-strategy-guide)
10. [Quick Reference](#10-quick-reference)

---

# 1. INTRODUCTION

**Mahjong Spirits** is a single-player roguelike card game where you form Mahjong tile combinations to score points. Collect powerful Spirits that modify your scoring, upgrade your hands, and battle through 10 increasingly difficult levels.

### Core Loop
```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Draw Tiles │ -> │ Form Hands  │ -> │   Score!    │
└─────────────┘    └─────────────┘    └─────────────┘
       ↑                                     │
       │           ┌─────────────┐           │
       └───────────│    Shop     │<──────────┘
                   └─────────────┘
```

### Victory Condition
Complete all 10 levels by reaching the target score in each.

### Defeat Condition
Run out of hands before reaching the target score.

---

# 2. GAME SETUP

### Starting a Run
- Begin at **Level 1** with a target of **300 points**
- Start with **0 Gold**
- No Spirits equipped
- All hand types at **Level 1**

### Each Level Begins With
- Fresh shuffled deck of 136 tiles
- 14 tiles drawn to your hand
- Score reset to 0
- Hands and Discards reset (based on level)

### Resources Per Level

| Resource | Purpose | Levels 1-5 | Levels 6-10 |
|----------|---------|------------|-------------|
| Hands | Play tile combinations | 4 (L1-5) | 3 (L6-10) |
| Discards | Swap unwanted tiles | 3 (L1-4), 2 (L5) | 2 (L6-9), 1 (L10) |

---

# 3. THE TILES

The game uses a traditional Mahjong tile set of **136 tiles**.

## Suited Tiles (108 total)

Three suits, each with values 1-9, four copies of each:

### Dots (Circles) - Blue
```
┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐
│ 1 │ │ 2 │ │ 3 │ │ 4 │ │ 5 │ │ 6 │ │ 7 │ │ 8 │ │ 9 │
│ ● │ │ ● │ │ ● │ │ ● │ │ ● │ │ ● │ │ ● │ │ ● │ │ ● │
└───┘ └───┘ └───┘ └───┘ └───┘ └───┘ └───┘ └───┘ └───┘
```

### Bamboo (Sticks) - Green
```
┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐
│ 1 │ │ 2 │ │ 3 │ │ 4 │ │ 5 │ │ 6 │ │ 7 │ │ 8 │ │ 9 │
│ ║ │ │ ║ │ │ ║ │ │ ║ │ │ ║ │ │ ║ │ │ ║ │ │ ║ │ │ ║ │
└───┘ └───┘ └───┘ └───┘ └───┘ └───┘ └───┘ └───┘ └───┘
```

### Characters (Numbers) - Red
```
┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐
│ 1 │ │ 2 │ │ 3 │ │ 4 │ │ 5 │ │ 6 │ │ 7 │ │ 8 │ │ 9 │
│ 字 │ │ 字 │ │ 字 │ │ 字 │ │ 字 │ │ 字 │ │ 字 │ │ 字 │
└───┘ └───┘ └───┘ └───┘ └───┘ └───┘ └───┘ └───┘ └───┘
```

## Honor Tiles (28 total)

### Winds (16 tiles) - Purple
```
┌───┐ ┌───┐ ┌───┐ ┌───┐
│ E │ │ S │ │ W │ │ N │    4 copies each
│ 風 │ │ 風 │ │ 風 │ │ 風 │    Worth: 10 chips
└───┘ └───┘ └───┘ └───┘
```

### Dragons (12 tiles) - Orange
```
┌───┐ ┌───┐ ┌───┐
│ R │ │ G │ │ W │    4 copies each
│ 中 │ │ 發 │ │ 白 │    Worth: 10 chips
└───┘ └───┘ └───┘
```

## Tile Chip Values

| Tile Type | Chip Value |
|-----------|------------|
| Number 1 | 1 chip |
| Number 2 | 2 chips |
| ... | ... |
| Number 9 | 9 chips |
| Winds | 10 chips |
| Dragons | 10 chips |
| Enhanced | +20 bonus |

---

# 4. VALID HANDS

Select tiles from your hand to form these combinations:

## Basic Hands

### PAIR (2 tiles)
Two identical tiles (same suit AND value)
```
┌───┐ ┌───┐
│ 5 │ │ 5 │  = PAIR
│ ● │ │ ● │
└───┘ └───┘
```

### PUNG (3 tiles)
Three identical tiles
```
┌───┐ ┌───┐ ┌───┐
│ 7 │ │ 7 │ │ 7 │  = PUNG
│ ║ │ │ ║ │ │ ║ │
└───┘ └───┘ └───┘
```

### KONG (4 tiles)
Four identical tiles
```
┌───┐ ┌───┐ ┌───┐ ┌───┐
│ 3 │ │ 3 │ │ 3 │ │ 3 │  = KONG
│ 字 │ │ 字 │ │ 字 │ │ 字 │
└───┘ └───┘ └───┘ └───┘
```

### CHOW (3 tiles)
Three sequential numbers of the SAME suit
```
┌───┐ ┌───┐ ┌───┐
│ 4 │ │ 5 │ │ 6 │  = CHOW
│ ● │ │ ● │ │ ● │
└───┘ └───┘ └───┘
```
**Note:** Winds and Dragons cannot form Chows!

## Compound Hands

### TWO PAIRS (4 tiles)
Two separate pairs
```
┌───┐ ┌───┐   ┌───┐ ┌───┐
│ 2 │ │ 2 │ + │ 8 │ │ 8 │  = TWO PAIRS
│ ● │ │ ● │   │ ║ │ │ ║ │
└───┘ └───┘   └───┘ └───┘
```

### PUNG + PAIR (5 tiles)
One pung and one pair
```
┌───┐ ┌───┐ ┌───┐   ┌───┐ ┌───┐
│ 4 │ │ 4 │ │ 4 │ + │ R │ │ R │  = PUNG + PAIR
│ 字 │ │ 字 │ │ 字 │   │ 中 │ │ 中 │
└───┘ └───┘ └───┘   └───┘ └───┘
```

### ALL PUNGS (6 tiles)
Two separate pungs
```
┌───┐ ┌───┐ ┌───┐   ┌───┐ ┌───┐ ┌───┐
│ 1 │ │ 1 │ │ 1 │ + │ 9 │ │ 9 │ │ 9 │  = ALL PUNGS
│ ● │ │ ● │ │ ● │   │ ║ │ │ ║ │ │ ║ │
└───┘ └───┘ └───┘   └───┘ └───┘ └───┘
```

### FULL HOUSE (7 tiles)
One pung and two pairs
```
┌───┐ ┌───┐ ┌───┐   ┌───┐ ┌───┐   ┌───┐ ┌───┐
│ 6 │ │ 6 │ │ 6 │ + │ 3 │ │ 3 │ + │ W │ │ W │  = FULL HOUSE
│ ║ │ │ ║ │ │ ║ │   │ 字 │ │ 字 │   │ 白 │ │ 白 │
└───┘ └───┘ └───┘   └───┘ └───┘   └───┘ └───┘
```

---

# 5. SCORING SYSTEM

## The Formula

```
╔═══════════════════════════════════════════════════════════════╗
║  TOTAL SCORE = (Base Chips + Tile Chips + Bonuses) × Mult    ║
╚═══════════════════════════════════════════════════════════════╝
```

## Base Hand Scores

| Hand Type | Base Chips | Base Mult | Tiles |
|-----------|-----------|-----------|-------|
| Pair | 10 | ×1.0 | 2 |
| Chow | 25 | ×1.5 | 3 |
| Pung | 30 | ×2.0 | 3 |
| Two Pairs | 25 | ×2.0 | 4 |
| Pung + Pair | 50 | ×3.0 | 5 |
| Kong | 60 | ×3.0 | 4 |
| Full House | 80 | ×4.0 | 7 |
| All Pungs | 100 | ×5.0 | 6 |

## Score Calculation Example

```
Hand: Pung of Bamboo 7s

Base Chips:     30 (Pung base)
Tile Chips:   + 21 (7 + 7 + 7)
              ────
Total Chips:    51

Multiplier:   × 2.0 (Pung base)
              ────
FINAL SCORE:   102 points
```

## With Spirit Bonuses

```
Hand: Pung of Bamboo 7s
Spirit: "Bamboo Spirit" (+10 chips per Bamboo tile)
Spirit: "Lucky Seven" (×1.5 mult if any 7s)

Base Chips:     30
Tile Chips:   + 21
Spirit Bonus: + 30 (3 Bamboo × 10)
              ────
Total Chips:    81

Base Mult:    × 2.0
Spirit Mult:  × 1.5 (Lucky Seven)
              ────
Total Mult:   × 3.0

FINAL SCORE:   243 points
```

## Upgrading Hands

Each hand type can be upgraded in the shop:

| Upgrade Level | Chip Bonus | Mult Bonus |
|---------------|------------|------------|
| Level 1 (base) | +0 | +0 |
| Level 2 | +10 | +0.5 |
| Level 3 | +20 | +1.0 |
| Level 4 | +30 | +1.5 |
| etc. | +10/level | +0.5/level |

---

# 6. SPIRITS

Spirits are powerful modifiers that enhance your scoring. They activate automatically when conditions are met.

## Rarity Tiers

| Rarity | Shop Price | Power Level |
|--------|-----------|-------------|
| Common | 5 Gold | Low |
| Uncommon | 10 Gold | Medium |
| Rare | 15 Gold | High |
| Legendary | 25 Gold | Extreme |

## Complete Spirit List

### COMMON SPIRITS (5 Gold)

| Spirit | Effect |
|--------|--------|
| 🔵 Dot Dragon | Dot tiles give +10 chips |
| 🟢 Bamboo Spirit | Bamboo tiles give +10 chips |
| 🔴 Character Ghost | Character tiles give +10 chips |
| 👯 Twin Spirits | Pairs give +1 mult |
| 🌊 River Flow | Chows give +20 chips |
| ☯️ Middle Path | 4-5-6 tiles give +12 chips |

### UNCOMMON SPIRITS (10 Gold)

| Spirit | Effect |
|--------|--------|
| 🔺 Trinity Force | Pungs give +2 mult |
| 🎰 High Roller | 7-8-9 tiles give +15 chips |
| 🌙 Low Tide | 1-2-3 tiles give +0.25 mult each |
| 💨 Wind Walker | Wind tiles give +20 chips |
| ✨ Gold Touch | +3 gold per hand played |

### RARE SPIRITS (15 Gold)

| Spirit | Effect |
|--------|--------|
| 🌀 Four Winds | Kongs give ×1.5 mult |
| 🐉 Dragon Heart | Dragon tiles give ×1.3 mult |
| 🍀 Lucky Seven | 7 tiles give ×1.5 mult |
| 💎 Perfectionist | All same suit gives +50 chips |
| 🎭 Chaos Master | 3+ different suits gives +2 mult |
| 🎴 Extra Hand | +1 hand per level |

### LEGENDARY SPIRITS (25 Gold)

| Spirit | Effect |
|--------|--------|
| ⚡ Mega Multiplier | +3 mult to ALL hands |
| 👑 Chip Lord | +30 chips to ALL hands |
| 🃏 Double Down | ×2 mult (but -1 hand per level) |

---

# 7. THE SHOP

After completing each level (except Level 10), you visit the Spirit Shop.

## Shop Contents

Each shop offers:
- **2-3 Spirits** (randomly selected from available pool)
- **1-2 Hand Upgrades** (for random hand types)

## Shop Actions

| Action | Cost | Effect |
|--------|------|--------|
| Buy Spirit | 5-25 Gold | Add spirit to your collection |
| Buy Upgrade | 8 Gold | +10 chips, +0.5 mult to hand type |
| Reroll | 5 Gold | Generate new shop items |
| Continue | Free | Proceed to next level |

## Gold Economy

| Source | Amount |
|--------|--------|
| Level Complete | 10 + (Level × 5) Gold |
| Gold Touch Spirit | +3 per hand played |

### Gold Earned Per Level

| Level | Completion Bonus |
|-------|-----------------|
| 1 | 15 Gold |
| 2 | 20 Gold |
| 3 | 25 Gold |
| 4 | 30 Gold |
| 5 | 35 Gold |
| 6 | 40 Gold |
| 7 | 45 Gold |
| 8 | 50 Gold |
| 9 | 55 Gold |
| 10 | Victory! |

---

# 8. LEVEL PROGRESSION

## Level Requirements

| Level | Target Score | Hands | Discards | Difficulty |
|-------|-------------|-------|----------|------------|
| 1 | 300 | 4 | 3 | Easy |
| 2 | 600 | 4 | 3 | Easy |
| 3 | 1,000 | 4 | 3 | Medium |
| 4 | 1,600 | 4 | 3 | Medium |
| 5 | 2,500 | 4 | 2 | Medium |
| 6 | 4,000 | 3 | 2 | Hard |
| 7 | 6,000 | 3 | 2 | Hard |
| 8 | 9,000 | 3 | 2 | Very Hard |
| 9 | 14,000 | 3 | 2 | Extreme |
| 10 | 20,000 | 3 | 1 | FINAL |

## Score Scaling Visualization

```
Level:  1    2    3    4    5    6    7    8    9    10
        │    │    │    │    │    │    │    │    │    │
   20k  │    │    │    │    │    │    │    │    │    ████
   14k  │    │    │    │    │    │    │    │    ████│
    9k  │    │    │    │    │    │    │    ████│    │
    6k  │    │    │    │    │    │    ████│    │    │
    4k  │    │    │    │    │    ████│    │    │    │
  2.5k  │    │    │    │    ████│    │    │    │    │
  1.6k  │    │    │    ████│    │    │    │    │    │
    1k  │    │    ████│    │    │    │    │    │    │
  600   │    ████│    │    │    │    │    │    │    │
  300   ████│    │    │    │    │    │    │    │    │
```

---

# 9. STRATEGY GUIDE

## Early Game (Levels 1-3)

### Goals
- Learn tile combinations
- Build up gold reserve
- Pick up 2-3 foundational spirits

### Recommended Spirits
- **Suit boosters** (Dot Dragon, Bamboo Spirit, etc.) - reliable chips
- **Twin Spirits** - pairs are common and easy
- **Gold Touch** - investment that pays off over multiple levels

### Tips
- Use discards liberally - you have plenty
- Aim for 75+ points per hand average
- Don't worry about complex hands yet

## Mid Game (Levels 4-6)

### Goals
- Develop synergies between spirits
- Start upgrading your best hand type
- Average 400-600 points per hand

### Recommended Spirits
- **Trinity Force** - pungs become very strong
- **High Roller** - 7-8-9 tiles are worth targeting
- **Lucky Seven** - huge mult boost

### Tips
- Focus on one or two hand types
- Upgrade hands that match your spirits
- Watch your discard count - it drops to 2

## Late Game (Levels 7-10)

### Goals
- Maximize multipliers
- Execute your build strategy
- 1000+ points per hand

### Recommended Spirits
- **Legendary spirits** - game-changing power
- **Stacking mult spirits** - multipliers compound
- **Extra Hand** - more attempts = more score

### Tips
- Mult is king in late game (×2.0 mult > +50 chips)
- Save discards for emergencies
- You need ~6,600 per hand in Level 10

## Build Archetypes

### The Pung Master
Focus: Pungs and All Pungs
Key Spirits: Trinity Force, Four Winds
Upgrades: Pung, All Pungs

### The Suit Specialist
Focus: Single suit for Perfectionist bonus
Key Spirits: One suit booster, Perfectionist
Upgrades: Chow (same suit sequences)

### The Lucky Gambler
Focus: 7-value tiles
Key Spirits: Lucky Seven, High Roller
Upgrades: Whatever you can make with 7s

### The Dragon Rider
Focus: Honor tiles
Key Spirits: Dragon Heart, Wind Walker
Upgrades: Pung (for honor tile pungs)

---

# 10. QUICK REFERENCE

## Controls

| Action | How |
|--------|-----|
| Select Tile | Click on tile |
| Deselect Tile | Click selected tile again |
| Play Hand | Click "PLAY HAND" button |
| Discard | Select tiles, click "DISCARD" |
| Sort Tiles | Click "SORT" button |

## Hand Requirements

```
PAIR:       ██ (2 same)
PUNG:       ███ (3 same)
KONG:       ████ (4 same)
CHOW:       ▲▲▲ (3 sequential, same suit)
TWO PAIR:   ██ ██
PUNG+PAIR:  ███ ██
ALL PUNGS:  ███ ███
FULL HOUSE: ███ ██ ██
```

## Spirit Rarity Colors

```
█ Common    - Gray border
█ Uncommon  - Green border
█ Rare      - Blue border
█ Legendary - Gold border (animated glow)
```

## Scoring Quick Calc

```
Score = Chips × Mult

Chips = Base + Tile Values + Spirit Bonuses
Mult = Base × Spirit Multipliers
```

---

```
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║                    GOOD LUCK, SPIRIT MASTER!                 ║
║                                                              ║
║              May your tiles align and multipliers stack.     ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
```

---

*Mahjong Spirits v1.0*
*A Roguelike Tile Game*
