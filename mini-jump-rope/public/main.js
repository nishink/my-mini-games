/**
 * NEON BEAT SKIPPER - mini-jump-rope (070)
 * Beat-Synced 3D-Perspective Jump Rope Rhythm Action
 */

const STORAGE_KEY = 'mini_jump_rope_save_v1';

class SoundController {
    constructor() {
        this.ctx = null;
        this.enabled = true;
    }

    init() {
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AC();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    playTone(f1, f2, dur, type = 'sine', vol = 0.14) {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f1, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(25, f2), now + dur);
        g.gain.setValueAtTime(vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + dur);
    }

    playBeatKick(beatIdx) {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        // Kick
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.frequency.setValueAtTime(135, now);
        osc.frequency.exponentialRampToValueAtTime(36, now + 0.09);
        g.gain.setValueAtTime(0.24, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.11);

        // Synth bass chord note
        const notes = [130.81, 164.81, 196.0, 146.83];
        const bass = this.ctx.createOscillator();
        const bg = this.ctx.createGain();
        bass.type = 'triangle';
        bass.frequency.setValueAtTime(notes[beatIdx % notes.length], now);
        bg.gain.setValueAtTime(0.09, now);
        bg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        bass.connect(bg); bg.connect(this.ctx.destination);
        bass.start(now); bass.stop(now + 0.2);
    }

    playRopeWhoosh() {
        this.playTone(320, 140, 0.07, 'sine', 0.05);
    }

    playJump() {
        this.playTone(280, 560, 0.09, 'triangle', 0.11);
    }

    playJudge(type) {
        if (type === 'PERFECT') this.playTone(880, 1320, 0.12, 'triangle', 0.14);
        else if (type === 'GREAT') this.playTone(660, 990, 0.1, 'triangle', 0.11);
        else this.playTone(520, 660, 0.08, 'sine', 0.09);
    }

    playMiss() {
        this.playTone(210, 65, 0.3, 'sawtooth', 0.2);
    }

    playStar() {
        this.playTone(1046.5, 1567.98, 0.2, 'sine', 0.16);
    }
}

class JumpRopeGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.W = this.canvas.width;
        this.H = this.canvas.height;
        this.sound = new SoundController();
        this.state = 'START';
        this.save = this.loadSave();

        this.ui = {
            skipsLabel: document.getElementById('skips-label'),
            scoreLabel: document.getElementById('score-label'),
            comboLabel: document.getElementById('combo-label'),
            bpmLabel: document.getElementById('bpm-label'),
            hpLabel: document.getElementById('hp-label'),
            startBestSkips: document.getElementById('start-best-skips'),
            startHighScore: document.getElementById('start-high-score'),
            startOverlay: document.getElementById('start-overlay'),
            pauseOverlay: document.getElementById('pause-overlay'),
            gameoverOverlay: document.getElementById('gameover-overlay'),
            resSkips: document.getElementById('res-skips'),
            resCombo: document.getElementById('res-combo'),
            resBpm: document.getElementById('res-bpm'),
            resScore: document.getElementById('res-score'),
            newRecordBadge: document.getElementById('new-record-badge'),
            soundBtn: document.getElementById('sound-btn'),
            pauseBtn: document.getElementById('pause-btn')
        };

        this.resetGame();
        this.updateSaveUI();
        this.bindEvents();
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }

    loadSave() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) return JSON.parse(raw);
        } catch (e) {}
        return { bestSkips: 0, highScore: 0 };
    }

    writeSave() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.save));
        } catch (e) {}
    }

    updateSaveUI() {
        this.ui.startBestSkips.textContent = this.save.bestSkips;
        this.ui.startHighScore.textContent = this.save.highScore.toLocaleString();
    }

    resetGame() {
        this.skips = 0;
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.hp = 3;
        this.bpm = 96;
        this.fever = 0; // 0..100
        this.feverActive = false;
        this.feverTimer = 0;

        this.ropeAngle = 0; // 0=top, PI=bottom sweep
        this.spinDir = 1;
        this.doubleDutch = false;
        this.gimmickLeft = 0;
        this.bannerText = '';
        this.bannerTimer = 0;
        this.beatCount = 0;

        this.jump = {
            active: false,
            progress: 0,
            duration: 0.34,
            height: 0,
            buffer: 0
        };

        this.star = null; // { y, phase }
        this.invuln = 0;
        this.shake = 0;
        this.particles = [];
        this.floatTexts = [];
        this.updateHUD();
    }

    startGame() {
        this.sound.init();
        this.resetGame();
        this.state = 'PLAYING';
        this.ui.startOverlay.classList.remove('active');
        this.ui.pauseOverlay.classList.remove('active');
        this.ui.gameoverOverlay.classList.remove('active');
    }

    togglePause() {
        if (this.state === 'PLAYING') {
            this.state = 'PAUSED';
            this.ui.pauseOverlay.classList.add('active');
        } else if (this.state === 'PAUSED') {
            this.state = 'PLAYING';
            this.ui.pauseOverlay.classList.remove('active');
        }
    }

    triggerJump() {
        if (this.state !== 'PLAYING') return;
        if (!this.jump.active) {
            this.jump.active = true;
            this.jump.progress = 0;
            const beatSec = 60 / this.bpm;
            this.jump.duration = Math.min(0.38, beatSec * (this.doubleDutch ? 0.44 : 0.66));
            this.sound.playJump();
            this.spawnParticles(this.W / 2, 395, '#22d3ee', 8, 2.8);
        } else {
            this.jump.buffer = 0.14;
        }
    }

    spawnParticles(x, y, color, count = 10, speed = 3) {
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = (0.3 + Math.random() * 0.7) * speed;
            this.particles.push({
                x, y,
                vx: Math.cos(a) * s,
                vy: Math.sin(a) * s,
                life: 0.4 + Math.random() * 0.25,
                maxLife: 0.65,
                color,
                size: 2.5 + Math.random() * 3
            });
        }
    }

    addFloatText(x, y, text, color) {
        this.floatTexts.push({ x, y, text, color, life: 0.85 });
    }

    normalizeAngle(a) {
        const twoPi = Math.PI * 2;
        return ((a % twoPi) + twoPi) % twoPi;
    }

    crossedTarget(prevA, nextA, target, dir) {
        const p = this.normalizeAngle(prevA - target);
        const n = this.normalizeAngle(nextA - target);
        if (dir > 0) {
            return p > Math.PI && n <= Math.PI;
        } else {
            return p < Math.PI && n >= Math.PI;
        }
    }

    onRopeSweep() {
        const groundY = 395;
        if (this.jump.active && this.jump.height >= 22) {
            this.skips++;
            this.combo++;
            if (this.combo > this.maxCombo) this.maxCombo = this.combo;

            const err = Math.abs(this.jump.progress - 0.5);
            let judge = 'GOOD';
            let pts = 60;
            let color = '#22d3ee';
            let feverGain = 5;

            if (err < 0.16) {
                judge = 'PERFECT!';
                pts = 150;
                color = '#a3e635';
                feverGain = 14;
            } else if (err < 0.30) {
                judge = 'GREAT!';
                pts = 100;
                color = '#facc15';
                feverGain = 9;
            }

            const feverMult = this.feverActive ? 2 : 1;
            const comboMult = 1 + Math.min(3.0, Math.floor(this.combo / 5) * 0.25);
            const gained = Math.round(pts * comboMult * feverMult);
            this.score += gained;
            this.sound.playJudge(judge.replace('!', ''));
            this.addFloatText(this.W / 2, groundY - 125, `${judge} +${gained}`, color);
            this.spawnParticles(this.W / 2, groundY, color, 10, 3.5);

            if (!this.feverActive) {
                this.fever = Math.min(100, this.fever + feverGain);
                if (this.fever >= 100) {
                    this.feverActive = true;
                    this.feverTimer = 7.0;
                    this.bannerText = '🔥 FEVER x2! 🔥';
                    this.bannerTimer = 2.0;
                }
            }

            // Star pickup on strong jump
            if (this.star && this.jump.height >= 55 && err < 0.22) {
                this.score += 500;
                if (this.hp < 3) this.hp++;
                this.sound.playStar();
                this.addFloatText(this.W / 2, groundY - 165, 'STAR BONUS +500!', '#facc15');
                this.spawnParticles(this.W / 2, groundY - 135, '#facc15', 20, 4.5);
                this.star = null;
            }

            // Escalation & Gimmicks
            if (this.skips % 5 === 0 && this.bpm < 185) {
                this.bpm = Math.min(185, this.bpm + (this.bpm < 140 ? 6 : 4));
            }

            if (this.gimmickLeft > 0) {
                this.gimmickLeft--;
                if (this.gimmickLeft === 0) {
                    this.doubleDutch = false;
                }
            } else if (this.skips >= 10 && this.skips % 12 === 0) {
                if (Math.random() < 0.5) {
                    this.spinDir *= -1;
                    this.bannerText = '🔄 REVERSE SWING!';
                    this.bannerTimer = 1.8;
                } else {
                    this.doubleDutch = true;
                    this.gimmickLeft = 8;
                    this.bannerText = '⚡ DOUBLE DUTCH! (x2 ROPE)';
                    this.bannerTimer = 2.0;
                }
            }

            if (!this.star && this.skips % 9 === 0) {
                this.star = { y: groundY - 135, phase: 0 };
            }
        } else if (this.invuln <= 0) {
            this.hp--;
            this.combo = 0;
            this.fever = Math.max(0, this.fever - 30);
            this.feverActive = false;
            this.invuln = 0.7;
            this.shake = 14;
            this.sound.playMiss();
            this.addFloatText(this.W / 2, groundY - 90, 'TRIPPED!', '#f43f5e');
            this.spawnParticles(this.W / 2, groundY, '#f43f5e', 18, 4);

            if (this.hp <= 0) {
                this.endGame();
            }
        }
    }

    endGame() {
        this.state = 'GAMEOVER';
        let isNew = false;
        if (this.skips > this.save.bestSkips) {
            this.save.bestSkips = this.skips;
            isNew = true;
        }
        if (this.score > this.save.highScore) {
            this.save.highScore = this.score;
            isNew = true;
        }
        this.writeSave();
        this.updateSaveUI();

        this.ui.resSkips.textContent = this.skips;
        this.ui.resCombo.textContent = this.maxCombo;
        this.ui.resBpm.textContent = this.bpm;
        this.ui.resScore.textContent = this.score.toLocaleString();
        this.ui.newRecordBadge.style.display = isNew ? 'block' : 'none';
        this.ui.gameoverOverlay.classList.add('active');
    }

    update(dt) {
        if (this.state !== 'PLAYING') return;
        const sec = dt / 1000;
        const dtScale = Math.min(dt / 16.6667, 2.2);

        if (this.shake > 0) this.shake = Math.max(0, this.shake - 0.65 * dtScale);
        if (this.invuln > 0) this.invuln -= sec;
        if (this.bannerTimer > 0) this.bannerTimer -= sec;
        if (this.star) this.star.phase += sec * 4;

        if (this.feverActive) {
            this.feverTimer -= sec;
            this.fever = Math.max(0, (this.feverTimer / 7.0) * 100);
            if (this.feverTimer <= 0) {
                this.feverActive = false;
                this.fever = 0;
            }
        }

        // Jump update
        if (this.jump.buffer > 0) this.jump.buffer -= sec;
        if (this.jump.active) {
            this.jump.progress += sec / this.jump.duration;
            if (this.jump.progress >= 1) {
                this.jump.active = false;
                this.jump.progress = 0;
                this.jump.height = 0;
                if (this.jump.buffer > 0) {
                    this.jump.buffer = 0;
                    this.triggerJump();
                }
            } else {
                const t = this.jump.progress;
                this.jump.height = 4 * 96 * t * (1 - t);
            }
        }

        // Rope rotation synced to BPM
        const omega = (this.bpm / 60) * Math.PI * 2;
        const prevAngle = this.ropeAngle;
        const nextAngle = prevAngle + this.spinDir * omega * sec;
        this.ropeAngle = this.normalizeAngle(nextAngle);

        // Beat sound at top (0)
        if (this.crossedTarget(prevAngle, nextAngle, 0, this.spinDir)) {
            this.beatCount++;
            this.sound.playBeatKick(this.beatCount);
        }

        // Whoosh sound before bottom
        if (this.crossedTarget(prevAngle, nextAngle, Math.PI * 0.65, this.spinDir)) {
            this.sound.playRopeWhoosh();
        }

        // Rope 1 sweep at PI
        if (this.crossedTarget(prevAngle, nextAngle, Math.PI, this.spinDir)) {
            this.onRopeSweep();
        }

        // Rope 2 sweep at 0 (offset by PI) when Double Dutch active
        if (this.doubleDutch && this.crossedTarget(prevAngle, nextAngle, 0, this.spinDir)) {
            this.onRopeSweep();
        }

        // Particles & float texts
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const pt = this.particles[i];
            pt.x += pt.vx * dtScale;
            pt.y += pt.vy * dtScale;
            pt.life -= sec;
            if (pt.life <= 0) this.particles.splice(i, 1);
        }
        for (let i = this.floatTexts.length - 1; i >= 0; i--) {
            const ft = this.floatTexts[i];
            ft.y -= 0.9 * dtScale;
            ft.life -= sec;
            if (ft.life <= 0) this.floatTexts.splice(i, 1);
        }

        this.updateHUD();
    }

    updateHUD() {
        this.ui.skipsLabel.textContent = this.skips;
        this.ui.scoreLabel.textContent = this.score.toLocaleString();
        this.ui.comboLabel.textContent = `${this.combo}x`;
        this.ui.bpmLabel.textContent = this.bpm;
        this.ui.hpLabel.textContent = '❤️'.repeat(Math.max(0, this.hp)) || '💔';
    }

    drawRope(angle, color) {
        const ctx = this.ctx;
        const groundY = 395;
        const leftAnchorX = 165;
        const rightAnchorX = this.W - 165;
        const anchorY = groundY - 95;
        const midX = this.W / 2;

        const depth = Math.sin(angle); // +1 front, -1 back
        const midY = (groundY - 115) - Math.cos(angle) * 115;

        ctx.save();
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = depth > 0 ? 18 : 6;
        ctx.lineWidth = depth > 0 ? 6 : 3.5;
        ctx.globalAlpha = depth > 0 ? 1 : 0.55;

        ctx.beginPath();
        ctx.moveTo(leftAnchorX, anchorY);
        ctx.quadraticCurveTo(midX, midY * 2 - anchorY, rightAnchorX, anchorY);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = depth > 0 ? 2 : 1;
        ctx.stroke();
        ctx.restore();
    }

    draw() {
        const ctx = this.ctx;
        ctx.save();
        if (this.shake > 0) {
            ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
        }

        const groundY = 395;
        const t = performance.now() * 0.002;

        // Background
        const bg = ctx.createLinearGradient(0, 0, 0, this.H);
        if (this.feverActive) {
            bg.addColorStop(0, `hsl(${(t * 90) % 360}, 45%, 16%)`);
            bg.addColorStop(1, '#0b061d');
        } else {
            bg.addColorStop(0, '#180c36');
            bg.addColorStop(1, '#090517');
        }
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, this.W, this.H);

        // Floor stage
        ctx.fillStyle = '#150d2e';
        ctx.fillRect(0, groundY, this.W, this.H - groundY);
        ctx.strokeStyle = this.feverActive ? '#a3e635' : '#a855f7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        ctx.lineTo(this.W, groundY);
        ctx.stroke();

        // Fever bar at top
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(240, 22, 400, 12);
        ctx.fillStyle = this.feverActive ? '#a3e635' : '#ec4899';
        ctx.fillRect(240, 22, 400 * (this.fever / 100), 12);
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.strokeRect(240, 22, 400, 12);
        ctx.font = '700 10px "Orbitron", monospace';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.fillText(this.feverActive ? 'FEVER MODE x2!' : `FEVER ${Math.floor(this.fever)}%`, this.W / 2, 16);

        // Beat timing ring at jumper feet!
        const phaseToBottom = this.normalizeAngle(Math.PI - this.ropeAngle) / (Math.PI * 2);
        const beatPulse = this.spinDir > 0 ? phaseToBottom : 1 - phaseToBottom;
        ctx.save();
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(this.W / 2, groundY + 4, 24 + beatPulse * 48, 8 + beatPulse * 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Pylons
        [155, this.W - 175].forEach((px) => {
            ctx.fillStyle = '#2e1065';
            ctx.fillRect(px, groundY - 120, 20, 120);
            ctx.fillStyle = '#22d3ee';
            ctx.beginPath();
            ctx.arc(px + 10, groundY - 95, 7, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw ropes that are BEHIND player first
        const rope1Front = Math.sin(this.ropeAngle) >= 0;
        const rope2Angle = this.normalizeAngle(this.ropeAngle + Math.PI);
        const rope2Front = Math.sin(rope2Angle) >= 0;

        if (!rope1Front) this.drawRope(this.ropeAngle, '#22d3ee');
        if (this.doubleDutch && !rope2Front) this.drawRope(rope2Angle, '#ec4899');

        // Golden Star pickup
        if (this.star) {
            ctx.save();
            ctx.translate(this.W / 2, this.star.y + Math.sin(this.star.phase) * 6);
            ctx.fillStyle = '#facc15';
            ctx.shadowColor = '#facc15';
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.arc(0, 0, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = '900 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('★', 0, 1);
            ctx.restore();
        }

        // Player shadow
        const shadowScale = Math.max(0.4, 1 - this.jump.height / 140);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.ellipse(this.W / 2, groundY + 4, 22 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();

        // Jumper character
        const py = groundY - this.jump.height;
        if (this.invuln <= 0 || Math.floor(performance.now() / 70) % 2 === 0) {
            ctx.save();
            ctx.translate(this.W / 2, py);
            // Legs
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            const legSpread = this.jump.active ? 10 : 6;
            ctx.beginPath();
            ctx.moveTo(-6, -24); ctx.lineTo(-legSpread, -2);
            ctx.moveTo(6, -24); ctx.lineTo(legSpread, -2);
            ctx.stroke();

            // Torso
            ctx.fillStyle = this.feverActive ? '#a3e635' : '#ec4899';
            ctx.beginPath();
            ctx.roundRect(-14, -56, 28, 34, 8);
            ctx.fill();

            // Head & Visor
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath();
            ctx.arc(0, -70, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#22d3ee';
            ctx.fillRect(-9, -74, 18, 7);
            ctx.restore();
        }

        // Draw ropes that are IN FRONT of player
        if (rope1Front) this.drawRope(this.ropeAngle, '#22d3ee');
        if (this.doubleDutch && rope2Front) this.drawRope(rope2Angle, '#ec4899');

        // Gimmick banner
        if (this.bannerTimer > 0) {
            ctx.save();
            ctx.font = '900 22px "Orbitron", monospace';
            ctx.fillStyle = '#facc15';
            ctx.shadowColor = '#facc15';
            ctx.shadowBlur = 14;
            ctx.textAlign = 'center';
            ctx.fillText(this.bannerText, this.W / 2, 110);
            ctx.restore();
        }

        // Particles & float texts
        for (const pt of this.particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        ctx.font = '800 16px "Orbitron", monospace';
        ctx.textAlign = 'center';
        for (const ft of this.floatTexts) {
            ctx.save();
            ctx.globalAlpha = Math.min(1, ft.life * 2);
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.restore();
        }

        ctx.restore();
    }

    loop(now) {
        const dt = Math.min(now - this.lastTime, 50);
        this.lastTime = now;
        this.update(dt);
        this.draw();
        requestAnimationFrame((t) => this.loop(t));
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (['Space', 'ArrowUp'].includes(e.code)) e.preventDefault();
            if (e.code === 'KeyP' || e.code === 'Escape') this.togglePause();

            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
                if (this.state === 'PLAYING') {
                    if (!e.repeat) this.triggerJump();
                } else if (this.state === 'START' || this.state === 'GAMEOVER') {
                    this.startGame();
                }
            }
        });

        this.canvas.addEventListener('mousedown', (e) => {
            e.preventDefault();
            if (this.state === 'PLAYING') this.triggerJump();
        });
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (this.state === 'PLAYING') this.triggerJump();
        });

        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('retry-btn').addEventListener('click', () => this.startGame());
        document.getElementById('resume-btn').addEventListener('click', () => this.togglePause());
        document.getElementById('restart-from-pause-btn').addEventListener('click', () => this.startGame());

        this.ui.pauseBtn.addEventListener('click', () => this.togglePause());
        this.ui.soundBtn.addEventListener('click', () => {
            const on = this.sound.toggle();
            this.ui.soundBtn.textContent = on ? '🔊' : '🔇';
        });
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new JumpRopeGame();
});
