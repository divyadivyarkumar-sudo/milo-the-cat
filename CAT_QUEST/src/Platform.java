import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.Rectangle;

public class Platform {
    public enum Type {
        SOLID,
        ICE,
        MOVING,
        SECRET_WALL,
        BRIDGE
    }

    public double x;
    public double y;
    public int width;
    public int height;
    public Type type;

    // Moving platform properties
    public double originX;
    public double originY;
    public double moveX;
    public double moveY;
    public double speed;
    public double phase;
    public double dx;
    public double dy;

    // Secret wall state
    public boolean revealed = false;

    public Platform(double x, double y, int width, int height, Type type) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
        this.originX = x;
        this.originY = y;
    }

    public static Platform moving(double x, double y, int width, double moveX, double moveY, double speed) {
        Platform p = new Platform(x, y, width, 22, Type.MOVING);
        p.moveX = moveX;
        p.moveY = moveY;
        p.speed = speed;
        return p;
    }

    public void update(double dt) {
        if (type == Type.MOVING) {
            double prevX = x;
            double prevY = y;
            phase += dt * speed;
            double factor = (Math.sin(phase) + 1.0) * 0.5;
            x = originX + moveX * factor;
            y = originY + moveY * factor;
            dx = x - prevX;
            dy = y - prevY;
        }
    }

    public Rectangle getBounds() {
        return new Rectangle((int) Math.round(x), (int) Math.round(y), width, height);
    }

    public void draw(Graphics2D g, int biome, double time) {
        int px = (int) Math.round(x);
        int py = (int) Math.round(y);

        if (type == Type.SECRET_WALL) {
            Color fill = revealed ? new Color(71, 85, 105, 65) : new Color(71, 85, 105, 225);
            g.setColor(fill);
            g.fillRect(px, py, width, height);
            g.setColor(revealed ? new Color(56, 189, 248) : new Color(148, 163, 184));
            g.setStroke(new BasicStroke(2f));
            g.drawRect(px, py, width, height);
            g.drawLine(px + 8, py + 18, px + 18, py + 45);
            g.drawLine(px + 18, py + 45, px + 10, py + 76);
            return;
        }

        if (type == Type.ICE) {
            g.setColor(new Color(186, 230, 253));
            g.fillRect(px, py, width, height);
            g.setColor(new Color(240, 249, 255));
            g.fillRect(px, py, width, 7);
            g.setColor(new Color(56, 189, 248));
            g.setStroke(new BasicStroke(2f));
            g.drawRect(px, py, width, height);
            return;
        }

        if (type == Type.MOVING) {
            g.setColor(biome == 5 ? new Color(127, 29, 29) : new Color(146, 64, 14));
            g.fillRect(px, py, width, height);
            g.setColor(new Color(251, 191, 36));
            g.fillRect(px, py, width, 6);
            g.setColor(new Color(69, 26, 3));
            g.drawRect(px, py, width, height);
            return;
        }

        Color body;
        Color top;
        Color border;
        switch (biome) {
            case 2: // Frozen
                body = new Color(71, 85, 105);
                top = new Color(224, 242, 254);
                border = new Color(56, 189, 248);
                break;
            case 3: // Desert
                body = new Color(180, 83, 9);
                top = new Color(251, 191, 36);
                border = new Color(146, 64, 14);
                break;
            case 4: // Cave
                body = new Color(51, 65, 85);
                top = new Color(100, 116, 139);
                border = new Color(30, 41, 59);
                break;
            case 5: // Castle
                body = new Color(63, 63, 70);
                top = new Color(220, 38, 38);
                border = new Color(24, 24, 27);
                break;
            default: // Forest
                body = new Color(120, 53, 15);
                top = new Color(34, 197, 94);
                border = new Color(21, 128, 61);
                break;
        }

        g.setColor(body);
        g.fillRect(px, py, width, height);
        g.setColor(top);
        g.fillRect(px, py, width, 8);
        g.setColor(border);
        g.setStroke(new BasicStroke(2f));
        g.drawRect(px, py, width, height);
    }
}
