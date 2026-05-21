import { Audio } from 'expo-av';
import { API_URL } from '../config';

class AudioPlayer {
  private sound: Audio.Sound | null = null;
  private isMuted: boolean = false;

  async play(audioUrl: string): Promise<void> {
    if (this.isMuted) return;

    try {
      if (this.sound) {
        await this.sound.unloadAsync();
      }

      // Check if URL is absolute or relative
      const uri = audioUrl.startsWith('http') 
        ? audioUrl 
        : `${API_URL}${audioUrl}`;

      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true }
      );
      
      this.sound = sound;
      await sound.playAsync();
    } catch (error) {
      console.error('Failed to play audio:', error);
    }
  }

  async stop(): Promise<void> {
    try {
      await this.sound?.stopAsync();
    } catch (error) {
      console.error('Failed to stop audio:', error);
    }
  }

  setMute(mute: boolean) {
    this.isMuted = mute;
    if (mute) {
      this.stop();
    }
  }

  getMute(): boolean {
    return this.isMuted;
  }
}

export const audioPlayer = new AudioPlayer();
