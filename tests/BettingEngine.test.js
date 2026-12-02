import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { BettingEngine } from '../src/js/engine/BettingEngine.js';
import { GAME_PHASES } from '../src/js/engine/GamePhase.js';

function createGameState(phase = GAME_PHASES.BETTING) {
    return {
        phase,
        currentBet: {
            type: null,
            amount: 0
        }
    };
}

describe('BettingEngine - Initialization', () => {
    it('should initialize with a balance of 10000', () => {
        const betting = new BettingEngine();

        assert.equal(betting.getBalance(), 10000);
    });

    it('should accept a custom starting balance', () => {
        const betting = new BettingEngine(5000);

        assert.equal(betting.getBalance(), 5000);
    });

    it('should reject a negative starting balance', () => {
        assert.throws(
            () => new BettingEngine(-100),
            /Starting balance/
        );
    });
});

describe('BettingEngine - Placing Bets', () => {
    it('should deduct the wager from the balance', () => {
        const betting = new BettingEngine(1000);
        const gameState = createGameState();

        betting.placeBet(gameState, 'player', 100);

        assert.equal(betting.getBalance(), 900);
    });

    it('should store the pending bet', () => {
        const betting = new BettingEngine(1000);
        const gameState = createGameState();

        betting.placeBet(gameState, 'banker', 200);

        assert.deepEqual(
            betting.getPendingBet(),
            { type: 'banker', amount: 200 }
        );
    });

    it('should synchronize the wager with GameState', () => {
        const betting = new BettingEngine(1000);
        const gameState = createGameState();

        betting.placeBet(gameState, 'tie', 50);

        assert.deepEqual(
            gameState.currentBet,
            { type: 'tie', amount: 50 }
        );
    });

    it('should reject invalid bet types', () => {
        const betting = new BettingEngine(1000);

        assert.throws(
            () => betting.placeBet(
                createGameState(),
                'dragon',
                100
            ),
            /Invalid bet type/
        );
    });

    it('should reject zero or negative wagers', () => {
        const betting = new BettingEngine(1000);

        assert.throws(
            () => betting.placeBet(
                createGameState(),
                'player',
                0
            ),
            /greater than zero/
        );
    });

    it('should reject wagers greater than the balance', () => {
        const betting = new BettingEngine(100);

        assert.throws(
            () => betting.placeBet(
                createGameState(),
                'player',
                200
            ),
            /Insufficient balance/
        );
    });

    it('should reject a second pending wager', () => {
        const betting = new BettingEngine(1000);
        const gameState = createGameState();

        betting.placeBet(gameState, 'player', 100);

        assert.throws(
            () => betting.placeBet(gameState, 'banker', 100),
            /already been placed/
        );
    });

    it('should reject bets outside the BETTING phase', () => {
        const betting = new BettingEngine(1000);

        assert.throws(
            () => betting.placeBet(
                createGameState(GAME_PHASES.DEALING),
                'player',
                100
            ),
            /BETTING phase/
        );
    });
});

describe('BettingEngine - Clearing Bets', () => {
    it('should refund the wager when cleared', () => {
        const betting = new BettingEngine(1000);
        const gameState = createGameState();

        betting.placeBet(gameState, 'player', 100);
        betting.clearBet(gameState);

        assert.equal(betting.getBalance(), 1000);
    });

    it('should remove the pending bet', () => {
        const betting = new BettingEngine(1000);
        const gameState = createGameState();

        betting.placeBet(gameState, 'player', 100);
        betting.clearBet(gameState);

        assert.equal(betting.getPendingBet(), null);
    });

    it('should reset the GameState wager', () => {
        const betting = new BettingEngine(1000);
        const gameState = createGameState();

        betting.placeBet(gameState, 'player', 100);
        betting.clearBet(gameState);

        assert.deepEqual(
            gameState.currentBet,
            { type: null, amount: 0 }
        );
    });
});

describe('BettingEngine - Settling Bets', () => {
    it('should add the returned amount to the balance', () => {
        const betting = new BettingEngine(1000);
        const gameState = createGameState();

        betting.placeBet(gameState, 'player', 100);

        gameState.phase = GAME_PHASES.ROUND_END;

        const result = betting.settleBet(gameState, {
            bet: {
                type: 'player',
                amount: 100,
                outcome: 'win',
                profit: 100,
                returnedAmount: 200
            }
        });

        assert.equal(result.balance, 1100);
        assert.equal(betting.getBalance(), 1100);
    });

    it('should remove the pending bet after settlement', () => {
        const betting = new BettingEngine(1000);
        const gameState = createGameState();

        betting.placeBet(gameState, 'player', 100);
        gameState.phase = GAME_PHASES.ROUND_END;

        betting.settleBet(gameState, {
            bet: {
                type: 'player',
                amount: 100,
                returnedAmount: 0
            }
        });

        assert.equal(betting.getPendingBet(), null);
    });

    it('should reject settlement before ROUND_END', () => {
        const betting = new BettingEngine(1000);
        const gameState = createGameState();

        betting.placeBet(gameState, 'player', 100);

        assert.throws(
            () => betting.settleBet(gameState, {
                bet: {
                    type: 'player',
                    amount: 100,
                    returnedAmount: 200
                }
            }),
            /round ends/
        );
    });
});