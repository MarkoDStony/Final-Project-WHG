import { balls, moveBalls } from './ballMovement.js';

const bgm = new Audio('assets/MUS205BGM.mp3');
bgm.loop = true; // starts over when it finishes
bgm.play();      // starts playing when the page loads

// connect the music to an analyzer (built into the browser) AI WAS USED HERE!!!
const audioCtx = new AudioContext();
const analyser = audioCtx.createAnalyser();
analyser.fftSize = 1024; // gives 512 frequency values
analyser.smoothingTimeConstant = 0.5; // lower reacts faster (default 0.8)
audioCtx.createMediaElementSource(bgm).connect(analyser);
analyser.connect(audioCtx.destination); // so the music can still be heard
const spectrum = new Uint8Array(analyser.frequencyBinCount);

function startMusic() {
  // if the browser blocks autoplay, the next key press or click starts it
  audioCtx.resume();
  bgm.play().catch(() => {});
}
startMusic(); // try to start when the page loads
window.addEventListener('keydown', startMusic);
window.addEventListener('pointerdown', startMusic);

let bass = 0;
let mids = 0;
let highs = 0;

// the recent quietest and loudest value of each range
const bassRange = { low: 255, high: 0 };
const midsRange = { low: 255, high: 0 };
const highsRange = { low: 255, high: 0 };

let debugOn = false;
let level;
let player;
let squareSize = 50;
const FADE_TIME = 500;
const RESPAWN_DELAY = 800;
const NEXT_LEVEL_DELAY = 1000; // ms pause after finishing a level

let levelComplete = false; // the flag: true once the goal is reached
let completeTime = 0;
let gameWon = false;
const startPositions = [[160, 260], [160, 260], [160, 260], [160, 260]]; // one [x, y] per level


class Player {
  constructor(x, y, length) {
    this.x = x;
    this.y = y;
    this.length = length;
    this.startX = x;
    this.startY = y;
    this.alive = true;
    this.deathTime = 0;
  }

  move(xDir, yDir) {
    this.x = this.x + xDir;
    this.y = this.y + yDir;

  }

  set(x, y) {
    this.x = x;
    this.y = y;
  }

  display() {
    // fades out after a hit or after reaching the goal
    let opacity = 255;
    if (!this.alive) {
      opacity = map(millis() - this.deathTime, 0, FADE_TIME, 255, 0, true);
    } else if (levelComplete) {
      opacity = map(millis() - completeTime, 0, FADE_TIME, 255, 0, true);
    }
    push(); // keep the transparency from affecting other drawings
    // the music moves the color around the color wheel (bass moves it most)
    const hue = bass * 100 + mids * 100 + highs * 70;
    colorMode(HSB, 360, 100, 100, 255);
    fill(hue, 100, 100, opacity);
    colorMode(RGB, 255); // switch back for everything else
    stroke(0, opacity);
    rect(this.x, this.y, this.length, this.length);
    pop();
  }

  hits(ball) {
    // ball.x and ball.y are the center of the ball, ball.r is its radius
    const ballX = ball.x;
    const ballY = ball.y;
    const radius = ball.r;

    // find the point on the square that is closest to the ball's center
    const closestX = constrain(ballX, this.x, this.x + this.length);
    const closestY = constrain(ballY, this.y, this.y + this.length);

    // it's a hit if that point is inside the ball
    return dist(ballX, ballY, closestX, closestY) < radius;
  }

  die() {
    this.alive = false;
    this.deathTime = millis();
  }

  respawn() {
    this.set(this.startX, this.startY);
    this.alive = true;
  }
  onGoal(board) {
    // checks the tile under the center of the square
    const col = Math.floor((this.x + this.length / 2) / squareSize);
    const row = Math.floor((this.y + this.length / 2) / squareSize);
    return board[row][col] === 3;
  }

  position() {
    return [this.x, this.y];
  }
}


function setup() {
  createCanvas(1000, 550);
  goToLevel(1);
  fill(0, 0, 200);
  strokeWeight(1);
}

