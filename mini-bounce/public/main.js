const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const bestEl = document.getElementById('best');
const messageEl = document.getElementById('message');
const startButton = document.getElementById('start-button');
const resetButton = document.getElementById('reset-button');
const controlButtons = document.querySelectorAll('[data-direction]');

const state = {
    score: 0,
    best: readBestScore(),
    lives: 3,
    running: false,
    started: false,
};

const paddle = {
    width: 160,
    height: 18,
    x: 0,
    y: canvas.height - 42,
    speed: 620,
};

const ball = {
    radius: 10,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    launched: false,
};

const controls = {
    left: false,
    right: false,
};

let blocks = [];

function readBestScore() {
    try {
        return Number(window.localStorage.getItem('mini-bounce-best') || 0);
    } catch (error) {
        return 0;
    }
}

function saveBestScore() {
    try {
        window.localStorage.setItem('mini-bounce-best', String(state.best));
    } catch (error) {
        return;
    }
}

function setMessage(text) {
    messageEl.textContent = text;
}

function updateHud() {
    scoreEl.textContent = state.score;
    livesEl.textContent = state.lives;
    bestEl.textContent = state.best;
}

function buildBlocks() {
    const cols = 9;
    const rows = 5;
    const gap = 10;
    const leftMargin = 64;
    const topMargin = 72;
    const blockWidth = (canvas.width - leftMargin * 2 - gap * (cols - 1)) / cols;
    const blockHeight = 28;
    const palette = ['#7dd3fc', '#a78bfa', '#34d399', '#fbbf24', '#f472b6'];

    blocks = [];

    for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
            blocks.push({
                x: leftMargin + col * (blockWidth + gap),
                y: topMargin + row * (blockHeight + gap),
                width: blockWidth,
                height: blockHeight,
                active: true,
                color: palette[row % palette.length],
                points: 10 + row * 5,
            });
        }
    }
}

function resetPaddle() {
    paddle.x = canvas.width / 2 - paddle.width / 2;
    paddle.y = canvas.height - 42;
}

function resetBall() {
    ball.x = paddle.x + paddle.width / 2;
    ball.y = paddle.y - ball.radius - 2;
    ball.vx = 0;
    ball.vy = 0;
    ball.launched = false;
}

function resetGame() {
    state.score = 0;
    state.lives = 3;
    state.running = false;
    state.started = false;
    startButton.disabled = false;
    startButton.textContent = 'START';
    buildBlocks();
    resetPaddle();
    resetBall();
    updateHud();
    setMessage('STARTでボールを飛ばそう。左右をうまく使ってブロックを削除。');
}

function updateBestIfNeeded() {
    if (state.score > state.best) {
        state.best = state.score;
        saveBestScore();
    }
}

function startBall() {
    if (state.running) return;
    if (state.started && !ball.launched) {
        const direction = Math.random() > 0.5 ? 1 : -1;
        ball.vx = 260 * direction;
        ball.vy = -360;
        ball.launched = true;
    }

    if (!state.started) {
        state.started = true;
        state.running = true;
        startButton.disabled = true;
        startButton.textContent = 'PLAYING';

        const direction = Math.random() > 0.5 ? 1 : -1;
        ball.vx = 260 * direction;
        ball.vy = -360;
        ball.launched = true;
        setMessage('ラリーを続けてブロックを全滅させよう。');
    }
}

function loseLife() {
    state.lives -= 1;
    updateBestIfNeeded();
    updateHud();

    if (state.lives <= 0) {
        state.running = false;
        state.started = false;
        startButton.disabled = false;
        startButton.textContent = 'RESTART';
        setMessage(`ゲームオーバー! スコア ${state.score}。リセットしてもう一度挑戦。`);
        return;
    }

    state.running = false;
    state.started = false;
    startButton.disabled = false;
    startButton.textContent = 'RETRY';
    resetPaddle();
    resetBall();
    setMessage(`ライフ残り ${state.lives}。ボールを再投入しよう。`);
}

function handleWin() {
    state.running = false;
    state.started = false;
    updateBestIfNeeded();
    updateHud();
    buildBlocks();
    resetPaddle();
    resetBall();
    startButton.disabled = false;
    startButton.textContent = 'NEXT';
    setMessage('ステージクリア! 次のラウンドへ進もう。');
}

function handlePaddleCollision() {
    if (
        ball.y + ball.radius >= paddle.y &&
        ball.y - ball.radius <= paddle.y + paddle.height &&
        ball.x >= paddle.x &&
        ball.x <= paddle.x + paddle.width &&
        ball.vy > 0
    ) {
        const relative = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
        const angle = relative * (Math.PI / 3);
        const speed = Math.hypot(ball.vx, ball.vy) || 400;
        ball.x = Math.min(Math.max(ball.x, paddle.x + 6), paddle.x + paddle.width - 6);
        ball.y = paddle.y - ball.radius;
        ball.vx = Math.sin(angle) * speed;
        ball.vy = -Math.cos(angle) * speed;
    }
}

