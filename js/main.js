// ============================================
// main.js — Oyun başlatma
// ============================================

let game;

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  const nextCanvas = document.getElementById('next-canvas');

  game = new Game();
  game.init(canvas, nextCanvas);

  // Başlat butonu
  const startBtn = document.getElementById('btn-start');
  if (startBtn) {
    startBtn.addEventListener('click', () => game.start());
    startBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      game.start();
    });
  }

  // Tekrar oyna butonu
  const restartBtn = document.getElementById('btn-restart');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => game.start());
    restartBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      game.start();
    });
  }

  // Ses toggle
  const soundBtn = document.getElementById('btn-sound');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      const enabled = game.audio.toggle();
      soundBtn.textContent = enabled ? '🔊' : '🔇';
    });
  }
});
