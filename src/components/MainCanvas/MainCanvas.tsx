import { useLayoutEffect, useMemo, useRef } from "react";
import styles from "./MainCanvas.module.scss";
import { GameController } from "../../logic/gameController.ts";
import { useGame } from "../../hooks/useGame.tsx";

export function MainCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { dispatch } = useGame();

  useLayoutEffect(() => {
    let time = 0;

    if (!GameController.instanceCreated()) {
      const gameController = GameController.getInstance(canvasRef.current!, dispatch);

      function mainLoop(timestamp: number) {
        const delta = Math.min(timestamp - time, 100);
        gameController.loop(delta / 1000);

        time = timestamp;
        requestAnimationFrame(mainLoop);
      }

      requestAnimationFrame(mainLoop);
    }
  }, []);

  const canvas = useMemo(() => <canvas id="canvas" ref={canvasRef}></canvas>, []);

  return <div className={styles.canvasWrapper}>{canvas}</div>;
}

export default MainCanvas;
