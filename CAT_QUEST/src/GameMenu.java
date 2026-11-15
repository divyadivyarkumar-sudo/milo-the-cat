import javax.swing.BorderFactory;
import javax.swing.Box;
import javax.swing.BoxLayout;
import javax.swing.JButton;
import javax.swing.JCheckBox;
import javax.swing.JComboBox;
import javax.swing.JDialog;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JSlider;
import javax.swing.SwingConstants;
import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Component;
import java.awt.Dimension;
import java.awt.Font;
import java.awt.GridLayout;

public class GameMenu extends JPanel {
    private final Game game;
    private final JLabel statsLabel;
    private final JLabel titleLabel;
    private final JLabel subtitleLabel;
    private final JLabel footerLabel;

    public GameMenu(Game game) {
        this.game = game;
        setLayout(new BorderLayout(20, 20));
        setBackground(new Color(15, 23, 42));
        setBorder(BorderFactory.createEmptyBorder(36, 48, 36, 48));

        // Title Section
        JPanel header = new JPanel();
        header.setLayout(new BoxLayout(header, BoxLayout.Y_AXIS));
        header.setOpaque(false);

        titleLabel = new JLabel("CAT QUEST – THE LOST TREASURE", SwingConstants.CENTER);
        titleLabel.setAlignmentX(Component.CENTER_ALIGNMENT);
        titleLabel.setFont(new Font("SansSerif", Font.BOLD, 34));
        titleLabel.setForeground(new Color(251, 191, 36));

        subtitleLabel = new JLabel("Help Milo the Cat travel across 5 worlds and recover the Golden Fish Treasure", SwingConstants.CENTER);
        subtitleLabel.setAlignmentX(Component.CENTER_ALIGNMENT);
        subtitleLabel.setFont(new Font("SansSerif", Font.PLAIN, 15));
        subtitleLabel.setForeground(new Color(203, 213, 225));

        statsLabel = new JLabel("", SwingConstants.CENTER);
        statsLabel.setAlignmentX(Component.CENTER_ALIGNMENT);
        statsLabel.setFont(new Font("Monospaced", Font.BOLD, 14));
        statsLabel.setForeground(new Color(52, 211, 153));

        header.add(titleLabel);
        header.add(Box.createVerticalStrut(8));
        header.add(subtitleLabel);
        header.add(Box.createVerticalStrut(14));
        header.add(statsLabel);
        add(header, BorderLayout.NORTH);

        // Menu Buttons
        JPanel center = new JPanel(new GridLayout(6, 1, 12, 12));
        center.setOpaque(false);
        center.setBorder(BorderFactory.createEmptyBorder(10, 220, 10, 220));

        JButton startBtn = styledButton("Start Game", new Color(245, 158, 11), new Color(15, 23, 42));
        JButton worldsBtn = styledButton("World Select & Skins", new Color(30, 41, 59), Color.WHITE);
        JButton instructionsBtn = styledButton("Instructions", new Color(30, 41, 59), Color.WHITE);
        JButton settingsBtn = styledButton("Settings", new Color(30, 41, 59), Color.WHITE);
        JButton exitBtn = styledButton("Exit", new Color(127, 29, 29), Color.WHITE);

        startBtn.addActionListener(e -> game.startGame(1, true));
        worldsBtn.addActionListener(e -> showWorldsAndSkinsDialog());
        instructionsBtn.addActionListener(e -> showInstructionsDialog());
        settingsBtn.addActionListener(e -> showSettingsDialog());
        exitBtn.addActionListener(e -> System.exit(0));

        center.add(startBtn);
        center.add(worldsBtn);
        center.add(instructionsBtn);
        center.add(settingsBtn);
        center.add(exitBtn);

        add(center, BorderLayout.CENTER);

        footerLabel = new JLabel("Controls: Left/Right Arrows = Move | Space = Jump & Double Jump | Shift = Speed Boost | Esc = Pause", SwingConstants.CENTER);
        footerLabel.setFont(new Font("SansSerif", Font.PLAIN, 13));
        footerLabel.setForeground(new Color(148, 163, 184));
        add(footerLabel, BorderLayout.SOUTH);

        refreshStats();
    }

    public void refreshStats() {
        boolean dayUi = (game.timeOfDayMode == 1);
        setBackground(dayUi ? new Color(248, 250, 252) : new Color(15, 23, 42));
        titleLabel.setForeground(dayUi ? new Color(180, 83, 9) : new Color(251, 191, 36));
        subtitleLabel.setForeground(dayUi ? new Color(71, 85, 105) : new Color(203, 213, 225));
        statsLabel.setForeground(dayUi ? new Color(5, 150, 105) : new Color(52, 211, 153));
        footerLabel.setForeground(dayUi ? new Color(100, 116, 139) : new Color(148, 163, 184));

        statsLabel.setText(
            "High Score: " + game.highScore +
            "   |   Banked Coins: " + game.bankedCoins +
            "   |   Unlocked Worlds: " + game.highestUnlockedLevel + "/5" +
            "   |   Skin: " + game.selectedSkin.displayName
        );
        repaint();
    }

    private JButton styledButton(String text, Color bg, Color fg) {
        JButton btn = new JButton(text);
        btn.setFont(new Font("SansSerif", Font.BOLD, 16));
        btn.setBackground(bg);
        btn.setForeground(fg);
        btn.setFocusPainted(false);
        btn.setPreferredSize(new Dimension(240, 46));
        return btn;
    }

