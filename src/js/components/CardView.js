const SUIT_SYMBOLS = {
    Hearts: '♥',
    Diamonds: '♦',
    Clubs: '♣',
    Spades: '♠'
};

const RED_SUITS = ['Hearts', 'Diamonds'];

export class CardView {
    createCardElement(card) {
        const element = document.createElement('div');

        const colorClass = RED_SUITS.includes(card.suit)
            ? 'red-card'
            : 'black-card';

        element.className = `playing-card dealt-card ${colorClass}`;

        const symbol = SUIT_SYMBOLS[card.suit] ?? '?';

        element.innerHTML = `
            <span class="card-corner card-top">
                ${card.rank}<br>${symbol}
            </span>

            <span class="card-center">
                ${symbol}
            </span>

            <span class="card-corner card-bottom">
                ${card.rank}<br>${symbol}
            </span>
        `;

        element.setAttribute('aria-label', card.getDisplayName());

        return element;
    }
}