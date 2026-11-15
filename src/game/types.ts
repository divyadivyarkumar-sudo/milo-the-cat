export type GameScreen =
  | 'MAIN_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE'
  | 'GAME_OVER'
  | 'VICTORY';

export type MenuModal = 'NONE' | 'INSTRUCTIONS' | 'SETTINGS' | 'SKINS' | 'WORLDS' | 'JAVA_SOURCE' | 'EXIT_INFO';

export type CatSkinId =
  | 'ginger'
  | 'tuxedo'
  | 'snow'
  | 'pharaoh'
  | 'ninja'
  | 'golden';

export interface CatSkin {
  id: CatSkinId;
  name: string;
  description: string;
  cost: number;
  bodyColor: string;
  bellyColor: string;
  stripeColor: string;
  earInnerColor: string;
  scarfColor: string;
  eyeColor: string;
}

export type BiomeId = 'forest' | 'frozen' | 'desert' | 'cave' | 'castle';

export type PlatformType = 'solid' | 'ice' | 'moving' | 'secret_wall' | 'bridge';

export interface Platform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  type: PlatformType;
  // Moving platform properties
  originX?: number;
  originY?: number;
  moveX?: number;
  moveY?: number;
  speed?: number;
  phase?: number;
  // Current frame delta for carrying player
  dx?: number;
  dy?: number;
  // Secret wall revealed state
  revealed?: boolean;
}

export type CoinType = 'normal' | 'golden';

export interface Coin {
  id: string;
  x: number;
  y: number;
  type: CoinType;
  collected: boolean;
  bobOffset: number;
  hidden?: boolean;
}

export type EnemyType =
  | 'slime'
  | 'mushroom'
  | 'ice_slime'
  | 'sand_slime'
  | 'bat'
  | 'fire_monster'
  | 'dragon';

export interface Enemy {
  id: string;
  type: EnemyType;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  patrolMinX: number;
  patrolMaxX: number;
  originY: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  damage: number;
  shootTimer: number;
  hurtTimer: number;
  phase: number;
  // Dragon boss specific
  bossState?: 'PATROL' | 'CHARGE_PREP' | 'SWOOP' | 'FIRE_VOLLEY';
  bossTimer?: number;
  facing: 1 | -1;
}

export type ObstacleType =
  | 'spikes'
  | 'falling_ice'
  | 'falling_rock'
  | 'cactus'
  | 'fire_trap';

export interface Obstacle {
  id: string;
  type: ObstacleType;
  x: number;
  y: number;
  w: number;
  h: number;
  damage: number;
  // Falling block properties
  originY: number;
  vy: number;
  state: 'IDLE' | 'SHAKING' | 'FALLING' | 'FALLEN';
  timer: number;
  // Fire trap cycle
  active?: boolean;
}

export type PowerUpType =
  | 'heart'
  | 'shield'
  | 'magnet'
  | 'lightning'
  | 'double_jump';

export interface PowerUp {
  id: string;
  type: PowerUpType;
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
}

export type InteractableType =
  | 'checkpoint'
  | 'chest'
  | 'key'
  | 'secret_door'
  | 'gate'
  | 'golden_fish';

export interface Interactable {
  id: string;
  type: InteractableType;
  x: number;
  y: number;
  w: number;
  h: number;
  activated: boolean;
  label?: string;
}

export interface Projectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  kind: 'fireball' | 'dragon_fire';
  life: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity?: number;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface PlayerState {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  onIce: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  jumpsUsed: number;
  maxJumps: number;
  hp: number;
  maxHp: number;
  lives: number;
  maxLives: number;
  invulnTimer: number;
  respawnX: number;
  respawnY: number;
  isBoosting: boolean;
  runAnimTime: number;
  spinAngle: number;
  hasKey: boolean;
  // Active timed power-ups (seconds remaining)
  shieldTimer: number;
  magnetTimer: number;
  lightningTimer: number;
  doubleJumpTimer: number;
}

export interface LevelDefinition {
  id: number;
  name: string;
  subtitle: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Final Boss';
  biome: BiomeId;
  width: number;
  height: number;
  spawnX: number;
  spawnY: number;
  requiredCoinsForGate: number;
  requiresKeyForGate: boolean;
  defaultTimeOfDay: 'day' | 'night';
  isDarkCave?: boolean;
  isBossLevel?: boolean;
  platforms: Platform[];
  coins: Coin[];
  enemies: Enemy[];
  obstacles: Obstacle[];
  powerUps: PowerUp[];
  interactables: Interactable[];
}

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  lives: number;
  score: number;
  levelCoins: number;
  totalCoinsInLevel: number;
  requiredCoinsForGate: number;
  requiresKey: boolean;
  hasKey: boolean;
  levelId: number;
  levelName: string;
  difficulty: string;
  shieldTimer: number;
  magnetTimer: number;
  lightningTimer: number;
  doubleJumpTimer: number;
  bossName?: string;
  bossHp?: number;
  bossMaxHp?: number;
  checkpointSaved: boolean;
  secretFound: boolean;
}

export type TimeOfDaySetting = 'auto' | 'day' | 'night';

export interface GameSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  volume: number;
  timeOfDay: TimeOfDaySetting;
  showTouchControls: boolean;
}

export interface SaveData {
  highScore: number;
  bankedCoins: number;
  totalCoinsCollectedEver: number;
  highestUnlockedLevel: number;
  completedLevels: number[];
  unlockedSkins: CatSkinId[];
  selectedSkin: CatSkinId;
  levelBestScores: Record<number, number>;
}
