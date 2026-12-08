# Simple Baccarat Game

A browser-based Baccarat game built with **JavaScript (ES Modules), FastJS, and Vite**. It is developed as a standalone web application first, with a modular game engine, predictable game-state transitions, and synchronized interface animations.

## Project Overview

The player wagers on **Player**, **Banker**, or **Tie** and plays against an automated dealer. The dealer never makes random decisions: every draw follows Baccarat's fixed third-card rules.

### Core Architectural Principle

> **The game engine owns the rules; the interface owns the presentation.**

- The **game engine** manages rules, phases, cards, betting validation, and settlement.
- The **game controller** coordinates the engine and the interface.
- The **animation controller** manages visual feedback and timing.
- The **interface** displays the actual game state and never keeps a separate source of truth.

## Technology Stack

- **JavaScript (ES Modules)**: game engine and application logic.
- **FastJS (`jsfast`)**: the interface framework going forward, used for DOM selection and interaction.
- **Vite**: development server and production build.
- **Node.js Test Runner**: automated unit and integration tests (`node --test`).

## Game Rules

### Card values

| Cards | Points |
| --- | --- |
| Ace | 1 |
| 2-9 | Face value |
| 10, J, Q, K | 0 |

A hand's total is the sum of its cards modulo 10. The game uses an **eight-deck shoe** (416 cards) with a Fisher-Yates shuffle. The shoe is reshuffled between rounds when fewer than 20 cards remain.

### Dealing

Cards are dealt Player, Banker, Player, Banker.

- If either hand totals **8 or 9** (a natural), neither hand draws.
- **Player** draws a third card on 0-5 and stands on 6-7.
- **Banker** with no Player third card draws on 0-5 and stands on 6-7.
- **Banker** after a Player third card follows the fixed tableau:

| Banker total | Banker draws when the Player's third card is |
| --- | --- |
| 0-2 | Always |
| 3 | Anything except 8 |
| 4 | 2-7 |
| 5 | 4-7 |
| 6 | 6-7 |
| 7 | Never (stands) |

### Payouts

| Bet | Payout | Notes |
| --- | --- | --- |
| Player | 1 : 1 | Returned on a Tie |
| Banker | 0.95 : 1 | A 5% commission is deducted from the win. Returned on a Tie |
| Tie | 8 : 1 | Loses when Player or Banker wins |

All money values are rounded to two decimal places.

## Implemented Features

### Game Engine

- Game initialization and state management.
- Guarded phase transitions (`IDLE → BETTING → DEALING → PLAYER_TURN → BANKER_TURN → SETTLEMENT → ROUND_END`).
- Eight-deck shoe with cut-card reshuffling and card-integrity validation.
- Fixed-rule dealer (`DealerCPU`) for the initial deal and both third-card decisions.
- Wager reservation, validation, and balance management (`BettingEngine`).
- Round settlement and payout calculation (`SettlementEngine`).
- Round recovery (`abortRound`) that preserves every dealt card.

### Game Controller

- Coordinates the complete round lifecycle.
- Prevents overlapping rounds and locks controls during play.
- Never refunds or undoes a round once financial settlement is complete, even if presentation fails.
- Refunds an unsettled wager and restores the betting state when a round fails before settlement.

### Animation and Interface

- Sequential card animation: slide from the shoe face-down, then flip face-up.
- Animation timing defined once in JavaScript and published to CSS custom properties, so waits and transitions cannot drift apart.
- Respects `prefers-reduced-motion`.
- Animated balance updates with a final-value guarantee.
- Chip and bet selection, status messages, and result display.

## Project Structure

```text
simple-baccarat-game/
├── public/
├── src/
│   ├── js/
│   │   ├── components/
│   │   │   └── CardView.js
│   │   ├── config/
│   │   │   └── cardConfig.js
│   │   ├── controllers/
│   │   │   ├── AnimationController.js
│   │   │   └── GameController.js
│   │   └── engine/
│   │       ├── BettingEngine.js
│   │       ├── Card.js
│   │       ├── DealerCPU.js
│   │       ├── DeckManager.js
│   │       ├── GamePhase.js
│   │       ├── GameState.js
│   │       └── SettlementEngine.js
│   ├── main.js
│   └── style.css
├── tests/
├── index.html
├── package.json
└── README.md
```

*The structure highlights the main modules. Additional files may exist as development continues.*

## Getting Started

### Requirements

- Node.js 20.19+ (or 22.12+), as required by Vite 8
- npm

### Installation

```bash
git clone https://github.com/geoffembuscad0/simple-baccarat-game.git
cd simple-baccarat-game
npm install
```

### Commands

```bash
npm run dev      # start the development server
npm test         # run automated tests
npm run build    # create a production build
npm run preview  # preview the production build
```

## Development Roadmap

### Stage 2: Reliability and Integration

- [ ] Fix recovery so `abortRound()` runs for any mid-round failure, not only when a bet is pending.
- [ ] Restore the card placeholder slots when the table is reset between rounds.
- [ ] Correct the "No Commission" table label (Banker pays 0.95 : 1) or implement the Banker-6 rule.
- [ ] Consolidate hand-total logic into one shared helper used by the dealer, settlement, and interface.
- [ ] Move shared utilities (such as currency formatting) out of `main.js` and `AnimationController.js`.
- [ ] Remove direct `console.log` calls from the engine layer.
- [ ] Complete failure-injection tests for presentation and animation failures.
- [ ] Verify balance and wager consistency during error recovery.
- [ ] Remove leftover Vite template files.

### Stage 3: FastJS Migration and Game Experience

- [ ] Split `main.js` into interface modules (table, betting panel, status) built on FastJS.
- [ ] Improve the visual presentation of the Baccarat table.
- [ ] Add game history and round-result presentation.
- [ ] Add optional sound effects.
- [ ] Improve accessibility (live status announcements, keyboard use).

### Stage 4: Persistence and Production Readiness

- [ ] Persist player balance and game settings.
- [ ] Add a rebuy or reset option when the balance runs out.
- [ ] Improve application initialization and error handling.
- [ ] Perform broader gameplay and regression testing.
- [ ] Optimize the application for production (font loading, mobile viewport height).

## Development Philosophy

1. **Separation of concerns**: rules, coordination, and presentation stay independent.
2. **Single source of truth**: the game engine owns the actual game state.
3. **Predictable state transitions**: phases change only through valid operations.
4. **Presentation synchronization**: the interface reflects the real game state, even when animations or rendering fail.
5. **Controlled animations**: visual effects never determine game outcomes.
6. **Testable logic**: core behavior is testable without the browser interface.
7. **Fixed-rule dealer**: dealer decisions come only from the Baccarat tableau, never from chance.

## Project Status

The core engine, betting and settlement systems, game controller, and animated interface are integrated and playable. Development is focused on reliability fixes, the FastJS migration, and polishing the player experience.

---

**Built with JavaScript, FastJS, and Vite.**