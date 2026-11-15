import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.Rectangle;
import java.awt.image.BufferedImage;
import java.io.File;
import javax.imageio.ImageIO;

public class Cat {
    public enum Skin {
        GINGER("Milo Classic", 0, new Color(234, 140, 46), new Color(253, 230, 189), new Color(220, 38, 38)),
        TUXEDO("Tuxedo Whiskers", 30, new Color(30, 41, 59), new Color(248, 250, 252), new Color(37, 99, 235)),
        SNOW("Snow Leopard", 60, new Color(226, 232, 240), Color.WHITE, new Color(2, 132, 199)),
        PHARAOH("Desert Pharaoh", 90, new Color(217, 119, 6), new Color(254, 243, 199), new Color(13, 148, 136)),
        NINJA("Shadow Ninja", 120, new Color(24, 24, 27), new Color(63, 63, 70), new Color(225, 29, 72)),
        GOLDEN("Golden Guardian", 180, new Color(245, 158, 11), new Color(254, 249, 195), new Color(124, 58, 237));

        public final String displayName;
        public final int cost;
        public final Color body;
        public final Color belly;
        public final Color scarf;

        Skin(String displayName, int cost, Color body, Color belly, Color scarf) {
            this.displayName = displayName;
            this.cost = cost;
            this.body = body;
            this.belly = belly;
            this.scarf = scarf;
        }
    }

    public double x, y;
    public int width = 34;
    public int height = 36;
    public double vx = 0, vy = 0;
    public int facing = 1;
    public boolean onGround = false;
    public boolean onIce = false;

    public int jumpsUsed = 0;
    public int maxJumps = 2;
    public int hp = 100;
    public int maxHp = 100;
    public int lives = 3;
    public int maxLives = 5;

    public double invulnTimer = 0;
    public double shieldTimer = 0;
    public double magnetTimer = 0;
    public double lightningTimer = 0;
    public double doubleJumpTimer = 0;

    public double respawnX, respawnY;
    public boolean hasKey = false;
    public double animTime = 0;
    public Skin skin = Skin.GINGER;

    private BufferedImage customSprite;

    public Cat(double startX, double startY, Skin skin) {
        this.x = startX;
        this.y = startY;
        this.respawnX = startX;
        this.respawnY = startY;
        this.skin = skin;
        loadSpriteIfPresent();
    }

    private void loadSpriteIfPresent() {
        try {
            File spriteFile = new File("assets/cat/milo.png");
            if (spriteFile.exists()) {
                customSprite = ImageIO.read(spriteFile);
            }
        } catch (Exception ignored) {
        }
    }

    public void updateTimers(double dt) {
        if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
        if (shieldTimer > 0) shieldTimer = Math.max(0, shieldTimer - dt);
        if (magnetTimer > 0) magnetTimer = Math.max(0, magnetTimer - dt);
        if (lightningTimer > 0) lightningTimer = Math.max(0, lightningTimer - dt);
        if (doubleJumpTimer > 0) {
            doubleJumpTimer = Math.max(0, doubleJumpTimer - dt);
            maxJumps = 3;
        } else {
            maxJumps = 2;
        }
    }

    public boolean tryJump(SoundManager sound) {
        if (onGround) {
            vy = -565;
            onGround = false;
            jumpsUsed = 1;
            sound.playJump();
            return true;
        } else if (jumpsUsed < maxJumps) {
            vy = -525;
            jumpsUsed++;
            sound.playDoubleJump();
            return true;
        }
        return false;
    }

    public Rectangle getBounds() {
        return new Rectangle((int) Math.round(x), (int) Math.round(y), width, height);
    }

    public void draw(Graphics2D g, double time) {
        if (invulnTimer > 0 && ((int) (invulnTimer * 18)) % 2 == 0) {
            return; // Blink during invulnerability frames
        }

        int cx = (int) Math.round(x + width / 2.0);
        int cy = (int) Math.round(y + height / 2.0);

        // Magnet aura
        if (magnetTimer > 0) {
            g.setColor(new Color(192, 132, 252, 150));
            g.setStroke(new BasicStroke(2f));
            int r = 28 + (int) (Math.sin(time * 8) * 3);
            g.drawOval(cx - r, cy - r, r * 2, r * 2);
        }

        // Shield bubble
        if (shieldTimer > 0) {
            g.setColor(new Color(56, 189, 248, 60));
            g.fillOval(cx - 28, cy - 28, 56, 56);
            g.setColor(new Color(56, 189, 248));
            g.setStroke(new BasicStroke(2.5f));
            g.drawOval(cx - 28, cy - 28, 56, 56);
        }

        if (customSprite != null) {
            if (facing == 1) {
                g.drawImage(customSprite, (int) x, (int) y, width, height, null);
            } else {
                g.drawImage(customSprite, (int) x + width, (int) y, -width, height, null);
            }
            return;
        }

        // Procedural Milo vector drawing
        int runSwing = (onGround && Math.abs(vx) > 20) ? (int) (Math.sin(animTime) * 5) : 0;
        int tailWag = (int) (Math.sin(time * 7) * 4);

        // Tail
        g.setColor(skin.body);
        g.setStroke(new BasicStroke(5f, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));
        g.drawLine(cx - facing * 10, cy + 8, cx - facing * 19, cy - 4 + tailWag);

        // Paws
        g.setColor(skin.belly);
        g.fillOval(cx - 8 + runSwing, cy + 12, 8, 8);
        g.fillOval(cx + 1 - runSwing, cy + 12, 8, 8);

        // Body
        g.setColor(skin.body);
        g.fillRoundRect(cx - 12, cy - 2, 24, 17, 10, 10);

        // Belly
        g.setColor(skin.belly);
        g.fillOval(cx - 5 + facing * 2, cy + 2, 12, 11);

        // Scarf
        g.setColor(skin.scarf);
        g.fillRect(cx - 12, cy - 3, 24, 5);
        g.fillRect(cx - facing * 18, cy, 8, 5);

        // Head
        g.setColor(skin.body);
        g.fillOval(cx - 12, cy - 22, 24, 24);

        // Ears
        int[] lx = {cx - 10, cx - 11, cx - 3};
        int[] ly = {cy - 16, cy - 27, cy - 20};
        g.fillPolygon(lx, ly, 3);
        int[] rx = {cx + 3, cx + 11, cx + 10};
        int[] ry = {cy - 20, cy - 27, cy - 16};
        g.fillPolygon(rx, ry, 3);

        // Eyes
        g.setColor(Color.BLACK);
        g.fillOval(cx + facing * 3 - 6, cy - 14, 4, 4);
        g.fillOval(cx + facing * 3 + 2, cy - 14, 4, 4);

        // Nose
        g.setColor(new Color(251, 113, 133));
        g.fillOval(cx + facing * 3 - 1, cy - 9, 4, 3);
    }
}
