const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const playerScoreEl = document.getElementById('player-score');
const cpuScoreEl = document.getElementById('cpu-score');
const turnLabelEl = document.getElementById('turn-label');
const powerLabelEl = document.getElementById('power-label');
const messageEl = document.getElementById('message');
const resetButton = document.getElementById('reset-button');

const table = { left: 42, right: 918, top: 42, bottom: 518 };
const pockets = [
    { x: table.left, y: table.top },
    { x: canvas.width / 2, y: table.top - 2 },
    { x: table.right, y: table.top },
    { x: table.left, y: table.bottom },
    { x: canvas.width / 2, y: table.bottom + 2 },
    { x: table.right, y: table.bottom },
];
const ballRadius = 15;
const maxPower = 0.95;
const friction = 0.985;
const stopSpeed = 7;
const colors = { blue: '#69b9ff', red: '#ff806f' };

const state = {
    turn: 'player',
    balls: [],
    cue: null,
    aimX: 1,
    aimY: 0,
    power: 0,
    charging: false,
    moving: false,
    shotPocketed: false,
    shotOwnPocketed: false,
    foul: false,
    gameOver: false,
    aiTimer: null,
};

function setMessage(text) {
    messageEl.textContent = text;
}

function createBall(x, y, type, number) {
    return { x, y, vx: 0, vy: 0, type, number, pocketed: false };
}

function setupBalls() {
    state.balls = [];
    state.cue = createBall(235, 280, 'cue', 0);
    const rack = [
        [700, 280, 'red'],
        [727, 263, 'blue'], [727, 297, 'red'],
        [754, 246, 'blue'], [754, 280, 'red'], [754, 314, 'blue'],
        [781, 229, 'red'], [781, 263, 'blue'], [781, 297, 'red'], [781, 331, 'blue'],
    ];
    state.balls = rack.map((ball, index) => createBall(ball[0], ball[1], ball[2], index + 1));
    state.power = 0;
    state.charging = false;
    state.moving = false;
    state.shotPocketed = false;
    state.shotOwnPocketed = false;
    state.foul = false;
    state.gameOver = false;
    if (state.aiTimer) window.clearTimeout(state.aiTimer);
    state.aiTimer = null;
    state.turn = 'player';
    setMessage('手球から見たい方向へポインターを置き、押して溜めて離そう。');
    updateHud();
}

function getScore(type) {
    return state.balls.filter((ball) => ball.type === type && ball.pocketed).length;
}

function updateHud() {
    playerScoreEl.textContent = `${getScore('blue')} / 4`;
    cpuScoreEl.textContent = `${getScore('red')} / 4`;
    turnLabelEl.textContent = state.gameOver ? 'GAME OVER' : state.turn === 'player' ? 'YOUR TURN' : 'CPU TURN';
    powerLabelEl.textContent = `POWER ${Math.round(state.power * 100)}%`;
}

function allStopped() {
    return state.balls.every((ball) => ball.pocketed || Math.hypot(ball.vx, ball.vy) < stopSpeed) && Math.hypot(state.cue.vx, state.cue.vy) < stopSpeed;
}

function getPointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: ((event.clientX - rect.left) / rect.width) * canvas.width,
        y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
}

function updateAim(x, y) {
    const dx = x - state.cue.x;
    const dy = y - state.cue.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    state.aimX = dx / distance;
    state.aimY = dy / distance;
}

function startCharge(event) {
    if (state.turn !== 'player' || state.moving || state.gameOver || state.cue.pocketed) return;
    const pointer = getPointerPosition(event);
    updateAim(pointer.x, pointer.y);
    state.charging = true;
    state.power = 0;
    canvas.setPointerCapture(event.pointerId);
    setMessage('押したままパワーを溜め、狙いを決めたら離そう。');
}

function releaseCharge(event) {
    if (!state.charging) return;
    const pointer = getPointerPosition(event);
    updateAim(pointer.x, pointer.y);
    state.charging = false;
    canvas.releasePointerCapture(event.pointerId);
    shoot(state.power);
}

function shoot(power) {
    if (state.moving || state.gameOver) return;
    const strength = Math.max(0.15, power) * 980;
    state.cue.vx = state.aimX * strength;
    state.cue.vy = state.aimY * strength;
    state.moving = true;
    state.shotPocketed = false;
    state.shotOwnPocketed = false;
    state.foul = false;
    state.power = 0;
    setMessage(state.turn === 'player' ? 'ショット！ 球の動きが止まるまで待とう。' : 'CPUがショットした。');
    updateHud();
}

