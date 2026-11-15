import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.Rectangle;

public class Enemy {
    public enum Type {
        SLIME,
        MUSHROOM,
        ICE_SLIME,
        SAND_SLIME,
        BAT,
        FIRE_MONSTER,
        DRAGON
    }

    public Type type;
    public double x, y;
    public int width, height;
    public double vx, vy;
    public double patrolMinX, patrolMaxX;
    public double originY;
    public int hp, maxHp;
    public int damage;
    public boolean alive = true;
    public int facing = -1;
    public double phase = 0;
    public double shootTimer = 2.0;
    public double hurtTimer = 0;
    public int bossState = 0; // 0: patrol, 1: fire volley, 2: swoop
    public double bossTimer = 2.4;

    public Enemy(Type type, double x, double y, double minX, double maxX) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.originY = y;
        this.patrolMinX = minX;
        this.patrolMaxX = maxX;
        switch (type) {
            case MUSHROOM:
                width = 34; height = 32; hp = 1; damage = 20; vx = 60;
                break;
            case ICE_SLIME:
                width = 36; height = 28; hp = 1; damage = 25; vx = 95;
                break;
            case SAND_SLIME:
                width = 36; height = 28; hp = 1; damage = 25; vx = 105;
                break;
            case BAT:
                width = 38; height = 26; hp = 1; damage = 25; vx = 120;
                break;
            case FIRE_MONSTER:
                width = 40; height = 42; hp = 2; damage = 30; vx = 70;
                break;
            case DRAGON:
                width = 124; height = 88; hp = 6; damage = 35; vx = 145;
                break;
            default: // SLIME
                width = 36; height = 28; hp = 1; damage = 20; vx = 75;
                break;
        }
        this.maxHp = this.hp;
    }

    public void update(double dt, Cat player, java.util.List<double[]> projectiles) {
        if (!alive) return;
        if (hurtTimer > 0) hurtTimer = Math.max(0, hurtTimer - dt);
        phase += dt * 4.0;

        if (type == Type.DRAGON) {
            if (player.x < 1820) {
                y = originY + Math.sin(phase) * 16;
                return;
            }
            bossTimer -= dt;
            facing = (player.x < x + width / 2.0) ? -1 : 1;

            if (bossState == 0) {
                patrol(dt);
                y = 185 + Math.sin(phase * 1.1) * 30;
                if (bossTimer <= 0) {
                    bossState = 1;
                    bossTimer = 1.5;
                    double mx = facing == -1 ? x + 12 : x + width - 12;
                    double my = y + 42;
                    double baseAngle = Math.atan2((player.y + player.height / 2.0) - my, (player.x + player.width / 2.0) - mx);
                    double[] offsets = {-0.22, 0.0, 0.22};
                    for (double a : offsets) {
                        projectiles.add(new double[]{
                            mx, my,
                            Math.cos(baseAngle + a) * 285,
                            Math.sin(baseAngle + a) * 285,
                            10, 25, 3.2
                        });
                    }
                }
            } else if (bossState == 1) {
                y = 195 + Math.sin(phase * 2) * 14;
                if (bossTimer <= 0) {
                    bossState = 2;
                    bossTimer = 2.4;
                }
            } else {
                y += (325 - y) * Math.min(1.0, dt * 3.2);
                x += facing * 170 * dt;
                x = Math.max(patrolMinX, Math.min(patrolMaxX - width, x));
                if (bossTimer <= 0) {
                    bossState = 0;
                    bossTimer = 2.5;
                }
            }
        } else if (type == Type.BAT) {
            patrol(dt);
            double dist = Math.abs(player.x - x);
            double amp = dist < 180 ? 54 : 24;
            y = originY + Math.sin(phase * 1.2) * amp;
        } else {
            patrol(dt);
            if (type == Type.FIRE_MONSTER) {
                shootTimer -= dt;
                if (shootTimer <= 0) {
                    shootTimer = 2.4;
                    if (Math.abs(player.x - x) < 460) {
                        int dir = player.x < x ? -1 : 1;
                        facing = dir;
                        projectiles.add(new double[]{
                            x + width / 2.0, y + 14, dir * 240.0, -25.0, 8, 20, 2.5
                        });
                    }
                }
            }
        }
    }

    private void patrol(double dt) {
        x += vx * dt;
        if (x < patrolMinX) {
            x = patrolMinX;
            vx = Math.abs(vx);
        } else if (x + width > patrolMaxX) {
            x = patrolMaxX - width;
            vx = -Math.abs(vx);
        }
        facing = vx >= 0 ? 1 : -1;
    }

    public Rectangle getBounds() {
        return new Rectangle((int) Math.round(x + 4), (int) Math.round(y + 4), width - 8, height - 6);
    }

    public void draw(Graphics2D g, double time) {
        if (!alive) return;
        int ex = (int) Math.round(x);
        int ey = (int) Math.round(y);

        if (hurtTimer > 0 && ((int) (hurtTimer * 24)) % 2 == 0) {
            g.setColor(Color.WHITE);
            g.fillRect(ex, ey, width, height);
            return;
        }

        if (type == Type.SLIME || type == Type.ICE_SLIME || type == Type.SAND_SLIME) {
            Color c = type == Type.ICE_SLIME ? new Color(56, 189, 248)
                    : (type == Type.SAND_SLIME ? new Color(234, 179, 8) : new Color(34, 197, 94));
            g.setColor(c);
            g.fillArc(ex, ey, width, height * 2 - 4, 0, 180);
            g.setColor(Color.BLACK);
            g.setStroke(new BasicStroke(2f));
            g.drawArc(ex, ey, width, height * 2 - 4, 0, 180);
            g.setColor(Color.WHITE);
            g.fillOval(ex + width / 2 - 8, ey + 10, 6, 6);
            g.fillOval(ex + width / 2 + 2, ey + 10, 6, 6);
            g.setColor(Color.BLACK);
            g.fillOval(ex + width / 2 - 6, ey + 12, 3, 3);
            g.fillOval(ex + width / 2 + 4, ey + 12, 3, 3);
        } else if (type == Type.MUSHROOM) {
            g.setColor(new Color(254, 243, 199));
            g.fillRect(ex + 8, ey + 14, width - 16, height - 14);
            g.setColor(new Color(220, 38, 38));
            g.fillArc(ex, ey, width, 28, 0, 180);
            g.setColor(Color.WHITE);
            g.fillOval(ex + 8, ey + 6, 6, 6);
            g.fillOval(ex + 20, ey + 7, 5, 5);
            g.setColor(Color.BLACK);
            g.fillRect(ex + 11, ey + 19, 3, 4);
            g.fillRect(ex + 20, ey + 19, 3, 4);
        } else if (type == Type.BAT) {
            int flap = (int) (Math.sin(time * 16) * 7);
            int cx = ex + width / 2;
            int cy = ey + height / 2;
            g.setColor(new Color(76, 29, 149));
            g.fillPolygon(new int[]{cx, cx - 20, cx - 10}, new int[]{cy, cy - 8 + flap, cy + 8}, 3);
            g.fillPolygon(new int[]{cx, cx + 20, cx + 10}, new int[]{cy, cy - 8 + flap, cy + 8}, 3);
            g.setColor(new Color(46, 16, 101));
            g.fillOval(cx - 9, cy - 9, 18, 18);
            g.setColor(new Color(244, 63, 94));
            g.fillRect(cx - 4, cy - 2, 3, 3);
            g.fillRect(cx + 2, cy - 2, 3, 3);
        } else if (type == Type.FIRE_MONSTER) {
            g.setColor(new Color(234, 88, 12));
            g.fillRoundRect(ex + 4, ey + 10, width - 8, height - 10, 12, 12);
            g.setColor(new Color(253, 224, 71));
            g.fillPolygon(new int[]{ex + 8, ex + width / 2, ex + width - 8}, new int[]{ey + 12, ey - 5, ey + 12}, 3);
            g.setColor(Color.WHITE);
            g.fillRect(ex + 11, ey + 20, 5, 5);
            g.fillRect(ex + 24, ey + 20, 5, 5);
        } else if (type == Type.DRAGON) {
            int cx = ex + width / 2;
            int cy = ey + height / 2;
            int flap = (int) (Math.sin(time * 9) * 16);

            g.setColor(new Color(153, 27, 27));
            g.fillPolygon(
                new int[]{cx - 10, cx - facing * 56, cx - facing * 30},
                new int[]{cy - 10, cy - 42 + flap, cy + 10},
                3
            );

            g.setColor(new Color(220, 38, 38));
            g.fillOval(cx - 44, cy - 18, 88, 56);

            g.setColor(new Color(251, 191, 36));
            g.fillArc(cx - 28, cy, 56, 34, 180, 180);

            g.setColor(new Color(185, 28, 28));
            int hx = facing == 1 ? cx + 22 : cx - 64;
            g.fillRoundRect(hx, cy - 26, 42, 32, 12, 12);

            g.setColor(new Color(253, 224, 71));
            g.fillOval(hx + (facing == 1 ? 24 : 10), cy - 16, 8, 8);
        }
    }
}
