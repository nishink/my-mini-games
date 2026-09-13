const canvas = document.getElementById('game-canvas');
const context = canvas.getContext('2d');
const stageElement = document.getElementById('stage');
const restartsElement = document.getElementById('restarts');
const messageElement = document.getElementById('message');
const resetButton = document.getElementById('reset-button');
const nextButton = document.getElementById('next-button');

const stages = [
    {
        start: [100, 500], goal: [875, 95],
        blocks: [[0, 0, 1000, 24], [0, 576, 1000, 24], [0, 0, 24, 600], [976, 0, 24, 600], [180, 100, 24, 350], [180, 426, 250, 24], [430, 174, 24, 276], [430, 174, 270, 24], [700, 174, 24, 250], [700, 400, 180, 24]],
        enemies: []
    },
    {
        start: [110, 105], goal: [875, 500],
        blocks: [[0, 0, 1000, 24], [0, 576, 1000, 24], [0, 0, 24, 600], [976, 0, 24, 600], [150, 100, 24, 270], [150, 346, 230, 24], [380, 100, 24, 270], [380, 100, 270, 24], [650, 270, 24, 306], [650, 270, 210, 24]],
        enemies: [{ x: 270, y: 240, width: 28, height: 28, vx: 0, vy: 0, speed: 118, steering: 260 }]
    },
    {
        start: [100, 500], goal: [875, 100],
        blocks: [[0, 0, 1000, 24], [0, 576, 1000, 24], [0, 0, 24, 600], [976, 0, 24, 600], [130, 110, 24, 380], [130, 110, 270, 24], [400, 110, 24, 280], [400, 366, 240, 24], [640, 110, 24, 280], [640, 110, 240, 24], [880, 110, 24, 270]],
        enemies: [{ x: 250, y: 270, width: 28, height: 28, vx: 0, vy: 0, speed: 145, steering: 310 }, { x: 700, y: 440, width: 28, height: 28, vx: 0, vy: 0, speed: 128, steering: 280 }]
    }
];

const directions = {
    up: [0, -1],
    right: [1, 0],
    down: [0, 1],
    left: [-1, 0]
};
let stageIndex = 0;
let restarts = 0;
let gravity = directions.down;
let player;
let goal;
let blocks;
let enemies;
let particles;
let completed = false;
let gameOver = false;
let lastTime = performance.now();

function resetStage() {
    const stage = stages[stageIndex];
    player = { x: stage.start[0], y: stage.start[1], width: 28, height: 28, vx: 0, vy: 0 };
    goal = { x: stage.goal[0], y: stage.goal[1], radius: 23 };
    blocks = stage.blocks.map(([x, y, width, height]) => ({ x, y, width, height }));
    enemies = stage.enemies.map((enemy) => ({ ...enemy }));
    particles = Array.from({ length: 26 }, () => ({ x: Math.random() * 960 + 20, y: Math.random() * 540 + 30, vx: 0, vy: 0, size: 1 + Math.random() * 3 }));
    gravity = directions.down;
    completed = false;
    gameOver = false;
    nextButton.hidden = true;
    messageElement.textContent = '矢印キーで重力の向きを変えてください。';
    renderStats();
}

function renderStats() {
    stageElement.textContent = `${stageIndex + 1} / ${stages.length}`;
    restartsElement.textContent = restarts;
}

function setGravity(name) {
    if (completed || gameOver) return;
    gravity = directions[name];
    messageElement.textContent = `重力: ${name === 'up' ? '上' : name === 'down' ? '下' : name === 'left' ? '左' : '右'}`;
}

function intersects(first, second) {
    return first.x < second.x + second.width && first.x + first.width > second.x && first.y < second.y + second.height && first.y + first.height > second.y;
}

function triggerGameOver() {
    gameOver = true;
    player.vx = 0;
    player.vy = 0;
    messageElement.textContent = 'GAME OVER: 敵に触れました。リセットして再挑戦。';
}

