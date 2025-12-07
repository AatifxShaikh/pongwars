const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const TILE_SIZE = 20;
const COLS = canvas.width / TILE_SIZE;
const ROWS = canvas.height / TILE_SIZE;

let colorDay = "#e2e8f0";
let colorNight = "#1e293b";

let isRunning = true;
let animationId;

let grid = [];

function initGrid() {
  grid = [];
  for (let i = 0; i < COLS; i++) {
    grid[i] = [];
    for (let j = 0; j < ROWS; j++) {
      grid[i][j] = i < COLS / 2 ? 0 : 1;
    }
  }
}

let balls = [];

function initBalls() {
  balls = [
    {
      x: (COLS / 4) * TILE_SIZE,
      y: (ROWS / 2) * TILE_SIZE,
      dx: 6,
      dy: 6,
      type: 0,
      color: colorNight
    },
    {
      x: (COLS * 0.75) * TILE_SIZE,
      y: (ROWS / 2) * TILE_SIZE,
      dx: -6,
      dy: -6,
      type: 1,
      color: colorDay
    }
  ];
}

function updateBall(ball) {
  let nextX = ball.x + ball.dx;
  let nextY = ball.y + ball.dy;

  if (nextX < 0 || nextX > canvas.width) ball.dx = -ball.dx;
  if (nextY < 0 || nextY > canvas.height) ball.dy = -ball.dy;

  nextX = ball.x + ball.dx;
  nextY = ball.y + ball.dy;

  let gridX = Math.floor(nextX / TILE_SIZE);
  let gridY = Math.floor(nextY / TILE_SIZE);

  gridX = Math.max(0, Math.min(COLS - 1, gridX));
  gridY = Math.max(0, Math.min(ROWS - 1, gridY));

  const currentOwner = grid[gridX][gridY];

  if (currentOwner !== ball.type) {
    grid[gridX][gridY] = ball.type;

    let prevGridX = Math.floor(ball.x / TILE_SIZE);
    let prevGridY = Math.floor(ball.y / TILE_SIZE);

    if (prevGridX !== gridX) ball.dx = -ball.dx;
    if (prevGridY !== gridY) ball.dy = -ball.dy;
  }

  ball.x += ball.dx;
  ball.y += ball.dy;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  let dayCount = 0;
  let nightCount = 0;

  for (let i = 0; i < COLS; i++) {
    for (let j = 0; j < ROWS; j++) {
      const val = grid[i][j];
      ctx.fillStyle = val === 0 ? colorDay : colorNight;
      ctx.fillRect(i * TILE_SIZE, j * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      if (val === 0) dayCount++; else nightCount++;
    }
  }

  balls.forEach(ball => {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, TILE_SIZE / 2, 0, Math.PI * 2);
    ctx.fillStyle = ball.type === 0 ? colorNight : colorDay;
    ctx.fill();
    ctx.closePath();
  });

  const total = dayCount + nightCount;
  const dayPercent = Math.round((dayCount / total) * 100);
  const nightPercent = 100 - dayPercent;
  document.getElementById('scoreDisplay').innerText = `Day: ${dayPercent}% | Night: ${nightPercent}%`;

  if (isRunning) {
    balls.forEach(updateBall);
    animationId = requestAnimationFrame(draw);
  }
}

function start() {
  if (!animationId) draw();
}

initGrid();
initBalls();
start();

const playPauseBtn = document.getElementById('playPauseBtn');
const playIcon = document.getElementById('playIcon');
const pauseIcon = document.getElementById('pauseIcon');

playPauseBtn.addEventListener('click', () => {
  isRunning = !isRunning;
  if (isRunning) {
    playIcon.style.display = 'none';
    pauseIcon.style.display = 'block';
    draw();
  } else {
    playIcon.style.display = 'block';
    pauseIcon.style.display = 'none';
    cancelAnimationFrame(animationId);
    animationId = null;
  }
});

document.getElementById('resetBtn').addEventListener('click', () => {
  initGrid();
  initBalls();
  if (!isRunning) {
    requestAnimationFrame(draw);
  }
});

const configBtn = document.getElementById('configBtn');
const configPanel = document.getElementById('configPanel');

configBtn.addEventListener('click', () => {
  configPanel.classList.toggle('open');
});

const dayPicker = document.getElementById('dayColorPicker');
const nightPicker = document.getElementById('nightColorPicker');

dayPicker.addEventListener('input', (e) => {
  colorDay = e.target.value;
  if (!isRunning) requestAnimationFrame(draw);
});

nightPicker.addEventListener('input', (e) => {
  colorNight = e.target.value;
  if (!isRunning) requestAnimationFrame(draw);
});
