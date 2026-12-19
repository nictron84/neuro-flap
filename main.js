// main.js — drawing, touch input, and the loop that ties everything together.

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// Draw at the screen's real pixel density so it looks sharp on a phone.
const dpr = window.devicePixelRatio || 1;
canvas.width = WORLD.width * dpr;
canvas.height = WORLD.height * dpr;
ctx.scale(dpr, dpr);

const ui = {
  playButton: document.getElementById("play-button"),
  aiButton: document.getElementById("ai-button"),
  speed: document.getElementById("speed"),
  speedLabel: document.getElementById("speed-label"),
  speedRow: document.getElementById("speed-row"),
  score: document.getElementById("stat-score"),
  best: document.getElementById("stat-best"),
  generation: document.getElementById("stat-generation"),
  alive: document.getElementById("stat-alive"),
};

let mode = "play"; // "play" (you) or "ai" (the birds teach themselves)
let world;
let player;
let population;
let waitingForFirstTap = true;
let diedAt = 0;
let bestPlayerScore = 0;
let bestAIScore = 0;

// ---------- Starting each mode ----------

function startPlay() {
  mode = "play";
  player = new Bird(null);
  world = new World([player]);
  waitingForFirstTap = true;
  updateButtons();
}

function startAI() {
  mode = "ai";
  population = new Population();
  world = new World(population.birds);
  bestAIScore = 0;
  updateButtons();
}

function updateButtons() {
  ui.playButton.classList.toggle("active", mode === "play");
  ui.aiButton.classList.toggle("active", mode === "ai");
  ui.speedRow.style.visibility = mode === "ai" ? "visible" : "hidden";
}

// ---------- Input ----------

function handleTap() {
  if (mode !== "play") return;

  if (!player.alive) {
    // Short pause so a frantic tap doesn't instantly restart the game.
    if (performance.now() - diedAt > 400) startPlay();
    return;
  }
  waitingForFirstTap = false;
  player.flap();
}

canvas.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  handleTap();
});
window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    handleTap();
  }
});
ui.playButton.addEventListener("click", startPlay);
ui.aiButton.addEventListener("click", startAI);
ui.speed.addEventListener("input", () => {
  ui.speedLabel.textContent = ui.speed.value + "x";
});

// ---------- Game logic for one frame ----------

function step() {
  if (mode === "play") {
    if (waitingForFirstTap || !player.alive) return;
    world.step();
    bestPlayerScore = Math.max(bestPlayerScore, world.score);
    if (!player.alive) diedAt = performance.now();
  } else {
    world.step();
    bestAIScore = Math.max(bestAIScore, world.score);
    if (world.allDead()) {
      population.nextGeneration();
      world = new World(population.birds);
    }
  }
}

// ---------- Drawing ----------

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  sky.addColorStop(0, "#1b1740");
  sky.addColorStop(1, "#45306b");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
}

function drawPipes() {
  for (const pipe of world.pipes) {
    const gapTop = pipe.gapY - WORLD.pipeGap / 2;
    const gapBottom = pipe.gapY + WORLD.pipeGap / 2;

    ctx.fillStyle = "#3ddc97";
    ctx.fillRect(pipe.x, 0, WORLD.pipeWidth, gapTop);
    ctx.fillRect(pipe.x, gapBottom, WORLD.pipeWidth, WORLD.height - gapBottom);

    // Darker caps at the mouth of each pipe.
    ctx.fillStyle = "#24a871";
    ctx.fillRect(pipe.x - 4, gapTop - 18, WORLD.pipeWidth + 8, 18);
    ctx.fillRect(pipe.x - 4, gapBottom, WORLD.pipeWidth + 8, 18);
  }
}

function drawBird(bird, opacity) {
  const r = WORLD.birdRadius;
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(WORLD.birdX, bird.y);
  // Tilt the bird up or down depending on its speed.
  ctx.rotate(Math.max(-0.5, Math.min(1.2, bird.velocity / 12)));

  ctx.fillStyle = "#ffd23f"; // body
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ff7b54"; // beak
  ctx.beginPath();
  ctx.moveTo(r - 2, -4);
  ctx.lineTo(r + 8, 0);
  ctx.lineTo(r - 2, 4);
  ctx.fill();

  ctx.fillStyle = "#1b1740"; // eye
  ctx.beginPath();
  ctx.arc(4, -4, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMessage(title, subtitle) {
  ctx.fillStyle = "rgba(27, 23, 64, 0.6)";
  ctx.fillRect(0, WORLD.height / 2 - 60, WORLD.width, 110);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = "bold 28px system-ui, sans-serif";
  ctx.fillText(title, WORLD.width / 2, WORLD.height / 2 - 12);
  ctx.font = "16px system-ui, sans-serif";
  ctx.fillText(subtitle, WORLD.width / 2, WORLD.height / 2 + 22);
}

function draw() {
  drawBackground();
  drawPipes();

  if (mode === "play") {
    if (waitingForFirstTap) drawMessage("Tap to flap", "Fly through the gaps");
    else if (!player.alive) drawMessage("Game over", "Tap to try again");
    drawBird(player, 1); // drawn last so the message never hides the bird
  } else {
    // AI birds are see-through so you can watch the whole crowd at once.
    for (const bird of world.birds) {
      if (bird.alive) drawBird(bird, 0.35);
    }
  }

  ui.score.textContent = world.score;
  ui.best.textContent = mode === "play" ? bestPlayerScore : bestAIScore;
  ui.generation.textContent = mode === "ai" ? population.generation : "–";
  ui.alive.textContent = mode === "ai" ? world.aliveCount() : "–";
}

// ---------- The main loop ----------
// The game always runs at 60 steps per second, no matter how fast the
// screen refreshes. In AI mode the speed slider runs extra steps per frame.

const STEP_MS = 1000 / 60;
let lastTime = performance.now();
let leftover = 0;

function loop(now) {
  leftover += Math.min(now - lastTime, 100);
  lastTime = now;

  while (leftover >= STEP_MS) {
    const stepsPerTick = mode === "ai" ? Number(ui.speed.value) : 1;
    for (let i = 0; i < stepsPerTick; i++) step();
    leftover -= STEP_MS;
  }

  draw();
  requestAnimationFrame(loop);
}

startPlay();
requestAnimationFrame(loop);