function nearestBall(type) {
    let result = null;
    let distance = Infinity;
    for (const ball of state.balls) {
        if (ball.type !== type || ball.pocketed) continue;
        const currentDistance = Math.hypot(ball.x - state.cue.x, ball.y - state.cue.y);
        if (currentDistance < distance) {
            distance = currentDistance;
            result = ball;
        }
    }
    return result;
}

function startAiTurn() {
    if (state.turn !== 'cpu' || state.gameOver) return;
    state.aiTimer = window.setTimeout(() => {
        const target = nearestBall('red');
        if (!target) return;
        const angle = Math.atan2(target.y - state.cue.y, target.x - state.cue.x) + (Math.random() - 0.5) * 0.14;
        state.aimX = Math.cos(angle);
        state.aimY = Math.sin(angle);
        shoot(0.48 + Math.random() * 0.26);
        state.aiTimer = null;
    }, 700);
}

function moveBall(ball, deltaTime) {
    if (ball.pocketed) return;
    ball.x += ball.vx * deltaTime;
    ball.y += ball.vy * deltaTime;
    const drag = Math.pow(friction, deltaTime * 60);
    ball.vx *= drag;
    ball.vy *= drag;

    if (ball.x < table.left + ballRadius && Math.abs(ball.y - table.top) > 30 && Math.abs(ball.y - table.bottom) > 30) {
        ball.x = table.left + ballRadius;
        ball.vx = Math.abs(ball.vx) * 0.82;
    }
    if (ball.x > table.right - ballRadius && Math.abs(ball.y - table.top) > 30 && Math.abs(ball.y - table.bottom) > 30) {
        ball.x = table.right - ballRadius;
        ball.vx = -Math.abs(ball.vx) * 0.82;
    }
    if (ball.y < table.top + ballRadius && Math.abs(ball.x - table.left) > 30 && Math.abs(ball.x - table.right) > 30) {
        ball.y = table.top + ballRadius;
        ball.vy = Math.abs(ball.vy) * 0.82;
    }
    if (ball.y > table.bottom - ballRadius && Math.abs(ball.x - table.left) > 30 && Math.abs(ball.x - table.right) > 30) {
        ball.y = table.bottom - ballRadius;
        ball.vy = -Math.abs(ball.vy) * 0.82;
    }
}

function checkPocket(ball) {
    if (ball.pocketed) return;
    for (const pocket of pockets) {
        if (Math.hypot(ball.x - pocket.x, ball.y - pocket.y) < 25) {
            ball.pocketed = true;
            ball.vx = 0;
            ball.vy = 0;
            state.shotPocketed = true;
            if (ball === state.cue) {
                state.foul = true;
            } else if (ball.type === (state.turn === 'player' ? 'blue' : 'red')) {
                state.shotOwnPocketed = true;
            }
            updateHud();
            return;
        }
    }
}

function resolveCollision(first, second) {
    if (first.pocketed || second.pocketed) return;
    const dx = second.x - first.x;
    const dy = second.y - first.y;
    const distance = Math.hypot(dx, dy);
    const minimum = ballRadius * 2;
    if (distance === 0 || distance >= minimum) return;
    const nx = dx / distance;
    const ny = dy / distance;
    const overlap = minimum - distance;
    first.x -= nx * overlap / 2;
    first.y -= ny * overlap / 2;
    second.x += nx * overlap / 2;
    second.y += ny * overlap / 2;
    const relativeVelocity = (second.vx - first.vx) * nx + (second.vy - first.vy) * ny;
    if (relativeVelocity > 0) return;
    const impulse = -relativeVelocity * 0.94;
    first.vx -= impulse * nx;
    first.vy -= impulse * ny;
    second.vx += impulse * nx;
    second.vy += impulse * ny;
}

