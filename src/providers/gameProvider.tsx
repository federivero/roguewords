import React, { useReducer, type Dispatch } from "react";
import { GameContext } from "../hooks/useGame";
import type { Choice, GameAction } from "./types";

interface GameState {
  maxHealth: number;
  health: number;
  choices: Choice[];
  choiceNumber: number;
  selectedOption: number;
  callback: (_: number) => void;
}

const initialState = {
  maxHealth: 5,
  health: 5,
  choices: [],
  choiceNumber: 0,
  selectedOption: 0,
  callback: () => {},
};

const gameReducer = (state: GameState, action: GameAction) => {
  switch (action.type) {
    case "HEALTH_CHANGE":
      return {
        ...state,
        health: action.newHealth,
        maxHealth: action.newMaxHealth,
      };
    case "LEVEL_UP_TRIGGER":
      return {
        ...state,
        choiceNumber: action.choiceNumber,
        choices: action.choices,
        callback: action.callback,
      };
    case "LEVEL_UP_FINISH":
      return {
        ...state,
        selectedOption: action.selectedOption,
      };
    default:
      return state;
  }
};

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // useReducer returns the current state and a dispatch function
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // The value provided to consumers
  const contextValue = {
    state,
    dispatch,
  };

  return <GameContext.Provider value={contextValue}>{children}</GameContext.Provider>;
};

export interface GameContextValue {
  state: GameState;
  dispatch: Dispatch<GameAction>;
}
