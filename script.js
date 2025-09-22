import anime from "https://cdn.skypack.dev/animejs@3.2.1";

const fruits = ["🍎", "🍌", "🍒", "🍉", "🍇", "🍓", "🥭", "🍍"];
let totalScore = 0;
let currentLevel = 1;
let currentLevelScore = 0;
let countdownTimer;
let countdownInterval;
let timeRemaining = 600; // 10 minutes in seconds
let lastFlipTime;

let shuffledFruits, flippedCards, matchedPairs;
const gameBoard = document.getElementById("game-board");
const scoreDisplay = document.createElement("div");
scoreDisplay.classList.add("score-container");
document.body.appendChild(scoreDisplay);

const levelDisplay = document.createElement("div");
levelDisplay.classList.add("level-display");
document.body.appendChild(levelDisplay);

function updateScore() {
    scoreDisplay.textContent = `Total Score: ${totalScore}`;
    levelDisplay.textContent = `Level: ${currentLevel}`;
    updateCountdownDisplay();
}

function updateCountdownDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    const timerDisplay = document.getElementById('countdown-timer');
    timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    if (timeRemaining <= 60) {
        timerDisplay.classList.add('warning');
    } else {
        timerDisplay.classList.remove('warning');
    }
}

function createFirework(x, y) {
    const firework = document.createElement("div");
    firework.className = "firework";
    document.body.appendChild(firework);

    const particles = [];
    const particleCount = 30; 
    const colors = ['#ff0', '#f0f', '#0ff', '#ff4444', '#44ff44'];

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement("div");
        particle.style.position = 'absolute';
        particle.style.height = '8px'; 
        particle.style.width = '8px';
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        firework.appendChild(particle);
        particles.push(particle);
    }

    anime({
        targets: particles,
        translateX: () => anime.random(-300, 300), 
        translateY: () => anime.random(-300, 300),
        scale: [
            {value: 2, duration: 100, easing: 'easeOutQuad'}, 
            {value: 0, duration: 900, easing: 'easeInQuad'}
        ],
        opacity: [
            {value: 1, duration: 100, easing: 'easeOutQuad'},
            {value: 0, duration: 900, easing: 'easeInQuad'}
        ],
        duration: 1500, 
        easing: 'easeOutExpo',
        complete: () => firework.remove()
    });
}

function createRibbons(x, y) {
    const ribbon = document.createElement("div");
    ribbon.className = "ribbon";
    document.body.appendChild(ribbon);

    const ribbonParticles = [];
    const ribbonCount = 12;
    const colors = ['#ff69b4', '#ff1493', '#ff69b4', '#ff1493'];

    for (let i = 0; i < ribbonCount; i++) {
        const particle = document.createElement("div");
        particle.style.position = 'absolute';
        particle.style.height = '40px';
        particle.style.width = '4px';
        particle.style.background = colors[i % colors.length];
        ribbon.appendChild(particle);
        ribbonParticles.push(particle);
    }

    anime({
        targets: ribbonParticles,
        translateX: () => anime.random(-200, 200),
        translateY: () => anime.random(-200, 200),
        rotate: () => anime.random(0, 360),
        scale: [
            {value: 1, duration: 100, easing: 'easeOutQuad'},
            {value: 0, duration: 1000, easing: 'easeInQuad'}
        ],
        opacity: [
            {value: 1, duration: 100, easing: 'easeOutQuad'},
            {value: 0, duration: 1000, easing: 'easeInQuad'}
        ],
        duration: 1500,
        easing: 'easeOutExpo',
        complete: () => ribbon.remove()
    });
}

function startCountdown() {
    if (countdownTimer) {
        clearTimeout(countdownTimer);
    }
    if (countdownInterval) {
        clearInterval(countdownInterval);
    }
    
    const baseTime = 180; // 3 minutes in seconds
    const reductionPerLevel = Math.min(30 * (currentLevel - 1), 150); // Maximum reduction of 150 seconds (2.5 minutes)
    timeRemaining = Math.max(baseTime - reductionPerLevel, 30); // Minimum of 30 seconds
    
    lastFlipTime = Date.now();
    updateCountdownDisplay();
    
    countdownInterval = setInterval(() => {
        timeRemaining--;
        updateCountdownDisplay();
        
        if (timeRemaining <= 5 && timeRemaining > 0) {
            showBigCountdown(timeRemaining);
        }
        
        if (timeRemaining <= 0) {
            clearInterval(countdownInterval);
            resetGame();
        }
    }, 1000);
}

function showBigCountdown(number) {
    const bigNumber = document.createElement("div");
    bigNumber.className = "big-countdown";
    bigNumber.textContent = number;
    document.body.appendChild(bigNumber);

    anime({
        targets: bigNumber,
        scale: [3, 1],
        opacity: [1, 0],
        duration: 900,
        easing: 'easeOutExpo',
        complete: () => bigNumber.remove()
    });
}

