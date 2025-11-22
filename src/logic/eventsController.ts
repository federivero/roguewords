import { EnemyWord } from "./enemyWord";
import type { GameController } from "./gameController";

class RecurringEvent {
  period: number;
  callback: () => void;
  timer: number;

  constructor(period: number, callback: () => void) {
    this.period = period;
    this.callback = callback;
    this.timer = period;
  }

  update(delta: number) {
    this.timer -= delta;
    if (this.timer < 0) {
      this.timer = this.period;
      this.callback();
    }
  }
}

class TimelineEvent {
  callback: () => void;
  timer: number;
  fired: boolean;

  constructor(timer: number, callback: () => void) {
    this.callback = callback;
    this.timer = timer;
    this.fired = false;
  }

  update(delta: number) {
    this.timer -= delta;
    if (this.timer < 0 && !this.fired) {
      this.fired = true;
      this.callback();
    }
  }
}

// class to manage events and
export class EventsController {
  gameController: GameController;
  time: number = 0;
  eventsIndex: number = 0;

  recurringEvents: RecurringEvent[];
  timelineEvents: TimelineEvent[];

  constructor(gameController: GameController) {
    this.gameController = gameController;
    this.recurringEvents = [];
    this.timelineEvents = [];

    this.recurringEvents.push(new RecurringEvent(10, () => this.gameController.increaseEnemyGenerationPointsRate()));
    this.recurringEvents.push(new RecurringEvent(15, () => this.gameController.increaseEnemyGenerationProbability()));
    this.recurringEvents.push(new RecurringEvent(20, () => this.gameController.increaseMaxLetterCount()));
    this.recurringEvents.push(new RecurringEvent(30, () => this.gameController.increaseMaxEnemyGenerationCount()));

    this.timelineEvents.push(new TimelineEvent(60, () => this.gameController.enableModifier(EnemyWord.ModifierTypeEnum.MULTIPLE_CHAR)));
    this.timelineEvents.push(new TimelineEvent(120, () => this.gameController.enableModifier(EnemyWord.ModifierTypeEnum.LOOP)));
  }

  update(delta: number) {
    this.time += delta;
    for (let i = 0; i < this.recurringEvents.length; i++) {
      this.recurringEvents[i].update(delta);
    }
    for (let i = 0; i < this.timelineEvents.length; i++) {
      this.timelineEvents[i].update(delta);
    }
  }
}
