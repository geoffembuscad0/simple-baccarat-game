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

    // Recover the game after an interrupted round.
    abortRound() {
        const recoverablePhases = [
            GAME_PHASES.BETTING,
            GAME_PHASES.DEALING,
            GAME_PHASES.PLAYER_TURN,
            GAME_PHASES.BANKER_TURN,
            GAME_PHASES.SETTLEMENT,
            GAME_PHASES.ROUND_END
        ];

        if (!recoverablePhases.includes(this.phase)) {
            throw new Error(
                `Cannot recover the game from phase: ${this.phase}`
            );
        }

        // Preserve every card that was already dealt.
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

        this.lastResult = null;

        const previousPhase = this.phase;

        // Recovery is an exceptional operation, so it bypasses
        // the normal phase transition sequence.
        this.phase = GAME_PHASES.BETTING;

        console.warn(
            `Game recovered: ${previousPhase} -> ${GAME_PHASES.BETTING}`
        );

        const cardValidation = this.validateCards();

        if (!cardValidation.isValid) {
            throw new Error(
                'Card integrity check failed during game recovery.'
            );
        }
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