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

        this.isBusy = false;
    }

    async playRound(betType, betAmount) {
        if (this.isBusy) {
            return null;
        }

        this.isBusy = true;
        this.animationController.lockControls();

        try {
            // Prepare the next round without resetting the shoe.
            if (this.gameState.phase === GAME_PHASES.ROUND_END) {
                this.gameState.startNextRound();
            }

            if (this.gameState.phase !== GAME_PHASES.BETTING) {
                throw new Error('The game is not ready for betting.');
            }

            // Replace the discard-depleted shoe before any card is dealt.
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

            await this.animationController.animateBalance(
                this.ui.balanceElement,
                previousBalance,
                placedBet.balance
            );

            // Clear the previous round (and the initial placeholders).
            this.ui.resetTable();

            // Begin dealing.
            this.gameState.transitionTo(GAME_PHASES.DEALING);

            this.ui.setStatus('DEALING CARDS');

            // Render and animate every distributed card.
            const onCardDealt = async (card, handName) => {
                const cardElement =
                    this.cardView.createCardElement(card);

                const container =
                    this.ui.getCardContainer(handName);

                await this.animationController.animateCard(
                    cardElement,
                    container
                );

                this.ui.updateScores(
                    this.gameState,
                    this.dealerCPU
                );
            };

            // Initial four cards.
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

            // Calculate the result.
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

            // Animate the final balance.
            await this.animationController.animateBalance(
                this.ui.balanceElement,
                balanceBeforeSettlement,
                finalBet.balance
            );

            this.ui.showResult(result, finalBet);

            return result;

        } catch (error) {
            console.error('Round error:', error);

            const pendingBet =
                this.bettingEngine.getPendingBet();

            // Only refund if the wager has not been settled.
            if (pendingBet) {
                const previousBalance =
                    this.bettingEngine.getBalance();

                this.bettingEngine.clearBet(this.gameState);

                // Restore the game phase and preserve dealt cards.
                this.gameState.abortRound();

                try {
                    await this.animationController.animateBalance(
                        this.ui.balanceElement,
                        previousBalance,
                        this.bettingEngine.getBalance()
                    );
                } catch (animationError) {
                    console.error(
                        'Balance recovery animation failed:',
                        animationError
                    );
                }

                this.ui.resetTable();
            }

            this.ui.setStatus(
                error.message === 'Insufficient balance.'
                    ? 'INSUFFICIENT BALANCE'
                    : 'ROUND ERROR - PLEASE TRY AGAIN'
            );

            return null;

        } finally {
            this.animationController.unlockControls();

            this.isBusy = false;
        }
    }
}