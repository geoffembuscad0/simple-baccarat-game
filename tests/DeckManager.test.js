import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { DeckManager } from '../src/js/engine/DeckManager.js';

describe('DeckManager', () => {

    it('should create 416 cards for an eight-deck shoe', () => {
        const deckManager = new DeckManager(8);

        assert.equal(
            deckManager.getRemainingCards(),
            416
        );
    });

    it('should generate unique card IDs', () => {
        const deckManager = new DeckManager(8);

        const ids = deckManager.deck.map(card => card.id);

        const uniqueIds = new Set(ids);

        assert.equal(uniqueIds.size, 416);
    });

    it('should draw one card and reduce the deck count', () => {
        const deckManager = new DeckManager(8);

        const card = deckManager.drawCard();

        assert.ok(card);
        assert.equal(deckManager.getRemainingCards(), 415);
    });

    it('should draw multiple cards', () => {
        const deckManager = new DeckManager(8);

        const cards = deckManager.drawCards(4);

        assert.equal(cards.length, 4);
        assert.equal(deckManager.getRemainingCards(), 412);
    });

    it('should not allow drawing more cards than available', () => {
        const deckManager = new DeckManager(1);

        assert.throws(
            () => deckManager.drawCards(53),
            /Not enough cards remaining/
        );
    });

    it('should reject negative draw amounts', () => {
        const deckManager = new DeckManager(1);

        assert.throws(
            () => deckManager.drawCards(-2),
            /positive integer|non-negative integer|invalid/i
        );
    });

    it('should reject fractional draw amounts', () => {
        const deckManager = new DeckManager(1);

        assert.throws(
            () => deckManager.drawCards(1.5),
            /positive integer|non-negative integer|invalid/i
        );
    });

    it('should throw an error when the deck is empty', () => {
        const deckManager = new DeckManager(1);

        deckManager.drawCards(52);

        assert.throws(
            () => deckManager.drawCard(),
            /No cards remaining/
        );
    });

    it('should restore all cards when resetting the deck', () => {
        const deckManager = new DeckManager(8);

        deckManager.drawCards(20);
        deckManager.resetDeck();

        assert.equal(
            deckManager.getRemainingCards(),
            416
        );
    });

});