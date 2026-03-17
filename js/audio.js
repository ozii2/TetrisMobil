// ============================================
// audio.js — Ses efektleri (Web Audio API)
// ============================================

class AudioManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.initialized = false;
  }

  // AudioContext başlat (kullanıcı etkileşimi gerektirir)
  init() {
    if (this.initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.initialized = true;
    } catch (e) {
      this.enabled = false;
    }
  }

  // Basit bip sesi oluştur
  playTone(frequency, duration, type = 'sine', volume = 0.15) {
    if (!this.enabled || !this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  // Parça hareket sesi
  playMove() {
    this.playTone(400, 0.05, 'sine', 0.08);
  }

  // Döndürme sesi
  playRotate() {
    this.playTone(600, 0.08, 'sine', 0.1);
  }

  // Parça yerleşme sesi
  playLock() {
    this.playTone(300, 0.12, 'triangle', 0.12);
  }

  // Satır silme sesi
  playClear(lines) {
    const baseFreq = 500;
    for (let i = 0; i < lines; i++) {
      setTimeout(() => {
        this.playTone(baseFreq + i * 100, 0.15, 'sine', 0.15);
      }, i * 60);
    }
  }

  // Tetris sesi (4 satır)
  playTetris() {
    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 0.2, 'sine', 0.18);
      }, i * 80);
    });
  }

  // Hard drop sesi
  playHardDrop() {
    this.playTone(200, 0.15, 'square', 0.1);
    setTimeout(() => this.playTone(150, 0.1, 'square', 0.08), 50);
  }

  // Seviye atlama
  playLevelUp() {
    const notes = [440, 554, 659, 880]; // A4, C#5, E5, A5
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 0.15, 'sine', 0.15);
      }, i * 100);
    });
  }

  // Game over sesi
  playGameOver() {
    const notes = [440, 415, 392, 349, 330, 311, 294];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 0.3, 'sawtooth', 0.1);
      }, i * 150);
    });
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}
