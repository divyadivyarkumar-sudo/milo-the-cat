# CAT QUEST – The Lost Treasure (Java Swing Edition)

A 2D adventure platformer game written in **Java** using **Java Swing**, **Java AWT (`Graphics2D`)**, **Java `Timer`**, **`BufferedImage`**, **`javax.sound.sampled.Clip`**, and **File I/O** persistence.

## Project Structure

```
CAT_QUEST/
├── src/
│   ├── Main.java
│   ├── Game.java
│   ├── GamePanel.java
│   ├── GameMenu.java
│   ├── Cat.java
│   ├── Coin.java
│   ├── Enemy.java
│   ├── Platform.java
│   ├── PowerUp.java
│   ├── Level.java
│   ├── Collision.java
│   └── SoundManager.java
└── README.md
```

## How to Compile & Run (JDK 8+)

From inside the `CAT_QUEST` directory:

```bash
mkdir -p out
javac -d out src/*.java
java -cp out Main
```

## Controls
- **Left / Right Arrow** (or `A` / `D`): Move Milo left and right
- **Spacebar** (or `Up Arrow` / `W`): Jump (press twice for **Double Jump**)
- **Shift**: Speed Boost
- **Escape**: Pause / Resume

## Features
- **5 Adventure Worlds**: Green Forest, Frozen Mountains, Desert Kingdom, Mystery Cave, and Dragon Castle (Final Boss).
- **Enemies & Obstacles**: Slimes, Mushrooms, Ice/Sand Slimes, Flying Bats, Fire Monsters, Dragon Boss, spikes, falling icicles/rocks, cacti, fire traps, slippery ice, and moving platforms.
- **Power-Ups**: Heart, Shield, Magnet, Lightning, and Triple Jump.
- **Secrets & Progression**: Checkpoints, treasure chests, hidden Pharaoh Key, secret vault door, passable cave wall, unlockable cat skins, and automatic `cat_quest_save.txt` file persistence.
