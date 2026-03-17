// ============================================
// renderer.js — Canvas render işlemleri
// Tatlı Candy Teması
// ============================================

class Renderer {
  constructor(canvas, nextCanvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.nextCanvas = nextCanvas;
    this.nextCtx = nextCanvas.getContext('2d');

    this.blockSize = 0;
    this.offsetX = 0;
    this.offsetY = 0;

    // Animasyon verileri
    this.lineClearAnimation = null;
    this.particles = [];

    this.resize();
  }

  resize() {
    const container = this.canvas.parentElement;
    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;

    // Blok boyutunu hesapla — tahtaya sığacak şekilde
    const maxBlockW = Math.floor(containerWidth / COLS);
    const maxBlockH = Math.floor(containerHeight / ROWS);
    this.blockSize = Math.min(maxBlockW, maxBlockH);

    // Canvas boyutları
    this.canvas.width = this.blockSize * COLS;
    this.canvas.height = this.blockSize * ROWS;

    // Merkeze hizala (flexbox ile)
    this.offsetX = 0;
    this.canvas.style.marginLeft = '0';

    // Next parça canvas boyutu
    this.nextCanvas.width = this.blockSize * 4;
    this.nextCanvas.height = this.blockSize * 4;
  }

  // Ana render
  render(board, currentPiece, ghostY) {
    this.clearCanvas();
    this.drawBackground();
    this.drawGrid();
    this.drawBoard(board);

    if (currentPiece) {
      this.drawGhostPiece(currentPiece, ghostY);
      this.drawPiece(currentPiece);
    }

    this.drawParticles();
    this.drawBorder();
  }

