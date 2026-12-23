const gameBoard = document.getElementById("gameBoard");
const timerDisplay = document.getElementById("timer");
const movesDisplay = document.getElementById("moves");
const matchedDisplay = document.getElementById("matched");
const bestScoreDisplay = document.getElementById("bestScore");
const restartBtn = document.getElementById("restartBtn");
const winScreen = document.getElementById("winScreen");
const winDetails = document.getElementById("winDetails");
const playAgain = document.getElementById("playAgain");
const startScreen = document.getElementById("startScreen");
const startGameBtn = document.getElementById("startGameBtn");
const playerNameInput = document.getElementById("playerName");
const gameContainer = document.getElementById("gameContainer");
const playerGreeting = document.getElementById("playerGreeting");

const emojis = [
    "🚀", "🌈", "🎧", "🦋",
    "🍓", "🌙", "🔥", "💎",
    "🐼", "🍕", "🌸", "⚡"
];

const levels = {
    easy: 6,
    medium: 8,
    hard: 12
};

let currentLevel = "easy";
let totalPairs = levels.easy;
let flippedCards = [];
let moves = 0;
let matchedPairs = 0;
let seconds = 0;
let timerInterval = null;
let gameStarted = false;
let lockBoard = false;
let gameFinished = false;

let audioContext = null;

function playSound(frequency, duration = 0.12, type = "sine") {
    try {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.12, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + duration
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
        console.log("Sound unavailable");
    }
}

function startTimer() {
    if (gameStarted) return;

    gameStarted = true;

    timerInterval = setInterval(() => {
        seconds++;

        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;

        timerDisplay.textContent =
            String(mins).padStart(2, "0") + ":" +
            String(secs).padStart(2, "0");
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function updateBestScore() {
    const key = "memoryBest_" + currentLevel;
    const saved = localStorage.getItem(key);

    bestScoreDisplay.textContent = saved ? saved + " moves" : "--";
}

function createCards() {
    gameBoard.innerHTML = "";

    const selectedEmojis = emojis.slice(0, totalPairs);
    const cards = [...selectedEmojis, ...selectedEmojis];

    cards.sort(() => Math.random() - 0.5);

    cards.forEach(emoji => {
        const card = document.createElement("div");
        card.classList.add("card");
        card.dataset.emoji = emoji;

        card.innerHTML = `
            <div class="card-inner">
                <div class="card-front">?</div>
                <div class="card-back">${emoji}</div>
            </div>
        `;

        card.addEventListener("click", () => flipCard(card));

        gameBoard.appendChild(card);
    });
}

function flipCard(card) {
    if (
        lockBoard ||
        gameFinished ||
        card.classList.contains("flipped") ||
        card.classList.contains("matched")
    ) {
        return;
    }

    startTimer();

    card.classList.add("flipped");
    playSound(450);

    flippedCards.push(card);

    if (flippedCards.length === 2) {
        moves++;
        movesDisplay.textContent = moves;

        checkMatch();
    }
}

function checkMatch() {
    const [firstCard, secondCard] = flippedCards;

    if (firstCard.dataset.emoji === secondCard.dataset.emoji) {
        firstCard.classList.add("matched");
        secondCard.classList.add("matched");

        playSound(700, 0.2);

        matchedPairs++;
        matchedDisplay.textContent = `${matchedPairs}/${totalPairs}`;

        flippedCards = [];

        if (matchedPairs === totalPairs) {
            finishGame();
        }
    } else {
        lockBoard = true;
        playSound(180, 0.2, "triangle");

        setTimeout(() => {
            firstCard.classList.remove("flipped");
            secondCard.classList.remove("flipped");

            flippedCards = [];
            lockBoard = false;
        }, 900);
    }
}

function launchConfetti() {
    const colors = [
        "#ff4d6d",
        "#ffd166",
        "#06d6a0",
        "#4cc9f0",
        "#c77dff",
        "#ffffff"
    ];

    for (let i = 0; i < 150; i++) {
        const piece = document.createElement("div");

        piece.classList.add("confetti");
        piece.style.left = Math.random() * 100 + "vw";
        piece.style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];

        piece.style.animationDuration =
            (Math.random() * 2 + 2) + "s";

        piece.style.animationDelay =
            Math.random() * 0.8 + "s";

        document.body.appendChild(piece);

        setTimeout(() => piece.remove(), 5000);
    }
}

function finishGame() {
    gameFinished = true;
    stopTimer();

    const key = "memoryBest_" + currentLevel;
    const saved = localStorage.getItem(key);

    let newRecord = false;

    if (!saved || moves < Number(saved)) {
        localStorage.setItem(key, moves);
        newRecord = true;
    }

    updateBestScore();

    winDetails.textContent =
        `⏱️ ${timerDisplay.textContent} | 🎯 ${moves} Moves`;

    if (newRecord) {
        winDetails.textContent += " | 🏆 New Best!";
    }

    setTimeout(() => {
        winScreen.style.display = "flex";

        playSound(523, 0.2);
        setTimeout(() => playSound(659, 0.2), 180);
        setTimeout(() => playSound(784, 0.3), 360);

        launchConfetti();
    }, 500);
}

function restartGame() {
    stopTimer();

    flippedCards = [];
    moves = 0;
    matchedPairs = 0;
    seconds = 0;
    gameStarted = false;
    lockBoard = false;
    gameFinished = false;

    movesDisplay.textContent = "0";
    matchedDisplay.textContent = `0/${totalPairs}`;
    timerDisplay.textContent = "00:00";

    winScreen.style.display = "none";

    document.querySelectorAll(".confetti").forEach(piece => {
        piece.remove();
    });

    updateBestScore();
    createCards();
}

document.querySelectorAll(".difficulty-btn").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".difficulty-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentLevel = button.dataset.level;
        totalPairs = levels[currentLevel];

        restartGame();
    });
});

restartBtn.addEventListener("click", restartGame);
playAgain.addEventListener("click", restartGame);

startGameBtn.addEventListener("click", () => {
    const playerName = playerNameInput.value.trim();

    if (!playerName) {
        playerNameInput.focus();
        playerNameInput.placeholder = "Please enter your name!";
        return;
    }

    playerGreeting.textContent = `Welcome, ${playerName}! 🌟`;

    startScreen.style.display = "none";
    gameContainer.classList.add("active");

    restartGame();
});