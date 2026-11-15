import { createLevels } from './levels';
import { soundManager } from './sound';
import {
  Enemy,
  FloatingText,
  HudSnapshot,
  LevelDefinition,
  Particle,
  PlayerState,
  Projectile,
} from './types';

export interface InputState {
  left: boolean;
  right: boolean;
  jumpPressed: boolean; // edge-triggered per press
  jumpHeld: boolean;
  boost: boolean;
}

export interface EngineCallbacks {
  onLevelComplete: (summary: {
    levelId: number;
    levelName: string;
    score: number;
    levelCoins: number;
    hasNextLevel: boolean;
  }) => void;
  onGameOver: (summary: {
    score: number;
    totalCoins: number;
    levelId: number;
  }) => void;
  onVictory: (summary: {
    score: number;
    totalCoins: number;
    levelsCompleted: number;
  }) => void;
  onCoinBanked: (amount: number) => void;
}

const GRAVITY = 1480;
const JUMP_FORCE = -565;
const DOUBLE_JUMP_FORCE = -525;
const BASE_MOVE_SPEED = 265;
const BOOST_MOVE_SPEED = 395;
const MAX_FALL_SPEED = 780;

export class GameEngine {
  public levels: LevelDefinition[];
  public levelIndex = 0;
  public level!: LevelDefinition;
  public player!: PlayerState;
  public projectiles: Projectile[] = [];
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];
  public cameraX = 0;
  public time = 0;
  public score = 0;
  public levelCoins = 0;
  public runTotalCoins = 0;
  public checkpointSaved = false;
  public secretFound = false;
  public screenShake = 0;

  private callbacks: EngineCallbacks;
  private finished = false;
  private ambientTimer = 0;

  constructor(callbacks: EngineCallbacks) {
    this.callbacks = callbacks;
    this.levels = createLevels();
    this.loadLevel(0, true);
  }

  public loadLevel(index: number, resetScoreAndLives: boolean): void {
    this.levels = createLevels();
    this.levelIndex = Math.max(0, Math.min(this.levels.length - 1, index));
    this.level = this.levels[this.levelIndex];
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.finished = false;
    this.levelCoins = 0;
    this.checkpointSaved = false;
    this.secretFound = false;
    this.screenShake = 0;

    if (resetScoreAndLives) {
      this.score = 0;
      this.runTotalCoins = 0;
    }

    const prevLives = this.player ? this.player.lives : 3;
    this.player = {
      x: this.level.spawnX,
      y: this.level.spawnY,
      w: 34,
      h: 36,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      onIce: false,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      jumpsUsed: 0,
      maxJumps: 2,
      hp: 100,
      maxHp: 100,
      lives: resetScoreAndLives ? 3 : Math.max(1, prevLives),
      maxLives: 5,
      invulnTimer: 0,
      respawnX: this.level.spawnX,
      respawnY: this.level.spawnY,
      isBoosting: false,
      runAnimTime: 0,
      spinAngle: 0,
      hasKey: false,
      shieldTimer: 0,
      magnetTimer: 0,
      lightningTimer: 0,
      doubleJumpTimer: 0,
    };

    this.cameraX = 0;
    soundManager.startMusic(this.level.biome);
  }

  public getHudSnapshot(): HudSnapshot {
    const dragon = this.level.enemies.find((e) => e.type === 'dragon');
    return {
      hp: Math.max(0, Math.round(this.player.hp)),
      maxHp: this.player.maxHp,
      lives: this.player.lives,
      score: this.score,
      levelCoins: this.levelCoins,
      totalCoinsInLevel: this.level.coins.length,
      requiredCoinsForGate: this.level.requiredCoinsForGate,
      requiresKey: this.level.requiresKeyForGate,
      hasKey: this.player.hasKey,
      levelId: this.level.id,
      levelName: this.level.name,
      difficulty: this.level.difficulty,
      shieldTimer: Math.max(0, this.player.shieldTimer),
      magnetTimer: Math.max(0, this.player.magnetTimer),
      lightningTimer: Math.max(0, this.player.lightningTimer),
      doubleJumpTimer: Math.max(0, this.player.doubleJumpTimer),
      bossName: dragon && dragon.alive ? 'Dragon Treasure Guardian' : undefined,
      bossHp: dragon && dragon.alive ? dragon.hp : undefined,
      bossMaxHp: dragon && dragon.alive ? dragon.maxHp : undefined,
      checkpointSaved: this.checkpointSaved,
      secretFound: this.secretFound,
    };
  }

  public update(dtRaw: number, input: InputState): void {
    if (this.finished) return;
    const dt = Math.min(dtRaw, 0.033);
    this.time += dt;
    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 28);
    }

    this.updatePlatforms(dt);
    this.updatePlayer(dt, input);
    this.updateCoins(dt);
    this.updatePowerUps(dt);
    this.updateObstacles(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateInteractables();
    this.updateParticles(dt);
    this.updateAmbientParticles(dt);

    // Smooth camera follow
    const targetCam = Math.max(
      0,
      Math.min(this.level.width - 960, this.player.x - 960 * 0.36)
    );
    this.cameraX += (targetCam - this.cameraX) * Math.min(1, dt * 8.5);
  }

  private updatePlatforms(dt: number): void {
    for (const p of this.level.platforms) {
      if (p.type === 'moving' && p.originX !== undefined && p.originY !== undefined) {
        const prevX = p.x;
        const prevY = p.y;
        p.phase = (p.phase ?? 0) + dt * (p.speed ?? 1.5);
        const factor = (Math.sin(p.phase) + 1) * 0.5;
        p.x = p.originX + (p.moveX ?? 0) * factor;
        p.y = p.originY + (p.moveY ?? 0) * factor;
        p.dx = p.x - prevX;
        p.dy = p.y - prevY;
      }
      if (p.type === 'secret_wall' && !p.revealed) {
        const dist = Math.hypot(
          this.player.x + this.player.w / 2 - (p.x + p.w / 2),
          this.player.y + this.player.h / 2 - (p.y + p.h / 2)
        );
        if (dist < 75) {
          p.revealed = true;
          this.secretFound = true;
          this.addFloatingText(p.x, p.y - 10, 'SECRET PATH!', '#38bdf8');
          this.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#38bdf8', 16);
          soundManager.playDoorOpen();
        }
      }
    }
  }

  private updatePlayer(dt: number, input: InputState): void {
    const pl = this.player;

    // Power-up timers
    if (pl.invulnTimer > 0) pl.invulnTimer = Math.max(0, pl.invulnTimer - dt);
    if (pl.shieldTimer > 0) pl.shieldTimer = Math.max(0, pl.shieldTimer - dt);
    if (pl.magnetTimer > 0) pl.magnetTimer = Math.max(0, pl.magnetTimer - dt);
    if (pl.lightningTimer > 0) pl.lightningTimer = Math.max(0, pl.lightningTimer - dt);
    if (pl.doubleJumpTimer > 0) {
      pl.doubleJumpTimer = Math.max(0, pl.doubleJumpTimer - dt);
      pl.maxJumps = 3; // Power-up upgrades native double jump to triple jump!
    } else {
      pl.maxJumps = 2;
    }

    // Horizontal movement
    const lightningMult = pl.lightningTimer > 0 ? 1.32 : 1;
    const baseSpeed = (input.boost ? BOOST_MOVE_SPEED : BASE_MOVE_SPEED) * lightningMult;
    pl.isBoosting = input.boost || pl.lightningTimer > 0;

    let moveDir = 0;
    if (input.left) moveDir -= 1;
    if (input.right) moveDir += 1;

    if (moveDir !== 0) {
      pl.facing = moveDir > 0 ? 1 : -1;
    }

    const targetVx = moveDir * baseSpeed;
    const accel = pl.onGround ? (pl.onIce ? 5.2 : 22) : 14;
    const decel = pl.onGround ? (pl.onIce ? 1.6 : 18) : 6;

    if (moveDir !== 0) {
      pl.vx += (targetVx - pl.vx) * Math.min(1, accel * dt);
      if (pl.onGround) {
        pl.runAnimTime += dt * (pl.isBoosting ? 14 : 9);
      }
    } else {
      pl.vx += (0 - pl.vx) * Math.min(1, decel * dt);
      if (Math.abs(pl.vx) < 4) pl.vx = 0;
    }

    // Speed boost dust trail
    if (pl.isBoosting && Math.abs(pl.vx) > 280 && pl.onGround && Math.random() < 0.35) {
      this.particles.push({
        x: pl.x + (pl.facing === 1 ? 0 : pl.w),
        y: pl.y + pl.h - 4,
        vx: -pl.facing * (30 + Math.random() * 40),
        vy: -15 - Math.random() * 25,
        size: 3 + Math.random() * 3,
        color: pl.lightningTimer > 0 ? '#fde047' : '#cbd5e1',
        alpha: 0.7,
        life: 0.25,
        maxLife: 0.25,
      });
    }

    // Jump buffering & coyote time
    if (input.jumpPressed) {
      pl.jumpBufferTimer = 0.12;
    } else if (pl.jumpBufferTimer > 0) {
      pl.jumpBufferTimer = Math.max(0, pl.jumpBufferTimer - dt);
    }

    if (pl.onGround) {
      pl.coyoteTimer = 0.11;
      pl.jumpsUsed = 0;
      pl.spinAngle = 0;
    } else if (pl.coyoteTimer > 0) {
      pl.coyoteTimer = Math.max(0, pl.coyoteTimer - dt);
    }

    // Execute jump or double/triple jump
    if (pl.jumpBufferTimer > 0) {
      if (pl.coyoteTimer > 0) {
        pl.vy = JUMP_FORCE;
        pl.onGround = false;
        pl.coyoteTimer = 0;
        pl.jumpBufferTimer = 0;
        pl.jumpsUsed = 1;
        soundManager.playJump();
        this.spawnBurst(pl.x + pl.w / 2, pl.y + pl.h, '#e2e8f0', 6);
      } else if (pl.jumpsUsed < pl.maxJumps) {
        pl.vy = DOUBLE_JUMP_FORCE;
        pl.jumpBufferTimer = 0;
        pl.jumpsUsed += 1;
        pl.spinAngle = 0.01; // triggers flip animation
        soundManager.playDoubleJump();
        this.spawnBurst(
          pl.x + pl.w / 2,
          pl.y + pl.h,
          pl.doubleJumpTimer > 0 ? '#38bdf8' : '#fef08a',
          10
        );
      }
    }

    // Variable jump height when releasing jump early
    if (!input.jumpHeld && pl.vy < -220) {
      pl.vy += GRAVITY * 1.4 * dt;
    }

    // Spin decay during double jump
    if (pl.spinAngle > 0 && !pl.onGround) {
      pl.spinAngle += dt * 16;
      if (pl.spinAngle >= Math.PI * 2) {
        pl.spinAngle = 0;
      }
    }

    // Gravity
    pl.vy = Math.min(MAX_FALL_SPEED, pl.vy + GRAVITY * dt);

    // Move horizontally & resolve collisions
    const prevBottom = pl.y + pl.h;
    pl.x += pl.vx * dt;
    pl.x = Math.max(0, Math.min(this.level.width - pl.w, pl.x));

    // Secret doors block until key collected
    for (const inter of this.level.interactables) {
      if (inter.type === 'secret_door' && !inter.activated) {
        if (this.rectsOverlap(pl.x, pl.y, pl.w, pl.h, inter.x, inter.y, inter.w, inter.h)) {
          if (pl.hasKey) {
            inter.activated = true;
            this.secretFound = true;
            this.addFloatingText(inter.x, inter.y - 12, 'DOOR UNLOCKED!', '#fbbf24');
            this.spawnBurst(inter.x + inter.w / 2, inter.y + inter.h / 2, '#fbbf24', 20);
            soundManager.playDoorOpen();
          } else {
            if (pl.vx > 0) pl.x = inter.x - pl.w;
            else if (pl.vx < 0) pl.x = inter.x + inter.w;
            pl.vx = 0;
            this.addFloatingText(inter.x - 10, inter.y - 14, 'NEED KEY!', '#f87171');
          }
        }
      }
    }

    for (const p of this.level.platforms) {
      if (p.type === 'secret_wall') continue; // Passable secret wall!
      const moveTol = p.type === 'moving' ? Math.abs(p.dy ?? 0) + 18 : 12;
      if (prevBottom <= p.y + moveTol) continue; // Standing above or landing on top of platform
      if (this.rectsOverlap(pl.x, pl.y, pl.w, pl.h, p.x, p.y, p.w, p.h)) {
        if (pl.vx > 0) pl.x = p.x - pl.w;
        else if (pl.vx < 0) pl.x = p.x + p.w;
        pl.vx = 0;
      }
    }

    // Move vertically & resolve collisions
    pl.y += pl.vy * dt;
    pl.onGround = false;
    pl.onIce = false;

    for (const p of this.level.platforms) {
      if (p.type === 'secret_wall') continue;
      const moveTol = p.type === 'moving' ? Math.abs(p.dy ?? 0) + 22 : 18;
      if (this.rectsOverlap(pl.x, pl.y, pl.w, pl.h, p.x, p.y, p.w, p.h)) {
        if (pl.vy >= 0 && prevBottom <= p.y + moveTol) {
          pl.y = p.y - pl.h;
          pl.vy = 0;
          pl.onGround = true;
          pl.onIce = p.type === 'ice';
          if (p.type === 'moving' && p.dx) {
            pl.x += p.dx;
          }
        } else if (pl.vy < 0 && pl.y >= p.y + p.h - 18) {
          pl.y = p.y + p.h;
          pl.vy = 0;
        }
      }
    }

    // Pitfall check
    if (pl.y > this.level.height + 60) {
      this.loseLife('FELL INTO GAP!');
    }
  }

  private updateCoins(dt: number): void {
    const pl = this.player;
    const pcx = pl.x + pl.w / 2;
    const pcy = pl.y + pl.h / 2;

    for (const c of this.level.coins) {
      if (c.collected) continue;

      // Magnet power-up pulls coins toward Milo
      if (pl.magnetTimer > 0) {
        const dx = pcx - c.x;
        const dy = pcy - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 220 && dist > 1) {
          const pullSpeed = 420;
          c.x += (dx / dist) * pullSpeed * dt;
          c.y += (dy / dist) * pullSpeed * dt;
        }
      }

      const dist = Math.hypot(pcx - c.x, pcy - c.y);
      if (dist < 28) {
        c.collected = true;
        const isGolden = c.type === 'golden';
        const pts = isGolden ? 50 : 10;
        this.score += pts;
        this.levelCoins += 1;
        this.runTotalCoins += 1;
        this.callbacks.onCoinBanked(isGolden ? 3 : 1);
        soundManager.playCoin(isGolden);
        this.addFloatingText(c.x, c.y - 12, `+${pts}`, isGolden ? '#fde047' : '#fbbf24');
        this.spawnBurst(c.x, c.y, isGolden ? '#fde047' : '#fbbf24', isGolden ? 14 : 8);
      }
    }
  }

  private updatePowerUps(dt: number): void {
    const pl = this.player;
    const pcx = pl.x + pl.w / 2;
    const pcy = pl.y + pl.h / 2;

    for (const p of this.level.powerUps) {
      if (p.collected) continue;
      p.bobOffset += dt * 3;
      const dist = Math.hypot(pcx - p.x, pcy - p.y);
      if (dist < 32) {
        p.collected = true;
        soundManager.playPowerUp();
        this.score += 40;
        switch (p.type) {
          case 'heart':
            if (pl.lives < pl.maxLives) {
              pl.lives += 1;
              this.addFloatingText(p.x, p.y - 14, '+1 LIFE!', '#fb7185');
            }
            pl.hp = Math.min(pl.maxHp, pl.hp + 40);
            this.spawnBurst(p.x, p.y, '#fb7185', 14);
            break;
          case 'shield':
            pl.shieldTimer = 10;
            this.addFloatingText(p.x, p.y - 14, 'SHIELD 10s', '#38bdf8');
            this.spawnBurst(p.x, p.y, '#38bdf8', 14);
            break;
          case 'magnet':
            pl.magnetTimer = 12;
            this.addFloatingText(p.x, p.y - 14, 'MAGNET 12s', '#c084fc');
            this.spawnBurst(p.x, p.y, '#c084fc', 14);
            break;
          case 'lightning':
            pl.lightningTimer = 10;
            this.addFloatingText(p.x, p.y - 14, 'SPEED BOOST!', '#fde047');
            this.spawnBurst(p.x, p.y, '#fde047', 14);
            break;
          case 'double_jump':
            pl.doubleJumpTimer = 14;
            this.addFloatingText(p.x, p.y - 14, 'TRIPLE JUMP!', '#34d399');
            this.spawnBurst(p.x, p.y, '#34d399', 14);
            break;
        }
      }
    }
  }

  private updateObstacles(dt: number): void {
    const pl = this.player;

    for (const obs of this.level.obstacles) {
      if (obs.type === 'falling_ice' || obs.type === 'falling_rock') {
        if (obs.state === 'IDLE') {
          const horizDist = Math.abs(pl.x + pl.w / 2 - (obs.x + obs.w / 2));
          if (horizDist < 95 && pl.y > obs.y) {
            obs.state = 'SHAKING';
            obs.timer = 0.45;
          }
        } else if (obs.state === 'SHAKING') {
          obs.timer -= dt;
          if (obs.timer <= 0) {
            obs.state = 'FALLING';
            obs.vy = 60;
          }
        } else if (obs.state === 'FALLING') {
          obs.vy = Math.min(680, obs.vy + 1100 * dt);
          obs.y += obs.vy * dt;
          if (obs.y > this.level.height + 60) {
            obs.state = 'FALLEN';
            obs.timer = 2.6;
          }
        } else if (obs.state === 'FALLEN') {
          // Respawn falling block after delay so hazards stay active
          obs.timer -= dt;
          if (obs.timer <= 0) {
            obs.y = obs.originY;
            obs.vy = 0;
            obs.state = 'IDLE';
          }
        }
      } else if (obs.type === 'fire_trap') {
        // Cycles active 1.6s on, 1.4s off
        obs.timer += dt;
        const cycle = obs.timer % 3.0;
        obs.active = cycle < 1.6;
      }

      if (obs.state === 'FALLEN') continue;
      if (obs.type === 'fire_trap' && !obs.active) continue;

      if (this.rectsOverlap(pl.x + 4, pl.y + 4, pl.w - 8, pl.h - 4, obs.x + 4, obs.y + 4, obs.w - 8, obs.h - 4)) {
        this.damagePlayer(obs.damage, obs.x + obs.w / 2);
      }
    }
  }

  private updateEnemies(dt: number): void {
    const pl = this.player;

    for (const e of this.level.enemies) {
      if (!e.alive) continue;
      if (e.hurtTimer > 0) e.hurtTimer = Math.max(0, e.hurtTimer - dt);
      e.phase += dt * 4;

      if (e.type === 'dragon') {
        this.updateDragonBoss(e, dt);
      } else if (e.type === 'bat') {
        e.x += e.vx * dt;
        if (e.x < e.patrolMinX) {
          e.x = e.patrolMinX;
          e.vx = Math.abs(e.vx);
        } else if (e.x + e.w > e.patrolMaxX) {
          e.x = e.patrolMaxX - e.w;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = e.vx >= 0 ? 1 : -1;
        // Swoop gently toward player when close
        const distToPlayer = Math.abs(pl.x - e.x);
        const swoopOffset = distToPlayer < 180 ? Math.sin(e.phase * 1.4) * 34 : Math.sin(e.phase) * 22;
        e.y = e.originY + swoopOffset;
      } else {
        // Ground patrol enemies (slime, mushroom, ice_slime, sand_slime, fire_monster)
        e.x += e.vx * dt;
        if (e.x < e.patrolMinX) {
          e.x = e.patrolMinX;
          e.vx = Math.abs(e.vx);
        } else if (e.x + e.w > e.patrolMaxX) {
          e.x = e.patrolMaxX - e.w;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = e.vx >= 0 ? 1 : -1;

        if (e.type === 'fire_monster') {
          e.shootTimer -= dt;
          if (e.shootTimer <= 0) {
            e.shootTimer = 2.4;
            const dist = Math.abs(pl.x - e.x);
            if (dist < 460) {
              const dir = pl.x < e.x ? -1 : 1;
              e.facing = dir;
              this.projectiles.push({
                id: `proj_${Math.random()}`,
                x: e.x + e.w / 2,
                y: e.y + 14,
                vx: dir * 240,
                vy: -30,
                radius: 8,
                damage: 20,
                kind: 'fireball',
                life: 2.5,
              });
              soundManager.playFireball();
            }
          }
        }
      }

      // Player vs Enemy collision
      if (this.rectsOverlap(pl.x + 2, pl.y + 2, pl.w - 4, pl.h - 2, e.x + 4, e.y + 4, e.w - 8, e.h - 6)) {
        const playerBottom = pl.y + pl.h;
        const stompThreshold = e.type === 'dragon' ? e.y + 42 : e.y + e.h * 0.55;
        const isStomping = pl.vy > 0 && playerBottom <= stompThreshold;

        if (isStomping) {
          pl.vy = e.type === 'dragon' ? -510 : -400;
          pl.jumpsUsed = 1; // give 1 air jump back after stomp!
          pl.invulnTimer = Math.max(pl.invulnTimer, 0.35);
          e.hp -= 1;
          e.hurtTimer = 0.25;
          soundManager.playStomp();

          if (e.hp <= 0) {
            e.alive = false;
            const pts = e.type === 'dragon' ? 500 : e.type === 'fire_monster' ? 80 : 40;
            this.score += pts;
            this.spawnBurst(e.x + e.w / 2, e.y + e.h / 2, e.type === 'dragon' ? '#fbbf24' : '#f87171', e.type === 'dragon' ? 36 : 16);
            this.addFloatingText(e.x + e.w / 2, e.y - 10, e.type === 'dragon' ? 'DRAGON DEFEATED! +500' : `+${pts}`, '#fde047');
            if (e.type === 'dragon') {
              this.screenShake = 12;
              soundManager.playDragonRoar();
            }
          } else {
            this.spawnBurst(e.x + e.w / 2, e.y + 10, '#fb923c', 12);
            this.addFloatingText(
              e.x + e.w / 2,
              e.y - 10,
              e.type === 'dragon' ? `HIT! (${e.hp}/${e.maxHp})` : 'STOMP!',
              '#fb923c'
            );
            if (e.type === 'dragon') {
              this.screenShake = 6;
              soundManager.playDragonRoar();
            }
          }
        } else {
          this.damagePlayer(e.damage, e.x + e.w / 2);
        }
      }
    }
  }

  private updateDragonBoss(dragon: Enemy, dt: number): void {
    const pl = this.player;
    // Activate boss only when player enters arena
    if (pl.x < 1820) {
      dragon.y = dragon.originY + Math.sin(dragon.phase) * 18;
      return;
    }

    dragon.bossTimer = (dragon.bossTimer ?? 2.0) - dt;
    dragon.facing = pl.x < dragon.x + dragon.w / 2 ? -1 : 1;

    if (dragon.bossState === 'PATROL') {
      dragon.x += dragon.vx * dt;
      if (dragon.x < dragon.patrolMinX) {
        dragon.x = dragon.patrolMinX;
        dragon.vx = Math.abs(dragon.vx);
      } else if (dragon.x + dragon.w > dragon.patrolMaxX) {
        dragon.x = dragon.patrolMaxX - dragon.w;
        dragon.vx = -Math.abs(dragon.vx);
      }
      dragon.y = 185 + Math.sin(dragon.phase * 1.1) * 32;

      if (dragon.bossTimer <= 0) {
        dragon.bossState = 'FIRE_VOLLEY';
        dragon.bossTimer = 1.6;
        // Shoot 3 spread fireballs toward Milo
        const mouthX = dragon.facing === -1 ? dragon.x + 12 : dragon.x + dragon.w - 12;
        const mouthY = dragon.y + 42;
        const dx = pl.x + pl.w / 2 - mouthX;
        const dy = pl.y + pl.h / 2 - mouthY;
        const baseAngle = Math.atan2(dy, dx);
        const angles = [-0.22, 0, 0.22];
        for (const a of angles) {
          this.projectiles.push({
            id: `dproj_${Math.random()}`,
            x: mouthX,
            y: mouthY,
            vx: Math.cos(baseAngle + a) * 290,
            vy: Math.sin(baseAngle + a) * 290,
            radius: 10,
            damage: 25,
            kind: 'dragon_fire',
            life: 3.2,
          });
        }
        soundManager.playDragonRoar();
      }
    } else if (dragon.bossState === 'FIRE_VOLLEY') {
      dragon.y = 195 + Math.sin(dragon.phase * 2) * 14;
      if (dragon.bossTimer <= 0) {
        dragon.bossState = 'SWOOP';
        dragon.bossTimer = 2.4;
      }
    } else if (dragon.bossState === 'SWOOP') {
      // Swoop down to mid-arena so Milo can stomp its head easily
      const targetY = 325;
      dragon.y += (targetY - dragon.y) * Math.min(1, dt * 3.2);
      dragon.x += dragon.facing * 175 * dt;
      dragon.x = Math.max(dragon.patrolMinX, Math.min(dragon.patrolMaxX - dragon.w, dragon.x));
      if (dragon.bossTimer <= 0) {
        dragon.bossState = 'PATROL';
        dragon.bossTimer = 2.6;
      }
    }
  }

  private updateProjectiles(dt: number): void {
    const pl = this.player;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;

      if (Math.random() < 0.5) {
        this.particles.push({
          x: pr.x,
          y: pr.y,
          vx: (Math.random() - 0.5) * 30,
          vy: -20 - Math.random() * 20,
          size: pr.radius * 0.65,
          color: pr.kind === 'dragon_fire' ? '#f97316' : '#fb923c',
          alpha: 0.75,
          life: 0.22,
          maxLife: 0.22,
        });
      }

      const dist = Math.hypot(pl.x + pl.w / 2 - pr.x, pl.y + pl.h / 2 - pr.y);
      if (dist < pr.radius + 14) {
        this.damagePlayer(pr.damage, pr.x);
        this.projectiles.splice(i, 1);
        continue;
      }

      if (pr.life <= 0 || pr.x < 0 || pr.x > this.level.width) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateInteractables(): void {
    const pl = this.player;

    for (const item of this.level.interactables) {
      if (!this.rectsOverlap(pl.x, pl.y, pl.w, pl.h, item.x, item.y, item.w, item.h)) {
        continue;
      }

      if (item.type === 'checkpoint' && !item.activated) {
        item.activated = true;
        pl.respawnX = item.x;
        pl.respawnY = item.y - 4;
        this.checkpointSaved = true;
        soundManager.playCheckpoint();
        this.addFloatingText(item.x + 15, item.y - 16, 'CHECKPOINT SAVED!', '#34d399');
        this.spawnBurst(item.x + item.w / 2, item.y + 10, '#34d399', 18);
      } else if (item.type === 'key' && !item.activated) {
        item.activated = true;
        pl.hasKey = true;
        this.score += 100;
        soundManager.playKey();
        this.addFloatingText(item.x, item.y - 16, 'TREASURE KEY FOUND!', '#fde047');
        this.spawnBurst(item.x + item.w / 2, item.y + item.h / 2, '#fde047', 20);
      } else if (item.type === 'chest' && !item.activated) {
        item.activated = true;
        this.score += 150;
        this.levelCoins += 5;
        this.runTotalCoins += 5;
        this.callbacks.onCoinBanked(10);
        pl.hp = Math.min(pl.maxHp, pl.hp + 30);
        soundManager.playChest();
        this.addFloatingText(item.x + 15, item.y - 16, 'CHEST +150 & 5 COINS!', '#fbbf24');
        this.spawnBurst(item.x + item.w / 2, item.y + item.h / 2, '#fbbf24', 24);
      } else if (item.type === 'gate') {
        const enoughCoins = this.levelCoins >= this.level.requiredCoinsForGate;
        const hasKey = !this.level.requiresKeyForGate || pl.hasKey;

        if (enoughCoins && hasKey) {
          this.finished = true;
          this.score += 200;
          soundManager.stopMusic();
          soundManager.playLevelComplete();
          this.callbacks.onLevelComplete({
            levelId: this.level.id,
            levelName: this.level.name,
            score: this.score,
            levelCoins: this.levelCoins,
            hasNextLevel: this.levelIndex < this.levels.length - 1,
          });
        } else if (Math.floor(this.time * 2) % 2 === 0 && this.floatingTexts.length < 3) {
          const msg = !hasKey
            ? 'FIND THE KEY!'
            : `NEED ${this.level.requiredCoinsForGate - this.levelCoins} MORE COINS`;
          this.addFloatingText(item.x + 20, item.y - 18, msg, '#fbbf24');
        }
      } else if (item.type === 'golden_fish') {
        const dragon = this.level.enemies.find((e) => e.type === 'dragon');
        if (dragon && dragon.alive) {
          if (this.floatingTexts.length < 2) {
            this.addFloatingText(item.x, item.y - 16, 'DEFEAT THE DRAGON FIRST!', '#f87171');
          }
        } else if (!item.activated) {
          item.activated = true;
          this.finished = true;
          this.score += 1000;
          soundManager.stopMusic();
          soundManager.playVictory();
          this.callbacks.onVictory({
            score: this.score,
            totalCoins: this.runTotalCoins,
            levelsCompleted: 5,
          });
        }
      }
    }
  }

  private damagePlayer(amount: number, sourceX: number): void {
    const pl = this.player;
    if (pl.invulnTimer > 0 || this.finished) return;

    if (pl.shieldTimer > 0) {
      pl.shieldTimer = 0;
      pl.invulnTimer = 1.0;
      pl.vy = -260;
      pl.vx = pl.x + pl.w / 2 < sourceX ? -240 : 240;
      soundManager.playShieldBlock();
      this.addFloatingText(pl.x + pl.w / 2, pl.y - 12, 'SHIELD BLOCKED!', '#38bdf8');
      this.spawnBurst(pl.x + pl.w / 2, pl.y + pl.h / 2, '#38bdf8', 18);
      return;
    }

    pl.hp -= amount;
    pl.invulnTimer = 1.1;
    pl.vy = -300;
    pl.vx = pl.x + pl.w / 2 < sourceX ? -220 : 220;
    this.screenShake = 7;
    soundManager.playHurt();
    this.addFloatingText(pl.x + pl.w / 2, pl.y - 10, `-${amount} HP`, '#f87171');
    this.spawnBurst(pl.x + pl.w / 2, pl.y + pl.h / 2, '#f87171', 12);

    if (pl.hp <= 0) {
      this.loseLife('OUT OF HEALTH!');
    }
  }

  private loseLife(reason: string): void {
    const pl = this.player;
    pl.lives -= 1;
    this.screenShake = 9;
    soundManager.playHurt();

    if (pl.lives <= 0) {
      this.finished = true;
      soundManager.stopMusic();
      soundManager.playGameOver();
      this.callbacks.onGameOver({
        score: this.score,
        totalCoins: this.runTotalCoins,
        levelId: this.level.id,
      });
      return;
    }

    // Respawn at last checkpoint
    pl.hp = pl.maxHp;
    pl.x = pl.respawnX;
    pl.y = pl.respawnY;
    pl.vx = 0;
    pl.vy = 0;
    pl.invulnTimer = 1.6;
    this.addFloatingText(pl.x + pl.w / 2, pl.y - 18, reason, '#fbbf24');
    this.spawnBurst(pl.x + pl.w / 2, pl.y + pl.h / 2, '#fbbf24', 14);
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.gravity) p.vy += p.gravity * dt;
      p.life -= dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 36 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  private updateAmbientParticles(dt: number): void {
    this.ambientTimer += dt;
    if (this.ambientTimer < 0.08) return;
    this.ambientTimer = 0;

    if (this.level.biome === 'frozen') {
      this.particles.push({
        x: this.cameraX + Math.random() * 980,
        y: -10,
        vx: -25 + Math.random() * 15,
        vy: 65 + Math.random() * 55,
        size: 2 + Math.random() * 2.5,
        color: '#f8fafc',
        alpha: 0.75,
        life: 6,
        maxLife: 6,
      });
    } else if (this.level.biome === 'castle') {
      this.particles.push({
        x: this.cameraX + Math.random() * 960,
        y: 545,
        vx: (Math.random() - 0.5) * 35,
        vy: -55 - Math.random() * 65,
        size: 2 + Math.random() * 2.5,
        color: Math.random() < 0.5 ? '#fb923c' : '#fde047',
        alpha: 0.8,
        life: 3.5,
        maxLife: 3.5,
      });
    } else if (this.level.biome === 'forest') {
      this.particles.push({
        x: this.cameraX + Math.random() * 960,
        y: -5,
        vx: -18 + Math.random() * 25,
        vy: 30 + Math.random() * 25,
        size: 3,
        color: '#86efac',
        alpha: 0.55,
        life: 5,
        maxLife: 5,
      });
    }
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 60 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 3 + Math.random() * 3,
        color,
        alpha: 1,
        life: 0.45,
        maxLife: 0.45,
        gravity: 340,
      });
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string): void {
    this.floatingTexts.push({ x, y, text, color, life: 0.95, maxLife: 0.95 });
  }

  private rectsOverlap(
    ax: number,
    ay: number,
    aw: number,
    ah: number,
    bx: number,
    by: number,
    bw: number,
    bh: number
  ): boolean {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }
}
