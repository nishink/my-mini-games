const canvas = document.getElementById('game-canvas');
const context = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const ballsElement = document.getElementById('balls');
const bestElement = document.getElementById('best');
const messageElement = document.getElementById('message');
const resetButton = document.getElementById('reset-button');
const startButton = document.getElementById('start-button');

const state = { score: 0, lives: 3, best: 0, running: false, started: false };

const board = {
    left: 32,
    right: canvas.width - 32,
    top: 36,
    bottom: canvas.height - 18,
    drainTop: canvas.height - 52,
    drainWidth: 154
};

const ball = {
    x: canvas.width / 2,
    y: 520,
    radius: 9,
    vx: 105,
    vy: -420,
    flipperContact: null
};

const flippers = [
    { side: 'left', x: 268, y: 555, length: 120, restAngle: 0.18, activeAngle: -0.45, angle: 0.18, active: false, previousAngle: 0.18 },
    { side: 'right', x: 552, y: 555, length: 120, restAngle: Math.PI - 0.18, activeAngle: Math.PI + 0.45, angle: Math.PI - 0.18, active: false, previousAngle: Math.PI - 0.18 }
];

const bumpers = [
    { x: 188, y: 148, radius: 27, points: 15, hue: '#7dd3fc' },
    { x: 322, y: 238, radius: 21, points: 12, hue: '#c084fc' },
    { x: 410, y: 142, radius: 29, points: 18, hue: '#f9a8d4' },
    { x: 498, y: 238, radius: 21, points: 12, hue: '#34d399' },
    { x: 632, y: 148, radius: 27, points: 15, hue: '#fbbf24' },
    { x: 260, y: 356, radius: 19, points: 10, hue: '#7dd3fc' },
    { x: 410, y: 342, radius: 25, points: 14, hue: '#fbbf24' },
    { x: 560, y: 356, radius: 19, points: 10, hue: '#c084fc' }
];

const staticSegments = [
    { start: { x: board.left, y: board.top }, end: { x: board.right, y: board.top }, color: '#8aa4bf', width: 10 },
    { start: { x: board.left, y: board.top }, end: { x: board.left, y: board.bottom }, color: '#7dd3fc', width: 10 },
    { start: { x: board.right, y: board.top }, end: { x: board.right, y: board.bottom }, color: '#fbbf24', width: 10 },
    { start: { x: board.left, y: board.bottom }, end: { x: 238, y: board.bottom }, color: '#7dd3fc', width: 10 },
    { start: { x: 582, y: board.bottom }, end: { x: board.right, y: board.bottom }, color: '#fbbf24', width: 10 },
    { start: { x: 32, y: 458 }, end: { x: 142, y: 540 }, color: '#7dd3fc', width: 10 },
    { start: { x: 788, y: 458 }, end: { x: 678, y: 540 }, color: '#fbbf24', width: 10 },
    { start: { x: 142, y: 540 }, end: { x: 268, y: 555 }, color: '#7dd3fc', width: 10 },
    { start: { x: 678, y: 540 }, end: { x: 552, y: 555 }, color: '#fbbf24', width: 10 },
    { start: { x: 142, y: 540 }, end: { x: 142, y: 604 }, color: '#7dd3fc', width: 10 },
    { start: { x: 678, y: 540 }, end: { x: 678, y: 604 }, color: '#fbbf24', width: 10 }
];

function readBestScore() {
    try {
        return Number(window.localStorage.getItem('mini-pinball-best') || 0);
    } catch (error) {
        return 0;
    }
}

function saveBestScore() {
    try {
        window.localStorage.setItem('mini-pinball-best', String(state.best));
    } catch (error) {
        return;
    }
}

function updateHud() {
    scoreElement.textContent = state.score;
    ballsElement.textContent = state.lives;
    bestElement.textContent = state.best;
}

function setMessage(text) {
    messageElement.textContent = text;
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = 520;
    ball.vx = (Math.random() - 0.5) * 100;
    ball.vy = -760;
    ball.flipperContact = null;
}

function resetFlippers() {
    flippers.forEach((flipper) => {
        flipper.active = false;
        flipper.angle = flipper.restAngle;
        flipper.previousAngle = flipper.restAngle;
    });
}

function resetBoard() {
    state.score = 0;
    state.lives = 3;
    state.running = false;
    state.started = false;
    startButton.disabled = false;
    resetBall();
    resetFlippers();
    updateHud();
    setMessage('左右のフリッパーでボールを中央のドレインから守ろう。');
}

function finishGame() {
    state.running = false;
    state.started = false;
    startButton.disabled = false;
    if (state.score > state.best) {
        state.best = state.score;
        saveBestScore();
    }
    updateHud();
    setMessage(`ゲームオーバー! スコア ${state.score} 点。スタートで再挑戦。`);
}

function loseBall() {
    state.lives -= 1;
    if (state.lives <= 0) {
        finishGame();
        return;
    }
    updateHud();
    setMessage(`ボールがドレインに落ちた。残り ${state.lives} つ`);
    resetBall();
}

function triggerFlipper(side, active) {
    const flipper = flippers.find((item) => item.side === side);
    if (flipper) flipper.active = active;
}

function closestPointOnSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSquared = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
    return { x: ax + dx * t, y: ay + dy * t };
}

function addScore(points) {
    state.score += points;
    if (state.score > state.best) {
        state.best = state.score;
        saveBestScore();
    }
    updateHud();
}

function resolveSegmentCollision(segment) {
    const closest = closestPointOnSegment(ball.x, ball.y, segment.start.x, segment.start.y, segment.end.x, segment.end.y);
    let dx = ball.x - closest.x;
    let dy = ball.y - closest.y;
    let distance = Math.hypot(dx, dy);
    const collisionRadius = ball.radius + segment.width / 2;
    if (distance >= collisionRadius) return;

    if (distance < 0.001) {
        const segmentX = segment.end.x - segment.start.x;
        const segmentY = segment.end.y - segment.start.y;
        dx = -segmentY;
        dy = segmentX;
        distance = Math.hypot(dx, dy) || 1;
    }

    const nx = dx / distance;
    const ny = dy / distance;
    ball.x += nx * (collisionRadius - distance + 0.5);
    ball.y += ny * (collisionRadius - distance + 0.5);

    const velocityAlongNormal = ball.vx * nx + ball.vy * ny;
    if (velocityAlongNormal < 0) {
        ball.vx -= 1.9 * velocityAlongNormal * nx;
        ball.vy -= 1.9 * velocityAlongNormal * ny;
    }
}

function resolveBumperCollision(bumper) {
    const dx = ball.x - bumper.x;
    const dy = ball.y - bumper.y;
    const distance = Math.hypot(dx, dy) || 0.001;
    const minimumDistance = ball.radius + bumper.radius;
    if (distance >= minimumDistance) return;

    const nx = dx / distance;
    const ny = dy / distance;
    ball.x += nx * (minimumDistance - distance + 0.5);
    ball.y += ny * (minimumDistance - distance + 0.5);
    const velocityAlongNormal = ball.vx * nx + ball.vy * ny;
    if (velocityAlongNormal < 0) {
        ball.vx -= 2 * velocityAlongNormal * nx;
        ball.vy -= 2 * velocityAlongNormal * ny;
    }
    ball.vx += nx * 115;
    ball.vy += ny * 115;
    addScore(bumper.points);
}

function resolveFlipperCollision(flipper) {
    const directionX = Math.cos(flipper.angle);
    const directionY = Math.sin(flipper.angle);
    const tipX = flipper.x + directionX * flipper.length;
    const tipY = flipper.y + directionY * flipper.length;
    const closest = closestPointOnSegment(ball.x, ball.y, flipper.x, flipper.y, tipX, tipY);
    const dx = ball.x - closest.x;
    const dy = ball.y - closest.y;
    const distance = Math.hypot(dx, dy) || 0.001;
    const hitDistance = ball.radius + 10;
    if (distance >= hitDistance) {
        if (ball.flipperContact === flipper.side) ball.flipperContact = null;
        return;
    }

    const projection = (ball.x - flipper.x) * directionX + (ball.y - flipper.y) * directionY;
    if (projection < -8 || projection > flipper.length + 8) return;
    if (ball.flipperContact === flipper.side) return;

    const normalX = dx / distance;
    const normalY = dy / distance;
    ball.x += normalX * (hitDistance - distance + 0.5);
    ball.y += normalY * (hitDistance - distance + 0.5);
    const velocityAlongNormal = ball.vx * normalX + ball.vy * normalY;
    const angularVelocity = flipper.angle - flipper.previousAngle;

    if (velocityAlongNormal < 0 || flipper.active) {
        ball.vx -= 2 * velocityAlongNormal * normalX;
        ball.vy -= 2 * velocityAlongNormal * normalY;
        ball.vx += -normalY * angularVelocity * 1500;
        ball.vy += normalX * angularVelocity * 1500;
        if (flipper.active) {
            ball.vx += directionX * (flipper.side === 'left' ? 150 : -150);
            ball.vy += directionY * 150;
        }
        ball.flipperContact = flipper.side;
        addScore(5);
    }
}

function clampBallSpeed() {
    const speed = Math.hypot(ball.vx, ball.vy);
    const maximumSpeed = 900;
    if (speed > maximumSpeed) {
        const scale = maximumSpeed / speed;
        ball.vx *= scale;
        ball.vy *= scale;
    }
}

function update(delta) {
    if (!state.running) return;

    flippers.forEach((flipper) => {
        flipper.previousAngle = flipper.angle;
        const target = flipper.active ? flipper.activeAngle : flipper.restAngle;
        flipper.angle += (target - flipper.angle) * Math.min(1, delta * 18);
    });

    ball.vy += 650 * delta;
    ball.x += ball.vx * delta;
    ball.y += ball.vy * delta;
    clampBallSpeed();

    staticSegments.forEach(resolveSegmentCollision);
    bumpers.forEach(resolveBumperCollision);
    flippers.forEach(resolveFlipperCollision);

    if (ball.y - ball.radius > board.drainTop) {
        loseBall();
        return;
    }

    if (ball.y - ball.radius > canvas.height + 20) loseBall();
}

