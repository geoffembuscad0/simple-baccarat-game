export const DECK_COUNT = 8;

export const SUITS = Object.freeze([
    { name: 'Hearts', symbol: '♥', color: 'red' },
    { name: 'Diamonds', symbol: '♦', color: 'red' },
    { name: 'Clubs', symbol: '♣', color: 'black' },
    { name: 'Spades', symbol: '♠', color: 'black' }
]);

export const RANKS = Object.freeze([
    { rank: 'A', points: 1 },
    { rank: '2', points: 2 },
    { rank: '3', points: 3 },
    { rank: '4', points: 4 },
    { rank: '5', points: 5 },
    { rank: '6', points: 6 },
    { rank: '7', points: 7 },
    { rank: '8', points: 8 },
    { rank: '9', points: 9 },
    { rank: '10', points: 0 },
    { rank: 'J', points: 0 },
    { rank: 'Q', points: 0 },
    { rank: 'K', points: 0 }
]);