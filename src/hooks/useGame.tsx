import { createContext, useContext } from "react";
import type { GameContextValue } from "../providers/gameProvider";

export const GameContext = createContext<GameContextValue | undefined>(undefined);

export const useGame = (): GameContextValue => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
};
