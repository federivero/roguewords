import type { Dispatch } from "react";
import { EnemyWord } from "./enemyWord";
import { Player } from "./player.ts";
import { isAlphabetKey, randomInt } from "./utils";
import type { Choice, GameAction } from "../providers/types.ts";
import { Dictionary } from "./dictionary.ts";
import { EventsController } from "./eventsController.ts";
import { ChoicesController } from "./choicesContoller.ts";

export class GameController {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  words: EnemyWord[];
  keyHistory: string[];
  player: Player;

  static StateEnum = {
    PLAYING: 1,
    GAME_OVER: 2,
    ON_CHOICE: 3,
  };

  state: number;
  dispatch: Dispatch<GameAction>;

  points: number = 0;
  targetPoints: number = 20;

  modifiersEnabled: boolean[] = [false, false];

  // enemy generation
  enemyGenerationPointsRate: number = 6; // points per second
  enemyGenerationPointsRateCap: number = 15;
  enemyGenerationPoints: number = 0;
  enemyGenerationBaseTime: number = 0.1; // attempt to generate an enemy based every this seconds
  enemyGenerationTimer: number = this.enemyGenerationBaseTime;
  enemyGenerationProbability: number = 0.05; // enemyGenerationBaseTime / enemyGeneartionProbability = number of enemies per second

  enemyGenerationMinSpeed: number = 20;
  enemyGenerationMaxSpeed: number = 60;

  enemyGenerationMaxCountOnScreenCap: number = 25;
  enemyGenerationMaxCountOnScreen: number = 10;

  enemyGenearationMaxLettersCap: number = 15;
  enemyGenerationMaxLetters: number = 5; // dynamic variable, increases up to the number above
  enemyGenerationMinLetters: number = 3;

  // player powers
  playerIcePowerBlizzardStep: number = 0.03;
  playerIcePowerBlizzard: number = 0;

  playerFirePowerRings: number[] = [];

  // helpers and controllers
  choicesController: ChoicesController;
  eventsController: EventsController;
  dictionary: Dictionary;

  // Singleton
  static #instance: GameController;

  public static instanceCreated() {
    return !!GameController.#instance;
  }

  public static getInstance(canvas: HTMLCanvasElement, dispatch: Dispatch<GameAction>): GameController {
    if (!GameController.#instance) {
      GameController.#instance = new GameController(canvas, dispatch);
    }

    return GameController.#instance;
  }

  constructor(canvas: HTMLCanvasElement, dispatch: Dispatch<GameAction>) {
    this.canvas = canvas;
    this.context = this.canvas.getContext("2d")!;
    this.words = [];

    this.keyHistory = [];

    this.setupListeners();
    this.player = new Player();

    this.state = GameController.StateEnum.PLAYING;
    this.dispatch = dispatch;

    this.dictionary = new Dictionary();

    this.choicesController = new ChoicesController(this);
    this.eventsController = new EventsController(this);

    // @ts-expect-error used to debug
    window.controller = this;
  }

  setupListeners() {
    document.addEventListener("keyup", (event) => {
      this.keyUp(event.key);
    });
  }

  keyUp(key: string) {
    key = key.toLowerCase();

    if (this.state === GameController.StateEnum.PLAYING) {
      if (isAlphabetKey(key)) {
        for (let i = 0; i < this.words.length; i++) {
          this.words[i].attack(key);
        }
        for (let i = this.words.length - 1; i >= 0; i--) {
          if (this.words[i].dead) {
            const word = this.words.splice(i, 1)[0];
            this.processDeadWord(word);
          }
        }
      }
    }
  }

  processDeadWord(word: EnemyWord) {
    this.points += word.getPointCost();
    if (this.points > this.targetPoints) {
      this.points -= this.targetPoints;
      this.triggerLevelUp();
    }
  }

  triggerLevelUp() {
    this.state = GameController.StateEnum.ON_CHOICE;

    this.player.levelUp();
    const choices = this.choicesController.getNextChoices();
    const choiceNumber = this.player.getLevel();

    this.dispatch({
      type: "LEVEL_UP_TRIGGER",
      choices,
      choiceNumber,
      callback: (index: number) => {
        this.applyChoice(choices[index]);
        this.state = GameController.StateEnum.PLAYING;
      },
    });
  }

  applyChoice(choice: Choice) {
    switch (choice.id) {
      case ChoicesController.CHOICES.ADD_HEARTS:
        this.player.addMaxHP(2);
        this.player.healFull();
        this.dispatchHealthChangeMessage();
        break;
      case ChoicesController.CHOICES.ICE_POWER_BLIZZARD_1:
      case ChoicesController.CHOICES.ICE_POWER_BLIZZARD_2:
      case ChoicesController.CHOICES.ICE_POWER_BLIZZARD_3:
        this.playerIcePowerBlizzard += this.playerIcePowerBlizzardStep;
        break;
      case ChoicesController.CHOICES.FIRE_POWER_RING_1:
        this.addFireRing();
        break;
    }
    this.choicesController.choiceMade(choice);
  }

  addFireRing() {
    switch (this.playerFirePowerRings.length) {
      case 0:
        this.playerFirePowerRings.push(Math.min(this.canvas.height, this.canvas.width) * 0.5 * 0.7);
        break;
      case 1:
        this.playerFirePowerRings.push(Math.min(this.canvas.height, this.canvas.width) * 0.5 * 0.4);
        break;
      case 2:
        this.playerFirePowerRings.push(Math.min(this.canvas.height, this.canvas.width) * 0.5 * 0.2);
        break;
    }
  }

