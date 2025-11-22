export class Player {
  radius: number;
  maxHP: number;
  hp: number;
  dead: boolean;
  level: number;

  constructor() {
    this.radius = 50;
    this.maxHP = 5;
    this.hp = this.maxHP;
    this.dead = false;
    this.level = 0;
  }

  levelUp() {
    this.level++;
  }

  heal(hearts: number) {
    this.hp += hearts;
    this.hp = Math.min(this.hp, this.maxHP);
  }

  healFull() {
    this.hp = this.maxHP;
  }

  addMaxHP(hearts: number) {
    this.maxHP += hearts;
  }

  getLevel() {
    return this.level;
  }

  isDead() {
    return this.dead;
  }

  takeHit() {
    this.hp--;
    if (this.hp <= 0) {
      this.dead = true;
    }
  }

  getHP() {
    return this.hp;
  }

  getMaxHP() {
    return this.maxHP;
  }

  getHitDistance() {
    return this.radius;
  }

  update() {}

  draw(_: HTMLCanvasElement, context: CanvasRenderingContext2D) {
    context.save();

    context.strokeStyle = "black";
    context.lineWidth = 0.5;

    context.beginPath();
    context.arc(0, 0, this.radius, 0, 2 * Math.PI);

    context.stroke();
    context.restore();
  }
}
