const GAME_CONFIG = {
    segments: [
        { text: "Take a Shot! 🍻", color: "#ff6b6b", weight: 25 },
        { text: "Take a Shot! 🍻", color: "#4ecdc4", weight: 25 },
        { text: "Take a Shot! 🍻", color: "#45b7d1", weight: 25 },
        { text: "Take a Shot! 🍻", color: "#96ceb4", weight: 20 },
        { text: "WINNER! 💰", color: "#ffd700", weight: 5 },
    ],
    spinDuration: 4000, // 4 seconds
    minSpins: 5, 
    maxSpins: 8,
};

// set game state
let isSpinning = false;
let currentSegment = 0;

document.addEventListener('DOMContentLoaded', function() {
    createWheel();
    setupEventListeners();
});

function createWheel() {
    const wheel = document.getElementById('wheel');
    const totalWeight = GAME_CONFIG.segments.reduce((sum, segment) => sum + segment.weight, 0);

    // clear previous segments/labels
    wheel.innerHTML = '';

    // build conic gradient so colors perfectly fill wedges
    let startAngle = 0;
    const parts = [];
    GAME_CONFIG.segments.forEach((segment) => {
        const angle = (segment.weight / totalWeight) * 360;
        const endAngle = startAngle + angle;
        parts.push(`${segment.color} ${startAngle}deg ${endAngle}deg`);
        startAngle = endAngle;
    });
    // align gradient so 0deg is at the top (under the pointer)
    wheel.style.background = `conic-gradient(from -90deg, ${parts.join(', ')})`;

    // lay out labels so they align with each segment
    const radius = wheel.clientWidth / 2;
    const angleOffset = -90; // match gradient start so labels line up with wedges
    let currentAngle = 0;
    GAME_CONFIG.segments.forEach((segment) => {
        const segmentAngle = (segment.weight / totalWeight) * 360;

        // add text to the segments
        const textElement = document.createElement('div');
        textElement.textContent = segment.text;
        const centerAngle = currentAngle + (segmentAngle / 2);
        const dynamicFont = segmentAngle < 35 ? 11 : 12; // shrink font for very small wedges
        const thetaRad = segmentAngle * Math.PI / 180;
        const outward = Math.max(0, radius * 0.75); // push labels further from center
        const maxArcWidth = Math.max(50, radius * 0.9 * thetaRad); // keep inside wedge arc
        textElement.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            /* anchor left edge at center, rotate with wedge, then move outward */
            transform: translate(0, -50%) rotate(${centerAngle + angleOffset}deg) translateX(${outward}px);
            transform-origin: left center;
            color: white;
            font-weight: bold;
            font-size: ${dynamicFont}px;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.7);
            text-align: left;
            width: ${Math.floor(maxArcWidth)}px;
            padding-left: 6px;
            line-height: 1.2;
            white-space: nowrap;
            pointer-events: none;
        `;

        wheel.appendChild(textElement);
        currentAngle += segmentAngle;
    });
}

function setupEventListeners() {
    const spinBtn = document.getElementById('spin-btn');
    spinBtn.addEventListener('click', spinWheel);
}

function spinWheel() {
    if (isSpinning) return;

    isSpinning = true;
    const spinBtn = document.getElementById('spin-btn');
    const resultDisplay = document.getElementById('result');

    //disable button to show spin
    spinBtn.disabled = true;
    spinBtn.textContent = 'SPINNING...';
    resultDisplay.classList.remove('show');

    //calculate random result
    const randomResult = getRandomResult();
    const targetAngle = calculateTargetAngle(randomResult);

    //random spins
    const randomSpins = Math.random() * (GAME_CONFIG.maxSpins - GAME_CONFIG.minSpins) + GAME_CONFIG.minSpins;
    const finalAngle = targetAngle + (randomSpins * 360);

    // spin animation
    const wheel = document.getElementById('wheel');
    wheel.style.transform = `rotate(${finalAngle}deg)`;

    //show results
    setTimeout(() => {
        showResult(randomResult);
        resetGame();
    }, GAME_CONFIG.spinDuration);
}

function getRandomResult() {
    const totalWeight = GAME_CONFIG.segments.reduce((sum, segment) => sum + segment.weight, 0);
    let random = Math.random() * totalWeight;

    for (let i = 0; i < GAME_CONFIG.segments.length; i++) {
        random -= GAME_CONFIG.segments[i].weight;
        if (random <= 0) {
            return i;
        }
    }
    return 0; //fallback
}

function calculateTargetAngle(resultIndex) {
    const totalWeight = GAME_CONFIG.segments.reduce((sum, segment) => sum + segment.weight, 0);
    let angle = 0;

    for (let i = 0; i < resultIndex; i++) {
        angle += (GAME_CONFIG.segments[i].weight / totalWeight) * 360;
    }

    // add half the segment angle to center the pointer
    angle += (GAME_CONFIG.segments[resultIndex].weight / totalWeight) * 360 / 2;

    return 360 - angle; // reverse the direction cause it looks better
}

function showResult(resultIndex) {
    const resultDisplay = document.getElementById('result');
    const result = GAME_CONFIG.segments[resultIndex];

    resultDisplay.textContent = result.text;
    resultDisplay.classList.add('show');

    //effects for winners
    if (result.text.includes('PRIZE MONEY')) {
        createConfetti();
    }
}

function resetGame() {
    const spinBtn = document.getElementById('spin-btn');
    spinBtn.disabled = false;
    spinBtn.textContent = 'SPIN THE WHEEL!';
    isSpinning = false;
}

function createConfetti() {
    // Simple confetti effect
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position: fixed;
                width: 10px;
                height: 10px;
                background: ${['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffd700'][Math.floor(Math.random() * 5)]};
                top: -10px;
                left: ${Math.random() * 100}vw;
                z-index: 1000;
                animation: confettiFall 3s linear forwards;
            `;
            document.body.appendChild(confetti);
            
            setTimeout(() => confetti.remove(), 3000);
        }, i * 50);
    }
}

// Add confetti animation to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes confettiFall {
        to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);