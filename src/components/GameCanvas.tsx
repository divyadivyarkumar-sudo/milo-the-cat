import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Coins,
  Flame,
  Heart,
  KeyRound,
  Magnet,
  Moon,
  Pause,
  Shield,
  Sun,
  SunMoon,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { GameEngine, InputState } from '../game/engine';
import { renderGame, VIEWPORT_H, VIEWPORT_W } from '../game/renderer';
import { soundManager } from '../game/sound';
import { CatSkinId, GameScreen, GameSettings, HudSnapshot } from '../game/types';

interface GameCanvasProps {
  engine: GameEngine;
  screen: GameScreen;
  skinId: CatSkinId;
  settings: GameSettings;
  onPauseToggle: () => void;
  onToggleMute: () => void;
  onCycleTimeOfDay: () => void;
}

export function GameCanvas({
  engine,
  screen,
  skinId,
  settings,
  onPauseToggle,
  onToggleMute,
  onCycleTimeOfDay,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<{
    left: boolean;
    right: boolean;
    jumpHeld: boolean;
    jumpQueued: boolean;
    boost: boolean;
  }>({
    left: false,
    right: false,
    jumpHeld: false,
    jumpQueued: false,
    boost: false,
  });

  const [hud, setHud] = useState<HudSnapshot>(() => engine.getHudSnapshot());

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      soundManager.unlock();
      if (e.code === 'Escape') {
        e.preventDefault();
        if (screen === 'PLAYING' || screen === 'PAUSED') {
          onPauseToggle();
        }
        return;
      }

      if (screen !== 'PLAYING') return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        keysRef.current.left = true;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        keysRef.current.right = true;
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!keysRef.current.jumpHeld) {
          keysRef.current.jumpQueued = true;
        }
        keysRef.current.jumpHeld = true;
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        keysRef.current.boost = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        keysRef.current.left = false;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        keysRef.current.right = false;
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        keysRef.current.jumpHeld = false;
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        keysRef.current.boost = false;
      }
    };

    const onBlur = () => {
      keysRef.current.left = false;
      keysRef.current.right = false;
      keysRef.current.jumpHeld = false;
      keysRef.current.boost = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [screen, onPauseToggle]);

  // Main 60fps Game Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudAccum = 0;

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (screen === 'PLAYING') {
        const input: InputState = {
          left: keysRef.current.left,
          right: keysRef.current.right,
          jumpPressed: keysRef.current.jumpQueued,
          jumpHeld: keysRef.current.jumpHeld,
          boost: keysRef.current.boost,
        };
        keysRef.current.jumpQueued = false;
        engine.update(dt, input);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderGame(ctx, engine, skinId, settings.timeOfDay);
        }
      }

      hudAccum += dt;
      if (hudAccum >= 0.08) {
        hudAccum = 0;
        setHud(engine.getHudSnapshot());
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [engine, screen, skinId, settings.timeOfDay]);

  const hpPercent = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const audioMuted = !settings.musicEnabled && !settings.sfxEnabled;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col items-center justify-center p-3 sm:p-5 select-none transition-colors duration-200">
      <div className="w-full max-w-5xl space-y-3">
        {/* Top Unobtrusive HUD Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm dark:shadow-none">
          {/* Health & Lives */}
          <div className="flex items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">Health</span>
                <span className="font-mono-num font-bold text-slate-900 dark:text-slate-100">
                  {hud.hp}/{hud.maxHp}
                </span>
              </div>
              <div className="w-32 sm:w-40 h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${
                    hpPercent > 50
                      ? 'bg-emerald-500'
                      : hpPercent > 25
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${hpPercent}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5" aria-label={`Lives remaining: ${hud.lives}`}>
              {Array.from({ length: Math.max(3, hud.lives) }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-4 h-4 ${
                    i < hud.lives ? 'text-rose-500 fill-rose-500' : 'text-slate-300 dark:text-slate-700'
                  }`}
                />
              ))}
              <span className="font-mono-num text-xs font-semibold text-slate-700 dark:text-slate-300 ml-0.5">
                {hud.lives}
              </span>
            </div>
          </div>

          {/* World & Progress Info */}
          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <div className="font-semibold text-slate-900 dark:text-slate-100">
              World {hud.levelId} · {hud.levelName}
            </div>

            <div className="flex items-center gap-1.5 font-mono-num font-bold text-amber-600 dark:text-amber-400">
              <Coins className="w-4 h-4" />
              <span>
                {hud.requiredCoinsForGate > 0
                  ? `${hud.levelCoins}/${hud.requiredCoinsForGate}`
                  : hud.levelCoins}
              </span>
            </div>

            {hud.requiresKey && (
              <div
                className={`flex items-center gap-1 font-semibold ${
                  hud.hasKey ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <KeyRound className="w-4 h-4" />
                <span>{hud.hasKey ? 'Key Found' : 'Key Needed'}</span>
              </div>
            )}

            <div className="font-mono-num font-bold text-slate-900 dark:text-slate-100">
              Score: {hud.score}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={onCycleTimeOfDay}
              className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              title="Switch Day / Night / Auto mode"
            >
              {settings.timeOfDay === 'day' ? (
                <Sun className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              ) : settings.timeOfDay === 'night' ? (
                <Moon className="w-3.5 h-3.5 text-indigo-600 dark:text-sky-300" />
              ) : (
                <SunMoon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              )}
              <span className="capitalize">{settings.timeOfDay}</span>
            </button>
            <button
              onClick={onToggleMute}
              className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg transition-colors"
              aria-label={audioMuted ? 'Unmute audio' : 'Mute audio'}
              title={audioMuted ? 'Unmute audio' : 'Mute audio'}
            >
              {audioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onPauseToggle}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause</span>
            </button>
          </div>
        </div>

        {/* Boss Health Bar (Level 5) */}
        {hud.bossName && hud.bossHp !== undefined && hud.bossMaxHp !== undefined && (
          <div className="px-4 py-2.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 rounded-xl flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-300 whitespace-nowrap">
              <Flame className="w-4 h-4 text-orange-500 dark:text-orange-400" />
              <span>{hud.bossName}</span>
            </div>
            <div className="flex-1 h-3 bg-rose-200 dark:bg-slate-900 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-600 to-amber-500 transition-all duration-150"
                style={{ width: `${Math.max(0, (hud.bossHp / hud.bossMaxHp) * 100)}%` }}
              />
            </div>
            <span className="font-mono-num text-xs font-bold text-rose-800 dark:text-rose-200">
              {hud.bossHp}/{hud.bossMaxHp}
            </span>
          </div>
        )}

        {/* Game Viewport Canvas */}
        <div className="relative w-full aspect-video bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xl">
          <canvas
            ref={canvasRef}
            width={VIEWPORT_W}
            height={VIEWPORT_H}
            className="w-full h-full block"
          />
        </div>

        {/* Active Power-ups & Quick Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            {hud.shieldTimer > 0 && (
              <span className="inline-flex items-center gap-1.5 font-mono-num font-semibold text-sky-600 dark:text-sky-400">
                <Shield className="w-3.5 h-3.5" />
                Shield {hud.shieldTimer.toFixed(1)}s
              </span>
            )}
            {hud.magnetTimer > 0 && (
              <span className="inline-flex items-center gap-1.5 font-mono-num font-semibold text-purple-600 dark:text-purple-400">
                <Magnet className="w-3.5 h-3.5" />
                Magnet {hud.magnetTimer.toFixed(1)}s
              </span>
            )}
            {hud.lightningTimer > 0 && (
              <span className="inline-flex items-center gap-1.5 font-mono-num font-semibold text-amber-600 dark:text-amber-300">
                <Zap className="w-3.5 h-3.5" />
                Speed {hud.lightningTimer.toFixed(1)}s
              </span>
            )}
            {hud.doubleJumpTimer > 0 && (
              <span className="inline-flex items-center gap-1.5 font-mono-num font-semibold text-emerald-600 dark:text-emerald-400">
                <ArrowUp className="w-3.5 h-3.5" />
                Triple Jump {hud.doubleJumpTimer.toFixed(1)}s
              </span>
            )}
            {hud.shieldTimer <= 0 &&
              hud.magnetTimer <= 0 &&
              hud.lightningTimer <= 0 &&
              hud.doubleJumpTimer <= 0 && (
                <span>
                  Move: ← / → · Jump & Double Jump: Space · Speed Boost: Shift · Pause: Esc
                </span>
              )}
          </div>

          <div className="flex items-center gap-3">
            {hud.checkpointSaved && <span className="text-emerald-600 dark:text-emerald-400 font-medium">Checkpoint Saved</span>}
            {hud.secretFound && <span className="text-sky-600 dark:text-sky-400 font-medium">Secret Discovered</span>}
          </div>
        </div>

        {/* Optional On-Screen Touch Controls */}
        {settings.showTouchControls && (
          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-3">
              <button
                onPointerDown={() => {
                  soundManager.unlock();
                  keysRef.current.left = true;
                }}
                onPointerUp={() => {
                  keysRef.current.left = false;
                }}
                onPointerLeave={() => {
                  keysRef.current.left = false;
                }}
                className="w-16 h-14 flex items-center justify-center bg-white dark:bg-slate-800 active:bg-amber-500 active:text-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl"
                aria-label="Move Left"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <button
                onPointerDown={() => {
                  soundManager.unlock();
                  keysRef.current.right = true;
                }}
                onPointerUp={() => {
                  keysRef.current.right = false;
                }}
                onPointerLeave={() => {
                  keysRef.current.right = false;
                }}
                className="w-16 h-14 flex items-center justify-center bg-white dark:bg-slate-800 active:bg-amber-500 active:text-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl"
                aria-label="Move Right"
              >
                <ArrowRight className="w-6 h-6" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                onPointerDown={() => {
                  soundManager.unlock();
                  keysRef.current.boost = true;
                }}
                onPointerUp={() => {
                  keysRef.current.boost = false;
                }}
                onPointerLeave={() => {
                  keysRef.current.boost = false;
                }}
                className="px-5 h-14 flex items-center justify-center font-semibold text-sm bg-white dark:bg-slate-800 active:bg-amber-500 active:text-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl"
              >
                Boost
              </button>
              <button
                onPointerDown={() => {
                  soundManager.unlock();
                  keysRef.current.jumpQueued = true;
                  keysRef.current.jumpHeld = true;
                }}
                onPointerUp={() => {
                  keysRef.current.jumpHeld = false;
                }}
                onPointerLeave={() => {
                  keysRef.current.jumpHeld = false;
                }}
                className="px-6 h-14 flex items-center justify-center font-bold text-sm bg-amber-500 active:bg-amber-400 text-slate-950 rounded-xl"
              >
                Jump
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
