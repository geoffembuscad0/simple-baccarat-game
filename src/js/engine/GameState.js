import { DeckManager } from './DeckManager.js';

import {
    GAME_PHASES,
    PHASE_TRANSITIONS
} from './GamePhase.js';

export class GameState {
    constructor() {
        this.deckManager = new DeckManager();

        this.playerHand = [];
        this.bankerHand = [];
        this.discardPile = [];

        this.currentRound = 0;

        this.currentBet = {
            type: null,
            amount: 0
        };

        this.lastResult = null;
        this.phase = GAME_PHASES.IDLE;
    }

    initializeGame() {
        this.deckManager.resetDeck();

        this.playerHand = [];
        this.bankerHand = [];
        this.discardPile = [];

        this.currentRound = 1;

        this.currentBet = {
            type: null,
            amount: 0
        };

        this.lastResult = null;
        this.phase = GAME_PHASES.BETTING;
    }

    clearHands() {
        this.discardPile.push(
            ...this.playerHand,
            ...this.bankerHand
        );

        this.playerHand = [];
        this.bankerHand = [];

        this.currentBet = {
            type: null,
            amount: 0
        };
    }

    startNextRound() {
        if (this.phase !== GAME_PHASES.ROUND_END) {
            throw new Error(
                'A new round can only start after the previous round ends.'
            );
        }

        this.clearHands();

        this.lastResult = null;
        this.currentRound++;

        this.transitionTo(GAME_PHASES.BETTING);
    }

    getRemainingCards() {
        return this.deckManager.getRemainingCards();
    }

    validateCards() {
        const allCards = [
            ...this.deckManager.deck,
            ...this.playerHand,
            ...this.bankerHand,
            ...this.discardPile
        ];

        const uniqueIds = new Set(
            allCards.map(card => card.id)
        );

        const expectedCards =
            this.deckManager.deckCount * 52;

        return {
            totalCards: allCards.length,
            uniqueCards: uniqueIds.size,
            hasDuplicates: uniqueIds.size !== allCards.length,
            isValid:
                allCards.length === expectedCards &&
                uniqueIds.size === expectedCards
        };
    }

    transitionTo(nextPhase) {
        const allowedTransitions = PHASE_TRANSITIONS[this.phase];

        if (!allowedTransitions || !allowedTransitions.includes(nextPhase)) {
            throw new Error(
                `Invalid phase transition: ${this.phase} -> ${nextPhase}`
            );
        }

        console.log(`Game Phase: ${this.phase} -> ${nextPhase}`);

        this.phase = nextPhase;
    }

    getCurrentPhase() {
        return this.phase;
    }
}