import { CatSkinId, GameSettings, SaveData } from './types';

const SAVE_KEY = 'cat_quest_save_v1';
const SETTINGS_KEY = 'cat_quest_settings_v1';

export const DEFAULT_SAVE: SaveData = {
  highScore: 0,
  bankedCoins: 0,
  totalCoinsCollectedEver: 0,
  highestUnlockedLevel: 1,
  completedLevels: [],
  unlockedSkins: ['ginger'],
  selectedSkin: 'ginger',
  levelBestScores: {},
};

export const DEFAULT_SETTINGS: GameSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  volume: 0.6,
  timeOfDay: 'auto',
  showTouchControls: false,
};

export function loadSaveData(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      unlockedSkins: Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length > 0
        ? (parsed.unlockedSkins as CatSkinId[])
        : ['ginger'],
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      levelBestScores: parsed.levelBestScores ?? {},
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues in restricted browsers
  }
}

export function resetSaveData(): SaveData {
  const fresh: SaveData = {
    ...DEFAULT_SAVE,
    unlockedSkins: ['ginger'],
    completedLevels: [],
    levelBestScores: {},
  };
  persistSaveData(fresh);
  return fresh;
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function persistSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}
