import { GameEngine } from './engine';
import { getSkinById } from './skins';
import {
  BiomeId,
  CatSkin,
  CatSkinId,
  Coin,
  Enemy,
  Interactable,
  Obstacle,
  Platform,
  PowerUp,
  TimeOfDaySetting,
} from './types';

export const VIEWPORT_W = 960;
export const VIEWPORT_H = 540;

export function renderGame(
  ctx: CanvasRenderingContext2D,
  engine: GameEngine,
  skinId: CatSkinId,
  timeSetting: TimeOfDaySetting
): void {
  const { level, player, cameraX, time } = engine;
  const isNight =
    timeSetting === 'night' || (timeSetting === 'auto' && level.defaultTimeOfDay === 'night');

  ctx.save();

  // Screen shake offset
  if (engine.screenShake > 0) {
    const sx = (Math.random() - 0.5) * engine.screenShake;
    const sy = (Math.random() - 0.5) * engine.screenShake;
    ctx.translate(sx, sy);
  }

  // 1. Sky & Parallax Backdrop
  drawBackdrop(ctx, level.biome, isNight, cameraX, time);

  // World space transform
  ctx.save();
  ctx.translate(-cameraX, 0);

  // Lava pit glow in Castle
  if (level.biome === 'castle') {
    const lavaGrad = ctx.createLinearGradient(0, VIEWPORT_H - 45, 0, VIEWPORT_H + 10);
    lavaGrad.addColorStop(0, 'rgba(249, 115, 22, 0)');
    lavaGrad.addColorStop(0.5, 'rgba(234, 88, 12, 0.75)');
    lavaGrad.addColorStop(1, '#dc2626');
    ctx.fillStyle = lavaGrad;
    ctx.fillRect(cameraX - 20, VIEWPORT_H - 45, VIEWPORT_W + 40, 60);
  }

  // 2. Platforms
  for (const p of level.platforms) {
    if (p.x + p.w < cameraX - 60 || p.x > cameraX + VIEWPORT_W + 60) continue;
    drawPlatform(ctx, p, level.biome, time);
  }

  // 3. Interactables (Checkpoints, Secret Doors, Chests, Key, Gates, Golden Fish)
  for (const item of level.interactables) {
    if (item.x + item.w < cameraX - 80 || item.x > cameraX + VIEWPORT_W + 80) continue;
    drawInteractable(ctx, item, engine, time);
  }

  // 4. Obstacles
  for (const obs of level.obstacles) {
    if (obs.state === 'FALLEN') continue;
    if (obs.x + obs.w < cameraX - 60 || obs.x > cameraX + VIEWPORT_W + 60) continue;
    drawObstacle(ctx, obs, time);
  }

  // 5. Coins
  for (const c of level.coins) {
    if (c.collected) continue;
    if (c.x < cameraX - 40 || c.x > cameraX + VIEWPORT_W + 40) continue;
    drawCoin(ctx, c, time);
  }

  // 6. Power-ups
  for (const pw of level.powerUps) {
    if (pw.collected) continue;
    if (pw.x < cameraX - 40 || pw.x > cameraX + VIEWPORT_W + 40) continue;
    drawPowerUp(ctx, pw, time);
  }

  // 7. Enemies & Dragon Boss
  for (const e of level.enemies) {
    if (!e.alive) continue;
    if (e.x + e.w < cameraX - 100 || e.x > cameraX + VIEWPORT_W + 100) continue;
    drawEnemy(ctx, e, time);
  }

  // 8. Projectiles
  for (const pr of engine.projectiles) {
    ctx.save();
    const grad = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, pr.radius * 1.4);
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.5, '#f97316');
    grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 9. Milo the Cat
  const skin = getSkinById(skinId);
  drawMilo(ctx, player, skin, time);

  // 10. Particles & Floating Score Popups
  for (const pt of engine.particles) {
    ctx.save();
    ctx.globalAlpha = pt.alpha;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const ft of engine.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, ft.life / ft.maxLife);
    ctx.font = '700 14px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore(); // end world space

  // 11. Mystery Cave atmospheric darkness + lantern lighting overlay (illuminated when Day is forced)
  if (level.isDarkCave && isNight) {
    drawCaveDarkness(ctx, engine, cameraX);
  }

  ctx.restore();
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  isNight: boolean,
  cameraX: number,
  time: number
): void {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, VIEWPORT_H);

  if (biome === 'cave') {
    if (isNight) {
      skyGrad.addColorStop(0, '#090d1a');
      skyGrad.addColorStop(1, '#1e1b2e');
    } else {
      // Illuminated crystal cavern when Day is selected
      skyGrad.addColorStop(0, '#1e3a5f');
      skyGrad.addColorStop(0.6, '#334155');
      skyGrad.addColorStop(1, '#475569');
    }
  } else if (biome === 'castle') {
    if (isNight) {
      skyGrad.addColorStop(0, '#120714');
      skyGrad.addColorStop(0.65, '#3b1518');
      skyGrad.addColorStop(1, '#7c2d12');
    } else {
      // Bright volcanic daylight when Day is selected
      skyGrad.addColorStop(0, '#ea580c');
      skyGrad.addColorStop(0.55, '#fb923c');
      skyGrad.addColorStop(1, '#fed7aa');
    }
  } else if (isNight) {
    skyGrad.addColorStop(0, '#0b132b');
    skyGrad.addColorStop(0.65, '#1c2541');
    skyGrad.addColorStop(1, '#3a506b');
  } else if (biome === 'forest') {
    skyGrad.addColorStop(0, '#38bdf8');
    skyGrad.addColorStop(0.65, '#bae6fd');
    skyGrad.addColorStop(1, '#dcfce7');
  } else if (biome === 'frozen') {
    skyGrad.addColorStop(0, '#0284c7');
    skyGrad.addColorStop(0.6, '#7dd3fc');
    skyGrad.addColorStop(1, '#f0f9ff');
  } else {
    // Desert day
    skyGrad.addColorStop(0, '#f59e0b');
    skyGrad.addColorStop(0.55, '#fcd34d');
    skyGrad.addColorStop(1, '#fef3c7');
  }

  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);

  // Stars & crescent moon at night, or sun & clouds during day
  if (isNight && biome !== 'cave') {
    ctx.fillStyle = '#f8fafc';
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 97 + cameraX * 0.05) % VIEWPORT_W + VIEWPORT_W) % VIEWPORT_W;
      const sy = (i * 53) % 240;
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 2 + i));
      ctx.globalAlpha = twinkle;
      ctx.fillRect(sx, sy, i % 3 === 0 ? 2.5 : 1.5, i % 3 === 0 ? 2.5 : 1.5);
    }
    ctx.globalAlpha = 1;
    // Crescent Moon
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(820, 82, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = biome === 'castle' ? '#1a0a16' : '#0b132b';
    ctx.beginPath();
    ctx.arc(832, 76, 22, 0, Math.PI * 2);
    ctx.fill();
  } else if (!isNight && biome !== 'cave') {
    // Sun & drifting clouds
    ctx.fillStyle = biome === 'desert' || biome === 'castle' ? '#fff7ed' : '#fef08a';
    ctx.beginPath();
    ctx.arc(810, 86, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = biome === 'castle' ? 'rgba(255, 237, 213, 0.55)' : 'rgba(255, 255, 255, 0.72)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 230 - cameraX * 0.12 + time * 8) % (VIEWPORT_W + 160)) - 80;
      const cy = 65 + (i % 3) * 42;
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.arc(cx + 20, cy - 6, 24, 0, Math.PI * 2);
      ctx.arc(cx + 42, cy, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Far biome silhouettes
  if (biome === 'forest') {
    ctx.fillStyle = isNight ? '#134e4a' : '#4ade80';
    for (let i = -1; i < 8; i++) {
      const hx = i * 180 - (cameraX * 0.2) % 180;
      ctx.beginPath();
      ctx.arc(hx + 90, 480, 130, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillStyle = isNight ? '#064e3b' : '#15803d';
    for (let i = -1; i < 12; i++) {
      const tx = i * 110 - (cameraX * 0.35) % 110;
      ctx.beginPath();
      ctx.moveTo(tx + 40, 290);
      ctx.lineTo(tx + 82, 470);
      ctx.lineTo(tx - 2, 470);
      ctx.closePath();
      ctx.fill();
    }
  } else if (biome === 'frozen') {
    ctx.fillStyle = isNight ? '#1e3a5f' : '#bae6fd';
    for (let i = -1; i < 6; i++) {
      const mx = i * 240 - (cameraX * 0.22) % 240;
      ctx.beginPath();
      ctx.moveTo(mx, 490);
      ctx.lineTo(mx + 120, 175);
      ctx.lineTo(mx + 240, 490);
      ctx.closePath();
      ctx.fill();
      // Snow cap
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(mx + 120, 175);
      ctx.lineTo(mx + 85, 265);
      ctx.lineTo(mx + 120, 250);
      ctx.lineTo(mx + 155, 265);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = isNight ? '#1e3a5f' : '#bae6fd';
    }
  } else if (biome === 'desert') {
    // Pyramids
    ctx.fillStyle = isNight ? '#78350f' : '#d97706';
    for (let i = -1; i < 5; i++) {
      const px = i * 280 - (cameraX * 0.2) % 280;
      ctx.beginPath();
      ctx.moveTo(px, 490);
      ctx.lineTo(px + 130, 230);
      ctx.lineTo(px + 260, 490);
      ctx.closePath();
      ctx.fill();
    }
    // Foreground dunes
    ctx.fillStyle = isNight ? '#92400e' : '#f59e0b';
    for (let i = -1; i < 7; i++) {
      const dx = i * 200 - (cameraX * 0.35) % 200;
      ctx.beginPath();
      ctx.arc(dx + 100, 510, 120, Math.PI, 0);
      ctx.fill();
    }
  } else if (biome === 'cave') {
    // Stalactites & glowing crystals
    ctx.fillStyle = '#1e293b';
    for (let i = -1; i < 12; i++) {
      const sx = i * 105 - (cameraX * 0.3) % 105;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 25, 65 + (i % 3) * 20);
      ctx.lineTo(sx + 50, 0);
      ctx.fill();
    }
    ctx.fillStyle = '#38bdf8';
    ctx.globalAlpha = 0.25;
    for (let i = 0; i < 7; i++) {
      const cx = i * 180 - (cameraX * 0.25) % 180;
      ctx.beginPath();
      ctx.moveTo(cx + 20, 480);
      ctx.lineTo(cx + 35, 390);
      ctx.lineTo(cx + 50, 480);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (biome === 'castle') {
    // Gothic castle pillars & glowing windows
    ctx.fillStyle = '#291519';
    for (let i = -1; i < 8; i++) {
      const ax = i * 180 - (cameraX * 0.28) % 180;
      ctx.fillRect(ax + 20, 80, 34, 420);
      ctx.fillStyle = 'rgba(251, 146, 60, 0.28)';
      ctx.beginPath();
      ctx.arc(ax + 105, 190, 22, Math.PI, 0);
      ctx.fillRect(ax + 83, 190, 44, 58);
      ctx.fill();
      ctx.fillStyle = '#291519';
    }
  }
}

function drawPlatform(
  ctx: CanvasRenderingContext2D,
  p: Platform,
  biome: BiomeId,
  time: number
): void {
  if (p.type === 'secret_wall') {
    ctx.save();
    ctx.globalAlpha = p.revealed ? 0.22 : 0.88;
    ctx.fillStyle = '#475569';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.strokeStyle = p.revealed ? '#38bdf8' : '#94a3b8';
    ctx.lineWidth = 2;
    ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
    // Subtle crack lines hinting secret path
    ctx.beginPath();
    ctx.moveTo(p.x + 8, p.y + 18);
    ctx.lineTo(p.x + 18, p.y + 42);
    ctx.lineTo(p.x + 10, p.y + 72);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const palette: Record<BiomeId, { body: string; top: string; border: string }> = {
    forest: { body: '#78350f', top: '#22c55e', border: '#15803d' },
    frozen: { body: '#475569', top: '#e0f2fe', border: '#38bdf8' },
    desert: { body: '#b45309', top: '#fbbf24', border: '#92400e' },
    cave: { body: '#334155', top: '#64748b', border: '#1e293b' },
    castle: { body: '#3f3f46', top: '#dc2626', border: '#18181b' },
  };

  const pal = palette[biome];

  if (p.type === 'ice') {
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(p.x, p.y, p.w, 7);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(p.x, p.y, p.w, p.h);
    // Shimmer highlight
    const shimmer = ((time * 60) % (p.w + 40)) - 20;
    if (shimmer > 0 && shimmer < p.w - 14) {
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(p.x + shimmer, p.y + 2, 12, 4);
    }
    return;
  }

  if (p.type === 'moving') {
    ctx.fillStyle = biome === 'castle' ? '#7f1d1d' : '#92400e';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(p.x, p.y, p.w, 6);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.strokeRect(p.x, p.y, p.w, p.h);
    // Rivets
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(p.x + 10, p.y + p.h / 2 + 2, 3, 0, Math.PI * 2);
    ctx.arc(p.x + p.w - 10, p.y + p.h / 2 + 2, 3, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Standard solid / bridge platform
  ctx.fillStyle = pal.body;
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = pal.top;
  ctx.fillRect(p.x, p.y, p.w, 8);
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(p.x, p.y, p.w, p.h);
}

function drawCoin(ctx: CanvasRenderingContext2D, c: Coin, time: number): void {
  const bobY = c.y + Math.sin(time * 4 + c.bobOffset) * 4;
  const spinScale = 0.5 + 0.5 * Math.abs(Math.cos(time * 4 + c.bobOffset));
  const isGolden = c.type === 'golden';
  const radius = isGolden ? 13 : 10;

  ctx.save();
  ctx.translate(c.x, bobY);

  if (isGolden) {
    // Halo glow
    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.scale(Math.max(0.28, spinScale), 1);
  ctx.fillStyle = isGolden ? '#fde047' : '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isGolden ? '#ca8a04' : '#b45309';
  ctx.stroke();

  ctx.fillStyle = isGolden ? '#fef9c3' : '#fde68a';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPowerUp(ctx: CanvasRenderingContext2D, pw: PowerUp, time: number): void {
  const y = pw.y + Math.sin(time * 3.5 + pw.bobOffset) * 5;
  const colors: Record<PowerUp['type'], { bg: string; label: string }> = {
    heart: { bg: '#f43f5e', label: '♥' },
    shield: { bg: '#0ea5e9', label: 'S' },
    magnet: { bg: '#a855f7', label: 'M' },
    lightning: { bg: '#eab308', label: '⚡' },
    double_jump: { bg: '#10b981', label: '↑↑' },
  };
  const cfg = colors[pw.type];

  ctx.save();
  ctx.translate(pw.x, y);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = cfg.bg;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 13px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.label, 0, 1);
  ctx.restore();
}

function drawObstacle(ctx: CanvasRenderingContext2D, obs: Obstacle, time: number): void {
  if (obs.type === 'spikes') {
    const count = Math.max(2, Math.floor(obs.w / 13));
    const step = obs.w / count;
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      ctx.moveTo(obs.x + i * step, obs.y + obs.h);
      ctx.lineTo(obs.x + i * step + step / 2, obs.y);
      ctx.lineTo(obs.x + (i + 1) * step, obs.y + obs.h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (obs.type === 'falling_ice' || obs.type === 'falling_rock') {
    const shakeX = obs.state === 'SHAKING' ? Math.sin(time * 55) * 3 : 0;
    ctx.save();
    ctx.translate(shakeX, 0);
    if (obs.type === 'falling_ice') {
      ctx.fillStyle = '#7dd3fc';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(obs.x, obs.y);
      ctx.lineTo(obs.x + obs.w, obs.y);
      ctx.lineTo(obs.x + obs.w / 2, obs.y + obs.h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(obs.x + obs.w / 2, obs.y + obs.h / 2, obs.w / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (obs.type === 'cactus') {
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 2;
    // Main trunk
    ctx.fillRect(obs.x + 8, obs.y, 14, obs.h);
    ctx.strokeRect(obs.x + 8, obs.y, 14, obs.h);
    // Arms
    ctx.fillRect(obs.x, obs.y + 14, 8, 8);
    ctx.fillRect(obs.x, obs.y + 6, 6, 12);
    ctx.fillRect(obs.x + 22, obs.y + 18, 8, 8);
    ctx.fillRect(obs.x + 24, obs.y + 10, 6, 12);
  } else if (obs.type === 'fire_trap') {
    // Metal nozzle base
    ctx.fillStyle = '#334155';
    ctx.fillRect(obs.x, obs.y + obs.h - 8, obs.w, 8);
    if (obs.active) {
      const flicker = Math.sin(time * 24) * 4;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(obs.x + 2, obs.y + obs.h - 8);
      ctx.lineTo(obs.x + obs.w / 2, obs.y - 8 + flicker);
      ctx.lineTo(obs.x + obs.w - 2, obs.y + obs.h - 8);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(obs.x + 8, obs.y + obs.h - 8);
      ctx.lineTo(obs.x + obs.w / 2, obs.y + 4 + flicker);
      ctx.lineTo(obs.x + obs.w - 8, obs.y + obs.h - 8);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  ctx.save();
  if (e.hurtTimer > 0 && Math.floor(e.hurtTimer * 25) % 2 === 0) {
    ctx.filter = 'brightness(2)';
  }

  if (e.type === 'slime' || e.type === 'ice_slime' || e.type === 'sand_slime') {
    const squish = Math.sin(e.phase * 1.5) * 2.5;
    const colorMap = {
      slime: '#22c55e',
      ice_slime: '#38bdf8',
      sand_slime: '#eab308',
    };
    ctx.fillStyle = colorMap[e.type];
    ctx.beginPath();
    ctx.ellipse(
      e.x + e.w / 2,
      e.y + e.h - (e.h - squish) / 2,
      e.w / 2 + squish * 0.6,
      (e.h - squish) / 2,
      0,
      Math.PI,
      0
    );
    ctx.lineTo(e.x + e.w, e.y + e.h);
    ctx.lineTo(e.x, e.y + e.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Eyes
    const eyeOffsetX = e.facing === 1 ? 5 : -5;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(e.x + e.w / 2 + eyeOffsetX - 5, e.y + 14, 4, 0, Math.PI * 2);
    ctx.arc(e.x + e.w / 2 + eyeOffsetX + 5, e.y + 14, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(e.x + e.w / 2 + eyeOffsetX - 4, e.y + 14, 2, 0, Math.PI * 2);
    ctx.arc(e.x + e.w / 2 + eyeOffsetX + 6, e.y + 14, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.type === 'mushroom') {
    // Stem
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(e.x + 8, e.y + 14, e.w - 16, e.h - 14);
    // Cap
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(e.x + e.w / 2, e.y + 16, e.w / 2, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    // Spots
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(e.x + 11, e.y + 9, 3.5, 0, Math.PI * 2);
    ctx.arc(e.x + 23, e.y + 10, 3, 0, Math.PI * 2);
    ctx.fill();
    // Angry eyes
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(e.x + 11, e.y + 19, 3, 4);
    ctx.fillRect(e.x + 20, e.y + 19, 3, 4);
  } else if (e.type === 'bat') {
    const flap = Math.sin(time * 16) * 8;
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;
    ctx.fillStyle = '#4c1d95';
    // Wings
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 22, cy - 8 + flap);
    ctx.lineTo(cx - 12, cy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 22, cy - 8 + flap);
    ctx.lineTo(cx + 12, cy + 8);
    ctx.closePath();
    ctx.fill();
    // Body
    ctx.fillStyle = '#2e1065';
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();
    // Red eyes
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(cx - 4, cy - 2, 2.5, 2.5);
    ctx.fillRect(cx + 2, cy - 2, 2.5, 2.5);
  } else if (e.type === 'fire_monster') {
    const pulse = Math.sin(time * 10) * 3;
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.roundRect(e.x + 4, e.y + 10, e.w - 8, e.h - 10, 8);
    ctx.fill();
    // Flame crest
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(e.x + 8, e.y + 12);
    ctx.lineTo(e.x + e.w / 2, e.y - 6 + pulse);
    ctx.lineTo(e.x + e.w - 8, e.y + 12);
    ctx.fill();
    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(e.x + 11, e.y + 20, 5, 5);
    ctx.fillRect(e.x + 24, e.y + 20, 5, 5);
  } else if (e.type === 'dragon') {
    drawDragonBoss(ctx, e, time);
  }

  ctx.restore();
}

function drawDragonBoss(ctx: CanvasRenderingContext2D, d: Enemy, time: number): void {
  const cx = d.x + d.w / 2;
  const cy = d.y + d.h / 2;
  const wingFlap = Math.sin(time * 9) * 18;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(d.facing, 1);

  // Wings
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(-56, -42 + wingFlap);
  ctx.lineTo(-34, 12);
  ctx.closePath();
  ctx.fill();

  // Tail
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-36, 18);
  ctx.quadraticCurveTo(-68, 28, -76, 4);
  ctx.stroke();

  // Main body
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.ellipse(0, 10, 44, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Belly armor
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.ellipse(6, 18, 30, 16, 0, 0, Math.PI);
  ctx.fill();

  // Head
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.roundRect(22, -26, 42, 32, 10);
  ctx.fill();

  // Horns
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(28, -24);
  ctx.lineTo(18, -44);
  ctx.lineTo(38, -24);
  ctx.fill();

  // Eye
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(46, -14, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(46, -16, 2, 4);

  // Weak spot crown indicator on top of head/back
  ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.beginPath();
  ctx.arc(10, -24, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawInteractable(
  ctx: CanvasRenderingContext2D,
  item: Interactable,
  engine: GameEngine,
  time: number
): void {
  if (item.type === 'checkpoint') {
    ctx.fillStyle = '#475569';
    ctx.fillRect(item.x + 6, item.y, 6, item.h);
    ctx.fillStyle = item.activated ? '#10b981' : '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(item.x + 12, item.y + 4);
    ctx.lineTo(item.x + 38, item.y + 15);
    ctx.lineTo(item.x + 12, item.y + 26);
    ctx.closePath();
    ctx.fill();
  } else if (item.type === 'chest') {
    ctx.fillStyle = '#92400e';
    ctx.fillRect(item.x, item.y + 12, item.w, item.h - 12);
    ctx.fillStyle = item.activated ? '#b45309' : '#d97706';
    ctx.fillRect(item.x - 2, item.y + (item.activated ? 2 : 6), item.w + 4, 12);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(item.x, item.y + 12, item.w, item.h - 12);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(item.x + item.w / 2 - 4, item.y + 16, 8, 8);
  } else if (item.type === 'key' && !item.activated) {
    const ky = item.y + Math.sin(time * 4) * 5;
    ctx.save();
    ctx.translate(item.x + item.w / 2, ky + item.h / 2);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(15, 0);
    ctx.moveTo(10, 0);
    ctx.lineTo(10, 6);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 6);
    ctx.stroke();
    ctx.restore();
  } else if (item.type === 'secret_door' && !item.activated) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(item.x, item.y, item.w, item.h);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.strokeRect(item.x, item.y, item.w, item.h);
    // Keyhole
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(item.x + item.w / 2, item.y + item.h / 2 - 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(item.x + item.w / 2 - 3, item.y + item.h / 2, 6, 12);
  } else if (item.type === 'gate') {
    const enoughCoins = engine.levelCoins >= engine.level.requiredCoinsForGate;
    const hasKey = !engine.level.requiresKeyForGate || engine.player.hasKey;
    const unlocked = enoughCoins && hasKey;

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(item.x, item.y, item.w, item.h, [28, 28, 0, 0]);
    ctx.fill();
    ctx.fillStyle = unlocked ? '#10b981' : '#1e293b';
    ctx.beginPath();
    ctx.roundRect(item.x + 8, item.y + 10, item.w - 16, item.h - 10, [22, 22, 0, 0]);
    ctx.fill();

    // Requirement label above gate
    ctx.font = '700 12px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = unlocked ? '#6ee7b7' : '#fbbf24';
    const label = unlocked
      ? 'OPEN!'
      : !hasKey
      ? 'KEY REQUIRED'
      : `${engine.levelCoins}/${engine.level.requiredCoinsForGate} COINS`;
    ctx.fillText(label, item.x + item.w / 2, item.y - 10);
  } else if (item.type === 'golden_fish') {
    const dragon = engine.level.enemies.find((e) => e.type === 'dragon');
    const locked = Boolean(dragon && dragon.alive);
    const fy = item.y + Math.sin(time * 3.5) * 6;

    // Pedestal
    ctx.fillStyle = '#475569';
    ctx.fillRect(item.x + 4, item.y + 42, item.w - 8, 34);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(item.x, item.y + 38, item.w, 6);

    // Golden Fish statue
    ctx.save();
    ctx.translate(item.x + item.w / 2, fy + 16);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tail fin
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(27, -10);
    ctx.lineTo(27, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-8, -3, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (locked) {
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(item.x + item.w / 2, item.y + 20, 34, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawMilo(
  ctx: CanvasRenderingContext2D,
  pl: GameEngine['player'],
  skin: CatSkin,
  time: number
): void {
  if (pl.invulnTimer > 0 && Math.floor(pl.invulnTimer * 20) % 2 === 0) {
    ctx.save();
    ctx.globalAlpha = 0.45;
  } else {
    ctx.save();
  }

  const cx = pl.x + pl.w / 2;
  const cy = pl.y + pl.h / 2;

  // Magnet aura
  if (pl.magnetTimer > 0) {
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 26 + Math.sin(time * 8) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Shield bubble
  if (pl.shieldTimer > 0) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.translate(cx, cy);
  if (pl.spinAngle > 0) {
    ctx.rotate(pl.spinAngle * pl.facing);
  }
  ctx.scale(pl.facing, 1);

  const runSwing = pl.onGround && Math.abs(pl.vx) > 20 ? Math.sin(pl.runAnimTime) * 5 : 0;
  const tailWag = Math.sin(time * 7) * 5;

  // Tail
  ctx.strokeStyle = skin.bodyColor;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, 8);
  ctx.quadraticCurveTo(-22, 4 + tailWag, -20, -8 + tailWag);
  ctx.stroke();

  // Paws / Legs
  ctx.fillStyle = skin.bellyColor;
  ctx.beginPath();
  ctx.arc(-6 + runSwing, 15, 4.5, 0, Math.PI * 2);
  ctx.arc(6 - runSwing, 15, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Torso
  ctx.fillStyle = skin.bodyColor;
  ctx.beginPath();
  ctx.roundRect(-12, -2, 24, 17, 8);
  ctx.fill();

  // Belly patch
  ctx.fillStyle = skin.bellyColor;
  ctx.beginPath();
  ctx.ellipse(2, 7, 7, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Adventurer Scarf fluttering behind
  ctx.fillStyle = skin.scarfColor;
  ctx.fillRect(-12, -3, 24, 5);
  ctx.beginPath();
  ctx.moveTo(-11, -1);
  ctx.lineTo(-22 - Math.abs(pl.vx) * 0.02, 2 + Math.sin(time * 14) * 2);
  ctx.lineTo(-18, 7);
  ctx.closePath();
  ctx.fill();

  // Head
  ctx.fillStyle = skin.bodyColor;
  ctx.beginPath();
  ctx.arc(0, -10, 12, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  ctx.beginPath();
  ctx.moveTo(-10, -16);
  ctx.lineTo(-11, -27);
  ctx.lineTo(-3, -20);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(3, -20);
  ctx.lineTo(11, -27);
  ctx.lineTo(10, -16);
  ctx.closePath();
  ctx.fill();

  // Ear inners
  ctx.fillStyle = skin.earInnerColor;
  ctx.beginPath();
  ctx.moveTo(-9, -18);
  ctx.lineTo(-10, -24);
  ctx.lineTo(-5, -20);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(5, -20);
  ctx.lineTo(10, -24);
  ctx.lineTo(9, -18);
  ctx.closePath();
  ctx.fill();

  // Forehead stripes
  ctx.fillStyle = skin.stripeColor;
  ctx.fillRect(-2, -21, 2, 4);
  ctx.fillRect(2, -21, 2, 4);

  // Cute Eyes (blink occasionally)
  const isBlinking = Math.sin(time * 1.9) > 0.97;
  ctx.fillStyle = skin.eyeColor;
  if (isBlinking) {
    ctx.fillRect(-5, -11, 4, 1.5);
    ctx.fillRect(4, -11, 4, 1.5);
  } else {
    ctx.beginPath();
    ctx.arc(-3, -11, 2.3, 0, Math.PI * 2);
    ctx.arc(6, -11, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-3.5, -12.5, 1.2, 1.2);
    ctx.fillRect(5.5, -12.5, 1.2, 1.2);
  }

  // Nose & Whiskers
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(3, -7, 1.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(7, -8);
  ctx.lineTo(14, -9);
  ctx.moveTo(7, -6);
  ctx.lineTo(14, -5);
  ctx.stroke();

  ctx.restore();
}

function drawCaveDarkness(
  ctx: CanvasRenderingContext2D,
  engine: GameEngine,
  cameraX: number
): void {
  const px = engine.player.x + engine.player.w / 2 - cameraX;
  const py = engine.player.y + engine.player.h / 2;

  ctx.save();
  const lantern = ctx.createRadialGradient(px, py, 75, px, py, 275);
  lantern.addColorStop(0, 'rgba(9, 13, 26, 0)');
  lantern.addColorStop(0.55, 'rgba(9, 13, 26, 0.35)');
  lantern.addColorStop(1, 'rgba(9, 13, 26, 0.86)');

  ctx.fillStyle = lantern;
  ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);
  ctx.restore();
}
