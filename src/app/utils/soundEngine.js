// Location: src/app/components/soundEngine.js

class SoundEngine {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  playTone(freq, type, duration, vol = 0.1) {
    if (!this.ctx) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  move() {
    this.init();
    // A tiny, soft tick sound for movement
    this.playTone(150, 'triangle', 0.05, 0.05);
  }

  eat() {
    this.init();
    // A happy, high-pitched ascending blip
    this.playTone(600, 'sine', 0.1, 0.1);
    setTimeout(() => this.playTone(800, 'sine', 0.15, 0.1), 50);
  }

  die() {
    this.init();
    // A sad, descending buzz
    this.playTone(300, 'sawtooth', 0.2, 0.2);
    setTimeout(() => this.playTone(250, 'sawtooth', 0.2, 0.2), 150);
    setTimeout(() => this.playTone(200, 'sawtooth', 0.4, 0.2), 300);
  }
}

export const sounds = new SoundEngine();