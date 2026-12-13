/**
 * NEON WIRE SWINGER - mini-grappling (064)
 * High-Speed Physics-Based Grappling & Swing Platformer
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
        this.tempo = 140;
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
        const bassNotes = [110, 110, 130.81, 146.83, 110, 110, 98, 123.47]; // A2, C3, D3, G2, B2
        const arpNotes = [440, 523.25, 659.25, 783.99, 659.25, 523.25, 587.33, 659.25];
        const sixteenth = 60 / (this.tempo * 4);

        // キックドラム (拍頭)
        if (this.step % 4 === 0) {
            const kickOsc = this.ctx.createOscillator();
            const kickGain = this.ctx.createGain();
            kickOsc.frequency.setValueAtTime(140, now);
            kickOsc.frequency.exponentialRampToValueAtTime(32, now + 0.1);
            kickGain.gain.setValueAtTime(0.3, now);
            kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            kickOsc.connect(kickGain);
            kickGain.connect(this.ctx.destination);
            kickOsc.start(now);
            kickOsc.stop(now + 0.12);
        }

        // スネア (2拍目・4拍目)
        if (this.step % 8 === 4) {
            const bufferSize = this.ctx.sampleRate * 0.08;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.value = 1200;
            const snareGain = this.ctx.createGain();
            snareGain.gain.setValueAtTime(0.16, now);
            snareGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            noise.connect(filter);
            filter.connect(snareGain);
            snareGain.connect(this.ctx.destination);
            noise.start(now);
        }

        // シンセベース
        if (this.step % 2 === 0) {
            const bIdx = Math.floor((this.step / 4) % bassNotes.length);
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(bassNotes[bIdx], now);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.005, now + sixteenth * 1.8);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + sixteenth * 1.8);
        }

        // アルペジオ
        if (this.step % 2 === 1) {
            const aIdx = (this.step + Math.floor(Math.random() * 2)) % arpNotes.length;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(arpNotes[aIdx], now);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + sixteenth * 1.5);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + sixteenth * 1.5);
        }

        this.step = (this.step + 1) % 32;
        this.bgmTimer = setTimeout(() => this.playBgmStep(), sixteenth * 1000);
    }

    playShoot() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.12);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.14);
    }

    playLatch() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.1);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
    }

    playRelease() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.15);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
    }

    playBoost() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(1100, now + 0.28);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
    }

    playGem(pitchMultiplier = 1) {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        const baseFreq = 587.33 * Math.min(pitchMultiplier, 2.4);
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.12);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.14);
    }

    playCrash() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(30, now + 0.5);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.6);
    }
}

// ==========================================
// 2. Constants & Entities
// ==========================================
const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 540;
const GRAVITY = 0.42;
const AIR_RESISTANCE = 0.994;
const MAX_HOOK_DISTANCE = 340;
const FLOOR_LASER_Y = 500;

class Player {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = 120;
        this.y = 260;
        this.vx = 8;
        this.vy = -2;
        this.radius = 16;

        this.hooked = false;
        this.hookAnchor = null;
        this.ropeLength = 0;
        this.minRopeLength = 50;
        this.maxRopeLength = 340;
        this.swingTime = 0;

        this.afterimages = [];
        this.animCycle = 0;
    }

    attach(anchor, sound) {
        this.hooked = true;
        this.hookAnchor = anchor;
        const dx = this.x - anchor.x;
        const dy = this.y - anchor.y;
        this.ropeLength = Math.max(this.minRopeLength, Math.hypot(dx, dy));
        this.swingTime = 0;
        sound.playLatch();
    }

    detach(sound) {
        if (this.hooked) {
            this.hooked = false;
            this.hookAnchor = null;
            sound.playRelease();
            return true;
        }
        return false;
    }

    update(input, sound) {
        this.animCycle++;

        if (this.hooked && this.hookAnchor) {
            this.swingTime++;

            // ブーストアンカーの加速
            if (this.hookAnchor.type === 'BOOST') {
                this.vx *= 1.025;
                this.vy *= 1.025;
            }

            // 時限アンカー（崩落）
            if (this.hookAnchor.type === 'CRUMBLE') {
                this.hookAnchor.crumbleTimer--;
                if (this.hookAnchor.crumbleTimer <= 0) {
                    this.detach(sound);
                }
            }

            // ロープ巻き取り / 伸ばし
            if (input.pull) {
                this.ropeLength = Math.max(this.minRopeLength, this.ropeLength - 4.5);
                // 巻き取りによる加速（求心加速度）
                this.vx *= 1.015;
                this.vy *= 1.015;
            } else if (input.extend) {
                this.ropeLength = Math.min(this.maxRopeLength, this.ropeLength + 4.5);
            }

            // 姿勢制御（接線方向への加速入力）
            if (input.left) this.vx -= 0.35;
            if (input.right) this.vx += 0.35;

            // 重力
            this.vy += GRAVITY;

            // 振り子物理拘束
            const anchor = this.hookAnchor;
            const dx = this.x + this.vx - anchor.x;
            const dy = this.y + this.vy - anchor.y;
            const dist = Math.hypot(dx, dy);

            if (dist > this.ropeLength) {
                // ロープが張っている状態
                const nx = dx / dist; // 法線（アンカーから外向き）
                const ny = dy / dist;

                // 速度の法線成分（ロープ方向の外向き速度）
                const vDotN = this.vx * nx + this.vy * ny;
                if (vDotN > 0) {
                    // 法線方向速度を打ち消して円周運動に拘束
                    this.vx -= vDotN * nx;
                    this.vy -= vDotN * ny;
                }

                // 位置を円周上に補正
                this.x = anchor.x + nx * this.ropeLength;
                this.y = anchor.y + ny * this.ropeLength;
            } else {
                this.x += this.vx;
                this.y += this.vy;
            }
        } else {
            // フリーフォール中
            this.vy += GRAVITY;
            this.vx *= AIR_RESISTANCE;
            this.vy *= AIR_RESISTANCE;

            // 空中制御
            if (input.left) this.vx -= 0.25;
            if (input.right) this.vx += 0.25;

            this.x += this.vx;
            this.y += this.vy;
        }

        // 残像記録
        const speed = Math.hypot(this.vx, this.vy);
        if (speed > 11 && this.animCycle % 2 === 0) {
            this.afterimages.push({
                x: this.x,
                y: this.y,
                alpha: 0.6,
                isHooked: this.hooked
            });
        }

        // 残像更新
        for (let i = this.afterimages.length - 1; i >= 0; i--) {
            this.afterimages[i].alpha -= 0.05;
            if (this.afterimages[i].alpha <= 0) {
                this.afterimages.splice(i, 1);
            }
        }
    }

    draw(ctx, cameraX) {
        const drawX = this.x - cameraX;
        const drawY = this.y;

        // 残像の描画
        this.afterimages.forEach(img => {
            ctx.save();
            ctx.globalAlpha = img.alpha * 0.5;
            ctx.fillStyle = img.isHooked ? '#00f0ff' : '#ff007f';
            ctx.shadowColor = ctx.fillStyle;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(img.x - cameraX, img.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // ワイヤーの描画
        if (this.hooked && this.hookAnchor) {
            const ax = this.hookAnchor.x - cameraX;
            const ay = this.hookAnchor.y;

            ctx.save();
            const isBoost = this.hookAnchor.type === 'BOOST';
            ctx.strokeStyle = isBoost ? '#ffe600' : '#00f0ff';
            ctx.shadowColor = ctx.strokeStyle;
            ctx.shadowBlur = 12;
            ctx.lineWidth = isBoost ? 4 : 2.5;

            ctx.beginPath();
            ctx.moveTo(drawX, drawY);
            ctx.lineTo(ax, ay);
            ctx.stroke();

            // ワイヤー上の光るパルス
            const pulseT = (this.animCycle * 0.1) % 1;
            const px = drawX + (ax - drawX) * pulseT;
            const py = drawY + (ay - drawY) * pulseT;
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(px, py, 3.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }

        // プレイヤー本体
        ctx.save();
        const speed = Math.hypot(this.vx, this.vy);
        const glowColor = this.hooked ? '#00f0ff' : '#ff007f';
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 16;

        // サイバーボール / ランナーコア
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(drawX, drawY, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // 外周ネオンリング
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = 3;
        ctx.stroke();

        // コアアイ（速度方向を向く）
        const angle = Math.atan2(this.vy, this.vx);
        const eyeOffset = Math.min(6, speed * 0.4);
        const eyeX = drawX + Math.cos(angle) * eyeOffset;
        const eyeY = drawY + Math.sin(angle) * eyeOffset;

        ctx.fillStyle = '#ffe600';
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

class Anchor {
    constructor(id, x, y, type = 'STANDARD') {
        this.id = id;
        this.x = x;
        this.y = y;
        this.baseY = y;
        this.type = type; // 'STANDARD', 'BOOST', 'MOVING', 'CRUMBLE'
        this.radius = 16;
        this.cycle = Math.random() * 10;
        this.crumbleTimer = 80; // 約1.3秒
        this.moveRange = 50;
    }

    update() {
        this.cycle += 0.04;
        if (this.type === 'MOVING') {
            this.y = this.baseY + Math.sin(this.cycle) * this.moveRange;
        }
    }

    draw(ctx, cameraX, isTargeted, isHooked) {
        const dx = this.x - cameraX;
        const dy = this.y;

        ctx.save();
        let color = '#00f0ff';
        if (this.type === 'BOOST') color = '#ffe600';
        else if (this.type === 'MOVING') color = '#a855f7';
        else if (this.type === 'CRUMBLE') color = '#ef4444';

        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = isTargeted || isHooked ? 18 : 8;
        ctx.lineWidth = isHooked ? 4 : (isTargeted ? 3 : 2);

        // 外枠リング
        ctx.beginPath();
        ctx.arc(dx, dy, this.radius, 0, Math.PI * 2);
        ctx.stroke();

        // 内部コア
        ctx.fillStyle = isHooked ? color : 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.arc(dx, dy, 6, 0, Math.PI * 2);
        ctx.fill();

        // ターゲット照準サークル（ロックオン表示）
        if (isTargeted && !isHooked) {
            ctx.strokeStyle = '#fff';
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.arc(dx, dy, this.radius + 10, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.restore();
    }
}

class BoostRing {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 36;
        this.collected = false;
        this.cycle = Math.random() * 10;
    }

    update() {
        this.cycle += 0.05;
    }

    draw(ctx, cameraX) {
        if (this.collected) return;
        const dx = this.x - cameraX;
        ctx.save();
        ctx.strokeStyle = '#ffe600';
        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.ellipse(dx, this.y, 16, this.radius, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 230, 0, 0.2)';
        ctx.fill();
        ctx.restore();
    }
}

class Gem {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 12;
        this.collected = false;
        this.cycle = Math.random() * 10;
    }

    update() {
        this.cycle += 0.08;
    }

    draw(ctx, cameraX) {
        if (this.collected) return;
        const dx = this.x - cameraX;
        const dy = this.y + Math.sin(this.cycle) * 4;

        ctx.save();
        ctx.fillStyle = '#00f0ff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.moveTo(dx, dy - 10);
        ctx.lineTo(dx + 10, dy);
        ctx.lineTo(dx, dy + 10);
        ctx.lineTo(dx - 10, dy);
        ctx.closePath();
        ctx.fill();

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

    draw(ctx, cameraX) {
        const alpha = Math.max(0, this.life / this.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 6;
        ctx.fillRect(this.x - cameraX, this.y, this.size, this.size);
        ctx.restore();
    }
}

// ==========================================
// 3. Main Game Engine
// ==========================================
class GrapplingGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.sound = new SoundController();
        this.player = new Player();

        this.ui = {
            dist: document.getElementById('dist-label'),
            score: document.getElementById('score-label'),
            speed: document.getElementById('speed-label'),
            combo: document.getElementById('combo-label'),
            gems: document.getElementById('gems-label'),
            startOverlay: document.getElementById('start-overlay'),
            pauseOverlay: document.getElementById('pause-overlay'),
            gameoverOverlay: document.getElementById('gameover-overlay'),
            startBestDist: document.getElementById('start-best-dist'),
            startHighScore: document.getElementById('start-high-score'),
            resDist: document.getElementById('res-dist'),
            resScore: document.getElementById('res-score'),
            resMaxSpeed: document.getElementById('res-max-speed'),
            resCombo: document.getElementById('res-combo'),
            gameoverCause: document.getElementById('gameover-cause'),
            newRecordBadge: document.getElementById('new-record-badge'),
            soundBtn: document.getElementById('sound-btn'),
            pauseBtn: document.getElementById('pause-btn')
        };

        this.input = {
            hook: false,
            pull: false,
            extend: false,
            left: false,
            right: false
        };

        this.state = 'START';
        this.cameraX = 0;
        this.maxDistance = 0;
        this.score = 0;
        this.gems = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.maxSpeed = 0;

        this.anchors = [];
        this.boostRings = [];
        this.collectibles = [];
        this.particles = [];
        this.bgBuildings = [];
        this.nextAnchorId = 1;
        this.lastGeneratedX = 0;

        this.targetedAnchor = null;

        // ハイスコア読み込み
        this.highScore = parseInt(localStorage.getItem('grapple_high_score') || '0', 10);
        this.bestDistance = parseInt(localStorage.getItem('grapple_best_dist') || '0', 10);
        this.updateStartScores();

        this.initBackground();
        this.setupEventListeners();
        requestAnimationFrame(this.loop.bind(this));
    }

    initBackground() {
        this.bgBuildings = [];
        for (let i = 0; i < 20; i++) {
            this.bgBuildings.push({
                x: i * 80 + Math.random() * 40,
                width: 50 + Math.random() * 70,
                height: 120 + Math.random() * 260,
                layer: Math.random() > 0.5 ? 1 : 2,
                color: Math.random() > 0.5 ? '#0b1120' : '#111827',
                neonColor: Math.random() > 0.5 ? '#00f0ff' : '#ff007f'
            });
        }
    }

    updateStartScores() {
        this.ui.startBestDist.textContent = `${this.bestDistance}m`;
        this.ui.startHighScore.textContent = this.highScore.toLocaleString();
    }

    startGame() {
        this.state = 'PLAYING';
        this.cameraX = 0;
        this.maxDistance = 0;
        this.score = 0;
        this.gems = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.maxSpeed = 0;

        this.player.reset();

        this.anchors = [
            new Anchor(this.nextAnchorId++, 220, 150, 'STANDARD'),
            new Anchor(this.nextAnchorId++, 440, 130, 'STANDARD'),
            new Anchor(this.nextAnchorId++, 660, 160, 'BOOST')
        ];
        this.boostRings = [new BoostRing(520, 260)];
        this.collectibles = [];
        this.particles = [];
        this.lastGeneratedX = 660;

        this.ui.startOverlay.classList.remove('active');
        this.ui.pauseOverlay.classList.remove('active');
        this.ui.gameoverOverlay.classList.remove('active');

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

    gameOver(cause) {
        this.state = 'GAMEOVER';
        this.sound.stopBgm();
        this.sound.playCrash();

        let isNewRecord = false;
        const currentDist = Math.floor(this.maxDistance);
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('grapple_high_score', this.highScore);
            isNewRecord = true;
        }
        if (currentDist > this.bestDistance) {
            this.bestDistance = currentDist;
            localStorage.setItem('grapple_best_dist', this.bestDistance);
            isNewRecord = true;
        }

        this.ui.resDist.textContent = `${currentDist} m`;
        this.ui.resScore.textContent = this.score.toLocaleString();
        this.ui.resMaxSpeed.textContent = `${Math.floor(this.maxSpeed * 3.6)} km/h`;
        this.ui.resCombo.textContent = `${this.maxCombo}x`;
        this.ui.gameoverCause.textContent = cause;
        this.ui.newRecordBadge.style.display = isNewRecord ? 'block' : 'none';

        this.ui.gameoverOverlay.classList.add('active');
    }

    spawnLevelObjects() {
        while (this.lastGeneratedX < this.cameraX + CANVAS_WIDTH + 500) {
            const gap = 180 + Math.random() * 80;
            const newX = this.lastGeneratedX + gap;
            const newY = 110 + Math.random() * 120;

            const roll = Math.random();
            let aType = 'STANDARD';
            if (roll < 0.25) aType = 'BOOST';
            else if (roll < 0.45) aType = 'MOVING';
            else if (roll < 0.6) aType = 'CRUMBLE';

            this.anchors.push(new Anchor(this.nextAnchorId++, newX, newY, aType));

            // ブーストリング
            if (Math.random() < 0.3) {
                this.boostRings.push(new BoostRing(newX - gap * 0.5, newY + 100 + Math.random() * 60));
            }

            // ジェム
            if (Math.random() < 0.5) {
                for (let k = 0; k < 3; k++) {
                    this.collectibles.push(new Gem(newX - gap * 0.7 + k * 35, newY + 80 + Math.sin(k) * 20));
                }
            }

            this.lastGeneratedX = newX;
        }
    }

    findTargetAnchor() {
        let bestAnchor = null;
        let bestScore = -Infinity;

        for (const anchor of this.anchors) {
            const dx = anchor.x - this.player.x;
            const dy = anchor.y - this.player.y;
            const dist = Math.hypot(dx, dy);

            // 前方かつ射程内
            if (dist <= MAX_HOOK_DISTANCE && dx > -40) {
                // 前方ほど、かつ適度な斜め上にあるアンカーを優先
                const forwardScore = dx * 1.5 - Math.abs(dy - 120) * 0.8 - dist * 0.4;
                if (forwardScore > bestScore) {
                    bestScore = forwardScore;
                    bestAnchor = anchor;
                }
            }
        }

        return bestAnchor;
    }

    update() {
        if (this.state !== 'PLAYING') return;

        // ターゲットアンカーの探索
        this.targetedAnchor = this.findTargetAnchor();

        // フック入力処理
        if (this.input.hook) {
            if (!this.player.hooked && this.targetedAnchor) {
                this.player.attach(this.targetedAnchor, this.sound);
                this.combo++;
                this.maxCombo = Math.max(this.maxCombo, this.combo);
                this.score += 150 * this.combo;
            }
        } else {
            if (this.player.hooked) {
                this.player.detach(this.sound);
            }
        }

        // プレイヤー更新
        this.player.update(this.input, this.sound);

        // カメラ追従
        const targetCamX = this.player.x - 220;
        if (targetCamX > this.cameraX) {
            this.cameraX += (targetCamX - this.cameraX) * 0.12;
        }

        // 記録更新
        const currentDist = Math.max(0, Math.floor((this.player.x - 120) / 10));
        if (currentDist > this.maxDistance) {
            const diff = currentDist - this.maxDistance;
            this.maxDistance = currentDist;
            this.score += diff * 10;
        }

        const currentSpeed = Math.hypot(this.player.vx, this.player.vy);
        this.maxSpeed = Math.max(this.maxSpeed, currentSpeed);

        // 落下判定（底部のレーザーグリッドに激突）
        if (this.player.y >= FLOOR_LASER_Y) {
            this.gameOver('深淵のレーザーグリッドに激突しました！');
            return;
        }

        // アンカーの更新とクリーンアップ
        this.spawnLevelObjects();

        for (let i = this.anchors.length - 1; i >= 0; i--) {
            this.anchors[i].update();
            if (this.anchors[i].x < this.cameraX - 100) {
                this.anchors.splice(i, 1);
            }
        }

        // ブーストリング判定
        for (let i = this.boostRings.length - 1; i >= 0; i--) {
            const ring = this.boostRings[i];
            ring.update();

            if (!ring.collected) {
                const dist = Math.hypot(this.player.x - ring.x, this.player.y - ring.y);
                if (dist < ring.radius + this.player.radius) {
                    ring.collected = true;
                    this.player.vx = Math.max(16, this.player.vx * 1.4);
                    this.player.vy = -5;
                    this.score += 500;
                    this.sound.playBoost();

                    for (let p = 0; p < 20; p++) {
                        this.particles.push(new Particle(ring.x, ring.y, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, '#ffe600', 4, 30));
                    }
                }
            }

            if (ring.x < this.cameraX - 100) {
                this.boostRings.splice(i, 1);
            }
        }

        // ジェム判定
        for (let i = this.collectibles.length - 1; i >= 0; i--) {
            const gem = this.collectibles[i];
            gem.update();

            if (!gem.collected) {
                const dist = Math.hypot(this.player.x - gem.x, this.player.y - gem.y);
                if (dist < gem.radius + this.player.radius) {
                    gem.collected = true;
                    this.gems++;
                    this.score += 200;
                    this.sound.playGem(1 + (this.gems % 10) * 0.1);

                    for (let p = 0; p < 8; p++) {
                        this.particles.push(new Particle(gem.x, gem.y, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, '#00f0ff', 3, 20));
                    }
                }
            }

            if (gem.x < this.cameraX - 100) {
                this.collectibles.splice(i, 1);
            }
        }

        // パーティクル更新
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (this.particles[i].life <= 0) {
                this.particles.splice(i, 1);
            }
        }

        // 背景パララックス
        this.bgBuildings.forEach(b => {
            const parallax = b.layer === 1 ? 0.2 : 0.45;
            if (b.x - this.cameraX * parallax < -100) {
                b.x += 1600;
            }
        });

        this.updateHUD();
    }

    updateHUD() {
        this.ui.dist.innerHTML = `${Math.floor(this.maxDistance)}<small>m</small>`;
        this.ui.score.textContent = this.score.toLocaleString();
        const kmh = Math.floor(Math.hypot(this.player.vx, this.player.vy) * 3.6);
        this.ui.speed.innerHTML = `${kmh}<small>km/h</small>`;
        this.ui.combo.innerHTML = `${this.combo}<small>x</small>`;
        this.ui.gems.textContent = this.gems;
    }

    draw() {
        this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // 1. 空のグラデーション
        const skyGrad = this.ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
        skyGrad.addColorStop(0, '#040714');
        skyGrad.addColorStop(0.7, '#0c152e');
        skyGrad.addColorStop(1, '#1e1b4b');
        this.ctx.fillStyle = skyGrad;
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // 2. 背景ビル群（パララックス）
        this.bgBuildings.forEach(b => {
            const parallax = b.layer === 1 ? 0.2 : 0.45;
            const bx = b.x - this.cameraX * parallax;
            if (bx > -100 && bx < CANVAS_WIDTH + 100) {
                this.ctx.save();
                this.ctx.fillStyle = b.color;
                this.ctx.fillRect(bx, CANVAS_HEIGHT - b.height, b.width, b.height);

                // ビルのネオン窓
                this.ctx.fillStyle = b.neonColor;
                this.ctx.globalAlpha = 0.3;
                for (let wy = CANVAS_HEIGHT - b.height + 15; wy < CANVAS_HEIGHT - 30; wy += 25) {
                    for (let wx = bx + 8; wx < bx + b.width - 8; wx += 14) {
                        this.ctx.fillRect(wx, wy, 6, 12);
                    }
                }
                this.ctx.restore();
            }
        });

        // 3. 底部のレーザーグリッド（即死ゾーン）
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
        this.ctx.fillRect(0, FLOOR_LASER_Y, CANVAS_WIDTH, CANVAS_HEIGHT - FLOOR_LASER_Y);

        this.ctx.strokeStyle = '#ef4444';
        this.ctx.shadowColor = '#ef4444';
        this.ctx.shadowBlur = 14;
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(0, FLOOR_LASER_Y);
        this.ctx.lineTo(CANVAS_WIDTH, FLOOR_LASER_Y);
        this.ctx.stroke();
        this.ctx.restore();

        // 4. ブーストリング
        this.boostRings.forEach(ring => ring.draw(this.ctx, this.cameraX));

        // 5. ジェム
        this.collectibles.forEach(gem => gem.draw(this.ctx, this.cameraX));

        // 6. アンカーポイント
        this.anchors.forEach(anchor => {
            const isTargeted = this.targetedAnchor && this.targetedAnchor.id === anchor.id;
            const isHooked = this.player.hooked && this.player.hookAnchor && this.player.hookAnchor.id === anchor.id;
            anchor.draw(this.ctx, this.cameraX, isTargeted, isHooked);
        });

        // 7. プレイヤー
        this.player.draw(this.ctx, this.cameraX);

        // 8. パーティクル
        this.particles.forEach(p => p.draw(this.ctx, this.cameraX));

        // 9. 高速飛行スピードライン
        const speed = Math.hypot(this.player.vx, this.player.vy);
        if (speed > 14) {
            this.ctx.save();
            this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.3)';
            this.ctx.lineWidth = 2;
            for (let i = 0; i < 6; i++) {
                const ly = Math.random() * CANVAS_HEIGHT;
                const lx = CANVAS_WIDTH - Math.random() * 300;
                this.ctx.beginPath();
                this.ctx.moveTo(lx, ly);
                this.ctx.lineTo(lx - 120, ly);
                this.ctx.stroke();
            }
            this.ctx.restore();
        }
    }

    loop() {
        requestAnimationFrame(this.loop.bind(this));
        this.update();
        this.draw();
    }

    setupEventListeners() {
        // キーボード操作
        window.addEventListener('keydown', (e) => {
            if (this.state === 'START' || this.state === 'GAMEOVER') {
                if (e.code === 'Space' || e.code === 'Enter') {
                    this.startGame();
                    return;
                }
            }

            if (e.code === 'KeyP' || e.code === 'Escape') {
                this.pauseGame();
                return;
            }

            if (this.state !== 'PLAYING') return;

            if (e.code === 'Space') {
                this.input.hook = true;
                e.preventDefault();
            } else if (e.code === 'KeyW' || e.code === 'ArrowUp') {
                this.input.pull = true;
                e.preventDefault();
            } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
                this.input.extend = true;
                e.preventDefault();
            } else if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
                this.input.left = true;
                e.preventDefault();
            } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
                this.input.right = true;
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'Space') this.input.hook = false;
            else if (e.code === 'KeyW' || e.code === 'ArrowUp') this.input.pull = false;
            else if (e.code === 'KeyS' || e.code === 'ArrowDown') this.input.extend = false;
            else if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.input.left = false;
            else if (e.code === 'KeyD' || e.code === 'ArrowRight') this.input.right = false;
        });

        // マウスクリックでのフック操作
        this.canvas.addEventListener('mousedown', (e) => {
            if (this.state === 'PLAYING') {
                this.input.hook = true;
            }
        });
        window.addEventListener('mouseup', () => {
            this.input.hook = false;
        });

        // タッチ操作（画面全体長押しでフック）
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (this.state === 'PLAYING') {
                this.input.hook = true;
            }
        }, { passive: false });
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.input.hook = false;
        }, { passive: false });

        // オンスクリーンボタン
        const btnHook = document.getElementById('btn-hook');
        const btnPull = document.getElementById('btn-pull');
        const btnExtend = document.getElementById('btn-extend');

        const bindTouch = (el, onStart, onEnd) => {
            if (!el) return;
            el.addEventListener('touchstart', (e) => { e.preventDefault(); onStart(); });
            el.addEventListener('touchend', (e) => { e.preventDefault(); onEnd(); });
            el.addEventListener('mousedown', () => onStart());
            el.addEventListener('mouseup', () => onEnd());
            el.addEventListener('mouseleave', () => onEnd());
        };

        bindTouch(btnHook, () => { this.input.hook = true; }, () => { this.input.hook = false; });
        bindTouch(btnPull, () => { this.input.pull = true; }, () => { this.input.pull = false; });
        bindTouch(btnExtend, () => { this.input.extend = true; }, () => { this.input.extend = false; });

        // UIボタン
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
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
    new GrapplingGame();
});
