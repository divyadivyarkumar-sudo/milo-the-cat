import { useState } from 'react';
import { Check, Lock, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { CAT_SKINS } from '../game/skins';
import { CatSkinId, GameSettings, LevelDefinition, MenuModal, SaveData, TimeOfDaySetting } from '../game/types';
import { CatPreviewSvg } from './CatPreviewSvg';

interface MenuModalsProps {
  modal: MenuModal;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  saveData: SaveData;
  onSelectSkin: (id: CatSkinId) => void;
  onUnlockSkin: (id: CatSkinId, cost: number) => void;
  onResetSave: () => void;
  levels: LevelDefinition[];
  onStartLevel: (levelIndex: number) => void;
}

export function MenuModals({
  modal,
  onClose,
  settings,
  onUpdateSettings,
  saveData,
  onSelectSkin,
  onUnlockSkin,
  onResetSave,
  levels,
  onStartLevel,
}: MenuModalsProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  if (modal === 'NONE') return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {modal === 'INSTRUCTIONS' && 'Instructions & Field Guide'}
            {modal === 'SETTINGS' && 'Settings'}
            {modal === 'SKINS' && 'Milo Skin Wardrobe'}
            {modal === 'WORLDS' && 'Select Adventure World'}
            {modal === 'EXIT_INFO' && 'Exit Game'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {modal === 'INSTRUCTIONS' && (
            <>
              <div>
                <h3 className="text-sm font-semibold text-amber-600 dark:text-amber-400 mb-3">Controls</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg">
                    <span className="text-slate-600 dark:text-slate-300">Move Left / Right</span>
                    <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">← / → or A / D</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg">
                    <span className="text-slate-600 dark:text-slate-300">Jump</span>
                    <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">Space / ↑ / W</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg">
                    <span className="text-slate-600 dark:text-slate-300">Double Jump</span>
                    <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">Press Space Twice</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg">
                    <span className="text-slate-600 dark:text-slate-300">Speed Boost</span>
                    <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">Hold Shift</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg sm:col-span-2">
                    <span className="text-slate-600 dark:text-slate-300">Pause / Resume Game</span>
                    <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">Escape</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-semibold text-amber-600 dark:text-amber-400 mb-2">Power-Ups</h3>
                  <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    <li><strong className="text-rose-600 dark:text-rose-400">Heart:</strong> Restores 1 extra life and heals +40 HP.</li>
                    <li><strong className="text-sky-600 dark:text-sky-400">Shield:</strong> Bubble barrier that blocks the next hit.</li>
                    <li><strong className="text-purple-600 dark:text-purple-400">Magnet:</strong> Automatically pulls nearby coins to Milo.</li>
                    <li><strong className="text-amber-600 dark:text-amber-300">Lightning:</strong> Boosts running and sprinting speed.</li>
                    <li><strong className="text-emerald-600 dark:text-emerald-400">Triple Jump:</strong> Grants an extra mid-air jump.</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-amber-600 dark:text-amber-400 mb-2">Quest Rules & Combat</h3>
                  <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    <li><strong className="text-slate-900 dark:text-slate-100">Coins:</strong> Gold coins award 10 pts; Starry Golden Coins award 50 pts and 3 banked coins.</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Stomp Enemies:</strong> Jump on top of slimes, mushrooms, bats, fire monsters, or the Dragon Boss to deal damage.</li>
                    <li><strong className="text-slate-900 dark:text-slate-100">Gates & Secrets:</strong> Reach the required coins (and hidden key in Level 3) to unlock exit gates. Watch for cracked secret walls!</li>
                  </ul>
                </div>
              </div>
            </>
          )}

          {modal === 'SETTINGS' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => onUpdateSettings({ ...settings, musicEnabled: !settings.musicEnabled })}
                  className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-lg text-left transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Background Music</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Adventure melodies per world</div>
                  </div>
                  <span className={`text-sm font-semibold ${settings.musicEnabled ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                    {settings.musicEnabled ? 'On' : 'Off'}
                  </span>
                </button>

                <button
                  onClick={() => onUpdateSettings({ ...settings, sfxEnabled: !settings.sfxEnabled })}
                  className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-lg text-left transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Sound Effects</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Jumps, coins, stomps, and boss cues</div>
                  </div>
                  <span className={`text-sm font-semibold ${settings.sfxEnabled ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                    {settings.sfxEnabled ? 'On' : 'Off'}
                  </span>
                </button>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {settings.volume > 0 ? <Volume2 className="w-4 h-4 text-amber-500 dark:text-amber-400" /> : <VolumeX className="w-4 h-4 text-slate-400 dark:text-slate-500" />}
                    <span>Master Volume</span>
                  </div>
                  <span className="font-mono-num text-sm text-slate-600 dark:text-slate-300">{Math.round(settings.volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(settings.volume * 100)}
                  onChange={(e) => onUpdateSettings({ ...settings, volume: Number(e.target.value) / 100 })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Interface & Sky Mode</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {settings.timeOfDay === 'auto' && 'Auto: Follows system theme for UI & per-world Day/Night skies'}
                      {settings.timeOfDay === 'day' && 'Day: Light interface theme & sunny skies across all 5 worlds'}
                      {settings.timeOfDay === 'night' && 'Night: Dark interface theme & starry skies across all 5 worlds'}
                    </div>
                  </div>
                  <div
                    className={`h-8 w-28 rounded-md border border-slate-300 dark:border-slate-700/80 flex items-center justify-end px-2.5 text-xs font-semibold shrink-0 ${
                      settings.timeOfDay === 'day'
                        ? 'bg-gradient-to-r from-sky-500 to-amber-200 text-slate-950'
                        : settings.timeOfDay === 'night'
                        ? 'bg-gradient-to-r from-slate-950 to-indigo-900 text-amber-200'
                        : 'bg-gradient-to-r from-sky-500 via-indigo-800 to-slate-950 text-white'
                    }`}
                  >
                    {settings.timeOfDay === 'day' ? 'Day Mode' : settings.timeOfDay === 'night' ? 'Night Mode' : 'Auto Mode'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {(['auto', 'day', 'night'] as TimeOfDaySetting[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => onUpdateSettings({ ...settings, timeOfDay: mode })}
                      className={`px-4 py-2 text-sm font-medium rounded-lg capitalize transition-colors whitespace-nowrap shrink-0 ${
                        settings.timeOfDay === mode
                          ? 'bg-amber-500 text-slate-950 font-semibold'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onUpdateSettings({ ...settings, showTouchControls: !settings.showTouchControls })}
                className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-lg text-left transition-colors"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">On-Screen Touch Buttons</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Display virtual Left, Right, Jump, and Boost controls during play</div>
                </div>
                <span className={`text-sm font-semibold ${settings.showTouchControls ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                  {settings.showTouchControls ? 'Enabled' : 'Disabled'}
                </span>
              </button>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Saved Progress</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Clear high scores, unlocked worlds, and cat skins</div>
                </div>
                {!confirmReset ? (
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset Progress</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        onResetSave();
                        setConfirmReset(false);
                      }}
                      className="px-3 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg whitespace-nowrap shrink-0"
                    >
                      Confirm Reset
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-lg whitespace-nowrap shrink-0"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {modal === 'SKINS' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
                <span>Unlock new outfits for Milo using your collected coins.</span>
                <span className="font-mono-num font-semibold text-amber-600 dark:text-amber-400">
                  Banked Coins: {saveData.bankedCoins}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {CAT_SKINS.map((skin) => {
                  const unlocked = saveData.unlockedSkins.includes(skin.id);
                  const selected = saveData.selectedSkin === skin.id;
                  const canAfford = saveData.bankedCoins >= skin.cost;

                  return (
                    <div
                      key={skin.id}
                      className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${
                        selected
                          ? 'bg-amber-50 dark:bg-slate-800/80 border-amber-500'
                          : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <CatPreviewSvg skin={skin} size={70} />
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{skin.name}</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{skin.description}</p>
                        <div className="mt-3">
                          {selected ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              <Check className="w-4 h-4" />
                              Equipped
                            </span>
                          ) : unlocked ? (
                            <button
                              onClick={() => onSelectSkin(skin.id)}
                              className="px-3 py-1.5 text-xs font-semibold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                            >
                              Equip Skin
                            </button>
                          ) : (
                            <button
                              onClick={() => canAfford && onUnlockSkin(skin.id, skin.cost)}
                              disabled={!canAfford}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                                canAfford
                                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <Lock className="w-3.5 h-3.5" />
                              Unlock · {skin.cost} Coins
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {modal === 'WORLDS' && (
            <div className="space-y-3">
              {levels.map((lvl, idx) => {
                const isUnlocked = lvl.id <= saveData.highestUnlockedLevel;
                const isCompleted = saveData.completedLevels.includes(lvl.id);
                const bestScore = saveData.levelBestScores[lvl.id] ?? 0;

                return (
                  <div
                    key={lvl.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border ${
                      isUnlocked
                        ? 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800'
                        : 'bg-slate-100/60 dark:bg-slate-950/30 border-slate-200/60 dark:border-slate-800/50 opacity-65'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>World {lvl.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{lvl.difficulty}</span>
                        {isCompleted && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">Completed</span>
                          </>
                        )}
                      </div>
                      <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">{lvl.name}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{lvl.subtitle}</div>
                    </div>

                    <div className="flex items-center gap-4">
                      {bestScore > 0 && (
                        <div className="text-right">
                          <div className="text-xs text-slate-500 dark:text-slate-400">Best Score</div>
                          <div className="font-mono-num text-sm font-semibold text-amber-600 dark:text-amber-400">{bestScore}</div>
                        </div>
                      )}
                      {isUnlocked ? (
                        <button
                          onClick={() => {
                            onClose();
                            onStartLevel(idx);
                          }}
                          className="px-4 py-2 text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0"
                        >
                          Play World {lvl.id}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg whitespace-nowrap shrink-0">
                          <Lock className="w-3.5 h-3.5" />
                          Locked
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {modal === 'EXIT_INFO' && (
            <div className="space-y-4 text-center py-4">
              <p className="text-slate-600 dark:text-slate-300 text-sm max-w-md mx-auto leading-relaxed">
                All progress, high scores, unlocked worlds, and cat skins are automatically saved in your browser. Return whenever Milo is ready for another adventure!
              </p>
              <button
                onClick={onClose}
                className="px-6 py-2.5 text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors"
              >
                Return to Menu
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
