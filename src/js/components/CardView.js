const SUIT_SYMBOLS = {
    Hearts: '♥',
    Diamonds: '♦',
    Clubs: '♣',
    Spades: '♠'
};

const RED_SUITS = ['Hearts', 'Diamonds'];

// Presentation states only. These describe how a card looks,
// never what it means in the game.
export const CARD_STATES = Object.freeze({
    ENTERING: 'entering',       // at the shoe, face-down, hidden
    DEALT: 'dealt',             // in its slot, face-down
    REVEALED: 'revealed',       // face-up
    HIGHLIGHTED: 'highlighted', // emphasized by the caller
    DIMMED: 'dimmed'            // de-emphasized by the caller
});

const VALID_STATES = Object.values(CARD_STATES);

export function setCardState(element, state) {
    if (!VALID_STATES.includes(state)) {
        throw new Error(`Invalid card state: "${state}"`);
    }

    element.dataset.state = state;
}

export class CardView {
    createCardElement(card, state = CARD_STATES.ENTERING) {
        const element = document.createElement('div');

        const colorClass = RED_SUITS.includes(card.suit)
            ? 'red-card'
            : 'black-card';

        element.className = `playing-card dealt-card ${colorClass}`;

        const symbol = SUIT_SYMBOLS[card.suit] ?? '?';

        element.innerHTML = `
            <div class="card-inner">
                <div class="card-face card-back"></div>

                <div class="card-face card-front">
                    <span class="card-corner card-top">
                        ${card.rank}<br>${symbol}
                    </span>

                    <span class="card-center">
                        ${symbol}
                    </span>

                    <span class="card-corner card-bottom">
                        ${card.rank}<br>${symbol}
                    </span>
                </div>
            </div>
        `;

        element.setAttribute('role', 'img');
        element.setAttribute('aria-label', card.getDisplayName());

        setCardState(element, state);

        return element;
    }

    setState(element, state) {
        setCardState(element, state);
    }
}