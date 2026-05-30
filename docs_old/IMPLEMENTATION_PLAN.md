# 1v1 Competitive Mode - Implementation Plan

## Overview
Simple prototype: Player vs 1 AI opponent, race to complete 14-tile Mahjong hand.

---

## PHASE 1: Core Game State
**Goal:** Basic turn-based structure

- [ ] Shared wall (84 drawable tiles after initial deal)
- [ ] Player hand (13 tiles)
- [ ] AI hand (13 tiles)
- [ ] Discard piles (visible for both)
- [ ] Turn indicator (whose turn)
- [ ] Draw → Discard cycle

---

## PHASE 2: Basic UI Layout
**Goal:** See both hands and discards

```
┌────────────────────────────────────────┐
│  AI: [??][??][??]... (13 hidden)       │
│  AI Discards: [visible tiles]          │
├────────────────────────────────────────┤
│  WALL: 70 tiles remaining              │
├────────────────────────────────────────┤
│  Your Discards: [visible tiles]        │
│  Your Hand: [tiles] (13-14 visible)    │
│  [DISCARD selected] [MAHJONG!]         │
└────────────────────────────────────────┘
```

---

## PHASE 3: Turn Flow
**Goal:** Alternating turns work

1. Your turn:
   - Draw 1 tile (now have 14)
   - Select 1 tile to discard (back to 13)

2. AI turn:
   - AI draws 1 tile
   - AI discards 1 tile (visible)
   - Brief delay for visual feedback

---

## PHASE 4: Claiming System
**Goal:** Pung/Kong from discards

- [ ] After AI discards, 3-second window
- [ ] Check if player can Pung (has 2 matching)
- [ ] Check if player can Kong (has 3 matching)
- [ ] "CLAIM" button appears if valid
- [ ] Claimed tiles become revealed set
- [ ] Skip AI's next draw (player took the tile)

---

## PHASE 5: Win Detection
**Goal:** Detect complete hands

- [ ] Check for 4 sets + 1 pair (14 tiles)
- [ ] Sets can be: Pung, Kong, Chow
- [ ] "MAHJONG" button when hand complete
- [ ] AI also checks for wins
- [ ] First to Mahjong wins round

---

## PHASE 6: Basic AI Logic
**Goal:** AI makes reasonable moves

Simple AI:
1. Draw tile
2. Check if can Mahjong → win
3. Discard tile that doesn't break sets
4. Prefer discarding singles over pairs

---

## PHASE 7: Scoring & Round End
**Goal:** Points matter

- [ ] Base points for completing Mahjong
- [ ] Bonus for patterns (all same suit, etc.)
- [ ] Display winner + score
- [ ] "Play Again" button

---

## Implementation Order

| Step | Task | Complexity |
|------|------|------------|
| 1 | New HTML file with basic layout | Low |
| 2 | Game state + deal tiles | Low |
| 3 | Render hands (player visible, AI hidden) | Low |
| 4 | Draw + discard for player | Medium |
| 5 | AI turn (draw + discard) | Medium |
| 6 | Claim button + pung logic | Medium |
| 7 | Win detection algorithm | Medium |
| 8 | AI win checking | Low |
| 9 | Score display + restart | Low |

---

## Simplified Rules for Prototype

1. **No Chow claiming** (simplify - only Pung/Kong)
2. **No Riichi** (add later)
3. **No Dora** (add later)
4. **Simple AI** (random-ish discards)
5. **One round only** (no East/South/etc.)
6. **Basic scoring** (just win/lose + simple bonuses)

---

## Ready to Start?

Confirm this plan, then I'll implement step by step.
