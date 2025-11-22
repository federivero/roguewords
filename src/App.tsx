import styles from "./App.module.scss";
import { ChoicesDialog } from "./components/ChoicesDialog/ChoicesDialog";
import { Hud } from "./components/Hud/Hud";
import MainCanvas from "./components/MainCanvas/MainCanvas";
import { GameProvider } from "./providers/gameProvider";

function App() {
  return (
    <GameProvider>
      <div className={styles.mainWrapper}>
        <ChoicesDialog />
        <Hud />
        <MainCanvas />
      </div>
    </GameProvider>
  );
}

export default App;
