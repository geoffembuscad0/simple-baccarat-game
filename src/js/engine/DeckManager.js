import { Card } from './Card.js';

import {
    SUITS,
    RANKS,
    DECK_COUNT
} from '../config/cardConfig.js';

export class DeckManager {

    constructor(deckCount = DECK_COUNT) {

        this.deckCount = deckCount;

        this.deck = [];

        this.createDeck();
    }

    // Create all cards
    createDeck() {

        this.deck = [];

        for (let deckIndex = 0; deckIndex < this.deckCount; deckIndex++) {

            for (const suit of SUITS) {

                for (const rank of RANKS) {

                    const card = new Card(
                        suit.name,
                        rank.rank,
                        deckIndex
                    );

                    this.deck.push(card);
                }
            }
        }

        return this.deck;
    }

    // Shuffle using Fisher-Yates algorithm
    shuffleDeck() {

        for (let i = this.deck.length - 1; i > 0; i--) {

            const j = Math.floor(
                Math.random() * (i + 1)
            );

            [this.deck[i], this.deck[j]] =
            [this.deck[j], this.deck[i]];
        }

        return this.deck;
    }

    // Draw one card
    drawCard() {

        if (this.deck.length === 0) {
            throw new Error('No cards remaining.');
        }

        const card = this.deck.pop();

        return card;
    }

    // Draw multiple cards
    // Draw multiple cards
    drawCards(amount = 1) {

        if (!Number.isInteger(amount) || amount <= 0) {
            throw new Error(
                'Draw amount must be a positive integer.'
            );
        }

        if (amount > this.deck.length) {
            throw new Error(
                'Not enough cards remaining.'
            );
        }

        const cards = [];

        for (let i = 0; i < amount; i++) {
            cards.push(this.drawCard());
        }

        return cards;
    }

    // Get remaining card count
    getRemainingCards() {

        return this.deck.length;
    }

    // Reset and reshuffle
    resetDeck() {

        this.createDeck();

        this.shuffleDeck();
    }

}