"use client";

/**
 * hooks/useAudio.ts
 *
 * Lightweight, high-fidelity Web Audio API synthesizer for futuristic UI sound effects.
 * Synthesizes sounds dynamically using oscillators (sine, triangle waves) and volume envelopes,
 * requiring zero external audio file downloads.
 * Includes a global mute state persisted in localStorage.
 */

import { useState, useEffect, useCallback } from "react";

// Singleton Audio System to maintain state across components
class AudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    if (typeof window !== "undefined") {
      const savedMute = localStorage.getItem("zenith:audio-muted");
      this.muted = savedMute === "true"; // default to false (unmuted) if not set
    }
  }

  private initCtx() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    // Resume context if suspended (browser security policy)
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public isMuted() {
    return this.muted;
  }

  public setMuted(val: boolean) {
    this.muted = val;
    if (typeof window !== "undefined") {
      localStorage.setItem("zenith:audio-muted", String(val));
    }
  }

  public playHover() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(1200, ctx.currentTime); // high-tech crisp tick

      gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04); // very short pluck

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.045);
    } catch {}
  }

  public playSelect() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      // Play a dual-tone chime (perfect fourth: 523.25Hz [C5] and 698.46Hz [F5])
      const now = ctx.currentTime;
      const tones = [523.25, 698.46];

      tones.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.02); // slight stagger

        gainNode.gain.setValueAtTime(0.08, now + idx * 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.02 + 0.15); // pleasant chime decay

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start(now + idx * 0.02);
        osc.stop(now + idx * 0.02 + 0.16);
      });
    } catch {}
  }

  public playSwitch() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      // Futuristic upward frequency sweep
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.18); // upward sweep

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1000, now);
      filter.frequency.exponentialRampToValueAtTime(300, now + 0.18); // sweep filter cutoff

      gainNode.gain.setValueAtTime(0.06, now);
      gainNode.gain.linearRampToValueAtTime(0.0001, now + 0.18); // clean fade out

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start();
      osc.stop(now + 0.19);
    } catch {}
  }
}

const audioEngine = new AudioEngine();

export function useAudio() {
  const [muted, setMutedState] = useState<boolean>(true);

  // Initialize state on client mount
  useEffect(() => {
    setMutedState(audioEngine.isMuted());
  }, []);

  const toggleMute = useCallback(() => {
    const nextVal = !audioEngine.isMuted();
    audioEngine.setMuted(nextVal);
    setMutedState(nextVal);
  }, []);

  return {
    isMuted: muted,
    toggleMute,
    playHover: useCallback(() => audioEngine.playHover(), []),
    playSelect: useCallback(() => audioEngine.playSelect(), []),
    playSwitch: useCallback(() => audioEngine.playSwitch(), []),
  };
}
