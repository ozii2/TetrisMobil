// ============================================
// piece.js — Tetromino tanımları ve rotasyon
// ============================================

const TETROMINOES = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    color: '#7ED8D8',      // Pastel cyan
    shadow: '#5BBFBF',
    highlight: '#A8ECEC'
  },
  O: {
    shape: [
      [1, 1],
      [1, 1]
    ],
    color: '#F7E07C',      // Pastel sarı
    shadow: '#D4BF5A',
    highlight: '#FFF0A8'
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    color: '#C9A0DC',      // Pastel mor
    shadow: '#A87DC0',
    highlight: '#E0C0F0'
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0]
    ],
    color: '#98D8A0',      // Pastel yeşil
    shadow: '#78B880',
    highlight: '#B8F0C0'
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0]
    ],
    color: '#F0A0A0',      // Pastel kırmızı
    shadow: '#D08080',
    highlight: '#FFC0C0'
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    color: '#A0B8F0',      // Pastel mavi
    shadow: '#8098D0',
    highlight: '#C0D8FF'
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0]
    ],
    color: '#F0C8A0',      // Pastel turuncu
    shadow: '#D0A880',
    highlight: '#FFE0C0'
  }
};

// SRS Wall Kick verileri
const WALL_KICKS = {
  // J, L, S, T, Z parçaları için
  normal: {
    '0>1': [[ 0, 0], [-1, 0], [-1, 1], [ 0,-2], [-1,-2]],
    '1>0': [[ 0, 0], [ 1, 0], [ 1,-1], [ 0, 2], [ 1, 2]],
    '1>2': [[ 0, 0], [ 1, 0], [ 1,-1], [ 0, 2], [ 1, 2]],
    '2>1': [[ 0, 0], [-1, 0], [-1, 1], [ 0,-2], [-1,-2]],
    '2>3': [[ 0, 0], [ 1, 0], [ 1, 1], [ 0,-2], [ 1,-2]],
    '3>2': [[ 0, 0], [-1, 0], [-1,-1], [ 0, 2], [-1, 2]],
    '3>0': [[ 0, 0], [-1, 0], [-1,-1], [ 0, 2], [-1, 2]],
    '0>3': [[ 0, 0], [ 1, 0], [ 1, 1], [ 0,-2], [ 1,-2]]
  },
  // I parçası için
  I: {
    '0>1': [[ 0, 0], [-2, 0], [ 1, 0], [-2,-1], [ 1, 2]],
    '1>0': [[ 0, 0], [ 2, 0], [-1, 0], [ 2, 1], [-1,-2]],
    '1>2': [[ 0, 0], [-1, 0], [ 2, 0], [-1, 2], [ 2,-1]],
    '2>1': [[ 0, 0], [ 1, 0], [-2, 0], [ 1,-2], [-2, 1]],
    '2>3': [[ 0, 0], [ 2, 0], [-1, 0], [ 2, 1], [-1,-2]],
    '3>2': [[ 0, 0], [-2, 0], [ 1, 0], [-2,-1], [ 1, 2]],
    '3>0': [[ 0, 0], [ 1, 0], [-2, 0], [ 1,-2], [-2, 1]],
    '0>3': [[ 0, 0], [-1, 0], [ 2, 0], [-1, 2], [ 2,-1]]
  }
};

// Parça adları listesi
const PIECE_NAMES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

class Piece {
  constructor(type) {
    this.type = type;
    this.data = TETROMINOES[type];
    this.shape = this.data.shape.map(row => [...row]);
    this.color = this.data.color;
    this.shadow = this.data.shadow;
    this.highlight = this.data.highlight;
    this.rotation = 0;

    // Başlangıç pozisyonu — üst orta
    this.x = Math.floor((COLS - this.shape[0].length) / 2);
    this.y = 0;
  }

  // Saat yönünde döndür
  rotateClockwise() {
    const n = this.shape.length;
    const rotated = Array.from({ length: n }, () => Array(n).fill(0));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        rotated[c][n - 1 - r] = this.shape[r][c];
      }
    }
    return rotated;
  }

  // Saat yönünün tersine döndür
  rotateCounterClockwise() {
    const n = this.shape.length;
    const rotated = Array.from({ length: n }, () => Array(n).fill(0));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        rotated[n - 1 - c][r] = this.shape[r][c];
      }
    }
    return rotated;
  }

  // Wall kick verileri
  getWallKicks(oldRotation, newRotation) {
    const kickTable = this.type === 'I' ? WALL_KICKS.I : WALL_KICKS.normal;
    const key = `${oldRotation}>${newRotation}`;
    return kickTable[key] || [[0, 0]];
  }

  // Rastgele parça oluştur (7-bag sistemi)
  static generateBag() {
    const bag = [...PIECE_NAMES];
    // Fisher-Yates karıştırma
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    return bag;
  }
}
