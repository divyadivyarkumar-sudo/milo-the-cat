import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Graphics2D;

public class Coin {
    public double x;
    public double y;
    public boolean isGolden;
    public boolean collected = false;
    public double bobOffset;

    public Coin(double x, double y, boolean isGolden) {
        this.x = x;
        this.y = y;
        this.isGolden = isGolden;
        this.bobOffset = (x % 100) * 0.05;
    }

    public int getPoints() {
        return isGolden ? 50 : 10;
    }

    public void draw(Graphics2D g, double time) {
        if (collected) return;

        double bobY = y + Math.sin(time * 4.0 + bobOffset) * 4.0;
        double spin = 0.35 + 0.65 * Math.abs(Math.cos(time * 4.0 + bobOffset));
        int radius = isGolden ? 13 : 10;
        int drawW = Math.max(5, (int) Math.round(radius * 2 * spin));
        int drawH = radius * 2;
        int cx = (int) Math.round(x - drawW / 2.0);
        int cy = (int) Math.round(bobY - drawH / 2.0);

        if (isGolden) {
            g.setColor(new Color(250, 204, 21, 65));
            g.fillOval((int) Math.round(x - 18), (int) Math.round(bobY - 18), 36, 36);
        }

        g.setColor(isGolden ? new Color(253, 224, 71) : new Color(245, 158, 11));
        g.fillOval(cx, cy, drawW, drawH);
        g.setColor(isGolden ? new Color(202, 138, 4) : new Color(180, 83, 9));
        g.setStroke(new BasicStroke(2f));
        g.drawOval(cx, cy, drawW, drawH);

        g.setColor(isGolden ? new Color(254, 249, 195) : new Color(253, 230, 138));
        g.fillOval(cx + drawW / 4, cy + drawH / 4, Math.max(2, drawW / 2), drawH / 2);
    }
}
