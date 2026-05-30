# Mahjong Spirits - Game Rules & Specifications

## Overview

Mahjong Spirits is a roguelike tile game inspired by Balatro. Players form valid Mahjong hands to score points, collect Spirits that modify scoring, and progress through 10 increasingly difficult levels.

---

## Tutorial Mode

New players can access an **interactive tutorial** from the main menu by clicking "Learn to Play". The tutorial includes:

- **15 guided steps** that teach core mechanics
- **Highlighted UI elements** to show where to look
- **Hands-on practice** - form actual pairs and pungs
- **Rigged tiles** that guarantee learnable combinations
- **Skip option** for experienced players

The tutorial covers:
1. Understanding the goal and target scores
2. Managing resources (hands, discards, gold)
3. Recognizing tile types and suits
4. Learning valid hand combinations
5. Selecting and playing hands
6. Using the discard feature
7. Understanding spirits and the shop

---

## Objective

Beat the target score in each level using a limited number of hands and discards. Reach and complete Level 10 to win the game.

---

## Tile Set

The game uses a standard Mahjong tile set:

### Suited Tiles (108 tiles total)
| Suit | Symbol | Values | Copies |
|------|--------|--------|--------|
| Dots | ● | 1-9 | 4 each |
| Bamboo | ║ | 1-9 | 4 each |
| Characters | 字 | 1-9 | 4 each |

### Honor Tiles (28 tiles total)
| Type | Values | Copies |
|------|--------|--------|
| Winds | E, S, W, N | 4 each |
| Dragons | R (Red), G (Green), W (White) | 4 each |

**Total: 136 tiles**

---

## Hand Types & Scoring

Each hand type has a base score consisting of **Chips** and **Mult** (multiplier).

| Hand Type | Tiles Required | Base Chips | Base Mult |
|-----------|----------------|------------|-----------|
| **Pair** | 2 identical tiles | 10 | 1.0 |
| **Chow** | 3 sequential tiles (same suit) | 25 | 1.5 |
| **Pung** | 3 identical tiles | 30 | 2.0 |
| **Two Pairs** | 2 + 2 identical tiles | 25 | 2.0 |
| **Pung + Pair** | 3 + 2 identical tiles | 50 | 3.0 |
| **Kong** | 4 identical tiles | 60 | 3.0 |
| **Full House** | 3 + 2 + 2 identical tiles | 80 | 4.0 |
| **All Pungs** | 3 + 3 identical tiles | 100 | 5.0 |

### Score Calculation

```
Final Score = (Base Chips + Tile Values + Spirit Bonuses) × (Base Mult + Spirit Bonuses)
```

**Tile Values:**
- Number tiles: Face value (1-9)
- Wind tiles: 10 points
- Dragon tiles: 10 points
- Enhanced tiles: +20 bonus chips

---

## Gameplay Flow

### Starting a Level
1. A fresh deck is shuffled
2. Player draws 14 tiles
3. Hands and discards are reset based on level

### Turn Actions

**Play Hand**
- Select 2-8 tiles that form a valid hand
- Click "Play Hand" to score
- Played tiles are removed and replaced with new draws
- Uses 1 hand

**Discard**
- Select unwanted tiles
- Click "Discard" to remove them
- Discarded tiles are replaced with new draws
- Uses 1 discard

**Sort**
- Arranges tiles by suit and value
- No cost

### Level End Conditions
- **Success:** Score reaches or exceeds target → Proceed to Shop
- **Failure:** Hands reach 0 before hitting target → Game Over

---

## Level Progression

| Level | Target Score | Hands | Discards |
|-------|-------------|-------|----------|
| 1 | 300 | 4 | 3 |
| 2 | 600 | 4 | 3 |
| 3 | 1,000 | 4 | 3 |
| 4 | 1,600 | 4 | 3 |
| 5 | 2,500 | 4 | 2 |
| 6 | 4,000 | 3 | 2 |
| 7 | 6,000 | 3 | 2 |
| 8 | 9,000 | 3 | 2 |
| 9 | 14,000 | 3 | 2 |
| 10 | 20,000 | 3 | 1 |

---

## Economy

### Earning Gold
- **Level completion:** 10 + (Level × 5) gold
- **Gold Touch spirit:** +3 gold per hand played

### Spending Gold
- **Spirits:** 5-25 gold (varies by rarity)
- **Hand Upgrades:** 8 gold
- **Shop Reroll:** 5 gold

