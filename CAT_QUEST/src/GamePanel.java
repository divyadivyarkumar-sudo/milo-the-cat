import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.Timer;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.Font;
import java.awt.GradientPaint;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.Rectangle;
import java.awt.RenderingHints;
import java.awt.event.KeyAdapter;
import java.awt.event.KeyEvent;
import java.awt.geom.Area;
import java.awt.geom.Ellipse2D;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

public class GamePanel extends JPanel {
    public static final int VIEW_W = 960;
    public static final int VIEW_H = 540;

    private final Game game;
    private Level level;
    private Cat player;
    private Timer gameLoop;

    private final List<double[]> projectiles = new ArrayList<>(); // x, y, vx, vy, radius, damage, life
    private boolean leftPressed = false;
    private boolean rightPressed = false;
    private boolean shiftPressed = false;
    private boolean paused = false;
    private boolean finished = false;

    private int score = 0;
    private int levelCoins = 0;
    private int totalRunCoins = 0;
    private double cameraX = 0;
    private double time = 0;
    private long lastTickNanos;

    public GamePanel(Game game) {
        this.game = game;
        setPreferredSize(new Dimension(VIEW_W, VIEW_H));
        setFocusable(true);
        setBackground(Color.BLACK);

        addKeyListener(new KeyAdapter() {
            @Override
            public void keyPressed(KeyEvent e) {
                int code = e.getKeyCode();
                if (code == KeyEvent.VK_ESCAPE) {
                    togglePause();
                    return;
                }
                if (paused || finished) return;
                if (code == KeyEvent.VK_LEFT || code == KeyEvent.VK_A) {
                    leftPressed = true;
                } else if (code == KeyEvent.VK_RIGHT || code == KeyEvent.VK_D) {
                    rightPressed = true;
                } else if (code == KeyEvent.VK_SPACE || code == KeyEvent.VK_UP || code == KeyEvent.VK_W) {
                    if (player != null) player.tryJump(game.soundManager);
                } else if (code == KeyEvent.VK_SHIFT) {
                    shiftPressed = true;
                }
            }

            @Override
            public void keyReleased(KeyEvent e) {
                int code = e.getKeyCode();
                if (code == KeyEvent.VK_LEFT || code == KeyEvent.VK_A) {
                    leftPressed = false;
                } else if (code == KeyEvent.VK_RIGHT || code == KeyEvent.VK_D) {
                    rightPressed = false;
                } else if (code == KeyEvent.VK_SHIFT) {
                    shiftPressed = false;
                }
            }
        });
    }

    public void loadLevel(int levelId, boolean resetScoreAndLives) {
        this.level = Level.create(levelId);
        int prevLives = (player != null && !resetScoreAndLives) ? Math.max(1, player.lives) : 3;
        this.player = new Cat(level.spawnX, level.spawnY, game.selectedSkin);
        this.player.lives = prevLives;

        if (resetScoreAndLives) {
            this.score = 0;
            this.totalRunCoins = 0;
        }

        this.levelCoins = 0;
        this.projectiles.clear();
        this.cameraX = 0;
        this.paused = false;
        this.finished = false;
        this.leftPressed = false;
        this.rightPressed = false;
        this.shiftPressed = false;
        this.lastTickNanos = System.nanoTime();

        if (gameLoop != null) gameLoop.stop();
        gameLoop = new Timer(16, e -> tick());
        gameLoop.start();
        game.soundManager.startMusic(level.id);
        requestFocusInWindow();
    }

    public void stopLoop() {
        if (gameLoop != null) gameLoop.stop();
        game.soundManager.stopMusic();
    }