function drawSegment(segment) {
    context.beginPath();
    context.moveTo(segment.start.x, segment.start.y);
    context.lineTo(segment.end.x, segment.end.y);
    context.strokeStyle = segment.color;
    context.lineWidth = segment.width;
    context.lineCap = 'round';
    context.shadowColor = segment.color;
    context.shadowBlur = 15;
    context.stroke();
    context.shadowBlur = 0;
}

function drawBoardBackground() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#081521';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = 'rgba(56,189,248,0.08)';
    context.fillRect(board.left, board.top, board.right - board.left, board.bottom - board.top);
    staticSegments.forEach(drawSegment);

    const drainLeft = canvas.width / 2 - board.drainWidth / 2;
    const drainRight = canvas.width / 2 + board.drainWidth / 2;
    context.fillStyle = 'rgba(2, 6, 23, 0.98)';
    context.beginPath();
    context.moveTo(drainLeft, board.drainTop);
    context.lineTo(drainRight, board.drainTop);
    context.lineTo(drainRight - 18, canvas.height);
    context.lineTo(drainLeft + 18, canvas.height);
    context.closePath();
    context.fill();
    context.strokeStyle = 'rgba(248,113,113,0.8)';
    context.lineWidth = 2;
    context.stroke();

    context.fillStyle = 'rgba(125,211,252,0.7)';
    context.font = '700 12px sans-serif';
    context.fillText('INLANE', 178, 550);
    context.fillText('OUTLANE', 58, 624);
    context.fillStyle = 'rgba(251,191,36,0.7)';
    context.fillText('INLANE', 594, 550);
    context.fillText('OUTLANE', 706, 624);
    context.fillStyle = 'rgba(255,255,255,0.9)';
    context.fillText('DRAIN', canvas.width / 2 - 22, canvas.height - 38);
}

function drawBumper(bumper) {
    context.beginPath();
    context.arc(bumper.x, bumper.y, bumper.radius, 0, Math.PI * 2);
    context.fillStyle = bumper.hue;
    context.shadowColor = bumper.hue;
    context.shadowBlur = 18;
    context.fill();
    context.shadowBlur = 0;
    context.beginPath();
    context.arc(bumper.x, bumper.y, bumper.radius * 0.44, 0, Math.PI * 2);
    context.fillStyle = 'rgba(255,255,255,0.38)';
    context.fill();
}

function drawFlipper(flipper) {
    const tipX = flipper.x + Math.cos(flipper.angle) * flipper.length;
    const tipY = flipper.y + Math.sin(flipper.angle) * flipper.length;
    context.beginPath();
    context.moveTo(flipper.x, flipper.y);
    context.lineTo(tipX, tipY);
    context.lineWidth = 18;
    context.strokeStyle = flipper.side === 'left' ? '#7dd3fc' : '#fbbf24';
    context.lineCap = 'round';
    context.shadowColor = flipper.side === 'left' ? '#7dd3fc' : '#fbbf24';
    context.shadowBlur = 18;
    context.stroke();
    context.shadowBlur = 0;
    context.beginPath();
    context.arc(flipper.x, flipper.y, 9, 0, Math.PI * 2);
    context.fillStyle = '#e2e8f0';
    context.fill();
}

function drawBall() {
    context.beginPath();
    context.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    context.fillStyle = '#f5f3ff';
    context.shadowColor = 'rgba(255,255,255,0.8)';
    context.shadowBlur = 18;
    context.fill();
    context.shadowBlur = 0;
}

function draw() {
    drawBoardBackground();
    bumpers.forEach(drawBumper);
    flippers.forEach(drawFlipper);
    drawBall();
}

let previousTime = performance.now();
function loop(currentTime) {
    const delta = Math.min((currentTime - previousTime) / 1000, 0.02);
    previousTime = currentTime;
    update(delta);
    draw();
    requestAnimationFrame(loop);
}

function startGame() {
    if (state.running) return;
    if (state.lives <= 0) state.lives = 3;
    state.started = true;
    state.running = true;
    startButton.disabled = true;
    setMessage('ボールを返し続けてスコアを稼ごう。');
    updateHud();
}

window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a') triggerFlipper('left', true);
    if (key === 'arrowright' || key === 'd') triggerFlipper('right', true);
    if (key === ' ' && !state.running) {
        event.preventDefault();
        startGame();
    }
});

window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a') triggerFlipper('left', false);
    if (key === 'arrowright' || key === 'd') triggerFlipper('right', false);
});

resetButton.addEventListener('click', resetBoard);
startButton.addEventListener('click', startGame);

document.querySelectorAll('[data-action]').forEach((button) => {
    const side = button.dataset.action;
    const press = () => {
        triggerFlipper(side, true);
        window.setTimeout(() => triggerFlipper(side, false), 120);
    };
    button.addEventListener('pointerdown', press);
    button.addEventListener('touchstart', (event) => {
        event.preventDefault();
        press();
    }, { passive: false });
});

state.best = readBestScore();
resetBoard();
requestAnimationFrame(loop);
