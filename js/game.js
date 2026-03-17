// ============================================
// game.js — Oyun durumu yönetimi
// ============================================

class Game {
  constructor() {
    this.board = new Board();
    this.scoring = new Scoring();
    this.audio = new AudioManager();
    this.renderer = null;
    this.input = null;

    this.state = 'MENU';       // MENU, PLAYING, PAUSED, GAME_OVER
    this.currentPiece = null;
    this.nextPieceType = null;
    this.bag = [];

    this.dropTimer = 0;
    this.lastTime = 0;
    this.animationId = null;

    // Satır silme animasyonu
    this.clearAnimating = false;
    this.clearAnimTime = 0;
    this.clearAnimDuration = 400; // ms

    // Yeni rekor takibi
    this.isNewRecord = false;
    this.recordToastShown = false;
  }

  init(canvas, nextCanvas) {
    this.renderer = new Renderer(canvas, nextCanvas);
    this.input = new InputHandler(this);

    // Pencere yeniden boyutlandırma
    window.addEventListener('resize', () => {
      this.renderer.resize();
    });

    this.updateUI();
  }

  // Oyun başlat
  start() {
    this.audio.init();
    this.board.reset();
    this.scoring.reset();
    this.bag = [];
    this.state = 'PLAYING';
    this.clearAnimating = false;
    this.isNewRecord = false;
    this.recordToastShown = false;

    this.spawnPiece();
    this.dropTimer = 0;
    this.lastTime = performance.now();

    this.updateUI();
    this.hideOverlays();

    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    this.loop(performance.now());
  }

  // Yeni parça oluştur
  spawnPiece() {
    if (this.nextPieceType) {
      this.currentPiece = new Piece(this.nextPieceType);
    } else {
      this.currentPiece = new Piece(this.getNextFromBag());
    }
    this.nextPieceType = this.getNextFromBag();

    // Çarpışma varsa oyun bitti
    if (this.board.isCollision(this.currentPiece.shape, this.currentPiece.x, this.currentPiece.y)) {
      this.gameOver();
    }

    this.renderer.renderNextPiece({ type: this.nextPieceType });
  }

  // 7-bag sisteminden sonraki parçayı al
  getNextFromBag() {
    if (this.bag.length === 0) {
      this.bag = Piece.generateBag();
    }
    return this.bag.pop();
  }

  // Ana oyun döngüsü
  loop(time) {
    const deltaTime = time - this.lastTime;
    this.lastTime = time;

    if (this.state === 'PLAYING') {
      if (this.clearAnimating) {
        this.clearAnimTime += deltaTime;
        if (this.clearAnimTime >= this.clearAnimDuration) {
          this.clearAnimating = false;
          this.finishLineClear();
        }
      } else {
        this.dropTimer += deltaTime;
        if (this.dropTimer >= this.scoring.getSpeed()) {
          this.dropTimer = 0;
          this.moveDown();
        }
      }
    }

    // Render
    const ghostY = this.currentPiece ? this.board.getGhostY(this.currentPiece) : 0;
    this.renderer.render(this.board, this.currentPiece, ghostY);

    if (this.state === 'PAUSED') {
      this.renderer.drawPaused();
    } else if (this.state === 'GAME_OVER') {
      this.renderer.drawGameOver(this.scoring.score);
    }

    this.animationId = requestAnimationFrame((t) => this.loop(t));
  }

  // Parçayı bir satır aşağı indir
  moveDown() {
    if (!this.currentPiece || this.state !== 'PLAYING') return;

    if (!this.board.isCollision(this.currentPiece.shape, this.currentPiece.x, this.currentPiece.y + 1)) {
      this.currentPiece.y++;
    } else {
      this.lockPiece();
    }
  }

  // Sola hareket
  moveLeft() {
    if (!this.currentPiece || this.state !== 'PLAYING' || this.clearAnimating) return;

    if (!this.board.isCollision(this.currentPiece.shape, this.currentPiece.x - 1, this.currentPiece.y)) {
      this.currentPiece.x--;
      this.audio.playMove();
    }
  }

  // Sağa hareket
  moveRight() {
    if (!this.currentPiece || this.state !== 'PLAYING' || this.clearAnimating) return;

    if (!this.board.isCollision(this.currentPiece.shape, this.currentPiece.x + 1, this.currentPiece.y)) {
      this.currentPiece.x++;
      this.audio.playMove();
    }
  }

  // Döndür (SRS wall kick ile)
  rotate() {
    if (!this.currentPiece || this.state !== 'PLAYING' || this.clearAnimating) return;
    if (this.currentPiece.type === 'O') return; // O parçası döndürülmez

    const oldShape = this.currentPiece.shape;
    const oldRotation = this.currentPiece.rotation;
    const newRotation = (oldRotation + 1) % 4;
    const newShape = this.currentPiece.rotateClockwise();

    // Wall kick dene
    const kicks = this.currentPiece.getWallKicks(oldRotation, newRotation);
    for (const [dx, dy] of kicks) {
      if (!this.board.isCollision(newShape, this.currentPiece.x + dx, this.currentPiece.y - dy)) {
        this.currentPiece.shape = newShape;
        this.currentPiece.x += dx;
        this.currentPiece.y -= dy;
        this.currentPiece.rotation = newRotation;
        this.audio.playRotate();
        return;
      }
    }
  }

