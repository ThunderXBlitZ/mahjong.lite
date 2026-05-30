# Mahjong Spirits v2.0 - Brainstorm Document
## Competitive Roguelike Mahjong

---

All 5 modes complete. Summary:                                                                                               
  Mode: Story Mode                                                                                                             
  File: roguelike.html                                                                                                         
  Description: 8-node progression map, 2 minibosses, Dragon Master boss (sees your hand + starts with Pung), shops             
  ────────────────────────────────────────                                                                                     
  Mode: Speed Mode                                                                                                             
  File: speed.html                                                                                                             
  Description: 30s timer per turn, auto-discard on timeout, best of 3                                                          
  ────────────────────────────────────────                                                                                     
  Mode: Daily Challenge                                                                                                        
  File: daily.html                                                                                                             
  Description: Seeded random (same game for everyone each day), local leaderboard, can only play once per day                  
  ────────────────────────────────────────                                                                                     
  Mode: Puzzle Mode                                                                                                            
  File: puzzle.html                                                                                                            
  Description: 10 puzzles of increasing difficulty, find optimal discard, hints available                                      
  Menu updated at index.html with all 7 modes (Classic, Versus, Story, Speed, Daily, Puzzle, Tutorial).  

---

## CORE CONCEPT SHIFT

**From:** Solo score attack (Balatro-style)
**To:** Competitive race to Mahjong against AI opponents

```
┌─────────────────────────────────────────────────────────────┐
│  MATCH: You vs 1-3 AI Opponents                             │
│  GOAL: Be first to complete a valid 14-tile Mahjong hand    │
│  TWIST: Spirits modify YOUR ˜scoring, not opponents'         │
│  ROUNDS: Best of 1-4 hands per match                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 1. GAME MODES

### Mode A: Duel (1v1)
- Face a single opponent
- Intimate, strategic
- Can read their discards easily
- Good for beginners

### Mode B: Triangle (1v2)
- Two opponents
- Must watch two discard piles
- Medium difficulty
- Alliances can form against leader

### Mode C: Full Table (1v3)
- Traditional 4-player setup
- Maximum chaos
- Hardest to track tiles
- Boss battles use this format

### Mode Progression
```
World 1: Duels only (learn mechanics)
World 2: Mix of Duels and Triangles
World 3: Full Table matches
World 4+: Boss fights with special rules
```

---

## 2. TILE POOL & COUNTING

### Shared Tile Pool (136 tiles)
- All players draw from the SAME deck
- When you see opponents discard, those tiles are GONE
- Creates tension: "Should I wait for the 9-Bamboo or pivot?"

### Visual Tile Counter
```
┌─ TILE TRACKER ─────────────────────────────┐
│ DOTS                                        │
│ 1:●●●○  2:●●○○  3:●●●●  4:●●●○  5:●○○○     │
│ 6:●●●○  7:●●●●  8:●●○○  9:●●●○             │
│                                             │
│ ● = Available   ○ = Seen (discarded/played)│
└─────────────────────────────────────────────┘
```

### Tile Counting Benefits
- Know when to abandon a wait
- Predict what opponents are building
- Calculate probability of draws
- SPIRIT IDEA: "All-Seeing Eye" - shows 2 extra tiles in tracker

---

## 3. TURN STRUCTURE

### Your Turn
```
1. DRAW - Take tile from wall OR claim discard (if valid)
2. (Optional) Declare Kong if you have 4 of a kind
3. DISCARD - Place one tile face-up in your discard row
   └─> Other players have 5 seconds to claim
```

### Claiming Discards

| Claim Type | Requirement | Priority | Reveals |
|------------|-------------|----------|---------|
| **MAHJONG** | Completes your hand | Highest | Whole hand |
| **KONG** | You have 3 matching | High | The Kong (4 tiles) |
| **PUNG** | You have 2 matching | Medium | The Pung (3 tiles) |
| **CHOW** | Sequence (NEXT player only) | Low | The Chow (3 tiles) |

### Claim Priority
If multiple players want to claim:
```
Mahjong > Kong > Pung > Chow
```

### The 5-Second Window
- After a discard, timer appears
- Any player can press "CLAIM" button
- If claimed, their turn starts immediately
- If no claim, next player draws from wall

---

## 4. BUILDING THE HAND (14 Tiles)

### Hand Structure
A complete Mahjong hand = **4 Sets + 1 Pair**
```
SET + SET + SET + SET + PAIR = MAHJONG
(3)   (3)   (3)   (3)   (2)  = 14 tiles
```

### Set Types
| Type | Tiles | How to Get |
|------|-------|------------|
| **Chow** | 3 sequential (same suit) | Draw or claim from previous player |
| **Pung** | 3 identical | Draw or claim from anyone |
| **Kong** | 4 identical | Draw or claim (bonus draw after) |

### Concealed vs Revealed
```
CONCEALED HAND          REVEALED HAND
┌───┐┌───┐┌───┐        ┌───┐┌───┐┌───┐
│???││???││???│        │ 5 ││ 5 ││ 5 │ ← Claimed Pung
└───┘└───┘└───┘        └───┘└───┘└───┘   (visible to all)

