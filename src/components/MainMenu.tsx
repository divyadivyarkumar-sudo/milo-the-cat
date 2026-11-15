import { useState } from 'react';
import { BookOpen, Compass, LogOut, Map, Play, Settings, Sparkles } from 'lucide-react';
import { getSkinById } from '../game/skins';
import { MenuModal, SaveData } from '../game/types';
import { CatPreviewSvg } from './CatPreviewSvg';

interface MainMenuProps {
  saveData: SaveData;
  onStartGame: () => void;
  onOpenModal: (modal: MenuModal) => void;
}

export function MainMenu({ saveData, onStartGame, onOpenModal }: MainMenuProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const activeSkin = getSkinById(saveData.selectedSkin);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      {/* Clean 3-zone Top Bar */}
      <header className="w-full border-b border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <span className="text-lg font-extrabold tracking-tight text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0">
            CAT QUEST
          </span>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              onClick={() => onOpenModal('WORLDS')}
              className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Worlds
            </button>
            <button
              onClick={() => onOpenModal('SKINS')}
              className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Cat Skins
            </button>
            <button
              onClick={() => onOpenModal('INSTRUCTIONS')}
              className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Instructions
            </button>
            <button
              onClick={() => onOpenModal('SETTINGS')}
              className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Settings
            </button>
            <button
              onClick={() => onOpenModal('JAVA_SOURCE')}
              className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Java Source
            </button>
          </nav>

          <button
            onClick={onStartGame}
            className="px-4 py-2 text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Start Game
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center">
        <div className="max-w-6xl mx-auto w-full px-6 py-10 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Story & Menu Actions */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Five Worlds · 2D Platformer Adventure
                </div>
                <h1
                  className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  CAT QUEST: The Lost Treasure
                </h1>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-prose">
                  A mysterious monster has stolen the village’s Golden Fish Treasure and scattered magical coins across five perilous lands. Guide Milo across forests, icy peaks, desert pyramids, dark caverns, and the Dragon Castle to bring it home.
                </p>
              </div>

              {/* Active Skin Quick Card */}
              <div className="flex items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm dark:shadow-none">
                <div className="flex items-center gap-3 min-w-0">
                  <CatPreviewSvg skin={activeSkin} size={56} />
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Active Hero</div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{activeSkin.name}</div>
                  </div>
                </div>
                <button
                  onClick={() => onOpenModal('SKINS')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                  <span>Change Skin</span>
                </button>
              </div>

              {/* Primary Menu Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={onStartGame}
                  className="sm:col-span-2 flex items-center justify-center gap-2 px-6 py-3.5 text-base font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl transition-colors whitespace-nowrap"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Start Game</span>
                </button>

                <button
                  onClick={() => onOpenModal('WORLDS')}
                  className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-xl transition-colors whitespace-nowrap"
                >
                  <Map className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>World Select</span>
                </button>

                <button
                  onClick={() => onOpenModal('INSTRUCTIONS')}
                  className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-xl transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>Instructions</span>
                </button>

                <button
                  onClick={() => onOpenModal('SETTINGS')}
                  className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-xl transition-colors whitespace-nowrap"
                >
                  <Settings className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                  <span>Settings</span>
                </button>

                <button
                  onClick={() => onOpenModal('EXIT_INFO')}
                  className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-4 h-4 text-rose-500 dark:text-rose-400" />
                  <span>Exit</span>
                </button>
              </div>
            </div>

            {/* Right Key Art Showcase */}
            <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-900 min-h-[300px] lg:min-h-[460px]">
              {!heroImgError ? (
                <img
                  src="/src/assets/images/cat_quest_hero_1794678072903.jpg"
                  alt="Milo the adventurer cat overlooking five fantasy worlds"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-emerald-950 via-slate-900 to-amber-950">
                  <Compass className="w-16 h-16 text-amber-400 mb-3" />
                  <div className="text-lg font-bold text-slate-100">Milo’s Five-World Expedition</div>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-transparent p-6">
                <div className="text-xs text-amber-300 font-medium">
                  Green Forest · Frozen Mountains · Desert Kingdom · Mystery Cave · Dragon Castle
                </div>
                <div className="text-base font-bold text-slate-100 mt-1">
                  Collect magical coins, unlock secret doors, and defeat the Dragon Guardian.
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Progress Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-200 dark:border-slate-800/80">
            <div className="p-4 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl">
              <div className="text-xs text-slate-500 dark:text-slate-400">High Score</div>
              <div className="font-mono-num text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                {saveData.highScore}
              </div>
            </div>
            <div className="p-4 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl">
              <div className="text-xs text-slate-500 dark:text-slate-400">Banked Coins</div>
              <div className="font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                {saveData.bankedCoins}
              </div>
            </div>
            <div className="p-4 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl">
              <div className="text-xs text-slate-500 dark:text-slate-400">Worlds Unlocked</div>
              <div className="font-mono-num text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {saveData.highestUnlockedLevel} / 5
              </div>
            </div>
            <div className="p-4 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl">
              <div className="text-xs text-slate-500 dark:text-slate-400">Skins Owned</div>
              <div className="font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                {saveData.unlockedSkins.length} / 6
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
