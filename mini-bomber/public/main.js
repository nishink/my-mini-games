/**
 * NEON BOMBER ARENA - mini-bomber (065)
 * Classic Grid-Based Bomb Action Game with Smooth Movement & Synth Audio
 */

// ==========================================
// 1. Audio Synthesizer (Web Audio API)
// ==========================================
class SoundController {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.bgmPlaying = false;
        this.bgmTimer = null;
        this.step = 0;
        this.tempo = 136;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        if (!this.enabled && this.bgmTimer) {
            clearTimeout(this.bgmTimer);
            this.bgmPlaying = false;
        } else if (this.enabled && !this.bgmPlaying) {
            this.startBgm();
        }
        return this.enabled;
    }

    startBgm() {
        if (!this.enabled || this.bgmPlaying) return;
        this.init();
        this.bgmPlaying = true;
        this.step = 0;
        this.playBgmStep();
    }

    stopBgm() {
        this.bgmPlaying = false;
        if (this.bgmTimer) {
            clearTimeout(this.bgmTimer);
            this.bgmTimer = null;
        }
    }

    playBgmStep() {
        if (!this.bgmPlaying || !this.enabled) return;

        const now = this.ctx.currentTime;
        const bassNotes = [130.81, 130.81, 146.83, 164.81, 130.81, 130.81, 110.00, 123.47]; // C3, D3, E3, A2, B2
        const leadNotes = [261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 440.00, 493.88];
        const sixteenth = 60 / (this.tempo * 4);

        // キックドラム (拍頭)
        if (this.step % 4 === 0) {
            const kickOsc = this.ctx.createOscillator();
            const kickGain = this.ctx.createGain();
            kickOsc.frequency.setValueAtTime(130, now);
            kickOsc.frequency.exponentialRampToValueAtTime(32, now + 0.1);
            kickGain.gain.setValueAtTime(0.28, now);
            kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            kickOsc.connect(kickGain);
            kickGain.connect(this.ctx.destination);
            kickOsc.start(now);
            kickOsc.stop(now + 0.12);
        }

        // スネア
        if (this.step % 8 === 4) {
            const bufferSize = this.ctx.sampleRate * 0.07;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.value = 1400;
            const snareGain = this.ctx.createGain();
            snareGain.gain.setValueAtTime(0.18, now);
            snareGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            noise.connect(filter);
            filter.connect(snareGain);
            snareGain.connect(this.ctx.destination);
            noise.start(now);
        }

        // ベース
        if (this.step % 2 === 0) {
            const bIdx = Math.floor((this.step / 4) % bassNotes.length);
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(bassNotes[bIdx], now);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.005, now + sixteenth * 1.8);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + sixteenth * 1.8);
        }

        // リードメロディ
        if (this.step % 4 === 1 || this.step % 4 === 3) {
            const lIdx = (this.step + Math.floor(Math.random() * 2)) % leadNotes.length;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(leadNotes[lIdx], now);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + sixteenth * 1.4);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + sixteenth * 1.4);
        }

        this.step = (this.step + 1) % 32;
        this.bgmTimer = setTimeout(() => this.playBgmStep(), sixteenth * 1000);
    }

    playPlace() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.08);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
    }

    playExplosion() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        // 低周波サイン波
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.35);
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);

        // 爆発ノイズ
        const bufferSize = this.ctx.sampleRate * 0.35;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.linearRampToValueAtTime(100, now + 0.35);
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.35, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.ctx.destination);
        noise.start(now);
    }

    playPowerup() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, idx) => {
            const t = now + idx * 0.05;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.18, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.1);
        });
    }

    playClear() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
            const t = now + idx * 0.08;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.25, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.25);
        });
    }

    playDeath() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.linearRampToValueAtTime(40, now + 0.6);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.7);
    }
}

// ==========================================
// 2. Constants & Entities
// ==========================================
const COLS = 15;
const ROWS = 11;
const TILE_SIZE = 60; // 15*60=900, 11*60=660
const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 660;

// タイル定数
const TILE_EMPTY = 0;
const TILE_HARD = 1;
const TILE_SOFT = 2;

class Player {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = 1 * TILE_SIZE + TILE_SIZE / 2;
        this.y = 1 * TILE_SIZE + TILE_SIZE / 2;
        this.radius = 20;
        this.speed = 3.2;

        this.maxBombs = 1;
        this.firePower = 1;
        this.hasKick = false;
        this.hasShield = false;
        this.invincibleTimer = 0;

