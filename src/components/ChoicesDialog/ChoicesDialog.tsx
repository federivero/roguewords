/* eslint-disable react-hooks/exhaustive-deps */
import cn from "classnames";
import { useEffect, useState } from "react";
import { useGame } from "../../hooks/useGame";
import styles from "./ChoicesDialog.module.scss";
import type { Choice } from "../../providers/types";

export function ChoicesDialog() {
  const { state } = useGame();

  const [choices, setChoices] = useState([] as Choice[]);
  const [active, setActive] = useState(false);
  const [choiceNumber, setChoiceNumber] = useState(state.choiceNumber);

  const selectChoice = function (index: number) {
    setActive(false);
    state.callback(index);
  };

  useEffect(() => {
    console.log(state.choiceNumber, choiceNumber);
    if (state.choiceNumber > choiceNumber) {
      setChoices(state.choices);
      setActive(true);
      setChoiceNumber(state.choiceNumber);
    }
  }, [state.choiceNumber, choiceNumber]);

  return (
    <div className={cn(styles.choicesDialog, active && styles.active)}>
      {choices.map((choice, index) => (
        <button type="button" onClick={() => selectChoice(index)} key={index} className={styles.choiceCard}>
          <p className={styles.choiceTitle} dangerouslySetInnerHTML={{ __html: choice.title }} />
          <p className={cn(styles.choiceDescription, "typo-body-16")} dangerouslySetInnerHTML={{ __html: choice.description }} />
        </button>
      ))}
    </div>
  );
}