function keepPlayerInBounds() {
    const minX = 24;
    const minY = 24;
    const maxX = canvas.width - 24 - player.width;
    const maxY = canvas.height - 24 - player.height;
    if (player.x < minX) {
        player.x = minX;
        if (player.vx < 0) player.vx = 0;
    }
    if (player.x > maxX) {
        player.x = maxX;
        if (player.vx > 0) player.vx = 0;
    }
    if (player.y < minY) {
        player.y = minY;
        if (player.vy < 0) player.vy = 0;
    }
    if (player.y > maxY) {
        player.y = maxY;
        if (player.vy > 0) player.vy = 0;
    }
}

function update(delta) {
    if (completed || gameOver) return;
    const acceleration = 1100;
    const maxPlayerSpeed = 540;
    const damping = Math.pow(0.0008, delta);
    player.vx += gravity[0] * acceleration * delta;
    player.vy += gravity[1] * acceleration * delta;
    player.vx *= damping;
    player.vy *= damping;
    const playerSpeed = Math.hypot(player.vx, player.vy);
    if (playerSpeed > maxPlayerSpeed) {
        player.vx = (player.vx / playerSpeed) * maxPlayerSpeed;
        player.vy = (player.vy / playerSpeed) * maxPlayerSpeed;
    }
    const previousPosition = { x: player.x, y: player.y };
    player.x += player.vx * delta;
    player.y += player.vy * delta;
    keepPlayerInBounds();

    particles.forEach((particle) => {
        particle.vx += gravity[0] * 35 * delta;
        particle.vy += gravity[1] * 35 * delta;
        particle.vx *= 0.99;
        particle.vy *= 0.99;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        if (particle.x < 28) particle.x = 972;
        if (particle.x > 972) particle.x = 28;
        if (particle.y < 28) particle.y = 572;
        if (particle.y > 572) particle.y = 28;
    });

    enemies.forEach((enemy) => {
        const enemyCenterX = enemy.x + enemy.width / 2;
        const enemyCenterY = enemy.y + enemy.height / 2;
        const targetX = player.x + player.width / 2 - enemyCenterX;
        const targetY = player.y + player.height / 2 - enemyCenterY;
        const distance = Math.hypot(targetX, targetY) || 1;
        enemy.vx += (targetX / distance) * enemy.steering * delta;
        enemy.vy += (targetY / distance) * enemy.steering * delta;
        const enemySpeed = Math.hypot(enemy.vx, enemy.vy);
        if (enemySpeed > enemy.speed) {
            enemy.vx = (enemy.vx / enemySpeed) * enemy.speed;
            enemy.vy = (enemy.vy / enemySpeed) * enemy.speed;
        }
        enemy.x += enemy.vx * delta;
        enemy.y += enemy.vy * delta;
        enemy.x = Math.max(28, Math.min(canvas.width - enemy.width - 28, enemy.x));
        enemy.y = Math.max(28, Math.min(canvas.height - enemy.height - 28, enemy.y));
        if (intersects(player, enemy)) triggerGameOver();
    });

    for (const block of blocks) {
        if (!intersects(player, block)) continue;
        const wasAbove = previousPosition.y + player.height <= block.y;
        const wasBelow = previousPosition.y >= block.y + block.height;
        const wasLeft = previousPosition.x + player.width <= block.x;
        const wasRight = previousPosition.x >= block.x + block.width;
        if ((wasAbove || wasBelow) && !(wasLeft || wasRight)) {
            if (wasAbove) {
                player.y = block.y - player.height;
            } else {
                player.y = block.y + block.height;
            }
            player.vy = 0;
            player.vx *= 0.85;
        } else if (wasLeft || wasRight) {
            if (wasLeft) {
                player.x = block.x - player.width;
            } else {
                player.x = block.x + block.width;
            }
            player.vx = 0;
            player.vy *= 0.85;
        } else {
            const overlaps = {
                left: player.x + player.width - block.x,
                right: block.x + block.width - player.x,
                top: player.y + player.height - block.y,
                bottom: block.y + block.height - player.y
            };
            const smallestOverlap = Math.min(overlaps.left, overlaps.right, overlaps.top, overlaps.bottom);
            if (smallestOverlap === overlaps.left) {
                player.x = block.x - player.width;
                player.vx = 0;
            } else if (smallestOverlap === overlaps.right) {
                player.x = block.x + block.width;
                player.vx = 0;
            } else if (smallestOverlap === overlaps.top) {
                player.y = block.y - player.height;
                player.vy = 0;
            } else {
                player.y = block.y + block.height;
                player.vy = 0;
            }
        }
    }

    const playerCenter = { x: player.x + player.width / 2, y: player.y + player.height / 2 };
    if (Math.hypot(playerCenter.x - goal.x, playerCenter.y - goal.y) < goal.radius + player.width / 2) {
        completed = true;
        messageElement.textContent = stageIndex === stages.length - 1 ? '全ステージクリア！重力を制しました。' : 'ゴール！次のステージへ進めます。';
        nextButton.hidden = stageIndex === stages.length - 1;
    }
}