function resetGame() {
    if (countdownInterval) {
        clearInterval(countdownInterval);
    }
    
    const cards = document.querySelectorAll('.card');
    cards.forEach((card, index) => {
        anime({
            targets: card,
            translateX: [
                { value: -10, duration: 100, easing: 'easeInOutQuad' },
                { value: 10, duration: 200, easing: 'easeInOutQuad' },
                { value: -10, duration: 200, easing: 'easeInOutQuad' },
                { value: 10, duration: 200, easing: 'easeInOutQuad' },
                { value: 0, duration: 100, easing: 'easeInOutQuad' }
            ],
            delay: index * 50, 
            complete: function() {
                if (index === cards.length - 1) {
                    totalScore = 0;
                    currentLevel = 1;
                    currentLevelScore = 0;
                    initializeGame();
                }
            }
        });
    });
}

function initializeGame() {
    gameBoard.innerHTML = "";
    const cardsForLevel = currentLevel <= 2 ? 16 : Math.min(4 + (currentLevel - 2) * 2, fruits.length) * 2;
    const fruitsForLevel = fruits.slice(0, cardsForLevel / 2);
    shuffledFruits = [...fruitsForLevel, ...fruitsForLevel].sort(() => Math.random() - 0.5);
    flippedCards = [];
    matchedPairs = 0;
    currentLevelScore = 0;
    updateScore();
    startCountdown();

    shuffledFruits.forEach(fruit => {
        const card = document.createElement("div");
        card.classList.add("card");
        card.dataset.fruit = fruit;

        const cardInner = document.createElement("div");
        cardInner.classList.add("card-inner");

        const cardFront = document.createElement("div");
        cardFront.classList.add("card-front");

        const cardBack = document.createElement("div");
        cardBack.classList.add("card-back");

        const fruitEmoji = document.createElement("span");
        fruitEmoji.classList.add("emoji");
        fruitEmoji.textContent = fruit;
        fruitEmoji.dataset.fruit = fruit;

        cardBack.appendChild(fruitEmoji);
        cardInner.append(cardFront, cardBack);
        card.appendChild(cardInner);
        gameBoard.appendChild(card);

        card.addEventListener("click", () => flipCard(card));
    });
}

function flipCard(card) {
    lastFlipTime = Date.now();
    if (flippedCards.length < 2 && !card.classList.contains("flipped") && !card.classList.contains("matched")) {
        card.classList.add("flipped");
        flippedCards.push(card);

        anime({
            targets: card.querySelector('.card-inner'),
            rotateY: [0, 180],
            duration: 600,
            easing: 'easeInOutQuad'
        });

        if (flippedCards.length === 2) {
            setTimeout(checkMatch, 800);
        }
    }
}

function showLevelCompleteModal() {
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    
    const modal = document.createElement("div");
    modal.className = "modal";
    
    const title = document.createElement("h2");
    title.textContent = "Congratulations! ";
    
    const levelText = document.createElement("p");
    levelText.textContent = `You completed Level ${currentLevel}!`;
    
    const scoreText = document.createElement("p");
    scoreText.textContent = `Level Score: ${currentLevelScore}`;
    
    const totalScoreText = document.createElement("p");
    totalScoreText.textContent = `Total Score: ${totalScore}`;
    
    const continueBtn = document.createElement("button");
    continueBtn.textContent = "Continue to Next Level";
    continueBtn.onclick = () => {
        currentLevel++;
        overlay.remove();
        initializeGame();
    };
    
    modal.append(title, levelText, scoreText, totalScoreText, continueBtn);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
}

function checkMatch() {
    const [card1, card2] = flippedCards;
    if (card1.dataset.fruit === card2.dataset.fruit) {
        matchedPairs++;
        currentLevelScore += 10;
        totalScore += 10;
        updateScore();
        
        card1.classList.add("matched");
        card2.classList.add("matched");
        
        const rect1 = card1.getBoundingClientRect();
        const scoreText = document.createElement("div");
        scoreText.className = "score-points";
        scoreText.textContent = "+10";
        scoreText.style.left = `${rect1.left + rect1.width / 2}px`;
        scoreText.style.top = `${rect1.top + rect1.height / 2}px`;
        document.body.appendChild(scoreText);

        anime({
            targets: scoreText,
            translateY: -100,
            opacity: [1, 0],
            duration: 1500,
            easing: 'easeOutQuad',
            complete: () => scoreText.remove()
        });
        
        const rect2 = card2.getBoundingClientRect();
        createFirework(rect1.left + rect1.width / 2, rect1.top + rect1.height / 2);
        createFirework(rect2.left + rect2.width / 2, rect2.top + rect2.height / 2);
        createRibbons(rect1.left + rect1.width / 2, rect1.top + rect1.height / 2);
        createRibbons(rect2.left + rect2.width / 2, rect2.top + rect2.height / 2);
        
        flippedCards = [];
        if (matchedPairs === shuffledFruits.length / 2) {
            if (countdownInterval) {
                clearInterval(countdownInterval);
            }
            setTimeout(() => {
                showLevelCompleteModal();
            }, 500);
        }
    } else {
        flippedCards.forEach(card => {
            anime({
                targets: card.querySelector('.card-inner'),
                rotateY: [180, 0],
                duration: 600,
                easing: 'easeInOutQuad'
            });
            setTimeout(() => card.classList.remove("flipped"), 600);
        });
        flippedCards = [];
    }
}

initializeGame();