Worth MORE points!      Worth less, but
                        faster to complete
```

---

## 5. SCORING: PROGRESSIVE + FINAL

### During the Round (Progressive Scoring)
Every time you complete a SET, you score points:

| Set Type | Base Score | Concealed Bonus |
|----------|-----------|-----------------|
| Chow | 10 pts | +5 |
| Pung | 30 pts | +15 |
| Kong | 60 pts | +30 |
| Pair (final) | 5 pts | +5 |

This keeps the Balatro-feel of "seeing numbers go up" during play!

### Mahjong Bonus (End of Round)
Completing your hand triggers bonuses:

| Condition | Bonus |
|-----------|-------|
| First to Mahjong | +100 |
| All Concealed | ×2 mult |
| Self-drawn win | +50 |
| Win on last tile | +100 |
| No Chows (All Pungs) | ×1.5 mult |

### Hand Patterns (Yakuman-style)
Complete special patterns for MASSIVE bonuses:

| Pattern | Description | Bonus |
|---------|-------------|-------|
| **All Simples** | No 1s, 9s, or honors | +100 |
| **All Terminals** | Only 1s and 9s | +200 |
| **Half Flush** | One suit + honors | +150 |
| **Full Flush** | One suit only | +300 |
| **All Honors** | Only winds + dragons | +400 |
| **Nine Gates** | 1112345678999 + any | +1000 |
| **Thirteen Orphans** | One of each terminal/honor | +1500 |
| **Four Concealed Pungs** | 4 pungs, all concealed | +1000 |

---

## 6. AI OPPONENTS

### AI Personality Types

#### 🎯 The Calculator (Defensive)
- Plays safe discards
- Rarely gives you claiming opportunities
- Hard to read, slow to win
- Strategy: Be patient, they'll stall

#### ⚡ The Speedster (Aggressive)
- Goes for quick, cheap hands
- Discards dangerous tiles
- Wins fast but low-scoring
- Strategy: Claim their discards, beat them on points

#### 🐉 The Dragon (High-Risk)
- Builds for big hands (Full Flush, etc.)
- Ignores defense
- Boom or bust playstyle
- Strategy: Race them or play defense

#### 👻 The Ghost (Tricky)
- Fakes builds with misleading discards
- Hard to read
- Uses feints
- Strategy: Focus on your own hand

#### 🎰 The Gambler (Chaotic)
- Random-ish decisions
- Unpredictable
- Sometimes brilliant, sometimes stupid
- Strategy: Just play your game

### AI Difficulty Scaling
```
Level 1-3:   Speedster + Gambler (easy to beat)
Level 4-6:   Calculator + Speedster (medium)
Level 7-9:   Dragon + Ghost (hard)
Level 10:    BOSS - All personalities combined!
```

---

## 7. SPIRITS (REVISED FOR COMPETITIVE)

### Offensive Spirits
| Spirit | Effect |
|--------|--------|
| 🔥 Quick Draw | Draw 2 tiles on your first turn |
| 🎯 Sniper | See top 3 tiles in wall |
| ⚡ Flash Claim | Claim window extended to 8 seconds |
| 🧲 Tile Magnet | 20% chance to draw what you need |

### Defensive Spirits
| Spirit | Effect |
|--------|--------|
| 🛡️ Safe Discard | Highlights tiles no one can claim |
| 👁️ Mind Reader | See one opponent's hand for 3 turns |
| 🌫️ Fog | Your discards are hidden for 2 turns |
| 🔒 Lockdown | Opponents can't claim for 1 turn |

### Scoring Spirits
| Spirit | Effect |
|--------|--------|
| 💎 Jade Blessing | All Bamboo tiles give +15 chips |
| 🀄 Dragon's Favor | Dragon sets worth ×2 |
| 🌙 Concealed Master | +50% bonus for concealed sets |
| 🏆 Perfectionist | Pattern bonuses increased 50% |

### Economy Spirits
| Spirit | Effect |
|--------|--------|
| 💰 Winner's Purse | +20 gold if you Mahjong |
| 📈 Second Place | +10 gold even if you lose |
| 🎁 Claimer | +5 gold each time you claim a tile |

---

## 8. MATCH STRUCTURE

### Single Match (Quick Play)
```
MATCH
├── Round 1 (East)
├── Round 2 (South)  [if needed]
├── Round 3 (West)   [if needed]
└── Round 4 (North)  [if needed]

