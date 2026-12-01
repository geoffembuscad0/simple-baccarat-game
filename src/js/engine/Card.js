import { RANKS } from '../config/cardConfig.js';

export class Card {
    constructor(suit, rank, deckIndex = 0) {
        const rankData = RANKS.find(
            item => item.rank === rank
        );

        if (!rankData) {
            throw new Error(`Invalid card rank: ${rank}`);
        }

        this.id = `${deckIndex}-${suit}-${rank}`;

        this.suit = suit;
        this.rank = rank;
        this.points = rankData.points;

        this.deckIndex = deckIndex;

        Object.freeze(this);
    }

    getDisplayName() {
        return `${this.rank} of ${this.suit}`;
    }
}