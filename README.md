# Baccarat

A single-player, offline-friendly Baccarat game built with HTML, CSS,
and vanilla JavaScript. The project is being developed as a browser game
first, with the possibility of packaging it for Android and iOS later.

> **Project status:** In development. The game engine foundation is
> being built before the complete interface and betting flow are
> connected.

## Features

### Implemented foundation

-   Vite development environment using vanilla JavaScript.
-   Card model with suit, rank, Baccarat points, and unique card IDs.
-   Multi-deck shoe creation (eight decks by default).
-   Fisher--Yates deck shuffling and controlled card drawing.
-   Game state for Player and Banker hands, discard pile, current bet,
    and round.
-   Explicit game phases and guarded phase transitions.
-   Dealer logic for initial dealing and Baccarat third-card rules.
-   Settlement logic for determining the winner and evaluating a bet.
-   Card integrity validation during development.

### Planned

-   Connect the game engine to the table interface.
-   Betting controls, balance management, and chip selection.
-   Card animations and sound effects.
-   Round history and persistent local settings.
-   Improved automated tests.
-   Optional Progressive Web App support and native packaging with
    Capacitor.

## Tech stack

-   HTML5
-   CSS3
-   Vanilla JavaScript (ES modules)
-   [Vite](https://vite.dev/) for local development and builds

No backend is required for the intended single-player offline
experience.

## Getting started

### Requirements

-   Node.js (LTS recommended)
-   npm

### Install

Clone the repository and install its dependencies:

``` bash
git clone https://github.com/YOUR_USERNAME/baccarat.git
cd baccarat
npm install
```

Replace `YOUR_USERNAME` with your GitHub username and adjust the
repository name if necessary.

### Run locally

``` bash
npm run dev
```

Vite will print a local development URL, usually:

``` text
http://localhost:5173
```

Open that address in your browser.

### Build for production

``` bash
npm run build
```

The production files will be generated in the `dist/` directory.

To preview the production build locally:

``` bash
npm run preview
```

## Project structure

The structure below describes the intended organization as the game
engine grows. Some planned modules may not exist in the repository yet.

``` text
baccarat/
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
│   │   │   └── SettlementEngine.js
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
└── vite.config.js
```

The engine's `Card.js` represents a playing card as data. The
`components/Card.js` module is intended to render that card in the
browser; these are separate responsibilities.

## Game flow

The current phase model is:

``` text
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

The Player and Banker phases are internal rule-evaluation steps.
Baccarat does not give either hand a discretionary choice to hit or
stand; the dealing rules determine whether a third card is drawn.

## Baccarat rules

### Card values

-   Ace = 1 point.
-   Cards 2 through 9 = face value.
-   10, Jack, Queen, and King = 0 points.
-   A hand's Baccarat total is the final digit of the sum of its card
    points.

For example, a hand with 7 and 8 totals 5 because 15 is reduced to its
final digit.

### Initial deal

Cards are dealt in this order:

1.  Player
2.  Banker
3.  Player
4.  Banker

### Natural

If either initial two-card hand totals 8 or 9, neither hand draws a
third card.

### Player third-card rule

-   Player draws on totals 0--5.
-   Player stands on totals 6--7.

### Banker third-card rule

If Player stands, Banker draws on 0--5 and stands on 6--7.

If Player draws a third card, Banker follows the standard third-card
table:

    Banker's total Banker draws when Player's third card is
  ---------------- ------------------------------------------
           0, 1, 2 Always
                 3 Anything except 8
                 4 2--7
                 5 4--7
                 6 6--7
                 7 Never

The dealer module implements these dealing rules. The settlement module
compares the final hand totals.

## Settlement and payout defaults

`SettlementEngine` determines the winning side and evaluates the current
bet. Its default profit multipliers are:

  Bet               Profit on a win
  -------- ------------------------
  Player                        1:1
  Banker     0.95:1 (5% commission)
  Tie                           8:1

A Player or Banker bet is a push on a Tie, returning the original stake.
A losing bet returns zero.

The settlement result reports both `profit` and `returnedAmount`:

-   `profit` is the net gain or loss.
-   `returnedAmount` is the stake plus winnings returned to the player.
    It is zero for a losing bet.

These are configurable defaults, not a claim that every casino uses the
same payout schedule. Balance changes are intentionally left to the
future `BettingEngine`; `SettlementEngine` only calculates and reports
the result.

## Engine integration

The intended settlement usage is:

``` javascript
import { SettlementEngine } from './js/engine/SettlementEngine.js';

const settlement = new SettlementEngine();
const result = settlement.settleRound(gameState);

console.log(result);
```

Call `settleRound()` only after the dealer has completed the dealing
phases and the game is in `SETTLEMENT`. The method stores the result on
`gameState.lastResult` and advances the phase to `ROUND_END`.

A result has this general shape:

``` javascript
{
    round: 1,
    winner: 'player', // 'player', 'banker', or 'tie'
    playerTotal: 7,
    bankerTotal: 5,
    bet: {
        type: 'player',
        amount: 100,
        outcome: 'win',
        profit: 100,
        returnedAmount: 200
    }
}
```

## Notes on card integrity

Each physical card in the multi-deck shoe should have a unique ID.
Identical ranks and suits from different decks must not share an ID.

`GameState.validateCards()` is a development check that expects every
card to be accounted for in the remaining deck, Player hand, Banker
hand, or discard pile. If cards are temporarily held in another
collection (for example, during an animation), include that collection
in the integrity check so cards are not incorrectly reported as missing.

## Contributing

This is a personal learning project. Suggestions, bug reports, and pull
requests are welcome.

Before submitting a change, please:

1.  Keep game rules in the engine rather than in UI components.
2.  Keep DOM rendering separate from card and game-state data.
3.  Test phase transitions and card distribution after changing game
    logic.
4.  Verify that the shoe still accounts for every unique card.

## License

No license has been specified yet. Add a license file before granting
permissions for others to use, modify, or redistribute the project.