---

## Shop System

After completing each level (except Level 10), players visit the shop.

### Shop Contents
- **2-3 Spirits** randomly selected from available pool
- **1-2 Hand Upgrades** for random hand types

### Shop Actions
- **Buy:** Purchase items if you have enough gold
- **Reroll:** Pay 5 gold for new selection
- **Continue:** Proceed to next level

---

## Spirits

Spirits are passive modifiers that enhance scoring. Each spirit can only be owned once.

### Rarity Tiers
| Rarity | Price | Border Color |
|--------|-------|--------------|
| Common | 5 | Gray |
| Uncommon | 10 | Green |
| Rare | 15 | Blue |
| Legendary | 25 | Gold |

### Spirit List

#### Common Spirits
| Name | Effect |
|------|--------|
| Dot Dragon | Dot tiles give +10 chips |
| Bamboo Spirit | Bamboo tiles give +10 chips |
| Character Ghost | Character tiles give +10 chips |
| Twin Spirits | Pairs give +1 mult |
| Chow Flow | Chows give +20 chips |
| Middle Path | 4-5-6 tiles give +12 chips |

#### Uncommon Spirits
| Name | Effect |
|------|--------|
| Trinity Force | Pungs give +2 mult |
| High Roller | 7-8-9 tiles give +15 chips |
| Low Tide | 1-2-3 tiles give +0.25 mult each |
| Wind Walker | Wind tiles give +20 chips |
| Gold Touch | +3 gold per hand played |

#### Rare Spirits
| Name | Effect |
|------|--------|
| Four Winds | Kongs give ×1.5 mult |
| Dragon Heart | Dragon tiles give ×1.3 mult |
| Lucky Seven | 7 tiles give ×1.5 mult |
| Perfectionist | All same suit gives +50 chips |
| Chaos Master | All different suits gives +2 mult |
| Extra Hand | +1 hand per level |

#### Legendary Spirits
| Name | Effect |
|------|--------|
| Mega Multiplier | +3 mult to all hands |
| Chip Lord | +30 chips to all hands |
| Double Down | ×2 mult (but -1 hand per level) |

---

## Hand Upgrades

Each hand type can be upgraded in the shop.

**Per Upgrade:**
- +10 base chips
- +0.5 base mult

Upgrades are permanent and persist through the run.

---

## Valid Hand Definitions

### Pair (2 tiles)
Two tiles with identical suit and value.
```
Example: 🔵5 🔵5
```

### Chow (3 tiles)
Three sequential number tiles of the same suit.
```
Example: 🟢3 🟢4 🟢5
```

### Pung (3 tiles)
Three tiles with identical suit and value.
```
Example: 🔴7 🔴7 🔴7
```

### Kong (4 tiles)
Four tiles with identical suit and value.
```
Example: E E E E (four East winds)
```

### Two Pairs (4 tiles)
Two separate pairs.
```
Example: 🔵2 🔵2 + 🟢8 🟢8
```

### Pung + Pair (5 tiles)
One pung and one pair.
```
Example: 🔴4 🔴4 🔴4 + R R
```

### All Pungs (6 tiles)
Two separate pungs.
```
Example: 🔵1 🔵1 🔵1 + 🟢9 🟢9 🟢9
```

### Full House (7 tiles)
Two pungs and one pair, OR one pung and two pairs.
```
Example: 🔵3 🔵3 🔵3 + 🔴6 🔴6 + W W
```

---

## Strategy Tips

1. **Build synergies:** Focus spirits around specific suits or hand types
2. **Manage discards:** Save them for crucial moments
3. **Prioritize multipliers:** Mult scales better than chips in late game
4. **Upgrade strategically:** Focus on hand types you can consistently make
5. **Balance economy:** Gold Touch pays off over multiple levels
6. **Watch tile counts:** There are only 4 copies of each tile

---

## Technical Specifications

### Platform
- HTML5 / CSS3 / Vanilla JavaScript
- No external dependencies
- Runs in any modern browser

### Display
- Landscape orientation
- Responsive layout
- Minimum recommended: 1024×768

### Game State
- Single-session (no save/load)
- Fresh deck each level
- Spirits and upgrades persist through run

---

## Version History

**v1.0** - Initial Release
- 10 levels
- 20 unique spirits
- 8 hand types
- Shop system with upgrades and rerolls
