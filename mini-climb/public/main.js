/**
 * SUMMIT CLIMBER - mini-climb (063)
 * Vertical Scrolling Rock Climbing & Hazard Evasion Survival Game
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
        this.tempo = 132;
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
        const bassNotes = [130.81, 130.81, 146.83, 164.81, 130.81, 130.81, 123.47, 146.83]; // C3, D3, E3, B2
        const melodyNotes = [261.63, 329.63, 392.00, 523.25, 493.88, 392.00, 329.63, 293.66]; // C4, E4, G4, C5, B4...
        const sixteenth = 60 / (this.tempo * 4);

        // パーカッション (キック & クローズドハット)
        if (this.step % 4 === 0) {
            const kickOsc = this.ctx.createOscillator();
            const kickGain = this.ctx.createGain();
            kickOsc.frequency.setValueAtTime(110, now);
            kickOsc.frequency.exponentialRampToValueAtTime(30, now + 0.1);
            kickGain.gain.setValueAtTime(0.25, now);
            kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            kickOsc.connect(kickGain);
            kickGain.connect(this.ctx.destination);
            kickOsc.start(now);
            kickOsc.stop(now + 0.12);
        }

        // ハイハット (チッチッ)
        if (this.step % 2 === 1) {
            const bufferSize = this.ctx.sampleRate * 0.03;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.value = 6000;
            const hatGain = this.ctx.createGain();
            hatGain.gain.setValueAtTime(0.06, now);
            hatGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
            noise.connect(filter);
            filter.connect(hatGain);
            hatGain.connect(this.ctx.destination);
            noise.start(now);
        }

        // アルパイン・シンセベース
        if (this.step % 2 === 0) {
            const bIdx = Math.floor((this.step / 4) % bassNotes.length);
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(bassNotes[bIdx], now);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.002, now + sixteenth * 1.8);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + sixteenth * 1.8);
        }

        // メロディアルペジオ
        if (this.step % 4 === 1 || this.step % 4 === 3) {
            const mIdx = (this.step + Math.floor(Math.random() * 2)) % melodyNotes.length;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(melodyNotes[mIdx], now);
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

    playJump() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.15);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
    }

    playWallKick() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.14);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
    }

    playWarning() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(740, now);
        osc.frequency.setValueAtTime(880, now + 0.08);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
    }

    playSpring() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(950, now + 0.28);
        gain.gain.setValueAtTime(0.25, now);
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
        const freq = 659.25 * Math.min(pitchMultiplier, 2.2);
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.12);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
    }

    playRockBreak() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.22);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    playCrash() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(30, now + 0.6);
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.7);
    }
}

// ==========================================
// 2. Constants & Player Class
// ==========================================
const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 800;
const LEFT_WALL_X = 40;
const RIGHT_WALL_X = 560;
const GRAVITY = 0.55;
const WALL_SLIDE_SPEED = 2.4;

class Player {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = 285;
        this.y = 700;
        this.vx = 0;
        this.vy = 0;
        this.width = 28;
        this.height = 42;
        this.isGrounded = false;
        this.touchingWall = 0; // -1: left, 1: right, 0: none
        this.hasHelmet = false;
        this.invincibleTimer = 0;
        this.facing = 1; // 1: right, -1: left
        this.animCycle = 0;
    }

    update(input, platforms, sound) {
        if (this.invincibleTimer > 0) this.invincibleTimer--;

        // 水平移動
        const moveAccel = this.isGrounded ? 0.9 : 0.6;
        const maxSpeed = 5.2;

        if (input.left) {
            this.vx -= moveAccel;
            this.facing = -1;
        } else if (input.right) {
            this.vx += moveAccel;
            this.facing = 1;
        } else {
            this.vx *= this.isGrounded ? 0.78 : 0.92;
        }

        // 速度制限
        this.vx = Math.max(-maxSpeed, Math.min(maxSpeed, this.vx));
        this.x += this.vx;

        // 壁との接触判定
        this.touchingWall = 0;
        if (this.x <= LEFT_WALL_X) {
            this.x = LEFT_WALL_X;
            this.vx = 0;
            this.touchingWall = -1;
        } else if (this.x + this.width >= RIGHT_WALL_X) {
            this.x = RIGHT_WALL_X - this.width;
            this.vx = 0;
            this.touchingWall = 1;
        }

        // 垂直移動（重力と壁滑り）
        if (this.touchingWall !== 0 && !this.isGrounded && this.vy > 0) {
            // 壁を滑る（落下減速）
            this.vy = Math.min(this.vy + GRAVITY * 0.4, WALL_SLIDE_SPEED);
        } else {
            this.vy += GRAVITY;
        }
        this.y += this.vy;

        // プラットフォーム判定
        this.isGrounded = false;
        const feetY = this.y + this.height;

        for (const plat of platforms) {
            if (
                this.x + this.width > plat.x &&
                this.x < plat.x + plat.width &&
                feetY >= plat.y &&
                feetY - this.vy <= plat.y + 14 &&
                this.vy >= 0
            ) {
                this.y = plat.y - this.height;
                this.vy = 0;
                this.isGrounded = true;

                // スプリング足場
                if (plat.type === 'SPRING') {
                    this.vy = -18.5;
                    this.isGrounded = false;
                    plat.bounce = 10;
                    sound.playSpring();
                } else if (plat.type === 'CRUMBLE') {
                    plat.startCrumble();
                }
                break;
            }
        }

        if (Math.abs(this.vx) > 0.5) this.animCycle++;
    }

    jump(sound) {
        if (this.isGrounded) {
            this.vy = -14.2;
            this.isGrounded = false;
            sound.playJump();
            return true;
        } else if (this.touchingWall !== 0) {
            // 壁蹴り（Wall Kick）: 逆方向へ勢いよく跳ぶ
            this.vy = -13.5;
            this.vx = this.touchingWall === -1 ? 7.5 : -7.5;
            this.facing = this.touchingWall === -1 ? 1 : -1;
            this.touchingWall = 0;
            sound.playWallKick();
            return true;
        }
        return false;
    }

    draw(ctx, cameraY) {
        const drawX = this.x;
        const drawY = this.y - cameraY;

        ctx.save();

        // 無敵時間中の点滅
        if (this.invincibleTimer > 0 && Math.floor(this.invincibleTimer / 3) % 2 === 0) {
            ctx.globalAlpha = 0.4;
        }

        // ヘルメットバリアオーラ
        if (this.hasHelmet) {
            ctx.save();
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 2.5;
            ctx.shadowColor = '#10b981';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(drawX + this.width / 2, drawY + this.height / 2, 26, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // クライマー本体の描画
        const cx = drawX + this.width / 2;

        // 体（登山ウェア）
        ctx.fillStyle = '#ea580c'; // 鮮やかなオレンジのアウター
        ctx.beginPath();
        ctx.roundRect(drawX + 4, drawY + 14, 20, 18, 4);
        ctx.fill();

        // バックパック
        ctx.fillStyle = '#475569';
        const bpX = this.facing === 1 ? drawX : drawX + this.width - 8;
        ctx.fillRect(bpX, drawY + 16, 8, 14);

        // 頭部
        ctx.fillStyle = '#fbcfe8';
        ctx.beginPath();
        ctx.arc(cx, drawY + 9, 8, 0, Math.PI * 2);
        ctx.fill();

        // クライミングヘルメット
        ctx.fillStyle = this.hasHelmet ? '#10b981' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(cx, drawY + 7, 9, Math.PI, Math.PI * 2);
        ctx.fill();
        // ヘルメットのヘッドライト
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(cx + (this.facing === 1 ? 5 : -7), drawY + 5, 3, 3);

        // 脚部
        ctx.fillStyle = '#1e293b';
        const legOffset = this.isGrounded ? Math.sin(this.animCycle * 0.4) * 4 : 0;
        ctx.fillRect(drawX + 5 + legOffset, drawY + 30, 7, 12);
        ctx.fillRect(drawX + 16 - legOffset, drawY + 30, 7, 12);

        // 壁滑り時の摩擦エフェクト
        if (this.touchingWall !== 0 && !this.isGrounded) {
            ctx.fillStyle = '#f1f5f9';
            const sparkX = this.touchingWall === -1 ? drawX : drawX + this.width;
            ctx.fillRect(sparkX + (Math.random() - 0.5) * 6, drawY + 20 + Math.random() * 15, 3, 3);
        }

        ctx.restore();
    }
}

// ==========================================
// 3. Platforms, Hazards & Collectibles
// ==========================================
class Platform {
    constructor(x, y, width, type = 'NORMAL') {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = 14;
        this.type = type; // 'NORMAL', 'CRUMBLE', 'SPRING', 'MOVING'
        this.crumbleTimer = -1;
        this.destroyed = false;
        this.bounce = 0;
        this.moveSpeed = type === 'MOVING' ? (Math.random() > 0.5 ? 1.5 : -1.5) : 0;
    }

    startCrumble() {
        if (this.crumbleTimer === -1) {
            this.crumbleTimer = 45; // 0.75秒後に崩落
        }
    }

    update() {
        if (this.bounce > 0) this.bounce--;

        if (this.type === 'MOVING') {
            this.x += this.moveSpeed;
            if (this.x <= LEFT_WALL_X + 10 || this.x + this.width >= RIGHT_WALL_X - 10) {
                this.moveSpeed = -this.moveSpeed;
            }
        }

        if (this.crumbleTimer > 0) {
            this.crumbleTimer--;
            if (this.crumbleTimer === 0) {
                this.destroyed = true;
            }
        }
    }

    draw(ctx, cameraY) {
        if (this.destroyed) return;
        const dy = this.y - cameraY + this.bounce;

        ctx.save();

        if (this.type === 'CRUMBLE') {
            // 崩れる岩棚
            ctx.fillStyle = this.crumbleTimer > 0 ? '#991b1b' : '#78350f';
            ctx.beginPath();
            ctx.roundRect(this.x, dy, this.width, this.height, 4);
            ctx.fill();

            // ひび割れ
            if (this.crumbleTimer > 0) {
                ctx.strokeStyle = '#fca5a5';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(this.x + 10, dy);
                ctx.lineTo(this.x + this.width / 2, dy + this.height);
                ctx.lineTo(this.x + this.width - 10, dy);
                ctx.stroke();
            }
        } else if (this.type === 'SPRING') {
            // バネ・マッシュルーム足場
            ctx.fillStyle = '#065f46';
            ctx.beginPath();
            ctx.roundRect(this.x, dy + 4, this.width, this.height - 4, 3);
            ctx.fill();

            // 弾性キノコキャップ
            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.ellipse(this.x + this.width / 2, dy + 2, this.width / 2, 8, 0, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === 'MOVING') {
            // 動く足場（氷ブロック）
            ctx.fillStyle = '#0284c7';
            ctx.beginPath();
            ctx.roundRect(this.x, dy, this.width, this.height, 4);
            ctx.fill();
            // 氷の反射
            ctx.fillStyle = '#bae6fd';
            ctx.fillRect(this.x + 4, dy + 2, this.width - 8, 3);
        } else {
            // 通常の頑丈な岩棚
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.roundRect(this.x, dy, this.width, this.height, 4);
            ctx.fill();

            // 岩の苔・草
            ctx.fillStyle = '#65a30d';
            ctx.fillRect(this.x + 2, dy, this.width - 4, 3);
        }

        ctx.restore();
    }
}

class RockHazard {
    constructor(x, y, type = 'ROCK') {
        this.x = x;
        this.y = y;
        this.type = type; // 'ROCK', 'BOULDER'
        this.size = type === 'BOULDER' ? 36 : 22;
        this.vx = type === 'BOULDER' ? (Math.random() > 0.5 ? 3 : -3) : (Math.random() - 0.5) * 1.5;
        this.vy = type === 'BOULDER' ? 4 : 8 + Math.random() * 4;
        this.rotation = 0;
        this.rotSpeed = (Math.random() - 0.5) * 0.2;
        this.destroyed = false;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotSpeed;

        if (this.type === 'BOULDER') {
            this.vy += 0.25; // 重力で加速
            // 壁バウンド
            if (this.x <= LEFT_WALL_X) {
                this.x = LEFT_WALL_X;
                this.vx = Math.abs(this.vx);
            } else if (this.x + this.size >= RIGHT_WALL_X) {
                this.x = RIGHT_WALL_X - this.size;
                this.vx = -Math.abs(this.vx);
            }
        }
    }

    draw(ctx, cameraY) {
        if (this.destroyed) return;
        const dy = this.y - cameraY;

        ctx.save();
        ctx.translate(this.x + this.size / 2, dy + this.size / 2);
        ctx.rotate(this.rotation);

        if (this.type === 'BOULDER') {
            // 巨大な転がり岩
            ctx.fillStyle = '#451a03';
            ctx.beginPath();
            ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
            ctx.fill();

            // 岩の溝
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 3;
            ctx.stroke();
        } else {
            // 落石（尖った岩）
            ctx.fillStyle = '#57534e';
            ctx.beginPath();
            ctx.moveTo(0, -this.size / 2);
            ctx.lineTo(this.size / 2, this.size / 2);
            ctx.lineTo(-this.size / 2, this.size / 2);
            ctx.closePath();
            ctx.fill();
        }

        ctx.restore();
    }
}

class Gem {
    constructor(x, y, type = 'GEM') {
        this.x = x;
        this.y = y;
        this.type = type; // 'GEM', 'HELMET'
        this.size = 20;
        this.collected = false;
        this.cycle = Math.random() * 10;
    }

    update() {
        this.cycle += 0.08;
    }

    draw(ctx, cameraY) {
        if (this.collected) return;
        const dy = this.y - cameraY + Math.sin(this.cycle) * 3;

        ctx.save();
        if (this.type === 'HELMET') {
            ctx.font = '20px sans-serif';
            ctx.fillText('🪖', this.x, dy + 18);
        } else {
            // クリスタルジェム
            ctx.fillStyle = '#38bdf8';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.moveTo(this.x + 10, dy);
            ctx.lineTo(this.x + 20, dy + 10);
            ctx.lineTo(this.x + 10, dy + 20);
            ctx.lineTo(this.x, dy + 10);
            ctx.closePath();
            ctx.fill();
        }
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

    draw(ctx, cameraY) {
        const alpha = Math.max(0, this.life / this.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y - cameraY, this.size, this.size);
        ctx.restore();
    }
}

// ==========================================
// 4. Main Game Engine
// ==========================================
class SummitGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.sound = new SoundController();
        this.player = new Player();

        this.ui = {
            alt: document.getElementById('alt-label'),
            score: document.getElementById('score-label'),
            gems: document.getElementById('gems-label'),
            helmet: document.getElementById('helmet-label'),
            zone: document.getElementById('zone-label'),
            startOverlay: document.getElementById('start-overlay'),
            pauseOverlay: document.getElementById('pause-overlay'),
            gameoverOverlay: document.getElementById('gameover-overlay'),
            startBestAlt: document.getElementById('start-best-alt'),
            startHighScore: document.getElementById('start-high-score'),
            resAlt: document.getElementById('res-alt'),
            resScore: document.getElementById('res-score'),
            resGems: document.getElementById('res-gems'),
            resZone: document.getElementById('res-zone'),
            gameoverCause: document.getElementById('gameover-cause'),
            newRecordBadge: document.getElementById('new-record-badge'),
            soundBtn: document.getElementById('sound-btn'),
            pauseBtn: document.getElementById('pause-btn')
        };

        this.input = { left: false, right: false };
        this.state = 'START';
        this.cameraY = 0;
        this.maxAltitude = 0; // 最大到達メートル
        this.score = 0;
        this.gems = 0;
        this.combo = 0;

        // 迫る濃霧ライン（上昇死線）
        this.fogY = 850;
        this.fogSpeed = 0.55;

        this.platforms = [];
        this.hazards = [];
        this.collectibles = [];
        this.particles = [];
        this.warnings = []; // { x, timer }
        this.highestGeneratedY = 750;

        // ハイスコア読み込み
        this.highScore = parseInt(localStorage.getItem('summit_high_score') || '0', 10);
        this.bestAltitude = parseInt(localStorage.getItem('summit_best_altitude') || '0', 10);
        this.updateStartScores();

        this.setupEventListeners();
        requestAnimationFrame(this.loop.bind(this));
    }

    updateStartScores() {
        this.ui.startBestAlt.textContent = `${this.bestAltitude}m`;
        this.ui.startHighScore.textContent = this.highScore.toLocaleString();
    }

    startGame() {
        this.state = 'PLAYING';
        this.cameraY = 0;
        this.maxAltitude = 0;
        this.score = 0;
        this.gems = 0;
        this.combo = 0;
        this.fogY = 860;
        this.fogSpeed = 0.6;

        this.player.reset();
        this.platforms = [
            new Platform(LEFT_WALL_X, 750, RIGHT_WALL_X - LEFT_WALL_X, 'NORMAL'), // スタート地上
            new Platform(200, 640, 140, 'NORMAL'),
            new Platform(320, 520, 120, 'NORMAL'),
            new Platform(120, 400, 110, 'NORMAL')
        ];
        this.hazards = [];
        this.collectibles = [];
        this.particles = [];
        this.warnings = [];
        this.highestGeneratedY = 400;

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
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('summit_high_score', this.highScore);
            isNewRecord = true;
        }
        if (this.maxAltitude > this.bestAltitude) {
            this.bestAltitude = this.maxAltitude;
            localStorage.setItem('summit_best_altitude', this.bestAltitude);
            isNewRecord = true;
        }

        const currentZone = this.getZoneName(this.maxAltitude);
        this.ui.resAlt.textContent = `${this.maxAltitude} m`;
        this.ui.resScore.textContent = this.score.toLocaleString();
        this.ui.resGems.textContent = this.gems;
        this.ui.resZone.textContent = currentZone;
        this.ui.gameoverCause.textContent = cause;
        this.ui.newRecordBadge.style.display = isNewRecord ? 'block' : 'none';

        this.ui.gameoverOverlay.classList.add('active');
    }

    getZoneName(alt) {
        if (alt < 200) return 'VALLEY';
        if (alt < 500) return 'ALPINE';
        if (alt < 900) return 'CLOUD SEAS';
        return 'STRATOSPHERE';
    }

    spawnLevelObjects() {
        // カメラ上部に向かって足場とギミックを生成
        while (this.highestGeneratedY > this.cameraY - 400) {
            this.highestGeneratedY -= 80 + Math.random() * 45; // 縦の間隔
            const currentAlt = Math.floor(Math.abs(this.highestGeneratedY - 750) / 10);

            // プラットフォーム生成
            const platW = Math.max(70, 130 - Math.min(50, currentAlt / 15));
            const platX = LEFT_WALL_X + 20 + Math.random() * (RIGHT_WALL_X - LEFT_WALL_X - platW - 40);

            const roll = Math.random();
            let pType = 'NORMAL';
            if (roll < 0.25) pType = 'CRUMBLE';
            else if (roll < 0.4) pType = 'SPRING';
            else if (roll < 0.55 && currentAlt > 100) pType = 'MOVING';

            this.platforms.push(new Platform(platX, this.highestGeneratedY, platW, pType));

            // アイテム生成
            if (Math.random() < 0.35) {
                const itemType = Math.random() < 0.15 ? 'HELMET' : 'GEM';
                this.collectibles.push(new Gem(platX + platW / 2 - 10, this.highestGeneratedY - 32, itemType));
            }
        }

        // 落石の予兆・生成ロジック
        if (Math.random() < 0.035 + Math.min(0.04, this.maxAltitude / 5000)) {
            const spawnX = LEFT_WALL_X + 30 + Math.random() * (RIGHT_WALL_X - LEFT_WALL_X - 60);
            const isBoulder = Math.random() < 0.3;
            // 警告を追加
            this.warnings.push({
                x: spawnX,
                timer: 45, // 0.75秒後に落下
                type: isBoulder ? 'BOULDER' : 'ROCK'
            });
            this.sound.playWarning();
        }
    }

    update() {
        if (this.state !== 'PLAYING') return;

        // プレイヤー更新
        this.player.update(this.input, this.platforms, this.sound);

        // カメラ追従（プレイヤーが中央より上に行くと上昇）
        const targetCamY = this.player.y - 420;
        if (targetCamY < this.cameraY) {
            this.cameraY += (targetCamY - this.cameraY) * 0.1;
        }

        // 高度計算 (750pxが0m、10px = 1m)
        const currentAlt = Math.max(0, Math.floor((750 - this.player.y) / 10));
        if (currentAlt > this.maxAltitude) {
            const diff = currentAlt - this.maxAltitude;
            this.maxAltitude = currentAlt;
            this.score += diff * 10;
        }

        // 濃霧の上昇（サバイバルライン）
        this.fogSpeed = 0.6 + Math.min(1.2, this.maxAltitude / 600);
        this.fogY -= this.fogSpeed;

        // 落下または濃霧飲まれ判定
        if (this.player.y > this.fogY || this.player.y - this.cameraY > CANVAS_HEIGHT + 60) {
            this.gameOver('足場を踏み外したか、上昇する濃霧に飲み込まれました。');
            return;
        }

        // プラットフォーム生成と更新
        this.spawnLevelObjects();

        for (let i = this.platforms.length - 1; i >= 0; i--) {
            this.platforms[i].update();
            if (this.platforms[i].destroyed || this.platforms[i].y - this.cameraY > CANVAS_HEIGHT + 100) {
                this.platforms.splice(i, 1);
            }
        }

        // 警告の更新と落石スポーン
        for (let i = this.warnings.length - 1; i >= 0; i--) {
            const w = this.warnings[i];
            w.timer--;
            if (w.timer <= 0) {
                this.hazards.push(new RockHazard(w.x, this.cameraY - 40, w.type));
                this.warnings.splice(i, 1);
            }
        }

        // 落石の更新と当たり判定
        for (let i = this.hazards.length - 1; i >= 0; i--) {
            const haz = this.hazards[i];
            haz.update();

            // プレイヤーとの当たり判定
            if (!haz.destroyed) {
                const hit = (
                    this.player.x + this.player.width > haz.x &&
                    this.player.x < haz.x + haz.size &&
                    this.player.y + this.player.height > haz.y &&
                    this.player.y < haz.y + haz.size
                );

                if (hit) {
                    if (this.player.hasHelmet) {
                        // ヘルメットで防御！
                        this.player.hasHelmet = false;
                        this.player.invincibleTimer = 40;
                        haz.destroyed = true;
                        this.sound.playRockBreak();
                        for (let p = 0; p < 15; p++) {
                            this.particles.push(new Particle(haz.x, haz.y, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, '#78350f', 4, 25));
                        }
                    } else if (this.player.invincibleTimer <= 0) {
                        this.gameOver('上空からの落石に直撃しました！');
                        return;
                    }
                }
            }

            // 画面外削除
            if (haz.y - this.cameraY > CANVAS_HEIGHT + 100) {
                this.hazards.splice(i, 1);
            }
        }

        // アイテム更新と取得判定
        for (let i = this.collectibles.length - 1; i >= 0; i--) {
            const col = this.collectibles[i];
            col.update();

            if (!col.collected) {
                const hit = (
                    this.player.x + this.player.width > col.x &&
                    this.player.x < col.x + col.size &&
                    this.player.y + this.player.height > col.y &&
                    this.player.y < col.y + col.size
                );

                if (hit) {
                    col.collected = true;
                    if (col.type === 'HELMET') {
                        this.player.hasHelmet = true;
                        this.sound.playGem(1.8);
                    } else {
                        this.gems++;
                        this.combo++;
                        this.score += 250;
                        this.sound.playGem(1 + (this.combo % 8) * 0.1);
                    }
                    for (let p = 0; p < 10; p++) {
                        this.particles.push(new Particle(col.x + 10, col.y + 10, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, '#38bdf8', 3, 20));
                    }
                }
            }

            if (col.y - this.cameraY > CANVAS_HEIGHT + 100) {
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

        this.updateHUD();
    }

    updateHUD() {
        this.ui.alt.innerHTML = `${this.maxAltitude}<small>m</small>`;
        this.ui.score.textContent = this.score.toLocaleString();
        this.ui.gems.textContent = this.gems;

        if (this.player.hasHelmet) {
            this.ui.helmet.textContent = 'ACTIVE';
            this.ui.helmet.className = 'helmet-on';
        } else {
            this.ui.helmet.textContent = 'NONE';
            this.ui.helmet.className = 'helmet-off';
        }

        this.ui.zone.textContent = this.getZoneName(this.maxAltitude);
    }

    draw() {
        this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // 1. 高度に応じた背景グラデーション
        const grad = this.ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
        if (this.maxAltitude < 200) {
            grad.addColorStop(0, '#0f172a');
            grad.addColorStop(1, '#1e293b');
        } else if (this.maxAltitude < 500) {
            grad.addColorStop(0, '#0c4a6e');
            grad.addColorStop(1, '#075985');
        } else if (this.maxAltitude < 900) {
            grad.addColorStop(0, '#1e1b4b');
            grad.addColorStop(1, '#312e81');
        } else {
            grad.addColorStop(0, '#020617');
            grad.addColorStop(1, '#0f172a');
        }
        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // 2. 左右の岩壁（クライミングウォール）
        this.ctx.fillStyle = '#1e293b';
        // 左壁
        this.ctx.fillRect(0, 0, LEFT_WALL_X, CANVAS_HEIGHT);
        // 右壁
        this.ctx.fillRect(RIGHT_WALL_X, 0, CANVAS_WIDTH - RIGHT_WALL_X, CANVAS_HEIGHT);

        // 壁のテクスチャ・グリップホールド
        this.ctx.fillStyle = '#334155';
        for (let wy = -this.cameraY % 60 - 60; wy < CANVAS_HEIGHT + 60; wy += 50) {
            this.ctx.fillRect(10, wy, 20, 8);
            this.ctx.fillRect(RIGHT_WALL_X + 10, wy + 25, 20, 8);
        }

        // 3. プラットフォーム描画
        this.platforms.forEach(p => p.draw(this.ctx, this.cameraY));

        // 4. アイテム描画
        this.collectibles.forEach(c => c.draw(this.ctx, this.cameraY));

        // 5. プレイヤー描画
        this.player.draw(this.ctx, this.cameraY);

        // 6. 落石描画
        this.hazards.forEach(h => h.draw(this.ctx, this.cameraY));

        // 7. パーティクル描画
        this.particles.forEach(p => p.draw(this.ctx, this.cameraY));

        // 8. 危険警告サイン（画面上部）
        this.warnings.forEach(w => {
            this.ctx.save();
            const flash = Math.floor(w.timer / 4) % 2 === 0;
            this.ctx.fillStyle = flash ? '#ef4444' : '#f59e0b';
            this.ctx.font = 'bold 22px sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('⚠️', w.x, 32);
            this.ctx.restore();
        });

        // 9. 迫る濃霧・上昇気流の描画
        const drawFogY = this.fogY - this.cameraY;
        if (drawFogY < CANVAS_HEIGHT) {
            this.ctx.save();
            const fogGrad = this.ctx.createLinearGradient(0, drawFogY, 0, CANVAS_HEIGHT);
            fogGrad.addColorStop(0, 'rgba(239, 68, 68, 0.4)');
            fogGrad.addColorStop(0.3, 'rgba(15, 23, 42, 0.85)');
            fogGrad.addColorStop(1, '#020617');
            this.ctx.fillStyle = fogGrad;
            this.ctx.fillRect(0, drawFogY, CANVAS_WIDTH, CANVAS_HEIGHT - drawFogY);

            // 危険警戒テキスト
            this.ctx.fillStyle = '#fca5a5';
            this.ctx.font = 'bold 13px sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('▲ CRITICAL DANGER ZONE ▲', CANVAS_WIDTH / 2, drawFogY + 24);
            this.ctx.restore();
        }
    }

    loop() {
        requestAnimationFrame(this.loop.bind(this));
        this.update();
        this.draw();
    }

    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            if (this.state === 'START' || this.state === 'GAMEOVER') {
                if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'Enter') {
                    this.startGame();
                    return;
                }
            }

            if (e.code === 'KeyP' || e.code === 'Escape') {
                this.pauseGame();
                return;
            }

            if (this.state !== 'PLAYING') return;

            if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
                this.input.left = true;
                e.preventDefault();
            } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
                this.input.right = true;
                e.preventDefault();
            } else if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') {
                this.player.jump(this.sound);
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
                this.input.left = false;
            } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
                this.input.right = false;
            }
        });

        // モバイル・タッチボタン操作
        const btnLeft = document.getElementById('btn-left');
        const btnRight = document.getElementById('btn-right');
        const btnJump = document.getElementById('btn-jump');

        const bindTouch = (el, onStart, onEnd) => {
            if (!el) return;
            el.addEventListener('touchstart', (e) => { e.preventDefault(); onStart(); });
            el.addEventListener('touchend', (e) => { e.preventDefault(); onEnd(); });
            el.addEventListener('mousedown', () => onStart());
            el.addEventListener('mouseup', () => onEnd());
            el.addEventListener('mouseleave', () => onEnd());
        };

        bindTouch(btnLeft, () => { this.input.left = true; }, () => { this.input.left = false; });
        bindTouch(btnRight, () => { this.input.right = true; }, () => { this.input.right = false; });
        if (btnJump) {
            btnJump.addEventListener('touchstart', (e) => {
                e.preventDefault();
                if (this.state === 'PLAYING') this.player.jump(this.sound);
            });
            btnJump.addEventListener('mousedown', () => {
                if (this.state === 'PLAYING') this.player.jump(this.sound);
            });
        }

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
    new SummitGame();
});
