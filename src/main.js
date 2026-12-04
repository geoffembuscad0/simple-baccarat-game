import './style.css';

import { dom } from 'jsfast';

import { GameState } from './js/engine/GameState.js';
import { DealerCPU } from './js/engine/DealerCPU.js';
import { BettingEngine } from './js/engine/BettingEngine.js';
import { SettlementEngine } from './js/engine/SettlementEngine.js';

import { AnimationController } from './js/controllers/AnimationController.js';
import { GameController } from './js/controllers/GameController.js';

import { CardView } from './js/components/CardView.js';

// --------------------------------------------------
// DOM ELEMENTS
// --------------------------------------------------

const statusText = dom('#game-status-text');
const selectedBetDisplay = dom('.selected-bet');

const balanceElement = document.querySelector('#balance-value');

const chipButtons = document.querySelectorAll('.chip');
const betButtons = document.querySelectorAll('.bet-option');

const clearButton = document.querySelector('.clear-button');
const dealButton = document.querySelector('.deal-button');

// --------------------------------------------------
// VALIDATE INTERFACE
// --------------------------------------------------

if (
    !statusText ||
    !selectedBetDisplay ||
    !balanceElement ||
    !clearButton ||
    !dealButton
) {
    throw new Error('Required game interface elements were not found.');
}

// --------------------------------------------------
// GAME ENGINES
// --------------------------------------------------

const gameState = new GameState();

const bettingEngine = new BettingEngine(10000);

const dealerCPU = new DealerCPU();

const settlementEngine = new SettlementEngine();

const animationController = new AnimationController();

const cardView = new CardView();

// --------------------------------------------------
// UI HELPERS
// --------------------------------------------------

const ui = {
    balanceElement,

    setStatus(message) {
        statusText.text(message);
    },

    getCardContainer(handName) {
        return document.querySelector(
            handName === 'player'
                ? '.player-cards'
                : '.banker-cards'
        );
    },

    updateScores(state, dealer) {
        document.querySelector(
            '.player-area .hand-score'
        ).textContent = dealer.getHandTotal(state.playerHand);

        document.querySelector(
            '.banker-area .hand-score'
        ).textContent = dealer.getHandTotal(state.bankerHand);
    },

    resetTable() {
        document.querySelector('.player-cards').innerHTML = '';
        document.querySelector('.banker-cards').innerHTML = '';

        document.querySelector(
            '.player-area .hand-score'
        ).textContent = '0';

        document.querySelector(
            '.banker-area .hand-score'
        ).textContent = '0';

        selectedBetDisplay.text('BET: ₱0');
    },

    showResult(result, finalBet) {
        const message = createResultMessage(result, finalBet);

        this.setStatus(message);

        dealButton.textContent = 'NEXT ROUND';

        console.log('Round result:', result);
        console.log('Final betting result:', finalBet);

        console.log(
            'Card integrity:',
            gameState.validateCards()
        );
    },

    syncResult(result, finalBet) {
        const message = createResultMessage(result, finalBet);

        let synchronized = true;

        // Synchronize the result status directly through the DOM.
        try {
            document.querySelector('#game-status-text').textContent = message;
        } catch (error) {
            synchronized = false;

            console.error(
                'Result status synchronization failed:',
                error
            );
        }

        // Restore the next-round button label.
        try {
            dealButton.textContent = 'NEXT ROUND';
        } catch (error) {
            synchronized = false;

            console.error(
                'Next-round button synchronization failed:',
                error
            );
        }

        return synchronized;
    }
};

// --------------------------------------------------
// GAME CONTROLLER
// --------------------------------------------------

const gameController = new GameController({
    gameState,
    bettingEngine,
    dealerCPU,
    settlementEngine,
    animationController,
    cardView,
    ui
});

// --------------------------------------------------
// BETTING SELECTIONS
// --------------------------------------------------

let selectedChip = 0;
let selectedBetType = null;

function formatCurrency(amount) {
    return `₱${amount.toLocaleString('en-PH', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    })}`;
}

function getChipValue(label) {
    const value = label.trim().toUpperCase();

    if (value.endsWith('K')) {
        return Number(value.replace('K', '')) * 1000;
    }

    return Number(value);
}

function canSelectBet() {
    return (
        !gameController.isBusy &&
        (
            gameState.phase === 'BETTING' ||
            gameState.phase === 'ROUND_END'
        )
    );
}

function updateBetDisplay() {
    if (selectedChip > 0 && selectedBetType) {
        selectedBetDisplay.text(
            `${selectedBetType.toUpperCase()}: ${formatCurrency(selectedChip)}`
        );

        return;
    }

    selectedBetDisplay.text('BET: ₱0');
}

function clearSelections() {
    selectedChip = 0;
    selectedBetType = null;

    chipButtons.forEach(button => {
        button.classList.remove('is-selected');
    });

    betButtons.forEach(button => {
        button.classList.remove('is-selected');
    });

    updateBetDisplay();
}

// --------------------------------------------------
// CHIP EVENTS
// --------------------------------------------------

chipButtons.forEach(button => {
    button.addEventListener('click', () => {
        if (!canSelectBet()) {
            return;
        }

        chipButtons.forEach(chip => {
            chip.classList.remove('is-selected');
        });

        button.classList.add('is-selected');

        selectedChip = getChipValue(button.textContent);

        updateBetDisplay();
    });
});

// --------------------------------------------------
// BET EVENTS
// --------------------------------------------------

betButtons.forEach(button => {
    button.addEventListener('click', () => {
        if (!canSelectBet()) {
            return;
        }

        betButtons.forEach(bet => {
            bet.classList.remove('is-selected');
        });

        button.classList.add('is-selected');

        if (button.classList.contains('player-bet')) {
            selectedBetType = 'player';
        } else if (button.classList.contains('banker-bet')) {
            selectedBetType = 'banker';
        } else if (button.classList.contains('tie-bet')) {
            selectedBetType = 'tie';
        }

        updateBetDisplay();
    });
});

// --------------------------------------------------
// Create Result Message
// --------------------------------------------------
function createResultMessage(result, finalBet) {
    const winner = result.winner.toUpperCase();

    let message = `${winner} WINS`;

    if (finalBet.outcome === 'win') {
        message += ` - YOU WIN ${formatCurrency(finalBet.profit)}`;
    } else if (finalBet.outcome === 'loss') {
        message += ' - BET LOST';
    } else if (finalBet.outcome === 'push') {
        message += ' - BET RETURNED';
    }

    return message;
}

// --------------------------------------------------
// CLEAR BET
// --------------------------------------------------

clearButton.addEventListener('click', () => {
    if (!canSelectBet()) {
        return;
    }

    clearSelections();

    ui.setStatus('PLACE YOUR BETS');
});

// --------------------------------------------------
// DEAL CARDS
// --------------------------------------------------

dealButton.addEventListener('click', async () => {
    if (!selectedChip || !selectedBetType) {
        ui.setStatus('SELECT A CHIP AND BET FIRST');
        return;
    }

    const result = await gameController.playRound(
        selectedBetType,
        selectedChip
    );

    if (result) {
        clearSelections();
    } else {
        // Keep the selected bet if the round could not proceed.
        updateBetDisplay();
    }
});

// --------------------------------------------------
// INITIALIZE GAME
// --------------------------------------------------

gameState.initializeGame();

balanceElement.textContent = formatCurrency(
    bettingEngine.getBalance()
);

ui.setStatus('PLACE YOUR BETS');

console.log('Baccarat initialized.');
console.log('Starting balance:', bettingEngine.getBalance());
console.log('Remaining cards:', gameState.getRemainingCards());