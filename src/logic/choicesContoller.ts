import type { Choice } from "../providers/types";
import type { GameController } from "./gameController";
import { shuffle } from "./utils";

export class ChoicesController {
  gameController: GameController;
  choiceTree: Choice[];
  availableChoices: Choice[];

  static CHOICES = {
    ICE_POWER_BLIZZARD_1: 1,
    ICE_POWER_BLIZZARD_2: 4,
    ICE_POWER_BLIZZARD_3: 5,
    FIRE_POWER_RING_1: 2,
    ADD_HEARTS: 3,
  };

  constructor(gameController: GameController) {
    this.gameController = gameController;
    this.choiceTree = [
      {
        id: ChoicesController.CHOICES.ICE_POWER_BLIZZARD_1,
        title: "<span class='blue'>Ice</span> power - Blizzard",
        description: "Slows down <b>all</b> enemies by 3%",
        children: [
          {
            id: ChoicesController.CHOICES.ICE_POWER_BLIZZARD_2,
            title: "<span class='blue'>Ice</span> power - Blizzard",
            description: "Slows down <b>all</b> enemies by an additional 3% (6% total)",
            children: [
              {
                id: ChoicesController.CHOICES.ICE_POWER_BLIZZARD_3,
                title: "<span class='blue'>Ice</span> power - Blizzard",
                description: "Slows down <b>all</b> enemies by an additional 3% (9% total)",
                children: [],
              },
            ],
          },
        ],
      },
      {
        id: ChoicesController.CHOICES.FIRE_POWER_RING_1,
        title: "<span class='red'>Fire</span> power",
        description: "Generates a ring of <span class='red'>fire</span> that burns the last letter of each enemy that passes through it.",
        children: [],
      },
      {
        id: ChoicesController.CHOICES.ADD_HEARTS,
        title: "Regeneration",
        description: "Heals <b>all</b> life and adds 2 hearts",
        children: [],
        permanent: true,
      },
    ];

    this.availableChoices = [];
    for (let i = 0; i < this.choiceTree.length; i++) {
      this.availableChoices.push(this.choiceTree[i]);
    }
  }

  getNextChoices() {
    shuffle(this.availableChoices);

    const choices = [];
    for (let i = 0; i < Math.min(3, this.availableChoices.length); i++) {
      choices.push(this.availableChoices[i]);
    }

    return choices;
  }

  choiceMade(choice: Choice) {
    const availableChoicesIndex = this.availableChoices.indexOf(choice);
    if (!choice.permanent) {
      if (availableChoicesIndex > -1) {
        for (let i = 0; i < choice.children.length; i++) {
          this.availableChoices.push(choice.children[i]);
          choice.children = [];
        }
      }

      if (choice.charges === undefined) {
        choice.charges = 0;
      } else {
        choice.charges--;
      }

      if (availableChoicesIndex > -1 && choice.charges === 0) {
        this.availableChoices.splice(availableChoicesIndex, 1);
      }
    }
  }
}
