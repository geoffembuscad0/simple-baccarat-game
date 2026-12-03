const CARD_ANIMATION_DURATION = 580;
const BALANCE_ANIMATION_DURATION = 1000;

const CONTROL_SELECTOR = [
    '.bet-option',
    '.chip',
    '.clear-button',
    '.deal-button'
].join(', ');

function wait(duration) {
    return new Promise(resolve => setTimeout(resolve, duration));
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

    async animateCard(cardElement, container) {
        cardElement.classList.add('card-entering');

        container.appendChild(cardElement);

        // Allow the browser to render the initial card position.
        cardElement.getBoundingClientRect();

        requestAnimationFrame(() => {
            cardElement.classList.add('card-dealt');
        });

        await wait(CARD_ANIMATION_DURATION);
    }

    async animateBalance(element, from, to) {
        const startTime = performance.now();
        const difference = to - from;

        element.classList.remove('balance-increase', 'balance-decrease');

        if (difference > 0) {
            element.classList.add('balance-increase');
        } else if (difference < 0) {
            element.classList.add('balance-decrease');
        }

        return new Promise(resolve => {
            const update = currentTime => {
                const elapsed = currentTime - startTime;

                const progress = Math.min(
                    elapsed / BALANCE_ANIMATION_DURATION,
                    1
                );

                // Smooth ease-out animation.
                const easedProgress = 1 - Math.pow(1 - progress, 3);

                const currentBalance =
                    from + difference * easedProgress;

                element.textContent = formatCurrency(
                    Math.round(currentBalance * 100) / 100
                );

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    element.textContent = formatCurrency(to);

                    element.classList.remove(
                        'balance-increase',
                        'balance-decrease'
                    );

                    resolve();
                }
            };

            requestAnimationFrame(update);
        });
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