  dispatchHealthChangeMessage() {
    this.dispatch({ type: "HEALTH_CHANGE", newHealth: this.player.getHP(), newMaxHealth: this.player.getMaxHP() });
  }

  processWordAttackedPlayer() {
    this.player.takeHit();
    this.dispatchHealthChangeMessage();

    if (this.player.isDead()) {
      this.state = GameController.StateEnum.GAME_OVER;
    }
  }

  getEnemyWordModifier() {
    const min = 0;
    let max = 0;
    for (let i = 0; i < this.modifiersEnabled.length; i++) {
      if (this.modifiersEnabled[i]) {
        max++;
      }
    }
    return randomInt(min, max);
  }

  createEnemy() {
    if (this.enemyGenerationPoints >= this.enemyGenerationMinLetters) {
      const maxLetters = Math.min(this.enemyGenerationMaxLetters, Math.floor(this.enemyGenerationPoints));
      const availableWords = this.dictionary.filterWords(maxLetters);

      const wordIndex = randomInt(0, availableWords.length - 1);
      const strWord = availableWords[wordIndex].toLowerCase();
      const angle = Math.random() * 2 * Math.PI;
      const speed = randomInt(this.enemyGenerationMinSpeed, this.enemyGenerationMaxSpeed);

      const modifier = this.getEnemyWordModifier();
      const word = new EnemyWord(strWord, angle, this.canvas, speed, modifier);
      this.words.push(word);

      this.enemyGenerationPoints -= word.getPointCost();
    }
  }

  handleEnemyCreation(delta: number) {
    this.enemyGenerationPoints += delta * this.enemyGenerationPointsRate;
    this.enemyGenerationTimer -= delta;

    // create words based on points
    if (this.enemyGenerationTimer < 0) {
      this.enemyGenerationTimer = this.enemyGenerationBaseTime;
      if (Math.random() < this.calculateEnemySpawnProbability()) {
        if (this.words.length < this.enemyGenerationMaxCountOnScreen) {
          this.createEnemy();
        }
      }
    }
  }

  getEnemyCount() {
    return this.words.length;
  }

  calculateEnemySpawnProbability() {
    if (this.getEnemyCount() < 0) {
      return this.enemyGenerationProbability * 2;
    }
    return this.enemyGenerationProbability;
  }

  update(delta: number) {
    if (this.state === GameController.StateEnum.PLAYING) {
      this.eventsController.update(delta);
      this.handleEnemyCreation(delta);

      for (let i = 0; i < this.words.length; i++) {
        this.words[i].update(delta);
      }

      for (let i = this.words.length - 1; i >= 0; i--) {
        if (this.words[i].getDistanceToCenter() < this.player.getHitDistance()) {
          this.words.splice(i, 1);
          this.processWordAttackedPlayer();
        }
      }
    }
  }

  draw() {
    this.context.save();

    if (this.playerIcePowerBlizzard > 0) {
      this.context.save();
      this.context.globalAlpha = this.playerIcePowerBlizzard * 3;
      this.context.fillStyle = "skyblue";
      this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.context.restore();
    }

    this.context.translate(this.canvas.width / 2, this.canvas.height / 2);

    // draw fire rings
    this.context.strokeStyle = "red";
    this.context.lineWidth = 2;
    for (let i = 0; i < this.playerFirePowerRings.length; i++) {
      this.context.beginPath();
      this.context.arc(0, 0, this.playerFirePowerRings[i], 0, 2 * Math.PI);
      this.context.stroke();
    }

    for (let i = 0; i < this.words.length; i++) {
      this.words[i].draw(this.canvas, this.context);
    }
    this.player.draw(this.canvas, this.context);

    this.context.restore();

    this.drawHud();
  }

  getLevelProgress() {
    return Math.min(this.points / this.targetPoints, 1);
  }

  drawHud() {
    // draw points bar
    this.context.save();

    const barHeight = 10;
    const y = this.canvas.height - 50;
    const startX = 0.05 * this.canvas.width;
    const endX = 0.95 * this.canvas.width;
    this.context.fillStyle = "black";
    this.context.fillRect(startX, y - barHeight / 2, 1, barHeight);
    this.context.fillRect(endX, y - barHeight / 2, 1, barHeight);

    const percentage = this.getLevelProgress();
    this.context.fillRect(startX, y, (endX - startX) * percentage, 1);

    this.context.restore();
  }

  loop(delta: number) {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;

    this.update(delta);

    this.draw();
  }

  increaseEnemyGenerationProbability() {
    if (this.enemyGenerationProbability < 0.5) {
      this.enemyGenerationProbability += 0.03;
    }
  }

  increaseMaxEnemyGenerationCount() {
    if (this.enemyGenerationMaxCountOnScreen < this.enemyGenerationMaxCountOnScreenCap) {
      this.enemyGenerationMaxCountOnScreen++;
    }
  }

  increaseMaxLetterCount() {
    if (this.enemyGenerationMaxLetters < this.enemyGenearationMaxLettersCap) {
      this.enemyGenerationMaxLetters++;
    }
  }

  increaseEnemyGenerationPointsRate() {
    if (this.enemyGenerationPointsRate < this.enemyGenerationPointsRateCap) {
      this.enemyGenerationPointsRate++;
    }
  }

  enableModifier(type: number) {
    this.modifiersEnabled[type] = true;
  }
}
