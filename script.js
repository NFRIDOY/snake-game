// Game variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');

// Game state
let gameRunning = false;
let gamePaused = false;
let gameLoop;

// Grid settings
const gridSize = 20;
const tileCount = canvas.width / gridSize;

// Snake properties
let snake = [
    { x: 10, y: 10 }
];
let dx = 0;
let dy = 0;

// Food properties
let food = { x: 15, y: 15 };

// Score
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
highScoreElement.textContent = highScore;

// Colors
const colors = {
    snake: '#4ade80',
    snakeHead: '#22c55e',
    food: '#ef4444',
    grid: '#374151'
};

// Initialize game
function init() {
    // Event listeners for buttons
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('pauseBtn').addEventListener('click', togglePause);
    document.getElementById('restartBtn').addEventListener('click', restartGame);
    document.getElementById('playAgainBtn').addEventListener('click', restartGame);
    
    // Keyboard controls
    document.addEventListener('keydown', handleKeyPress);
    
    // Initial draw
    drawGame();
}

// Start the game
function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        gamePaused = false;
        updateButtonStates();
        gameLoop = setInterval(main, 100);
    }
}

// Toggle pause
function togglePause() {
    if (gameRunning) {
        gamePaused = !gamePaused;
        updateButtonStates();
        
        if (gamePaused) {
            clearInterval(gameLoop);
        } else {
            gameLoop = setInterval(main, 100);
        }
    }
}

// Restart the game
function restartGame() {
    clearInterval(gameLoop);
    
    // Reset game state
    snake = [{ x: 10, y: 10 }];
    dx = 0;
    dy = 0;
    score = 0;
    gameRunning = false;
    gamePaused = false;
    
    // Hide game over screen
    gameOverElement.classList.add('hidden');
    
    // Update UI
    scoreElement.textContent = score;
    updateButtonStates();
    
    // Generate new food
    generateFood();
    
    // Redraw
    drawGame();
}

// Update button states
function updateButtonStates() {
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const restartBtn = document.getElementById('restartBtn');
    
    if (!gameRunning) {
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        restartBtn.disabled = true;
        pauseBtn.textContent = 'Pause';
    } else {
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        restartBtn.disabled = false;
        pauseBtn.textContent = gamePaused ? 'Resume' : 'Pause';
    }
}

// Handle keyboard input
function handleKeyPress(e) {
    if (!gameRunning || gamePaused) {
        // Allow starting with arrow keys
        if (!gameRunning && (e.key === 'ArrowUp' || e.key === 'ArrowDown' || 
                           e.key === 'ArrowLeft' || e.key === 'ArrowRight' ||
                           e.key.toLowerCase() === 'w' || e.key.toLowerCase() === 's' ||
                           e.key.toLowerCase() === 'a' || e.key.toLowerCase() === 'd')) {
            startGame();
        }
        
        // Handle pause/resume
        if (e.key === ' ') {
            e.preventDefault();
            if (gameRunning) {
                togglePause();
            }
            return;
        }
        
        // Handle restart
        if (e.key.toLowerCase() === 'r') {
            restartGame();
            return;
        }
        
        if (gamePaused) return;
    }
    
    // Prevent reverse direction
    const goingUp = dy === -1;
    const goingDown = dy === 1;
    const goingRight = dx === 1;
    const goingLeft = dx === -1;
    
    // Arrow keys and WASD
    switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (!goingRight) {
                dx = -1;
                dy = 0;
            }
            break;
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (!goingDown) {
                dx = 0;
                dy = -1;
            }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (!goingLeft) {
                dx = 1;
                dy = 0;
            }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (!goingUp) {
                dx = 0;
                dy = 1;
            }
            break;
        case ' ':
            e.preventDefault();
            togglePause();
            break;
        case 'r':
        case 'R':
            restartGame();
            break;
    }
}

// Main game loop
function main() {
    if (gamePaused) return;
    
    if (hasGameEnded()) {
        gameOver();
        return;
    }
    
    clearCanvas();
    moveSnake();
    drawSnake();
    drawFood();
}

// Clear the canvas
function clearCanvas() {
    ctx.fillStyle = colors.grid;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Move the snake
function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    
    snake.unshift(head);
    
    // Check if food is eaten
    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreElement.textContent = score;
        
        // Add score animation
        scoreElement.classList.add('score-animation');
        setTimeout(() => {
            scoreElement.classList.remove('score-animation');
        }, 300);
        
        // Update high score
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        generateFood();
    } else {
        snake.pop();
    }
}

// Draw the snake
function drawSnake() {
    snake.forEach((segment, index) => {
        if (index === 0) {
            // Draw head
            ctx.fillStyle = colors.snakeHead;
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
            
            // Add eyes to the head
            ctx.fillStyle = '#000';
            const eyeSize = 3;
            const eyeOffset = 6;
            
            if (dx === 1) { // Moving right
                ctx.fillRect(segment.x * gridSize + eyeOffset + 6, segment.y * gridSize + 4, eyeSize, eyeSize);
                ctx.fillRect(segment.x * gridSize + eyeOffset + 6, segment.y * gridSize + 12, eyeSize, eyeSize);
            } else if (dx === -1) { // Moving left
                ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + 4, eyeSize, eyeSize);
                ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + 12, eyeSize, eyeSize);
            } else if (dy === -1) { // Moving up
                ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + 4, eyeSize, eyeSize);
                ctx.fillRect(segment.x * gridSize + 12, segment.y * gridSize + 4, eyeSize, eyeSize);
            } else if (dy === 1) { // Moving down
                ctx.fillRect(segment.x * gridSize + 4, segment.y * gridSize + 12, eyeSize, eyeSize);
                ctx.fillRect(segment.x * gridSize + 12, segment.y * gridSize + 12, eyeSize, eyeSize);
            } else {
                // Default eyes when not moving
                ctx.fillRect(segment.x * gridSize + 6, segment.y * gridSize + 6, eyeSize, eyeSize);
                ctx.fillRect(segment.x * gridSize + 12, segment.y * gridSize + 6, eyeSize, eyeSize);
            }
        } else {
            // Draw body
            ctx.fillStyle = colors.snake;
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
        }
    });
}

// Draw the food
function drawFood() {
    ctx.fillStyle = colors.food;
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
    
    // Add a simple food decoration
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(food.x * gridSize + 6, food.y * gridSize + 6, gridSize - 14, gridSize - 14);
}

// Generate new food
function generateFood() {
    let newFood;
    do {
        newFood = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    
    food = newFood;
}

// Check if game has ended
function hasGameEnded() {
    // Check wall collision
    if (snake[0].x < 0 || snake[0].x >= tileCount || 
        snake[0].y < 0 || snake[0].y >= tileCount) {
        return true;
    }
    
    // Check self collision
    for (let i = 1; i < snake.length; i++) {
        if (snake[0].x === snake[i].x && snake[0].y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// Game over
function gameOver() {
    clearInterval(gameLoop);
    gameRunning = false;
    gamePaused = false;
    
    finalScoreElement.textContent = score;
    gameOverElement.classList.remove('hidden');
    
    updateButtonStates();
}

// Draw initial game state
function drawGame() {
    clearCanvas();
    drawSnake();
    drawFood();
}

// Initialize the game when page loads
document.addEventListener('DOMContentLoaded', init);
