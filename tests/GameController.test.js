import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { GameController } from '../src/js/controllers/GameController.js';
import { GAME_PHASES } from '../src/js/engine/GamePhase.js';

describe('GameController - Foundation', () => {

    function createDependencies() {
        const calls = {
            lockControls: 0,
            unlockControls: 0,
            ensureShoeReady: 0,
            placeBet: 0,
            setStatus: []
        };

        const gameState = {
            phase: GAME_PHASES.IDLE,

            ensureShoeReady() {
                calls.ensureShoeReady++;
                return false;
            }
        };

        const bettingEngine = {
            placeBet() {
                calls.placeBet++;
            },

            getBalance() {
                return 10000;
            },

            getPendingBet() {
                return null;
            }
        };

        const dealerCPU = {};

        const settlementEngine = {};

        const animationController = {
            lockControls() {
                calls.lockControls++;
            },

            unlockControls() {
                calls.unlockControls++;
            }
        };

        const cardView = {};

        const ui = {
            setStatus(message) {
                calls.setStatus.push(message);
            }
        };

        return {
            dependencies: {
                gameState,
                bettingEngine,
                dealerCPU,
                settlementEngine,
                animationController,
                cardView,
                ui
            },
            calls
        };
    }

    it('should initialize with the required dependencies', () => {
        const { dependencies } = createDependencies();

        const controller = new GameController(dependencies);

        assert.equal(controller.gameState, dependencies.gameState);
        assert.equal(controller.bettingEngine, dependencies.bettingEngine);
        assert.equal(controller.dealerCPU, dependencies.dealerCPU);
        assert.equal(controller.settlementEngine, dependencies.settlementEngine);
        assert.equal(
            controller.animationController,
            dependencies.animationController
        );
        assert.equal(controller.cardView, dependencies.cardView);
        assert.equal(controller.ui, dependencies.ui);

        assert.equal(controller.isBusy, false);
    });

    it('should reject another round while already processing one', async () => {
        const { dependencies, calls } = createDependencies();

        const controller = new GameController(dependencies);

        // Simulate an ongoing round.
        controller.isBusy = true;

        const result = await controller.playRound('player', 100);

        assert.equal(result, null);

        // No game operations should have started.
        assert.equal(calls.lockControls, 0);
        assert.equal(calls.ensureShoeReady, 0);
        assert.equal(calls.placeBet, 0);
    });

    it('should reject a round when the game is not in BETTING phase', async () => {
        const { dependencies, calls } = createDependencies();

        const controller = new GameController(dependencies);

        const result = await controller.playRound('player', 100);

        assert.equal(result, null);

        assert.equal(calls.ensureShoeReady, 0);
        assert.equal(calls.placeBet, 0);

        assert.equal(calls.lockControls, 1);
        assert.equal(calls.unlockControls, 1);

        assert.equal(
            calls.setStatus.at(-1),
            'ROUND ERROR - PLEASE TRY AGAIN'
        );

        assert.equal(controller.isBusy, false);
    });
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

});