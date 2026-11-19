import { balls, moveBalls } from './ballMovement.js';

let debugOn = false;
let level;
let player;
let squareSize = 50;



class Player {
  constructor(x, y, length) {
    this.x = x;
    this.y = y;
    this.length = length;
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
    fill(255, 0, 0);
    rect(this.x, this.y, this.length, this.length);
  }

  position() {
    return [this.x, this.y];
  }
}


function setup() {
  createCanvas(1000, 550);
  level = 1;

  player = new Player(160, 260, 30);
  fill(0, 0, 200);
  strokeWeight(1);
}

function draw() {
  background(150, 145, 255);
  let safe = color(130, 240, 140);
  let normal1 = color(255, 255, 255);
  let normal2 = color(225, 220, 245);



  noStroke();
  for (let row = 0; row < boards[level - 1].length; row++) {
    for (let col = 0; col < boards[level - 1][row].length; col++) {
      if (boards[level - 1][row][col] == 2) {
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


  moveBalls(level);
  for (let i = 0; i < balls[level - 1].length; i++) {
    balls[level - 1][i].display();
  }
  player.display();
}


let level1Board = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 2, 2, 0, 0],
  [0, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 2, 2, 2, 0, 0],
  [0, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 2, 2, 2, 0, 0],
  [0, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 2, 2, 2, 0, 0],
  [0, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 2, 2, 2, 0, 0],
  [0, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 2, 2, 2, 0, 0],
  [0, 0, 2, 2, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
]

let boards = [level1Board];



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
      text((row) + ", " + (col), col * squareSize + 5, row * squareSize + 10);
    }
  }
}

function keyPressed() {
  if (keyCode === 114) { // F3
    debugOn = !debugOn;
  }
}

window.setup = setup;
window.draw = draw;
window.keyPressed = keyPressed;




