import { useState } from 'react';
import { Award, Coins, Home, Play, RotateCcw, Trophy } from 'lucide-react';
import { GameScreen } from '../game/types';

interface OverlayModalsProps {
  screen: GameScreen;
  summary: {
    levelId: number;
    levelName: string;
    score: number;
    coins: number;
    hasNextLevel: boolean;
    levelsCompleted: number;
  };
  highScore: number;
  onResume: () => void;
  onRestartLevel: () => void;
  onNextLevel: () => void;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export function OverlayModals({
  screen,
  summary,
  highScore,
  onResume,
  onRestartLevel,
  onNextLevel,
  onPlayAgain,
  onMainMenu,
}: OverlayModalsProps) {
  const [treasureImgError, setTreasureImgError] = useState(false);

  if (
    screen !== 'PAUSED' &&
    screen !== 'LEVEL_COMPLETE' &&
    screen !== 'GAME_OVER' &&
    screen !== 'VICTORY'
  ) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      {screen === 'PAUSED' && (
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-2xl space-y-6 text-center">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              World {summary.levelId} · {summary.levelName}
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">Game Paused</h2>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={onResume}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              <span>Resume</span>
            </button>
            <button
              onClick={onRestartLevel}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restart World</span>
            </button>
            <button
              onClick={onMainMenu}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-lg transition-colors whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              <span>Main Menu</span>
            </button>
          </div>
        </div>
      )}

      {screen === 'LEVEL_COMPLETE' && (
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-2xl space-y-6 text-center">
          <div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              World {summary.levelId} Cleared
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">{summary.levelName} Complete</h2>
          </div>

          <div className="grid grid-cols-2 gap-3 py-4 border-y border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Current Score</div>
              <div className="font-mono-num text-xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                {summary.score}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Coins Collected</div>
              <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {summary.coins}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {summary.hasNextLevel && (
              <button
                onClick={onNextLevel}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap"
              >
                <Play className="w-4 h-4" />
                <span>Continue to World {summary.levelId + 1}</span>
              </button>
            )}
            <button
              onClick={onMainMenu}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              <span>Main Menu</span>
            </button>
          </div>
        </div>
      )}

      {screen === 'GAME_OVER' && (
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-2xl space-y-6 text-center">
          <div>
            <div className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              World {summary.levelId} · Out of Lives
            </div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">Game Over</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              Milo lost all lives, but the Golden Fish Treasure still awaits!
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 py-4 border-y border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Final Score</div>
              <div className="font-mono-num text-xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                {summary.score}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Total Coins</div>
              <div className="font-mono-num text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {summary.coins}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={onRestartLevel}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry</span>
            </button>
            <button
              onClick={onMainMenu}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              <span>Main Menu</span>
            </button>
          </div>
        </div>
      )}

      {screen === 'VICTORY' && (
        <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-amber-500/40 rounded-xl overflow-hidden shadow-2xl">
          <div className="relative h-56 w-full bg-slate-950">
            {!treasureImgError ? (
              <img
                src="/src/assets/images/golden_fish_treasure_1794678073131.jpg"
                alt="The Golden Fish Treasure recovered by Milo the Cat"
                referrerPolicy="no-referrer"
                onError={() => setTreasureImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-900/40 to-slate-950">
                <Trophy className="w-16 h-16 text-amber-400" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />
          </div>

          <div className="p-6 space-y-5 text-center">
            <div>
              <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                Quest Complete · Golden Fish Recovered
              </div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">Congratulations!</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Milo defeated the Dragon Treasure Guardian and returned the Golden Fish Treasure safely to the village!
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 py-4 border-y border-slate-200 dark:border-slate-800">
              <div>
                <div className="flex items-center justify-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <Trophy className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                  <span>Total Score</span>
                </div>
                <div className="font-mono-num text-lg font-bold text-amber-600 dark:text-amber-400 mt-1">
                  {summary.score}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <Award className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Levels</span>
                </div>
                <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {summary.levelsCompleted} / 5
                </div>
              </div>
              <div>
                <div className="flex items-center justify-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <Coins className="w-3.5 h-3.5 text-amber-500 dark:text-amber-300" />
                  <span>High Score</span>
                </div>
                <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {Math.max(highScore, summary.score)}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={onPlayAgain}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
              <button
                onClick={onMainMenu}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-lg transition-colors whitespace-nowrap"
              >
                <Home className="w-4 h-4" />
                <span>Main Menu</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
