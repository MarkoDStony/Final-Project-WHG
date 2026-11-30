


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
  new Balls(325, 175, 10),
  new Balls(425, 375, 10),
  new Balls(525, 175, 10),
  new Balls(625, 375, 10)
]

export let balls = [level1Balls, level2Balls];

export const level1Directions = [1, -1, 1, -1, 1];

export const level2Directions = [1, -1, 1, -1];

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
        for (let i = 0; i < level2Balls.length; i++) {
            if (level2Balls[i].y > 380 || level2Balls[i].y < 170) {
                level2Directions[i] *= -1;
            }
            level2Balls[i].move(0, 5 * level2Directions[i]); // up and down
        }
    }
}