  // Soft drop (hızlı düşüş)
  softDrop() {
    if (!this.currentPiece || this.state !== 'PLAYING' || this.clearAnimating) return;

    if (!this.board.isCollision(this.currentPiece.shape, this.currentPiece.x, this.currentPiece.y + 1)) {
      this.currentPiece.y++;
      this.scoring.addSoftDrop();
      this.dropTimer = 0;
    }
  }

  // Hard drop (anında düşür)
  hardDrop() {
    if (!this.currentPiece || this.state !== 'PLAYING' || this.clearAnimating) return;

    let cellsDropped = 0;
    while (!this.board.isCollision(this.currentPiece.shape, this.currentPiece.x, this.currentPiece.y + 1)) {
      this.currentPiece.y++;
      cellsDropped++;
    }
    this.scoring.addHardDrop(cellsDropped);
    this.audio.playHardDrop();
    this.lockPiece();
  }

  // Parçayı sabitle
  lockPiece() {
    this.board.lockPiece(this.currentPiece);
    this.audio.playLock();

    // Satır kontrolü
    const prevLevel = this.scoring.level;

    // Dolu satırları bul (silmeden önce animasyon için)
    const fullRows = [];
    for (let r = ROWS - 1; r >= 0; r--) {
      if (this.board.grid[r].every(cell => cell !== 0)) {
        fullRows.push(r);
      }
    }

    if (fullRows.length > 0) {
      // Animasyon başlat
      this.clearAnimating = true;
      this.clearAnimTime = 0;
      this.renderer.spawnParticles(fullRows);

      // Puanlama
      this.scoring.addLineScore(fullRows.length);

      if (fullRows.length === 4) {
        this.audio.playTetris();
      } else {
        this.audio.playClear(fullRows.length);
      }

      if (this.scoring.level > prevLevel) {
        this.audio.playLevelUp();
      }
    } else {
      this.spawnPiece();
    }

    this.updateUI();
  }

  // Satır silme animasyonu tamamlandı
  finishLineClear() {
    this.board.clearLines();
    this.spawnPiece();
    this.updateUI();
  }

  // Duraklat / devam
  togglePause() {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      document.getElementById('btn-pause').textContent = '▶';
    } else if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      this.lastTime = performance.now();
      document.getElementById('btn-pause').textContent = '⏸';
    }
  }

  // Game Over
  gameOver() {
    this.state = 'GAME_OVER';
    this.isNewRecord = this.scoring.score > 0 && this.scoring.score >= this.scoring.highScore;
    this.scoring.saveHighScore();
    this.audio.playGameOver();
    this.showGameOverOverlay();
    this.updateUI();
  }

  // UI güncelle
  updateUI() {
    const scoreEl = document.getElementById('score-value');
    const levelEl = document.getElementById('level-value');
    const linesEl = document.getElementById('lines-value');
    const highEl = document.getElementById('high-value');

    if (scoreEl) scoreEl.textContent = this.scoring.score.toLocaleString();
    if (levelEl) levelEl.textContent = this.scoring.level;
    if (linesEl) linesEl.textContent = this.scoring.lines;
    if (highEl) highEl.textContent = this.scoring.highScore.toLocaleString();

    // Oyun sırasında canlı yeni rekor tespiti
    if (this.state === 'PLAYING' && this.scoring.score > 0 && 
        this.scoring.score > this.scoring.highScore && !this.recordToastShown) {
      this.recordToastShown = true;
      this.showNewRecordToast();
    }
  }

  // Overlay'leri gizle
  hideOverlays() {
    const menu = document.getElementById('menu-overlay');
    const gameOver = document.getElementById('gameover-overlay');
    if (menu) menu.classList.add('hidden');
    if (gameOver) gameOver.classList.add('hidden');
  }

  // Game over overlay göster
  showGameOverOverlay() {
    const overlay = document.getElementById('gameover-overlay');
    const finalScore = document.getElementById('final-score');
    const finalHigh = document.getElementById('final-high');
    const recordBadge = document.getElementById('gameover-record');
    const title = document.getElementById('gameover-title');

    if (overlay) overlay.classList.remove('hidden');
    if (finalScore) finalScore.textContent = this.scoring.score.toLocaleString();
    if (finalHigh) finalHigh.textContent = this.scoring.highScore.toLocaleString();

    // Yeni rekor kutlaması
    if (this.isNewRecord) {
      if (recordBadge) recordBadge.classList.remove('hidden');
      if (title) title.textContent = 'Tebrikler! 🎉';
    } else {
      if (recordBadge) recordBadge.classList.add('hidden');
      if (title) title.textContent = 'Oyun Bitti!';
    }
  }

  // Oyun sırasında yeni rekor toast bildirimi
  showNewRecordToast() {
    const toast = document.getElementById('new-record-toast');
    if (!toast) return;

    toast.classList.remove('hidden');
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.classList.add('hidden'), 500);
    }, 2500);
  }
}
