// ============================================
// input.js — Dokunmatik & klavye kontrolleri
// ============================================

class InputHandler {
  constructor(game) {
    this.game = game;
    this.touchStartX = 0;
    this.touchStartY = 0;
    this.touchStartTime = 0;
    this.isSwiping = false;

    // Otomatik tekrar (tuş basılı tutma)
    this.repeatTimer = null;
    this.repeatDelay = 170;   // İlk tekrar gecikmesi (ms)
    this.repeatRate = 50;     // Tekrar hızı (ms)

    this.setupKeyboard();
    this.setupButtons();
    this.setupSwipe();
  }

  // Klavye kontrolleri (masaüstü test için)
  setupKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (this.game.state !== 'PLAYING') {
        if (e.key === 'Enter' || e.key === ' ') {
          if (this.game.state === 'GAME_OVER' || this.game.state === 'MENU') {
            this.game.start();
          } else if (this.game.state === 'PAUSED') {
            this.game.togglePause();
          }
        }
        return;
      }

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          this.game.moveLeft();
          break;
        case 'ArrowRight':
          e.preventDefault();
          this.game.moveRight();
          break;
        case 'ArrowDown':
          e.preventDefault();
          this.game.softDrop();
          break;
        case 'ArrowUp':
          e.preventDefault();
          this.game.rotate();
          break;
        case ' ':
          e.preventDefault();
          this.game.hardDrop();
          break;
        case 'p':
        case 'P':
        case 'Escape':
          this.game.togglePause();
          break;
      }
    });
  }

  // Ekran butonları
  setupButtons() {
    const btnLeft = document.getElementById('btn-left');
    const btnRight = document.getElementById('btn-right');
    const btnRotate = document.getElementById('btn-rotate');
    const btnDrop = document.getElementById('btn-drop');
    const btnPause = document.getElementById('btn-pause');

    // Sol buton — basılı tutma desteği
    if (btnLeft) {
      this.addRepeatButton(btnLeft, () => this.game.moveLeft());
    }

    // Sağ buton — basılı tutma desteği
    if (btnRight) {
      this.addRepeatButton(btnRight, () => this.game.moveRight());
    }

    // Döndür butonu
    if (btnRotate) {
      btnRotate.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (this.game.state === 'PLAYING') {
          this.game.rotate();
          this.vibrate(20);
        }
      });
      btnRotate.addEventListener('click', (e) => {
        if (this.game.state === 'PLAYING') this.game.rotate();
      });
    }

    // Hızlı düşür butonu
    if (btnDrop) {
      this.addRepeatButton(btnDrop, () => this.game.softDrop());
    }

    // Duraklat butonu
    if (btnPause) {
      btnPause.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.game.togglePause();
      });
      btnPause.addEventListener('click', () => {
        this.game.togglePause();
      });
    }

    // Hard drop butonu (opsiyonel)
    const btnHardDrop = document.getElementById('btn-harddrop');
    if (btnHardDrop) {
      btnHardDrop.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (this.game.state === 'PLAYING') {
          this.game.hardDrop();
          this.vibrate(40);
        }
      });
      btnHardDrop.addEventListener('click', () => {
        if (this.game.state === 'PLAYING') this.game.hardDrop();
      });
    }
  }

  // Basılı tutma desteği ile buton
  addRepeatButton(button, action) {
    let intervalId = null;
    let timeoutId = null;

    const start = (e) => {
      e.preventDefault();
      if (this.game.state !== 'PLAYING') return;
      action();
      this.vibrate(15);

      timeoutId = setTimeout(() => {
        intervalId = setInterval(() => {
          if (this.game.state === 'PLAYING') {
            action();
          }
        }, this.repeatRate);
      }, this.repeatDelay);
    };

    const stop = () => {
      clearTimeout(timeoutId);
      clearInterval(intervalId);
      timeoutId = null;
      intervalId = null;
    };

    button.addEventListener('touchstart', start);
    button.addEventListener('touchend', stop);
    button.addEventListener('touchcancel', stop);
    button.addEventListener('mousedown', start);
    button.addEventListener('mouseup', stop);
    button.addEventListener('mouseleave', stop);
  }

  // Swipe kontrolleri (oyun alanı üzerinde)
  setupSwipe() {
    const gameArea = document.getElementById('game-canvas');
    if (!gameArea) return;

    gameArea.addEventListener('touchstart', (e) => {
      if (this.game.state !== 'PLAYING') return;
      const touch = e.touches[0];
      this.touchStartX = touch.clientX;
      this.touchStartY = touch.clientY;
      this.touchStartTime = Date.now();
      this.isSwiping = false;
    }, { passive: true });

    gameArea.addEventListener('touchmove', (e) => {
      if (this.game.state !== 'PLAYING') return;
      e.preventDefault();

      const touch = e.touches[0];
      const dx = touch.clientX - this.touchStartX;
      const dy = touch.clientY - this.touchStartY;
      const threshold = 30;

      if (Math.abs(dx) > threshold && Math.abs(dx) > Math.abs(dy)) {
        this.isSwiping = true;
        if (dx > 0) {
          this.game.moveRight();
        } else {
          this.game.moveLeft();
        }
        this.touchStartX = touch.clientX;
        this.touchStartY = touch.clientY;
      } else if (dy > threshold && Math.abs(dy) > Math.abs(dx)) {
        this.isSwiping = true;
        this.game.softDrop();
        this.touchStartY = touch.clientY;
      }
    }, { passive: false });

    gameArea.addEventListener('touchend', (e) => {
      if (this.game.state !== 'PLAYING') return;
      const elapsed = Date.now() - this.touchStartTime;

      // Kısa dokunma = döndür
      if (!this.isSwiping && elapsed < 200) {
        this.game.rotate();
        this.vibrate(20);
      }
    }, { passive: true });
  }

  // Titreşim geri bildirimi
  vibrate(ms) {
    if (navigator.vibrate) {
      navigator.vibrate(ms);
    }
  }
}
