// ============================================
// board.js — Oyun tahtası (12×20 grid)
// ============================================

const COLS = 12;
const ROWS = 20;

class Board {
  constructor() {
    this.grid = this.createEmptyGrid();
    this.linesCleared = [];  // Animasyon için silinen satırlar
  }

  createEmptyGrid() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  }

  reset() {
    this.grid = this.createEmptyGrid();
    this.linesCleared = [];
  }

  // Belirli pozisyonda çarpışma var mı?
  isCollision(shape, offsetX, offsetY) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const newX = offsetX + c;
          const newY = offsetY + r;

          // Sınır kontrolü
          if (newX < 0 || newX >= COLS || newY >= ROWS) {
            return true;
          }

          // Üst sınır — negatif Y'de çarpışma yok (parça yukarıdan giriyor)
          if (newY < 0) continue;

          // Tahta üzerinde dolu hücre
          if (this.grid[newY][newX] !== 0) {
            return true;
          }
        }
      }
    }
    return false;
  }

  // Parçayı tahtaya sabitle
  lockPiece(piece) {
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (piece.shape[r][c]) {
          const x = piece.x + c;
          const y = piece.y + r;
          if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
            this.grid[y][x] = {
              color: piece.color,
              shadow: piece.shadow,
              highlight: piece.highlight
            };
          }
        }
      }
    }
  }

  // Dolu satırları bul ve sil
  clearLines() {
    this.linesCleared = [];

    for (let r = ROWS - 1; r >= 0; r--) {
      if (this.grid[r].every(cell => cell !== 0)) {
        this.linesCleared.push(r);
      }
    }

    if (this.linesCleared.length > 0) {
      // Dolu satırları kaldır ve yukarıdan boş satır ekle
      const newGrid = this.grid.filter((_, index) => !this.linesCleared.includes(index));
      while (newGrid.length < ROWS) {
        newGrid.unshift(Array(COLS).fill(0));
      }
      this.grid = newGrid;
    }

    return this.linesCleared.length;
  }

  // Oyun bitti mi? (Üst 2 satırda dolu hücre var mı?)
  isGameOver() {
    for (let c = 0; c < COLS; c++) {
      if (this.grid[0][c] !== 0 || this.grid[1][c] !== 0) {
        return true;
      }
    }
    return false;
  }

  // Ghost piece pozisyonu (düşüş önizleme)
  getGhostY(piece) {
    let ghostY = piece.y;
    while (!this.isCollision(piece.shape, piece.x, ghostY + 1)) {
      ghostY++;
    }
    return ghostY;
  }
}