function handleBlockCollision() {
    for (const block of blocks) {
        if (!block.active) continue;

        const intersectsX = ball.x + ball.radius > block.x && ball.x - ball.radius < block.x + block.width;
        const intersectsY = ball.y + ball.radius > block.y && ball.y - ball.radius < block.y + block.height;

        if (!intersectsX || !intersectsY) continue;

        const overlapLeft = ball.x + ball.radius - block.x;
        const overlapRight = block.x + block.width - (ball.x - ball.radius);
        const overlapTop = ball.y + ball.radius - block.y;
        const overlapBottom = block.y + block.height - (ball.y - ball.radius);
        const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

        if (minOverlap === overlapLeft) {
            ball.x = block.x - ball.radius;
            ball.vx *= -1;
        } else if (minOverlap === overlapRight) {
            ball.x = block.x + block.width + ball.radius;
            ball.vx *= -1;
        } else if (minOverlap === overlapTop) {
            ball.y = block.y - ball.radius;
            ball.vy *= -1;
        } else {
            ball.y = block.y + block.height + ball.radius;
            ball.vy *= -1;
        }

        block.active = false;
        state.score += block.points;
        updateBestIfNeeded();
        updateHud();

        if (!blocks.some((item) => item.active)) {
            handleWin();
        }
        return;
    }
}

function update(deltaTime) {
    if (!state.running) return;

    const moveDirection = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);
    paddle.x += moveDirection * paddle.speed * deltaTime;
    paddle.x = Math.max(20, Math.min(canvas.width - paddle.width - 20, paddle.x));

    if (!ball.launched) {
        ball.x = paddle.x + paddle.width / 2;
        ball.y = paddle.y - ball.radius - 2;
    } else {
        ball.x += ball.vx * deltaTime;
        ball.y += ball.vy * deltaTime;
    }

    if (ball.x - ball.radius <= 0) {
        ball.x = ball.radius;
        ball.vx *= -1;
    }

    if (ball.x + ball.radius >= canvas.width) {
        ball.x = canvas.width - ball.radius;
        ball.vx *= -1;
    }

    if (ball.y - ball.radius <= 0) {
        ball.y = ball.radius;
        ball.vy *= -1;
    }

    if (ball.y - ball.radius > canvas.height) {
        loseLife();
        return;
    }

    handlePaddleCollision();
    handleBlockCollision();
}

function drawBackground() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0b1220');
    gradient.addColorStop(1, '#111827');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.1)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function drawBlocks() {
    for (const block of blocks) {
        if (!block.active) continue;

        ctx.fillStyle = block.color;
        ctx.fillRect(block.x, block.y, block.width, block.height);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(block.x + 3, block.y + 3, block.width - 6, 6);

        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.strokeRect(block.x + 0.5, block.y + 0.5, block.width - 1, block.height - 1);
    }
}

function drawPaddle() {
    const gradient = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x + paddle.width, paddle.y + paddle.height);
    gradient.addColorStop(0, '#7dd3fc');
    gradient.addColorStop(1, '#8b5cf6');

    ctx.fillStyle = gradient;
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);

    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(paddle.x + 8, paddle.y + 4, paddle.width - 16, 5);
}

function drawBall() {
    const ballGradient = ctx.createRadialGradient(ball.x - 3, ball.y - 3, 2, ball.x, ball.y, ball.radius + 4);
    ballGradient.addColorStop(0, '#fdf2f8');
    ballGradient.addColorStop(0.5, '#fbbf24');
    ballGradient.addColorStop(1, '#f59e0b');

    ctx.beginPath();
    ctx.fillStyle = ballGradient;
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
}

function render() {
    drawBackground();
    drawBlocks();
    drawPaddle();
    drawBall();
}

function gameLoop(timestamp) {
    if (!gameLoop.lastTime) gameLoop.lastTime = timestamp;
    const deltaTime = (timestamp - gameLoop.lastTime) / 1000;
    gameLoop.lastTime = timestamp;

    update(deltaTime);
    render();
    requestAnimationFrame(gameLoop);
}

function handleKeyChange(event, active) {
    const key = event.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a') controls.left = active;
    if (key === 'arrowright' || key === 'd') controls.right = active;
    if (event.code === 'Space' && active) {
        startBall();
    }
}

window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
        controls.left = true;
    }
    if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
        controls.right = true;
    }
    if (event.code === 'Space') {
        event.preventDefault();
        startBall();
    }
});

window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
        controls.left = false;
    }
    if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
        controls.right = false;
    }
});

startButton.addEventListener('click', () => {
    if (!state.running) {
        startBall();
    }
});

resetButton.addEventListener('click', () => {
    resetGame();
});

controlButtons.forEach((button) => {
    const direction = button.getAttribute('data-direction');

    const setControl = (active) => {
        if (direction === 'left') controls.left = active;
        if (direction === 'right') controls.right = active;
    };

    button.addEventListener('pointerdown', () => setControl(true));
    button.addEventListener('pointerup', () => setControl(false));
    button.addEventListener('pointerleave', () => setControl(false));
    button.addEventListener('pointercancel', () => setControl(false));
});

canvas.addEventListener('pointerdown', () => {
    startBall();
});

resetGame();
requestAnimationFrame(gameLoop);
