const GAME_DURATION = 30;
const WINNING_SCORE = 20;
const DROP_INTERVAL = 900;
const DROP_FALL_DURATION = 4000;
const BAD_DROP_PENALTY = 2;
const CONFETTI_COLORS = ["#FFC907", "#2E9DF7", "#4FCB53", "#FF902A", "#F16061"];
const WIN_MESSAGES = [
  "Amazing work! You saved the day!",
  "You're a water-saving champion!",
  "Fantastic catching! Keep it up!",
];
const LOSE_MESSAGES = [
  "Time's up! Give it another try!",
  "Every drop counts. Try again!",
  "So close! See if you can beat your score!",
];

let gameRunning = false;
let dropMaker;
let countdown;
let gameFrame;
let score = 0;
let timeRemaining = GAME_DURATION;
let draggingBucket = false;

const gameContainer = document.getElementById("game-container");
const bucket = document.getElementById("bucket");
const scoreDisplay = document.getElementById("score");
const timeDisplay = document.getElementById("time");
const startButton = document.getElementById("start-btn");
const resetButton = document.getElementById("reset-btn");
const gameMessage = document.getElementById("game-message");
const confettiContainer = document.getElementById("confetti-container");

startButton.addEventListener("click", startGame);
resetButton.addEventListener("click", resetGame);
gameContainer.addEventListener("pointerdown", (event) => {
  if (!gameRunning) return;

  draggingBucket = event.pointerType !== "mouse";
  gameContainer.setPointerCapture(event.pointerId);
  moveBucketTo(event.clientX);
});
gameContainer.addEventListener("pointermove", (event) => {
  if (gameRunning && (event.pointerType === "mouse" || draggingBucket)) {
    moveBucketTo(event.clientX);
  }
});
gameContainer.addEventListener("pointerup", () => {
  draggingBucket = false;
});
gameContainer.addEventListener("pointercancel", () => {
  draggingBucket = false;
});
gameContainer.addEventListener("keydown", (event) => {
  if (!gameRunning || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;

  event.preventDefault();
  const gameBounds = gameContainer.getBoundingClientRect();
  const bucketBounds = bucket.getBoundingClientRect();
  const currentCenter = bucketBounds.left - gameBounds.left + bucketBounds.width / 2;
  const direction = event.key === "ArrowLeft" ? -1 : 1;
  moveBucketTo(gameBounds.left + currentCenter + direction * 35);
});

function startGame() {
  if (gameRunning) return;

  gameRunning = true;
  startButton.disabled = true;
  startButton.textContent = "Playing...";
  gameMessage.textContent = "Catch blue drops (+1) and avoid red drops (-2)!";

  createDrop();
  dropMaker = setInterval(createDrop, DROP_INTERVAL);
  countdown = setInterval(updateTimer, 1000);
  gameFrame = requestAnimationFrame(checkForCatches);
}

function updateTimer() {
  timeRemaining -= 1;
  timeDisplay.textContent = timeRemaining;

  if (timeRemaining === 0) {
    finishGame();
  }
}

function createDrop() {
  if (!gameRunning) return;

  const isBadDrop = Math.random() < 0.25;
  const drop = document.createElement("div");
  drop.className = isBadDrop ? "water-drop bad-drop" : "water-drop";
  drop.setAttribute("aria-hidden", "true");

  const size = 40 + Math.random() * 20;
  drop.style.width = `${size}px`;
  drop.style.height = `${size}px`;
  drop.style.left = `${Math.random() * Math.max(0, gameContainer.clientWidth - size)}px`;
  drop.style.top = `-${size}px`;
  drop.style.animationDuration = `${DROP_FALL_DURATION / 1000}s`;

  drop.addEventListener("animationend", () => drop.remove(), { once: true });
  gameContainer.appendChild(drop);
}

function moveBucketTo(clientX) {
  const gameBounds = gameContainer.getBoundingClientRect();
  const halfBucketWidth = bucket.offsetWidth / 2;
  const pointerX = clientX - gameBounds.left;
  const centerX = Math.min(
    gameBounds.width - halfBucketWidth,
    Math.max(halfBucketWidth, pointerX)
  );
  bucket.style.left = `${centerX}px`;
}

function checkForCatches() {
  if (!gameRunning) return;

  const bucketBounds = bucket.getBoundingClientRect();
  gameContainer.querySelectorAll(".water-drop").forEach((drop) => {
    const dropBounds = drop.getBoundingClientRect();
    const caught =
      dropBounds.right > bucketBounds.left &&
      dropBounds.left < bucketBounds.right &&
      dropBounds.bottom >= bucketBounds.top &&
      dropBounds.top <= bucketBounds.bottom;

    if (caught) {
      const isBadDrop = drop.classList.contains("bad-drop");
      score += isBadDrop ? -BAD_DROP_PENALTY : 1;
      scoreDisplay.textContent = score;
      drop.remove();
    }
  });

  gameFrame = requestAnimationFrame(checkForCatches);
}

function finishGame() {
  gameRunning = false;
  clearInterval(dropMaker);
  clearInterval(countdown);
  cancelAnimationFrame(gameFrame);
  gameContainer.querySelectorAll(".water-drop").forEach((drop) => drop.remove());
  startButton.disabled = false;
  startButton.textContent = "Play Again";

  if (score >= WINNING_SCORE) {
    gameMessage.textContent = `${pickMessage(WIN_MESSAGES)} You scored ${score}!`;
    showConfetti();
  } else {
    gameMessage.textContent = `${pickMessage(LOSE_MESSAGES)} You scored ${score}; reach ${WINNING_SCORE} to win.`;
  }
}

function pickMessage(messages) {
  return messages[Math.floor(Math.random() * messages.length)];
}

function resetGame() {
  gameRunning = false;
  clearInterval(dropMaker);
  clearInterval(countdown);
  cancelAnimationFrame(gameFrame);
  gameContainer.querySelectorAll(".water-drop").forEach((drop) => drop.remove());
  confettiContainer.replaceChildren();
  draggingBucket = false;
  bucket.style.left = "50%";

  score = 0;
  timeRemaining = GAME_DURATION;
  scoreDisplay.textContent = score;
  timeDisplay.textContent = timeRemaining;
  gameMessage.textContent = "Press Start Game when you're ready.";
  startButton.disabled = false;
  startButton.textContent = "Start Game";
}

function showConfetti() {
  confettiContainer.replaceChildren();

  for (let index = 0; index < 36; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor =
      CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    piece.style.animationDelay = `${Math.random() * 0.7}s`;
    piece.addEventListener("animationend", () => piece.remove(), { once: true });
    confettiContainer.appendChild(piece);
  }
}
