import { SUITS, RANKS } from '../config/cardConfig.js';

export class Card {

    constructor(suit, rank, deckIndex = 0) {

        this.id = `${deckIndex}-${suit}-${rank}`;

        this.suit = suit;
        this.rank = rank;

        this.deckIndex = deckIndex;

        Object.freeze(this);
    }

    getDisplayName() {
        return `${this.rank} of ${this.suit}`;
    }

}