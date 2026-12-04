# Simple Baccarat Game

A browser-based Baccarat game built with **Vanilla JavaScript, FastJS, and Vite**. The project focuses on creating a functional Baccarat experience with a modular game engine, clear separation of responsibilities, and smooth interface animations.

## Project Overview

The game follows standard Baccarat rules, allowing the player to place wagers on Player, Banker, or Tie and play against an automated dealer.

The project is being developed with an emphasis on maintainable architecture, predictable game-state transitions, and synchronized presentation.

### Core Architectural Principle

> **The game engine owns the rules; the interface owns the presentation.**

This principle guides the entire application:

- The game engine manages game rules, phases, cards, betting validation, and settlement.
- The game controller coordinates the game engine and interface.
- The animation controller manages visual feedback and animations.
- The interface displays the actual game state without maintaining a separate source of truth.

## Technology Stack

- **JavaScript (ES Modules)** – Application logic and game engine.
- **FastJS** – Interface utilities and DOM interaction.
- **Vite** – Development server and production build.
- **Node.js Test Runner** – Automated unit and integration testing.

## Implemented Features

### Game Engine

- Game initialization and state management.
- Baccarat game phases and guarded phase transitions.
- Eight-deck shoe management.
- Card distribution and shoe integrity validation.
- Automated Banker hand decisions following Baccarat rules.
- Player and Banker hand evaluation.
- Betting validation and wager reservation.
- Round settlement and payout calculation.

### Game Controller

- Coordinates the complete round lifecycle.
- Prevents overlapping round execution.
- Coordinates betting, dealing, player and Banker turns, and settlement.
- Synchronizes game-engine operations with interface updates.
- Handles presentation failures and attempts to recover the interface.
- Maintains control locking during active rounds.

### Animation and Interface

- Sequential card-dealing animations.
- Animated balance updates.
- Betting controls and selected wager display.
- Game status and result presentation.
- Interface synchronization when certain animations or rendering operations fail.

## Project Structure

```text
simple-baccarat-game/
├── src/
│   ├── js/
│   │   ├── components/
│   │   │   └── CardView.js
│   │   ├── controllers/
│   │   │   ├── AnimationController.js
│   │   │   └── GameController.js
│   │   └── engine/
│   │       ├── BettingEngine.js
│   │       ├── DealerCPU.js
│   │       ├── GamePhase.js
│   │       ├── GameState.js
│   │       └── SettlementEngine.js
│   └── main.js
├── tests/
│   ├── GameController.test.js
│   ├── GameState.test.js
│   └── ...
├── index.html
├── package.json
└── README.md
```

*The structure above highlights the main application modules. Additional files may exist as development continues.*

## Getting Started

### Requirements

- Node.js
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/geoffembuscad0/simple-baccarat-game.git
```

Navigate into the project directory:

```bash
cd simple-baccarat-game
```

Install dependencies:

```bash
npm install
```

### Run the Development Server

```bash
npm run dev
```

Vite will provide a local development URL in the terminal.

### Run Automated Tests

```bash
npm test
```

### Create a Production Build

```bash
npm run build
```

### Preview the Production Build

```bash
npm run preview
```

## Development Roadmap

The following areas represent the next stages of development.

### Stage 2 – Reliability and Integration

- [ ] Complete failure-injection tests for presentation and animation failures.
- [ ] Improve recovery when card animations or interface rendering fail.
- [ ] Verify balance and wager consistency during error recovery.
- [ ] Review and consolidate existing automated tests.
- [ ] Refine FastJS integration where it improves interface development.

### Stage 3 – Game Experience

- [ ] Improve the visual presentation of the Baccarat table.
- [ ] Introduce additional animation and interaction refinements.
- [ ] Add optional sound effects.
- [ ] Improve game history and round-result presentation.

### Stage 4 – Persistence and Production Readiness

- [ ] Implement persistent player balance and game settings.
- [ ] Improve application initialization and error handling.
- [ ] Perform broader gameplay and regression testing.
- [ ] Optimize the application for production.

## Development Philosophy

This project prioritizes a few architectural principles:

1. **Separation of concerns** – Game rules, coordination, and presentation should remain independent.
2. **Single source of truth** – The game engine owns the actual game state.
3. **Predictable state transitions** – Game phases should only change through valid operations.
4. **Presentation synchronization** – The interface must reflect the actual game state, even when animations or rendering fail.
5. **Controlled animations** – Visual effects must never determine game outcomes.
6. **Testable logic** – Core game behavior should be testable independently of the browser interface.

FastJS is used as the preferred interface utility where appropriate, while native JavaScript remains available when it provides a clearer or more reliable solution.

## Project Status

The project has progressed beyond its initial foundation. The core Baccarat game engine, betting and settlement systems, game controller, and animated interface are integrated.

Development is currently focused on improving reliability, testing failure scenarios, refining FastJS integration, and strengthening the overall player experience.

---

**Built with JavaScript, FastJS, and Vite.**
