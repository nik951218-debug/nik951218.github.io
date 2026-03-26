// ============================================================
// 五子棋 (Gomoku) – Pure JavaScript
// ============================================================

const BOARD_SIZE = 15;
const WIN_COUNT = 5;

// Directions: horizontal, vertical, diagonal ↘, diagonal ↗
const DIRECTIONS = [
  [0, 1],   // →
  [1, 0],   // ↓
  [1, 1],   // ↘
  [1, -1],  // ↗
];

let board = [];        // 2D array: 0 = empty, 1 = black, 2 = white
let currentPlayer = 1; // 1 = black, 2 = white
let gameOver = false;
let moveHistory = [];  // stack of {row, col}
let lastMove = null;

// Star point positions (traditional 15×15 board)
const STAR_POINTS = [
  [3, 3], [3, 7], [3, 11],
  [7, 3], [7, 7], [7, 11],
  [11, 3], [11, 7], [11, 11],
];

// ==================== Initialization ====================

function initBoard() {
  board = Array.from({ length: BOARD_SIZE }, () =>
    Array(BOARD_SIZE).fill(0)
  );
  currentPlayer = 1;
  gameOver = false;
  moveHistory = [];
  lastMove = null;
  renderBoard();
  updateStatus();
}

function renderBoard() {
  const boardEl = document.getElementById('board');
  boardEl.innerHTML = '';

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.addEventListener('click', () => placeStone(r, c));
      cell.addEventListener('mouseenter', () => showHover(cell, r, c));
      cell.addEventListener('mouseleave', () => hideHover(cell));

      // Star-point dot
      if (STAR_POINTS.some(([sr, sc]) => sr === r && sc === c)) {
        const dot = document.createElement('span');
        dot.className = 'star-dot';
        cell.appendChild(dot);
      }

      // Existing stone (for re-renders)
      if (board[r][c] !== 0) {
        appendStone(cell, board[r][c], false);
      }

      boardEl.appendChild(cell);
    }
  }
}

// ==================== Game Logic ====================

function placeStone(row, col) {
  if (gameOver || board[row][col] !== 0) return;

  board[row][col] = currentPlayer;
  moveHistory.push({ row, col });
  lastMove = { row, col };

  // Find cell element and add stone
  const cell = getCellEl(row, col);
  // Remove hover preview if present
  hideHover(cell);
  appendStone(cell, currentPlayer, true);
  addLastMoveMarker(row, col);

  // Check win
  const winCells = checkWin(row, col, currentPlayer);
  if (winCells) {
    gameOver = true;
    highlightWin(winCells);
    updateStatus(currentPlayer);
    return;
  }

  // Check draw
  if (moveHistory.length === BOARD_SIZE * BOARD_SIZE) {
    gameOver = true;
    updateStatus(0); // draw
    return;
  }

  // Switch player
  currentPlayer = currentPlayer === 1 ? 2 : 1;
  updateStatus();
}

function checkWin(row, col, player) {
  for (const [dr, dc] of DIRECTIONS) {
    const cells = [[row, col]];

    // Forward
    for (let i = 1; i < WIN_COUNT; i++) {
      const nr = row + dr * i;
      const nc = col + dc * i;
      if (inBounds(nr, nc) && board[nr][nc] === player) {
        cells.push([nr, nc]);
      } else break;
    }

    // Backward
    for (let i = 1; i < WIN_COUNT; i++) {
      const nr = row - dr * i;
      const nc = col - dc * i;
      if (inBounds(nr, nc) && board[nr][nc] === player) {
        cells.push([nr, nc]);
      } else break;
    }

    if (cells.length >= WIN_COUNT) return cells;
  }
  return null;
}

function inBounds(r, c) {
  return r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE;
}

// ==================== UI Helpers ====================

function getCellEl(row, col) {
  return document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
}

function appendStone(cell, player, animate) {
  const stone = document.createElement('div');
  stone.className = `stone ${player === 1 ? 'black' : 'white'}`;
  if (!animate) {
    stone.style.animation = 'none';
    stone.style.transform = 'translate(-50%, -50%) scale(1)';
    stone.style.opacity = '1';
  }
  cell.appendChild(stone);
}

function addLastMoveMarker(row, col) {
  // Remove any existing markers
  document.querySelectorAll('.last-move-marker').forEach(el => el.remove());

  const cell = getCellEl(row, col);
  const marker = document.createElement('div');
  marker.className = 'last-move-marker';
  cell.appendChild(marker);
}

function highlightWin(cells) {
  for (const [r, c] of cells) {
    const cell = getCellEl(r, c);
    const stone = cell.querySelector('.stone');
    if (stone) stone.classList.add('winning');
  }
}

function showHover(cell, row, col) {
  if (gameOver || board[row][col] !== 0) return;
  const preview = document.createElement('div');
  preview.className = `hover-preview ${currentPlayer === 1 ? 'black' : 'white'}`;
  cell.appendChild(preview);
}

function hideHover(cell) {
  const preview = cell.querySelector('.hover-preview');
  if (preview) preview.remove();
}

function updateStatus(winner) {
  const bar = document.getElementById('status-bar');
  const indicator = document.getElementById('turn-indicator');
  const text = document.getElementById('status-text');

  bar.classList.remove('winner');

  if (winner === undefined) {
    // Ongoing game
    indicator.className = `stone-indicator ${currentPlayer === 1 ? 'black' : 'white'}`;
    text.textContent = currentPlayer === 1 ? '黑子的回合' : '白子的回合';
  } else if (winner === 0) {
    // Draw
    indicator.className = 'stone-indicator';
    indicator.style.background = 'transparent';
    text.textContent = '平局！棋盤已滿';
    bar.classList.add('winner');
  } else {
    // Winner
    indicator.className = `stone-indicator ${winner === 1 ? 'black' : 'white'}`;
    text.textContent = winner === 1 ? '🎉 黑子獲勝！' : '🎉 白子獲勝！';
    bar.classList.add('winner');
  }
}

// ==================== Controls ====================

function restartGame() {
  initBoard();
}

function undoMove() {
  if (gameOver || moveHistory.length === 0) return;

  const { row, col } = moveHistory.pop();
  board[row][col] = 0;
  currentPlayer = currentPlayer === 1 ? 2 : 1;

  // Remove stone from DOM
  const cell = getCellEl(row, col);
  const stone = cell.querySelector('.stone');
  if (stone) stone.remove();

  // Remove last-move marker and re-add to previous move
  document.querySelectorAll('.last-move-marker').forEach(el => el.remove());

  if (moveHistory.length > 0) {
    const prev = moveHistory[moveHistory.length - 1];
    lastMove = prev;
    addLastMoveMarker(prev.row, prev.col);
  } else {
    lastMove = null;
  }

  updateStatus();
}

// ==================== Start ====================
initBoard();
