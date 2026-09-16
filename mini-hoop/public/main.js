const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const streakEl = document.getElementById('streak');
const bestEl = document.getElementById('best');
const messageEl = document.getElementById('message');
const shootButton = document.getElementById('shoot-button');
const resetButton = document.getElementById('reset-button');

const state = {
    score: 0,
    streak: 0,
    best: readBestScore(),
    shotReady: false,
};

const aim = {
    x: 760,
    y: 170,
};

const player = {
    x: 160,
    y: 430,
    radius: 12,
};

const ball = {
    x: player.x,
    y: player.y,
    radius: 12,
    vx: 0,
    vy: 0,
    active: false,
};

const hoop = {
    x: 760,
    y: 168,
    radius: 18,
    backboardX: 660,
    backboardY: 80,
    backboardW: 90,
    backboardH: 150,
};

function readBestScore() {
    try {
        return Number(window.localStorage.getItem('mini-hoop-best') || 0);
    } catch (error) {
        return 0;
    }
}

function saveBestScore() {
    try {
        window.localStorage.setItem('mini-hoop-best', String(state.best));
    } catch (error) {
        return;
    }
}

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function setMessage(text) {
    messageEl.textContent = text;
}

function updateHud() {
    scoreEl.textContent = String(state.score);
    streakEl.textContent = String(state.streak);
    bestEl.textContent = String(state.best);
}

function updateBest() {
    if (state.score > state.best) {
        state.best = state.score;
        saveBestScore();
    }
}

function updateShotButtonState() {
    shootButton.disabled = !state.shotReady;
}

function resetBall() {
    ball.x = player.x;
    ball.y = player.y;
    ball.vx = 0;
    ball.vy = 0;
    ball.active = false;
    state.shotReady = false;
    updateShotButtonState();
}

function resetGame() {
    state.score = 0;
    state.streak = 0;
    resetBall();
    aim.x = 760;
    aim.y = 170;
    updateHud();
    setMessage('キャンバスをクリックして目標を決めてから、SHOOTで投げよう。');
}

function shootBall() {
    if (ball.active) return;
    if (!state.shotReady) {
        setMessage('目標を決めてから、SHOOTで投げよう。');
        return;
    }

    const targetX = clamp(aim.x + 8, 220, canvas.width - 120);
    const targetY = clamp(aim.y + 10, 120, canvas.height - 140);
    const dx = targetX - ball.x;
    const dy = targetY - ball.y;
    const distance = Math.max(80, Math.hypot(dx, dy));
    const gravity = 820;
    const flightTime = clamp(distance / 480 + 0.38, 0.75, 1.35);

    ball.vx = dx / flightTime;
    ball.vy = (dy - 0.5 * gravity * flightTime * flightTime) / flightTime;
    ball.active = true;
    state.shotReady = false;
    updateShotButtonState();
    setMessage('シュート！ 角度と力を合わせて決めよう。');
}

function handleMake() {
    const points = 2 + state.streak;
    state.score += points;
    state.streak += 1;
    updateBest();
    updateHud();
    setMessage(`バスケット！ +${points} 点`);
    resetBall();
}

function handleMiss() {
    state.streak = 0;
    updateHud();
    setMessage('リングに触れたが、入らなかった…');
    resetBall();
}

