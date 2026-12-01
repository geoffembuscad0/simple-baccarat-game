import { GAME_PHASES } from './GamePhase.js';

export class DealerCPU {

    dealCard(gameState, hand) {
        const card = gameState.deckManager.drawCard();

        hand.push(card);

        return card;
    }

    getHandTotal(hand) {
        const total = hand.reduce((sum, card) => {
            return sum + card.points;
        }, 0);

        return total % 10;
    }

    hasNatural(playerHand, bankerHand) {
        const playerTotal = this.getHandTotal(playerHand);
        const bankerTotal = this.getHandTotal(bankerHand);

        return playerTotal >= 8 || bankerTotal >= 8;
    }

    async distributeCard(gameState, hand, handName, onCardDealt) {
        const card = this.dealCard(gameState, hand);

        if (onCardDealt) {
            await onCardDealt(
                card,
                handName,
                hand.length - 1
            );
        }

        return card;
    }

    async dealInitialCards(gameState, onCardDealt) {
        if (gameState.phase !== GAME_PHASES.DEALING) {
            throw new Error(
                'Initial dealing can only happen during the DEALING phase.'
            );
        }

        if (
            gameState.playerHand.length > 0 ||
            gameState.bankerHand.length > 0
        ) {
            throw new Error(
                'Hands must be empty before initial dealing.'
            );
        }

        // Player, Banker, Player, Banker.
        await this.distributeCard(
            gameState,
            gameState.playerHand,
            'player',
            onCardDealt
        );

        await this.distributeCard(
            gameState,
            gameState.bankerHand,
            'banker',
            onCardDealt
        );

        await this.distributeCard(
            gameState,
            gameState.playerHand,
            'player',
            onCardDealt
        );

        await this.distributeCard(
            gameState,
            gameState.bankerHand,
            'banker',
            onCardDealt
        );

        gameState.transitionTo(GAME_PHASES.PLAYER_TURN);
    }

    shouldPlayerDraw(playerHand, bankerHand) {
        if (this.hasNatural(playerHand, bankerHand)) {
            return false;
        }

        return this.getHandTotal(playerHand) <= 5;
    }

    shouldBankerDraw(bankerHand, playerThirdCard = null) {
        const bankerTotal = this.getHandTotal(bankerHand);

        if (playerThirdCard === null) {
            return bankerTotal <= 5;
        }

        const playerThirdValue = playerThirdCard.points;

        if (bankerTotal <= 2) return true;

        if (bankerTotal === 3) {
            return playerThirdValue !== 8;
        }

        if (bankerTotal === 4) {
            return playerThirdValue >= 2 && playerThirdValue <= 7;
        }

        if (bankerTotal === 5) {
            return playerThirdValue >= 4 && playerThirdValue <= 7;
        }

        if (bankerTotal === 6) {
            return playerThirdValue === 6 || playerThirdValue === 7;
        }

        return false;
    }

    async playPlayerTurn(gameState, onCardDealt) {
        if (gameState.phase !== GAME_PHASES.PLAYER_TURN) {
            throw new Error(
                'Player turn cannot be executed in the current phase.'
            );
        }

        if (this.shouldPlayerDraw(
            gameState.playerHand,
            gameState.bankerHand
        )) {
            await this.distributeCard(
                gameState,
                gameState.playerHand,
                'player',
                onCardDealt
            );
        }

        gameState.transitionTo(GAME_PHASES.BANKER_TURN);
    }

    async playBankerTurn(gameState, onCardDealt) {
        if (gameState.phase !== GAME_PHASES.BANKER_TURN) {
            throw new Error(
                'Banker turn cannot be executed in the current phase.'
            );
        }

        // Neither hand draws after a natural.
        if (this.hasNatural(
            gameState.playerHand,
            gameState.bankerHand
        )) {
            gameState.transitionTo(GAME_PHASES.SETTLEMENT);
            return;
        }

        const playerThirdCard =
            gameState.playerHand.length === 3
                ? gameState.playerHand[2]
                : null;

        if (this.shouldBankerDraw(
            gameState.bankerHand,
            playerThirdCard
        )) {
            await this.distributeCard(
                gameState,
                gameState.bankerHand,
                'banker',
                onCardDealt
            );
        }

        gameState.transitionTo(GAME_PHASES.SETTLEMENT);
    }
}