  clearCanvas() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  // Arka plan gradyanı
  drawBackground() {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, 'rgba(240, 230, 250, 0.3)');    // Açık lavanta
    gradient.addColorStop(1, 'rgba(255, 220, 230, 0.3)');    // Açık pembe
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  // Grid çizgileri
  drawGrid() {
    this.ctx.strokeStyle = 'rgba(200, 180, 220, 0.2)';
    this.ctx.lineWidth = 0.5;

    for (let r = 0; r <= ROWS; r++) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, r * this.blockSize);
      this.ctx.lineTo(this.canvas.width, r * this.blockSize);
      this.ctx.stroke();
    }

    for (let c = 0; c <= COLS; c++) {
      this.ctx.beginPath();
      this.ctx.moveTo(c * this.blockSize, 0);
      this.ctx.lineTo(c * this.blockSize, this.canvas.height);
      this.ctx.stroke();
    }
  }

  // Tahtadaki sabit blokları çiz
  drawBoard(board) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (board.grid[r][c] !== 0) {
          const cell = board.grid[r][c];
          this.drawBlock(c, r, cell.color, cell.shadow, cell.highlight);
        }
      }
    }
  }

  // Tek bir blok çiz — 3D candy efekti
  drawBlock(x, y, color, shadow, highlight) {
    const bs = this.blockSize;
    const px = x * bs;
    const py = y * bs;
    const radius = bs * 0.15;       // Yuvarlak köşe
    const padding = 1;               // Bloklar arası boşluk

    // Gölge
    this.ctx.fillStyle = shadow;
    this.roundRect(px + padding, py + padding, bs - padding * 2, bs - padding * 2, radius);
    this.ctx.fill();

    // Ana renk — gradyan
    const gradient = this.ctx.createLinearGradient(px, py, px, py + bs);
    gradient.addColorStop(0, highlight);
    gradient.addColorStop(0.4, color);
    gradient.addColorStop(1, shadow);
    this.ctx.fillStyle = gradient;
    this.roundRect(px + padding + 1, py + padding + 1, bs - padding * 2 - 2, bs - padding * 2 - 2, radius);
    this.ctx.fill();

    // İç parıltı (şeker efekti)
    const glowGradient = this.ctx.createRadialGradient(
      px + bs * 0.35, py + bs * 0.35, 0,
      px + bs * 0.35, py + bs * 0.35, bs * 0.5
    );
    glowGradient.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
    glowGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    this.ctx.fillStyle = glowGradient;
    this.roundRect(px + padding + 1, py + padding + 1, bs - padding * 2 - 2, bs - padding * 2 - 2, radius);
    this.ctx.fill();
  }

  // Aktif parçayı çiz
  drawPiece(piece) {
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (piece.shape[r][c]) {
          this.drawBlock(
            piece.x + c,
            piece.y + r,
            piece.color,
            piece.shadow,
            piece.highlight
          );
        }
      }
    }
  }

  // Ghost piece (düşüş gölgesi)
  drawGhostPiece(piece, ghostY) {
    if (ghostY === piece.y) return;

    this.ctx.globalAlpha = 0.25;
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (piece.shape[r][c]) {
          this.drawBlock(
            piece.x + c,
            ghostY + r,
            piece.color,
            piece.shadow,
            piece.highlight
          );
        }
      }
    }
    this.ctx.globalAlpha = 1.0;
  }

  // Sınır çizgisi
  drawBorder() {
    this.ctx.strokeStyle = 'rgba(180, 160, 200, 0.6)';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(0, 0, this.canvas.width, this.canvas.height);
  }

  // Yuvarlak köşeli dikdörtgen
  roundRect(x, y, w, h, r) {
    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.lineTo(x + w - r, y);
    this.ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    this.ctx.lineTo(x + w, y + h - r);
    this.ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    this.ctx.lineTo(x + r, y + h);
    this.ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    this.ctx.lineTo(x, y + r);
    this.ctx.quadraticCurveTo(x, y, x + r, y);
    this.ctx.closePath();
  }

  // Sonraki parça önizleme
  renderNextPiece(piece) {
    if (!piece) return;

    this.nextCtx.clearRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);

    const shape = TETROMINOES[piece.type || piece].shape || piece.shape;
    const color = TETROMINOES[piece.type || piece].color || piece.color;
    const shadow = TETROMINOES[piece.type || piece].shadow || piece.shadow;
    const highlight = TETROMINOES[piece.type || piece].highlight || piece.highlight;

    const bs = this.blockSize * 0.7;
    const shapeW = shape[0].length * bs;
    const shapeH = shape.length * bs;
    const startX = (this.nextCanvas.width - shapeW) / 2;
    const startY = (this.nextCanvas.height - shapeH) / 2;

    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const px = startX + c * bs;
          const py = startY + r * bs;
          const radius = bs * 0.15;

          // Gölge
          this.nextCtx.fillStyle = shadow;
          this.nextRoundRect(px + 1, py + 1, bs - 2, bs - 2, radius);
          this.nextCtx.fill();

          // Gradyan
          const gradient = this.nextCtx.createLinearGradient(px, py, px, py + bs);
          gradient.addColorStop(0, highlight);
          gradient.addColorStop(0.4, color);
          gradient.addColorStop(1, shadow);
          this.nextCtx.fillStyle = gradient;
          this.nextRoundRect(px + 2, py + 2, bs - 4, bs - 4, radius);
          this.nextCtx.fill();

          // Parıltı
          const glow = this.nextCtx.createRadialGradient(
            px + bs * 0.35, py + bs * 0.35, 0,
            px + bs * 0.35, py + bs * 0.35, bs * 0.5
          );
          glow.addColorStop(0, 'rgba(255,255,255,0.5)');
          glow.addColorStop(1, 'rgba(255,255,255,0)');
          this.nextCtx.fillStyle = glow;
          this.nextRoundRect(px + 2, py + 2, bs - 4, bs - 4, radius);
          this.nextCtx.fill();
        }
      }
    }
  }

  nextRoundRect(x, y, w, h, r) {
    this.nextCtx.beginPath();
    this.nextCtx.moveTo(x + r, y);
    this.nextCtx.lineTo(x + w - r, y);
    this.nextCtx.quadraticCurveTo(x + w, y, x + w, y + r);
    this.nextCtx.lineTo(x + w, y + h - r);
    this.nextCtx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    this.nextCtx.lineTo(x + r, y + h);
    this.nextCtx.quadraticCurveTo(x, y + h, x, y + h - r);
    this.nextCtx.lineTo(x, y + r);
    this.nextCtx.quadraticCurveTo(x, y, x + r, y);
    this.nextCtx.closePath();
  }

  // Parçacık efekti (satır silme)
  spawnParticles(clearedRows) {
    const colors = ['#F0A0A0', '#F7E07C', '#98D8A0', '#A0B8F0', '#C9A0DC', '#F0C8A0', '#7ED8D8'];
    for (const row of clearedRows) {
      for (let c = 0; c < COLS; c++) {
        for (let i = 0; i < 3; i++) {
          this.particles.push({
            x: c * this.blockSize + this.blockSize / 2,
            y: row * this.blockSize + this.blockSize / 2,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 1) * 5,
            size: Math.random() * 4 + 2,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 1.0,
            decay: Math.random() * 0.02 + 0.015
          });
        }
      }
    }
  }

  drawParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15; // Yerçekimi
      p.life -= p.decay;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.globalAlpha = p.life;
      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1.0;
  }

  // Game Over ekranı
  drawGameOver(score) {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#FFF';
    this.ctx.font = `bold ${this.blockSize * 1.2}px Nunito, sans-serif`;
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Oyun Bitti!', this.canvas.width / 2, this.canvas.height / 2 - this.blockSize);

    this.ctx.font = `${this.blockSize * 0.7}px Nunito, sans-serif`;
    this.ctx.fillText(`Skor: ${score}`, this.canvas.width / 2, this.canvas.height / 2 + this.blockSize * 0.5);
  }

  // Pause ekranı
  drawPaused() {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#FFF';
    this.ctx.font = `bold ${this.blockSize * 1.2}px Nunito, sans-serif`;
    this.ctx.textAlign = 'center';
    this.ctx.fillText('⏸ Duraklatıldı', this.canvas.width / 2, this.canvas.height / 2);
  }
}
