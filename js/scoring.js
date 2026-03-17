// ============================================
// scoring.js — Puanlama ve yüksek skor
// ============================================

class Scoring {
  constructor() {
    this.score = 0;
    this.level = 1;
    this.lines = 0;
    this.highScore = this.loadHighScore();
  }

  // Satır silme puanları
  static LINE_POINTS = {
    1: 100,   // Single
    2: 300,   // Double
    3: 500,   // Triple
    4: 800    // Tetris!
  };

  // Seviye başına düşme hızı (ms)
  static SPEEDS = {
    1: 1000,
    2: 850,
    3: 720,
    4: 610,
    5: 520,
    6: 440,
    7: 370,
    8: 310,
    9: 260,
    10: 220,
    11: 190,
    12: 160,
    13: 140,
    14: 120,
    15: 100,
    16: 90,
    17: 80,
    18: 70,
    19: 60,
    20: 50
  };

  reset() {
    this.score = 0;
    this.level = 1;
    this.lines = 0;
  }

  // Satır silme puanı ekle
  addLineScore(linesCleared) {
    if (linesCleared > 0 && Scoring.LINE_POINTS[linesCleared]) {
      this.score += Scoring.LINE_POINTS[linesCleared] * this.level;
      this.lines += linesCleared;
      this.updateLevel();
    }
  }

  // Soft drop puanı (her hücre için 1 puan)
  addSoftDrop() {
    this.score += 1;
  }

  // Hard drop puanı (her hücre için 2 puan)
  addHardDrop(cellsDropped) {
    this.score += cellsDropped * 2;
  }

  // Her 10 satırda seviye artışı
  updateLevel() {
    const newLevel = Math.floor(this.lines / 10) + 1;
    if (newLevel > this.level) {
      this.level = Math.min(newLevel, 20);
    }
  }

  // Mevcut düşme hızı
  getSpeed() {
    return Scoring.SPEEDS[Math.min(this.level, 20)] || 50;
  }

  // Yüksek skor kaydet
  saveHighScore() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      try {
        localStorage.setItem('tetris_highscore', this.highScore.toString());
      } catch (e) {
        // localStorage erişimi başarısız olabilir
      }
    }
  }

  // Yüksek skor yükle
  loadHighScore() {
    try {
      return parseInt(localStorage.getItem('tetris_highscore')) || 0;
    } catch (e) {
      return 0;
    }
  }
}
