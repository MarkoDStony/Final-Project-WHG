


export class Balls {
  constructor(x, y, r) {
    this.x = x;
    this.y = y;
    this.r = r;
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
    fill(0, 0, 255);
    circle(this.x, this.y, this.r * 2);
  }

}
const level1Balls = [
  new Balls(325, 175, 10),
  new Balls(675, 225, 10),
  new Balls(325, 275, 10),
  new Balls(675, 325, 10),
  new Balls(325, 375, 10)
]

const level2Balls = [
  new Balls(275, 175, 10),
  new Balls(325, 175, 10),
  new Balls(375, 375, 10),
  new Balls(425, 375, 10),
  new Balls(475, 175, 10),
  new Balls(525, 175, 10),
  new Balls(575, 375, 10),
  new Balls(625, 375, 10),
  new Balls(675, 175, 10),
  new Balls(725, 175, 10),

  new Balls(325, 375, 10),
  new Balls(325, 175, 10),
]


const level3Balls = [
  new Balls(325, 125, 10),
  new Balls(325, 425, 10),

  new Balls(825, 75, 10),
  new Balls(825, 475, 10),

  new Balls(825, 75, 10),
  new Balls(875, 125, 10),

]
const level4Balls = [
  new Balls(430, 275, 10),
  new Balls(270, 275, 10),
  new Balls(730, 275, 10),
  new Balls(570, 275, 10)
]



export let balls = [level1Balls, level2Balls, level3Balls,level4Balls];

export const level1Directions = [1, -1, 1, -1, 1];

export const level2Directions = [1, 1, -1, -1, 1, 1, -1, -1, 1, 1, 1, 1];

export const level3Directions = [1, 1, -1, -1, 1, 1, 1, 1];

export function moveBalls(level) {
    if (level === 1) {
        for (let i = 0; i < level1Balls.length; i++) {
            if (level1Balls[i].x > 680 || level1Balls[i].x < 320) {
                level1Directions[i] *= -1;
            }
            level1Balls[i].move(6 * level1Directions[i], 0);

        }
    }
    if (level === 2) {
        for (let i = 0; i < level2Balls.length - 2; i++) {
            if (level2Balls[i].y > 380 || level2Balls[i].y < 170) {
                level2Directions[i] *= -1;
            }
            level2Balls[i].move(0, 5 * level2Directions[i]); // up and down
        }
        for (let i = level2Balls.length - 2; i < level2Balls.length; i++) {
            if (level2Balls[i].x > 730 || level2Balls[i].x < 270) {
                level2Directions[i] *= -1;
            }
            level2Balls[i].move(6 * level2Directions[i], 0); // left and right
        }
    }
    if (level === 3) {
        for (let i = 0; i < 2; i++) {
            if (level3Balls[i].x > 880 || level3Balls[i].x < 320) {
                level3Directions[i] *= -1;
            }
            level3Balls[i].move(6 * level3Directions[i], 0);
        }
        for (let i = 2; i < 4; i++) {
            if (level3Balls[i].x > 830 || level3Balls[i].x < 370) {
                level3Directions[i] *= -1;
            }
            level3Balls[i].move(6 * level3Directions[i], 0);
        }
        for (let i = 4; i < 5; i++) {
            if (level3Balls[i].y > 480 || level3Balls[i].y < 70) {
                level3Directions[i] *= -1;
            }
            level3Balls[i].move(0, 6 * level3Directions[i]);
        }
        for (let i = 5; i < 6; i++) {
            if (level3Balls[i].y > 430 || level3Balls[i].y < 120) {
                level3Directions[i] *= -1;
            }
            level3Balls[i].move(0, 6 * level3Directions[i]);
        }
    }
    if (level === 4) {
        let angle = millis() / 1000 * 1.5;

        for (let i = 0; i < 2; i++) {
            let a = angle + i * PI;
            level4Balls[i].set(350 + 80 * cos(a), 275 + 80 * sin(a));
        }

        for (let i = 2; i < level4Balls.length; i++) {
            let a = -angle + (i - 2) * PI;
            level4Balls[i].set(650 + 80 * cos(a), 275 + 80 * sin(a));
        }
    }
}