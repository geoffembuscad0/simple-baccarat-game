import './style.css';

import { dom } from 'jsfast';

// Game interface elements
const statusText = dom('#game-status-text');
const selectedBetDisplay = dom('.selected-bet');

const chipButtons = dom('.chip');
const betButtons = dom('.bet-option');

const clearButton = dom('.clear-button');
const dealButton = dom('.deal-button');

// Current betting selections
let selectedChip = 0;
let selectedBetType = null;

// Validate required interface elements
if (!statusText || !selectedBetDisplay) {
    throw new Error('Required game interface elements were not found.');
}

// Convert chip label into a numeric value
function getChipValue(label) {
    const value = label.trim().toUpperCase();

    if (value.endsWith('K')) {
        return Number(value.replace('K', '')) * 1000;
    }

    return Number(value);
}

// Update the betting display
function updateBetDisplay() {
    if (selectedChip > 0 && selectedBetType) {
        const formattedAmount = selectedChip.toLocaleString('en-PH');

        selectedBetDisplay.text(
            `${selectedBetType.toUpperCase()}: ₱${formattedAmount}`
        );

        return;
    }

    selectedBetDisplay.text('BET: ₱0');
}

// Chip selection
chipButtons?.each((chip) => {
    chip.addEvent('click', (element) => {
        chipButtons.removeClass('is-selected');

        element.addClass('is-selected');

        selectedChip = getChipValue(element.text());

        updateBetDisplay();

        console.log('Selected chip:', selectedChip);
    });
});

// Bet selection
betButtons?.each((button) => {
    button.addEvent('click', (element) => {
        betButtons.removeClass('is-selected');

        element.addClass('is-selected');

        const classes = element.getClass();

        if (classes.includes('player-bet')) {
            selectedBetType = 'player';
        } else if (classes.includes('banker-bet')) {
            selectedBetType = 'banker';
        } else if (classes.includes('tie-bet')) {
            selectedBetType = 'tie';
        }

        updateBetDisplay();

        console.log('Selected bet:', selectedBetType);
    });
});

// Clear betting selections
clearButton?.addEvent('click', () => {
    selectedChip = 0;
    selectedBetType = null;

    chipButtons?.removeClass('is-selected');
    betButtons?.removeClass('is-selected');

    updateBetDisplay();

    statusText.text('PLACE YOUR BETS');

    console.log('Betting selections cleared.');
});

// Deal button
dealButton?.addEvent('click', () => {
    if (!selectedChip || !selectedBetType) {
        statusText.text('SELECT A CHIP AND BET FIRST');
        return;
    }

    statusText.text('BET CONFIRMED - READY FOR DEALING');

    console.log('Bet confirmation:', {
        type: selectedBetType,
        amount: selectedChip
    });
});