function draw() {
  background(150, 145, 255);
  if (gameWon) {
    showWinScreen();
    return;
  }
  let safe = color(130, 240, 140);
  let normal1 = color(255, 255, 255);
  let normal2 = color(225, 220, 245);

  updateAudioLevels();

  noStroke();
  for (let row = 0; row < boards[level - 1].length; row++) {
    for (let col = 0; col < boards[level - 1][row].length; col++) {
      if (boards[level - 1][row][col] == 2 || boards[level - 1][row][col] == 3) {
        fill(safe);
        square(col * squareSize, row * squareSize, squareSize);
      } else if (boards[level - 1][row][col] == 1) {
          if (row % 2 != col % 2) {
            fill(normal1);
          } else {
            fill(normal2);
          }
          square(col * squareSize, row * squareSize, squareSize);
      }
      
    }
  }
  stroke(0);
  strokeWeight(5);
  for (let row = 0; row < boards[level - 1].length - 1; row++) {
    for (let col = 0; col < boards[level - 1][row].length; col++) {
      if ((boards[level - 1][row][col] == 0) !== (boards[level - 1][row + 1][col] == 0)) {
        line(col * squareSize, row * squareSize + squareSize, col * squareSize + squareSize, row * squareSize + squareSize);
      }
    }
  }

  for (let row = 0; row < boards[level - 1].length; row++) {
    for (let col = 0; col < boards[level - 1][row].length - 1; col++) {
      if ((boards[level - 1][row][col] == 0) !== (boards[level - 1][row][col + 1] == 0)) {
        line(col * squareSize + squareSize, row * squareSize, col * squareSize + squareSize, row * squareSize + squareSize);
      }
    }
  }
  strokeWeight(1);
  if (debugOn) {
    debug();
  }
  strokeWeight(5);
  if (player.alive) {
    movePlayer();
  }

  moveBalls(level);
  for (let i = 0; i < balls[level - 1].length; i++) {
    balls[level - 1][i].display();
  }

  if (levelComplete) {
    if (millis() - completeTime >= NEXT_LEVEL_DELAY) {
      nextLevel();
    }
  } else if (player.alive) {
    if (balls[level - 1].some(ball => player.hits(ball))) {
      player.die();
    } else if (player.onGoal(boards[level - 1])) {
      levelComplete = true;
      completeTime = millis();
    }
  } else if (millis() - player.deathTime >= RESPAWN_DELAY) {
    player.respawn();
  }

  player.display();
}

function updateAudioLevels() {
  if (bgm.paused || audioCtx.state !== 'running') {
    bass = 0; // all zero keeps the square red while the music isn't playing
    mids = 0;
    highs = 0;
    return;
  }
  analyser.getByteFrequencyData(spectrum); // fills spectrum with values 0-255
  // each value ends up between 0 and 1
  bass = lerp(bass, stretch(getEnergy(spectrum, 20, 200), bassRange), 0.4);
  mids = lerp(mids, stretch(getEnergy(spectrum, 200, 2000), midsRange), 0.4);
  highs = lerp(highs, stretch(getEnergy(spectrum, 2000, 20000), highsRange), 0.4);
}

// scales a value so the recent quietest is 0 and the recent loudest is 1,
// which turns small changes in the music into big ones
function stretch(value, range) {
  // the +/- 0.5 slowly forgets old quiet and loud moments
  range.low = min(value, range.low + 0.5);
  range.high = max(value, range.high - 0.5);
  const spread = max(range.high - range.low, 100); // ignores tiny changes
  return constrain((value - range.low) / spread, 0, 1);
}

// average energy between two frequencies, from 0 to 255
function getEnergy(spectrum, lowHZ, highHz) {
  let nyquist = audioCtx.sampleRate / 2;
  let start = floor(map(lowHZ, 0, nyquist, 0, spectrum.length));
  let end = floor(map(highHz, 0, nyquist, 0, spectrum.length));
  let total = 0;
  for (let i = start; i <= end; i++) {
    total += spectrum[i];
  }
  return total / (end - start + 1);
}

function goToLevel(number) {
  level = number;
  levelComplete = false;
  gameWon = false;
  const [x, y] = startPositions[level - 1];
  player = new Player(x, y, 30); // also sets the new respawn point
}


function nextLevel() {
  if (level < boards.length) {
    goToLevel(level + 1);
  } else {
    levelComplete = false;
    gameWon = true;
  }
}


function showWinScreen() {
  push(); // keep the text settings from affecting the levels
  noStroke();
  fill(0);
  textAlign(CENTER, CENTER);
  textSize(48);
  text("You win!", width / 2, height / 2);
  pop();
}


