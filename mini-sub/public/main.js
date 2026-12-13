/**
 * ABYSSAL NEON SUB - mini-sub (069)
 * Deep-Sea Submarine Exploration with Sonar Ping, Torpedoes & Abyssal Lighting
 */

const STORAGE_KEY = 'mini_sub_save_v1';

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

    playSonar() {
        if (!this.enabled) return;
        this.playTone(920, 890, 0.45, 'sine', 0.16);
        setTimeout(() => this.playTone(920, 880, 0.35, 'sine', 0.06), 340);
    }

    playTorpedo() { this.playTone(320, 120, 0.18, 'triangle', 0.14); }
    playBoom() { this.playTone(140, 38, 0.32, 'sawtooth', 0.18); }
    playRelic() {
        this.playTone(660, 1320, 0.16, 'triangle', 0.15);
        setTimeout(() => this.playTone(990, 1580, 0.18, 'sine', 0.12), 80);
    }
    playO2() { this.playTone(400, 840, 0.22, 'sine', 0.14); }
    playHurt() { this.playTone(210, 60, 0.3, 'square', 0.18); }
}

class SubGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.lightCanvas = document.createElement('canvas');
        this.lightCanvas.width = this.canvas.width;
        this.lightCanvas.height = this.canvas.height;
        this.lightCtx = this.lightCanvas.getContext('2d');

        this.W = this.canvas.width;
        this.H = this.canvas.height;
        this.sound = new SoundController();
        this.state = 'START';
        this.save = this.loadSave();

        this.keys = {};
        this.touch = { up: false, down: false, left: false, right: false };
        this.mouse = { x: this.W / 2, y: this.H / 2, active: false };

        this.ui = {
            depthLabel: document.getElementById('depth-label'),
            scoreLabel: document.getElementById('score-label'),
            o2Label: document.getElementById('o2-label'),
            hpLabel: document.getElementById('hp-label'),
            relicsLabel: document.getElementById('relics-label'),
            startBestDepth: document.getElementById('start-best-depth'),
            startHighScore: document.getElementById('start-high-score'),
            startOverlay: document.getElementById('start-overlay'),
            pauseOverlay: document.getElementById('pause-overlay'),
            gameoverOverlay: document.getElementById('gameover-overlay'),
            resDepth: document.getElementById('res-depth'),
            resRelics: document.getElementById('res-relics'),
            resScore: document.getElementById('res-score'),
            gameoverCause: document.getElementById('gameover-cause'),
            newRecordBadge: document.getElementById('new-record-badge'),
            soundBtn: document.getElementById('sound-btn'),
            pauseBtn: document.getElementById('pause-btn')
        };

        this.resetWorld();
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
        return { bestDepth: 0, highScore: 0 };
    }

    writeSave() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.save));
        } catch (e) {}
    }

    updateSaveUI() {
        this.ui.startBestDepth.textContent = `${this.save.bestDepth}m`;
        this.ui.startHighScore.textContent = this.save.highScore.toLocaleString();
    }

    getWalls(y) {
        const margin = 80 + Math.sin(y * 0.0035) * 45 + Math.cos(y * 0.008) * 25;
        const rightShift = Math.cos(y * 0.0042) * 45 + Math.sin(y * 0.009) * 25;
        const left = Math.max(35, margin);
        const right = Math.min(this.W - 35, this.W - 80 - rightShift);
        return { left, right };
    }

    resetWorld() {
        this.sub = {
            x: this.W / 2,
            y: 120,
            vx: 0,
            vy: 0,
            r: 18,
            aimAngle: Math.PI / 2,
            invuln: 0,
            fireCd: 0,
            sonarCd: 0
        };
        this.cameraY = 0;
        this.score = 0;
        this.maxDepth = 0;
        this.relicsCount = 0;
        this.hp = 3;
        this.o2 = 100;
        this.generatedY = 220;
        this.shake = 0;

        this.entities = []; // mines, jellyfish, angler, relic, o2pod
        this.torpedoes = [];
        this.sonarRings = [];
        this.particles = [];
        this.bubbles = [];
        this.floatTexts = [];

        this.generateUntil(1200);
        this.updateHUD();
    }

    generateUntil(targetY) {
        while (this.generatedY < targetY) {
            this.generatedY += 95;
            const y = this.generatedY;
            const walls = this.getWalls(y);
            const span = walls.right - walls.left - 80;
            if (span <= 60) continue;

            const depthM = Math.floor(y / 12);
            const count = 1 + (Math.random() < 0.55 ? 1 : 0);

            for (let i = 0; i < count; i++) {
                const x = walls.left + 40 + Math.random() * span;
                const roll = Math.random();
                if (roll < 0.18) {
                    this.entities.push({ kind: 'o2', x, y, r: 15, ping: 0, phase: Math.random() * 6 });
                } else if (roll < 0.38) {
                    this.entities.push({ kind: 'relic', x, y, r: 14, ping: 0, phase: Math.random() * 6 });
                } else if (roll < 0.66) {
                    this.entities.push({ kind: 'mine', x, y, r: 16, hp: 1, ping: 0, phase: Math.random() * 6 });
                } else if (roll < 0.86) {
                    this.entities.push({
                        kind: 'jelly',
                        x, y, r: 17, hp: 2, ping: 0,
                        vx: (Math.random() < 0.5 ? -1 : 1) * (0.8 + Math.min(1.2, depthM * 0.002)),
                        phase: Math.random() * 6
                    });
                } else {
                    this.entities.push({
                        kind: 'angler',
                        x, y, r: 20, hp: 3, ping: 0,
                        vx: 0, vy: 0,
                        phase: Math.random() * 6
                    });
                }
            }
        }
    }

    startGame() {
        this.sound.init();
        this.resetWorld();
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

    triggerSonar() {
        if (this.state !== 'PLAYING' || this.sub.sonarCd > 0) return;
        this.sub.sonarCd = 1.2;
        this.sound.playSonar();
        this.sonarRings.push({ x: this.sub.x, y: this.sub.y, r: 10, maxR: 720 });
    }

    fireTorpedo(angleOverride = null) {
        if (this.state !== 'PLAYING' || this.sub.fireCd > 0) return;
        this.sub.fireCd = 0.25;
        const angle = angleOverride !== null ? angleOverride : this.sub.aimAngle;
        this.sound.playTorpedo();
        this.torpedoes.push({
            x: this.sub.x + Math.cos(angle) * 20,
            y: this.sub.y + Math.sin(angle) * 20,
            vx: Math.cos(angle) * 9.5,
            vy: Math.sin(angle) * 9.5,
            angle,
            life: 2.2
        });
    }

    spawnParticles(x, y, color, count = 10, speed = 3) {
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = (0.3 + Math.random() * 0.7) * speed;
            this.particles.push({
                x, y,
                vx: Math.cos(a) * s,
                vy: Math.sin(a) * s,
                life: 0.4 + Math.random() * 0.3,
                maxLife: 0.7,
                color,
                size: 2 + Math.random() * 3
            });
        }
    }

    addFloatText(x, y, text, color) {
        this.floatTexts.push({ x, y, text, color, life: 0.9 });
    }

    hurtSub(causeText) {
        if (this.sub.invuln > 0) return;
        this.hp--;
        this.sub.invuln = 1.6;
        this.shake = 14;
        this.sound.playHurt();
        this.spawnParticles(this.sub.x, this.sub.y, '#f43f5e', 20, 4.5);
        if (this.hp <= 0) {
            this.endGame(causeText);
        }
    }

    endGame(causeText) {
        this.state = 'GAMEOVER';
        let isNew = false;
        if (this.maxDepth > this.save.bestDepth) {
            this.save.bestDepth = this.maxDepth;
            isNew = true;
        }
        if (this.score > this.save.highScore) {
            this.save.highScore = this.score;
            isNew = true;
        }
        this.writeSave();
        this.updateSaveUI();

        this.ui.gameoverCause.textContent = causeText;
        this.ui.resDepth.textContent = `${this.maxDepth}m`;
        this.ui.resRelics.textContent = this.relicsCount;
        this.ui.resScore.textContent = this.score.toLocaleString();
        this.ui.newRecordBadge.style.display = isNew ? 'block' : 'none';
        this.ui.gameoverOverlay.classList.add('active');
    }

    update(dt) {
        if (this.state !== 'PLAYING') return;
        const dtScale = Math.min(dt / 16.6667, 2.2);
        const sec = dt / 1000;

        if (this.shake > 0) this.shake = Math.max(0, this.shake - 0.6 * dtScale);
        if (this.sub.invuln > 0) this.sub.invuln -= sec;
        if (this.sub.fireCd > 0) this.sub.fireCd -= sec;
        if (this.sub.sonarCd > 0) this.sub.sonarCd -= sec;

        // Movement input
        let ax = 0, ay = 0;
        if (this.keys['KeyA'] || this.keys['ArrowLeft'] || this.touch.left) ax -= 1;
        if (this.keys['KeyD'] || this.keys['ArrowRight'] || this.touch.right) ax += 1;
        if (this.keys['KeyW'] || this.keys['ArrowUp'] || this.touch.up) ay -= 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown'] || this.touch.down) ay += 1;

        if (ax !== 0 || ay !== 0) {
            const len = Math.hypot(ax, ay);
            this.sub.vx += (ax / len) * 0.42 * dtScale;
            this.sub.vy += (ay / len) * 0.42 * dtScale;
            if (!this.mouse.active) {
                this.sub.aimAngle = Math.atan2(ay, ax);
            }
            if (Math.random() < 0.35) {
                this.bubbles.push({
                    x: this.sub.x - Math.cos(this.sub.aimAngle) * 18,
                    y: this.sub.y - Math.sin(this.sub.aimAngle) * 18,
                    r: 2 + Math.random() * 2.5,
                    life: 0.9
                });
            }
        }

        if (this.mouse.active) {
            this.sub.aimAngle = Math.atan2((this.mouse.y + this.cameraY) - this.sub.y, this.mouse.x - this.sub.x);
        }

        this.sub.vx *= Math.pow(0.91, dtScale);
        this.sub.vy *= Math.pow(0.91, dtScale);
        this.sub.x += this.sub.vx * dtScale;
        this.sub.y += this.sub.vy * dtScale;
        this.sub.y = Math.max(40, this.sub.y);

        // Cavern wall collision
        const walls = this.getWalls(this.sub.y);
        if (this.sub.x - this.sub.r < walls.left) {
            this.sub.x = walls.left + this.sub.r;
            this.sub.vx = Math.abs(this.sub.vx) * 0.5;
        } else if (this.sub.x + this.sub.r > walls.right) {
            this.sub.x = walls.right - this.sub.r;
            this.sub.vx = -Math.abs(this.sub.vx) * 0.5;
        }

        // Depth & Oxygen
        const depthM = Math.max(0, Math.floor((this.sub.y - 100) / 12));
        if (depthM > this.maxDepth) {
            this.score += (depthM - this.maxDepth) * 10;
            this.maxDepth = depthM;
        }
        this.o2 -= (2.1 + depthM * 0.008) * sec;
        if (this.o2 <= 0) {
            this.o2 = 0;
            this.endGame('深海で酸素が尽きました！ソナーで酸素ポッドを探して補給しよう。');
            return;
        }

        // Camera follow & generate ahead
        const targetCamY = Math.max(0, this.sub.y - this.H * 0.38);
        this.cameraY += (targetCamY - this.cameraY) * 0.1 * dtScale;
        this.generateUntil(this.cameraY + this.H + 400);

        // Sonar rings
        for (let i = this.sonarRings.length - 1; i >= 0; i--) {
            const sr = this.sonarRings[i];
            sr.r += 14 * dtScale;
            for (const ent of this.entities) {
                const d = Math.hypot(ent.x - sr.x, ent.y - sr.y);
                if (Math.abs(d - sr.r) < 28) {
                    ent.ping = 4.0;
                }
            }
            if (sr.r > sr.maxR) this.sonarRings.splice(i, 1);
        }

        // Torpedoes
        for (let i = this.torpedoes.length - 1; i >= 0; i--) {
            const tp = this.torpedoes[i];
            tp.x += tp.vx * dtScale;
            tp.y += tp.vy * dtScale;
            tp.life -= sec;
            const w = this.getWalls(tp.y);
            if (tp.life <= 0 || tp.x < w.left || tp.x > w.right) {
                this.spawnParticles(tp.x, tp.y, '#22d3ee', 5, 2);
                this.torpedoes.splice(i, 1);
                continue;
            }
            let hit = false;
            for (let j = this.entities.length - 1; j >= 0; j--) {
                const ent = this.entities[j];
                if (ent.kind === 'o2' || ent.kind === 'relic') continue;
                if (Math.hypot(tp.x - ent.x, tp.y - ent.y) < ent.r + 7) {
                    ent.hp--;
                    hit = true;
                    this.spawnParticles(tp.x, tp.y, '#f59e0b', 8, 3);
                    if (ent.hp <= 0) {
                        this.sound.playBoom();
                        this.score += ent.kind === 'angler' ? 250 : 120;
                        this.spawnParticles(ent.x, ent.y, '#f43f5e', 18, 4.5);
                        this.addFloatText(ent.x, ent.y, `+${ent.kind === 'angler' ? 250 : 120}`, '#facc15');
                        this.entities.splice(j, 1);
                    }
                    break;
                }
            }
            if (hit) this.torpedoes.splice(i, 1);
        }

        // Entities update & player collision
        for (let i = this.entities.length - 1; i >= 0; i--) {
            const ent = this.entities[i];
            if (ent.y < this.cameraY - 300) {
                this.entities.splice(i, 1);
                continue;
            }
            if (ent.ping > 0) ent.ping -= sec;
            ent.phase += sec * 2.5;

            if (ent.kind === 'jelly') {
                ent.x += ent.vx * dtScale;
                const w = this.getWalls(ent.y);
                if (ent.x - ent.r < w.left || ent.x + ent.r > w.right) ent.vx *= -1;
            } else if (ent.kind === 'angler') {
                const d = Math.hypot(this.sub.x - ent.x, this.sub.y - ent.y);
                if (d < 240) {
                    ent.x += ((this.sub.x - ent.x) / d) * 1.65 * dtScale;
                    ent.y += ((this.sub.y - ent.y) / d) * 1.65 * dtScale;
                }
            }

            const dist = Math.hypot(this.sub.x - ent.x, this.sub.y - ent.y);
            if (dist < this.sub.r + ent.r - 2) {
                if (ent.kind === 'o2') {
                    this.o2 = Math.min(100, this.o2 + 40);
                    this.sound.playO2();
                    this.addFloatText(ent.x, ent.y, '+40% O2', '#22d3ee');
                    this.spawnParticles(ent.x, ent.y, '#22d3ee', 14, 3);
                    this.entities.splice(i, 1);
                } else if (ent.kind === 'relic') {
                    this.relicsCount++;
                    this.score += 400;
                    this.sound.playRelic();
                    this.addFloatText(ent.x, ent.y, 'RELIC +400', '#facc15');
                    this.spawnParticles(ent.x, ent.y, '#facc15', 16, 3.5);
                    this.entities.splice(i, 1);
                } else {
                    this.sound.playBoom();
                    this.spawnParticles(ent.x, ent.y, '#f43f5e', 18, 4);
                    this.entities.splice(i, 1);
                    this.hurtSub('機雷または深海生物に激突しました！');
                }
            }
        }

        // Particles & bubbles & float texts
        for (let i = this.bubbles.length - 1; i >= 0; i--) {
            const b = this.bubbles[i];
            b.y -= 1.2 * dtScale;
            b.life -= sec;
            if (b.life <= 0) this.bubbles.splice(i, 1);
        }
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const pt = this.particles[i];
            pt.x += pt.vx * dtScale;
            pt.y += pt.vy * dtScale;
            pt.life -= sec;
            if (pt.life <= 0) this.particles.splice(i, 1);
        }
        for (let i = this.floatTexts.length - 1; i >= 0; i--) {
            const ft = this.floatTexts[i];
            ft.y -= 0.7 * dtScale;
            ft.life -= sec;
            if (ft.life <= 0) this.floatTexts.splice(i, 1);
        }

        this.updateHUD();
    }

    updateHUD() {
        const depthM = Math.max(0, Math.floor((this.sub.y - 100) / 12));
        this.ui.depthLabel.textContent = `${depthM}m`;
        this.ui.scoreLabel.textContent = this.score.toLocaleString();
        this.ui.o2Label.textContent = `${Math.ceil(this.o2)}%`;
        this.ui.hpLabel.textContent = '❤️'.repeat(Math.max(0, this.hp)) || '💔';
        this.ui.relicsLabel.textContent = this.relicsCount;
    }

    draw() {
        const ctx = this.ctx;
        ctx.save();
        if (this.shake > 0) {
            ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
        }

        // Water background gradient based on depth
        const depthRatio = Math.min(1, this.maxDepth / 350);
        const bgGrad = ctx.createLinearGradient(0, 0, 0, this.H);
        bgGrad.addColorStop(0, depthRatio > 0.5 ? '#020b18' : '#06213a');
        bgGrad.addColorStop(1, '#01050c');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, this.W, this.H);

        ctx.save();
        ctx.translate(0, -this.cameraY);

        // Cavern walls
        ctx.fillStyle = '#071422';
        ctx.strokeStyle = '#14b8a6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.cameraY - 10);
        for (let y = this.cameraY - 10; y <= this.cameraY + this.H + 20; y += 20) {
            ctx.lineTo(this.getWalls(y).left, y);
        }
        ctx.lineTo(0, this.cameraY + this.H + 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(this.W, this.cameraY - 10);
        for (let y = this.cameraY - 10; y <= this.cameraY + this.H + 20; y += 20) {
            ctx.lineTo(this.getWalls(y).right, y);
        }
        ctx.lineTo(this.W, this.cameraY + this.H + 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Bubbles
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.5)';
        for (const b of this.bubbles) {
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Entities
        for (const ent of this.entities) {
            if (ent.y < this.cameraY - 40 || ent.y > this.cameraY + this.H + 40) continue;
            ctx.save();
            ctx.translate(ent.x, ent.y);
            if (ent.kind === 'o2') {
                ctx.fillStyle = '#06b6d4';
                ctx.beginPath();
                ctx.arc(0, Math.sin(ent.phase) * 3, ent.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#fff';
                ctx.font = '800 10px "Orbitron", monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('O2', 0, Math.sin(ent.phase) * 3);
            } else if (ent.kind === 'relic') {
                ctx.fillStyle = '#facc15';
                ctx.rotate(ent.phase * 0.4);
                ctx.fillRect(-10, -10, 20, 20);
                ctx.strokeStyle = '#fff';
                ctx.strokeRect(-6, -6, 12, 12);
            } else if (ent.kind === 'mine') {
                ctx.fillStyle = '#334155';
                ctx.beginPath();
                ctx.arc(0, 0, 12, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = Math.sin(ent.phase * 2) > 0 ? '#f43f5e' : '#881337';
                ctx.beginPath();
                ctx.arc(0, 0, 5, 0, Math.PI * 2);
                ctx.fill();
            } else if (ent.kind === 'jelly') {
                ctx.fillStyle = 'rgba(192, 132, 252, 0.8)';
                ctx.beginPath();
                ctx.arc(0, 0, 14, Math.PI, 0);
                ctx.fill();
                ctx.strokeStyle = '#e879f9';
                ctx.lineWidth = 2;
                for (let k = -8; k <= 8; k += 8) {
                    ctx.beginPath();
                    ctx.moveTo(k, 0);
                    ctx.lineTo(k + Math.sin(ent.phase + k) * 4, 15);
                    ctx.stroke();
                }
            } else if (ent.kind === 'angler') {
                ctx.fillStyle = '#be123c';
                ctx.beginPath();
                ctx.arc(0, 0, 16, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#fef08a';
                ctx.beginPath();
                ctx.arc(10, -10, 4, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        // Torpedoes
        for (const tp of this.torpedoes) {
            ctx.save();
            ctx.translate(tp.x, tp.y);
            ctx.rotate(tp.angle);
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(-8, -3, 16, 6);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(4, -2, 5, 4);
            ctx.restore();
        }

        // Submarine
        const s = this.sub;
        if (s.invuln <= 0 || Math.floor(performance.now() / 70) % 2 === 0) {
            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(s.aimAngle);
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.ellipse(0, 0, 20, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#22d3ee';
            ctx.beginPath();
            ctx.arc(8, 0, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Particles
        for (const pt of this.particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        ctx.restore(); // end world transform

        // Darkness & Headlight layer (increases with depth)
        const darkness = Math.min(0.86, 0.25 + depthRatio * 0.65);
        const lctx = this.lightCtx;
        lctx.clearRect(0, 0, this.W, this.H);
        lctx.fillStyle = `rgba(1, 5, 14, ${darkness})`;
        lctx.fillRect(0, 0, this.W, this.H);
        lctx.globalCompositeOperation = 'destination-out';

        const subScreenY = s.y - this.cameraY;
        const grad = lctx.createRadialGradient(s.x, subScreenY, 20, s.x, subScreenY, 175);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = grad;
        lctx.beginPath();
        lctx.arc(s.x, subScreenY, 175, 0, Math.PI * 2);
        lctx.fill();

        // Headlight cone
        lctx.beginPath();
        lctx.moveTo(s.x, subScreenY);
        lctx.arc(s.x, subScreenY, 340, s.aimAngle - 0.42, s.aimAngle + 0.42);
        lctx.closePath();
        const coneGrad = lctx.createRadialGradient(s.x, subScreenY, 20, s.x, subScreenY, 340);
        coneGrad.addColorStop(0, 'rgba(0,0,0,0.95)');
        coneGrad.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = coneGrad;
        lctx.fill();

        lctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(this.lightCanvas, 0, 0);

        // Sonar rings & pinged blips drawn ABOVE darkness!
        ctx.save();
        ctx.translate(0, -this.cameraY);
        for (const sr of this.sonarRings) {
            ctx.strokeStyle = `rgba(34, 211, 238, ${Math.max(0, 1 - sr.r / sr.maxR)})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(sr.x, sr.y, sr.r, 0, Math.PI * 2);
            ctx.stroke();
        }
        for (const ent of this.entities) {
            if (ent.ping > 0) {
                ctx.save();
                ctx.globalAlpha = Math.min(1, ent.ping / 1.5);
                ctx.strokeStyle = ent.kind === 'o2' ? '#22d3ee' : ent.kind === 'relic' ? '#facc15' : '#f43f5e';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(ent.x, ent.y, ent.r + 6, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            }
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
            if (this.state === 'PLAYING') {
                if (e.code === 'Space') this.fireTorpedo();
                if (e.code === 'KeyE') this.triggerSonar();
            } else if ((this.state === 'START' || this.state === 'GAMEOVER') && (e.code === 'Space' || e.code === 'Enter')) {
                this.startGame();
            }
        });
        window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

        this.canvas.addEventListener('mousemove', (e) => {
            const pos = this.toCanvasPos(e.clientX, e.clientY);
            this.mouse.x = pos.x;
            this.mouse.y = pos.y;
            this.mouse.active = true;
        });
        this.canvas.addEventListener('mousedown', (e) => {
            if (this.state !== 'PLAYING') return;
            const pos = this.toCanvasPos(e.clientX, e.clientY);
            this.mouse.x = pos.x;
            this.mouse.y = pos.y;
            this.mouse.active = true;
            if (e.button === 2) {
                this.triggerSonar();
            } else {
                const angle = Math.atan2((pos.y + this.cameraY) - this.sub.y, pos.x - this.sub.x);
                this.fireTorpedo(angle);
            }
        });
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        const bindHold = (id, key) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('touchstart', (e) => { e.preventDefault(); this.touch[key] = true; });
            el.addEventListener('touchend', (e) => { e.preventDefault(); this.touch[key] = false; });
            el.addEventListener('mousedown', () => { this.touch[key] = true; });
            el.addEventListener('mouseup', () => { this.touch[key] = false; });
            el.addEventListener('mouseleave', () => { this.touch[key] = false; });
        };
        bindHold('btn-up', 'up');
        bindHold('btn-down', 'down');
        bindHold('btn-left', 'left');
        bindHold('btn-right', 'right');

        document.getElementById('btn-sonar').addEventListener('click', () => this.triggerSonar());
        document.getElementById('btn-fire').addEventListener('click', () => this.fireTorpedo());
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
    new SubGame();
});
