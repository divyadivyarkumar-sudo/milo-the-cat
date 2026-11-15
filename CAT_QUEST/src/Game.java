import javax.swing.JFrame;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import java.awt.CardLayout;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.PrintWriter;
import java.util.HashSet;
import java.util.Set;

public class Game {
    public JFrame frame;
    public CardLayout layout;
    public JPanel rootPanel;
    public GameMenu menuScreen;
    public GamePanel gamePanel;
    public SoundManager soundManager = new SoundManager();

    public int highScore = 0;
    public int bankedCoins = 0;
    public int highestUnlockedLevel = 1;
    public int timeOfDayMode = 0; // 0: Auto, 1: Day, 2: Night
    public Cat.Skin selectedSkin = Cat.Skin.GINGER;
    public Set<Cat.Skin> unlockedSkins = new HashSet<>();

    private static final String SAVE_FILE = "cat_quest_save.txt";

    public Game() {
        unlockedSkins.add(Cat.Skin.GINGER);
        loadProgress();
    }

    public void start() {
        frame = new JFrame("CAT QUEST – The Lost Treasure");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setResizable(false);

        layout = new CardLayout();
        rootPanel = new JPanel(layout);

        menuScreen = new GameMenu(this);
        gamePanel = new GamePanel(this);

        rootPanel.add(menuScreen, "MENU");
        rootPanel.add(gamePanel, "PLAY");

        frame.setContentPane(rootPanel);
        frame.pack();
        frame.setLocationRelativeTo(null);
        frame.setVisible(true);
    }

    public void startGame(int levelId, boolean resetScore) {
        layout.show(rootPanel, "PLAY");
        gamePanel.loadLevel(levelId, resetScore);
    }

    public void showMainMenu() {
        menuScreen.refreshStats();
        layout.show(rootPanel, "MENU");
    }

    public void onLevelCompleted(int levelId, int score) {
        highScore = Math.max(highScore, score);
        highestUnlockedLevel = Math.min(5, Math.max(highestUnlockedLevel, levelId + 1));
        saveProgress();

        if (levelId < 5) {
            String[] opts = {"Continue to World " + (levelId + 1), "Main Menu"};
            int choice = JOptionPane.showOptionDialog(
                frame,
                "World " + levelId + " Complete!\nScore: " + score,
                "Level Cleared",
                JOptionPane.DEFAULT_OPTION,
                JOptionPane.INFORMATION_MESSAGE,
                null,
                opts,
                opts[0]
            );
            if (choice == 0) {
                startGame(levelId + 1, false);
            } else {
                showMainMenu();
            }
        }
    }

    public void onGameOver(int score, int coins, int levelId) {
        highScore = Math.max(highScore, score);
        saveProgress();
        String[] opts = {"Retry", "Main Menu"};
        int choice = JOptionPane.showOptionDialog(
            frame,
            "Game Over!\nFinal Score: " + score + "\nTotal Coins Collected: " + coins,
            "Game Over",
            JOptionPane.DEFAULT_OPTION,
            JOptionPane.WARNING_MESSAGE,
            null,
            opts,
            opts[0]
        );
        if (choice == 0) {
            startGame(levelId, true);
        } else {
            showMainMenu();
        }
    }

    public void onVictory(int score, int coins) {
        highScore = Math.max(highScore, score);
        highestUnlockedLevel = 5;
        saveProgress();
        String[] opts = {"Play Again", "Main Menu"};
        int choice = JOptionPane.showOptionDialog(
            frame,
            "Congratulations! Milo recovered the Golden Fish Treasure!\n\n" +
            "Total Score: " + score + "\n" +
            "Coins Collected: " + coins + "\n" +
            "Levels Completed: 5 / 5",
            "Victory!",
            JOptionPane.DEFAULT_OPTION,
            JOptionPane.INFORMATION_MESSAGE,
            null,
            opts,
            opts[0]
        );
        if (choice == 0) {
            startGame(1, true);
        } else {
            showMainMenu();
        }
    }

    public void saveProgress() {
        try (PrintWriter out = new PrintWriter(new FileWriter(SAVE_FILE))) {
            out.println("highScore=" + highScore);
            out.println("bankedCoins=" + bankedCoins);
            out.println("highestUnlockedLevel=" + highestUnlockedLevel);
            out.println("timeOfDayMode=" + timeOfDayMode);
            out.println("selectedSkin=" + selectedSkin.name());
            StringBuilder sb = new StringBuilder();
            for (Cat.Skin s : unlockedSkins) {
                if (sb.length() > 0) sb.append(",");
                sb.append(s.name());
            }
            out.println("unlockedSkins=" + sb);
        } catch (Exception ignored) {
        }
    }

    public void loadProgress() {
        File f = new File(SAVE_FILE);
        if (!f.exists()) return;
        try (BufferedReader br = new BufferedReader(new FileReader(f))) {
            String line;
            while ((line = br.readLine()) != null) {
                String[] parts = line.split("=", 2);
                if (parts.length < 2) continue;
                switch (parts[0]) {
                    case "highScore":
                        highScore = Integer.parseInt(parts[1]);
                        break;
                    case "bankedCoins":
                        bankedCoins = Integer.parseInt(parts[1]);
                        break;
                    case "highestUnlockedLevel":
                        highestUnlockedLevel = Integer.parseInt(parts[1]);
                        break;
                    case "timeOfDayMode":
                        timeOfDayMode = Integer.parseInt(parts[1]);
                        break;
                    case "selectedSkin":
                        selectedSkin = Cat.Skin.valueOf(parts[1]);
                        break;
                    case "unlockedSkins":
                        for (String name : parts[1].split(",")) {
                            if (!name.isEmpty()) unlockedSkins.add(Cat.Skin.valueOf(name));
                        }
                        break;
                }
            }
        } catch (Exception ignored) {
        }
    }
}
