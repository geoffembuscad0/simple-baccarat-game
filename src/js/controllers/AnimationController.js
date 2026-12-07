import { CARD_STATES, setCardState } from '../components/CardView.js';

// Single source of truth for animation timing (milliseconds).
// The same values are published to CSS as custom properties,
// so JavaScript waits and CSS transitions can never drift apart.
export const ANIMATION_TIMING = Object.freeze({
    cardDeal: 380,   // card slides from the shoe to its slot
    cardFlip: 300,   // card turns face-up
    balance: 1000,   // balance counter
    frameFallback: 50 // max wait for a frame (hidden tabs pause rAF)
});

const REDUCED_MOTION_TIMING = Object.freeze({
    ...ANIMATION_TIMING,
    cardDeal: 0,
    cardFlip: 0,
    balance: 0
});

const CONTROL_SELECTOR = [
    '.bet-option',
    '.chip',
    '.clear-button',
    '.deal-button'
].join(', ');

function wait(duration) {
    return new Promise(resolve => setTimeout(resolve, duration));
}

// Resolves on the next animation frame, but never hangs:
// browsers suspend requestAnimationFrame in background tabs,
// so a timer acts as a fallback.
function nextFrame() {
    return new Promise(resolve => {
        let settled = false;
        let timerId = null;

        const finish = () => {
            if (settled) return;
            settled = true;
            clearTimeout(timerId);
            resolve();
        };

        timerId = setTimeout(finish, ANIMATION_TIMING.frameFallback);
        requestAnimationFrame(finish);
    });
}

function formatCurrency(amount) {
    return `₱${amount.toLocaleString('en-PH', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    })}`;
}

export class AnimationController {
    constructor() {
        this.lockCount = 0;
        this.controls = document.querySelectorAll(CONTROL_SELECTOR);
    }

    // ------------------------------------------------
    // TIMING
    // ------------------------------------------------

    getTiming() {
        const prefersReducedMotion =
            typeof window !== 'undefined' &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        return prefersReducedMotion
            ? REDUCED_MOTION_TIMING
            : ANIMATION_TIMING;
    }

    // Publish timing to CSS so transitions match the JS waits.
    applyTimingVariables(timing) {
        const style = document.documentElement.style;

        style.setProperty('--card-deal-duration', `${timing.cardDeal}ms`);
        style.setProperty('--card-flip-duration', `${timing.cardFlip}ms`);
    }

    // ------------------------------------------------
    // CONTROL LOCKING
    // ------------------------------------------------

    lockControls() {
        this.lockCount++;

        this.controls.forEach(control => {
            control.disabled = true;
        });

        document.body.classList.add('game-animating');
    }

    unlockControls() {
        if (this.lockCount === 0) {
            return;
        }

        this.lockCount--;

        if (this.lockCount > 0) {
            return;
        }

        this.controls.forEach(control => {
            control.disabled = false;
        });

        document.body.classList.remove('game-animating');
    }

    // ------------------------------------------------
    // CARDS
    // ------------------------------------------------

    // entering -> dealt (slide in, face-down) -> revealed (flip face-up)
    // Each phase waits a fixed, known duration instead of relying on
    // transitionend, which does not fire when a transition is skipped.
    async animateCard(cardElement, container) {
        const timing = this.getTiming();

        this.applyTimingVariables(timing);

        setCardState(cardElement, CARD_STATES.ENTERING);

        container.appendChild(cardElement);

        // Force layout so the entering position is committed
        // before the next state is applied.
        cardElement.getBoundingClientRect();

        await nextFrame();

        setCardState(cardElement, CARD_STATES.DEALT);
        await wait(timing.cardDeal);

        setCardState(cardElement, CARD_STATES.REVEALED);
        await wait(timing.cardFlip);
    }

    // ------------------------------------------------
    // BALANCE
    // ------------------------------------------------

    async animateBalance(element, from, to) {
        const duration = this.getTiming().balance;
        const difference = to - from;

        element.classList.remove('balance-increase', 'balance-decrease');

        if (difference > 0) {
            element.classList.add('balance-increase');
        } else if (difference < 0) {
            element.classList.add('balance-decrease');
        }

        try {
            if (duration > 0 && difference !== 0) {
                const startTime = performance.now();
                let progress = 0;

                while (progress < 1) {
                    await nextFrame();

                    progress = Math.min(
                        (performance.now() - startTime) / duration,
                        1
                    );

                    // Smooth ease-out.
                    const eased = 1 - Math.pow(1 - progress, 3);

                    element.textContent = formatCurrency(
                        Math.round((from + difference * eased) * 100) / 100
                    );
                }
            }
        } finally {
            // Always land on the exact final value.
            element.textContent = formatCurrency(to);

            element.classList.remove(
                'balance-increase',
                'balance-decrease'
            );
        }
    }

    syncBalance(element, balance) {
        // Remove any animation state left by an interrupted transition.
        element.classList.remove(
            'balance-increase',
            'balance-decrease'
        );

        // Immediately display the authoritative balance.
        element.textContent = formatCurrency(balance);
    }
}