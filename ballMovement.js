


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

export let balls = [level1Balls];

export const level1Directions = [1, -1, 1, -1, 1];

export function moveBalls(level) {
    if (level === 1) {
        for (let i = 0; i < level1Balls.length; i++) {
            if (level1Balls[i].x > 680 || level1Balls[i].x < 320) {
                level1Directions[i] *= -1;
            }
            level1Balls[i].move(6 * level1Directions[i], 0);

        }
    }
}