function drawGrid() {
    context.strokeStyle = 'rgba(255,255,255,0.035)';
    context.lineWidth = 1;
    for (let x = 40; x < canvas.width; x += 40) {
        context.beginPath(); context.moveTo(x, 0); context.lineTo(x, canvas.height); context.stroke();
    }
    for (let y = 40; y < canvas.height; y += 40) {
        context.beginPath(); context.moveTo(0, y); context.lineTo(canvas.width, y); context.stroke();
    }
}

function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    particles.forEach((particle) => {
        context.fillStyle = 'rgba(125,211,252,0.5)';
        context.fillRect(particle.x, particle.y, particle.size, particle.size);
    });
    blocks.forEach((block) => {
        context.fillStyle = '#172b45';
        context.fillRect(block.x, block.y, block.width, block.height);
        context.strokeStyle = 'rgba(56,189,248,0.4)';
        context.strokeRect(block.x, block.y, block.width, block.height);
    });
    enemies.forEach((enemy) => {
        context.fillStyle = '#ef476f';
        context.shadowColor = 'rgba(239,71,111,0.65)';
        context.shadowBlur = 14;
        context.beginPath();
        context.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2, 0, Math.PI * 2);
        context.fill();
        context.shadowBlur = 0;
        context.fillStyle = '#260d25';
        context.fillRect(enemy.x + 7, enemy.y + 8, 4, 4);
        context.fillRect(enemy.x + 17, enemy.y + 8, 4, 4);
    });
    context.beginPath();
    context.arc(goal.x, goal.y, goal.radius, 0, Math.PI * 2);
    context.fillStyle = 'rgba(245,158,11,0.22)';
    context.fill();
    context.strokeStyle = '#fbbf24';
    context.lineWidth = 3;
    context.stroke();
    context.beginPath();
    context.arc(goal.x, goal.y, 8, 0, Math.PI * 2);
    context.fillStyle = '#fef3c7';
    context.fill();
    context.fillStyle = '#a78bfa';
    context.shadowColor = 'rgba(167,139,250,0.7)';
    context.shadowBlur = 14;
    context.beginPath();
    context.arc(player.x + player.width / 2, player.y + player.height / 2, player.width / 2, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    const arrowX = 500 + gravity[0] * 24;
    const arrowY = 48 + gravity[1] * 24;
    context.strokeStyle = 'rgba(232,240,255,0.7)';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(500, 48);
    context.lineTo(arrowX, arrowY);
    context.stroke();
    context.fillStyle = 'rgba(232,240,255,0.8)';
    context.beginPath();
    context.arc(arrowX, arrowY, 5, 0, Math.PI * 2);
    context.fill();
}

function loop(time) {
    const delta = Math.min((time - lastTime) / 1000, 0.03);
    lastTime = time;
    update(delta);
    draw();
    requestAnimationFrame(loop);
}

document.querySelectorAll('[data-direction]').forEach((button) => button.addEventListener('click', () => setGravity(button.dataset.direction)));
document.addEventListener('keydown', (event) => {
    const keyMap = { ArrowUp: 'up', w: 'up', ArrowRight: 'right', d: 'right', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left' };
    const direction = keyMap[event.key];
    if (direction) { event.preventDefault(); setGravity(direction); }
});
resetButton.addEventListener('click', resetStage);
nextButton.addEventListener('click', () => { stageIndex += 1; resetStage(); });
resetStage();
requestAnimationFrame(loop);
