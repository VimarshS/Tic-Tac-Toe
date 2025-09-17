document.addEventListener('DOMContentLoaded', () => {
  let currentPlayer = 'X';
  let gameBoard = Array(9).fill('');
  let gameActive = false;
  let playerNames = { X: '', O: '' };

  const statusDisplay = document.getElementById('status');
  const cells = document.querySelectorAll('.cell');
  const resetButton = document.getElementById('reset-btn');
  const playerSetup = document.getElementById('player-setup');
  const player1Input = document.getElementById('player1');
  const player2Input = document.getElementById('player2');
  const startButton = document.getElementById('start-btn');
  const board = document.getElementById('board');

  const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
    [0, 4, 8], [2, 4, 6]             // diagonals
  ];

  const winMessage = () => `${playerNames[currentPlayer]} has won!`;
  const drawMessage = () => `Game ended in a draw!`;
  const currentPlayerTurn = () => `${playerNames[currentPlayer]}'s turn`;

  function startGame() {
    const p1 = player1Input.value.trim() || 'Player 1';
    const p2 = player2Input.value.trim() || 'Player 2';
    playerNames.X = p1;
    playerNames.O = p2;
    playerSetup.style.display = 'none';
    statusDisplay.style.display = 'block';
    statusDisplay.innerHTML = `${p1}'s turn`;
    gameActive = true;
  }

  function handleCellClick(e) {
    const clickedCell = e.target;
    const index = parseInt(clickedCell.getAttribute('data-index'));
    if (gameBoard[index] !== '' || !gameActive) return;

    gameBoard[index] = currentPlayer;
    clickedCell.innerHTML = currentPlayer;
    clickedCell.classList.add(currentPlayer.toLowerCase());
    checkResult();
  }

  function drawWinningLine(combo) {
    const rect = board.getBoundingClientRect();
    const firstCell = cells[combo[0]].getBoundingClientRect();
    const lastCell = cells[combo[2]].getBoundingClientRect();

    const x1 = firstCell.left + firstCell.width / 2 - rect.left;
    const y1 = firstCell.top + firstCell.height / 2 - rect.top;
    const x2 = lastCell.left + lastCell.width / 2 - rect.left;
    const y2 = lastCell.top + lastCell.height / 2 - rect.top;

    const length = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);

    const line = document.createElement('div');
    line.className = 'win-line';
    line.style.width = `${length}px`;
    line.style.transform = `rotate(${angle}deg)`;
    line.style.transformOrigin = '0 0';
    line.style.top = `${y1}px`;
    line.style.left = `${x1}px`;

    board.appendChild(line);
  }

  function checkResult() {
    let roundWon = false;
    let winningCombo = [];

    for (let i = 0; i < winningConditions.length; i++) {
      const [a, b, c] = winningConditions[i];
      if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
        roundWon = true;
        winningCombo = [a, b, c];
        break;
      }
    }

    if (roundWon) {
      gameActive = false;
      statusDisplay.innerHTML = winMessage();
      winningCombo.forEach((i) => cells[i].classList.add('winning-cell'));
      drawWinningLine(winningCombo);
      return;
    }

    if (!gameBoard.includes('')) {
      gameActive = false;
      statusDisplay.innerHTML = drawMessage();
      return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    statusDisplay.innerHTML = currentPlayerTurn();
  }

  function resetGame() {
    gameBoard = Array(9).fill('');
    gameActive = false;
    currentPlayer = 'X';
    statusDisplay.style.display = 'none';
    playerSetup.style.display = 'block';
    statusDisplay.innerHTML = '';
    cells.forEach((cell) => {
      cell.innerHTML = '';
      cell.classList.remove('x', 'o', 'winning-cell');
    });
    board.querySelectorAll('.win-line').forEach((line) => line.remove());
  }

  cells.forEach((cell) => cell.addEventListener('click', handleCellClick));
  resetButton.addEventListener('click', resetGame);
  startButton.addEventListener('click', startGame);
});
