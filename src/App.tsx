import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { JavaSourceModal } from './components/JavaSourceModal';
import { MainMenu } from './components/MainMenu';
import { MenuModals } from './components/MenuModals';
import { OverlayModals } from './components/OverlayModals';
import { GameEngine } from './game/engine';
import { createLevels } from './game/levels';
import { soundManager } from './game/sound';
import {
  loadSaveData,
  loadSettings,
  persistSaveData,
  persistSettings,
  resetSaveData,
} from './game/storage';
import { CatSkinId, GameScreen, GameSettings, MenuModal, SaveData } from './game/types';

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('MAIN_MENU');
  const [modal, setModal] = useState<MenuModal>('NONE');
  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());

  const [summary, setSummary] = useState({
    levelId: 1,
    levelName: 'Green Forest',
    score: 0,
    coins: 0,
    hasNextLevel: true,
    levelsCompleted: 0,
  });

  const allLevels = useMemo(() => createLevels(), []);
  const saveRef = useRef(saveData);
  saveRef.current = saveData;

  // Keep soundManager synced with user settings
  useEffect(() => {
    soundManager.configure(settings.musicEnabled, settings.sfxEnabled, settings.volume);
    persistSettings(settings);
  }, [settings]);

  // Sync UI Day/Night/Auto theme with <html> .dark class
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const useDark =
        settings.timeOfDay === 'night' ||
        (settings.timeOfDay === 'auto' && media.matches);
      root.classList.toggle('dark', useDark);
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.timeOfDay]);

  const updateSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSaveData((prev) => {
      const next = updater(prev);
      persistSaveData(next);
      return next;
    });
  }, []);

  const engine = useMemo(() => {
    return new GameEngine({
      onCoinBanked: (amount) => {
        updateSave((prev) => ({
          ...prev,
          bankedCoins: prev.bankedCoins + amount,
          totalCoinsCollectedEver: prev.totalCoinsCollectedEver + amount,
        }));
      },
      onLevelComplete: ({ levelId, levelName, score, levelCoins, hasNextLevel }) => {
        updateSave((prev) => {
          const completed = prev.completedLevels.includes(levelId)
            ? prev.completedLevels
            : [...prev.completedLevels, levelId];
          const nextUnlocked = Math.min(5, Math.max(prev.highestUnlockedLevel, levelId + 1));
          const bestForLevel = Math.max(prev.levelBestScores[levelId] ?? 0, score);
          return {
            ...prev,
            highScore: Math.max(prev.highScore, score),
            highestUnlockedLevel: nextUnlocked,
            completedLevels: completed,
            levelBestScores: {
              ...prev.levelBestScores,
              [levelId]: bestForLevel,
            },
          };
        });
        setSummary({
          levelId,
          levelName,
          score,
          coins: levelCoins,
          hasNextLevel,
          levelsCompleted: levelId,
        });
        setScreen('LEVEL_COMPLETE');
      },
      onGameOver: ({ score, totalCoins, levelId }) => {
        updateSave((prev) => ({
          ...prev,
          highScore: Math.max(prev.highScore, score),
        }));
        setSummary((prev) => ({
          ...prev,
          levelId,
          score,
          coins: totalCoins,
        }));
        setScreen('GAME_OVER');
      },
      onVictory: ({ score, totalCoins, levelsCompleted }) => {
        updateSave((prev) => {
          const completed = prev.completedLevels.includes(5)
            ? prev.completedLevels
            : [...prev.completedLevels, 5];
          return {
            ...prev,
            highScore: Math.max(prev.highScore, score),
            highestUnlockedLevel: 5,
            completedLevels: completed,
            levelBestScores: {
              ...prev.levelBestScores,
              5: Math.max(prev.levelBestScores[5] ?? 0, score),
            },
          };
        });
        setSummary({
          levelId: 5,
          levelName: 'Dragon Castle',
          score,
          coins: totalCoins,
          hasNextLevel: false,
          levelsCompleted,
        });
        setScreen('VICTORY');
      },
    });
  }, [updateSave]);

  const startFromLevel = useCallback(
    (levelIndex: number, resetScoreAndLives = true) => {
      soundManager.unlock();
      engine.loadLevel(levelIndex, resetScoreAndLives);
      setScreen('PLAYING');
    },
    [engine]
  );

  const handleStartGame = useCallback(() => {
    startFromLevel(0, true);
  }, [startFromLevel]);

  const handlePauseToggle = useCallback(() => {
    setScreen((prev) => {
      if (prev === 'PLAYING') {
        soundManager.stopMusic();
        setSummary((s) => ({
          ...s,
          levelId: engine.level.id,
          levelName: engine.level.name,
        }));
        return 'PAUSED';
      }
      if (prev === 'PAUSED') {
        soundManager.startMusic(engine.level.biome);
        return 'PLAYING';
      }
      return prev;
    });
  }, [engine]);

  const handleMainMenu = useCallback(() => {
    soundManager.stopMusic();
    setScreen('MAIN_MENU');
  }, []);

  const handleToggleMute = useCallback(() => {
    setSettings((prev) => {
      const bothMuted = !prev.musicEnabled && !prev.sfxEnabled;
      return {
        ...prev,
        musicEnabled: bothMuted,
        sfxEnabled: bothMuted,
      };
    });
  }, []);

  const handleCycleTimeOfDay = useCallback(() => {
    setSettings((prev) => {
      const order: GameSettings['timeOfDay'][] = ['auto', 'day', 'night'];
      const next = order[(order.indexOf(prev.timeOfDay) + 1) % order.length];
      return { ...prev, timeOfDay: next };
    });
  }, []);

  const handleSelectSkin = useCallback(
    (id: CatSkinId) => {
      updateSave((prev) => ({ ...prev, selectedSkin: id }));
    },
    [updateSave]
  );

  const handleUnlockSkin = useCallback(
    (id: CatSkinId, cost: number) => {
      updateSave((prev) => {
        if (prev.bankedCoins < cost || prev.unlockedSkins.includes(id)) return prev;
        return {
          ...prev,
          bankedCoins: prev.bankedCoins - cost,
          unlockedSkins: [...prev.unlockedSkins, id],
          selectedSkin: id,
        };
      });
      soundManager.playPowerUp();
    },
    [updateSave]
  );

  const handleResetSave = useCallback(() => {
    setSaveData(resetSaveData());
  }, []);

  // Stop music if unmounted
  useEffect(() => {
    return () => {
      soundManager.stopMusic();
    };
  }, []);

  return (
    <>
      {screen === 'MAIN_MENU' ? (
        <MainMenu
          saveData={saveData}
          onStartGame={handleStartGame}
          onOpenModal={setModal}
        />
      ) : (
        <GameCanvas
          engine={engine}
          screen={screen}
          skinId={saveData.selectedSkin}
          settings={settings}
          onPauseToggle={handlePauseToggle}
          onToggleMute={handleToggleMute}
          onCycleTimeOfDay={handleCycleTimeOfDay}
        />
      )}

      <MenuModals
        modal={modal}
        onClose={() => setModal('NONE')}
        settings={settings}
        onUpdateSettings={setSettings}
        saveData={saveData}
        onSelectSkin={handleSelectSkin}
        onUnlockSkin={handleUnlockSkin}
        onResetSave={handleResetSave}
        levels={allLevels}
        onStartLevel={(idx) => startFromLevel(idx, true)}
      />

      <JavaSourceModal
        open={modal === 'JAVA_SOURCE'}
        onClose={() => setModal('NONE')}
      />

      <OverlayModals
        screen={screen}
        summary={summary}
        highScore={saveData.highScore}
        onResume={handlePauseToggle}
        onRestartLevel={() => startFromLevel(engine.levelIndex, engine.player.lives <= 0)}
        onNextLevel={() => startFromLevel(engine.levelIndex + 1, false)}
        onPlayAgain={() => startFromLevel(0, true)}
        onMainMenu={handleMainMenu}
      />
    </>
  );
}
