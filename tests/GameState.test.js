import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { GameState } from '../src/js/engine/GameState.js';
import { GAME_PHASES } from '../src/js/engine/GamePhase.js';

describe('GameState - Initialization', () => {
    it('should initialize the game in BETTING phase', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        assert.equal(gameState.phase, GAME_PHASES.BETTING);
        assert.equal(gameState.currentRound, 1);
    });

    it('should contain 416 unique cards', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        const validation = gameState.validateCards();

        assert.equal(validation.totalCards, 416);
        assert.equal(validation.uniqueCards, 416);
        assert.equal(validation.hasDuplicates, false);
        assert.equal(validation.isValid, true);
    });
});

describe('GameState - Phase Transitions', () => {
    it('should allow the normal phase sequence', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        gameState.transitionTo(GAME_PHASES.DEALING);
        gameState.transitionTo(GAME_PHASES.PLAYER_TURN);
        gameState.transitionTo(GAME_PHASES.BANKER_TURN);
        gameState.transitionTo(GAME_PHASES.SETTLEMENT);
        gameState.transitionTo(GAME_PHASES.ROUND_END);

        assert.equal(gameState.phase, GAME_PHASES.ROUND_END);
    });

    it('should reject an invalid phase transition', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        assert.throws(
            () => gameState.transitionTo(GAME_PHASES.ROUND_END),
            /Invalid phase transition/
        );
    });
});

describe('GameState - Round Management', () => {
    it('should move hands into the discard pile', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        const playerCard = gameState.deckManager.drawCard();
        const bankerCard = gameState.deckManager.drawCard();

        gameState.playerHand.push(playerCard);
        gameState.bankerHand.push(bankerCard);

        gameState.clearHands();

        assert.equal(gameState.playerHand.length, 0);
        assert.equal(gameState.bankerHand.length, 0);
        assert.equal(gameState.discardPile.length, 2);
        assert.equal(gameState.validateCards().isValid, true);
    });

    it('should start the next round after ROUND_END', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        gameState.transitionTo(GAME_PHASES.DEALING);
        gameState.transitionTo(GAME_PHASES.PLAYER_TURN);
        gameState.transitionTo(GAME_PHASES.BANKER_TURN);
        gameState.transitionTo(GAME_PHASES.SETTLEMENT);
        gameState.transitionTo(GAME_PHASES.ROUND_END);

        gameState.startNextRound();

        assert.equal(gameState.currentRound, 2);
        assert.equal(gameState.phase, GAME_PHASES.BETTING);
    });

    it('should reject starting a new round before ROUND_END', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        assert.throws(
            () => gameState.startNextRound(),
            /previous round ends/
        );
    });
});

describe('GameState - Error Recovery', () => {
    it('should recover an interrupted round without losing cards', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        const playerCard = gameState.deckManager.drawCard();
        const bankerCard = gameState.deckManager.drawCard();

        gameState.playerHand.push(playerCard);
        gameState.bankerHand.push(bankerCard);

        gameState.transitionTo(GAME_PHASES.DEALING);

        gameState.abortRound();

        assert.equal(gameState.phase, GAME_PHASES.BETTING);
        assert.equal(gameState.playerHand.length, 0);
        assert.equal(gameState.bankerHand.length, 0);
        assert.equal(gameState.discardPile.length, 2);

        assert.equal(gameState.validateCards().isValid, true);
    });

    it('should clear the current bet during recovery', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        gameState.currentBet = {
            type: 'player',
            amount: 100
        };

        gameState.abortRound();

        assert.deepEqual(
            gameState.currentBet,
            { type: null, amount: 0 }
        );
    });
});

describe('GameState - Shoe Management', () => {

    it('should not reshuffle when exactly 20 cards remain', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        const drawnCards =
            gameState.deckManager.drawCards(396);

        gameState.discardPile.push(...drawnCards);

        const reshuffled = gameState.ensureShoeReady();

        assert.equal(reshuffled, false);
        assert.equal(gameState.deckManager.getRemainingCards(), 20);
        assert.equal(gameState.discardPile.length, 396);
        assert.equal(gameState.validateCards().isValid, true);
    });

    it('should reshuffle when fewer than 20 cards remain', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        const drawnCards =
            gameState.deckManager.drawCards(397);

        gameState.discardPile.push(...drawnCards);

        const reshuffled = gameState.ensureShoeReady();

        assert.equal(reshuffled, true);
        assert.equal(gameState.deckManager.getRemainingCards(), 416);
        assert.equal(gameState.discardPile.length, 0);
        assert.equal(gameState.validateCards().isValid, true);
    });

    it('should not reshuffle while cards are in play', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        const card = gameState.deckManager.drawCard();

        gameState.playerHand.push(card);

        assert.throws(
            () => gameState.ensureShoeReady(),
            /Cannot reshuffle while cards are in play/
        );
    });

});describe('GameState - Shoe Management', () => {

    it('should not reshuffle when exactly 20 cards remain', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        const drawnCards =
            gameState.deckManager.drawCards(396);

        gameState.discardPile.push(...drawnCards);

        const reshuffled = gameState.ensureShoeReady();

        assert.equal(reshuffled, false);
        assert.equal(gameState.deckManager.getRemainingCards(), 20);
        assert.equal(gameState.discardPile.length, 396);
        assert.equal(gameState.validateCards().isValid, true);
    });

    it('should reshuffle when fewer than 20 cards remain', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        const drawnCards =
            gameState.deckManager.drawCards(397);

        gameState.discardPile.push(...drawnCards);

        const reshuffled = gameState.ensureShoeReady();

        assert.equal(reshuffled, true);
        assert.equal(gameState.deckManager.getRemainingCards(), 416);
        assert.equal(gameState.discardPile.length, 0);
        assert.equal(gameState.validateCards().isValid, true);
    });

    it('should not reshuffle while cards are in play', () => {
        const gameState = new GameState();

        gameState.initializeGame();

        const card = gameState.deckManager.drawCard();

        gameState.playerHand.push(card);

        assert.throws(
            () => gameState.ensureShoeReady(),
            /Cannot reshuffle while cards are in play/
        );
    });

    it('should only allow shoe checks during BETTING phase', () => {

        const gameState = new GameState();

        gameState.initializeGame();

        gameState.transitionTo(GAME_PHASES.DEALING);

        assert.throws(
            () => gameState.ensureShoeReady(),
            /only be reshuffled during the betting phase/
        );

    });
    /*
    it('should release the controller lock when locking controls fails', async () => {
        const { dependencies } = createDependencies();

        dependencies.animationController.lockControls = () => {
            throw new Error('Control locking failed.');
        };

        const controller = new GameController(dependencies);

        const result = await controller.playRound('player', 100);

        assert.equal(result, null);
        assert.equal(controller.isBusy, false);
    });

    it('should release the controller lock when unlocking controls fails', async () => {
        const { dependencies } = createDependencies();

        dependencies.animationController.unlockControls = () => {
            throw new Error('Control unlocking failed.');
        };

        const controller = new GameController(dependencies);

        const result = await controller.playRound('player', 100);

        assert.equal(result, null);
        assert.equal(controller.isBusy, false);
    });
    */

});