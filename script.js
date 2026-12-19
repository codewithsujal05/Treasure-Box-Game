
const boxContainer = document.getElementById("boxContainer");
const scoreDisplay = document.getElementById("score");
const chancesDisplay = document.getElementById("chances");
const treasuresDisplay = document.getElementById("treasures");
const message = document.getElementById("message");
const leaderboardList = document.getElementById("leaderboardList");

const audioContext = new (window.AudioContext || window.webkitAudioContext)();

let score = 0;
let chances = 3;
let treasures = 0;
let gameOver = false;
let boxes = [];

const boxTypes = [
    { type: "treasure", emoji: "💎", points: 50 },
    { type: "treasure", emoji: "💎", points: 50 },
    { type: "treasure", emoji: "💎", points: 50 },
    { type: "bomb", emoji: "💣", points: 0 },
    { type: "empty", emoji: "📦", points: 0 },
    { type: "jackpot", emoji: "👑", points: 200 },
    { type: "bonus", emoji: "⭐", points: 0 },
    { type: "empty", emoji: "📦", points: 0 },
    { type: "empty", emoji: "📦", points: 0 }
];

function playSound(frequency, duration = 200, type = "sine") {
    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.2, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + duration / 1000
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration / 1000);
}

function treasureSound() {
    playSound(600, 180);
}

function jackpotSound() {
    playSound(800, 200);
    setTimeout(() => playSound(1100, 300), 200);
}

function bombSound() {
    playSound(120, 600, "sawtooth");
}

function winSound() {
    playSound(600, 200);
    setTimeout(() => playSound(800, 200), 200);
    setTimeout(() => playSound(1000, 400), 400);
}

function showPointsPopup(points) {
    const popup = document.createElement("div");
    popup.className = "points-popup";
    popup.textContent = "+" + points + " POINTS!";
    document.body.appendChild(popup);

    setTimeout(() => popup.remove(), 1500);
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function createBoxes() {
    if (!boxContainer) return;

    boxes = shuffle([...boxTypes]);
    boxContainer.innerHTML = "";

    boxes.forEach((box, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "treasure-box";
        button.textContent = "🎁";

        button.addEventListener("click", () => {
            openBox(index, button);
        });

        boxContainer.appendChild(button);
    });
}

function openBox(index, button) {
    if (gameOver || button.disabled) return;

    button.disabled = true;
    button.classList.add("opened");

    const box = boxes[index];
    button.textContent = box.emoji;

    if (box.type === "treasure") {
        treasureSound();
        score += box.points;
        showPointsPopup(box.points);
        treasures++;
        chances--;

        message.textContent = "💎 Amazing! You found a Treasure! +50 Points";

        if (treasures === 3) {
            updateDisplay();
            endGame("🏆 Congratulations! All 3 treasures found!");
            return;
        }

    } else if (box.type === "jackpot") {
        jackpotSound();
        score += box.points;
        showPointsPopup(box.points);
        chances--;

        message.textContent = "👑 JACKPOT! +200 Bonus Points!";

    } else if (box.type === "bonus") {
        chances++;
        message.textContent = "⭐ Bonus Box! You earned an extra chance!";

    } else if (box.type === "bomb") {
        bombSound();
        updateDisplay();
        endGame("💣 Game Over! Better luck next time!");
        return;

    } else if (box.type === "empty") {
        chances--;
        message.textContent = "📦 Empty Box! Try another box!";
    }

    updateDisplay();

    if (chances <= 0) {
        endGame("Game Over! Your chances are finished!");
    }
}

function updateDisplay() {
    scoreDisplay.innerText = score;
    chancesDisplay.innerText = chances;
    treasuresDisplay.innerText = treasures + "/3";
}

function endGame(result) {
    gameOver = true;

    message.innerHTML = result + "<br>Final Score: " + score;

    if (result.includes("Congratulations")) {
        message.classList.remove("game-over");
        message.classList.add("winner");
        winSound();
    } else {
        message.classList.remove("winner");
        message.classList.add("game-over");
    }

    // Reveal all remaining boxes after game ends
    document.querySelectorAll(".treasure-box").forEach((button, index) => {
        button.disabled = true;

        if (!button.classList.contains("opened")) {
            button.textContent = boxes[index].emoji;
            button.classList.add("opened");
        }
    });

    saveScore();
    showLeaderboard();
}

function saveScore() {
    let scores = JSON.parse(localStorage.getItem("treasureScores")) || [];

    scores.push(score);
    scores.sort((a, b) => b - a);
    scores = scores.slice(0, 5);

    localStorage.setItem("treasureScores", JSON.stringify(scores));
}

function showLeaderboard() {
    let scores = JSON.parse(localStorage.getItem("treasureScores")) || [];

    leaderboardList.innerHTML = "";

    if (scores.length === 0) {
        leaderboardList.innerHTML = "No scores yet!";
        return;
    }

    scores.forEach((value, index) => {
        leaderboardList.innerHTML += `<p>${index + 1}. Score: ${value}</p>`;
    });
}

function restartGame() {
    score = 0;
    chances = 3;
    treasures = 0;
    gameOver = false;

    updateDisplay();

    message.classList.remove("winner", "game-over");
    message.textContent = "Select a box to start playing!";

    createBoxes();
    showLeaderboard();
}

document.getElementById("playBtn").addEventListener("click", function() {
    document.getElementById("startScreen").style.display = "none";
    document.getElementById("gameScreen").style.display = "block";

    restartGame();
});