    private void togglePause() {
        if (finished) return;
        paused = !paused;
        if (paused) {
            game.soundManager.stopMusic();
            String[] options = {"Resume", "Restart World", "Main Menu"};
            int choice = JOptionPane.showOptionDialog(
                this,
                "Game Paused - World " + level.id + ": " + level.name,
                "Pause",
                JOptionPane.DEFAULT_OPTION,
                JOptionPane.PLAIN_MESSAGE,
                null,
                options,
                options[0]
            );
            if (choice == 1) {
                loadLevel(level.id, false);
            } else if (choice == 2) {
                stopLoop();
                game.showMainMenu();
            } else {
                paused = false;
                lastTickNanos = System.nanoTime();
                game.soundManager.startMusic(level.id);
                requestFocusInWindow();
            }
        }
    }

    private void tick() {
        long now = System.nanoTime();
        double dt = Math.min(0.033, (now - lastTickNanos) / 1_000_000_000.0);
        lastTickNanos = now;

        if (!paused && !finished) {
            time += dt;
            updateGame(dt);
        }
        repaint();
    }

    private void updateGame(double dt) {
        // 1. Update platforms
        for (Platform p : level.platforms) {
            p.update(dt);
            if (p.type == Platform.Type.SECRET_WALL && !p.revealed) {
                if (Collision.distance(player.x + 17, player.y + 18, p.x + p.width / 2.0, p.y + p.height / 2.0) < 75) {
                    p.revealed = true;
                }
            }
        }

        // 2. Player movement & gravity
        player.updateTimers(dt);
        double mult = player.lightningTimer > 0 ? 1.32 : 1.0;
        double moveSpeed = (shiftPressed ? 395.0 : 265.0) * mult;

        int dir = 0;
        if (leftPressed) dir -= 1;
        if (rightPressed) dir += 1;
        if (dir != 0) player.facing = dir;

        double targetVx = dir * moveSpeed;
        double accel = player.onGround ? (player.onIce ? 5.2 : 22.0) : 14.0;
        player.vx += (targetVx - player.vx) * Math.min(1.0, accel * dt);
        if (dir != 0 && player.onGround) {
            player.animTime += dt * (shiftPressed ? 14 : 9);
        }

        player.vy = Math.min(780, player.vy + 1480 * dt);

        // Horizontal collision
        double prevBottom = player.y + player.height;
        player.x += player.vx * dt;
        player.x = Math.max(0, Math.min(level.width - player.width, player.x));

        for (Level.Interactable inter : level.interactables) {
            if (inter.kind == Level.Interactable.Kind.SECRET_DOOR && !inter.activated) {
                if (Collision.intersects(player.getBounds(), inter.getBounds())) {
                    if (player.hasKey) {
                        inter.activated = true;
                    } else {
                        if (player.vx > 0) player.x = inter.x - player.width;
                        else if (player.vx < 0) player.x = inter.x + inter.width;
                        player.vx = 0;
                    }
                }
            }
        }

        for (Platform p : level.platforms) {
            if (p.type == Platform.Type.SECRET_WALL) continue;
            double moveTol = (p.type == Platform.Type.MOVING) ? Math.abs(p.dy) + 18.0 : 12.0;
            if (prevBottom <= p.y + moveTol) continue;
            if (Collision.intersects(player.getBounds(), p.getBounds())) {
                if (player.vx > 0) player.x = p.x - player.width;
                else if (player.vx < 0) player.x = p.x + p.width;
                player.vx = 0;
            }
        }

        // Vertical collision
        player.y += player.vy * dt;
        player.onGround = false;
        player.onIce = false;

        for (Platform p : level.platforms) {
            if (p.type == Platform.Type.SECRET_WALL) continue;
            double moveTol = (p.type == Platform.Type.MOVING) ? Math.abs(p.dy) + 22.0 : 18.0;
            if (Collision.intersects(player.getBounds(), p.getBounds())) {
                if (player.vy >= 0 && prevBottom <= p.y + moveTol) {
                    player.y = p.y - player.height;
                    player.vy = 0;
                    player.onGround = true;
                    player.jumpsUsed = 0;
                    player.onIce = (p.type == Platform.Type.ICE);
                    if (p.type == Platform.Type.MOVING) {
                        player.x += p.dx;
                    }
                } else if (player.vy < 0 && player.y >= p.y + p.height - 18) {
                    player.y = p.y + p.height;
                    player.vy = 0;
                }
            }
        }

        if (player.y > VIEW_H + 60) {
            loseLife();
            return;
        }

        // 3. Coins & Magnet
        double pcx = player.x + player.width / 2.0;
        double pcy = player.y + player.height / 2.0;
        for (Coin c : level.coins) {
            if (c.collected) continue;
            double dist = Collision.distance(pcx, pcy, c.x, c.y);
            if (player.magnetTimer > 0 && dist < 220 && dist > 1) {
                c.x += ((pcx - c.x) / dist) * 420 * dt;
                c.y += ((pcy - c.y) / dist) * 420 * dt;
            }
            if (dist < 28) {
                c.collected = true;
                score += c.getPoints();
                levelCoins++;
                totalRunCoins++;
                game.bankedCoins += (c.isGolden ? 3 : 1);
                game.soundManager.playCoin(c.isGolden);
            }
        }

        // 4. Power-Ups
        for (PowerUp pw : level.powerUps) {
            if (pw.collected) continue;
            if (Collision.distance(pcx, pcy, pw.x, pw.y) < 32) {
                pw.collected = true;
                score += 40;
                game.soundManager.playPowerUp();
                switch (pw.type) {
                    case HEART:
                        if (player.lives < player.maxLives) player.lives++;
                        player.hp = Math.min(player.maxHp, player.hp + 40);
                        break;
                    case SHIELD:
                        player.shieldTimer = 10.0;
                        break;
                    case MAGNET:
                        player.magnetTimer = 12.0;
                        break;
                    case LIGHTNING:
                        player.lightningTimer = 10.0;
                        break;
                    case DOUBLE_JUMP:
                        player.doubleJumpTimer = 14.0;
                        break;
                }
            }
        }

        // 5. Obstacles
        for (Level.Obstacle obs : level.obstacles) {
            obs.update(dt, player);
            if (obs.state == 3) continue;
            if (obs.kind == Level.Obstacle.Kind.FIRE_TRAP && !obs.active) continue;
            if (Collision.intersects(player.getBounds(), obs.getBounds())) {
                damagePlayer(obs.damage, obs.x + obs.w / 2.0);
            }
        }

        // 6. Enemies & Dragon Boss
        for (Enemy e : level.enemies) {
            e.update(dt, player, projectiles);
            if (!e.alive) continue;
            if (Collision.intersects(player.getBounds(), e.getBounds())) {
                double stompCut = (e.type == Enemy.Type.DRAGON) ? e.y + 42 : e.y + e.height * 0.55;
                if (player.vy > 0 && player.y + player.height <= stompCut) {
                    player.vy = (e.type == Enemy.Type.DRAGON) ? -510 : -400;
                    player.jumpsUsed = 1;
                    player.invulnTimer = Math.max(player.invulnTimer, 0.35);
                    e.hp--;
                    e.hurtTimer = 0.25;
                    game.soundManager.playStomp();
                    if (e.hp <= 0) {
                        e.alive = false;
                        score += (e.type == Enemy.Type.DRAGON) ? 500 : 50;
                    }
                } else {
                    damagePlayer(e.damage, e.x + e.width / 2.0);
                }
            }
        }

        // 7. Projectiles
        Iterator<double[]> it = projectiles.iterator();
        while (it.hasNext()) {
            double[] pr = it.next();
            pr[0] += pr[2] * dt;
            pr[1] += pr[3] * dt;
            pr[6] -= dt;
            if (Collision.distance(pcx, pcy, pr[0], pr[1]) < pr[4] + 14) {
                damagePlayer((int) pr[5], pr[0]);
                it.remove();
            } else if (pr[6] <= 0 || pr[0] < 0 || pr[0] > level.width) {
                it.remove();
            }
        }

        // 8. Interactables (Checkpoints, Chests, Key, Gate, Golden Fish)
        for (Level.Interactable inter : level.interactables) {
            if (!Collision.intersects(player.getBounds(), inter.getBounds())) continue;
            if (inter.kind == Level.Interactable.Kind.CHECKPOINT && !inter.activated) {
                inter.activated = true;
                player.respawnX = inter.x;
                player.respawnY = inter.y - 4;
                game.soundManager.playCheckpoint();
            } else if (inter.kind == Level.Interactable.Kind.KEY && !inter.activated) {
                inter.activated = true;
                player.hasKey = true;
                score += 100;
                game.soundManager.playPowerUp();
            } else if (inter.kind == Level.Interactable.Kind.CHEST && !inter.activated) {
                inter.activated = true;
                score += 150;
                levelCoins += 5;
                totalRunCoins += 5;
                game.bankedCoins += 10;
                player.hp = Math.min(player.maxHp, player.hp + 30);
                game.soundManager.playCoin(true);
            } else if (inter.kind == Level.Interactable.Kind.GATE) {
                boolean open = levelCoins >= level.requiredCoins && (!level.requiresKey || player.hasKey);
                if (open) {
                    finished = true;
                    score += 200;
                    stopLoop();
                    game.onLevelCompleted(level.id, score);
                    return;
                }
            } else if (inter.kind == Level.Interactable.Kind.GOLDEN_FISH) {
                boolean dragonAlive = false;
                for (Enemy e : level.enemies) {
                    if (e.type == Enemy.Type.DRAGON && e.alive) dragonAlive = true;
                }
                if (!dragonAlive && !inter.activated) {
                    inter.activated = true;
                    finished = true;
                    score += 1000;
                    stopLoop();
                    game.soundManager.playVictory();
                    game.onVictory(score, totalRunCoins);
                    return;
                }
            }
        }

        double targetCam = Math.max(0, Math.min(level.width - VIEW_W, player.x - VIEW_W * 0.36));
        cameraX += (targetCam - cameraX) * Math.min(1.0, dt * 8.5);
    }

