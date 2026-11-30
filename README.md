# Baccarat

A single-player, offline-friendly Baccarat game built with HTML, CSS, JavaScript, Fastjs, and Vite.

The project is being developed as a browser-based casino game, with the possibility of packaging it for Android and iOS using Capacitor in the future.

> **Project status:** In development. The core game engine is being built incrementally, with the first Fastjs-powered interface interactions implemented.

## Features

### Implemented Foundation

- Vite development environment.
- Fastjs (`jsfast`) integration for DOM manipulation and event handling.
- Interactive betting interface.
- Chip selection and betting position selection.
- Dynamic bet display.
- Clear bet functionality.
- Game status updates.
- Card model with suit, rank, Baccarat points, and unique card IDs.
- Multi-deck shoe creation (eight decks by default).
- Fisher-Yates deck shuffling and controlled card drawing.
- Game state for Player and Banker hands, discard pile, current bet, and round.
- Explicit game phases and guarded phase transitions.
- Dealer logic for initial dealing and Baccarat third-card rules.
- Settlement logic for determining the winner and evaluating bets.
- Betting engine foundation for managing player balance and wagers.
- Card integrity validation during development.

### Planned Features

- Connect the BettingEngine to the visual betting interface.
- Integrate the GameController with all game engine modules.
- Complete round lifecycle and balance settlement.
- Dynamic card rendering and dealing animations.
- Sound effects.
- Round history.
- Persistent player balance and local settings.
- Improved automated testing.
- Progressive Web App support.
- Optional Android and iOS packaging using Capacitor.

## Technology Stack

- **HTML5** — Game structure.
- **CSS3** — Casino table design and visual presentation.
- **JavaScript ES Modules** — Game logic and application structure.
- **Fastjs (`jsfast`)** — DOM manipulation and event handling.
- **Vite** — Development server and production build.

No backend is required for the intended single-player offline experience.

## Getting Started

### Requirements

- Node.js (LTS recommended).
- npm.

### Installation

Clone the repository:

```bash
git clone https://github.com/geoffembuscad0/simple-baccarat-game.git
cd simple-baccarat-game
```

Install dependencies:

```bash
npm install
```

### Run Locally

Start the Vite development server:

```bash
npm run dev
```

Vite will provide a local development URL, usually:

```text
http://localhost:5173
```

Open the address in your browser.

### Production Build

Build the project:

```bash
npm run build
```

The production files will be generated in the `dist/` directory.

Preview the production build:

```bash
npm run preview
```

## Project Structure

The project follows a modular architecture that separates game logic, interface components, and supporting services.

```text
simple-baccarat-game/
├── public/
│   └── sounds/
├── src/
│   ├── css/
│   │   ├── base.css
│   │   ├── table.css
│   │   ├── cards.css
│   │   └── animations.css
│   ├── js/
│   │   ├── config/
│   │   │   └── cardConfig.js
│   │   ├── engine/
│   │   │   ├── Card.js
│   │   │   ├── DeckManager.js
│   │   │   ├── GamePhase.js
│   │   │   ├── GameState.js
│   │   │   ├── DealerCPU.js
│   │   │   ├── SettlementEngine.js
│   │   │   └── BettingEngine.js
│   │   ├── components/
│   │   │   ├── Card.js
│   │   │   ├── GameTable.js
│   │   │   └── BettingPanel.js
│   │   ├── services/
│   │   │   ├── StorageService.js
│   │   │   └── AudioService.js
│   │   └── utils/
│   ├── main.js
│   └── style.css
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

*Note: Some directories and modules shown above represent planned architecture and may not yet exist in the repository.*

## Game Architecture

The application is organized around independent modules with specific responsibilities.

| Module | Responsibility |
|---|---|
| Card | Represents an individual playing card. |
| DeckManager | Creates, shuffles, and distributes cards. |
| GameState | Maintains the current state of the game. |
| GamePhase | Defines the available game phases and transitions. |
| DealerCPU | Executes Baccarat dealing rules. |
| BettingEngine | Manages player balance, wagers, and refunds. |
| SettlementEngine | Determines the winner and calculates bet payouts. |
| GameController | Coordinates the entire game lifecycle. |
| Fastjs DOM | Handles interface interactions and updates. |
| main.js | Initializes the application. |

### Game Flow

The intended game lifecycle follows these phases:

```text
IDLE
  |
  v
