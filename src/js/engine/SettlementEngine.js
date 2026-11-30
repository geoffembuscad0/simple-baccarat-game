import { GAME_PHASES } from './GamePhase.js';

const DEFAULT_PAYOUTS = Object.freeze({
    player: 1,
    banker: 0.95,
    tie: 8
});

function roundMoney(amount) {
    return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export class SettlementEngine {
    constructor(payouts = {}) {
        this.payouts = Object.freeze({
            ...DEFAULT_PAYOUTS,
            ...payouts
        });

        this.validatePayouts();
    }

    validatePayouts() {
        for (const [betType, multiplier] of Object.entries(this.payouts)) {
            if (!Number.isFinite(multiplier) || multiplier < 0) {
                throw new Error(
                    `Invalid payout multiplier for "${betType}".`
                );
            }
        }
    }

    getHandTotal(hand) {
        if (!Array.isArray(hand) || hand.length === 0) {
            throw new Error('Cannot calculate the total of an empty hand.');
        }

        const rawTotal = hand.reduce((sum, card) => {
            if (!card || !Number.isFinite(card.points)) {
                throw new Error('Hand contains an invalid card.');
            }

            return sum + card.points;
        }, 0);

        return rawTotal % 10;
    }

    determineWinner(playerTotal, bankerTotal) {
        if (playerTotal > bankerTotal) return 'player';
        if (bankerTotal > playerTotal) return 'banker';
        return 'tie';
    }

    evaluateBet(bet, winner) {
        if (!bet || bet.type === null || bet.amount === 0) {
            return {
                type: null,
                amount: 0,
                outcome: 'no_bet',
                profit: 0,
                returnedAmount: 0
            };
        }

        const { type, amount } = bet;

        if (!Object.hasOwn(this.payouts, type)) {
            throw new Error(`Unsupported bet type: "${type}".`);
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error('Bet amount must be a positive number.');
        }

        // Player and Banker bets are returned when the result is a Tie.
        if (winner === 'tie' && (type === 'player' || type === 'banker')) {
            return {
                type,
                amount,
                outcome: 'push',
                profit: 0,
                returnedAmount: roundMoney(amount)
            };
        }

        if (type !== winner) {
            return {
                type,
                amount,
                outcome: 'loss',
                profit: roundMoney(-amount),
                returnedAmount: 0
            };
        }

        const profit = roundMoney(amount * this.payouts[type]);

        return {
            type,
            amount,
            outcome: 'win',
            profit,
            returnedAmount: roundMoney(amount + profit)
        };
    }

    settleRound(gameState) {
        if (gameState.phase !== GAME_PHASES.SETTLEMENT) {
            throw new Error(
                'A round can only be settled during the SETTLEMENT phase.'
            );
        }

        const playerTotal = this.getHandTotal(gameState.playerHand);
        const bankerTotal = this.getHandTotal(gameState.bankerHand);
        const winner = this.determineWinner(playerTotal, bankerTotal);
        const betResult = this.evaluateBet(gameState.currentBet, winner);

        const result = {
            round: gameState.currentRound,
            winner,
            playerTotal,
            bankerTotal,
            bet: betResult
        };

        gameState.lastResult = result;
        gameState.transitionTo(GAME_PHASES.ROUND_END);

        return result;
    }
}

export { DEFAULT_PAYOUTS };
