import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { DealerCPU } from '../src/js/engine/DealerCPU.js';
import { GAME_PHASES } from '../src/js/engine/GamePhase.js';

const dealer = new DealerCPU();

function createHand(...points) {
    return points.map(value => ({ points: value }));
}

describe('DealerCPU - Hand Totals', () => {
    it('should calculate a hand total using modulo 10', () => {
        const hand = createHand(7, 8, 6);

        assert.equal(dealer.getHandTotal(hand), 1);
    });

    it('should recognize a natural 8', () => {
        assert.equal(
            dealer.hasNatural(
                createHand(5, 3),
                createHand(2, 4)
            ),
            true
        );
    });

    it('should recognize a natural 9', () => {
        assert.equal(
            dealer.hasNatural(
                createHand(4, 5),
                createHand(2, 3)
            ),
            true
        );
    });

    it('should return false when neither hand has a natural', () => {
        assert.equal(
            dealer.hasNatural(
                createHand(2, 3),
                createHand(1, 4)
            ),
            false
        );
    });
});

describe('DealerCPU - Player Drawing Rules', () => {
    it('should draw when Player total is 0', () => {
        assert.equal(
            dealer.shouldPlayerDraw(
                createHand(0, 0),
                createHand(2, 3)
            ),
            true
        );
    });

    it('should draw when Player total is 5', () => {
        assert.equal(
            dealer.shouldPlayerDraw(
                createHand(2, 3),
                createHand(1, 2)
            ),
            true
        );
    });

    it('should stand when Player total is 6', () => {
        assert.equal(
            dealer.shouldPlayerDraw(
                createHand(3, 3),
                createHand(1, 2)
            ),
            false
        );
    });

    it('should stand when Player total is 7', () => {
        assert.equal(
            dealer.shouldPlayerDraw(
                createHand(4, 3),
                createHand(1, 2)
            ),
            false
        );
    });

    it('should stand when either hand has a natural', () => {
        assert.equal(
            dealer.shouldPlayerDraw(
                createHand(5, 3),
                createHand(2, 3)
            ),
            false
        );
    });
});

describe('DealerCPU - Banker Drawing Rules', () => {
    it('should draw when Banker total is 0 to 2', () => {
        for (let total = 0; total <= 2; total++) {
            assert.equal(
                dealer.shouldBankerDraw(
                    createHand(total),
                    { points: 5 }
                ),
                true
            );
        }
    });

    it('should draw on 3 unless Player third card is 8', () => {
        assert.equal(
            dealer.shouldBankerDraw(
                createHand(3),
                { points: 7 }
            ),
            true
        );

        assert.equal(
            dealer.shouldBankerDraw(
                createHand(3),
                { points: 8 }
            ),
            false
        );
    });

    it('should draw on 4 when Player third card is 2 to 7', () => {
        for (let value = 0; value <= 9; value++) {
            const expected = value >= 2 && value <= 7;

            assert.equal(
                dealer.shouldBankerDraw(
                    createHand(4),
                    { points: value }
                ),
                expected
            );
        }
    });

    it('should draw on 5 when Player third card is 4 to 7', () => {
        for (let value = 0; value <= 9; value++) {
            const expected = value >= 4 && value <= 7;

            assert.equal(
                dealer.shouldBankerDraw(
                    createHand(5),
                    { points: value }
                ),
                expected
            );
        }
    });

    it('should draw on 6 only when Player third card is 6 or 7', () => {
        for (let value = 0; value <= 9; value++) {
            const expected = value === 6 || value === 7;

            assert.equal(
                dealer.shouldBankerDraw(
                    createHand(6),
                    { points: value }
                ),
                expected
            );
        }
    });

    it('should stand when Banker total is 7, 8, or 9', () => {
        for (let total = 7; total <= 9; total++) {
            assert.equal(
                dealer.shouldBankerDraw(
                    createHand(total),
                    { points: 5 }
                ),
                false
            );
        }
    });

    it('should use the no-third-card rule when Player does not draw', () => {
        assert.equal(
            dealer.shouldBankerDraw(createHand(5)),
            true
        );

        assert.equal(
            dealer.shouldBankerDraw(createHand(6)),
            false
        );
    });
});

describe('DealerCPU - Initial Distribution', () => {
    it('should distribute cards Player, Banker, Player, Banker', async () => {
        const cards = [
            { id: 'card-1', points: 1 },
            { id: 'card-2', points: 2 },
            { id: 'card-3', points: 3 },
            { id: 'card-4', points: 4 }
        ];

        let index = 0;

        const gameState = {
            phase: GAME_PHASES.DEALING,
            playerHand: [],
            bankerHand: [],

            deckManager: {
                drawCard() {
                    return cards[index++];
                }
            },

            transitionTo(nextPhase) {
                this.phase = nextPhase;
            }
        };

        const distributionOrder = [];

        await dealer.dealInitialCards(
            gameState,
            async (card, handName) => {
                distributionOrder.push(handName);
            }
        );

        assert.deepEqual(
            distributionOrder,
            ['player', 'banker', 'player', 'banker']
        );

        assert.equal(gameState.playerHand.length, 2);
        assert.equal(gameState.bankerHand.length, 2);
        assert.equal(gameState.phase, GAME_PHASES.PLAYER_TURN);
    });
});