import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { SettlementEngine } from '../src/js/engine/SettlementEngine.js';
import { GAME_PHASES } from '../src/js/engine/GamePhase.js';

const settlement = new SettlementEngine();

function createHand(...points) {
    return points.map(value => ({ points: value }));
}

describe('SettlementEngine - Hand Totals', () => {
    it('should calculate totals using modulo 10', () => {
        assert.equal(
            settlement.getHandTotal(createHand(8, 7)),
            5
        );
    });

    it('should reject an empty hand', () => {
        assert.throws(
            () => settlement.getHandTotal([]),
            /empty hand/
        );
    });

    it('should reject invalid cards', () => {
        assert.throws(
            () => settlement.getHandTotal([{ points: 'invalid' }]),
            /invalid card/
        );
    });
});

describe('SettlementEngine - Winner Determination', () => {
    it('should declare Player the winner when Player has a higher total', () => {
        assert.equal(
            settlement.determineWinner(8, 5),
            'player'
        );
    });

    it('should declare Banker the winner when Banker has a higher total', () => {
        assert.equal(
            settlement.determineWinner(4, 9),
            'banker'
        );
    });

    it('should declare a tie when both totals are equal', () => {
        assert.equal(
            settlement.determineWinner(7, 7),
            'tie'
        );
    });
});

describe('SettlementEngine - Payouts', () => {
    it('should pay Player bets at 1:1', () => {
        const result = settlement.evaluateBet(
            { type: 'player', amount: 100 },
            'player'
        );

        assert.equal(result.outcome, 'win');
        assert.equal(result.profit, 100);
        assert.equal(result.returnedAmount, 200);
    });

    it('should pay Banker bets at 0.95:1', () => {
        const result = settlement.evaluateBet(
            { type: 'banker', amount: 100 },
            'banker'
        );

        assert.equal(result.outcome, 'win');
        assert.equal(result.profit, 95);
        assert.equal(result.returnedAmount, 195);
    });

    it('should pay Tie bets at 8:1', () => {
        const result = settlement.evaluateBet(
            { type: 'tie', amount: 100 },
            'tie'
        );

        assert.equal(result.outcome, 'win');
        assert.equal(result.profit, 800);
        assert.equal(result.returnedAmount, 900);
    });

    it('should return the original Player stake on a tie', () => {
        const result = settlement.evaluateBet(
            { type: 'player', amount: 100 },
            'tie'
        );

        assert.equal(result.outcome, 'push');
        assert.equal(result.returnedAmount, 100);
    });

    it('should return the original Banker stake on a tie', () => {
        const result = settlement.evaluateBet(
            { type: 'banker', amount: 100 },
            'tie'
        );

        assert.equal(result.outcome, 'push');
        assert.equal(result.returnedAmount, 100);
    });

    it('should lose the Player bet when Banker wins', () => {
        const result = settlement.evaluateBet(
            { type: 'player', amount: 100 },
            'banker'
        );

        assert.equal(result.outcome, 'loss');
        assert.equal(result.profit, -100);
        assert.equal(result.returnedAmount, 0);
    });

    it('should lose the Banker bet when Player wins', () => {
        const result = settlement.evaluateBet(
            { type: 'banker', amount: 100 },
            'player'
        );

        assert.equal(result.outcome, 'loss');
        assert.equal(result.returnedAmount, 0);
    });

    it('should reject unsupported bet types', () => {
        assert.throws(
            () => settlement.evaluateBet(
                { type: 'dragon', amount: 100 },
                'player'
            ),
            /Unsupported bet type/
        );
    });
});

describe('SettlementEngine - Round Settlement', () => {
    it('should settle a round and transition to ROUND_END', () => {
        const gameState = {
            phase: GAME_PHASES.SETTLEMENT,
            currentRound: 1,

            playerHand: createHand(7, 2),
            bankerHand: createHand(4, 3),

            currentBet: {
                type: 'player',
                amount: 100
            },

            lastResult: null,

            transitionTo(nextPhase) {
                this.phase = nextPhase;
            }
        };

        const result = settlement.settleRound(gameState);

        assert.equal(result.winner, 'player');
        assert.equal(result.playerTotal, 9);
        assert.equal(result.bankerTotal, 7);

        assert.equal(gameState.phase, GAME_PHASES.ROUND_END);
        assert.deepEqual(gameState.lastResult, result);
    });

    it('should reject settlement outside the SETTLEMENT phase', () => {
        const gameState = {
            phase: GAME_PHASES.BETTING
        };

        assert.throws(
            () => settlement.settleRound(gameState),
            /SETTLEMENT phase/
        );
    });
});