function movePlayer() {
  let playerSize = player.length;
  let playerPos = player.position();

  if (keyIsDown(LEFT_ARROW)) {
    playerPos = player.position();
    if ((0 <= Math.floor((playerPos[0] - 2) / squareSize)) && (boards[level - 1][Math.floor(playerPos[1] / squareSize)][Math.floor((playerPos[0] - 2) / squareSize)] != 0) && (boards[level - 1][Math.floor((playerPos[1] + playerSize - 1) / squareSize)][Math.floor((playerPos[0] - 2) / squareSize)] != 0)) {
      player.move(-2.5, 0);
    }
    else {
      player.set((Math.floor((playerPos[0] - 2) / squareSize) + 1) * squareSize, playerPos[1]);
    }
  }
  if (keyIsDown(RIGHT_ARROW)) {
    playerPos = player.position();
    if ((Math.floor((playerPos[0] + playerSize + 1) / squareSize) < boards[level - 1][0].length) && (boards[level - 1][Math.floor(playerPos[1] / squareSize)][Math.floor((playerPos[0] + playerSize + 1) / squareSize)] != 0) && (boards[level - 1][Math.floor((playerPos[1] + playerSize - 1) / squareSize)][Math.floor((playerPos[0] + playerSize + 1) / squareSize)] != 0)) {
        player.move(2.5, 0);
    }
    else {
      player.set((Math.floor((playerPos[0] + playerSize + 1) / squareSize)) * squareSize - playerSize, playerPos[1]);
    }
  }
  if (keyIsDown(UP_ARROW)) {
    playerPos = player.position();
    if ((0 <= Math.floor((playerPos[1] - 2) / squareSize)) && (boards[level - 1][Math.floor((playerPos[1] - 2) / squareSize)][Math.floor(playerPos[0] / squareSize)] != 0) && (boards[level - 1][Math.floor((playerPos[1] - 2) / squareSize)][Math.floor((playerPos[0] + playerSize - 1) / squareSize)] != 0)) {
        player.move(0, -2.5);
    }
    else {
      player.set(playerPos[0], (Math.floor((playerPos[1] - 2) / squareSize) + 1) * squareSize);
    }
  }
  if (keyIsDown(DOWN_ARROW)) {
    playerPos = player.position();
    if ((Math.floor((playerPos[1] + playerSize + 1) / squareSize) < boards[level - 1].length) && (boards[level - 1][Math.floor((playerPos[1] + playerSize + 1) / squareSize)][Math.floor(playerPos[0] / squareSize)] != 0) && (boards[level - 1][Math.floor((playerPos[1] + playerSize + 1) / squareSize)][Math.floor((playerPos[0] + playerSize - 1) / squareSize)] != 0)) {
        player.move(0, 2.5);
    }
    else {
      player.set(playerPos[0], (Math.floor((playerPos[1] + playerSize + 1) / squareSize)) * squareSize - playerSize);
    }
  }
}


let level1Board = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 3, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
]

let level2Board = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3, 3, 3, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
]

let level3Board = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 0, 0, 0, 3, 3, 0, 0, 0, 0, 1, 1, 0, 0],
  [0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 3, 3, 1, 1, 1, 1, 1, 1, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 0, 0, 0, 3, 3, 0, 0, 0, 0, 1, 1, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
]

let level4Board = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 3, 3, 3, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 3, 3, 3, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
]

let boards = [level1Board, level2Board, level3Board, level4Board];



function debug() {
  stroke(0);
  for (let w = 0; w <= 1000; w+=squareSize) {
    line(w, 0, w, 550);
  }
  for (let h = 0; h <= 550; h+=squareSize) {
    line(0, h, 1000, h);
  }
  fill(0);
  textSize(8);
  for (let row = 0; row < boards[level - 1].length; row++) {
    for (let col = 0; col < boards[level - 1][row].length; col++) {
      text((col) + ", " + (row), col * squareSize + 5, row * squareSize + 10);
    }
  }
}

function keyPressed() {
  if (keyCode === 114) { // F3
    debugOn = !debugOn;
  }

  // number keys jump to that level, if it exists
  const chosen = Number(key);
  if (Number.isInteger(chosen) && chosen >= 1 && chosen <= boards.length) {
    goToLevel(chosen);
  }
}

window.setup = setup;
window.draw = draw;
window.keyPressed = keyPressed;




