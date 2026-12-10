class AmbientAudioEngine {
  private audioCtx: AudioContext | null = null;
  private timer: number | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private isPlaying = false;
  private currentStep = 0;

  private playSynthTone(freq: number, softFade: boolean) {
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    if (softFade) {
      gain.gain.setValueAtTime(0.005, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.18);
    } else {
      gain.gain.setValueAtTime(0.055, now);
    }
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.9);
  }

  start(options: {
    baseFreq: number;
    customAudioDataUrl: string | null;
    softFade: boolean;
    onProgressTick?: () => void;
  }) {
    this.stop();
    this.isPlaying = true;

    if (options.customAudioDataUrl) {
      try {
        const audio = new Audio(options.customAudioDataUrl);
        audio.loop = true;
        audio.volume = options.softFade ? 0.1 : 0.75;
        this.htmlAudio = audio;
        void audio.play();

        if (options.softFade) {
          let vol = 0.1;
          const fadeTimer = window.setInterval(() => {
            if (!this.htmlAudio || !this.isPlaying) {
              window.clearInterval(fadeTimer);
              return;
            }
            vol = Math.min(0.75, vol + 0.1);
            this.htmlAudio.volume = vol;
            if (vol >= 0.75) window.clearInterval(fadeTimer);
          }, 180);
        }

        if (options.onProgressTick) {
          this.timer = window.setInterval(options.onProgressTick, 750);
        }
        return;
      } catch {
        // Fall back to gentle Web Audio synth if custom file cannot play
      }
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }

      const ratios = [1, 1.25, 1.5, 1.667, 1.5, 1.25];
      this.currentStep = 0;
      this.playSynthTone(options.baseFreq * ratios[0], options.softFade);

      this.timer = window.setInterval(() => {
        if (!this.isPlaying) return;
        this.currentStep = (this.currentStep + 1) % ratios.length;
        this.playSynthTone(
          options.baseFreq * ratios[this.currentStep],
          options.softFade,
        );
        options.onProgressTick?.();
      }, 720);
    } catch {
      // Audio playback blocked or unavailable
    }
  }

  stop() {
    this.isPlaying = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.currentTime = 0;
      this.htmlAudio = null;
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
