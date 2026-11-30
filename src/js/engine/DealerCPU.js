import { GAME_PHASES } from './GamePhase.js';

export class DealerCPU {

    // Draw one card and assign it to the specified hand.
    dealCard(gameState, hand) {
        const card = gameState.deckManager.drawCard();

        hand.push(card);

        return card;
    }

    // Calculate Baccarat hand total.
    getHandTotal(hand) {
        const total = hand.reduce((sum, card) => {
            return sum + card.points;
        }, 0);

        return total % 10;
    }

    // Check whether either hand has a natural 8 or 9.
    hasNatural(playerHand, bankerHand) {
        const playerTotal = this.getHandTotal(playerHand);
        const bankerTotal = this.getHandTotal(bankerHand);

        return playerTotal >= 8 || bankerTotal >= 8;
    }

    // Deal the initial four cards: Player, Banker, Player, Banker.
    dealInitialCards(gameState) {
        if (gameState.phase !== GAME_PHASES.DEALING) {
            throw new Error('Initial dealing can only happen during the DEALING phase.');
        }

        if (gameState.playerHand.length > 0 || gameState.bankerHand.length > 0) {
            throw new Error('Hands must be empty before initial dealing.');
        }

        this.dealCard(gameState, gameState.playerHand);
        this.dealCard(gameState, gameState.bankerHand);

        this.dealCard(gameState, gameState.playerHand);
        this.dealCard(gameState, gameState.bankerHand);

        console.log('Initial cards dealt.');
        console.log('Player Total:', this.getHandTotal(gameState.playerHand));
        console.log('Banker Total:', this.getHandTotal(gameState.bankerHand));

        gameState.transitionTo(GAME_PHASES.PLAYER_TURN);
    }

    // Player draws when their total is 0–5.
    shouldPlayerDraw(playerHand, bankerHand) {
        if (this.hasNatural(playerHand, bankerHand)) {
            return false;
        }

        const playerTotal = this.getHandTotal(playerHand);

        return playerTotal <= 5;
    }

    // Banker third-card rules.
    shouldBankerDraw(bankerHand, playerThirdCard = null) {
        const bankerTotal = this.getHandTotal(bankerHand);

        // If Player stood, Banker draws on 0–5.
        if (playerThirdCard === null) {
            return bankerTotal <= 5;
        }

        const playerThirdValue = playerThirdCard.points;

        if (bankerTotal <= 2) {
            return true;
        }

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

        // Banker stands on 7.
        return false;
    }

    // Execute Player's turn.
    playPlayerTurn(gameState) {
        if (gameState.phase !== GAME_PHASES.PLAYER_TURN) {
            throw new Error('Player turn cannot be executed in the current phase.');
        }

        if (this.shouldPlayerDraw(gameState.playerHand, gameState.bankerHand)) {
            const card = this.dealCard(gameState, gameState.playerHand);

            console.log('Player draws:', card.getDisplayName());
        } else {
            console.log('Player stands.');
        }

        gameState.transitionTo(GAME_PHASES.BANKER_TURN);
    }

    // Execute Banker's turn.
    playBankerTurn(gameState) {
        if (gameState.phase !== GAME_PHASES.BANKER_TURN) {
            throw new Error('Banker turn cannot be executed in the current phase.');
        }

        // A third card exists only if Player drew one.
        const playerThirdCard =
            gameState.playerHand.length === 3
                ? gameState.playerHand[2]
                : null;

        if (this.shouldBankerDraw(gameState.bankerHand, playerThirdCard)) {
            const card = this.dealCard(gameState, gameState.bankerHand);

            console.log('Banker draws:', card.getDisplayName());
        } else {
            console.log('Banker stands.');
        }

        gameState.transitionTo(GAME_PHASES.SETTLEMENT);
    }

    // Run the dealing and third-card phases of one round.
    runRound(gameState) {
        if (gameState.phase !== GAME_PHASES.DEALING) {
            throw new Error('A round must begin in the DEALING phase.');
        }

        this.dealInitialCards(gameState);
        this.playPlayerTurn(gameState);
        this.playBankerTurn(gameState);

        console.log('Dealing complete.');
        console.log('Final Player Total:', this.getHandTotal(gameState.playerHand));
        console.log('Final Banker Total:', this.getHandTotal(gameState.bankerHand));
    }
}