BETTING
  |
  v
DEALING
  |
  v
PLAYER_TURN
  |
  v
BANKER_TURN
  |
  v
SETTLEMENT
  |
  v
ROUND_END
  |
  +------> BETTING (next round)
```

The Player and Banker turns are automatic rule-evaluation phases. Baccarat does not allow discretionary hit-or-stand decisions.

## Baccarat Rules

### Card Values

- Ace = 1 point.
- Cards 2 through 9 = face value.
- 10, Jack, Queen, and King = 0 points.
- A hand's Baccarat total is the final digit of the sum of its card points.

For example:

```text
7 + 8 = 15

Baccarat Total = 5
```

### Initial Deal

Cards are dealt in this order:

1. Player.
2. Banker.
3. Player.
4. Banker.

### Natural

If either initial two-card hand totals 8 or 9, neither hand draws a third card.

### Player Third-Card Rule

- Player draws on totals 0–5.
- Player stands on totals 6–7.

### Banker Third-Card Rule

If Player stands:

- Banker draws on totals 0–5.
- Banker stands on totals 6–7.

If Player draws a third card, Banker follows the standard third-card table:

| Banker Total | Banker Draws When Player's Third Card Is |
|---|---|
| 0, 1, 2 | Always |
| 3 | Anything except 8 |
| 4 | 2–7 |
| 5 | 4–7 |
| 6 | 6–7 |
| 7 | Never |

## Betting and Settlement

The game separates betting operations from settlement calculations.

### BettingEngine

Responsible for:

- Maintaining the player's balance.
- Accepting Player, Banker, and Tie bets.
- Reserving the bet amount from the available balance.
- Returning the stake when a bet is cleared.
- Applying the final returned amount after settlement.
- Preventing wagers that exceed the available balance.

The default starting balance is:

```text
₱10,000
```

### SettlementEngine

Responsible for:

- Calculating Player and Banker hand totals.
- Determining the winning side.
- Evaluating the selected bet.
- Calculating profit and returned amounts.

Default payout multipliers:

| Bet | Profit on a Win |
|---|---:|
| Player | 1:1 |
| Banker | 0.95:1 |
| Tie | 8:1 |

A Player or Banker bet is a push when the result is a Tie, returning the original stake.

These payout defaults are configurable. The Banker payout currently includes a 5% commission, so the displayed table rules will need to be aligned with the chosen payout structure.

## Fastjs Integration

Fastjs (`jsfast`) is used to handle the interactive interface.

Current interface interactions include:

- Selecting chip denominations.
- Selecting Player, Banker, or Tie.
- Updating the selected bet display.
- Clearing betting selections.
- Updating game status messages.
- Handling the Deal Cards button.

The next integration step is connecting these interface interactions to the actual BettingEngine and GameController.

## Development Roadmap

The development process follows these milestones:

1. Establish the project structure and card engine.
2. Implement deck creation, shuffling, and card integrity validation.
3. Implement game phases and state management.
4. Implement DealerCPU and Baccarat dealing rules.
5. Implement SettlementEngine.
6. Implement BettingEngine.
7. Connect Fastjs interface interactions to the game engine.
8. Implement GameController.
9. Complete the full round lifecycle.
10. Add card animations, sound effects, and round history.
11. Improve offline support and consider native packaging.

## Development Principles

The project follows several architectural principles:

1. Keep Baccarat rules inside the game engine.
2. Keep DOM manipulation separate from game logic.
3. Avoid placing betting calculations directly inside UI components.
4. Maintain unique IDs for every physical card in the shoe.
5. Use controlled game phases to prevent invalid operations.
6. Keep modules independent and reusable.
7. Test each engine module before integrating it with the interface.

## Project Goal

The goal is to create a lightweight, self-contained Baccarat game that can run locally in a browser without requiring a backend.

The project also serves as a learning exercise in modular JavaScript architecture, game-state management, event-driven interfaces, and application development.

## License

No license has been specified yet. Add a license file before granting permissions for others to use, modify, or redistribute this project.