    private void damagePlayer(int amount, double sourceX) {
        if (player.invulnTimer > 0 || finished) return;
        if (player.shieldTimer > 0) {
            player.shieldTimer = 0;
            player.invulnTimer = 1.0;
            player.vy = -260;
            player.vx = (player.x < sourceX) ? -220 : 220;
            game.soundManager.playPowerUp();
            return;
        }
        player.hp -= amount;
        player.invulnTimer = 1.1;
        player.vy = -300;
        player.vx = (player.x < sourceX) ? -220 : 220;
        game.soundManager.playHurt();
        if (player.hp <= 0) {
            loseLife();
        }
    }

    private void loseLife() {
        player.lives--;
        game.soundManager.playHurt();
        if (player.lives <= 0) {
            finished = true;
            stopLoop();
            game.onGameOver(score, totalRunCoins, level.id);
            return;
        }
        player.hp = player.maxHp;
        player.x = player.respawnX;
        player.y = player.respawnY;
        player.vx = 0;
        player.vy = 0;
        player.invulnTimer = 1.6;
    }

    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        if (level == null || player == null) return;
        Graphics2D g2 = (Graphics2D) g.create();
        g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);

        boolean isNight = game.timeOfDayMode == 2 || (game.timeOfDayMode == 0 && level.defaultNight);
        Color skyTop = isNight ? new Color(11, 19, 43) : new Color(56, 189, 248);
        Color skyBot = isNight ? new Color(30, 41, 59) : new Color(224, 242, 254);
        if (level.id == 3 && !isNight) {
            skyTop = new Color(245, 158, 11);
            skyBot = new Color(254, 243, 199);
        } else if (level.id == 4 && !isNight) {
            skyTop = new Color(30, 58, 95);
            skyBot = new Color(71, 85, 105);
        } else if (level.id == 5) {
            skyTop = isNight ? new Color(18, 7, 20) : new Color(234, 88, 12);
            skyBot = isNight ? new Color(124, 45, 18) : new Color(254, 215, 170);
        }
        g2.setPaint(new GradientPaint(0, 0, skyTop, 0, VIEW_H, skyBot));
        g2.fillRect(0, 0, VIEW_W, VIEW_H);

        if (isNight && level.id != 4) {
            g2.setColor(new Color(254, 249, 195));
            g2.fillOval(790, 56, 48, 48);
            g2.setColor(skyTop);
            g2.fillOval(804, 50, 44, 44);
        } else if (!isNight && level.id != 4) {
            g2.setColor(new Color(254, 240, 138));
            g2.fillOval(780, 54, 62, 62);
        }

        // World Transform
        g2.translate(-cameraX, 0);

        for (Platform p : level.platforms) {
            p.draw(g2, level.id, time);
        }

        boolean dragonAlive = false;
        for (Enemy e : level.enemies) {
            if (e.type == Enemy.Type.DRAGON && e.alive) dragonAlive = true;
        }

        for (Level.Interactable inter : level.interactables) {
            inter.draw(g2, levelCoins, level.requiredCoins, player.hasKey, level.requiresKey, dragonAlive, time);
        }

        for (Level.Obstacle obs : level.obstacles) {
            obs.draw(g2, time);
        }

        for (Coin c : level.coins) {
            c.draw(g2, time);
        }

        for (PowerUp pw : level.powerUps) {
            pw.draw(g2, time);
        }

        for (Enemy e : level.enemies) {
            e.draw(g2, time);
        }

        g2.setColor(new Color(249, 115, 22));
        for (double[] pr : projectiles) {
            int r = (int) pr[4];
            g2.fillOval((int) pr[0] - r, (int) pr[1] - r, r * 2, r * 2);
        }

        player.draw(g2, time);

        // Cave Darkness Overlay (illuminated when Day mode is selected)
        if (level.isDarkCave && isNight) {
            Area dark = new Area(new Rectangle((int) cameraX, 0, VIEW_W, VIEW_H));
            double lx = player.x + player.width / 2.0 - 210;
            double ly = player.y + player.height / 2.0 - 210;
            dark.subtract(new Area(new Ellipse2D.Double(lx, ly, 420, 420)));
            g2.setColor(new Color(9, 13, 26, 200));
            g2.fill(dark);
        }

        g2.translate(cameraX, 0);

        // HUD Overlay
        g2.setColor(new Color(15, 23, 42, 210));
        g2.fillRect(0, 0, VIEW_W, 44);

        g2.setColor(Color.WHITE);
        g2.setFont(new Font("SansSerif", Font.BOLD, 13));
        g2.drawString("HP: " + Math.max(0, player.hp) + "/" + player.maxHp, 16, 27);

        g2.setColor(new Color(51, 65, 85));
        g2.fillRect(104, 15, 120, 14);
        g2.setColor(player.hp > 50 ? new Color(16, 185, 129) : new Color(244, 63, 94));
        g2.fillRect(104, 15, Math.max(0, (int) (120 * (player.hp / 100.0))), 14);

        g2.setColor(Color.WHITE);
        g2.drawString("Lives: " + player.lives, 240, 27);
        g2.setColor(new Color(251, 191, 36));
        String coinText = level.requiredCoins > 0 ? "Coins: " + levelCoins + "/" + level.requiredCoins : "Coins: " + levelCoins;
        g2.drawString(coinText, 320, 27);

        g2.setColor(Color.WHITE);
        g2.drawString("World " + level.id + ": " + level.name, 450, 27);
        g2.drawString("Score: " + score, 760, 27);

        g2.dispose();
    }
}
