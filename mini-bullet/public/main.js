/**
 * NEON GRAZE HELL - mini-bullet (067)
 * Danmaku Bullet-Hell Graze Survival with Boss Phases & Hyper Pulse
 */

const STORAGE_KEY = 'mini_bullet_save_v1';

class SoundController {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.bgmPlaying = false;
        this.bgmTimer = null;
        this.step = 0;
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
        if (!this.enabled) this.stopBgm();
        else this.startBgm();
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
        const sixteenth = 60 / (152 * 4);
        const bass = [110, 110, 130.81, 146.83, 164.81, 146.83, 130.81, 98];
        const arp = [440, 523.25, 659.25, 880, 659.25, 523.25, 587.33, 783.99];

        if (this.step % 4 === 0) {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.exponentialRampToValueAtTime(34, now + 0.08);
            g.gain.setValueAtTime(0.22, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
            osc.connect(g); g.connect(this.ctx.destination);
            osc.start(now); osc.stop(now + 0.1);
        }

        if (this.step % 2 === 0) {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(bass[Math.floor(this.step / 4) % bass.length], now);
            g.gain.setValueAtTime(0.06, now);
            g.gain.exponentialRampToValueAtTime(0.002, now + sixteenth * 1.7);
            osc.connect(g); g.connect(this.ctx.destination);
            osc.start(now); osc.stop(now + sixteenth * 1.8);
        }

        const leadOsc = this.ctx.createOscillator();
        const leadG = this.ctx.createGain();
        leadOsc.type = 'triangle';
        leadOsc.frequency.setValueAtTime(arp[this.step % arp.length], now);
        leadG.gain.setValueAtTime(0.035, now);
        leadG.gain.exponentialRampToValueAtTime(0.002, now + sixteenth * 0.9);
        leadOsc.connect(leadG); leadG.connect(this.ctx.destination);
        leadOsc.start(now); leadOsc.stop(now + sixteenth);

        this.step = (this.step + 1) % 32;
        this.bgmTimer = setTimeout(() => this.playBgmStep(), sixteenth * 1000);
    }

    playGraze() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400 + Math.random() * 400, now);
        osc.frequency.exponentialRampToValueAtTime(2200, now + 0.045);
        g.gain.setValueAtTime(0.07, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.055);
    }

    playPulse() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(980, now + 0.25);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.55);
        g.gain.setValueAtTime(0.2, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.6);
    }

    playHit() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.35);
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.38);
    }

    playBossBreak() {
        if (!this.enabled) return;
        this.init();
        [440, 554.37, 659.25, 880].forEach((f, idx) => {
            setTimeout(() => {
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(f, now);
                g.gain.setValueAtTime(0.14, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
                osc.connect(g); g.connect(this.ctx.destination);
                osc.start(now); osc.stop(now + 0.22);
            }, idx * 70);
        });
    }
}

class BulletHellGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.sound = new SoundController();

        this.W = this.canvas.width;
        this.H = this.canvas.height;
        this.state = 'START';
        this.save = this.loadSave();

        this.score = 0;
        this.grazeCount = 0;
        this.multiplier = 1.0;
        this.hyper = 100;
        this.wave = 1;
        this.hp = 3;
        this.shake = 0;

        this.player = {
            x: this.W / 2,
            y: this.H - 90,
            hitboxR: 4.5,
            grazeR: 28,
            speed: 5.2,
            focusSpeed: 2.3,
            invuln: 0,
            fireTimer: 0
        };

        this.boss = null;
        this.playerBullets = [];
        this.enemyBullets = [];
        this.gems = [];
        this.particles = [];
        this.pulseWaves = [];
        this.floatTexts = [];

        this.keys = {};
        this.pointer = { active: false, x: this.W / 2, y: this.H - 90 };

        this.ui = {
            scoreLabel: document.getElementById('score-label'),
            grazeLabel: document.getElementById('graze-label'),
            waveLabel: document.getElementById('wave-label'),
            hpLabel: document.getElementById('hp-label'),
            hyperLabel: document.getElementById('hyper-label'),
            startBestGraze: document.getElementById('start-best-graze'),
            startHighScore: document.getElementById('start-high-score'),
            startOverlay: document.getElementById('start-overlay'),
            pauseOverlay: document.getElementById('pause-overlay'),
            gameoverOverlay: document.getElementById('gameover-overlay'),
            resWave: document.getElementById('res-wave'),
            resGraze: document.getElementById('res-graze'),
            resScore: document.getElementById('res-score'),
            newRecordBadge: document.getElementById('new-record-badge'),
            soundBtn: document.getElementById('sound-btn'),
            pauseBtn: document.getElementById('pause-btn'),
            btnPulse: document.getElementById('btn-pulse')
        };

        this.lastTime = performance.now();
        this.bindEvents();
        this.updateSaveUI();
        requestAnimationFrame((t) => this.loop(t));
    }

    loadSave() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) return JSON.parse(raw);
        } catch (e) {}
        return { highScore: 0, bestGraze: 0 };
    }

    writeSave() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.save));
        } catch (e) {}
    }

    updateSaveUI() {
        this.ui.startBestGraze.textContent = this.save.bestGraze;
        this.ui.startHighScore.textContent = this.save.highScore.toLocaleString();
    }

    spawnBoss(wave) {
        const names = [
            'ARCHON-01: SPIRAL CORE',
            'SERAPH-02: PETAL MATRIX',
            'VORTEX-03: CROSSFIRE',
            'HYPERION-04: PRISM STORM',
            'OMEGA-05: ABYSSAL SINGULARITY'
        ];
        const maxHp = 260 + wave * 110;
        this.boss = {
            x: this.W / 2,
            y: 110,
            targetX: this.W / 2,
            targetY: 110,
            r: 30,
            hp: maxHp,
            maxHp,
            phaseTimer: 0,
            angle: 0,
            patternIdx: (wave - 1) % 4,
            name: names[(wave - 1) % names.length] + (wave > 5 ? ` +${wave - 5}` : '')
        };
    }

    startGame() {
        this.sound.init();
        this.sound.startBgm();
        this.score = 0;
        this.grazeCount = 0;
        this.multiplier = 1.0;
        this.hyper = 100;
        this.wave = 1;
        this.hp = 3;
        this.shake = 0;

        this.player.x = this.W / 2;
        this.player.y = this.H - 90;
        this.player.invuln = 1.0;
        this.player.fireTimer = 0;

        this.playerBullets = [];
        this.enemyBullets = [];
        this.gems = [];
        this.particles = [];
        this.pulseWaves = [];
        this.floatTexts = [];

        this.spawnBoss(1);
        this.state = 'PLAYING';
        this.ui.startOverlay.classList.remove('active');
        this.ui.pauseOverlay.classList.remove('active');
        this.ui.gameoverOverlay.classList.remove('active');
        this.updateHUD();
    }

    togglePause() {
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

    triggerHyperPulse() {
        if (this.state !== 'PLAYING' || this.hyper < 100) return;
        this.hyper = 0;
        this.player.invuln = Math.max(this.player.invuln, 1.4);
        this.shake = 12;
        this.sound.playPulse();
        this.pulseWaves.push({ x: this.player.x, y: this.player.y, r: 10, maxR: 920 });

        // Convert all bullets into score gems!
        for (const b of this.enemyBullets) {
            this.gems.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 3, vy: -2 });
        }
        this.enemyBullets = [];

        if (this.boss) {
            this.boss.hp -= 140;
            this.addFloatText(this.boss.x, this.boss.y + 40, 'HYPER BREAK! -140', '#22d3ee');
        }
        this.updateHUD();
    }

    addFloatText(x, y, text, color) {
        this.floatTexts.push({ x, y, text, color, life: 0.75 });
    }

    spawnParticles(x, y, color, count = 8, speed = 3) {
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = (0.3 + Math.random() * 0.7) * speed;
            this.particles.push({
                x, y,
                vx: Math.cos(a) * s,
                vy: Math.sin(a) * s,
                life: 0.35 + Math.random() * 0.25,
                maxLife: 0.6,
                color,
                size: 2 + Math.random() * 2.5
            });
        }
    }

    spawnBullet(x, y, vx, vy, r = 5.5, color = '#f43f5e', shape = 'orb') {
        this.enemyBullets.push({ x, y, vx, vy, r, color, shape, grazed: false });
    }

    updateBoss(dt, dtScale) {
        const b = this.boss;
        if (!b) return;
        b.phaseTimer += dt / 1000;
        b.angle += 0.045 * dtScale;

        // Smooth patrol movement
        if (Math.floor(b.phaseTimer * 0.4) !== Math.floor((b.phaseTimer - dt / 1000) * 0.4)) {
            b.targetX = 160 + Math.random() * (this.W - 320);
            b.targetY = 85 + Math.random() * 75;
        }
        b.x += (b.targetX - b.x) * 0.02 * dtScale;
        b.y += (b.targetY - b.y) * 0.02 * dtScale;

        const diff = 1 + (this.wave - 1) * 0.16;
        const tick = Math.floor(b.phaseTimer * 60);
        const prevTick = Math.floor((b.phaseTimer - dt / 1000) * 60);
        if (tick === prevTick) return;

        const pat = b.patternIdx;
        if (pat === 0) {
            // Spiral Matrix
            if (tick % 4 === 0) {
                const arms = Math.min(8, 4 + Math.floor(this.wave / 2));
                const speed = 2.6 + Math.min(2.0, this.wave * 0.2);
                for (let i = 0; i < arms; i++) {
                    const a = b.angle * 1.4 + (i * Math.PI * 2) / arms;
                    this.spawnBullet(b.x, b.y, Math.cos(a) * speed, Math.sin(a) * speed, 5.5, '#f43f5e');
                }
            }
            if (tick % 45 === 0) {
                const aim = Math.atan2(this.player.y - b.y, this.player.x - b.x);
                for (let k = -2; k <= 2; k++) {
                    const a = aim + k * 0.16;
                    this.spawnBullet(b.x, b.y, Math.cos(a) * 3.8, Math.sin(a) * 3.8, 6, '#facc15');
                }
            }
        } else if (pat === 1) {
            // Flower Petal Curtain
            if (tick % 18 === 0) {
                const count = Math.min(26, 14 + this.wave * 2);
                const base = b.phaseTimer * 1.1;
                for (let i = 0; i < count; i++) {
                    const a = base + (i * Math.PI * 2) / count;
                    const spd = 2.4 + 0.8 * Math.sin(i * 3);
                    this.spawnBullet(b.x, b.y, Math.cos(a) * spd, Math.sin(a) * spd, 5, '#e879f9');
                }
            }
            if (tick % 6 === 0) {
                const a = Math.sin(b.phaseTimer * 3) * 1.1 + Math.PI / 2;
                this.spawnBullet(b.x, b.y, Math.cos(a) * 3.4, Math.sin(a) * 3.4, 5, '#22d3ee');
            }
        } else if (pat === 2) {
            // Aimed Sniper + Side Rain
            if (tick % 26 === 0) {
                const aim = Math.atan2(this.player.y - b.y, this.player.x - b.x);
                const fan = Math.min(7, 3 + Math.floor(this.wave / 2));
                for (let i = -fan; i <= fan; i++) {
                    const a = aim + i * 0.11;
                    this.spawnBullet(b.x, b.y, Math.cos(a) * (3.5 * Math.min(diff, 1.4)), Math.sin(a) * (3.5 * Math.min(diff, 1.4)), 5.5, '#fb7185');
                }
            }
            if (tick % 10 === 0) {
                const rx = 40 + Math.random() * (this.W - 80);
                this.spawnBullet(rx, 10, (Math.random() - 0.5) * 0.8, 2.7 + Math.random() * 1.1, 4.5, '#38bdf8');
            }
        } else {
            // Dual Counter-Rotating Vortex
            if (tick % 5 === 0) {
                const arms = 5;
                for (let i = 0; i < arms; i++) {
                    const a1 = b.phaseTimer * 2.2 + (i * Math.PI * 2) / arms;
                    const a2 = -b.phaseTimer * 1.8 + (i * Math.PI * 2) / arms;
                    this.spawnBullet(b.x - 45, b.y, Math.cos(a1) * 2.9, Math.sin(a1) * 2.9, 5, '#f43f5e');
                    this.spawnBullet(b.x + 45, b.y, Math.cos(a2) * 2.9, Math.sin(a2) * 2.9, 5, '#a855f7');
                }
            }
        }

        if (b.hp <= 0) {
            this.onBossDefeated();
        }
    }

    onBossDefeated() {
        this.sound.playBossBreak();
        this.shake = 14;
        this.spawnParticles(this.boss.x, this.boss.y, '#facc15', 36, 5.5);
        for (const b of this.enemyBullets) {
            this.gems.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 2.5, vy: -1.5 });
        }
        this.enemyBullets = [];
        this.score += Math.round(2500 * this.multiplier);
        this.wave++;
        if (this.wave % 3 === 1 && this.hp < 3) {
            this.hp++;
            this.addFloatText(this.player.x, this.player.y - 24, '+1 SHIELD!', '#10b981');
        }
        this.addFloatText(this.W / 2, 180, `WAVE ${this.wave} INCOMING!`, '#facc15');
        this.spawnBoss(this.wave);
        this.updateHUD();
    }

    update(dt) {
        if (this.state !== 'PLAYING') return;
        const dtScale = Math.min(dt / 16.6667, 2.2);
        const sec = dt / 1000;

        if (this.shake > 0) this.shake = Math.max(0, this.shake - 0.6 * dtScale);
        if (this.player.invuln > 0) this.player.invuln -= sec;

        // Player movement
        const focus = !!(this.keys['ShiftLeft'] || this.keys['ShiftRight']);
        const spd = (focus ? this.player.focusSpeed : this.player.speed) * dtScale;
        let mx = 0, my = 0;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;
        if (this.keys['KeyW'] || this.keys['ArrowUp']) my -= 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) my += 1;

        if (mx !== 0 || my !== 0) {
            const len = Math.hypot(mx, my);
            this.player.x += (mx / len) * spd;
            this.player.y += (my / len) * spd;
        } else if (this.pointer.active) {
            const dx = this.pointer.x - this.player.x;
            const dy = this.pointer.y - this.player.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 2) {
                const step = Math.min(dist, spd * 1.4);
                this.player.x += (dx / dist) * step;
                this.player.y += (dy / dist) * step;
            }
        }

        this.player.x = Math.max(16, Math.min(this.W - 16, this.player.x));
        this.player.y = Math.max(16, Math.min(this.H - 16, this.player.y));

        // Player auto-fire
        this.player.fireTimer -= sec;
        if (this.player.fireTimer <= 0 && this.boss) {
            this.player.fireTimer = 0.08;
            const spread = this.multiplier >= 3.0 ? [-14, 0, 14] : [-8, 8];
            for (const ox of spread) {
                this.playerBullets.push({ x: this.player.x + ox, y: this.player.y - 12, vy: -12 });
            }
        }

        // Player bullets vs boss
        for (let i = this.playerBullets.length - 1; i >= 0; i--) {
            const pb = this.playerBullets[i];
            pb.y += pb.vy * dtScale;
            if (pb.y < -15) {
                this.playerBullets.splice(i, 1);
                continue;
            }
            if (this.boss && Math.hypot(pb.x - this.boss.x, pb.y - this.boss.y) < this.boss.r + 6) {
                this.boss.hp -= 2.2;
                this.score += Math.round(10 * this.multiplier);
                this.spawnParticles(pb.x, pb.y, '#22d3ee', 2, 2);
                this.playerBullets.splice(i, 1);
            }
        }

        this.updateBoss(dt, dtScale);

        // Enemy bullets & GRAZE check
        for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
            const eb = this.enemyBullets[i];
            eb.x += eb.vx * dtScale;
            eb.y += eb.vy * dtScale;

            if (eb.x < -30 || eb.x > this.W + 30 || eb.y < -30 || eb.y > this.H + 30) {
                this.enemyBullets.splice(i, 1);
                continue;
            }

            const dist = Math.hypot(eb.x - this.player.x, eb.y - this.player.y);
            if (dist < this.player.hitboxR + eb.r * 0.72) {
                if (this.player.invuln <= 0) {
                    this.onPlayerHit();
                }
                this.enemyBullets.splice(i, 1);
                continue;
            }

            if (!eb.grazed && dist < this.player.grazeR + eb.r) {
                eb.grazed = true;
                this.grazeCount++;
                this.multiplier = Math.min(5.0, +(this.multiplier + 0.05).toFixed(2));
                this.hyper = Math.min(100, this.hyper + 4.5);
                this.score += Math.round(120 * this.multiplier);
                this.sound.playGraze();
                this.spawnParticles((eb.x + this.player.x) / 2, (eb.y + this.player.y) / 2, '#facc15', 4, 3);
                if (this.grazeCount % 10 === 0) {
                    this.addFloatText(this.player.x, this.player.y - 26, `GRAZE x${this.multiplier.toFixed(1)}`, '#facc15');
                }
            }
        }

        // Gems homing
        for (let i = this.gems.length - 1; i >= 0; i--) {
            const g = this.gems[i];
            const dx = this.player.x - g.x;
            const dy = this.player.y - g.y;
            const d = Math.hypot(dx, dy);
            g.vx += (dx / Math.max(1, d)) * 0.9 * dtScale;
            g.vy += (dy / Math.max(1, d)) * 0.9 * dtScale;
            g.vx *= 0.92; g.vy *= 0.92;
            g.x += g.vx * dtScale;
            g.y += g.vy * dtScale;
            if (d < 24) {
                this.score += Math.round(80 * this.multiplier);
                this.gems.splice(i, 1);
            }
        }

        // Pulse waves
        for (let i = this.pulseWaves.length - 1; i >= 0; i--) {
            const pw = this.pulseWaves[i];
            pw.r += 22 * dtScale;
            if (pw.r > pw.maxR) this.pulseWaves.splice(i, 1);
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
            ft.y -= 0.8 * dtScale;
            ft.life -= sec;
            if (ft.life <= 0) this.floatTexts.splice(i, 1);
        }

        this.updateHUD();
    }

    onPlayerHit() {
        this.hp--;
        this.multiplier = Math.max(1.0, +(this.multiplier * 0.5).toFixed(2));
        this.player.invuln = 1.8;
        this.shake = 16;
        this.sound.playHit();
        this.spawnParticles(this.player.x, this.player.y, '#f43f5e', 24, 5);

        // Clear close bullets so player isn't immediately double-hit
        this.enemyBullets = this.enemyBullets.filter(b => Math.hypot(b.x - this.player.x, b.y - this.player.y) > 140);

        if (this.hp <= 0) {
            this.gameOver();
        }
    }

    gameOver() {
        this.state = 'GAMEOVER';
        this.sound.stopBgm();
        let isNew = false;
        if (this.score > this.save.highScore) {
            this.save.highScore = this.score;
            isNew = true;
        }
        if (this.grazeCount > this.save.bestGraze) {
            this.save.bestGraze = this.grazeCount;
        }
        this.writeSave();
        this.updateSaveUI();

        this.ui.resWave.textContent = `WAVE ${this.wave}`;
        this.ui.resGraze.textContent = this.grazeCount;
        this.ui.resScore.textContent = this.score.toLocaleString();
        this.ui.newRecordBadge.style.display = isNew ? 'block' : 'none';
        this.ui.gameoverOverlay.classList.add('active');
    }

    updateHUD() {
        this.ui.scoreLabel.textContent = this.score.toLocaleString();
        this.ui.grazeLabel.textContent = `${this.grazeCount} (x${this.multiplier.toFixed(1)})`;
        this.ui.waveLabel.textContent = this.wave;
        this.ui.hpLabel.textContent = '❤️'.repeat(Math.max(0, this.hp)) || '💔';
        this.ui.hyperLabel.textContent = this.hyper >= 100 ? 'READY!' : `${Math.floor(this.hyper)}%`;
        this.ui.btnPulse.style.opacity = this.hyper >= 100 ? '1' : '0.45';
    }

    draw() {
        const ctx = this.ctx;
        ctx.save();
        if (this.shake > 0) {
            ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
        }

        // Background
        ctx.fillStyle = '#06040e';
        ctx.fillRect(0, 0, this.W, this.H);

        // Scrolling cyber grid
        const t = performance.now() * 0.05;
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.08)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= this.W; x += 40) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.H); ctx.stroke();
        }
        for (let y = (t % 40); y <= this.H; y += 40) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.W, y); ctx.stroke();
        }

        // Pulse waves
        for (const pw of this.pulseWaves) {
            ctx.save();
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 5;
            ctx.globalAlpha = Math.max(0, 1 - pw.r / pw.maxR);
            ctx.beginPath();
            ctx.arc(pw.x, pw.y, pw.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // Gems
        ctx.fillStyle = '#22d3ee';
        for (const g of this.gems) {
            ctx.fillRect(g.x - 3, g.y - 3, 6, 6);
        }

        // Player bullets
        ctx.fillStyle = '#38bdf8';
        for (const pb of this.playerBullets) {
            ctx.fillRect(pb.x - 2, pb.y - 8, 4, 14);
        }

        // Boss
        if (this.boss) {
            const b = this.boss;
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(b.angle);
            ctx.strokeStyle = '#f43f5e';
            ctx.shadowColor = '#f43f5e';
            ctx.shadowBlur = 18;
            ctx.lineWidth = 3;
            ctx.strokeRect(-22, -22, 44, 44);
            ctx.rotate(Math.PI / 4);
            ctx.strokeStyle = '#facc15';
            ctx.strokeRect(-18, -18, 36, 36);
            ctx.restore();

            // Boss HP bar
            const barW = 540;
            const barX = (this.W - barW) / 2;
            ctx.fillStyle = 'rgba(0,0,0,0.6)';
            ctx.fillRect(barX, 16, barW, 10);
            ctx.fillStyle = '#f43f5e';
            ctx.fillRect(barX, 16, barW * Math.max(0, b.hp / b.maxHp), 10);
            ctx.strokeStyle = 'rgba(255,255,255,0.25)';
            ctx.strokeRect(barX, 16, barW, 10);
            ctx.font = '700 11px "Orbitron", monospace';
            ctx.fillStyle = '#f8fafc';
            ctx.textAlign = 'center';
            ctx.fillText(b.name, this.W / 2, 40);
        }

        // Enemy bullets
        for (const eb of this.enemyBullets) {
            ctx.save();
            ctx.fillStyle = eb.grazed ? '#facc15' : eb.color;
            ctx.beginPath();
            ctx.arc(eb.x, eb.y, eb.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(eb.x, eb.y, eb.r * 0.45, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Player
        const p = this.player;
        const focus = !!(this.keys['ShiftLeft'] || this.keys['ShiftRight']);
        if (p.invuln <= 0 || Math.floor(performance.now() / 70) % 2 === 0) {
            ctx.save();
            // Graze aura
            ctx.strokeStyle = focus ? 'rgba(250, 204, 21, 0.55)' : 'rgba(34, 211, 238, 0.2)';
            ctx.lineWidth = focus ? 2 : 1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.grazeR, 0, Math.PI * 2);
            ctx.stroke();

            // Ship wing
            ctx.fillStyle = '#0ea5e9';
            ctx.beginPath();
            ctx.moveTo(p.x, p.y - 16);
            ctx.lineTo(p.x - 14, p.y + 12);
            ctx.lineTo(p.x, p.y + 6);
            ctx.lineTo(p.x + 14, p.y + 12);
            ctx.closePath();
            ctx.fill();

            // Hitbox core
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#facc15';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.hitboxR, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Particles & float text
        for (const pt of this.particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        ctx.font = '800 13px "Orbitron", monospace';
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

    toCanvasPos(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: ((clientX - rect.left) / rect.width) * this.W,
            y: ((clientY - rect.top) / rect.height) * this.H
        };
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                e.preventDefault();
            }
            if (e.code === 'KeyP' || e.code === 'Escape') this.togglePause();
            if (e.code === 'Space') {
                if (this.state === 'PLAYING') this.triggerHyperPulse();
                else if (this.state === 'START' || this.state === 'GAMEOVER') this.startGame();
            }
        });
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        this.canvas.addEventListener('mousedown', (e) => {
            if (this.state !== 'PLAYING') return;
            if (e.button === 2) {
                this.triggerHyperPulse();
            } else {
                const pos = this.toCanvasPos(e.clientX, e.clientY);
                this.pointer.active = true;
                this.pointer.x = pos.x;
                this.pointer.y = pos.y;
            }
        });
        window.addEventListener('mousemove', (e) => {
            if (!this.pointer.active) return;
            const pos = this.toCanvasPos(e.clientX, e.clientY);
            this.pointer.x = pos.x;
            this.pointer.y = pos.y;
        });
        window.addEventListener('mouseup', () => { this.pointer.active = false; });
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        this.canvas.addEventListener('touchstart', (e) => {
            if (this.state !== 'PLAYING') return;
            e.preventDefault();
            const pos = this.toCanvasPos(e.touches[0].clientX, e.touches[0].clientY);
            this.pointer.active = true;
            this.pointer.x = pos.x;
            this.pointer.y = pos.y;
        });
        this.canvas.addEventListener('touchmove', (e) => {
            if (this.state !== 'PLAYING') return;
            e.preventDefault();
            const pos = this.toCanvasPos(e.touches[0].clientX, e.touches[0].clientY);
            this.pointer.x = pos.x;
            this.pointer.y = pos.y;
        });
        this.canvas.addEventListener('touchend', () => { this.pointer.active = false; });

        this.ui.btnPulse.addEventListener('click', () => this.triggerHyperPulse());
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
    new BulletHellGame();
});
