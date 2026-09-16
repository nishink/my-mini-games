const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const frameLabel = document.getElementById('frame-label');
const rollLabel = document.getElementById('roll-label');
const scoreLabel = document.getElementById('score-label');
const powerLabel = document.getElementById('power-label');
const spinLabel = document.getElementById('spin-label');
const message = document.getElementById('message');
const resetButton = document.getElementById('reset-button');
const spinLeftButton = document.getElementById('spin-left');
const spinRightButton = document.getElementById('spin-right');

const lane = { left: 145, right: 575, top: 48, bottom: 710 };
const state = {
    frame: 1,
    roll: 1,
    score: 0,
    frameScore: 0,
    spin: 0,
    aimX: 360,
    aimY: 250,
    power: 0,
    charging: false,
    rolling: false,
    shotTime: 0,
    ball: null,
    pins: [],
    gameOver: false,
};

function setMessage(text) {
    message.textContent = text;
}

function createPins() {
    const pins = [];
    const rows = [4, 3, 2, 1];
    rows.forEach((count, row) => {
        const y = 132 + row * 34;
        const startX = 360 - ((count - 1) * 18);
        for (let index = 0; index < count; index += 1) {
            pins.push({ x: startX + index * 36, y, vx: 0, vy: 0, knocked: false, fall: 0 });
        }
    });
    return pins;
}

function updateHud() {
    frameLabel.textContent = `${Math.min(state.frame, 5)} / 5`;
    rollLabel.textContent = state.gameOver ? 'DONE' : `${state.roll} / 2`;
    scoreLabel.textContent = String(state.score);
    powerLabel.textContent = `${Math.round(state.power * 100)}%`;
    spinLabel.textContent = state.spin < 0 ? 'LEFT SPIN' : state.spin > 0 ? 'RIGHT SPIN' : 'NO SPIN';
}

function resetBall() {
    state.ball = { x: 360, y: 655, vx: 0, vy: 0, radius: 20 };
    state.power = 0;
    state.charging = false;
    state.rolling = false;
    state.shotTime = 0;
}

function resetGame() {
    state.frame = 1;
    state.roll = 1;
    state.score = 0;
    state.frameScore = 0;
    state.spin = 0;
    state.aimX = 360;
    state.aimY = 250;
    state.pins = createPins();
    state.gameOver = false;
    resetBall();
    updateHud();
    setMessage('レーンを左右に動かして狙い、長押しして投げよう。');
}

function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: ((event.clientX - rect.left) / rect.width) * canvas.width,
        y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
}

function updateAim(x, y) {
    state.aimX = Math.max(lane.left + 24, Math.min(lane.right - 24, x));
    state.aimY = Math.max(170, Math.min(620, y));
}

function startCharge(event) {
    if (state.rolling || state.gameOver) return;
    const point = pointerPosition(event);
    updateAim(point.x, point.y);
    state.charging = true;
    state.power = 0;
    canvas.setPointerCapture(event.pointerId);
    setMessage('押したままパワーを溜め、狙いを決めたら離そう。');
}

function releaseCharge(event) {
    if (!state.charging) return;
    const point = pointerPosition(event);
    updateAim(point.x, point.y);
    state.charging = false;
    canvas.releasePointerCapture(event.pointerId);
    throwBall();
}

function throwBall() {
    const dx = state.aimX - state.ball.x;
    const dy = state.aimY - state.ball.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    const strength = 620 + state.power * 520;
    state.ball.vx = (dx / distance) * strength;
    state.ball.vy = (dy / distance) * strength;
    state.rolling = true;
    state.shotTime = 0;
    state.power = 0;
    setMessage('投球！ スピンでラインを修正しよう。');
    updateHud();
}

function knockedCount() {
    return state.pins.filter((pin) => pin.knocked).length;
}

