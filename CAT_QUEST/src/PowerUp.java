import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Font;
import java.awt.Graphics2D;

public class PowerUp {
    public enum Type {
        HEART,
        SHIELD,
        MAGNET,
        LIGHTNING,
        DOUBLE_JUMP
    }

    public Type type;
    public double x;
    public double y;
    public boolean collected = false;
    public double bobOffset;

    public PowerUp(Type type, double x, double y) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.bobOffset = (x % 80) * 0.06;
    }

    public void draw(Graphics2D g, double time) {
        if (collected) return;

        double cy = y + Math.sin(time * 3.5 + bobOffset) * 5.0;
        int ix = (int) Math.round(x);
        int iy = (int) Math.round(cy);

        Color bg;
        String label;
        switch (type) {
            case HEART:
                bg = new Color(244, 63, 94);
                label = "+1";
                break;
            case SHIELD:
                bg = new Color(14, 165, 233);
                label = "S";
                break;
            case MAGNET:
                bg = new Color(168, 85, 247);
                label = "M";
                break;
            case LIGHTNING:
                bg = new Color(234, 179, 8);
                label = "Z";
                break;
            default:
                bg = new Color(16, 185, 129);
                label = "2x";
                break;
        }

        g.setColor(new Color(255, 255, 255, 60));
        g.fillOval(ix - 18, iy - 18, 36, 36);

        g.setColor(bg);
        g.fillOval(ix - 14, iy - 14, 28, 28);
        g.setColor(Color.WHITE);
        g.setStroke(new BasicStroke(2f));
        g.drawOval(ix - 14, iy - 14, 28, 28);

        g.setFont(new Font("SansSerif", Font.BOLD, 12));
        int tw = g.getFontMetrics().stringWidth(label);
        g.drawString(label, ix - tw / 2, iy + 4);
    }
}
