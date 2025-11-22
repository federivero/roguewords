import type { IEnemyModifier } from "../types/logic.ts";
import { randomInt } from "./utils.ts";

export class EnemyWord {
  word: string;
  realWord: string;
  x: number;
  y: number;
  speed: number;
  dir: number;
  fontSize: number;
  dead: boolean;
  damage: number;

  static ModifierTypeEnum = {
    MULTIPLE_CHAR: 1,
    LOOP: 2,
  };

  modifiers: IEnemyModifier[];
  hp: number;

  width: number;
  charWidth: number;

  constructor(strWord: string, angle: number, canvas: HTMLCanvasElement, speed: number, modifier: number) {
    this.word = strWord;

    this.speed = speed;
    this.fontSize = 14;
    this.damage = 0;
    this.dead = false;
    this.realWord = "";
    this.modifiers = [];
    this.width = 0;
    this.charWidth = 0;

    // todo: remove hardcode
    if (modifier === EnemyWord.ModifierTypeEnum.MULTIPLE_CHAR) {
      this.modifiers.push({ type: EnemyWord.ModifierTypeEnum.MULTIPLE_CHAR, char: randomInt(0, this.word.length - 1), count: 1 });
    } else if (modifier === EnemyWord.ModifierTypeEnum.LOOP) {
      const count = Math.min(this.word.length - 1, randomInt(2, 3));
      const start = randomInt(0, this.word.length - count - 1);
      this.modifiers.push({ type: EnemyWord.ModifierTypeEnum.LOOP, start, end: start + count });
    }

    this.calculateRealWord();
    this.hp = this.realWord.length;

    this.x = (Math.cos(angle) * 1.05 * Math.max(canvas.width, canvas.height)) / 2;
    this.y = (Math.sin(angle) * 1.05 * Math.max(canvas.width, canvas.height)) / 2;

    // bring closer to the canvas
    if (Math.abs(this.y) > canvas.height / 2) {
      const excessY = Math.abs(this.y) - canvas.height / 2;
      const excessDist = excessY / Math.sin(angle);
      const excessX = excessDist * Math.cos(angle);
      this.y += this.y < 0 ? excessY : -excessY;
      this.x += this.x < 0 ? excessX : -excessX;
    }

    this.dir = Math.atan2(this.y, this.x);
  }

  calculateRealWord() {
    let realWord = this.word;
    for (let i = 0; i < this.modifiers.length; i++) {
      const mod = this.modifiers[i];
      let start, end, middle;
      switch (mod.type) {
        case EnemyWord.ModifierTypeEnum.MULTIPLE_CHAR:
          start = realWord.slice(0, mod.char!).padEnd(mod.char! + mod.count!, realWord.charAt(mod.char!));
          end = realWord.slice(mod.char!, realWord.length);
          realWord = start.concat(end);
          break;
        case EnemyWord.ModifierTypeEnum.LOOP:
          start = realWord.slice(0, mod.start);
          middle = realWord.slice(mod.start!, mod.end! + 1);
          end = realWord.slice(mod.end! + 1, realWord.length);
          realWord = start.concat(middle).concat(middle).concat(end);
          break;
      }
    }
    this.realWord = realWord;
  }

  update(delta: number) {
    // todo: change speed
    this.x -= delta * Math.cos(this.dir) * this.speed;
    this.y -= delta * Math.sin(this.dir) * this.speed;
  }

  measureText(context: CanvasRenderingContext2D) {
    this.width = context.measureText(this.word).width;
    this.charWidth = this.width / this.word.length;
  }

  attack(key: string) {
    const nextKey = this.getNextHitKey();
    if (key === nextKey) {
      this.processHit();
    } else {
      this.damage = 0;
    }
  }

  processHit() {
    this.damage++;
    if (this.damage >= this.hp) {
      this.dead = true;
    }
  }

  getNextHitKey() {
    return this.realWord[this.damage];
  }

  getCharCount() {
    return this.word.length;
  }

  getDistanceToCenter() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  getPointCost() {
    return this.realWord.length;
  }

  calculateDamagedCharCount() {
    let damagedCharCount = this.damage;
    for (let i = 0; i < this.modifiers.length; i++) {
      const mod = this.modifiers[i];
      let excess;
      switch (mod.type) {
        case EnemyWord.ModifierTypeEnum.MULTIPLE_CHAR:
          if (this.damage >= mod.char!) {
            excess = Math.min(this.damage - mod.char!, mod.count!);
            damagedCharCount -= excess;
          }
          break;
        case EnemyWord.ModifierTypeEnum.LOOP:
          if (this.damage > mod.end!) {
            damagedCharCount -= mod.end! - mod.start! + 1;
          }
          break;
      }
    }
    return damagedCharCount;
  }

  draw(_: HTMLCanvasElement, context: CanvasRenderingContext2D) {
    const damagedCharCount = this.calculateDamagedCharCount();
    const damageWord = this.word.slice(0, damagedCharCount).padEnd(this.word.length, " ");
    const fullHpWord = this.word.slice(damagedCharCount, this.word.length).padStart(this.word.length, " ");

    context.save();
    context.font = `${this.fontSize}px monospace`;

    if (!this.width) {
      this.measureText(context);
    }

    context.fillStyle = "red";
    context.beginPath();
    context.arc(this.x, this.y, 2, 0, 2 * Math.PI);
    context.fill();

    context.fillStyle = "black";

    context.fillText(fullHpWord, this.getStartX(), this.y - this.fontSize * 0.5);

    context.globalAlpha = 0.5;
    context.fillText(damageWord, this.getStartX(), this.y - this.fontSize * 0.5);

    this.drawModifiers(context);
    context.restore();
  }

  getStartX() {
    return this.x - this.width / 2;
  }

  getCharX(charIndex: number) {
    return this.getStartX() + (charIndex + 0.5) * this.charWidth;
  }

  drawModifiers(context: CanvasRenderingContext2D) {
    for (let i = 0; i < this.modifiers.length; i++) {
      const mod = this.modifiers[i];
      let dotRadius, initX, endX, radius;
      switch (mod.type) {
        case EnemyWord.ModifierTypeEnum.MULTIPLE_CHAR:
          context.fillStyle = "black";
          context.strokeStyle = "black";
          context.globalAlpha = 1;
          dotRadius = 2;
          for (let j = 0; j < mod.count!; j++) {
            context.beginPath();
            context.arc(this.getCharX(mod.char!), this.y - this.fontSize * 1.5 - j * (dotRadius * 1.4) * 2, dotRadius, 0, 2 * Math.PI);
            context.stroke();
            if (this.damage <= mod.char! + (mod.count! - j - 1)) {
              context.fill();
            }
          }

          break;
        case EnemyWord.ModifierTypeEnum.LOOP:
          context.strokeStyle = "black";
          context.globalAlpha = this.damage > mod.end! ? 0.5 : 1;

          context.beginPath();

          initX = this.getCharX(mod.start!);
          endX = this.getCharX(mod.end!);
          radius = Math.abs((endX - initX) / 2);
          context.arc((initX + endX) / 2, this.y - this.fontSize * 1.3, radius, Math.PI, 2 * Math.PI);
          context.stroke();

          break;
      }
    }
  }
}
