import {
  Coin,
  CoinType,
  Enemy,
  EnemyType,
  Interactable,
  LevelDefinition,
  Obstacle,
  ObstacleType,
  Platform,
  PlatformType,
  PowerUp,
  PowerUpType,
} from './types';

let idCounter = 0;
function uid(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${idCounter}`;
}

function plat(
  x: number,
  y: number,
  w: number,
  h = 24,
  type: PlatformType = 'solid'
): Platform {
  return { id: uid('plat'), x, y, w, h, type };
}

function movingPlat(
  x: number,
  y: number,
  w: number,
  moveX: number,
  moveY: number,
  speed = 1.4
): Platform {
  return {
    id: uid('mplat'),
    x,
    y,
    w,
    h: 22,
    type: 'moving',
    originX: x,
    originY: y,
    moveX,
    moveY,
    speed,
    phase: 0,
    dx: 0,
    dy: 0,
  };
}

function coin(x: number, y: number, type: CoinType = 'normal', hidden = false): Coin {
  return {
    id: uid('coin'),
    x,
    y,
    type,
    collected: false,
    bobOffset: (x % 100) * 0.05,
    hidden,
  };
}

function coinRow(startX: number, y: number, count: number, step = 42, goldenLast = false): Coin[] {
  const list: Coin[] = [];
  for (let i = 0; i < count; i++) {
    const isGolden = goldenLast && i === count - 1;
    list.push(coin(startX + i * step, y, isGolden ? 'golden' : 'normal'));
  }
  return list;
}

function enemy(
  type: EnemyType,
  x: number,
  y: number,
  patrolMinX: number,
  patrolMaxX: number
): Enemy {
  const specs: Record<EnemyType, { w: number; h: number; hp: number; dmg: number; vx: number }> = {
    slime: { w: 36, h: 28, hp: 1, dmg: 20, vx: 75 },
    mushroom: { w: 34, h: 32, hp: 1, dmg: 20, vx: 60 },
    ice_slime: { w: 36, h: 28, hp: 1, dmg: 25, vx: 95 },
    sand_slime: { w: 36, h: 28, hp: 1, dmg: 25, vx: 105 },
    bat: { w: 38, h: 26, hp: 1, dmg: 25, vx: 120 },
    fire_monster: { w: 40, h: 42, hp: 2, dmg: 30, vx: 70 },
    dragon: { w: 124, h: 88, hp: 6, dmg: 35, vx: 145 },
  };
  const s = specs[type];
  return {
    id: uid('enemy'),
    type,
    x,
    y,
    w: s.w,
    h: s.h,
    vx: s.vx,
    vy: 0,
    patrolMinX,
    patrolMaxX,
    originY: y,
    hp: s.hp,
    maxHp: s.hp,
    alive: true,
    damage: s.dmg,
    shootTimer: 1.8,
    hurtTimer: 0,
    phase: (x % 90) * 0.08,
    facing: -1,
    bossState: type === 'dragon' ? 'PATROL' : undefined,
    bossTimer: type === 'dragon' ? 2.5 : undefined,
  };
}

function obstacle(type: ObstacleType, x: number, y: number, w = 40, h = 24): Obstacle {
  const dmgMap: Record<ObstacleType, number> = {
    spikes: 25,
    falling_ice: 30,
    falling_rock: 30,
    cactus: 20,
    fire_trap: 30,
  };
  return {
    id: uid('obs'),
    type,
    x,
    y,
    w,
    h,
    damage: dmgMap[type],
    originY: y,
    vy: 0,
    state: 'IDLE',
    timer: 0,
    active: true,
  };
}

function powerUp(type: PowerUpType, x: number, y: number): PowerUp {
  return {
    id: uid('pwr'),
    type,
    x,
    y,
    collected: false,
    bobOffset: (x % 80) * 0.06,
  };
}

function interactable(
  type: Interactable['type'],
  x: number,
  y: number,
  w = 44,
  h = 60,
  label?: string
): Interactable {
  return {
    id: uid('int'),
    type,
    x,
    y,
    w,
    h,
    activated: false,
    label,
  };
}

export function createLevels(): LevelDefinition[] {
  idCounter = 0;

  // =========================================================================
  // LEVEL 1: GREEN FOREST (Easy)
  // =========================================================================
  const level1: LevelDefinition = {
    id: 1,
    name: 'Green Forest',
    subtitle: 'Sunlit Woodland Trail',
    difficulty: 'Easy',
    biome: 'forest',
    width: 3100,
    height: 540,
    spawnX: 80,
    spawnY: 400,
    requiredCoinsForGate: 20,
    requiresKeyForGate: false,
    defaultTimeOfDay: 'day',
    platforms: [
      plat(0, 470, 540, 80, 'solid'),
      plat(320, 385, 130, 22, 'solid'),
      plat(630, 470, 480, 80, 'solid'),
      plat(740, 360, 150, 22, 'solid'),
      plat(950, 285, 140, 22, 'solid'),
      plat(1200, 470, 560, 80, 'solid'),
      plat(1320, 370, 140, 22, 'solid'),
      plat(1530, 300, 140, 22, 'solid'),
      plat(1850, 420, 160, 24, 'solid'),
      plat(2090, 360, 170, 24, 'solid'),
      plat(2340, 470, 760, 80, 'solid'),
      plat(2460, 355, 150, 22, 'solid'),
      plat(2670, 270, 150, 22, 'solid'),
    ],
    coins: [
      ...coinRow(180, 430, 4, 45),
      ...coinRow(345, 345, 3, 40),
      ...coinRow(690, 430, 3, 45),
      ...coinRow(765, 320, 3, 42),
      ...coinRow(975, 245, 3, 40, true),
      ...coinRow(1270, 430, 4, 48),
      ...coinRow(1345, 330, 3, 40),
      ...coinRow(1555, 260, 3, 42, true),
      ...coinRow(1880, 380, 3, 42),
      ...coinRow(2120, 320, 3, 42),
      ...coinRow(2485, 315, 3, 42),
      coin(2730, 225, 'golden'),
      coin(2780, 225, 'golden'),
    ],
    enemies: [
      enemy('mushroom', 700, 438, 660, 1050),
      enemy('slime', 1360, 442, 1230, 1690),
      enemy('mushroom', 2460, 438, 2370, 2760),
    ],
    obstacles: [
      obstacle('spikes', 1470, 450, 52, 20),
      obstacle('spikes', 2580, 450, 52, 20),
    ],
    powerUps: [
      powerUp('magnet', 1005, 240),
      powerUp('shield', 1580, 255),
      powerUp('heart', 2160, 315),
    ],
    interactables: [
      interactable('checkpoint', 1240, 410, 38, 60, 'Forest Shrine'),
      interactable('chest', 2705, 228, 44, 42, 'Woodland Chest'),
      interactable('gate', 2940, 380, 68, 90, 'Forest Gate'),
    ],
  };

  // =========================================================================
  // LEVEL 2: FROZEN MOUNTAINS (Medium)
  // =========================================================================
  const level2: LevelDefinition = {
    id: 2,
    name: 'Frozen Mountains',
    subtitle: 'Glacier Pass & Icicles',
    difficulty: 'Medium',
    biome: 'frozen',
    width: 3500,
    height: 540,
    spawnX: 80,
    spawnY: 400,
    requiredCoinsForGate: 30,
    requiresKeyForGate: false,
    defaultTimeOfDay: 'day',
    platforms: [
      plat(0, 470, 460, 80, 'solid'),
      plat(290, 380, 140, 22, 'ice'),
      plat(550, 440, 280, 30, 'ice'),
      plat(920, 390, 240, 26, 'ice'),
      plat(1040, 280, 150, 22, 'solid'),
      plat(1250, 470, 460, 80, 'solid'),
      plat(1420, 360, 160, 22, 'ice'),
      plat(1800, 430, 280, 28, 'ice'),
      plat(2170, 360, 240, 24, 'ice'),
      plat(2320, 255, 160, 22, 'solid'),
      plat(2510, 470, 360, 80, 'ice'),
      plat(2960, 420, 540, 130, 'solid'),
      plat(3040, 310, 140, 22, 'ice'),
    ],
    coins: [
      ...coinRow(180, 430, 4, 42),
      ...coinRow(315, 340, 3, 38),
      ...coinRow(590, 400, 5, 42),
      ...coinRow(950, 350, 4, 42),
      ...coinRow(1070, 240, 3, 38, true),
      ...coinRow(1310, 430, 4, 44),
      ...coinRow(1450, 320, 3, 40),
      ...coinRow(1840, 390, 5, 42),
      ...coinRow(2200, 320, 4, 40),
      ...coinRow(2350, 215, 3, 38, true),
      ...coinRow(2560, 430, 5, 44),
      ...coinRow(3065, 270, 3, 40, true),
    ],
    enemies: [
      enemy('ice_slime', 610, 412, 565, 790),
      enemy('bat', 980, 210, 880, 1220),
      enemy('ice_slime', 1420, 442, 1290, 1660),
      enemy('bat', 1940, 200, 1800, 2160),
      enemy('ice_slime', 2580, 442, 2530, 2820),
    ],
    obstacles: [
      obstacle('falling_ice', 660, 110, 32, 46),
      obstacle('falling_ice', 1000, 95, 32, 46),
      obstacle('spikes', 1510, 450, 52, 20),
      obstacle('falling_ice', 1920, 100, 32, 46),
      obstacle('falling_ice', 2650, 100, 32, 46),
      obstacle('spikes', 3160, 400, 52, 20),
    ],
    powerUps: [
      powerUp('double_jump', 1095, 235),
      powerUp('shield', 1480, 315),
      powerUp('lightning', 2380, 210),
      powerUp('heart', 3090, 265),
    ],
    interactables: [
      interactable('checkpoint', 1290, 410, 38, 60, 'Glacier Camp'),
      interactable('checkpoint', 2535, 410, 38, 60, 'Summit Post'),
      interactable('chest', 2345, 213, 44, 42, 'Frost Chest'),
      interactable('gate', 3360, 330, 68, 90, 'Mountain Gate'),
    ],
  };

  // =========================================================================
  // LEVEL 3: DESERT KINGDOM (Medium)
  // =========================================================================
  const level3: LevelDefinition = {
    id: 3,
    name: 'Desert Kingdom',
    subtitle: 'Sunken Pyramids & Hidden Key',
    difficulty: 'Medium',
    biome: 'desert',
    width: 3900,
    height: 540,
    spawnX: 80,
    spawnY: 400,
    requiredCoinsForGate: 25,
    requiresKeyForGate: true,
    defaultTimeOfDay: 'day',
    platforms: [
      plat(0, 470, 560, 80, 'solid'),
      plat(340, 370, 130, 22, 'solid'),
      movingPlat(620, 420, 130, 150, 0, 1.4),
      plat(920, 440, 380, 110, 'solid'),
      plat(1040, 330, 150, 22, 'solid'),
      movingPlat(1380, 390, 120, 0, -110, 1.4),
      plat(1580, 270, 220, 24, 'solid'), // High spire with Hidden Treasure Key
      plat(1610, 375, 130, 22, 'solid'), // Stepping ledge up to the Key from Oasis Camp
      plat(1580, 470, 520, 80, 'solid'),
      plat(2180, 430, 140, 24, 'solid'),
      movingPlat(2400, 390, 130, 170, 0, 1.5),
      plat(2730, 470, 440, 80, 'solid'),
      plat(2840, 345, 190, 22, 'solid'),
      plat(3250, 430, 650, 120, 'solid'),
      // Secret vault roof & floor near end
      plat(3320, 290, 240, 22, 'solid'),
    ],
    coins: [
      ...coinRow(180, 430, 4, 44),
      ...coinRow(365, 330, 3, 38),
      ...coinRow(660, 360, 3, 45),
      ...coinRow(960, 400, 4, 44),
      ...coinRow(1065, 290, 3, 40, true),
      ...coinRow(1610, 230, 4, 42, true),
      ...coinRow(1640, 430, 5, 45),
      ...coinRow(2205, 390, 3, 38),
      ...coinRow(2440, 330, 3, 45),
      ...coinRow(2865, 305, 4, 40, true),
      coin(3360, 250, 'golden'),
      coin(3410, 250, 'golden'),
      coin(3460, 250, 'golden'),
    ],
    enemies: [
      enemy('sand_slime', 970, 412, 935, 1250),
      enemy('bat', 1500, 150, 1360, 1820),
      enemy('sand_slime', 1760, 442, 1620, 2050),
      enemy('bat', 2520, 160, 2350, 2730),
      enemy('sand_slime', 2840, 442, 2750, 3120),
    ],
    obstacles: [
      obstacle('cactus', 260, 422, 30, 48),
      obstacle('cactus', 1140, 392, 30, 48),
      obstacle('cactus', 1880, 422, 30, 48),
      obstacle('spikes', 2980, 450, 52, 20),
      obstacle('cactus', 3610, 382, 30, 48),
    ],
    powerUps: [
      powerUp('magnet', 1090, 285),
      powerUp('shield', 1800, 425),
      powerUp('heart', 2230, 385),
      powerUp('lightning', 2920, 300),
    ],
    interactables: [
      interactable('key', 1735, 224, 34, 34, 'Pharaoh Key'),
      interactable('checkpoint', 1615, 410, 38, 60, 'Oasis Camp'),
      interactable('checkpoint', 2765, 410, 38, 60, 'Dune Shrine'),
      interactable('secret_door', 3355, 312, 42, 118, 'Secret Vault Door'),
      interactable('chest', 3430, 388, 44, 42, 'Pharaoh Chest'),
      interactable('gate', 3740, 340, 68, 90, 'Pyramid Gate'),
    ],
  };

  // =========================================================================
  // LEVEL 4: MYSTERY CAVE (Hard)
  // =========================================================================
  const level4: LevelDefinition = {
    id: 4,
    name: 'Mystery Cave',
    subtitle: 'Crystal Depths & Secret Paths',
    difficulty: 'Hard',
    biome: 'cave',
    width: 4100,
    height: 540,
    spawnX: 80,
    spawnY: 400,
    requiredCoinsForGate: 25,
    requiresKeyForGate: false,
    defaultTimeOfDay: 'night',
    isDarkCave: true,
    platforms: [
      plat(0, 470, 480, 80, 'solid'),
      plat(280, 370, 140, 22, 'solid'),
      // Secret upper cavern path behind cracked secret_wall
      plat(420, 240, 320, 22, 'solid'),
      plat(460, 140, 32, 100, 'secret_wall'),
      // Main lower route
      plat(570, 430, 300, 110, 'solid'),
      movingPlat(950, 390, 120, 140, 0, 1.8),
      plat(1240, 440, 480, 100, 'solid'),
      plat(1360, 320, 150, 22, 'solid'),
      plat(1590, 250, 160, 22, 'solid'),
      plat(1820, 410, 300, 130, 'solid'),
      movingPlat(2200, 380, 120, 0, -110, 1.8),
      plat(2420, 460, 520, 80, 'solid'),
      plat(2520, 340, 180, 22, 'solid'),
      plat(2780, 260, 190, 22, 'solid'),
      plat(3040, 420, 340, 120, 'solid'),
      plat(3470, 450, 630, 90, 'solid'),
      plat(3620, 330, 180, 22, 'solid'),
    ],
    coins: [
      ...coinRow(180, 430, 3, 44),
      ...coinRow(305, 330, 3, 38),
      // Secret cavern hidden coins
      coin(520, 195, 'golden', true),
      coin(570, 195, 'golden', true),
      coin(620, 195, 'golden', true),
      ...coinRow(610, 390, 4, 44),
      ...coinRow(1290, 400, 5, 46),
      ...coinRow(1385, 280, 3, 40),
      ...coinRow(1615, 210, 3, 40, true),
      ...coinRow(1860, 370, 4, 44),
      ...coinRow(2470, 420, 5, 45),
      ...coinRow(2550, 300, 3, 42),
      ...coinRow(2810, 220, 3, 42, true),
      ...coinRow(3080, 380, 4, 45),
      ...coinRow(3650, 290, 3, 42, true),
    ],
    enemies: [
      enemy('bat', 720, 190, 580, 880),
      enemy('fire_monster', 1480, 398, 1280, 1680),
      enemy('bat', 1960, 190, 1800, 2140),
      enemy('fire_monster', 2680, 418, 2460, 2890),
      enemy('bat', 3180, 185, 3020, 3380),
      enemy('fire_monster', 3680, 408, 3500, 3860),
    ],
    obstacles: [
      obstacle('spikes', 680, 410, 52, 20),
      obstacle('falling_rock', 1350, 70, 36, 36),
      obstacle('fire_trap', 1940, 382, 36, 28),
      obstacle('falling_rock', 2580, 70, 36, 36),
      obstacle('spikes', 2700, 440, 52, 20),
      obstacle('fire_trap', 3180, 392, 36, 28),
      obstacle('spikes', 3600, 430, 52, 20),
    ],
    powerUps: [
      powerUp('double_jump', 330, 325),
      powerUp('shield', 1650, 205),
      powerUp('heart', 2590, 295),
      powerUp('lightning', 3690, 285),
    ],
    interactables: [
      interactable('chest', 675, 198, 44, 42, 'Secret Cave Chest'),
      interactable('checkpoint', 1275, 380, 38, 60, 'Crystal Camp'),
      interactable('checkpoint', 2455, 400, 38, 60, 'Deep Torch'),
      interactable('chest', 2895, 218, 44, 42, 'Gem Chest'),
      interactable('gate', 3940, 360, 68, 90, 'Cavern Exit'),
    ],
  };

  // =========================================================================
  // LEVEL 5: DRAGON CASTLE (Final Boss)
  // =========================================================================
  const level5: LevelDefinition = {
    id: 5,
    name: 'Dragon Castle',
    subtitle: 'Lair of the Treasure Guardian',
    difficulty: 'Final Boss',
    biome: 'castle',
    width: 3200,
    height: 540,
    spawnX: 80,
    spawnY: 400,
    requiredCoinsForGate: 0,
    requiresKeyForGate: false,
    defaultTimeOfDay: 'night',
    isBossLevel: true,
    platforms: [
      // Castle entrance gauntlet
      plat(0, 470, 460, 80, 'solid'),
      plat(290, 370, 140, 22, 'bridge'),
      movingPlat(540, 420, 130, 150, 0, 1.7),
      plat(840, 440, 360, 100, 'solid'),
      plat(940, 330, 140, 22, 'bridge'),
      movingPlat(1280, 390, 120, 0, -100, 1.8),
      plat(1500, 460, 340, 80, 'solid'), // Pre-boss supply deck
      // Grand Boss Arena (x: 1920..3120)
      plat(1900, 470, 1260, 80, 'solid'),
      plat(2030, 360, 150, 22, 'bridge'),
      plat(2380, 290, 180, 22, 'bridge'),
      plat(2760, 360, 150, 22, 'bridge'),
    ],
    coins: [
      ...coinRow(180, 430, 4, 44),
      ...coinRow(315, 330, 3, 38),
      ...coinRow(880, 400, 4, 44),
      ...coinRow(965, 290, 3, 40, true),
      ...coinRow(1540, 420, 4, 45),
      // Arena coins
      ...coinRow(2050, 320, 3, 42),
      ...coinRow(2405, 250, 3, 45, true),
      ...coinRow(2780, 320, 3, 42),
    ],
    enemies: [
      enemy('fire_monster', 980, 398, 860, 1150),
      enemy('bat', 1320, 190, 1180, 1520),
      // Final Boss: Dragon Treasure Guardian
      enemy('dragon', 2680, 180, 2000, 2950),
    ],
    obstacles: [
      obstacle('fire_trap', 360, 442, 36, 28),
      obstacle('spikes', 1080, 420, 52, 20),
      obstacle('fire_trap', 2260, 442, 36, 28),
      obstacle('fire_trap', 2640, 442, 36, 28),
    ],
    powerUps: [
      powerUp('shield', 1005, 285),
      powerUp('heart', 1590, 415),
      powerUp('double_jump', 1660, 415),
      powerUp('lightning', 1730, 415),
      powerUp('shield', 2465, 245),
    ],
    interactables: [
      interactable('checkpoint', 1530, 400, 38, 60, 'Boss Gate'),
      interactable('golden_fish', 2980, 395, 56, 56, 'Golden Fish Treasure'),
    ],
  };

  return [level1, level2, level3, level4, level5];
}
