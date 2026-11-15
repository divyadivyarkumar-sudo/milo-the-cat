import java.awt.Color;
import java.awt.Font;
import java.awt.Graphics2D;
import java.awt.Rectangle;
import java.util.ArrayList;
import java.util.List;

public class Level {
    public static class Obstacle {
        public enum Kind { SPIKES, FALLING_ICE, FALLING_ROCK, CACTUS, FIRE_TRAP }
        public Kind kind;
        public double x, y, originY, vy = 0;
        public int w, h, damage;
        public int state = 0; // 0 idle, 1 shaking, 2 falling, 3 fallen
        public double timer = 0;
        public boolean active = true;

        public Obstacle(Kind kind, double x, double y, int w, int h) {
            this.kind = kind;
            this.x = x;
            this.y = y;
            this.originY = y;
            this.w = w;
            this.h = h;
            this.damage = (kind == Kind.FALLING_ICE || kind == Kind.FALLING_ROCK || kind == Kind.FIRE_TRAP) ? 30 : 22;
        }

        public void update(double dt, Cat player) {
            if (kind == Kind.FALLING_ICE || kind == Kind.FALLING_ROCK) {
                if (state == 0) {
                    if (Math.abs((player.x + player.width / 2.0) - (x + w / 2.0)) < 95 && player.y > y) {
                        state = 1;
                        timer = 0.45;
                    }
                } else if (state == 1) {
                    timer -= dt;
                    if (timer <= 0) {
                        state = 2;
                        vy = 60;
                    }
                } else if (state == 2) {
                    vy = Math.min(680, vy + 1100 * dt);
                    y += vy * dt;
                    if (y > 600) {
                        state = 3;
                        timer = 2.6;
                    }
                } else {
                    timer -= dt;
                    if (timer <= 0) {
                        y = originY;
                        vy = 0;
                        state = 0;
                    }
                }
            } else if (kind == Kind.FIRE_TRAP) {
                timer += dt;
                active = (timer % 3.0) < 1.6;
            }
        }

        public Rectangle getBounds() {
            return new Rectangle((int) Math.round(x + 4), (int) Math.round(y + 4), w - 8, h - 4);
        }

        public void draw(Graphics2D g, double time) {
            if (state == 3) return;
            int ox = (int) Math.round(x);
            int oy = (int) Math.round(y);
            if (state == 1) ox += (int) (Math.sin(time * 55) * 3);

            if (kind == Kind.SPIKES) {
                int count = Math.max(2, w / 13);
                int step = w / count;
                g.setColor(new Color(203, 213, 225));
                for (int i = 0; i < count; i++) {
                    g.fillPolygon(
                        new int[]{ox + i * step, ox + i * step + step / 2, ox + (i + 1) * step},
                        new int[]{oy + h, oy, oy + h},
                        3
                    );
                }
            } else if (kind == Kind.FALLING_ICE) {
                g.setColor(new Color(125, 211, 252));
                g.fillPolygon(new int[]{ox, ox + w, ox + w / 2}, new int[]{oy, oy, oy + h}, 3);
            } else if (kind == Kind.FALLING_ROCK) {
                g.setColor(new Color(100, 116, 139));
                g.fillOval(ox, oy, w, h);
            } else if (kind == Kind.CACTUS) {
                g.setColor(new Color(22, 163, 74));
                g.fillRect(ox + 8, oy, 14, h);
                g.fillRect(ox, oy + 14, 8, 8);
                g.fillRect(ox + 22, oy + 18, 8, 8);
            } else if (kind == Kind.FIRE_TRAP) {
                g.setColor(new Color(51, 65, 85));
                g.fillRect(ox, oy + h - 8, w, 8);
                if (active) {
                    g.setColor(new Color(249, 115, 22));
                    g.fillPolygon(new int[]{ox + 2, ox + w / 2, ox + w - 2}, new int[]{oy + h - 8, oy - 8, oy + h - 8}, 3);
                    g.setColor(new Color(253, 224, 71));
                    g.fillPolygon(new int[]{ox + 8, ox + w / 2, ox + w - 8}, new int[]{oy + h - 8, oy + 4, oy + h - 8}, 3);
                }
            }
        }
    }