Winner: First to reach target score OR highest after 4 rounds
```

### Roguelike Run
```
WORLD 1: "The Streets"
├── Match 1: Duel vs Gambler
├── Match 2: Duel vs Speedster
├── Shop
├── Match 3: Duel vs Calculator
├── BOSS: Triangle vs 2 Speedsters
└── Reward: Choose 1 of 3 Rare Spirits

WORLD 2: "The Parlor"
├── Match 1: Triangle vs Ghost + Gambler
├── ...
```

---

## 9. ENGAGING MECHANICS

### A. Riichi Declaration
- Declare "Riichi" when 1 tile from Mahjong
- Bet 1000 points (or ante gold)
- If you win: ×2 score bonus
- If you lose: Lose the bet
- Tension builder!

### B. Furiten Rule
- If you discard a tile you could've won with...
- You CAN'T claim Mahjong from discards
- Must self-draw to win
- Punishes careless play

### C. Dora Tiles
- At game start, flip one tile
- The NEXT tile in sequence = Dora
- Each Dora in your hand = +bonus
- Adds luck element + drama

### D. Kan (Kong) Drama
- Declaring Kong reveals 1 more Dora
- Risk/reward: More points but more info revealed
- Creates exciting moments

### E. Tenpai Showdown
- If wall runs out with no winner:
- Players who are "Tenpai" (1-away) share pot
- Players NOT Tenpai pay penalty
- No dead hands!

---

## 10. VISUAL/UX ENHANCEMENTS

### Opponent Display
```
┌─────────────────────────────────────┐
│  🤖 Calculator      Score: 2,450    │
│  ┌──┐┌──┐┌──┐┌──┐┌──┐┌──┐         │
│  │??││??││??││??││??││??│← Hidden   │
│  └──┘└──┘└──┘└──┘└──┘└──┘          │
│  REVEALED: [5●][5●][5●]  [EEE]      │
│  DISCARDS: 1● 9║ W 3字 7● 2║        │
└─────────────────────────────────────┘
```

### Claim Alert
```
╔═══════════════════════════════════╗
║  ⚠️ OPPONENT DISCARDED: [7●]      ║
║                                   ║
║  You can PUNG! (You have: 7● 7●)  ║
║                                   ║
║  [CLAIM - 4.2s]    [SKIP]         ║
╚═══════════════════════════════════╝
```

### Tension Moments
- Screen darkens when someone is Tenpai
- Heartbeat sound effect
- "DANGER" indicator when you discard into their win

---

## 11. BALANCE CONSIDERATIONS

### Preventing Stalemates
- Wall has 70 drawable tiles (keeps games moving)
- Maximum 18 turns per player
- Tenpai payments encourage aggression

### Comeback Mechanics
- Spirits that trigger when behind
- "Desperation Draw": If 20+ points behind, chance for lucky draw
- Underdog bonus in scoring

### Skill vs Luck Balance
- Tile counting = skill
- Discard reading = skill
- Draw luck = luck
- Claim timing = skill
- Spirit combos = strategy

---

## 12. FEATURE PRIORITY

### MVP (Minimum Viable Product)
1. ✅ 1v1 mode against basic AI
2. ✅ Shared tile pool with discards visible
3. ✅ Claiming system (Pung/Kong/Mahjong)
4. ✅ 14-tile hand completion
5. ✅ Basic pattern scoring
6. ✅ 5 spirits

### Phase 2
- 1v2 and 1v3 modes
- More AI personalities
- Riichi declaration
- 15 more spirits
- Dora system

### Phase 3
- Full roguelike progression
- Boss battles
- Unlockable spirits
- Statistics tracking
- Daily challenges

---

## 13. QUESTIONS TO RESOLVE

1. **Chow claiming**: Only next player (traditional) or anyone?
2. **Time limits**: Fixed 5s or upgradeable via spirits?
3. **Point system**: Traditional Mahjong points or simplified?
4. **Revealed sets**: Show exact tiles or just "3 tiles shown"?
5. **Multiple Kongs**: Allow or cap at 1 per round?
6. **Flower tiles**: Include for bonus points or skip?
7. **Red fives**: Include Dora variants?

---

## 14. NAME IDEAS

- Mahjong Spirits: Showdown
- Spirit Tiles
- Riichi Rogues
- Mahjong Masters
- The Tile Trials
- Dragon's Parlor
- Spirit Table

---

## NEXT STEPS

1. [ ] Decide on core rules (which Mahjong variant to base on)
2. [ ] Design AI behavior trees
3. [ ] Prototype 1v1 match
4. [ ] Implement claim system
5. [ ] Test pacing and fun factor
6. [ ] Add spirits incrementally
7. [ ] Build roguelike meta-progression

---

*Let's make Mahjong competitive and addicting!*