function moveBall(deltaTime) {
    if (!state.rolling) return;
    const ball = state.ball;
    const speed = Math.hypot(ball.vx, ball.vy);
    const curve = state.spin * 240 * (speed / 1000);
    ball.vx += curve * deltaTime;
    ball.x += ball.vx * deltaTime;
    ball.y += ball.vy * deltaTime;
    ball.vx *= Math.pow(0.996, deltaTime * 60);
    ball.vy *= Math.pow(0.996, deltaTime * 60);
    state.shotTime += deltaTime;

    if (ball.x < lane.left + ball.radius) {
        ball.x = lane.left + ball.radius;
        ball.vx = Math.abs(ball.vx) * 0.72;
    }
    if (ball.x > lane.right - ball.radius) {
        ball.x = lane.right - ball.radius;
        ball.vx = -Math.abs(ball.vx) * 0.72;
    }

    for (const pin of state.pins) {
        if (pin.knocked) continue;
        const dx = pin.x - ball.x;
        const dy = pin.y - ball.y;
        const distance = Math.hypot(dx, dy);
        if (distance < ball.radius + 13) {
            pin.knocked = true;
            pin.fall = 0;
            const normalX = dx / Math.max(1, distance);
            const normalY = dy / Math.max(1, distance);
            pin.vx = normalX * 150 + ball.vx * 0.12;
            pin.vy = normalY * 150 + ball.vy * 0.12;
            ball.vx *= 0.58;
            ball.vy *= 0.58;
        }
    }

    resolvePinCollisions();

    if (ball.y < lane.top - 30 || state.shotTime > 3.2 || speed < 24) finishRoll();
}

function movePins(deltaTime) {
    state.pins.forEach((pin) => {
        if (!pin.knocked) return;
        pin.x += pin.vx * deltaTime;
        pin.y += pin.vy * deltaTime;
        pin.vx *= Math.pow(0.91, deltaTime * 60);
        pin.vy *= Math.pow(0.91, deltaTime * 60);
        pin.fall = Math.min(1, pin.fall + deltaTime * 3.4);
    });
}

function resolvePinCollision(first, second) {
    const dx = second.x - first.x;
    const dy = second.y - first.y;
    const distance = Math.hypot(dx, dy);
    const minimumDistance = 22;
    if (distance === 0 || distance >= minimumDistance) return;

    const normalX = dx / distance;
    const normalY = dy / distance;
    const overlap = minimumDistance - distance;
    first.x -= normalX * overlap / 2;
    first.y -= normalY * overlap / 2;
    second.x += normalX * overlap / 2;
    second.y += normalY * overlap / 2;

    const relativeVelocity = (second.vx - first.vx) * normalX + (second.vy - first.vy) * normalY;
    if (relativeVelocity >= 0) return;

    const impulse = -relativeVelocity * 0.38;
    first.vx -= impulse * normalX;
    first.vy -= impulse * normalY;
    second.vx += impulse * normalX;
    second.vy += impulse * normalY;

    if (Math.abs(relativeVelocity) > 72) {
        if (!first.knocked) {
            first.knocked = true;
            first.fall = Math.max(first.fall, 0.05);
        }
        if (!second.knocked) {
            second.knocked = true;
            second.fall = Math.max(second.fall, 0.05);
        }
    }
}

function resolvePinCollisions() {
    for (let index = 0; index < state.pins.length; index += 1) {
        for (let next = index + 1; next < state.pins.length; next += 1) {
            resolvePinCollision(state.pins[index], state.pins[next]);
        }
    }
}

function finishRoll() {
    if (!state.rolling) return;
    state.rolling = false;
    state.ball.vx = 0;
    state.ball.vy = 0;
    const newPins = knockedCount();
    const gained = newPins;
    state.score += gained;
    const strike = state.roll === 1 && knockedCount() === 10;
    const lastRoll = strike || state.roll === 2;

    if (state.frame === 5 && lastRoll) {
        state.gameOver = true;
        setMessage(`ゲーム終了！ ${state.score}本を倒しました。RESETで再挑戦。`);
        updateHud();
        return;
    }

    if (lastRoll) {
        state.frame += 1;
        state.roll = 1;
        state.frameScore = 0;
        state.pins = createPins();
        setMessage(strike ? 'ストライク！ 次のフレームへ。' : `${gained}本倒した。次のフレームへ。`);
    } else {
        state.roll = 2;
        state.frameScore = newPins;
        state.pins = state.pins.filter((pin) => !pin.knocked);
        setMessage(`${gained}本倒した。残りのピンを狙おう。`);
    }
    resetBall();
    updateHud();
}