    public static class Interactable {
        public enum Kind { CHECKPOINT, CHEST, KEY, SECRET_DOOR, GATE, GOLDEN_FISH }
        public Kind kind;
        public double x, y;
        public int w, h;
        public boolean activated = false;

        public Interactable(Kind kind, double x, double y, int w, int h) {
            this.kind = kind;
            this.x = x;
            this.y = y;
            this.w = w;
            this.h = h;
        }

        public Rectangle getBounds() {
            return new Rectangle((int) Math.round(x), (int) Math.round(y), w, h);
        }

        public void draw(Graphics2D g, int collectedCoins, int requiredCoins, boolean hasKey, boolean requiresKey, boolean dragonAlive, double time) {
            int ix = (int) Math.round(x);
            int iy = (int) Math.round(y);
            if (kind == Kind.CHECKPOINT) {
                g.setColor(new Color(71, 85, 105));
                g.fillRect(ix + 6, iy, 6, h);
                g.setColor(activated ? new Color(16, 185, 129) : new Color(148, 163, 184));
                g.fillPolygon(new int[]{ix + 12, ix + 38, ix + 12}, new int[]{iy + 4, iy + 15, iy + 26}, 3);
            } else if (kind == Kind.CHEST) {
                g.setColor(new Color(146, 64, 14));
                g.fillRect(ix, iy + 12, w, h - 12);
                g.setColor(activated ? new Color(180, 83, 9) : new Color(217, 119, 6));
                g.fillRect(ix - 2, iy + (activated ? 2 : 6), w + 4, 12);
                g.setColor(new Color(253, 224, 71));
                g.fillRect(ix + w / 2 - 4, iy + 16, 8, 8);
            } else if (kind == Kind.KEY && !activated) {
                int ky = iy + (int) (Math.sin(time * 4) * 5);
                g.setColor(new Color(253, 224, 71));
                g.drawOval(ix + 4, ky + 8, 14, 14);
                g.fillRect(ix + 18, ky + 13, 14, 4);
                g.fillRect(ix + 25, ky + 17, 4, 6);
            } else if (kind == Kind.SECRET_DOOR && !activated) {
                g.setColor(new Color(120, 53, 15));
                g.fillRect(ix, iy, w, h);
                g.setColor(new Color(251, 191, 36));
                g.drawRect(ix, iy, w, h);
                g.fillOval(ix + w / 2 - 5, iy + h / 2 - 5, 10, 10);
            } else if (kind == Kind.GATE) {
                boolean open = collectedCoins >= requiredCoins && (!requiresKey || hasKey);
                g.setColor(new Color(51, 65, 85));
                g.fillRoundRect(ix, iy, w, h, 28, 28);
                g.setColor(open ? new Color(16, 185, 129) : new Color(30, 41, 59));
                g.fillRoundRect(ix + 8, iy + 10, w - 16, h - 10, 22, 22);
                g.setFont(new Font("SansSerif", Font.BOLD, 12));
                g.setColor(open ? new Color(110, 231, 183) : new Color(251, 191, 36));
                String label = open ? "OPEN!" : (requiresKey && !hasKey ? "KEY NEEDED" : collectedCoins + "/" + requiredCoins + " COINS");
                g.drawString(label, ix - 4, iy - 8);
            } else if (kind == Kind.GOLDEN_FISH) {
                g.setColor(new Color(71, 85, 105));
                g.fillRect(ix + 4, iy + 40, w - 8, 34);
                g.setColor(new Color(253, 224, 71));
                int fy = iy + (int) (Math.sin(time * 3.5) * 5);
                g.fillOval(ix + 6, fy + 6, 34, 22);
                g.fillPolygon(new int[]{ix + 38, ix + 52, ix + 52}, new int[]{fy + 17, fy + 7, fy + 27}, 3);
                if (dragonAlive) {
                    g.setColor(new Color(248, 113, 113, 180));
                    g.drawOval(ix - 8, iy - 8, w + 16, h + 16);
                }
            }
        }
    }

