export type Choice = {
  title: string;
  description: string;
  children: Choice[];
  permanent?: boolean;
  charges?: number;
  id: number;
};

export type GameAction =
  | { type: "HEALTH_CHANGE"; newHealth: number; newMaxHealth: number }
  | { type: "LEVEL_UP_TRIGGER"; choices: Choice[]; choiceNumber: number; callback: (_: number) => void }
  | { type: "LEVEL_UP_FINISH"; selectedOption: number };
