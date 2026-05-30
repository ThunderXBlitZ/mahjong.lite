/**
 * Animation Utilities Module
 * Common visual effects used across game modes
 */

/**
 * Screen shake effect
 */
export function shakeScreen(element = document.body, duration = 300, intensity = 10) {
    const startTime = Date.now();

    function shake() {
        const elapsed = Date.now() - startTime;

        if (elapsed < duration) {
            const offset = Math.sin(elapsed / 50) * intensity;
            element.style.transform = `translateX(${offset}px)`;
            requestAnimationFrame(shake);
        } else {
            element.style.transform = 'translateX(0)';
        }
    }

    shake();
}

/**
 * Flash effect for an element
 */
export function flashElement(element, duration = 300, color = 'rgba(255, 255, 255, 0.5)') {
    const originalBg = element.style.backgroundColor;

    const startTime = Date.now();

    function flash() {
        const elapsed = Date.now() - startTime;
        const progress = elapsed / duration;

        if (progress < 1) {
            const alpha = Math.cos(progress * Math.PI * 4) * 0.5;
            element.style.backgroundColor = color.replace(/[\d.]+\)/, Math.max(0, alpha) + ')');
            requestAnimationFrame(flash);
        } else {
            element.style.backgroundColor = originalBg;
        }
    }

    flash();
}

/**
 * Create floating score popup
 */
export function createScorePopup(
    text,
    options = {}
) {
    const {
        x = 0,
        y = 0,
        duration = 1500,
        color = '#00ff00',
        fontSize = '32px',
        container = document.body
    } = options;

    const popup = document.createElement('div');
    popup.className = 'score-popup';
    popup.textContent = text;
    popup.style.position = 'fixed';
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    popup.style.color = color;
    popup.style.fontSize = fontSize;
    popup.style.fontWeight = 'bold';
    popup.style.pointerEvents = 'none';
    popup.style.zIndex = '9999';
    popup.style.textShadow = '0 0 10px rgba(0, 0, 0, 0.8)';

    container.appendChild(popup);

    // Animate upward and fade out
    const startTime = Date.now();

    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = elapsed / duration;

        if (progress < 1) {
            const offset = progress * 100;
            const opacity = 1 - progress;

            popup.style.transform = `translateY(-${offset}px)`;
            popup.style.opacity = opacity;

            requestAnimationFrame(animate);
        } else {
            popup.remove();
        }
    }

    animate();

    return popup;
}

/**
 * Glow effect for an element
 */
export function glowElement(element, duration = 1000, glowColor = '#00ff00') {
    const startTime = Date.now();

    function glow() {
        const elapsed = Date.now() - startTime;
        const progress = elapsed / duration;

        if (progress < 1) {
            const intensity = Math.sin(progress * Math.PI) * 30;
            element.style.boxShadow = `0 0 ${intensity}px ${glowColor}`;
            requestAnimationFrame(glow);
        } else {
            element.style.boxShadow = '';
        }
    }

    glow();
}

/**
 * Pulse effect for an element
 */
export function pulseElement(element, duration = 1000, scale = 1.1) {
    const startTime = Date.now();

    function pulse() {
        const elapsed = Date.now() - startTime;
        const progress = (elapsed % duration) / duration;
        const currentScale = 1 + (Math.sin(progress * Math.PI * 2) * (scale - 1));

        element.style.transform = `scale(${currentScale})`;
        requestAnimationFrame(pulse);
    }

    pulse();
}

/**
 * Fade in animation
 */
export function fadeIn(element, duration = 300) {
    return new Promise((resolve) => {
        element.style.opacity = '0';
        const startTime = Date.now();

        function animate() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            element.style.opacity = progress;

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                resolve();
            }
        }

        animate();
    });
}

/**
 * Fade out animation
 */
export function fadeOut(element, duration = 300) {
    return new Promise((resolve) => {
        element.style.opacity = '1';
        const startTime = Date.now();

        function animate() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            element.style.opacity = 1 - progress;

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                element.style.opacity = '0';
                resolve();
            }
        }

        animate();
    });
}

/**
 * Slide animation
 */
export function slideElement(
    element,
    direction = 'left',
    distance = 100,
    duration = 300
) {
    return new Promise((resolve) => {
        const startTime = Date.now();

        // Determine translation based on direction
        let getTransform;
        if (direction === 'left') {
            getTransform = (p) => `translateX(-${p * distance}px)`;
        } else if (direction === 'right') {
            getTransform = (p) => `translateX(${p * distance}px)`;
        } else if (direction === 'up') {
            getTransform = (p) => `translateY(-${p * distance}px)`;
        } else if (direction === 'down') {
            getTransform = (p) => `translateY(${p * distance}px)`;
        }

        function animate() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            element.style.transform = getTransform(progress);

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                resolve();
            }
        }

        animate();
    });
}

/**
 * Confetti effect (simple version)
 */
export function createConfetti(
    count = 50,
    options = {}
) {
    const {
        colors = ['#ff2a6d', '#05d9e8', '#d300c5', '#ffd700'],
        container = document.body,
        duration = 2000
    } = options;

    for (let i = 0; i < count; i++) {
        const confetto = document.createElement('div');
        confetto.style.position = 'fixed';
        confetto.style.width = '10px';
        confetto.style.height = '10px';
        confetto.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetto.style.left = `${Math.random() * window.innerWidth}px`;
        confetto.style.top = '-10px';
        confetto.style.borderRadius = '50%';
        confetto.style.pointerEvents = 'none';
        confetto.style.zIndex = '9998';

        container.appendChild(confetto);

        const startTime = Date.now();
        const xVelocity = (Math.random() - 0.5) * 4;
        const yVelocity = Math.random() * 3 + 2;
        const rotation = Math.random() * 360;

        function animate() {
            const elapsed = Date.now() - startTime;

            if (elapsed < duration) {
                const progress = elapsed / duration;
                const x = parseFloat(confetto.style.left) + xVelocity;
                const y = Math.random() * window.innerHeight * progress;
                const rotate = rotation + progress * 360;

                confetto.style.left = `${x}px`;
                confetto.style.top = `${y}px`;
                confetto.style.transform = `rotate(${rotate}deg)`;
                confetto.style.opacity = 1 - progress * 0.5;

                requestAnimationFrame(animate);
            } else {
                confetto.remove();
            }
        }

        animate();
    }
}

/**
 * Bounce animation for an element
 */
export function bounceElement(element, distance = 20, duration = 400) {
    const startTime = Date.now();

    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = (elapsed % (duration / 2)) / (duration / 2);

        // Simple bounce curve
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const y = Math.sin(progress * Math.PI) * distance;

        element.style.transform = `translateY(${y}px)`;

        if (elapsed < duration) {
            requestAnimationFrame(animate);
        } else {
            element.style.transform = 'translateY(0)';
        }
    }

    animate();
}