    public int id;
    public String name;
    public String difficulty;
    public int width;
    public double spawnX, spawnY;
    public int requiredCoins;
    public boolean requiresKey;
    public boolean isDarkCave;
    public boolean isBossLevel;
    public boolean defaultNight;

    public List<Platform> platforms = new ArrayList<>();
    public List<Coin> coins = new ArrayList<>();
    public List<Enemy> enemies = new ArrayList<>();
    public List<Obstacle> obstacles = new ArrayList<>();
    public List<PowerUp> powerUps = new ArrayList<>();
    public List<Interactable> interactables = new ArrayList<>();

    public static Level create(int levelId) {
        Level lvl = new Level();
        lvl.id = levelId;
        switch (levelId) {
            case 1:
                lvl.name = "Green Forest";
                lvl.difficulty = "Easy";
                lvl.width = 3100;
                lvl.spawnX = 80;
                lvl.spawnY = 400;
                lvl.requiredCoins = 20;
                lvl.defaultNight = false;

                lvl.platforms.add(new Platform(0, 470, 540, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(320, 385, 130, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(630, 470, 480, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(740, 360, 150, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(950, 285, 140, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(1200, 470, 560, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(1320, 370, 140, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(1530, 300, 140, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(1850, 420, 160, 24, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(2090, 360, 170, 24, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(2340, 470, 760, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(2460, 355, 150, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(2670, 270, 150, 22, Platform.Type.SOLID));

                addCoinRow(lvl, 180, 430, 4, 45, false);
                addCoinRow(lvl, 345, 345, 3, 40, false);
                addCoinRow(lvl, 690, 430, 3, 45, false);
                addCoinRow(lvl, 765, 320, 3, 42, false);
                addCoinRow(lvl, 975, 245, 3, 40, true);
                addCoinRow(lvl, 1270, 430, 4, 48, false);
                addCoinRow(lvl, 1345, 330, 3, 40, false);
                addCoinRow(lvl, 1555, 260, 3, 42, true);
                addCoinRow(lvl, 1880, 380, 3, 42, false);
                addCoinRow(lvl, 2120, 320, 3, 42, false);
                addCoinRow(lvl, 2485, 315, 3, 42, false);
                lvl.coins.add(new Coin(2730, 225, true));
                lvl.coins.add(new Coin(2780, 225, true));

                lvl.enemies.add(new Enemy(Enemy.Type.MUSHROOM, 700, 438, 660, 1050));
                lvl.enemies.add(new Enemy(Enemy.Type.SLIME, 1360, 442, 1230, 1690));
                lvl.enemies.add(new Enemy(Enemy.Type.MUSHROOM, 2460, 438, 2370, 2760));

                lvl.obstacles.add(new Obstacle(Obstacle.Kind.SPIKES, 1470, 450, 52, 20));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.SPIKES, 2580, 450, 52, 20));

                lvl.powerUps.add(new PowerUp(PowerUp.Type.MAGNET, 1005, 240));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.SHIELD, 1580, 255));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.HEART, 2160, 315));

                lvl.interactables.add(new Interactable(Interactable.Kind.CHECKPOINT, 1240, 410, 38, 60));
                lvl.interactables.add(new Interactable(Interactable.Kind.CHEST, 2705, 228, 44, 42));
                lvl.interactables.add(new Interactable(Interactable.Kind.GATE, 2940, 380, 68, 90));
                break;

            case 2:
                lvl.name = "Frozen Mountains";
                lvl.difficulty = "Medium";
                lvl.width = 3500;
                lvl.spawnX = 80;
                lvl.spawnY = 400;
                lvl.requiredCoins = 30;
                lvl.defaultNight = false;

                lvl.platforms.add(new Platform(0, 470, 460, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(290, 380, 140, 22, Platform.Type.ICE));
                lvl.platforms.add(new Platform(550, 440, 280, 30, Platform.Type.ICE));
                lvl.platforms.add(new Platform(920, 390, 240, 26, Platform.Type.ICE));
                lvl.platforms.add(new Platform(1040, 280, 150, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(1250, 470, 460, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(1420, 360, 160, 22, Platform.Type.ICE));
                lvl.platforms.add(new Platform(1800, 430, 280, 28, Platform.Type.ICE));
                lvl.platforms.add(new Platform(2170, 360, 240, 24, Platform.Type.ICE));
                lvl.platforms.add(new Platform(2320, 255, 160, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(2510, 470, 360, 80, Platform.Type.ICE));
                lvl.platforms.add(new Platform(2960, 420, 540, 130, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(3040, 310, 140, 22, Platform.Type.ICE));

                addCoinRow(lvl, 180, 430, 4, 42, false);
                addCoinRow(lvl, 315, 340, 3, 38, false);
                addCoinRow(lvl, 590, 400, 5, 42, false);
                addCoinRow(lvl, 950, 350, 4, 42, false);
                addCoinRow(lvl, 1070, 240, 3, 38, true);
                addCoinRow(lvl, 1310, 430, 4, 44, false);
                addCoinRow(lvl, 1450, 320, 3, 40, false);
                addCoinRow(lvl, 1840, 390, 5, 42, false);
                addCoinRow(lvl, 2200, 320, 4, 40, false);
                addCoinRow(lvl, 2350, 215, 3, 38, true);
                addCoinRow(lvl, 2560, 430, 5, 44, false);
                addCoinRow(lvl, 3065, 270, 3, 40, true);

                lvl.enemies.add(new Enemy(Enemy.Type.ICE_SLIME, 610, 412, 565, 790));
                lvl.enemies.add(new Enemy(Enemy.Type.BAT, 980, 210, 880, 1220));
                lvl.enemies.add(new Enemy(Enemy.Type.ICE_SLIME, 1420, 442, 1290, 1660));
                lvl.enemies.add(new Enemy(Enemy.Type.BAT, 1940, 200, 1800, 2160));
                lvl.enemies.add(new Enemy(Enemy.Type.ICE_SLIME, 2580, 442, 2530, 2820));

                lvl.obstacles.add(new Obstacle(Obstacle.Kind.FALLING_ICE, 660, 110, 32, 46));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.FALLING_ICE, 1000, 95, 32, 46));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.SPIKES, 1510, 450, 52, 20));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.FALLING_ICE, 1920, 100, 32, 46));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.FALLING_ICE, 2650, 100, 32, 46));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.SPIKES, 3160, 400, 52, 20));

                lvl.powerUps.add(new PowerUp(PowerUp.Type.DOUBLE_JUMP, 1095, 235));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.SHIELD, 1480, 315));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.LIGHTNING, 2380, 210));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.HEART, 3090, 265));

                lvl.interactables.add(new Interactable(Interactable.Kind.CHECKPOINT, 1290, 410, 38, 60));
                lvl.interactables.add(new Interactable(Interactable.Kind.CHECKPOINT, 2535, 410, 38, 60));
                lvl.interactables.add(new Interactable(Interactable.Kind.CHEST, 2345, 213, 44, 42));
                lvl.interactables.add(new Interactable(Interactable.Kind.GATE, 3360, 330, 68, 90));
                break;

            case 3:
                lvl.name = "Desert Kingdom";
                lvl.difficulty = "Medium";
                lvl.width = 3900;
                lvl.spawnX = 80;
                lvl.spawnY = 400;
                lvl.requiredCoins = 25;
                lvl.requiresKey = true;
                lvl.defaultNight = false;

                lvl.platforms.add(new Platform(0, 470, 560, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(340, 370, 130, 22, Platform.Type.SOLID));
                lvl.platforms.add(Platform.moving(620, 420, 130, 150, 0, 1.4));
                lvl.platforms.add(new Platform(920, 440, 380, 110, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(1040, 330, 150, 22, Platform.Type.SOLID));
                lvl.platforms.add(Platform.moving(1380, 390, 120, 0, -110, 1.4));
                lvl.platforms.add(new Platform(1580, 270, 220, 24, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(1610, 375, 130, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(1580, 470, 520, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(2180, 430, 140, 24, Platform.Type.SOLID));
                lvl.platforms.add(Platform.moving(2400, 390, 130, 170, 0, 1.5));
                lvl.platforms.add(new Platform(2730, 470, 440, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(2840, 345, 190, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(3250, 430, 650, 120, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(3320, 290, 240, 22, Platform.Type.SOLID));

                addCoinRow(lvl, 180, 430, 4, 44, false);
                addCoinRow(lvl, 365, 330, 3, 38, false);
                addCoinRow(lvl, 660, 360, 3, 45, false);
                addCoinRow(lvl, 960, 400, 4, 44, false);
                addCoinRow(lvl, 1065, 290, 3, 40, true);
                addCoinRow(lvl, 1610, 230, 4, 42, true);
                addCoinRow(lvl, 1640, 430, 5, 45, false);
                addCoinRow(lvl, 2205, 390, 3, 38, false);
                addCoinRow(lvl, 2440, 330, 3, 45, false);
                addCoinRow(lvl, 2865, 305, 4, 40, true);
                lvl.coins.add(new Coin(3360, 250, true));
                lvl.coins.add(new Coin(3410, 250, true));
                lvl.coins.add(new Coin(3460, 250, true));

                lvl.enemies.add(new Enemy(Enemy.Type.SAND_SLIME, 970, 412, 935, 1250));
                lvl.enemies.add(new Enemy(Enemy.Type.BAT, 1500, 150, 1360, 1820));
                lvl.enemies.add(new Enemy(Enemy.Type.SAND_SLIME, 1760, 442, 1620, 2050));
                lvl.enemies.add(new Enemy(Enemy.Type.BAT, 2520, 160, 2350, 2730));
                lvl.enemies.add(new Enemy(Enemy.Type.SAND_SLIME, 2840, 442, 2750, 3120));

                lvl.obstacles.add(new Obstacle(Obstacle.Kind.CACTUS, 260, 422, 30, 48));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.CACTUS, 1140, 392, 30, 48));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.CACTUS, 1880, 422, 30, 48));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.SPIKES, 2980, 450, 52, 20));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.CACTUS, 3610, 382, 30, 48));

                lvl.powerUps.add(new PowerUp(PowerUp.Type.MAGNET, 1090, 285));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.SHIELD, 1800, 425));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.HEART, 2230, 385));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.LIGHTNING, 2920, 300));

                lvl.interactables.add(new Interactable(Interactable.Kind.KEY, 1735, 224, 34, 34));
                lvl.interactables.add(new Interactable(Interactable.Kind.CHECKPOINT, 1615, 410, 38, 60));
                lvl.interactables.add(new Interactable(Interactable.Kind.CHECKPOINT, 2765, 410, 38, 60));
                lvl.interactables.add(new Interactable(Interactable.Kind.SECRET_DOOR, 3355, 312, 42, 118));
                lvl.interactables.add(new Interactable(Interactable.Kind.CHEST, 3430, 388, 44, 42));
                lvl.interactables.add(new Interactable(Interactable.Kind.GATE, 3740, 340, 68, 90));
                break;

            case 4:
                lvl.name = "Mystery Cave";
                lvl.difficulty = "Hard";
                lvl.width = 4100;
                lvl.spawnX = 80;
                lvl.spawnY = 400;
                lvl.requiredCoins = 25;
                lvl.isDarkCave = true;
                lvl.defaultNight = true;

                lvl.platforms.add(new Platform(0, 470, 480, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(280, 370, 140, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(420, 240, 320, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(460, 140, 32, 100, Platform.Type.SECRET_WALL));
                lvl.platforms.add(new Platform(570, 430, 300, 110, Platform.Type.SOLID));
                lvl.platforms.add(Platform.moving(950, 390, 120, 140, 0, 1.8));
                lvl.platforms.add(new Platform(1240, 440, 480, 100, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(1360, 320, 150, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(1590, 250, 160, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(1820, 410, 300, 130, Platform.Type.SOLID));
                lvl.platforms.add(Platform.moving(2200, 380, 120, 0, -110, 1.8));
                lvl.platforms.add(new Platform(2420, 460, 520, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(2520, 340, 180, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(2780, 260, 190, 22, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(3040, 420, 340, 120, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(3470, 450, 630, 90, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(3620, 330, 180, 22, Platform.Type.SOLID));

                addCoinRow(lvl, 180, 430, 3, 44, false);
                addCoinRow(lvl, 305, 330, 3, 38, false);
                lvl.coins.add(new Coin(520, 195, true));
                lvl.coins.add(new Coin(570, 195, true));
                lvl.coins.add(new Coin(620, 195, true));
                addCoinRow(lvl, 610, 390, 4, 44, false);
                addCoinRow(lvl, 1290, 400, 5, 46, false);
                addCoinRow(lvl, 1385, 280, 3, 40, false);
                addCoinRow(lvl, 1615, 210, 3, 40, true);
                addCoinRow(lvl, 1860, 370, 4, 44, false);
                addCoinRow(lvl, 2470, 420, 5, 45, false);
                addCoinRow(lvl, 2550, 300, 3, 42, false);
                addCoinRow(lvl, 2810, 220, 3, 42, true);
                addCoinRow(lvl, 3080, 380, 4, 45, false);
                addCoinRow(lvl, 3650, 290, 3, 42, true);

                lvl.enemies.add(new Enemy(Enemy.Type.BAT, 720, 190, 580, 880));
                lvl.enemies.add(new Enemy(Enemy.Type.FIRE_MONSTER, 1480, 398, 1280, 1680));
                lvl.enemies.add(new Enemy(Enemy.Type.BAT, 1960, 190, 1800, 2140));
                lvl.enemies.add(new Enemy(Enemy.Type.FIRE_MONSTER, 2680, 418, 2460, 2890));
                lvl.enemies.add(new Enemy(Enemy.Type.BAT, 3180, 185, 3020, 3380));
                lvl.enemies.add(new Enemy(Enemy.Type.FIRE_MONSTER, 3680, 408, 3500, 3860));

                lvl.obstacles.add(new Obstacle(Obstacle.Kind.SPIKES, 680, 410, 52, 20));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.FALLING_ROCK, 1350, 70, 36, 36));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.FIRE_TRAP, 1940, 382, 36, 28));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.FALLING_ROCK, 2580, 70, 36, 36));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.SPIKES, 2700, 440, 52, 20));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.FIRE_TRAP, 3180, 392, 36, 28));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.SPIKES, 3600, 430, 52, 20));

                lvl.powerUps.add(new PowerUp(PowerUp.Type.DOUBLE_JUMP, 330, 325));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.SHIELD, 1650, 205));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.HEART, 2590, 295));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.LIGHTNING, 3690, 285));

                lvl.interactables.add(new Interactable(Interactable.Kind.CHEST, 675, 198, 44, 42));
                lvl.interactables.add(new Interactable(Interactable.Kind.CHECKPOINT, 1275, 380, 38, 60));
                lvl.interactables.add(new Interactable(Interactable.Kind.CHECKPOINT, 2455, 400, 38, 60));
                lvl.interactables.add(new Interactable(Interactable.Kind.CHEST, 2895, 218, 44, 42));
                lvl.interactables.add(new Interactable(Interactable.Kind.GATE, 3940, 360, 68, 90));
                break;

            default: // Level 5: Dragon Castle
                lvl.name = "Dragon Castle";
                lvl.difficulty = "Final Boss";
                lvl.width = 3200;
                lvl.spawnX = 80;
                lvl.spawnY = 400;
                lvl.requiredCoins = 0;
                lvl.isBossLevel = true;
                lvl.defaultNight = true;

                lvl.platforms.add(new Platform(0, 470, 460, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(290, 370, 140, 22, Platform.Type.BRIDGE));
                lvl.platforms.add(Platform.moving(540, 420, 130, 150, 0, 1.7));
                lvl.platforms.add(new Platform(840, 440, 360, 100, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(940, 330, 140, 22, Platform.Type.BRIDGE));
                lvl.platforms.add(Platform.moving(1280, 390, 120, 0, -100, 1.8));
                lvl.platforms.add(new Platform(1500, 460, 340, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(1900, 470, 1260, 80, Platform.Type.SOLID));
                lvl.platforms.add(new Platform(2030, 360, 150, 22, Platform.Type.BRIDGE));
                lvl.platforms.add(new Platform(2380, 290, 180, 22, Platform.Type.BRIDGE));
                lvl.platforms.add(new Platform(2760, 360, 150, 22, Platform.Type.BRIDGE));

                addCoinRow(lvl, 180, 430, 4, 44, false);
                addCoinRow(lvl, 315, 330, 3, 38, false);
                addCoinRow(lvl, 880, 400, 4, 44, false);
                addCoinRow(lvl, 965, 290, 3, 40, true);
                addCoinRow(lvl, 1540, 420, 4, 45, false);
                addCoinRow(lvl, 2050, 320, 3, 42, false);
                addCoinRow(lvl, 2405, 250, 3, 45, true);
                addCoinRow(lvl, 2780, 320, 3, 42, false);

                lvl.enemies.add(new Enemy(Enemy.Type.FIRE_MONSTER, 980, 398, 860, 1150));
                lvl.enemies.add(new Enemy(Enemy.Type.BAT, 1320, 190, 1180, 1520));
                lvl.enemies.add(new Enemy(Enemy.Type.DRAGON, 2680, 180, 2000, 2950));

                lvl.obstacles.add(new Obstacle(Obstacle.Kind.FIRE_TRAP, 360, 442, 36, 28));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.SPIKES, 1080, 420, 52, 20));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.FIRE_TRAP, 2260, 442, 36, 28));
                lvl.obstacles.add(new Obstacle(Obstacle.Kind.FIRE_TRAP, 2640, 442, 36, 28));

                lvl.powerUps.add(new PowerUp(PowerUp.Type.SHIELD, 1005, 285));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.HEART, 1590, 415));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.DOUBLE_JUMP, 1660, 415));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.LIGHTNING, 1730, 415));
                lvl.powerUps.add(new PowerUp(PowerUp.Type.SHIELD, 2465, 245));

                lvl.interactables.add(new Interactable(Interactable.Kind.CHECKPOINT, 1530, 400, 38, 60));
                lvl.interactables.add(new Interactable(Interactable.Kind.GOLDEN_FISH, 2980, 395, 56, 56));
                break;
        }
        return lvl;
    }

    private static void addCoinRow(Level lvl, double startX, double y, int count, double step, boolean goldenLast) {
        for (int i = 0; i < count; i++) {
            lvl.coins.add(new Coin(startX + i * step, y, goldenLast && i == count - 1));
        }
    }
}
