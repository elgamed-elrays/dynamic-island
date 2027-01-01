import { AdhanVoiceId } from '../types/island';

// Lightweight Web Audio API ambient loop synthesizer + real Adhan audio playback for the Dynamic Island

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private intervalId: number | null = null;
  private step = 0;
  private playing = false;
  private baseFreq = 220;
  private volume = 0.68;
  private adhanAudio: HTMLAudioElement | null = null;
  private adhanIntroAudio: HTMLAudioElement | null = null;
  private reminderAudio: HTMLAudioElement | null = null;
  private adhanIntroTimer: number | null = null;
  private adhanSessionId = 0;
  private adhanPlaying = false;
  private adhanMuted = false;

  private ensureContext(): boolean {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.16;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return true;
  }

  private playChordNote(freq: number, duration = 1.4): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.45, now + 0.08);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public start(baseFreq: number): void {
    this.baseFreq = baseFreq;
    if (!this.ensureContext()) return;
    if (this.playing) return;
    this.playing = true;

    const intervals = [1, 1.25, 1.5, 1.875];
    const trigger = () => {
      if (!this.playing) return;
      const ratio = intervals[this.step % intervals.length];
      this.playChordNote(this.baseFreq * ratio, 1.5);
      if (this.step % 2 === 0) {
        this.playChordNote(this.baseFreq * 0.5, 1.8);
      }
      this.step += 1;
    };

    trigger();
    this.intervalId = window.setInterval(trigger, 950);
  }

  public setBaseFreq(baseFreq: number): void {
    this.baseFreq = baseFreq;
  }

  public stop(): void {
    this.playing = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  public setVolume(percent: number): void {
    this.volume = Math.max(0, Math.min(1, percent / 100));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.volume * 0.16,
        this.ctx.currentTime,
        0.04,
      );
    }
    if (this.adhanAudio) {
      this.adhanAudio.volume = Math.max(0.15, Math.min(1, this.volume));
    }
    if (this.adhanIntroAudio) {
      this.adhanIntroAudio.volume = Math.max(0.25, Math.min(1, this.volume));
    }
    if (this.reminderAudio) {
      this.reminderAudio.volume = Math.max(0.35, Math.min(1, this.volume));
    }
  }

  public playUiTone(type: 'osd' | 'timer' = 'osd'): void {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(type === 'timer' ? 880 : 520, now);
    if (type === 'timer') {
      osc.frequency.setValueAtTime(1046.5, now + 0.12);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.25, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playAdhanChime(kind: 'at_time' | 'ten_min_before' = 'at_time'): void {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const sequence =
      kind === 'at_time'
        ? [
            { freq: 440, start: 0, dur: 0.65 },
            { freq: 554.37, start: 0.42, dur: 0.65 },
            { freq: 587.33, start: 0.88, dur: 0.72 },
            { freq: 440, start: 1.4, dur: 1.1 },
          ]
        : [
            { freq: 523.25, start: 0, dur: 0.36 },
            { freq: 659.25, start: 0.24, dur: 0.55 },
          ];

    for (const note of sequence) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = kind === 'at_time' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(note.freq, now + note.start);
      gain.gain.setValueAtTime(0.001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(0.38, now + note.start + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + note.start + note.dur);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.dur + 0.04);
    }
  }

  public stopPrayerReminderVoice(): void {
    if (this.reminderAudio) {
      try {
        this.reminderAudio.pause();
        this.reminderAudio.currentTime = 0;
        this.reminderAudio.src = '';
      } catch {
        // Ignore cleanup errors
      }
      this.reminderAudio = null;
    }
  }

  public playPrayerReminderVoice(
    prayerId: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha',
    lang: 'ar' | 'en' = 'ar',
  ): void {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      this.playAdhanChime('ten_min_before');
      return;
    }

    this.stopPrayerReminderVoice();
    const audio = new Audio(
      `/api/adhan-intro?prayer=${encodeURIComponent(prayerId)}&lang=${encodeURIComponent(lang)}&kind=reminder&v=5`,
    );
    audio.preload = 'auto';
    audio.volume = Math.max(0.45, Math.min(1, this.volume));
    this.reminderAudio = audio;

    let fallbackUsed = false;
    const fallbackToChime = () => {
      if (fallbackUsed) return;
      fallbackUsed = true;
      if (this.reminderAudio === audio) {
        this.reminderAudio = null;
      }
      this.playAdhanChime('ten_min_before');
    };

    audio.addEventListener('ended', () => {
      if (this.reminderAudio === audio) {
        this.reminderAudio = null;
      }
    });
    audio.addEventListener('error', fallbackToChime);

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        fallbackToChime();
      });
    }
  }

  public playRealAdhan(
    voice: AdhanVoiceId = 'mishary',
    options?: {
      prayerId?: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
      announcementText?: string;
      announcementLang?: 'ar' | 'en';
      onEnded?: () => void;
      onFallback?: () => void;
    },
  ): void {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      this.playAdhanChime('at_time');
      options?.onFallback?.();
      return;
    }

    this.stopAdhan();
    const sessionId = this.adhanSessionId;

    // Immediately buffer the trimmed, server-cached Adhan MP3 in parallel with the spoken intro
    const adhanAudio = new Audio(`/api/adhan-audio?voice=${encodeURIComponent(voice)}&v=5`);
    adhanAudio.preload = 'auto';
    adhanAudio.volume = Math.max(0.25, Math.min(1, this.volume));
    adhanAudio.muted = this.adhanMuted;
    adhanAudio.load();
    this.adhanAudio = adhanAudio;
    this.adhanPlaying = true;

    let adhanStarted = false;
    let settled = false;
    const handleFallback = () => {
      if (settled || this.adhanSessionId !== sessionId) return;
      settled = true;
      this.adhanPlaying = false;
      this.playAdhanChime('at_time');
      options?.onFallback?.();
    };

    adhanAudio.addEventListener('ended', () => {
      if (this.adhanSessionId === sessionId) {
        this.adhanPlaying = false;
        this.adhanAudio = null;
        options?.onEnded?.();
      }
    });

    adhanAudio.addEventListener('error', handleFallback);

    const startAdhanRecitation = () => {
      if (adhanStarted || this.adhanSessionId !== sessionId) return;
      adhanStarted = true;
      const playPromise = adhanAudio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          handleFallback();
        });
      }
    };

    const prayerId = options?.prayerId;
    if (!prayerId) {
      startAdhanRecitation();
      return;
    }

    const introLang = options?.announcementLang ?? 'ar';
    const introAudio = new Audio(
      `/api/adhan-intro?prayer=${encodeURIComponent(prayerId)}&lang=${encodeURIComponent(introLang)}&kind=adhan&v=5`,
    );
    introAudio.preload = 'auto';
    introAudio.volume = Math.max(0.45, Math.min(1, this.volume));
    introAudio.muted = this.adhanMuted;
    this.adhanIntroAudio = introAudio;

    let introFinished = false;
    const proceedToAdhan = (delayMs = 80) => {
      if (introFinished || this.adhanSessionId !== sessionId) return;
      introFinished = true;
      if (this.adhanIntroTimer !== null) {
        window.clearTimeout(this.adhanIntroTimer);
        this.adhanIntroTimer = null;
      }
      this.adhanIntroAudio = null;
      if (delayMs <= 0) {
        startAdhanRecitation();
      } else {
        this.adhanIntroTimer = window.setTimeout(() => {
          this.adhanIntroTimer = null;
          startAdhanRecitation();
        }, delayMs);
      }
    };

    introAudio.addEventListener('playing', () => {
      if (introFinished || this.adhanSessionId !== sessionId) return;
      if (this.adhanIntroTimer !== null) {
        window.clearTimeout(this.adhanIntroTimer);
      }
      this.adhanIntroTimer = window.setTimeout(() => proceedToAdhan(80), 6000);
    });
    introAudio.addEventListener('ended', () => proceedToAdhan(80));
    introAudio.addEventListener('error', () => proceedToAdhan(0));
    // Fast initial guard so Adhan never stalls if voice synthesis is unreachable
    this.adhanIntroTimer = window.setTimeout(() => proceedToAdhan(0), 4200);

    const introPlay = introAudio.play();
    if (introPlay && typeof introPlay.catch === 'function') {
      introPlay.catch(() => {
        proceedToAdhan(0);
      });
    }
  }

  public setAdhanMuted(muted: boolean): void {
    this.adhanMuted = muted;
    if (this.adhanIntroAudio) {
      this.adhanIntroAudio.muted = muted;
    }
    if (this.adhanAudio) {
      this.adhanAudio.muted = muted;
    }
  }

  public isAdhanMuted(): boolean {
    return this.adhanMuted;
  }

  public stopAdhan(): void {
    this.adhanSessionId += 1;
    this.adhanPlaying = false;
    this.adhanMuted = false;
    this.stopPrayerReminderVoice();
    if (this.adhanIntroTimer !== null) {
      window.clearTimeout(this.adhanIntroTimer);
      this.adhanIntroTimer = null;
    }
    if (this.adhanIntroAudio) {
      try {
        this.adhanIntroAudio.pause();
        this.adhanIntroAudio.currentTime = 0;
        this.adhanIntroAudio.src = '';
      } catch {
        // Ignore cleanup errors
      }
      this.adhanIntroAudio = null;
    }
    if (this.adhanAudio) {
      try {
        this.adhanAudio.pause();
        this.adhanAudio.currentTime = 0;
        this.adhanAudio.src = '';
      } catch {
        // Ignore cleanup errors
      }
      this.adhanAudio = null;
    }
  }

  public isAdhanPlaying(): boolean {
    return this.adhanPlaying;
  }
}

export const audioEngine = new AmbientAudioEngine();
