const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const speedEl = document.getElementById('speed');
const startOverlay = document.getElementById('start-overlay');
const gameoverOverlay = document.getElementById('gameover-overlay');
const finalScoreEl = document.getElementById('final-score');
const newRecordEl = document.getElementById('new-record');
const btnRetry = document.getElementById('btn-retry');
const gameWrapper = document.querySelector('.game-wrapper');

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 400;
const GROUND_HEIGHT = 60;

let groundY = CANVAS_HEIGHT - GROUND_HEIGHT;
let player;
let obstacleManager;
let gameState = 'ready';
let score = 0;
let frameCount = 0;
let baseSpeed = 5;
let speed = baseSpeed;
let bgOffset = 0;
let animationId;

function resizeCanvas() {
  const maxWidth = Math.min(window.innerWidth - 32, CANVAS_WIDTH);
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  canvas.style.width = `${maxWidth}px`;
  canvas.style.height = `${(maxWidth / CANVAS_WIDTH) * CANVAS_HEIGHT}px`;
  groundY = CANVAS_HEIGHT - GROUND_HEIGHT;
}

function init() {
  resizeCanvas();
  player = new Player(groundY);
  obstacleManager = new ObstacleManager(CANVAS_WIDTH, groundY);
  highScoreEl.textContent = getHighScore();
  startOverlay.classList.remove('hidden');
  gameoverOverlay.classList.add('hidden');
  gameState = 'ready';
  score = 0;
  frameCount = 0;
  speed = baseSpeed;
  bgOffset = 0;
  scoreEl.textContent = '0';
  speedEl.textContent = '1x';
}

function startGame() {
  gameState = 'playing';
  startOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  player.canDoubleJump = false;
  player.reset();
  obstacleManager.reset();
  score = 0;
  frameCount = 0;
  speed = baseSpeed;
}

function gameOver() {
  gameState = 'over';
  const isNewRecord = saveHighScore(score);
  finalScoreEl.textContent = score;
  highScoreEl.textContent = getHighScore();
  newRecordEl.classList.toggle('hidden', !isNewRecord);
  gameoverOverlay.classList.remove('hidden');
  gameWrapper.classList.add('screen-shake');
  setTimeout(() => gameWrapper.classList.remove('screen-shake'), 300);
}

function handleJump() {
  if (gameState === 'ready') {
    startGame();
    player.jump();
  } else if (gameState === 'playing') {
    player.jump();
  }
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  gradient.addColorStop(0, '#0d0d20');
  gradient.addColorStop(1, '#151530');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  bgOffset = (bgOffset + speed * 0.3) % 40;
  ctx.strokeStyle = 'rgba(0, 245, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let x = -bgOffset; x < CANVAS_WIDTH; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CANVAS_HEIGHT);
    ctx.stroke();
  }

  for (let i = 0; i < 30; i++) {
    const sx = ((i * 137 + frameCount * 0.1) % CANVAS_WIDTH);
    const sy = (i * 53) % (groundY - 40);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.1 + (i % 3) * 0.1})`;
    ctx.fillRect(sx, sy, 2, 2);
  }

  const groundGrad = ctx.createLinearGradient(0, groundY, 0, CANVAS_HEIGHT);
  groundGrad.addColorStop(0, '#00f5ff');
  groundGrad.addColorStop(0.05, '#1a1a3e');
  groundGrad.addColorStop(1, '#0a0a1a');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, groundY, CANVAS_WIDTH, GROUND_HEIGHT);

  ctx.strokeStyle = '#00f5ff';
  ctx.shadowColor = '#00f5ff';
  ctx.shadowBlur = 8;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(CANVAS_WIDTH, groundY);
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function update() {
  if (gameState !== 'playing') return;

  frameCount++;
  speed = baseSpeed + Math.floor(frameCount / 300) * 0.5;
  const speedMultiplier = (speed / baseSpeed).toFixed(1);
  speedEl.textContent = `${speedMultiplier}x`;

  if (frameCount % 6 === 0) {
    score += 1;
    scoreEl.textContent = score;
  }

  if (frameCount === 1500) {
    player.canDoubleJump = true;
  }

  player.update();
  obstacleManager.update(speed, frameCount);

  const playerBounds = player.getBounds();
  for (const obs of obstacleManager.obstacles) {
    if (rectsOverlap(playerBounds, obs)) {
      gameOver();
      return;
    }
  }

  for (const coin of [...obstacleManager.coins]) {
    if (circleRectOverlap(coin, playerBounds)) {
      obstacleManager.collectCoin(coin);
      score += 50;
      scoreEl.textContent = score;
    }
  }
}

function draw() {
  drawBackground();
  obstacleManager.draw(ctx);
  player.draw(ctx);

  if (gameState === 'playing' && player.canDoubleJump && frameCount < 1800) {
    ctx.fillStyle = 'rgba(255, 230, 0, 0.8)';
    ctx.font = '12px Orbitron';
    ctx.fillText('DOUBLE SAUT ACTIVÉ !', CANVAS_WIDTH / 2 - 80, 30);
  }
}

function gameLoop() {
  update();
  draw();
  animationId = requestAnimationFrame(gameLoop);
}

document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp') {
    e.preventDefault();
    handleJump();
  }
});

function bindJump(el) {
  el.addEventListener('click', handleJump);
  el.addEventListener('touchstart', (e) => {
    e.preventDefault();
    handleJump();
  });
}

bindJump(canvas);
bindJump(startOverlay);

btnRetry.addEventListener('click', () => {
  init();
});

window.addEventListener('resize', resizeCanvas);

init();
gameLoop();
