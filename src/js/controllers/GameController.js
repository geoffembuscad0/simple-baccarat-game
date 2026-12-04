import { GAME_PHASES } from '../engine/GamePhase.js';

export class GameController {
    constructor({
        gameState,
        bettingEngine,
        dealerCPU,
        settlementEngine,
        animationController,
        cardView,
        ui
    }) {
        this.gameState = gameState;
        this.bettingEngine = bettingEngine;
        this.dealerCPU = dealerCPU;
        this.settlementEngine = settlementEngine;
        this.animationController = animationController;
        this.cardView = cardView;
        this.ui = ui;

        // Prevent multiple rounds from running simultaneously.
        this.isBusy = false;
    }

    async playRound(betType, betAmount) {
        // Reject another round while the current one is processing.
        if (this.isBusy) {
            return null;
        }

        this.isBusy = true;

        // Track whether control locking was attempted.
        let controlsLocked = false;

        try {
            // Lock controls before beginning the round.
            // Mark them as locked first so cleanup is attempted
            // even if lockControls() throws partway through.
            controlsLocked = true;
            this.animationController.lockControls();

            // Prepare the next round without resetting the shoe.
            if (this.gameState.phase === GAME_PHASES.ROUND_END) {
                this.gameState.startNextRound();
            }

            if (this.gameState.phase !== GAME_PHASES.BETTING) {
                throw new Error('The game is not ready for betting.');
            }

            // Replace the discard-depleted shoe before dealing.
            if (this.gameState.ensureShoeReady()) {
                this.ui.setStatus('SHUFFLING NEW SHOE');
            }

            // Reserve the player's wager.
            const previousBalance = this.bettingEngine.getBalance();

            const placedBet = this.bettingEngine.placeBet(
                this.gameState,
                betType,
                betAmount
            );

            // Wait for the balance animation before continuing.
            try {
                await this.animationController.animateBalance(
                    this.ui.balanceElement,
                    previousBalance,
                    placedBet.balance
                );
            } catch (animationError) {
                console.error(
                    'Bet balance animation failed:',
                    animationError
                );

                this.syncBalance();
            }

            // Clear the previous round from the presentation.
            this.ui.resetTable();

            // Begin dealing.
            this.gameState.transitionTo(GAME_PHASES.DEALING);

            this.ui.setStatus('DEALING CARDS');

            // Handle the presentation of each dealt card.
            const onCardDealt = async (card, handName) => {
                const cardElement =
                    this.cardView.createCardElement(card);

                const container =
                    this.ui.getCardContainer(handName);

                // Preserve the sequential card animation.
                await this.animationController.animateCard(
                    cardElement,
                    container
                );

                // Update scores after the card animation completes.
                this.ui.updateScores(
                    this.gameState,
                    this.dealerCPU
                );
            };

            // Deal the initial four cards.
            await this.dealerCPU.dealInitialCards(
                this.gameState,
                onCardDealt
            );

            // Player third-card decision.
            this.ui.setStatus('PLAYER TURN');

            await this.dealerCPU.playPlayerTurn(
                this.gameState,
                onCardDealt
            );

            // Banker third-card decision.
            this.ui.setStatus('BANKER TURN');

            await this.dealerCPU.playBankerTurn(
                this.gameState,
                onCardDealt
            );

            // Calculate the round result.
            this.ui.setStatus('SETTLING ROUND');

            const result = this.settlementEngine.settleRound(
                this.gameState
            );

            // Apply the financial result.
            const balanceBeforeSettlement =
                this.bettingEngine.getBalance();

            const finalBet = this.bettingEngine.settleBet(
                this.gameState,
                result
            );

            /*
             * IMPORTANT:
             * At this point, the financial settlement is complete.
             *
             * Failures in subsequent animations or UI rendering
             * must not refund the wager or undo the completed round.
             */

            try {
                await this.animationController.animateBalance(
                    this.ui.balanceElement,
                    balanceBeforeSettlement,
                    finalBet.balance
                );
            } catch (animationError) {
                console.error(
                    'Final balance animation failed:',
                    animationError
                );
                this.syncBalance();
            }

            // Display the completed round.
            try {
                this.ui.showResult(result, finalBet);
            } catch (presentationError) {
                console.error(
                    'Result presentation failed:',
                    presentationError
                );
                // Settlement is already complete.
                // Never refund or abort a completed round because
                // of a presentation failure.
                try {
                    const authoritativeResult =
                        this.gameState.lastResult || result;

                    const synchronized = this.ui.syncResult(
                        authoritativeResult,
                        finalBet
                    );

                    if (!synchronized) {
                        console.error(
                            'Result presentation could not be fully synchronized.'
                        );
                    }

                } catch (syncError) {
                    console.error(
                        'Result synchronization failed:',
                        syncError
                    );
                }
            }

            // Return the actual engine result, even if presentation fails.
            return result;

        } catch (error) {
            console.error('Round error:', error);

            // Check whether an unsettled wager still exists.
            const pendingBet =
                this.bettingEngine.getPendingBet();

            if (pendingBet) {
                const previousBalance =
                    this.bettingEngine.getBalance();

                // Refund the unsettled wager.
                try {
                    this.bettingEngine.clearBet(this.gameState);
                } catch (refundError) {
                    console.error(
                        'Bet refund failed:',
                        refundError
                    );
                }

                // Restore the game to a valid betting state.
                try {
                    this.gameState.abortRound();
                } catch (recoveryError) {
                    console.error(
                        'Game state recovery failed:',
                        recoveryError
                    );
                }

                // Animate the refunded balance without allowing
                // an animation failure to interrupt recovery.
                try {
                    await this.animationController.animateBalance(
                        this.ui.balanceElement,
                        previousBalance,
                        this.bettingEngine.getBalance()
                    );
                } catch (animationError) {
                    console.error(
                        'Refund balance animation failed:',
                        animationError
                    );
                    this.syncBalance();
                }

                // Clear the failed round from the presentation.
                try {
                    this.ui.resetTable();
                } catch (presentationError) {
                    console.error(
                        'Table reset failed:',
                        presentationError
                    );
                }
            }

            // Display an appropriate error message.
            try {
                this.ui.setStatus(
                    error.message === 'Insufficient balance.'
                        ? 'INSUFFICIENT BALANCE'
                        : 'ROUND ERROR - PLEASE TRY AGAIN'
                );
            } catch (presentationError) {
                console.error(
                    'Error status presentation failed:',
                    presentationError
                );
            }

            return null;

        } finally {
            // Always attempt to release the controls.
            if (controlsLocked) {
                try {
                    this.animationController.unlockControls();
                } catch (unlockError) {
                    console.error(
                        'Control unlocking failed:',
                        unlockError
                    );
                }
            }

            // Always release the controller lock.
            this.isBusy = false;
        }
    }
    syncBalance() {
        const actualBalance = this.bettingEngine.getBalance();

        try {
            this.animationController.syncBalance(
                this.ui.balanceElement,
                actualBalance
            );
        } catch (error) {
            console.error(
                'Balance synchronization failed:',
                error
            );
        }
    }
}
