document.addEventListener('DOMContentLoaded', () => {
  let currentPlayer = 'X';
  let gameBoard = ['', '', '', '', '', '', '', '', ''];
  let gameActive = false;
  let playerNames = { X: '', O: '' };

  const statusDisplay = document.getElementById('status');
  const cells = document.querySelectorAll('.cell');
  const resetButton = document.getElementById('reset-btn');
  const mobileControls = document.getElementById('mobile-controls');
  const controlButtons = document.querySelectorAll('.control-btn');
  const playerSetup = document.getElementById('player-setup');
  const player1Input = document.getElementById('player1');
  const player2Input = document.getElementById('player2');
  const startButton = document.getElementById('start-btn');
  const board = document.getElementById('board');

  // Detect touch device
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (isTouchDevice) {
    mobileControls.style.display = 'flex';
  }

  const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6]             // diagonals
  ];

  const winMessage = () => `${playerNames[currentPlayer]} has won!`;
  const drawMessage = () => `Game ended in a draw!`;
  const currentPlayerTurn = () => `${playerNames[currentPlayer]}'s turn`;

  function startGame() {
    const player1Name = player1Input.value.trim() || 'Player 1';
    const player2Name = player2Input.value.trim() || 'Player 2';

    playerNames.X = player1Name;
    playerNames.O = player2Name;

    playerSetup.style.display = 'none';
    statusDisplay.style.display = 'block';
    statusDisplay.innerHTML = `${player1Name}'s turn`;

    gameActive = true;
  }

  function handleCellClick(e) {
    const clickedCell = e.target;
    const cellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (gameBoard[cellIndex] !== '' || !gameActive) return;

    gameBoard[cellIndex] = currentPlayer;
    clickedCell.innerHTML = currentPlayer;
    clickedCell.classList.add(currentPlayer.toLowerCase());

    checkResult();
  }

  function handleControlClick(e) {
    const moveIndex = parseInt(e.target.getAttribute('data-move'));
    if (gameBoard[moveIndex] !== '' || !gameActive) return;

    gameBoard[moveIndex] = currentPlayer;
    cells[moveIndex].innerHTML = currentPlayer;
    cells[moveIndex].classList.add(currentPlayer.toLowerCase());

    checkResult();
  }

  function drawWinningLine(combo, type) {
    // Remove any existing lines first
    const existingLines = board.querySelectorAll('.win-line');
    existingLines.forEach((line) => line.remove());

    const line = document.createElement('div');
    line.className = 'win-line';

    const cellSize = cells[0].offsetWidth;
    const gap = 10;

    if (type === 'row') {
      const rowIndex = Math.floor(combo[0] / 3);
      const y = rowIndex * (cellSize + gap) + cellSize / 2 - 2;
      line.style.width = `${3 * cellSize + 2 * gap}px`;
      line.style.height = '4px';
      line.style.top = `${y}px`;
      line.style.left = '0';
    } else if (type === 'column') {
      const colIndex = combo[0] % 3;
      const x = colIndex * (cellSize + gap) + cellSize / 2 - 2;
      line.style.height = `${3 * cellSize + 2 * gap}px`;
      line.style.width = '4px';
      line.style.left = `${x}px`;
      line.style.top = '0';
    } else if (type === 'diagonal') {
      const diagLength = Math.sqrt(2) * (3 * cellSize + 2 * gap);
      line.style.width = `${diagLength}px`;
      line.style.height = '4px';
      line.style.top = `${cellSize / 2 - 2}px`;
      line.style.position = 'absolute';

      if (combo[0] === 0) {
        line.style.transform = 'rotate(45deg)';
        line.style.transformOrigin = 'top left';
        line.style.left = '0';
      } else {
        line.style.transform = 'rotate(-45deg)';
        line.style.transformOrigin = 'top right';
        line.style.right = '0';
      }
    }

    board.appendChild(line);
  }

  function checkResult() {
    let roundWon = false;
    let winningCombo = [];
    let winType = '';

    for (let i = 0; i < winningConditions.length; i++) {
      const [a, b, c] = winningConditions[i];
      if (gameBoard[a] === '' || gameBoard[b] === '' || gameBoard[c] === '') continue;

      if (gameBoard[a] === gameBoard[b] && gameBoard[b] === gameBoard[c]) {
        roundWon = true;
        winningCombo = winningConditions[i];
        if (a % 3 === 0 && b % 3 === 1 && c % 3 === 2) winType = 'row';
        else if (a < 3 && b < 6 && c < 9) winType = 'column';
        else winType = 'diagonal';
        break;
      }
    }

    if (roundWon) {
      gameActive = false;
      statusDisplay.innerHTML = winMessage();
      winningCombo.forEach((index) => cells[index].classList.add('winning-cell'));
      drawWinningLine(winningCombo, winType);
      return;
    }

    const roundDraw = !gameBoard.includes('');
    if (roundDraw) {
      gameActive = false;
      statusDisplay.innerHTML = drawMessage();
      return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    statusDisplay.innerHTML = currentPlayerTurn();
  }

  function resetGame() {
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    gameActive = false;
    currentPlayer = 'X';
    statusDisplay.style.display = 'none';
    playerSetup.style.display = 'block';
    statusDisplay.innerHTML = '';

    cells.forEach((cell) => {
      cell.innerHTML = '';
      cell.classList.remove('x', 'o', 'winning-cell');
    });

    const winLines = document.querySelectorAll('.win-line');
    winLines.forEach((line) => line.remove());
  }

  cells.forEach((cell) => cell.addEventListener('click', handleCellClick));
  controlButtons.forEach((button) => button.addEventListener('click', handleControlClick));
  resetButton.addEventListener('click', resetGame);
  startButton.addEventListener('click', startGame);

  // Keyboard controls for desktop
  document.addEventListener('keydown', (e) => {
    if (!isTouchDevice && gameActive) {
      const key = e.key;
      if (key >= '1' && key <= '9') {
        const index = parseInt(key) - 1;
        if (gameBoard[index] !== '') return;
        gameBoard[index] = currentPlayer;
        cells[index].innerHTML = currentPlayer;
        cells[index].classList.add(currentPlayer.toLowerCase());
        checkResult();
      }
      if (key === 'r' || key === 'R') resetGame();
    }
  });
});
