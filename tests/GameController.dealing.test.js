import { test } from 'node:test';
import assert from 'node:assert/strict';

import { GameController } from '../src/js/controllers/GameController.js';
import { GameState } from '../src/js/engine/GameState.js';
import { DealerCPU } from '../src/js/engine/DealerCPU.js';
import { BettingEngine } from '../src/js/engine/BettingEngine.js';
import { SettlementEngine } from '../src/js/engine/SettlementEngine.js';

// Move the given ranks to the top of the shoe so they are drawn in order.
// Cards are taken from the real deck, so the shoe stays at 416 cards.
function rigShoe(gameState, ranks) {
    const deck = gameState.deckManager.deck;

    const picked = ranks.map(rank => {
        const index = deck.findIndex(card => card.rank === rank);
        return deck.splice(index, 1)[0];
    });

    // drawCard() pops from the end, so reverse to draw in listed order.
    deck.push(...picked.reverse());
}

function createHarness(t, { ranks, failCardAt = null }) {
    t.mock.method(console, 'log', () => {});
    t.mock.method(console, 'warn', () => {});
    t.mock.method(console, 'error', () => {});

    const events = [];
    let cardCount = 0;

    const gameState = new GameState();
    gameState.initializeGame();
    rigShoe(gameState, ranks);

    const bettingEngine = new BettingEngine(10000);

    const animationController = {
        lockControls() { events.push('lock'); },
        unlockControls() { events.push('unlock'); },
        async animateCard(element, container) {
            cardCount++;

            if (cardCount === failCardAt) {
                throw new Error('Injected card animation failure.');
            }

            events.push(`card:${container}:${element.card.rank}`);
            await Promise.resolve();
        },
        async animateBalance(_element, from, to) {
            events.push(`balance:${from}->${to}`);
        },
        syncBalance() { events.push('sync'); }
    };

    const ui = {
        balanceElement: {},
        setStatus(message) { events.push(`status:${message}`); },
        getCardContainer(handName) { return handName; },
        updateScores() { events.push('scores'); },
        resetTable() { events.push('reset'); },
        showResult() { events.push('result'); },
        syncResult() { return true; }
    };

    const controller = new GameController({
        gameState,
        bettingEngine,
        dealerCPU: new DealerCPU(),
        settlementEngine: new SettlementEngine(),
        animationController,
        cardView: { createCardElement: card => ({ card }) },
        ui
    });

    const dealtCards = () =>
        events.filter(event => event.startsWith('card:'));

    return {
        controller,
        gameState,
        bettingEngine,
        events,
        dealtCards
    };
}

test('natural: four cards dealt in Player, Banker, Player, Banker order', async t => {
    // Player 4+4 = 8 (natural), Banker 2+3 = 5.
    const h = createHarness(t, { ranks: ['4', '2', '4', '3'] });

    const result = await h.controller.playRound('player', 100);

    assert.deepEqual(h.dealtCards(), [
        'card:player:4',
        'card:banker:2',
        'card:player:4',
        'card:banker:3'
    ]);

    assert.equal(result.winner, 'player');
    assert.equal(h.bettingEngine.getBalance(), 10100);
});

test('each card animation completes before its score update', async t => {
    const h = createHarness(t, { ranks: ['4', '2', '4', '3'] });

    await h.controller.playRound('player', 100);

    const sequence = h.events.filter(
        event => event.startsWith('card:') || event === 'scores'
    );

    for (let i = 0; i < sequence.length; i += 2) {
        assert.ok(sequence[i].startsWith('card:'));
        assert.equal(sequence[i + 1], 'scores');
    }
});

test('controls are locked first, unlocked last, and the controller is released', async t => {
    const h = createHarness(t, { ranks: ['4', '2', '4', '3'] });

    await h.controller.playRound('player', 100);

    assert.equal(h.events[0], 'lock');
    assert.equal(h.events.at(-1), 'unlock');
    assert.equal(h.controller.isBusy, false);
    assert.equal(h.gameState.phase, 'ROUND_END');
});

test('Player draws on 5 and Banker stands on 3 when the Player third card is 8', async t => {
    // Player 2+3 = 5, Banker 1+2 = 3, Player third = 8 -> Banker stands.
    const h = createHarness(t, { ranks: ['2', '1', '3', '2', '8'].map(r => r === '1' ? 'A' : r) });

    const result = await h.controller.playRound('player', 100);

    assert.deepEqual(h.dealtCards(), [
        'card:player:2',
        'card:banker:A',
        'card:player:3',
        'card:banker:2',
        'card:player:8'
    ]);

    assert.equal(result.winner, 'tie');
    // Player bet is returned on a tie.
    assert.equal(h.bettingEngine.getBalance(), 10000);
});

test('Banker draws on 6 only when the Player third card is 7', async t => {
    // Player 2+3 = 5, Banker 3+3 = 6, Player third = 7, Banker third = 2.
    const h = createHarness(t, {
        ranks: ['2', '3', '3', '3', '7', '2']
    });

    const result = await h.controller.playRound('banker', 100);

    assert.deepEqual(h.dealtCards(), [
        'card:player:2',
        'card:banker:3',
        'card:player:3',
        'card:banker:3',
        'card:player:7',
        'card:banker:2'
    ]);

    assert.equal(result.winner, 'banker');
    // Banker pays 0.95 : 1.
    assert.equal(h.bettingEngine.getBalance(), 10095);
});

test('Player stands on 6 and Banker with 3 draws', async t => {
    // Player 3+3 = 6 (stands), Banker A+2 = 3 (draws), Banker third = 4.
    const h = createHarness(t, { ranks: ['3', 'A', '3', '2', '4'] });

    const result = await h.controller.playRound('banker', 100);

    assert.deepEqual(h.dealtCards(), [
        'card:player:3',
        'card:banker:A',
        'card:player:3',
        'card:banker:2',
        'card:banker:4'
    ]);

    assert.equal(result.bankerTotal, 7);
    assert.equal(result.playerTotal, 6);
    assert.equal(result.winner, 'banker');
});

test('a second round is rejected while one is running', async t => {
    const h = createHarness(t, { ranks: ['4', '2', '4', '3'] });

    const first = h.controller.playRound('player', 100);
    const second = await h.controller.playRound('player', 100);

    assert.equal(second, null);
    assert.notEqual(await first, null);
});

test('a card animation failure refunds the bet and restores a valid game', async t => {
    const h = createHarness(t, {
        ranks: ['4', '2', '4', '3'],
        failCardAt: 2
    });

    const result = await h.controller.playRound('player', 100);

    assert.equal(result, null);
    assert.equal(h.bettingEngine.getBalance(), 10000);
    assert.equal(h.bettingEngine.getPendingBet(), null);
    assert.equal(h.gameState.phase, 'BETTING');
    assert.equal(h.gameState.validateCards().isValid, true);
    assert.equal(h.events.at(-1), 'unlock');
    assert.equal(h.controller.isBusy, false);
});