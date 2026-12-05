import { GAME_SOUNDS, type TGameSound } from "@domain/models/game-sound.model";

export interface ISoundPlayer {
  preload(): void;
  play(sound: TGameSound): void;
}

export class SoundPlayer implements ISoundPlayer {
  private audioCache = new Map<TGameSound, HTMLAudioElement>();

  constructor(private readonly basePath = "/sounds") {}

  preload() {
    Object.values(GAME_SOUNDS).forEach((sound) => this.getAudio(sound));
  }

  play(sound: TGameSound) {
    const audio = this.getAudio(sound);

    audio.currentTime = 0;
    audio.play().catch(() => null);
  }

  private getAudio(sound: TGameSound) {
    const cached = this.audioCache.get(sound);

    if (cached) return cached;

    const audio = new Audio(`${this.basePath}/${sound}.mp3`);
    audio.preload = "auto";
    this.audioCache.set(sound, audio);

    return audio;
  }
}
