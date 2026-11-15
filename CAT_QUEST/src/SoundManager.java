import javax.sound.sampled.AudioFormat;
import javax.sound.sampled.AudioSystem;
import javax.sound.sampled.Clip;
import javax.sound.sampled.FloatControl;
import javax.swing.Timer;
import java.io.File;

public class SoundManager {
    private boolean musicEnabled = true;
    private boolean sfxEnabled = true;
    private float volume = 0.7f;
    private Timer musicTimer;
    private int currentBiome = -1;
    private int noteIdx = 0;

    public void setMusicEnabled(boolean enabled) {
        this.musicEnabled = enabled;
        if (!enabled) {
            stopMusic();
        } else if (currentBiome > 0) {
            startMusic(currentBiome);
        }
    }

    public boolean isMusicEnabled() {
        return musicEnabled;
    }

    public void setSfxEnabled(boolean enabled) {
        this.sfxEnabled = enabled;
    }

    public boolean isSfxEnabled() {
        return sfxEnabled;
    }

    public void setVolume(float vol) {
        this.volume = Math.max(0f, Math.min(1f, vol));
    }

    public float getVolume() {
        return volume;
    }

    public void playJump() {
        playTone(340, 110, 0.25);
    }

    public void playDoubleJump() {
        playTone(540, 130, 0.28);
    }

    public void playCoin(boolean golden) {
        if (golden) {
            playTone(1046, 90, 0.3);
            playTone(1396, 130, 0.25);
        } else {
            playTone(987, 100, 0.25);
        }
    }

    public void playPowerUp() {
        playTone(659, 100, 0.28);
        playTone(880, 140, 0.28);
    }

    public void playHurt() {
        playTone(180, 180, 0.35);
    }

    public void playStomp() {
        playTone(260, 100, 0.3);
    }

    public void playCheckpoint() {
        playTone(784, 150, 0.28);
    }

    public void playVictory() {
        playTone(784, 150, 0.3);
        playTone(1046, 280, 0.32);
    }

    public void startMusic(int biome) {
        if (currentBiome == biome && musicTimer != null && musicTimer.isRunning()) {
            return;
        }
        stopMusic();
        currentBiome = biome;
        if (!musicEnabled) return;

        final double[][] melodies = {
            {392, 440, 494, 587, 494, 440, 392, 330},
            {523, 659, 587, 494, 440, 523, 494, 392},
            {330, 349, 440, 494, 440, 349, 330, 294},
            {262, 311, 392, 311, 294, 349, 262, 233},
            {220, 262, 330, 294, 220, 349, 330, 247}
        };
        final double[] notes = melodies[Math.max(0, Math.min(4, biome - 1))];
        noteIdx = 0;

        musicTimer = new Timer(280, e -> {
            if (!musicEnabled) return;
            double freq = notes[noteIdx % notes.length];
            noteIdx++;
            playToneInternal(freq, 220, 0.10, false);
        });
        musicTimer.start();
    }

    public void stopMusic() {
        if (musicTimer != null) {
            musicTimer.stop();
            musicTimer = null;
        }
    }

    // Plays optional WAV file if placed in assets/sounds/, otherwise synthesizes via AudioSystem Clip
    public void playSoundFileOrTone(String wavPath, double fallbackFreq, int ms) {
        if (!sfxEnabled) return;
        File file = new File(wavPath);
        if (file.exists()) {
            new Thread(() -> {
                try {
                    Clip clip = AudioSystem.getClip();
                    clip.open(AudioSystem.getAudioInputStream(file));
                    clip.start();
                } catch (Exception ignored) {
                }
            }).start();
        } else {
            playTone(fallbackFreq, ms, 0.25);
        }
    }

    private void playTone(double freq, int durationMs, double amp) {
        if (!sfxEnabled || volume <= 0f) return;
        playToneInternal(freq, durationMs, amp, true);
    }

    private void playToneInternal(double freq, int durationMs, double amp, boolean isSfx) {
        if (volume <= 0f) return;
        new Thread(() -> {
            try {
                float sampleRate = 22050f;
                int samples = (int) ((durationMs / 1000.0) * sampleRate);
                byte[] buffer = new byte[samples * 2];
                double effectiveAmp = amp * volume * (isSfx ? 1.0 : 0.65);

                for (int i = 0; i < samples; i++) {
                    double env = 1.0 - ((double) i / samples);
                    double angle = 2.0 * Math.PI * i * freq / sampleRate;
                    short val = (short) (Math.sin(angle) * 32767.0 * effectiveAmp * env);
                    buffer[2 * i] = (byte) (val & 0xFF);
                    buffer[2 * i + 1] = (byte) ((val >> 8) & 0xFF);
                }

                AudioFormat format = new AudioFormat(sampleRate, 16, 1, true, false);
                Clip clip = AudioSystem.getClip();
                clip.open(format, buffer, 0, buffer.length);
                if (clip.isControlSupported(FloatControl.Type.MASTER_GAIN)) {
                    FloatControl gain = (FloatControl) clip.getControl(FloatControl.Type.MASTER_GAIN);
                    float dB = (float) (Math.log10(Math.max(0.01, volume)) * 20.0);
                    gain.setValue(Math.max(gain.getMinimum(), Math.min(gain.getMaximum(), dB)));
                }
                clip.start();
                Thread.sleep(durationMs + 30L);
                clip.close();
            } catch (Exception ignored) {
            }
        }).start();
    }
}