function drawLane() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const background = ctx.createLinearGradient(0, 0, 0, canvas.height);
    background.addColorStop(0, '#6b4039');
    background.addColorStop(1, '#bc754e');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#be7954';
    ctx.fillRect(lane.left, lane.top, lane.right - lane.left, lane.bottom - lane.top);
    ctx.fillStyle = 'rgba(255, 231, 191, 0.12)';
    for (let x = lane.left + 30; x < lane.right; x += 42) {
        ctx.fillRect(x, lane.top, 2, lane.bottom - lane.top);
    }
    ctx.fillStyle = '#2a2029';
    ctx.fillRect(lane.left - 25, lane.top, 25, lane.bottom - lane.top);
    ctx.fillRect(lane.right, lane.top, 25, lane.bottom - lane.top);

    ctx.strokeStyle = 'rgba(255, 245, 215, 0.62)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.moveTo(360, lane.top + 10);
    ctx.lineTo(360, lane.bottom - 10);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#f4e3c1';
    ctx.fillRect(lane.left, lane.top + 58, lane.right - lane.left, 4);
    ctx.fillStyle = '#f2c35c';
    for (let index = 0; index < 7; index += 1) {
        ctx.beginPath();
        ctx.arc(lane.left + 42 + index * 58, lane.bottom - 54, 5, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawAim() {
    if (state.rolling || state.gameOver) return;
    ctx.strokeStyle = state.charging ? '#ffd166' : 'rgba(255,255,255,0.8)';
    ctx.lineWidth = state.charging ? 5 : 2;
    ctx.setLineDash([9, 8]);
    ctx.beginPath();
    ctx.moveTo(state.ball.x, state.ball.y);
    ctx.lineTo(state.aimX, state.aimY);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawPins() {
    state.pins.forEach((pin) => {
        if (!pin.knocked) {
            ctx.fillStyle = '#faf9ed';
            ctx.beginPath();
            ctx.ellipse(pin.x, pin.y, 12, 17, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#e45157';
            ctx.fillRect(pin.x - 8, pin.y - 5, 16, 4);
            ctx.fillRect(pin.x - 7, pin.y + 1, 14, 3);
        } else {
            ctx.save();
            ctx.translate(pin.x, pin.y);
            ctx.rotate(pin.fall * 1.4);
            ctx.fillStyle = '#faf9ed';
            ctx.beginPath();
            ctx.ellipse(0, 0, 20, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    });
}

function drawBall() {
    if (!state.ball) return;
    const ball = state.ball;
    const gradient = ctx.createRadialGradient(ball.x - 7, ball.y - 8, 2, ball.x, ball.y, ball.radius);
    gradient.addColorStop(0, '#9ce8ff');
    gradient.addColorStop(1, '#2272c9');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.arc(ball.x - 6, ball.y - 7, 4, 0, Math.PI * 2);
    ctx.fill();
}

function drawPower() {
    const width = 230;
    const x = canvas.width / 2 - width / 2;
    const y = canvas.height - 24;
    ctx.fillStyle = 'rgba(22, 19, 27, 0.65)';
    ctx.fillRect(x, y, width, 8);
    ctx.fillStyle = state.charging ? '#ffd166' : '#73d8ff';
    ctx.fillRect(x, y, width * state.power, 8);
}

function render() {
    drawLane();
    drawAim();
    drawPins();
    drawBall();
    drawPower();
}

function update(deltaTime) {
    if (state.charging) {
        state.power = Math.min(1, state.power + deltaTime * 0.7);
        updateHud();
    }
    moveBall(deltaTime);
    movePins(deltaTime);
}

function gameLoop(timestamp) {
    if (!gameLoop.lastTime) gameLoop.lastTime = timestamp;
    const deltaTime = Math.min(0.033, (timestamp - gameLoop.lastTime) / 1000);
    gameLoop.lastTime = timestamp;
    update(deltaTime);
    render();
    requestAnimationFrame(gameLoop);
}

canvas.addEventListener('pointermove', (event) => {
    if (state.rolling || state.gameOver) return;
    const point = pointerPosition(event);
    updateAim(point.x, point.y);
});
canvas.addEventListener('pointerdown', startCharge);
canvas.addEventListener('pointerup', releaseCharge);
canvas.addEventListener('pointercancel', () => {
    state.charging = false;
    state.power = 0;
    updateHud();
});
spinLeftButton.addEventListener('click', () => {
    state.spin = state.spin === -1 ? 0 : -1;
    updateHud();
});
spinRightButton.addEventListener('click', () => {
    state.spin = state.spin === 1 ? 0 : 1;
    updateHud();
});
resetButton.addEventListener('click', resetGame);

resetGame();
requestAnimationFrame(gameLoop);
