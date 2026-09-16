const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const throwsEl = document.getElementById('throws');
const bestEl = document.getElementById('best');
const messageEl = document.getElementById('message');
const throwButton = document.getElementById('throw-button');
const resetButton = document.getElementById('reset-button');

const state = {
    score: 0,
    throws: 0,
    best: readBestScore(),
    aiming: false,
    canThrow: true,
};

const dart = {
    x: canvas.width / 2,
    y: canvas.height - 52,
    radius: 12,
    vx: 0,
    vy: 0,
    active: false,
    pointerX: canvas.width / 2,
    pointerY: 160,
    targetX: canvas.width / 2,
    targetY: 170,
    trail: [],
};

const target = {
    x: canvas.width / 2,
    y: 170,
    radius: 130,
    ring: 84,
    bull: 24,
    phase: 0,
    cursorX: canvas.width / 2,
    cursorY: 170,
};

function readBestScore() {
    try {
        return Number(window.localStorage.getItem('mini-darts-best') || 0);
    } catch (error) {
        return 0;
    }
}

function saveBestScore() {
    try {
        window.localStorage.setItem('mini-darts-best', String(state.best));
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
    throwsEl.textContent = String(state.throws);
    bestEl.textContent = String(state.best);
}

function updateThrowButton() {
    throwButton.disabled = !state.canThrow;
}

function resetDart() {
    dart.x = canvas.width / 2;
    dart.y = canvas.height - 80;
    dart.vx = 0;
    dart.vy = 0;
    dart.active = false;
    dart.targetX = target.x;
    dart.targetY = target.y;
    dart.trail = [];
    state.canThrow = true;
    updateThrowButton();
}

function resetGame() {
    state.score = 0;
    state.throws = 0;
    resetDart();
    updateHud();
    setMessage('緑のカーソルが中心を通る瞬間に THROW NOW。');
}

function updateTimingCursor(deltaTime) {
    if (dart.active) return;

    target.phase = (target.phase + deltaTime * 2.35) % (Math.PI * 2);
    target.cursorX = target.x + Math.sin(target.phase) * 112;
    target.cursorY = target.y + Math.sin(target.phase * 2) * 30;
}

function throwDart() {
    if (!state.canThrow || dart.active) return;

    dart.targetX = target.cursorX;
    dart.targetY = target.cursorY;
    const dx = dart.targetX - dart.x;
    const dy = dart.targetY - dart.y;
    const distance = Math.max(30, Math.hypot(dx, dy));
    const speed = 420;

    dart.vx = (dx / distance) * speed;
    dart.vy = (dy / distance) * speed * 0.95;
    dart.active = true;
    dart.trail = [{ x: dart.x, y: dart.y }];
    state.canThrow = false;
    updateThrowButton();
    state.throws += 1;
    updateHud();
    setMessage('投げた！ タイミングで着地点が決まる。');
}

function calculateScore() {
    const dx = dart.x - target.x;
    const dy = dart.y - target.y;
    const distance = Math.hypot(dx, dy);

    if (distance <= target.bull) return 100;
    if (distance <= target.ring) return 50;
    if (distance <= target.radius) return 20;
    return 0;
}

function resolveHit() {
    const score = calculateScore();
    state.score += score;
    if (state.score > state.best) {
        state.best = state.score;
        saveBestScore();
    }
    updateHud();

    if (score > 0) {
        setMessage(`ヒット！ ${score} 点`);
    } else {
        setMessage('外れた… もう一度狙いを定めよう。');
    }

    setTimeout(() => {
        resetDart();
        setMessage('次の投球を待っている。');
    }, 350);
}

function update(deltaTime) {
    updateTimingCursor(deltaTime);
    if (!dart.active) return;

    dart.x += dart.vx * deltaTime;
    dart.y += dart.vy * deltaTime;
    dart.trail.push({ x: dart.x, y: dart.y });
    if (dart.trail.length > 8) dart.trail.shift();

    const closeToTarget = Math.abs(dart.x - dart.targetX) < 8 && Math.abs(dart.y - dart.targetY) < 8;

    if (closeToTarget) {
        resolveHit();
        return;
    }

    if (dart.y > canvas.height - 18) {
        dart.y = canvas.height - 18;
        dart.vy *= -0.18;
        dart.vx *= 0.8;
        if (Math.abs(dart.vy) < 10) {
            resolveHit();
            return;
        }
    }

    if (dart.x < 18 || dart.x > canvas.width - 18) {
        dart.x = clamp(dart.x, 18, canvas.width - 18);
        dart.vx *= -0.3;
    }
}

function drawBoard() {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0b1220');
    gradient.addColorStop(1, '#111827');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, canvas.height - 32, canvas.width, 32);

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 5; i += 1) {
        const y = canvas.height - 20 - i * 54;
        const width = 140 + i * 60;
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2 - width / 2, y);
        ctx.lineTo(canvas.width / 2 + width / 2, y);
        ctx.stroke();
    }

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.ellipse(target.x, target.y, target.radius, target.radius * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(target.x, target.y, target.ring, target.ring * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(target.x, target.y, target.bull, target.bull * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 12; i += 1) {
        const angle = (Math.PI * 2 * i) / 12;
        const radius = 40;
        const x = target.x + Math.cos(angle) * radius;
        const y = target.y + Math.sin(angle) * radius * 0.74;
        ctx.fillStyle = i % 2 === 0 ? '#f472b6' : '#7dd3fc';
        ctx.fillRect(x - 4, y - 4, 8, 8);
    }

    if (!dart.active) {
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(target.cursorX, target.cursorY, 16, 0, Math.PI * 2);
        ctx.moveTo(target.cursorX - 24, target.cursorY);
        ctx.lineTo(target.cursorX + 24, target.cursorY);
        ctx.moveTo(target.cursorX, target.cursorY - 24);
        ctx.lineTo(target.cursorX, target.cursorY + 24);
        ctx.stroke();
    }

    if (dart.trail.length > 1) {
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        dart.trail.forEach((point, index) => {
            if (index === 0) ctx.moveTo(point.x, point.y);
            else ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
    }

}

function drawDart() {
    const angle = Math.atan2(dart.vy, dart.vx) + Math.PI / 2;
    const scale = dart.active ? 1 : 0.9;

    ctx.save();
    ctx.translate(dart.x, dart.y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-3, -18, 6, 28);

    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(10, 4);
    ctx.lineTo(-10, 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function render() {
    drawBoard();
    drawDart();
}

function gameLoop(timestamp) {
    if (!gameLoop.lastTime) gameLoop.lastTime = timestamp;
    const deltaTime = (timestamp - gameLoop.lastTime) / 1000;
    gameLoop.lastTime = timestamp;

    update(deltaTime);
    render();
    requestAnimationFrame(gameLoop);
}

throwButton.addEventListener('click', () => {
    if (!dart.active) {
        throwDart();
    }
});

resetButton.addEventListener('click', resetGame);

updateHud();
updateThrowButton();
resetGame();
requestAnimationFrame(gameLoop);
