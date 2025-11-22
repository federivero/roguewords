import cn from "classnames";
import { useGame } from "../../hooks/useGame";
import { range } from "../../logic/utils";
import styles from "./Hud.module.scss";

export function Hud() {
  const { state } = useGame();

  return (
    <div className={styles.hud}>
      <div className={styles.topRow}>
        <div className={styles.lifeContainer}>
          <div className={styles.heartsContainer}>
            {range(1, state.maxHealth).map((i) => (
              <div key={i} className={cn(styles.heart, i <= state.health && styles.full)} />
            ))}
          </div>
        </div>
        {state.health === 0 && <div className={cn(styles.gameOverMessage, "typo-body-16")}>Game Over</div>}
      </div>
    </div>
  );
}