function update(deltaTime) {
    if (!ball.active) return;

    ball.x += ball.vx * deltaTime;
    ball.y += ball.vy * deltaTime;
    ball.vy += 780 * deltaTime;

    const leftEdge = 28;
    const rightEdge = canvas.width - 28;
    if (ball.x - ball.radius < leftEdge) {
        ball.x = leftEdge + ball.radius;
        ball.vx *= -0.7;
    }
    if (ball.x + ball.radius > rightEdge) {
        ball.x = rightEdge - ball.radius;
        ball.vx *= -0.7;
    }

    if (ball.y - ball.radius < 20) {
        ball.y = 20 + ball.radius;
        ball.vy *= -0.5;
    }

    if (ball.y + ball.radius > canvas.height) {
        handleMiss();
        return;
    }

    const nearRim =
        ball.x > hoop.x - 56 &&
        ball.x < hoop.x + 56 &&
        ball.y > hoop.y - 18 &&
        ball.y < hoop.y + 26;

    const backboardHit =
        ball.x + ball.radius > hoop.backboardX &&
        ball.x - ball.radius < hoop.backboardX + hoop.backboardW &&
        ball.y + ball.radius > hoop.backboardY &&
        ball.y - ball.radius < hoop.backboardY + hoop.backboardH &&
        !nearRim;

    if (backboardHit && ball.vy > 0) {
        ball.y = hoop.backboardY - ball.radius;
        ball.vy *= -0.38;
        ball.vx *= 0.8;
    }

    const inRim =
        ball.x > hoop.x - hoop.radius - 8 &&
        ball.x < hoop.x + hoop.radius + 8 &&
        ball.y > hoop.y - 14 &&
        ball.y < hoop.y + 24;

    if (inRim && ball.vy > 0 && ball.y > hoop.y - 4) {
        handleMake();
        return;
    }
}

function drawCourt() {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0a1220');
    gradient.addColorStop(1, '#0f1d2d');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#1c7d53';
    ctx.fillRect(0, canvas.height - 120, canvas.width, 120);

    ctx.fillStyle = '#6ec7ff';
    ctx.fillRect(0, canvas.height - 120, canvas.width, 12);

    ctx.fillStyle = '#f5d9a7';
    ctx.fillRect(0, 0, canvas.width, 30);

    ctx.fillStyle = '#bfcdd8';
    ctx.fillRect(hoop.backboardX, hoop.backboardY, hoop.backboardW, hoop.backboardH);
    ctx.fillStyle = '#dfe7ee';
    ctx.fillRect(hoop.backboardX + 10, hoop.backboardY + 14, hoop.backboardW - 20, hoop.backboardH - 30);

    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hoop.backboardX + 14, hoop.backboardY + 10);
    ctx.lineTo(hoop.backboardX + 14, hoop.backboardY + hoop.backboardH - 8);
    ctx.stroke();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(hoop.x, hoop.y, hoop.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(hoop.x - 60, hoop.y + 8);
    ctx.lineTo(hoop.x + 60, hoop.y + 8);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(hoop.x, hoop.y + 40, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#7dd3fc';
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(aim.x, aim.y);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawPlayer() {
    const bodyGradient = ctx.createLinearGradient(player.x - 16, player.y - 20, player.x + 18, player.y + 20);
    bodyGradient.addColorStop(0, '#f9d66f');
    bodyGradient.addColorStop(1, '#f59e0b');

    ctx.fillStyle = bodyGradient;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(player.x - 18, player.y + 12, 36, 10);
}

function drawBall() {
    const gradient = ctx.createRadialGradient(ball.x - 4, ball.y - 6, 2, ball.x, ball.y, ball.radius + 5);
    gradient.addColorStop(0, '#fef3c7');
    gradient.addColorStop(0.5, '#fbbf24');
    gradient.addColorStop(1, '#f59e0b');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(ball.x - 4, ball.y - 5, 4, 0, Math.PI * 2);
    ctx.stroke();
}

function drawAimMarker() {
    if (ball.active) return;

    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(aim.x - 18, aim.y);
    ctx.lineTo(aim.x + 18, aim.y);
    ctx.moveTo(aim.x, aim.y - 18);
    ctx.lineTo(aim.x, aim.y + 18);
    ctx.stroke();
}

function render() {
    drawCourt();
    drawAimMarker();
    drawPlayer();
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

function updateAimFromPointer(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;

    aim.x = clamp(x, 80, canvas.width - 60);
    aim.y = clamp(y, 80, 260);
    state.shotReady = true;
    updateShotButtonState();
    setMessage('狙いを決めた。SHOOTで投げる。');
}

canvas.addEventListener('pointerdown', (event) => {
    updateAimFromPointer(event);
});

window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
        event.preventDefault();
        shootBall();
    }
});

shootButton.addEventListener('click', shootBall);
resetButton.addEventListener('click', resetGame);

updateHud();
resetGame();
requestAnimationFrame(gameLoop);