    private void showInstructionsDialog() {
        String text =
            "CAT QUEST – THE LOST TREASURE\n\n" +
            "Controls:\n" +
            "  Left / Right Arrow : Move Milo left and right\n" +
            "  Spacebar           : Jump (Press twice to Double Jump)\n" +
            "  Shift              : Speed Boost\n" +
            "  Escape             : Pause Game\n\n" +
            "Five Adventure Worlds:\n" +
            "  1. Green Forest (Easy) - Collect 20 coins & reach the Forest Gate\n" +
            "  2. Frozen Mountains (Medium) - Slippery ice, falling icicles, collect 30 coins\n" +
            "  3. Desert Kingdom (Medium) - Cacti, moving platforms, find the Hidden Key\n" +
            "  4. Mystery Cave (Hard) - Dark cavern, secret wall path, hidden chests\n" +
            "  5. Dragon Castle (Final Boss) - Defeat the Dragon & recover the Golden Fish!\n\n" +
            "Power-Ups:\n" +
            "  Heart (+1 Life), Shield (Protects from hit), Magnet (Attracts coins),\n" +
            "  Lightning (Speed boost), 2x Feather (Triple Jump).";
        JOptionPane.showMessageDialog(this, text, "Instructions", JOptionPane.INFORMATION_MESSAGE);
    }

    private void showSettingsDialog() {
        JDialog dlg = new JDialog(game.frame, "Settings", true);
        dlg.setSize(380, 280);
        dlg.setLocationRelativeTo(this);
        JPanel p = new JPanel(new GridLayout(5, 1, 10, 10));
        p.setBorder(BorderFactory.createEmptyBorder(18, 22, 18, 22));

        JCheckBox musicBox = new JCheckBox("Background Music", game.soundManager.isMusicEnabled());
        JCheckBox sfxBox = new JCheckBox("Sound Effects", game.soundManager.isSfxEnabled());
        JSlider volSlider = new JSlider(0, 100, (int) (game.soundManager.getVolume() * 100));

        String[] modes = {"Auto per World", "Day", "Night"};
        JComboBox<String> skyCombo = new JComboBox<>(modes);
        skyCombo.setSelectedIndex(game.timeOfDayMode);

        JButton saveBtn = new JButton("Save Settings");
        saveBtn.addActionListener(e -> {
            game.soundManager.setMusicEnabled(musicBox.isSelected());
            game.soundManager.setSfxEnabled(sfxBox.isSelected());
            game.soundManager.setVolume(volSlider.getValue() / 100f);
            game.timeOfDayMode = skyCombo.getSelectedIndex();
            game.saveProgress();
            refreshStats();
            dlg.dispose();
        });

        p.add(musicBox);
        p.add(sfxBox);
        p.add(volSlider);
        p.add(skyCombo);
        p.add(saveBtn);
        dlg.add(p);
        dlg.setVisible(true);
    }

    private void showWorldsAndSkinsDialog() {
        JDialog dlg = new JDialog(game.frame, "Worlds & Cat Skins", true);
        dlg.setSize(480, 420);
        dlg.setLocationRelativeTo(this);
        JPanel p = new JPanel(new GridLayout(0, 1, 8, 8));
        p.setBorder(BorderFactory.createEmptyBorder(16, 20, 16, 20));

        p.add(new JLabel("Select Unlocked World:"));
        for (int i = 1; i <= 5; i++) {
            final int lvlId = i;
            Level preview = Level.create(lvlId);
            boolean unlocked = lvlId <= game.highestUnlockedLevel;
            JButton btn = new JButton(
                "World " + lvlId + ": " + preview.name + " (" + preview.difficulty + ")" +
                (unlocked ? " - Play" : " [Locked]")
            );
            btn.setEnabled(unlocked);
            btn.addActionListener(e -> {
                dlg.dispose();
                game.startGame(lvlId, true);
            });
            p.add(btn);
        }

        p.add(new JLabel("Cat Skins (Banked Coins: " + game.bankedCoins + "):"));
        JComboBox<Cat.Skin> skinCombo = new JComboBox<>(Cat.Skin.values());
        skinCombo.setSelectedItem(game.selectedSkin);
        JButton equipBtn = new JButton("Unlock / Equip Selected Skin");
        equipBtn.addActionListener(e -> {
            Cat.Skin chosen = (Cat.Skin) skinCombo.getSelectedItem();
            if (chosen == null) return;
            if (game.unlockedSkins.contains(chosen)) {
                game.selectedSkin = chosen;
                game.saveProgress();
                refreshStats();
                JOptionPane.showMessageDialog(dlg, "Equipped " + chosen.displayName + "!");
            } else if (game.bankedCoins >= chosen.cost) {
                game.bankedCoins -= chosen.cost;
                game.unlockedSkins.add(chosen);
                game.selectedSkin = chosen;
                game.saveProgress();
                refreshStats();
                JOptionPane.showMessageDialog(dlg, "Unlocked & equipped " + chosen.displayName + "!");
            } else {
                JOptionPane.showMessageDialog(dlg, "Need " + chosen.cost + " coins to unlock " + chosen.displayName + ".");
            }
        });
        p.add(skinCombo);
        p.add(equipBtn);

        dlg.add(p);
        dlg.setVisible(true);
    }
}
