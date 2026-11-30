import { GAME_PHASES } from './GamePhase.js';

const DEFAULT_BALANCE = 10000;

const VALID_BET_TYPES = Object.freeze([
    'player',
    'banker',
    'tie'
]);

function roundMoney(amount) {
    return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export class BettingEngine {
    constructor(startingBalance = DEFAULT_BALANCE) {
        if (!Number.isFinite(startingBalance) || startingBalance < 0) {
            throw new Error('Starting balance must be a valid non-negative number.');
        }

        this.balance = roundMoney(startingBalance);

        // Stores the currently reserved bet.
        this.pendingBet = null;
    }

    // Get the player's available balance.
    getBalance() {
        return this.balance;
    }

    // Get the currently reserved bet.
    getPendingBet() {
        if (!this.pendingBet) {
            return null;
        }

        return { ...this.pendingBet };
    }

    // Place a bet and reserve the corresponding balance.
    placeBet(gameState, type, amount) {
        if (gameState.phase !== GAME_PHASES.BETTING) {
            throw new Error('Bets can only be placed during the BETTING phase.');
        }

        if (!VALID_BET_TYPES.includes(type)) {
            throw new Error(`Invalid bet type: "${type}".`);
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error('Bet amount must be greater than zero.');
        }

        amount = roundMoney(amount);

        if (this.pendingBet !== null) {
            throw new Error('A bet has already been placed for this round.');
        }

        if (amount > this.balance) {
            throw new Error('Insufficient balance.');
        }

        // Deduct the reserved stake.
        this.balance = roundMoney(this.balance - amount);

        this.pendingBet = {
            type,
            amount
        };

        // Synchronize with the existing GameState.
        gameState.currentBet = {
            type,
            amount
        };

        console.log('Bet placed:', this.pendingBet);
        console.log('Remaining balance:', this.balance);

        return {
            ...this.pendingBet,
            balance: this.balance
        };
    }

    // Cancel a bet and return the reserved stake.
    clearBet(gameState) {
        if (!this.pendingBet) {
            return false;
        }

        this.balance = roundMoney(
            this.balance + this.pendingBet.amount
        );

        this.pendingBet = null;

        gameState.currentBet = {
            type: null,
            amount: 0
        };

        console.log('Bet cleared.');
        console.log('Updated balance:', this.balance);

        return true;
    }

    // Apply the financial result after SettlementEngine finishes.
    settleBet(gameState, settlementResult) {
        if (gameState.phase !== GAME_PHASES.ROUND_END) {
            throw new Error(
                'A bet can only be settled after the round ends.'
            );
        }

        if (!this.pendingBet) {
            throw new Error('There is no pending bet to settle.');
        }

        if (!settlementResult || !settlementResult.bet) {
            throw new Error('Invalid settlement result.');
        }

        const betResult = settlementResult.bet;

        // Ensure the settlement belongs to the reserved bet.
        if (
            betResult.type !== this.pendingBet.type ||
            betResult.amount !== this.pendingBet.amount
        ) {
            throw new Error('Settlement does not match the pending bet.');
        }

        if (
            !Number.isFinite(betResult.returnedAmount) ||
            betResult.returnedAmount < 0
        ) {
            throw new Error('Invalid returned amount.');
        }

        // Return winnings, push stake, or zero for a loss.
        this.balance = roundMoney(
            this.balance + betResult.returnedAmount
        );

        const finalResult = {
            ...betResult,
            balance: this.balance
        };

        this.pendingBet = null;

        console.log('Bet settled:', finalResult);
        console.log('Final balance:', this.balance);

        return finalResult;
    }
}