        this.animCycle = 0;
        this.facing = 'DOWN'; // 'UP', 'DOWN', 'LEFT', 'RIGHT'
    }

    update(input, grid, bombs) {
        if (this.invincibleTimer > 0) this.invincibleTimer--;

        let dx = 0;
        let dy = 0;

        if (input.up) { dy -= this.speed; this.facing = 'UP'; }
        else if (input.down) { dy += this.speed; this.facing = 'DOWN'; }
        else if (input.left) { dx -= this.speed; this.facing = 'LEFT'; }
        else if (input.right) { dx += this.speed; this.facing = 'RIGHT'; }

        if (dx !== 0 || dy !== 0) {
            this.animCycle++;
            this.moveWithCollision(dx, dy, grid, bombs);
        }
    }

    moveWithCollision(dx, dy, grid, bombs) {
        // 角の回り込み補正（Corner sliding）
        const curGx = Math.floor(this.x / TILE_SIZE);
        const curGy = Math.floor(this.y / TILE_SIZE);
        const centerDistX = (this.x - (curGx * TILE_SIZE + TILE_SIZE / 2));
        const centerDistY = (this.y - (curGy * TILE_SIZE + TILE_SIZE / 2));

        if (dy !== 0 && Math.abs(centerDistX) > 2 && Math.abs(centerDistX) < 16) {
            this.x -= Math.sign(centerDistX) * Math.min(2, Math.abs(centerDistX));
        }
        if (dx !== 0 && Math.abs(centerDistY) > 2 && Math.abs(centerDistY) < 16) {
            this.y -= Math.sign(centerDistY) * Math.min(2, Math.abs(centerDistY));
        }

        // X軸移動
        const nextX = this.x + dx;
        if (!this.checkCollision(nextX, this.y, grid, bombs)) {
            this.x = nextX;
        }

        // Y軸移動
        const nextY = this.y + dy;
        if (!this.checkCollision(this.x, nextY, grid, bombs)) {
            this.y = nextY;
        }
    }

    checkCollision(x, y, grid, bombs) {
        const padding = this.radius - 2;
        const corners = [
            { x: x - padding, y: y - padding },
            { x: x + padding, y: y - padding },
            { x: x - padding, y: y + padding },
            { x: x + padding, y: y + padding }
        ];

        for (const pt of corners) {
            const gx = Math.floor(pt.x / TILE_SIZE);
            const gy = Math.floor(pt.y / TILE_SIZE);

            if (gx < 0 || gx >= COLS || gy < 0 || gy >= ROWS) return true;
            if (grid[gy][gx] === TILE_HARD || grid[gy][gx] === TILE_SOFT) return true;

            // 爆弾との当たり判定（設置直後に自分が乗っている爆弾はすり抜け可能）
            for (const b of bombs) {
                if (b.gx === gx && b.gy === gy) {
                    const distFromCenter = Math.hypot(this.x - (b.gx * TILE_SIZE + TILE_SIZE / 2), this.y - (b.gy * TILE_SIZE + TILE_SIZE / 2));
                    if (distFromCenter > TILE_SIZE * 0.75) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    draw(ctx) {
        ctx.save();
        if (this.invincibleTimer > 0 && Math.floor(this.invincibleTimer / 4) % 2 === 0) {
            ctx.globalAlpha = 0.4;
        }

        // シールドオーラ
        if (this.hasShield) {
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius + 6, 0, Math.PI * 2);
            ctx.stroke();
        }

        // ボマー本体（サイバーボマーヘッド）
        ctx.fillStyle = '#f8fafc';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // ネオンバイザー
        ctx.fillStyle = '#00f0ff';
        let vx = this.x;
        let vy = this.y;
        if (this.facing === 'UP') vy -= 6;
        else if (this.facing === 'DOWN') vy += 4;
        else if (this.facing === 'LEFT') vx -= 6;
        else if (this.facing === 'RIGHT') vx += 6;

        ctx.beginPath();
        ctx.arc(vx, vy, 8, 0, Math.PI * 2);
        ctx.fill();

        // アンテナ / アンテナビーム
        ctx.strokeStyle = '#ff0055';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - this.radius);
        ctx.lineTo(this.x, this.y - this.radius - 8);
        ctx.stroke();

        ctx.fillStyle = '#ff0055';
        ctx.beginPath();
        ctx.arc(this.x, this.y - this.radius - 8, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

class Bomb {
    constructor(gx, gy, power) {
        this.gx = gx;
        this.gy = gy;
        this.power = power;
        this.timer = 144; // 約2.4秒
        this.pulse = 0;
        this.exploded = false;
    }

    update() {
        this.timer--;
        this.pulse += 0.15;
        if (this.timer <= 0) {
            this.exploded = true;
        }
    }

    draw(ctx) {
        const cx = this.gx * TILE_SIZE + TILE_SIZE / 2;
        const cy = this.gy * TILE_SIZE + TILE_SIZE / 2;
        const scale = 1 + Math.sin(this.pulse) * 0.12;

        ctx.save();
        ctx.fillStyle = '#1e1b4b';
        ctx.shadowColor = '#ff0055';
        ctx.shadowBlur = 16;

        ctx.beginPath();
        ctx.arc(cx, cy, 20 * scale, 0, Math.PI * 2);
        ctx.fill();

        // ネオンコア
        ctx.fillStyle = '#ff0055';
        ctx.beginPath();
        ctx.arc(cx, cy, 10 * scale, 0, Math.PI * 2);
        ctx.fill();

        // 信管スパーク
        ctx.fillStyle = '#ffe600';
        ctx.fillRect(cx - 3, cy - 24 * scale, 6, 6);
        ctx.restore();
    }
}

class ExplosionBeam {
    constructor(cells) {
        this.cells = cells; // [{gx, gy}]
        this.timer = 24; // 約0.4秒
    }

    update() {
        this.timer--;
    }

    draw(ctx) {
        const alpha = Math.max(0, this.timer / 24);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ff0055';
        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 20;

        for (const cell of this.cells) {
            ctx.fillRect(cell.gx * TILE_SIZE + 4, cell.gy * TILE_SIZE + 4, TILE_SIZE - 8, TILE_SIZE - 8);
            // コアホワイト
            ctx.fillStyle = '#fff';
            ctx.fillRect(cell.gx * TILE_SIZE + 18, cell.gy * TILE_SIZE + 18, TILE_SIZE - 36, TILE_SIZE - 36);
            ctx.fillStyle = '#ff0055';
        }
        ctx.restore();
    }
}

class Enemy {
    constructor(gx, gy, type = 'PATROL') {
        this.x = gx * TILE_SIZE + TILE_SIZE / 2;
        this.y = gy * TILE_SIZE + TILE_SIZE / 2;
        this.gx = gx;
        this.gy = gy;
        this.type = type; // 'PATROL', 'CHASER'
        this.speed = type === 'CHASER' ? 2.2 : 1.8;
        this.dir = { dx: 1, dy: 0 };
        this.radius = 18;
        this.dead = false;
        this.animCycle = 0;
    }

    update(grid, bombs, player) {
        this.animCycle++;
        const curGx = Math.floor(this.x / TILE_SIZE);
        const curGy = Math.floor(this.y / TILE_SIZE);
        const targetCenterX = curGx * TILE_SIZE + TILE_SIZE / 2;
        const targetCenterY = curGy * TILE_SIZE + TILE_SIZE / 2;

        // グリッド中央付近で方向決定
        if (Math.hypot(this.x - targetCenterX, this.y - targetCenterY) < this.speed) {
            this.x = targetCenterX;
            this.y = targetCenterY;
            this.gx = curGx;
            this.gy = curGy;

            if (this.type === 'CHASER' && Math.random() < 0.6) {
                // プレイヤーの方向へ曲がる
                const pGx = Math.floor(player.x / TILE_SIZE);
                const pGy = Math.floor(player.y / TILE_SIZE);
                const possibleDirs = [];

                if (pGx > this.gx && this.canMove(1, 0, grid, bombs)) possibleDirs.push({ dx: 1, dy: 0 });
                if (pGx < this.gx && this.canMove(-1, 0, grid, bombs)) possibleDirs.push({ dx: -1, dy: 0 });
                if (pGy > this.gy && this.canMove(0, 1, grid, bombs)) possibleDirs.push({ dx: 0, dy: 1 });
                if (pGy < this.gy && this.canMove(0, -1, grid, bombs)) possibleDirs.push({ dx: 0, dy: -1 });

                if (possibleDirs.length > 0) {
                    this.dir = possibleDirs[Math.floor(Math.random() * possibleDirs.length)];
                } else {
                    this.chooseRandomDir(grid, bombs);
                }
            } else {
                if (!this.canMove(this.dir.dx, this.dir.dy, grid, bombs) || Math.random() < 0.35) {
                    this.chooseRandomDir(grid, bombs);
                }
            }
        }

        this.x += this.dir.dx * this.speed;
        this.y += this.dir.dy * this.speed;
    }

    canMove(dx, dy, grid, bombs) {
        const nextGx = this.gx + dx;
        const nextGy = this.gy + dy;
        if (nextGx < 0 || nextGx >= COLS || nextGy < 0 || nextGy >= ROWS) return false;
        if (grid[nextGy][nextGx] !== TILE_EMPTY) return false;
        for (const b of bombs) {
            if (b.gx === nextGx && b.gy === nextGy) return false;
        }
        return true;
    }

    chooseRandomDir(grid, bombs) {
        const dirs = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 }
        ].filter(d => this.canMove(d.dx, d.dy, grid, bombs));

        if (dirs.length > 0) {
            this.dir = dirs[Math.floor(Math.random() * dirs.length)];
        } else {
            this.dir = { dx: 0, dy: 0 };
        }
    }

    draw(ctx) {
        ctx.save();
        const color = this.type === 'CHASER' ? '#ffe600' : '#ef4444';
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // 監視カメラアイ
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(this.x + this.dir.dx * 6, this.y + this.dir.dy * 6, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

class Item {
    constructor(gx, gy, type) {
        this.gx = gx;
        this.gy = gy;
        this.type = type; // 'BOMB_UP', 'FIRE_UP', 'SPEED_UP', 'SHIELD'
        this.collected = false;
        this.cycle = Math.random() * 10;
    }

    update() {
        this.cycle += 0.08;
    }

    draw(ctx) {
        if (this.collected) return;
        const cx = this.gx * TILE_SIZE + TILE_SIZE / 2;
        const cy = this.gy * TILE_SIZE + TILE_SIZE / 2 + Math.sin(this.cycle) * 3;

        ctx.save();
        ctx.font = '26px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        let icon = '💣';
        if (this.type === 'FIRE_UP') icon = '🔥';
        else if (this.type === 'SPEED_UP') icon = '👟';
        else if (this.type === 'SHIELD') icon = '🛡️';

        ctx.fillText(icon, cx, cy);
        ctx.restore();
    }
}

class Particle {
    constructor(x, y, vx, vy, color, size, life) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.size = size;
        this.maxLife = life;
        this.life = life;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
    }

    draw(ctx) {
        const alpha = Math.max(0, this.life / this.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 6;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.restore();
    }
}

// ==========================================
// 3. Main Game Engine
// ==========================================
class BomberGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.sound = new SoundController();
        this.player = new Player();

        this.ui = {
            stage: document.getElementById('stage-label'),
            score: document.getElementById('score-label'),
            time: document.getElementById('time-label'),
            enemies: document.getElementById('enemies-label'),
            power: document.getElementById('power-label'),
            startOverlay: document.getElementById('start-overlay'),
            clearOverlay: document.getElementById('clear-overlay'),
            pauseOverlay: document.getElementById('pause-overlay'),
            gameoverOverlay: document.getElementById('gameover-overlay'),
            startMaxStage: document.getElementById('start-max-stage'),
            startHighScore: document.getElementById('start-high-score'),
            resClearTime: document.getElementById('res-clear-time'),
            resClearScore: document.getElementById('res-clear-score'),
            resStage: document.getElementById('res-stage'),
            resScore: document.getElementById('res-score'),
            gameoverCause: document.getElementById('gameover-cause'),
            newRecordBadge: document.getElementById('new-record-badge'),
            soundBtn: document.getElementById('sound-btn'),
            pauseBtn: document.getElementById('pause-btn')
        };

        this.input = {
            up: false,
            down: false,
            left: false,
            right: false,
            bomb: false
        };

        this.state = 'START';
        this.stage = 1;
        this.score = 0;
        this.timeLeft = 120;
        this.timeCounter = 0;

        this.grid = [];
        this.bombs = [];
        this.explosions = [];
        this.enemies = [];
        this.items = [];
        this.particles = [];
        this.portal = { gx: -1, gy: -1, open: false };

        this.highScore = parseInt(localStorage.getItem('bomber_high_score') || '0', 10);
        this.maxStage = parseInt(localStorage.getItem('bomber_max_stage') || '1', 10);
        this.updateStartScores();

        this.setupEventListeners();
        requestAnimationFrame(this.loop.bind(this));
    }

    updateStartScores() {
        this.ui.startMaxStage.textContent = `STAGE ${this.maxStage}`;
        this.ui.startHighScore.textContent = this.highScore.toLocaleString();
    }

    initStage(stageNum) {
        this.stage = stageNum;
        this.timeLeft = 120;
        this.timeCounter = 0;
        this.bombs = [];
        this.explosions = [];
        this.items = [];
        this.particles = [];
        this.portal = { gx: -1, gy: -1, open: false };

        // グリッド初期化
        this.grid = [];
        for (let r = 0; r < ROWS; r++) {
            this.grid[r] = [];
            for (let c = 0; c < COLS; c++) {
                if (r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1) {
                    this.grid[r][c] = TILE_HARD;
                } else if (r % 2 === 0 && c % 2 === 0) {
                    this.grid[r][c] = TILE_HARD;
                } else {
                    this.grid[r][c] = TILE_EMPTY;
                }
            }
        }

        // プレイヤー初期位置
        this.player.x = 1 * TILE_SIZE + TILE_SIZE / 2;
        this.player.y = 1 * TILE_SIZE + TILE_SIZE / 2;
        this.player.invincibleTimer = 60;

        // ソフトブロックのランダム配置（初期安全地帯は除外）
        const softCandidates = [];
        for (let r = 1; r < ROWS - 1; r++) {
            for (let c = 1; c < COLS - 1; c++) {
                if (this.grid[r][c] === TILE_EMPTY) {
                    // プレイヤー周辺 (1,1), (1,2), (2,1) は除外
                    if ((c <= 2 && r <= 2) || (c >= 12 && r <= 2) || (c >= 12 && r >= 8) || (c <= 2 && r >= 8)) {
                        continue;
                    }
                    if (Math.random() < 0.65) {
                        this.grid[r][c] = TILE_SOFT;
                        softCandidates.push({ gx: c, gy: r });
                    }
                }
            }
        }

        // ポータル位置をソフトブロックのどこかに隠す
        if (softCandidates.length > 0) {
            const pCell = softCandidates[Math.floor(Math.random() * softCandidates.length)];
            this.portal = { gx: pCell.gx, gy: pCell.gy, open: false };
        }

        // 敵の生成
        this.enemies = [];
        const numEnemies = 2 + this.stage;
        const enemySpawns = [
            { gx: 13, gy: 1 },
            { gx: 13, gy: 9 },
            { gx: 1, gy: 9 },
            { gx: 13, gy: 5 },
            { gx: 7, gy: 9 }
        ];

        for (let i = 0; i < numEnemies; i++) {
            const sp = enemySpawns[i % enemySpawns.length];
            const eType = (this.stage >= 2 && i % 2 === 1) ? 'CHASER' : 'PATROL';
            this.enemies.push(new Enemy(sp.gx, sp.gy, eType));
        }

        this.updateHUD();
    }

    startGame() {
        this.state = 'PLAYING';
        this.score = 0;
        this.player.reset();
        this.initStage(1);

        this.ui.startOverlay.classList.remove('active');
        this.ui.clearOverlay.classList.remove('active');
        this.ui.pauseOverlay.classList.remove('active');
        this.ui.gameoverOverlay.classList.remove('active');

        this.sound.startBgm();
    }

    nextStage() {
        this.state = 'PLAYING';
        this.ui.clearOverlay.classList.remove('active');
        this.initStage(this.stage + 1);
        this.sound.startBgm();
    }

    pauseGame() {
        if (this.state === 'PLAYING') {
            this.state = 'PAUSED';
            this.ui.pauseOverlay.classList.add('active');
            this.sound.stopBgm();
        } else if (this.state === 'PAUSED') {
            this.state = 'PLAYING';
            this.ui.pauseOverlay.classList.remove('active');
            this.sound.startBgm();
        }
    }

    stageClear() {
        this.state = 'CLEAR';
        this.sound.stopBgm();
        this.sound.playClear();

        const timeBonus = this.timeLeft * 30;
        this.score += timeBonus;

        if (this.stage > this.maxStage) {
            this.maxStage = this.stage;
            localStorage.setItem('bomber_max_stage', this.maxStage);
        }
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('bomber_high_score', this.highScore);
        }

        this.ui.resClearTime.textContent = `+${timeBonus} (${this.timeLeft}s)`;
        this.ui.resClearScore.textContent = this.score.toLocaleString();
        this.ui.clearOverlay.classList.add('active');
    }

    gameOver(cause) {
        this.state = 'GAMEOVER';
        this.sound.stopBgm();
        this.sound.playDeath();

        let isNewRecord = false;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('bomber_high_score', this.highScore);
            isNewRecord = true;
        }

        this.ui.resStage.textContent = `STAGE ${this.stage}`;
        this.ui.resScore.textContent = this.score.toLocaleString();
        this.ui.gameoverCause.textContent = cause;
        this.ui.newRecordBadge.style.display = isNewRecord ? 'block' : 'none';

        this.ui.gameoverOverlay.classList.add('active');
    }

    placeBomb() {
        if (this.bombs.length >= this.player.maxBombs) return;

        const gx = Math.floor(this.player.x / TILE_SIZE);
        const gy = Math.floor(this.player.y / TILE_SIZE);

        for (const b of this.bombs) {
            if (b.gx === gx && b.gy === gy) return;
        }

        this.bombs.push(new Bomb(gx, gy, this.player.firePower));
        this.sound.playPlace();
    }

    explodeBomb(bomb) {
        this.sound.playExplosion();
        const cells = [{ gx: bomb.gx, gy: bomb.gy }];
        const dirs = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 }
        ];

        for (const d of dirs) {
            for (let r = 1; r <= bomb.power; r++) {
                const targetGx = bomb.gx + d.dx * r;
                const targetGy = bomb.gy + d.dy * r;

                if (targetGx < 0 || targetGx >= COLS || targetGy < 0 || targetGy >= ROWS) break;

                const tile = this.grid[targetGy][targetGx];
                if (tile === TILE_HARD) break;

                cells.push({ gx: targetGx, gy: targetGy });

                if (tile === TILE_SOFT) {
                    this.grid[targetGy][targetGx] = TILE_EMPTY;
                    this.score += 50;

                    // アイテムドロップ判定
                    if (Math.random() < 0.35) {
                        const roll = Math.random();
                        let iType = 'BOMB_UP';
                        if (roll < 0.35) iType = 'FIRE_UP';
                        else if (roll < 0.65) iType = 'SPEED_UP';
                        else if (roll < 0.8) iType = 'SHIELD';
                        this.items.push(new Item(targetGx, targetGy, iType));
                    }

                    // パーティクル
                    for (let p = 0; p < 12; p++) {
                        this.particles.push(new Particle(
                            targetGx * TILE_SIZE + TILE_SIZE / 2,
                            targetGy * TILE_SIZE + TILE_SIZE / 2,
                            (Math.random() - 0.5) * 8,
                            (Math.random() - 0.5) * 8,
                            '#00f0ff',
                            4,
                            25
                        ));
                    }
                    break;
                }

                // 途中の他の爆弾を即誘爆
                for (const otherB of this.bombs) {
                    if (otherB !== bomb && otherB.gx === targetGx && otherB.gy === targetGy) {
                        otherB.timer = 0;
                    }
                }
            }
        }

        this.explosions.push(new ExplosionBeam(cells));
    }

    update() {
        if (this.state !== 'PLAYING') return;

        // タイマー更新
        this.timeCounter++;
        if (this.timeCounter >= 60) {
            this.timeCounter = 0;
            this.timeLeft--;
            if (this.timeLeft <= 0) {
                this.gameOver('タイムアップ！エネルギーが枯渇しました。');
                return;
            }
        }

        // プレイヤー更新
        this.player.update(this.input, this.grid, this.bombs);

        // 爆弾更新
        for (let i = this.bombs.length - 1; i >= 0; i--) {
            const b = this.bombs[i];
            b.update();
            if (b.exploded) {
                this.explodeBomb(b);
                this.bombs.splice(i, 1);
            }
        }

        // 爆風更新と当たり判定
        for (let i = this.explosions.length - 1; i >= 0; i--) {
            const exp = this.explosions[i];
            exp.update();

            for (const cell of exp.cells) {
                // プレイヤーの被爆判定
                const pGx = Math.floor(this.player.x / TILE_SIZE);
                const pGy = Math.floor(this.player.y / TILE_SIZE);
                if (pGx === cell.gx && pGy === cell.gy) {
                    if (this.player.hasShield) {
                        this.player.hasShield = false;
                        this.player.invincibleTimer = 60;
                        this.sound.playPowerup();
                    } else if (this.player.invincibleTimer <= 0) {
                        this.gameOver('自爆または爆風に巻き込まれました！');
                        return;
                    }
                }

                // 敵の被爆判定
                for (let eIdx = this.enemies.length - 1; eIdx >= 0; eIdx--) {
                    const enemy = this.enemies[eIdx];
                    const eGx = Math.floor(enemy.x / TILE_SIZE);
                    const eGy = Math.floor(enemy.y / TILE_SIZE);
                    if (eGx === cell.gx && eGy === cell.gy) {
                        this.score += 500;
                        for (let p = 0; p < 15; p++) {
                            this.particles.push(new Particle(enemy.x, enemy.y, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, '#ef4444', 4, 25));
                        }
                        this.enemies.splice(eIdx, 1);
                    }
                }
            }

            if (exp.timer <= 0) {
                this.explosions.splice(i, 1);
            }
        }

        // 敵の全滅確認＆ポータル開放
        if (this.enemies.length === 0) {
            this.portal.open = true;
        }

        // 敵の更新とプレイヤーとの接触判定
        for (const enemy of this.enemies) {
            enemy.update(this.grid, this.bombs, this.player);

            const dist = Math.hypot(this.player.x - enemy.x, this.player.y - enemy.y);
            if (dist < this.player.radius + enemy.radius) {
                if (this.player.hasShield) {
                    this.player.hasShield = false;
                    this.player.invincibleTimer = 60;
                    this.sound.playPowerup();
                } else if (this.player.invincibleTimer <= 0) {
                    this.gameOver('敵ドローンに接触してショートしました！');
                    return;
                }
            }
        }

        // アイテム取得判定
        for (let i = this.items.length - 1; i >= 0; i--) {
            const item = this.items[i];
            item.update();

            const pGx = Math.floor(this.player.x / TILE_SIZE);
            const pGy = Math.floor(this.player.y / TILE_SIZE);

            if (item.gx === pGx && item.gy === pGy) {
                item.collected = true;
                this.sound.playPowerup();
                this.score += 200;

                if (item.type === 'BOMB_UP') this.player.maxBombs = Math.min(5, this.player.maxBombs + 1);
                else if (item.type === 'FIRE_UP') this.player.firePower = Math.min(5, this.player.firePower + 1);
                else if (item.type === 'SPEED_UP') this.player.speed = Math.min(5.2, this.player.speed + 0.4);
                else if (item.type === 'SHIELD') this.player.hasShield = true;

                this.items.splice(i, 1);
            }
        }

        // ポータル進入判定（ステージクリア）
        if (this.portal.open) {
            const pGx = Math.floor(this.player.x / TILE_SIZE);
            const pGy = Math.floor(this.player.y / TILE_SIZE);
            if (pGx === this.portal.gx && pGy === this.portal.gy) {
                this.stageClear();
                return;
            }
        }

        // パーティクル更新
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (this.particles[i].life <= 0) {
                this.particles.splice(i, 1);
            }
        }

        this.updateHUD();
    }

    updateHUD() {
        this.ui.stage.textContent = this.stage;
        this.ui.score.textContent = this.score.toLocaleString();
        this.ui.time.textContent = this.timeLeft;
        this.ui.enemies.textContent = this.enemies.length;
        this.ui.power.textContent = `💣${this.player.maxBombs} 🔥${this.player.firePower}`;
    }

    draw() {
        this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // 1. グリッドマップの描画
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const x = c * TILE_SIZE;
                const y = r * TILE_SIZE;
                const tile = this.grid[r][c];

                // 床タイル
                this.ctx.fillStyle = (r + c) % 2 === 0 ? '#0a0e1c' : '#070a14';
                this.ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

                // 脱出ポータル
                if (this.portal.gx === c && this.portal.gy === r && tile === TILE_EMPTY) {
                    this.ctx.save();
                    this.ctx.fillStyle = this.portal.open ? 'rgba(16, 185, 129, 0.4)' : 'rgba(255, 255, 255, 0.1)';
                    this.ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
                    this.ctx.font = '28px sans-serif';
                    this.ctx.textAlign = 'center';
                    this.ctx.textBaseline = 'middle';
                    this.ctx.fillText(this.portal.open ? '🌀' : '🔒', x + TILE_SIZE / 2, y + TILE_SIZE / 2);
                    this.ctx.restore();
                }

                if (tile === TILE_HARD) {
                    // 破壊不能ブロック（サイバーピラー）
                    this.ctx.save();
                    this.ctx.fillStyle = '#1e293b';
                    this.ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
                    this.ctx.strokeStyle = '#38bdf8';
                    this.ctx.lineWidth = 2;
                    this.ctx.strokeRect(x + 6, y + 6, TILE_SIZE - 12, TILE_SIZE - 12);
                    this.ctx.restore();
                } else if (tile === TILE_SOFT) {
                    // 破壊可能ブロック（コンテナ）
                    this.ctx.save();
                    this.ctx.fillStyle = '#312e81';
                    this.ctx.fillRect(x + 3, y + 3, TILE_SIZE - 6, TILE_SIZE - 6);
                    this.ctx.strokeStyle = '#818cf8';
                    this.ctx.lineWidth = 1.5;
                    this.ctx.strokeRect(x + 8, y + 8, TILE_SIZE - 16, TILE_SIZE - 16);
                    this.ctx.restore();
                }
            }
        }

        // 2. アイテム描画
        this.items.forEach(i => i.draw(this.ctx));

        // 3. 爆弾描画
        this.bombs.forEach(b => b.draw(this.ctx));

        // 4. 爆風描画
        this.explosions.forEach(exp => exp.draw(this.ctx));

        // 5. 敵描画
        this.enemies.forEach(e => e.draw(this.ctx));

        // 6. プレイヤー描画
        this.player.draw(this.ctx);

        // 7. パーティクル描画
        this.particles.forEach(p => p.draw(this.ctx));
    }

    loop() {
        requestAnimationFrame(this.loop.bind(this));
        this.update();
        this.draw();
    }

    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            if (this.state === 'START' || this.state === 'GAMEOVER') {
                if (e.code === 'Space' || e.code === 'Enter') {
                    this.startGame();
                    return;
                }
            } else if (this.state === 'CLEAR') {
                if (e.code === 'Space' || e.code === 'Enter') {
                    this.nextStage();
                    return;
                }
            }

            if (e.code === 'KeyP' || e.code === 'Escape') {
                this.pauseGame();
                return;
            }

            if (this.state !== 'PLAYING') return;

            if (e.code === 'KeyW' || e.code === 'ArrowUp') { this.input.up = true; e.preventDefault(); }
            else if (e.code === 'KeyS' || e.code === 'ArrowDown') { this.input.down = true; e.preventDefault(); }
            else if (e.code === 'KeyA' || e.code === 'ArrowLeft') { this.input.left = true; e.preventDefault(); }
            else if (e.code === 'KeyD' || e.code === 'ArrowRight') { this.input.right = true; e.preventDefault(); }
            else if (e.code === 'Space' || e.code === 'Enter') {
                this.placeBomb();
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'KeyW' || e.code === 'ArrowUp') this.input.up = false;
            else if (e.code === 'KeyS' || e.code === 'ArrowDown') this.input.down = false;
            else if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.input.left = false;
            else if (e.code === 'KeyD' || e.code === 'ArrowRight') this.input.right = false;
        });

        // モバイル・タッチボタン操作
        const btnUp = document.getElementById('btn-up');
        const btnDown = document.getElementById('btn-down');
        const btnLeft = document.getElementById('btn-left');
        const btnRight = document.getElementById('btn-right');
        const btnBomb = document.getElementById('btn-bomb');

        const bindTouch = (el, onStart, onEnd) => {
            if (!el) return;
            el.addEventListener('touchstart', (e) => { e.preventDefault(); onStart(); });
            el.addEventListener('touchend', (e) => { e.preventDefault(); onEnd(); });
            el.addEventListener('mousedown', () => onStart());
            el.addEventListener('mouseup', () => onEnd());
            el.addEventListener('mouseleave', () => onEnd());
        };

        bindTouch(btnUp, () => { this.input.up = true; }, () => { this.input.up = false; });
        bindTouch(btnDown, () => { this.input.down = true; }, () => { this.input.down = false; });
        bindTouch(btnLeft, () => { this.input.left = true; }, () => { this.input.left = false; });
        bindTouch(btnRight, () => { this.input.right = true; }, () => { this.input.right = false; });

        if (btnBomb) {
            btnBomb.addEventListener('touchstart', (e) => {
                e.preventDefault();
                if (this.state === 'PLAYING') this.placeBomb();
            });
            btnBomb.addEventListener('mousedown', () => {
                if (this.state === 'PLAYING') this.placeBomb();
            });
        }

        // UIボタン
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('next-stage-btn').addEventListener('click', () => this.nextStage());
        document.getElementById('retry-btn').addEventListener('click', () => this.startGame());
        document.getElementById('resume-btn').addEventListener('click', () => this.pauseGame());
        document.getElementById('restart-from-pause-btn').addEventListener('click', () => this.startGame());

        this.ui.soundBtn.addEventListener('click', () => {
            const enabled = this.sound.toggle();
            this.ui.soundBtn.textContent = enabled ? '🔊' : '🔇';
        });

        this.ui.pauseBtn.addEventListener('click', () => this.pauseGame());
    }
}

// 起動
window.addEventListener('DOMContentLoaded', () => {
    new BomberGame();
});
