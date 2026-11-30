import './style.css';

import { GameState } from './js/engine/GameState.js';
import { DealerCPU } from './js/engine/DealerCPU.js';
import { GAME_PHASES } from './js/engine/GamePhase.js';

const game = new GameState();
const dealer = new DealerCPU();

// Initialize the game.
game.initializeGame();

// Move from betting to dealing.
game.transitionTo(GAME_PHASES.DEALING);

// Execute the round's dealing phases.
dealer.runRound(game);

// Display the results.
console.log('PLAYER HAND:', game.playerHand);
console.log('BANKER HAND:', game.bankerHand);

console.log('PLAYER TOTAL:', dealer.getHandTotal(game.playerHand));
console.log('BANKER TOTAL:', dealer.getHandTotal(game.bankerHand));

console.log('CURRENT PHASE:', game.getCurrentPhase());

// Verify card integrity.
console.log('CARD VALIDATION:', game.validateCards());