function finishShot() {
    if (!state.moving || !allStopped()) return;
    state.moving = false;

    if (state.cue.pocketed) {
        state.cue.pocketed = false;
        state.cue.x = 235;
        state.cue.y = 280;
        state.cue.vx = 0;
        state.cue.vy = 0;
        setMessage('ファウル。手球を戻して相手のターン。');
    }

    if (getScore('blue') >= 4 || getScore('red') >= 4) {
        state.gameOver = true;
        const winner = getScore('blue') >= 4 ? 'あなたの勝ち！' : 'CPUの勝ち。';
        setMessage(`${winner} RESETで再戦できます。`);
        updateHud();
        return;
    }

    if (state.shotOwnPocketed && !state.foul) {
        setMessage(state.turn === 'player' ? 'ナイスイン！ 続けて狙おう。' : 'CPUが沈めた。もう一度CPUの番。');
    } else {
        state.turn = state.turn === 'player' ? 'cpu' : 'player';
        setMessage(state.turn === 'player' ? 'あなたの番。角度を変えて狙おう。' : 'CPUの番。');
        startAiTurn();
    }
    updateHud();
}

function update(deltaTime) {
    if (state.charging) {
        state.power = Math.min(maxPower, state.power + deltaTime * 0.62);
        updateHud();
    }
    if (!state.moving) return;

    const movingBalls = [state.cue, ...state.balls];
    movingBalls.forEach((ball) => moveBall(ball, deltaTime));
    movingBalls.forEach(checkPocket);
    for (let index = 0; index < movingBalls.length; index += 1) {
        for (let next = index + 1; next < movingBalls.length; next += 1) {
            resolveCollision(movingBalls[index], movingBalls[next]);
        }
    }
    if (allStopped()) finishShot();
}

function drawTable() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0d3d30';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#12624c';
    ctx.fillRect(table.left, table.top, table.right - table.left, table.bottom - table.top);

    ctx.strokeStyle = 'rgba(195, 244, 207, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, table.top);
    ctx.lineTo(canvas.width / 2, table.bottom);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(300, canvas.height / 2, 66, 0, Math.PI * 2);
    ctx.stroke();

    pockets.forEach((pocket) => {
        ctx.fillStyle = '#09100f';
        ctx.beginPath();
        ctx.arc(pocket.x, pocket.y, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(244, 207, 112, 0.32)';
        ctx.stroke();
    });
}

function drawAim() {
    if (state.turn !== 'player' || state.moving || state.gameOver || state.cue.pocketed) return;
    const length = 170 + state.power * 150;
    ctx.save();
    ctx.strokeStyle = state.charging ? '#f4cf70' : 'rgba(244, 247, 242, 0.7)';
    ctx.lineWidth = state.charging ? 4 : 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(state.cue.x, state.cue.y);
    ctx.lineTo(state.cue.x + state.aimX * length, state.cue.y + state.aimY * length);
    ctx.stroke();
    ctx.restore();
}

function drawBall(ball) {
    if (ball.pocketed) return;
    const gradient = ctx.createRadialGradient(ball.x - 5, ball.y - 6, 2, ball.x, ball.y, ballRadius);
    if (ball.type === 'cue') {
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(1, '#b8c7c4');
    } else {
        gradient.addColorStop(0, ball.type === 'blue' ? '#b7e1ff' : '#ffb0a5');
        gradient.addColorStop(1, colors[ball.type]);
    }
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ballRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.arc(ball.x - 5, ball.y - 6, 3, 0, Math.PI * 2);
    ctx.fill();
    if (ball.type !== 'cue') {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(ball.x + 3, ball.y + 3, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#12201c';
        ctx.font = '700 7px Space Mono';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(ball.number), ball.x + 3, ball.y + 3);
    }
}

function drawPowerMeter() {
    if (state.turn !== 'player' || state.gameOver) return;
    const width = 180;
    const x = canvas.width / 2 - width / 2;
    const y = canvas.height - 25;
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(x, y, width, 8);
    ctx.fillStyle = state.charging ? '#f4cf70' : '#7de2b0';
    ctx.fillRect(x, y, width * state.power, 8);
}

function render() {
    drawTable();
    drawAim();
    state.balls.forEach(drawBall);
    drawBall(state.cue);
    drawPowerMeter();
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
    if (state.turn !== 'player' || state.moving || state.gameOver) return;
    const pointer = getPointerPosition(event);
    updateAim(pointer.x, pointer.y);
});
canvas.addEventListener('pointerdown', startCharge);
canvas.addEventListener('pointerup', releaseCharge);
canvas.addEventListener('pointercancel', () => {
    if (state.charging) {
        state.charging = false;
        state.power = 0;
        updateHud();
    }
});
resetButton.addEventListener('click', setupBalls);

setupBalls();
requestAnimationFrame(gameLoop);
