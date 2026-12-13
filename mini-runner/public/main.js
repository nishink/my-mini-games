/**
 * NEON CYBER DASH - mini-runner (062)
 * High-speed Parkour Endless Runner with Procedural Generation & Synth Audio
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
        this.tempo = 145; // BPM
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
        const leadNotes = [440, 523.25, 659.25, 587.33, 523.25, 659.25, 783.99, 659.25];

        // 16分音符ごとのシーケンス
        const sixteenth = 60 / (this.tempo * 4);

        // キックドラム (1拍目・3拍目)
        if (this.step % 4 === 0) {
            const kickOsc = this.ctx.createOscillator();
            const kickGain = this.ctx.createGain();
            kickOsc.frequency.setValueAtTime(140, now);
            kickOsc.frequency.exponentialRampToValueAtTime(32, now + 0.1);
            kickGain.gain.setValueAtTime(0.35, now);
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
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.value = 1000;
            const snareGain = this.ctx.createGain();
            snareGain.gain.setValueAtTime(0.18, now);
            snareGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            noise.connect(filter);
            filter.connect(snareGain);
            snareGain.connect(this.ctx.destination);
            noise.start(now);
        }

        // ベースライン (シンセベース)
        if (this.step % 2 === 0) {
            const noteIdx = Math.floor((this.step / 4) % bassNotes.length);
            const freq = bassNotes[noteIdx];
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.005, now + sixteenth * 1.8);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + sixteenth * 1.8);
        }

        // アルペジオ / リード
        if (this.step % 2 === 1 && Math.random() > 0.3) {
            const lIdx = (this.step + Math.floor(Math.random() * 3)) % leadNotes.length;
            const lFreq = leadNotes[lIdx];
            const lOsc = this.ctx.createOscillator();
            const lGain = this.ctx.createGain();
            lOsc.type = 'square';
            lOsc.frequency.setValueAtTime(lFreq, now);
            lGain.gain.setValueAtTime(0.06, now);
            lGain.gain.exponentialRampToValueAtTime(0.001, now + sixteenth * 1.5);
            lOsc.connect(lGain);
            lGain.connect(this.ctx.destination);
            lOsc.start(now);
            lOsc.stop(now + sixteenth * 1.5);
        }

        this.step = (this.step + 1) % 32;
        this.bgmTimer = setTimeout(() => this.playBgmStep(), sixteenth * 1000);
    }

    playJump(isDouble = false) {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        const startFreq = isDouble ? 420 : 260;
        const endFreq = isDouble ? 840 : 540;
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.18);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
    }

    playSlide() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.22);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    playDash() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        // ホワイトノイズ + 急速スイープ
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.15);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    playOrb(pitchMultiplier = 1) {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        const baseFreq = 587.33 * Math.min(pitchMultiplier, 2.5);
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.12);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
    }

    playDestroy() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.2);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    playOverdrive() {
        if (!this.enabled) return;
        this.init();
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, idx) => {
            const now = this.ctx.currentTime + idx * 0.08;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.22);
        });
    }

    playCrash() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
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
// 2. Game Entities & State
// ==========================================
const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 540;
const GRAVITY = 0.75;
const GROUND_Y = 440;

class Player {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = 160;
        this.y = GROUND_Y - 56;
        this.vy = 0;
        this.width = 34;
        this.height = 56;
        this.isGrounded = true;
        this.jumpCount = 0;
        this.maxJumps = 2;
        this.isSliding = false;
        this.slideTimer = 0;
        this.isDashing = false;
        this.dashTimer = 0;
        this.dashCooldown = 0;
        this.hasShield = false;
        this.magnetTimer = 0;
        this.invulnerableTimer = 0;
        this.runCycle = 0;
        this.afterimages = [];
    }

    jump(sound) {
        if (this.isSliding) {
            this.stopSlide();
        }

        if (this.jumpCount < this.maxJumps) {
            const isDouble = this.jumpCount > 0;
            this.vy = isDouble ? -13.5 : -15;
            this.jumpCount++;
            this.isGrounded = false;
            sound.playJump(isDouble);
            return true;
        }
        return false;
    }

    slide(sound) {
        if (!this.isSliding && this.isGrounded) {
            this.isSliding = true;
            this.slideTimer = 35; // 約0.6秒
            this.height = 28;
            this.y = GROUND_Y - this.height;
            sound.playSlide();
            return true;
        }
        return false;
    }

    stopSlide() {
        if (this.isSliding) {
            this.isSliding = false;
            this.slideTimer = 0;
            this.height = 56;
            this.y = GROUND_Y - this.height;
        }
    }

    dash(sound) {
        if (this.dashCooldown <= 0 && !this.isDashing) {
            this.isDashing = true;
            this.dashTimer = 20; // 0.33秒
            this.dashCooldown = 90; // 1.5秒
            this.vy = 0; // 重力を一時無効化
            sound.playDash();
            return true;
        }
        return false;
    }

    update(platforms, sound) {
        // ダッシュクールダウン
        if (this.dashCooldown > 0) this.dashCooldown--;

        // 残像の記録
        if (this.isDashing || this.slideTimer > 0 || Math.abs(this.vy) > 8) {
            if (this.runCycle % 2 === 0) {
                this.afterimages.push({
                    x: this.x,
                    y: this.y,
                    width: this.width,
                    height: this.height,
                    alpha: 0.7,
                    isSliding: this.isSliding,
                    isDashing: this.isDashing
                });
            }
        }

        // 残像更新
        for (let i = this.afterimages.length - 1; i >= 0; i--) {
            this.afterimages[i].alpha -= 0.05;
            this.afterimages[i].x -= 4;
            if (this.afterimages[i].alpha <= 0) {
                this.afterimages.splice(i, 1);
            }
        }

        // タイマー更新
        if (this.magnetTimer > 0) this.magnetTimer--;
        if (this.invulnerableTimer > 0) this.invulnerableTimer--;

        // ダッシュ処理
        if (this.isDashing) {
            this.dashTimer--;
            this.vy = 0; // 空中維持
            if (this.dashTimer <= 0) {
                this.isDashing = false;
            }
        } else {
            // 重力
            this.vy += GRAVITY;
            this.y += this.vy;
        }

        // スライドタイマー
        if (this.isSliding) {
            this.slideTimer--;
            if (this.slideTimer <= 0) {
                this.stopSlide();
            }
        }

        // プラットフォーム・床との衝突判定
        this.isGrounded = false;
        const footY = this.y + this.height;

        for (const plat of platforms) {
            if (
                this.x + this.width > plat.x &&
                this.x < plat.x + plat.width &&
                footY >= plat.y &&
                footY - this.vy <= plat.y + 16 &&
                this.vy >= 0
            ) {
                this.y = plat.y - this.height;
                this.vy = 0;
                this.isGrounded = true;
                this.jumpCount = 0;
                break;
            }
        }

        this.runCycle++;
    }

    draw(ctx, isOverdrive) {
        // 残像の描画
        this.afterimages.forEach(img => {
            ctx.save();
            ctx.globalAlpha = img.alpha * 0.6;
            ctx.fillStyle = img.isDashing ? '#ffe600' : (isOverdrive ? '#ff007f' : '#00f0ff');
            ctx.shadowColor = ctx.fillStyle;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.roundRect(img.x, img.y, img.width, img.height, 6);
            ctx.fill();
            ctx.restore();
        });

        ctx.save();

        // 無敵時間時の点滅
        if (this.invulnerableTimer > 0 && Math.floor(this.invulnerableTimer / 3) % 2 === 0) {
            ctx.globalAlpha = 0.4;
        }

        // シールド描画
        if (this.hasShield) {
            ctx.save();
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 15;
            ctx.beginPath();
            const cx = this.x + this.width / 2;
            const cy = this.y + this.height / 2;
            ctx.arc(cx, cy, Math.max(this.width, this.height) * 0.75, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // マグネットエフェクト
        if (this.magnetTimer > 0) {
            ctx.save();
            ctx.strokeStyle = '#ff00ea';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, 80, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // プレイヤー本体の描画（サイバースーツのスタイリッシュなシルエット）
        const glowColor = isOverdrive ? '#ffe600' : (this.isDashing ? '#ffe600' : '#00f0ff');
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 16;

        if (this.isSliding) {
            // スライディング姿勢
            // メインボディ
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.roundRect(this.x, this.y + 4, this.width + 16, this.height - 4, 8);
            ctx.fill();

            // ネオンライン
            ctx.fillStyle = glowColor;
            ctx.fillRect(this.x + 4, this.y + 8, this.width + 8, 4);

            // バイザー
            ctx.fillStyle = '#ff007f';
            ctx.beginPath();
            ctx.roundRect(this.x + this.width + 6, this.y + 6, 8, 8, 2);
            ctx.fill();

            // スライディングの火花エフェクト
            ctx.fillStyle = '#ffe600';
            ctx.fillRect(this.x - 10 + Math.random() * 8, this.y + this.height - 4, 6, 3);
        } else {
            // 立位 / ジャンプ / 走行姿勢
            // 頭部（ヘルメット＆ネオンバイザー）
            const headY = this.y;
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.roundRect(this.x + 6, headY, 22, 18, 5);
            ctx.fill();

            // バイザー
            ctx.fillStyle = isOverdrive ? '#ffe600' : '#00f0ff';
            ctx.beginPath();
            ctx.roundRect(this.x + 16, headY + 5, 13, 6, 2);
            ctx.fill();

            // 胴体
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.roundRect(this.x + 4, headY + 18, 26, 22, 4);
            ctx.fill();

            // ネオンコア
            ctx.fillStyle = glowColor;
            ctx.beginPath();
            ctx.arc(this.x + 18, headY + 28, 4, 0, Math.PI * 2);
            ctx.fill();

            // 脚部アニメーション
            const legOffset = this.isGrounded ? Math.sin(this.runCycle * 0.35) * 8 : -4;
            ctx.fillStyle = '#1e293b';
            // 前脚
            ctx.fillRect(this.x + 8 + legOffset, headY + 40, 8, 16);
            // 後脚
            ctx.fillRect(this.x + 18 - legOffset, headY + 40, 8, 16);

            // 脚のネオンストライプ
            ctx.fillStyle = glowColor;
            ctx.fillRect(this.x + 8 + legOffset, headY + 48, 8, 2);
            ctx.fillRect(this.x + 18 - legOffset, headY + 48, 8, 2);

            // ジェットパックの噴射（ジャンプ中 / ダッシュ中）
            if (!this.isGrounded || this.isDashing) {
                ctx.fillStyle = '#ff007f';
                ctx.beginPath();
                ctx.moveTo(this.x, headY + 22);
                ctx.lineTo(this.x - 12 - (this.isDashing ? 14 : 0), headY + 26);
                ctx.lineTo(this.x, headY + 30);
                ctx.fill();
            }
        }

        ctx.restore();
    }
}

// ==========================================
// 3. Obstacles, Pickups & Scenery
// ==========================================
class Platform {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    draw(ctx) {
        ctx.save();
        // 天面のネオンレール
        ctx.fillStyle = '#00f0ff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 10;
        ctx.fillRect(this.x, this.y, this.width, 4);

        // プラットフォーム本体（ビル屋上風）
        ctx.fillStyle = '#0c1020';
        ctx.shadowBlur = 0;
        ctx.fillRect(this.x, this.y + 4, this.width, this.height);

        // ビルの窓やグリッド
        ctx.strokeStyle = 'rgba(64, 120, 255, 0.2)';
        ctx.lineWidth = 1;
        for (let gx = this.x + 20; gx < this.x + this.width; gx += 40) {
            ctx.beginPath();
            ctx.moveTo(gx, this.y + 4);
            ctx.lineTo(gx, this.y + this.height);
            ctx.stroke();
        }
        ctx.restore();
    }
}

class Obstacle {
    constructor(type, x, y, width, height, extra = {}) {
        this.type = type; // 'SPIKE', 'LASER', 'DRONE', 'SPEEDGATE'
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.extra = extra;
        this.destroyed = false;
        this.cycle = Math.random() * 10;
    }

    update(speed) {
        this.x -= speed;
        this.cycle += 0.08;

        if (this.type === 'DRONE') {
            this.y += Math.sin(this.cycle) * 1.5;
        }
    }

    draw(ctx) {
        if (this.destroyed) return;
        ctx.save();

        if (this.type === 'SPIKE') {
            // 低いスパイク / エナジーバリケード
            ctx.fillStyle = '#ff0055';
            ctx.shadowColor = '#ff0055';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y + this.height);
            ctx.lineTo(this.x + this.width / 2, this.y);
            ctx.lineTo(this.x + this.width, this.y + this.height);
            ctx.closePath();
            ctx.fill();
        } else if (this.type === 'LASER') {
            // 頭上の高高度レーザーバリア（スライドでくぐる）
            ctx.strokeStyle = '#ff0055';
            ctx.lineWidth = 6;
            ctx.shadowColor = '#ff0055';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y + 8);
            ctx.lineTo(this.x + this.width, this.y + 8);
            ctx.stroke();

            // 両端のポッド
            ctx.fillStyle = '#ffe600';
            ctx.fillRect(this.x - 4, this.y, 8, 16);
            ctx.fillRect(this.x + this.width - 4, this.y, 8, 16);
        } else if (this.type === 'DRONE') {
            // パトロールセキュリティドローン
            ctx.fillStyle = '#1e1b4b';
            ctx.shadowColor = '#ff007f';
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
            ctx.fill();

            // ドローンの目（監視カメラ）
            ctx.fillStyle = '#ff0055';
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2 - 2, this.y + this.height / 2, 5, 0, Math.PI * 2);
            ctx.fill();

            // ロータープロペラ
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
            ctx.lineWidth = 2;
            const wingW = Math.sin(this.cycle * 4) * (this.width / 2 + 6);
            ctx.beginPath();
            ctx.moveTo(this.x + this.width / 2 - wingW, this.y);
            ctx.lineTo(this.x + this.width / 2 + wingW, this.y);
            ctx.stroke();
        } else if (this.type === 'SPEEDGATE') {
            // 加速リング
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 4;
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.ellipse(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
            ctx.stroke();

            // 内部の光
            ctx.fillStyle = 'rgba(0, 240, 255, 0.2)';
            ctx.fill();
        }

        ctx.restore();
    }
}

class Pickup {
    constructor(type, x, y) {
        this.type = type; // 'ORB', 'SHIELD', 'MAGNET'
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.collected = false;
        this.cycle = Math.random() * 10;
    }

    update(speed, player) {
        this.x -= speed;
        this.cycle += 0.08;

        // マグネット吸引
        if (!this.collected && player.magnetTimer > 0) {
            const dx = (player.x + player.width / 2) - (this.x + this.width / 2);
            const dy = (player.y + player.height / 2) - (this.y + this.height / 2);
            const dist = Math.hypot(dx, dy);
            if (dist < 260) {
                this.x += (dx / dist) * 12;
                this.y += (dy / dist) * 12;
            }
        }
    }

    draw(ctx) {
        if (this.collected) return;
        ctx.save();
        const floatY = this.y + Math.sin(this.cycle) * 4;

        if (this.type === 'ORB') {
            ctx.fillStyle = '#00f0ff';
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(this.x + 10, floatY + 10, 8, 0, Math.PI * 2);
            ctx.fill();

            // コア
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(this.x + 10, floatY + 10, 4, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === 'SHIELD') {
            ctx.fillStyle = '#38bdf8';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 15;
            ctx.font = '20px sans-serif';
            ctx.fillText('🛡️', this.x, floatY + 18);
        } else if (this.type === 'MAGNET') {
            ctx.fillStyle = '#f43f5e';
            ctx.shadowColor = '#f43f5e';
            ctx.shadowBlur = 15;
            ctx.font = '20px sans-serif';
            ctx.fillText('🧲', this.x, floatY + 18);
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

    draw(ctx) {
        const alpha = Math.max(0, this.life / this.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.restore();
    }
}

// ==========================================
// 4. Main Game Engine
// ==========================================
class RunnerGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.sound = new SoundController();
        this.player = new Player();

        // UI 要素
        this.ui = {
            dist: document.getElementById('dist-label'),
            score: document.getElementById('score-label'),
            orbs: document.getElementById('orbs-label'),
            overdriveBar: document.getElementById('overdrive-bar'),
            overdriveStatus: document.getElementById('overdrive-status'),
            dashBar: document.getElementById('dash-bar'),
            dashStatus: document.getElementById('dash-status'),
            startOverlay: document.getElementById('start-overlay'),
            pauseOverlay: document.getElementById('pause-overlay'),
            gameoverOverlay: document.getElementById('gameover-overlay'),
            startBestDist: document.getElementById('start-best-dist'),
            startHighScore: document.getElementById('start-high-score'),
            resDist: document.getElementById('res-dist'),
            resScore: document.getElementById('res-score'),
            resOrbs: document.getElementById('res-orbs'),
            resCombo: document.getElementById('res-combo'),
            newRecordBadge: document.getElementById('new-record-badge'),
            soundBtn: document.getElementById('sound-btn'),
            pauseBtn: document.getElementById('pause-btn')
        };

        // ゲーム状態
        this.state = 'START'; // 'START', 'PLAYING', 'PAUSED', 'GAMEOVER'
        this.speed = 7.5;
        this.baseSpeed = 7.5;
        this.distance = 0;
        this.score = 0;
        this.orbs = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.overdriveMeter = 0; // 0 - 100
        this.isOverdrive = false;
        this.overdriveTimer = 0;

        // ゲームオブジェクト
        this.platforms = [];
        this.obstacles = [];
        this.pickups = [];
        this.particles = [];
        this.bgBuildings = [];

        // 背景初期化
        this.initBackground();

        // ハイスコア読み込み
        this.highScore = parseInt(localStorage.getItem('neon_runner_high_score') || '0', 10);
        this.bestDistance = parseInt(localStorage.getItem('neon_runner_best_dist') || '0', 10);
        this.updateStartScores();

        // イベントリスナー設定
        this.setupEventListeners();

        // ゲームループ開始
        this.lastTime = performance.now();
        requestAnimationFrame(this.loop.bind(this));
    }

    initBackground() {
        this.bgBuildings = [];
        for (let i = 0; i < 15; i++) {
            this.bgBuildings.push({
                x: i * 80 + Math.random() * 40,
                width: 50 + Math.random() * 70,
                height: 140 + Math.random() * 220,
                layer: Math.random() > 0.5 ? 1 : 2, // 1: 遠景, 2: 中景
                color: Math.random() > 0.5 ? '#111827' : '#1e1b4b',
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
        this.speed = this.baseSpeed;
        this.distance = 0;
        this.score = 0;
        this.orbs = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.overdriveMeter = 0;
        this.isOverdrive = false;
        this.overdriveTimer = 0;

        this.player.reset();
        this.platforms = [
            new Platform(0, GROUND_Y, CANVAS_WIDTH + 200, CANVAS_HEIGHT - GROUND_Y)
        ];
        this.obstacles = [];
        this.pickups = [];
        this.particles = [];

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

    gameOver() {
        this.state = 'GAMEOVER';
        this.sound.stopBgm();
        this.sound.playCrash();

        // 記録の保存
        let isNewRecord = false;
        const currentDist = Math.floor(this.distance);
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('neon_runner_high_score', this.highScore);
            isNewRecord = true;
        }
        if (currentDist > this.bestDistance) {
            this.bestDistance = currentDist;
            localStorage.setItem('neon_runner_best_dist', this.bestDistance);
            isNewRecord = true;
        }

        // リザルトモーダル更新
        this.ui.resDist.textContent = `${currentDist} m`;
        this.ui.resScore.textContent = this.score.toLocaleString();
        this.ui.resOrbs.textContent = this.orbs;
        this.ui.resCombo.textContent = `${this.maxCombo}x`;
        this.ui.newRecordBadge.style.display = isNewRecord ? 'block' : 'none';

        this.ui.gameoverOverlay.classList.add('active');
    }

    triggerOverdrive() {
        this.isOverdrive = true;
        this.overdriveTimer = 360; // 約6秒間
        this.overdriveMeter = 100;
        this.sound.playOverdrive();

        // 画面全体に爆発パーティクル
        for (let i = 0; i < 40; i++) {
            this.particles.push(new Particle(
                CANVAS_WIDTH * Math.random(),
                CANVAS_HEIGHT * Math.random(),
                (Math.random() - 0.5) * 8,
                (Math.random() - 0.5) * 8,
                '#ffe600',
                4 + Math.random() * 4,
                30
            ));
        }
    }

    spawnLevelObjects() {
        // 直近のプラットフォームの右端を確認
        const lastPlat = this.platforms[this.platforms.length - 1];
        if (lastPlat && lastPlat.x + lastPlat.width < CANVAS_WIDTH + 300) {
            // 新しいプラットフォーム生成
            const gap = Math.random() > 0.35 ? 120 + Math.random() * 100 : 0;
            const newX = lastPlat.x + lastPlat.width + gap;
            const newW = 400 + Math.random() * 600;
            const newY = GROUND_Y; // 高低差バリエーションも可能
            this.platforms.push(new Platform(newX, newY, newW, CANVAS_HEIGHT - newY));

            // プラットフォーム上に障害物とアイテムを配置
            const numSpawns = Math.floor(newW / 220);
            for (let i = 1; i <= numSpawns; i++) {
                const spawnX = newX + i * 200 + (Math.random() * 40 - 20);
                const roll = Math.random();

                if (roll < 0.35) {
                    // スパイク / バリケード（ジャンプ回避）
                    this.obstacles.push(new Obstacle('SPIKE', spawnX, newY - 32, 32, 32));
                } else if (roll < 0.6) {
                    // 高度レーザー（スライド回避）
                    this.obstacles.push(new Obstacle('LASER', spawnX, newY - 72, 70, 24));
                } else if (roll < 0.8) {
                    // セキュリティドローン（踏みつけ or ダッシュ破壊）
                    this.obstacles.push(new Obstacle('DRONE', spawnX, newY - 60 - Math.random() * 30, 36, 36));
                } else {
                    // 加速ゲート
                    this.obstacles.push(new Obstacle('SPEEDGATE', spawnX, newY - 80, 48, 80));
                }

                // オーブの列
                if (Math.random() > 0.4) {
                    for (let k = 0; k < 3; k++) {
                        this.pickups.push(new Pickup('ORB', spawnX + 80 + k * 28, newY - 45));
                    }
                }
            }

            // たまにシールドやマグネットを配置
            if (Math.random() < 0.25) {
                const itemType = Math.random() > 0.5 ? 'SHIELD' : 'MAGNET';
                this.pickups.push(new Pickup(itemType, newX + 100, newY - 90));
            }
        }
    }

    update() {
        if (this.state !== 'PLAYING') return;

        // 速度と走破距離の更新（徐々に加速）
        this.speed = Math.min(18, this.baseSpeed + (this.distance / 400) + (this.isOverdrive ? 4.5 : 0));
        this.distance += this.speed * 0.04;
        this.score += Math.floor(this.speed * 0.5 * (this.isOverdrive ? 2 : 1));

        // オーバードライブ処理
        if (this.isOverdrive) {
            this.overdriveTimer--;
            this.overdriveMeter = (this.overdriveTimer / 360) * 100;
            if (this.overdriveTimer <= 0) {
                this.isOverdrive = false;
                this.overdriveMeter = 0;
            }
        }

        // プレイヤー更新
        this.player.update(this.platforms, this.sound);

        // 落下判定
        if (this.player.y > CANVAS_HEIGHT + 50) {
            this.gameOver();
            return;
        }

        // プラットフォーム生成と更新
        this.spawnLevelObjects();

        for (let i = this.platforms.length - 1; i >= 0; i--) {
            this.platforms[i].x -= this.speed;
            if (this.platforms[i].x + this.platforms[i].width < -100) {
                this.platforms.splice(i, 1);
            }
        }

        // 障害物更新と当たり判定
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obs = this.obstacles[i];
            obs.update(this.speed);

            if (!obs.destroyed) {
                // 当たり判定
                const hit = (
                    this.player.x + this.player.width > obs.x &&
                    this.player.x < obs.x + obs.width &&
                    this.player.y + this.player.height > obs.y &&
                    this.player.y < obs.y + obs.height
                );

                if (hit) {
                    if (obs.type === 'SPEEDGATE') {
                        // 加速リング通過
                        obs.destroyed = true;
                        this.score += 500;
                        this.sound.playOrb(2.0);
                        for (let p = 0; p < 15; p++) {
                            this.particles.push(new Particle(obs.x + 24, obs.y + 40, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, '#00f0ff', 4, 25));
                        }
                    } else if (this.isOverdrive || this.player.isDashing) {
                        // オーバードライブ中またはダッシュ中は粉砕！
                        obs.destroyed = true;
                        this.score += 300;
                        this.sound.playDestroy();
                        for (let p = 0; p < 20; p++) {
                            this.particles.push(new Particle(obs.x + obs.width / 2, obs.y + obs.height / 2, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, '#ff0055', 5, 30));
                        }
                    } else if (obs.type === 'DRONE' && this.player.vy > 0 && this.player.y + this.player.height - this.player.vy <= obs.y + 20) {
                        // 上からドローンを踏みつけ！
                        obs.destroyed = true;
                        this.player.vy = -14; // スーパージャンプ
                        this.player.jumpCount = 1;
                        this.score += 400;
                        this.combo++;
                        this.maxCombo = Math.max(this.maxCombo, this.combo);
                        this.sound.playDestroy();
                        for (let p = 0; p < 15; p++) {
                            this.particles.push(new Particle(obs.x + 18, obs.y + 18, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, '#ff007f', 4, 25));
                        }
                    } else if (this.player.invulnerableTimer <= 0) {
                        // 衝突ミス
                        if (this.player.hasShield) {
                            // シールドで耐える
                            this.player.hasShield = false;
                            this.player.invulnerableTimer = 60; // 1秒無敵
                            obs.destroyed = true;
                            this.combo = 0;
                            this.sound.playDestroy();
                        } else {
                            this.gameOver();
                            return;
                        }
                    }
                }
            }

            if (obs.x < -100) {
                this.obstacles.splice(i, 1);
            }
        }

        // アイテム更新と取得判定
        for (let i = this.pickups.length - 1; i >= 0; i--) {
            const pick = this.pickups[i];
            pick.update(this.speed, this.player);

            if (!pick.collected) {
                const hit = (
                    this.player.x + this.player.width > pick.x &&
                    this.player.x < pick.x + pick.width &&
                    this.player.y + this.player.height > pick.y &&
                    this.player.y < pick.y + pick.height
                );

                if (hit) {
                    pick.collected = true;
                    if (pick.type === 'ORB') {
                        this.orbs++;
                        this.combo++;
                        this.maxCombo = Math.max(this.maxCombo, this.combo);
                        this.score += 100 * (this.isOverdrive ? 2 : 1);
                        this.sound.playOrb(1 + (this.combo % 10) * 0.1);

                        // オーバードライブゲージ加算
                        if (!this.isOverdrive) {
                            this.overdriveMeter = Math.min(100, this.overdriveMeter + 8);
                            if (this.overdriveMeter >= 100) {
                                this.triggerOverdrive();
                            }
                        }
                    } else if (pick.type === 'SHIELD') {
                        this.player.hasShield = true;
                        this.sound.playOrb(1.5);
                    } else if (pick.type === 'MAGNET') {
                        this.player.magnetTimer = 480; // 8秒間
                        this.sound.playOrb(1.8);
                    }

                    // パーティクル
                    for (let p = 0; p < 8; p++) {
                        this.particles.push(new Particle(pick.x + 10, pick.y + 10, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, '#00f0ff', 3, 20));
                    }
                }
            }

            if (pick.x < -100) {
                this.pickups.splice(i, 1);
            }
        }

        // パーティクル更新
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (this.particles[i].life <= 0) {
                this.particles.splice(i, 1);
            }
        }

        // 背景ビル群のパララックス移動
        this.bgBuildings.forEach(b => {
            const parallax = b.layer === 1 ? 0.2 : 0.5;
            b.x -= this.speed * parallax;
            if (b.x + b.width < -50) {
                b.x = CANVAS_WIDTH + Math.random() * 80;
            }
        });

        // UI表示の更新
        this.updateHUD();
    }

    updateHUD() {
        this.ui.dist.innerHTML = `${Math.floor(this.distance)}<small>m</small>`;
        this.ui.score.textContent = this.score.toLocaleString();
        this.ui.orbs.textContent = this.orbs;

        // オーバードライブバー
        this.ui.overdriveBar.style.width = `${this.overdriveMeter}%`;
        if (this.isOverdrive) {
            this.ui.overdriveStatus.textContent = 'ACTIVE!';
            this.ui.overdriveStatus.className = 'badge active';
        } else {
            this.ui.overdriveStatus.textContent = `${Math.floor(this.overdriveMeter)}%`;
            this.ui.overdriveStatus.className = 'badge';
        }

        // ダッシュバー
        const dashRatio = Math.max(0, 1 - (this.player.dashCooldown / 90));
        this.ui.dashBar.style.width = `${dashRatio * 100}%`;
        if (this.player.dashCooldown <= 0) {
            this.ui.dashStatus.textContent = 'READY';
            this.ui.dashStatus.className = 'dash-ready';
        } else {
            this.ui.dashStatus.textContent = 'RELOAD';
            this.ui.dashStatus.className = 'dash-cooldown';
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // 1. 背景空・グラデーション
        const skyGrad = this.ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
        skyGrad.addColorStop(0, '#050711');
        skyGrad.addColorStop(0.6, '#0f172a');
        skyGrad.addColorStop(1, '#1e1b4b');
        this.ctx.fillStyle = skyGrad;
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // 2. 巨大な月 / サイバーサン
        this.ctx.save();
        const sunGrad = this.ctx.createRadialGradient(CANVAS_WIDTH * 0.75, 120, 10, CANVAS_WIDTH * 0.75, 120, 80);
        sunGrad.addColorStop(0, 'rgba(255, 0, 127, 0.8)');
        sunGrad.addColorStop(0.5, 'rgba(0, 240, 255, 0.3)');
        sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        this.ctx.fillStyle = sunGrad;
        this.ctx.beginPath();
        this.ctx.arc(CANVAS_WIDTH * 0.75, 120, 80, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();

        // 3. 背景ビル群（パララックス）
        this.bgBuildings.forEach(b => {
            this.ctx.save();
            this.ctx.fillStyle = b.color;
            this.ctx.fillRect(b.x, CANVAS_HEIGHT - b.height, b.width, b.height);

            // ビルのネオン窓
            this.ctx.fillStyle = b.neonColor;
            this.ctx.globalAlpha = 0.35;
            for (let wy = CANVAS_HEIGHT - b.height + 15; wy < CANVAS_HEIGHT - 30; wy += 25) {
                for (let wx = b.x + 8; wx < b.x + b.width - 8; wx += 14) {
                    this.ctx.fillRect(wx, wy, 6, 12);
                }
            }
            this.ctx.restore();
        });

        // 4. プラットフォーム描画
        this.platforms.forEach(plat => plat.draw(this.ctx));

        // 5. 障害物描画
        this.obstacles.forEach(obs => obs.draw(this.ctx));

        // 6. アイテム描画
        this.pickups.forEach(pick => pick.draw(this.ctx));

        // 7. プレイヤー描画
        this.player.draw(this.ctx, this.isOverdrive);

        // 8. パーティクル描画
        this.particles.forEach(p => p.draw(this.ctx));

        // 9. オーバードライブ・スピードライン演出
        if (this.isOverdrive || this.speed > 13) {
            this.ctx.save();
            this.ctx.strokeStyle = this.isOverdrive ? 'rgba(255, 230, 0, 0.4)' : 'rgba(0, 240, 255, 0.25)';
            this.ctx.lineWidth = 2;
            for (let i = 0; i < 8; i++) {
                const lineY = Math.random() * CANVAS_HEIGHT;
                const lineLen = 100 + Math.random() * 200;
                const lineX = CANVAS_WIDTH - Math.random() * 400;
                this.ctx.beginPath();
                this.ctx.moveTo(lineX, lineY);
                this.ctx.lineTo(lineX - lineLen, lineY);
                this.ctx.stroke();
            }
            this.ctx.restore();
        }
    }

    loop(currentTime) {
        requestAnimationFrame(this.loop.bind(this));
        this.update();
        this.draw();
    }

    setupEventListeners() {
        // キーボード操作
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

            if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'Space') {
                this.player.jump(this.sound);
                e.preventDefault();
            } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
                this.player.slide(this.sound);
                e.preventDefault();
            } else if (e.code === 'KeyD' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
                this.player.dash(this.sound);
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            if (this.state !== 'PLAYING') return;
            if (e.code === 'KeyS' || e.code === 'ArrowDown') {
                this.player.stopSlide();
            }
        });

        // モバイル・タッチボタン操作
        const jumpBtn = document.getElementById('btn-jump');
        const slideBtn = document.getElementById('btn-slide');
        const dashBtn = document.getElementById('btn-dash');

        if (jumpBtn) {
            jumpBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                if (this.state === 'PLAYING') this.player.jump(this.sound);
            });
            jumpBtn.addEventListener('mousedown', (e) => {
                if (this.state === 'PLAYING') this.player.jump(this.sound);
            });
        }

        if (slideBtn) {
            slideBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                if (this.state === 'PLAYING') this.player.slide(this.sound);
            });
            slideBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                if (this.state === 'PLAYING') this.player.stopSlide();
            });
            slideBtn.addEventListener('mousedown', () => {
                if (this.state === 'PLAYING') this.player.slide(this.sound);
            });
            slideBtn.addEventListener('mouseup', () => {
                if (this.state === 'PLAYING') this.player.stopSlide();
            });
        }

        if (dashBtn) {
            dashBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                if (this.state === 'PLAYING') this.player.dash(this.sound);
            });
            dashBtn.addEventListener('mousedown', () => {
                if (this.state === 'PLAYING') this.player.dash(this.sound);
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
    new RunnerGame();
});
