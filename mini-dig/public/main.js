/**
 * NEON CORE DRILLER - mini-dig (068)
 * Procedural Subterranean Drilling, Ore Mining, Falling Boulders & Upgrades
 */

const COLS = 16;
const TILE = 48;
const STORAGE_KEY = 'mini_dig_save_v1';

const TILES = {
    EMPTY: 0,
    DIRT: 1,
    CLAY: 2,
    ROCK: 3,
    BEDROCK: 4,
    LAVA: 5,
    BOULDER: 6,
    TNT: 7,
    O2: 8,
    STATION: 9
};

const ORES = {
    COPPER: { name: 'Copper', value: 25, color: '#fb923c' },
    EMERALD: { name: 'Emerald', value: 60, color: '#34d399' },
    RUBY: { name: 'Ruby', value: 120, color: '#f43f5e' },
    DIAMOND: { name: 'Diamond', value: 250, color: '#38bdf8' },
    MYTHRIL: { name: 'Mythril', value: 500, color: '#c084fc' }
};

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

    playTone(f1, f2, dur, type = 'triangle', vol = 0.12) {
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

    playDrill() { this.playTone(130 + Math.random() * 40, 75, 0.055, 'sawtooth', 0.06); }
    playBreak() { this.playTone(220, 85, 0.09, 'square', 0.1); }
    playOre() { this.playTone(580, 1180, 0.14, 'triangle', 0.14); }
    playO2() { this.playTone(360, 860, 0.2, 'sine', 0.15); }
    playExplosion() { this.playTone(160, 35, 0.35, 'sawtooth', 0.22); }
    playHurt() { this.playTone(240, 65, 0.28, 'square', 0.18); }
    playUpgrade() { this.playTone(440, 880, 0.2, 'triangle', 0.16); }
}

class DigGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.sound = new SoundController();
        this.W = this.canvas.width;
        this.H = this.canvas.height;

        this.state = 'START'; // START, PLAYING, SHOP, PAUSED, GAMEOVER
        this.save = this.loadSave();

        this.rows = [];
        this.boulders = [];
        this.particles = [];
        this.floatTexts = [];
        this.keys = {};
        this.touch = { left: false, right: false, up: false, down: false };

        this.ui = {
            depthLabel: document.getElementById('depth-label'),
            creditsLabel: document.getElementById('credits-label'),
            o2Label: document.getElementById('o2-label'),
            hpLabel: document.getElementById('hp-label'),
            bestDepthLabel: document.getElementById('best-depth-label'),
            startBestDepth: document.getElementById('start-best-depth'),
            startHighScore: document.getElementById('start-high-score'),
            startOverlay: document.getElementById('start-overlay'),
            shopOverlay: document.getElementById('shop-overlay'),
            pauseOverlay: document.getElementById('pause-overlay'),
            gameoverOverlay: document.getElementById('gameover-overlay'),
            shopCredits: document.getElementById('shop-credits'),
            lvDrill: document.getElementById('lv-drill'),
            lvO2: document.getElementById('lv-o2'),
            lvJet: document.getElementById('lv-jet'),
            lvOre: document.getElementById('lv-ore'),
            buyDrill: document.getElementById('buy-drill'),
            buyO2: document.getElementById('buy-o2'),
            buyJet: document.getElementById('buy-jet'),
            buyOre: document.getElementById('buy-ore'),
            resDepth: document.getElementById('res-depth'),
            resScore: document.getElementById('res-score'),
            gameoverCause: document.getElementById('gameover-cause'),
            newRecordBadge: document.getElementById('new-record-badge'),
            soundBtn: document.getElementById('sound-btn'),
            pauseBtn: document.getElementById('pause-btn'),
            shopBtn: document.getElementById('shop-btn')
        };

        this.lastTime = performance.now();
        this.bindEvents();
        this.updateSaveUI();
        this.resetWorld();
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
        this.ui.bestDepthLabel.textContent = `${this.save.bestDepth}m`;
        this.ui.startBestDepth.textContent = `${this.save.bestDepth}m`;
        this.ui.startHighScore.textContent = this.save.highScore.toLocaleString();
    }

    resetWorld() {
        this.rows = [];
        this.particles = [];
        this.floatTexts = [];
        this.credits = 0;
        this.score = 0;
        this.maxDepthReached = 0;
        this.hp = 3;
        this.upgrades = { drill: 1, o2: 1, jet: 1, ore: 1 };
        this.maxO2 = 100;
        this.o2 = 100;
        this.cameraY = 0;
        this.shake = 0;
        this.drillCooldown = 0;

        this.player = {
            x: 7 * TILE + 8,
            y: 1 * TILE + 12,
            w: 32,
            h: 36,
            vx: 0,
            vy: 0,
            onGround: false,
            invuln: 0,
            facing: 'down'
        };

        for (let r = 0; r < 40; r++) {
            this.generateRow(r);
        }
        this.updateHUD();
    }

    generateRow(r) {
        const row = [];
        const isStation = r > 0 && r % 25 === 0;

        for (let c = 0; c < COLS; c++) {
            if (r < 2) {
                row.push({ type: TILES.EMPTY, hp: 0, maxHp: 0, ore: null, fallTimer: 0 });
                continue;
            }
            if (c === 0 || c === COLS - 1) {
                row.push({ type: TILES.BEDROCK, hp: 999, maxHp: 999, ore: null, fallTimer: 0 });
                continue;
            }
            if (isStation) {
                // Safe horizontal supply tunnel every 25m
                if (c >= 5 && c <= 10) {
                    row.push({ type: TILES.STATION, hp: 0, maxHp: 0, ore: null, fallTimer: 0 });
                } else {
                    row.push({ type: TILES.EMPTY, hp: 0, maxHp: 0, ore: null, fallTimer: 0 });
                }
                continue;
            }

            const depthFactor = Math.min(1, r / 120);
            const roll = Math.random();
            let type = TILES.DIRT;
            let hp = 15;
            let ore = null;

            if (roll < 0.05) {
                type = TILES.EMPTY;
                hp = 0;
            } else if (roll < 0.08 + depthFactor * 0.06) {
                type = TILES.BEDROCK;
                hp = 999;
            } else if (roll < 0.13 + depthFactor * 0.04) {
                type = TILES.BOULDER;
                hp = 45;
            } else if (roll < 0.155) {
                type = TILES.TNT;
                hp = 12;
            } else if (roll < 0.185) {
                type = TILES.O2;
                hp = 12;
            } else if (r > 12 && roll < 0.21 + depthFactor * 0.05) {
                type = TILES.LAVA;
                hp = 999;
            } else if (roll < 0.38 + depthFactor * 0.32) {
                type = TILES.ROCK;
                hp = 42 + Math.floor(r * 0.35);
            } else if (roll < 0.65) {
                type = TILES.CLAY;
                hp = 24 + Math.floor(r * 0.15);
            }

            // Embed ores inside drillable tiles
            if (type === TILES.DIRT || type === TILES.CLAY || type === TILES.ROCK) {
                const oreRoll = Math.random();
                if (r > 60 && oreRoll < 0.045) ore = 'MYTHRIL';
                else if (r > 35 && oreRoll < 0.085) ore = 'DIAMOND';
                else if (r > 18 && oreRoll < 0.14) ore = 'RUBY';
                else if (r > 6 && oreRoll < 0.20) ore = 'EMERALD';
                else if (oreRoll < 0.28) ore = 'COPPER';
            }

            row.push({ type, hp, maxHp: hp, ore, fallTimer: 0 });
        }
        this.rows[r] = row;
    }

    ensureRows(upTo) {
        while (this.rows.length <= upTo) {
            this.generateRow(this.rows.length);
        }
    }

    startGame() {
        this.sound.init();
        this.resetWorld();
        this.state = 'PLAYING';
        this.ui.startOverlay.classList.remove('active');
        this.ui.shopOverlay.classList.remove('active');
        this.ui.pauseOverlay.classList.remove('active');
        this.ui.gameoverOverlay.classList.remove('active');
    }

    toggleShop() {
        if (this.state === 'PLAYING') {
            this.state = 'SHOP';
            this.refreshShopUI();
            this.ui.shopOverlay.classList.add('active');
        } else if (this.state === 'SHOP') {
            this.state = 'PLAYING';
            this.ui.shopOverlay.classList.remove('active');
        }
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

    getUpgradeCost(key) {
        const lv = this.upgrades[key];
        const base = { drill: 80, o2: 80, jet: 90, ore: 110 }[key];
        return Math.round(base * Math.pow(1.65, lv - 1));
    }

    buyUpgrade(key) {
        const cost = this.getUpgradeCost(key);
        if (this.credits < cost) return;
        this.credits -= cost;
        this.upgrades[key]++;
        if (key === 'o2') {
            this.maxO2 = 100 + (this.upgrades.o2 - 1) * 35;
            this.o2 = this.maxO2;
        }
        if (key === 'ore' && this.hp < 3) {
            this.hp++;
        }
        this.sound.playUpgrade();
        this.refreshShopUI();
        this.updateHUD();
    }

    refreshShopUI() {
        this.ui.shopCredits.textContent = `$${this.credits}`;
        ['drill', 'o2', 'jet', 'ore'].forEach(key => {
            const cost = this.getUpgradeCost(key);
            const lvEl = { drill: this.ui.lvDrill, o2: this.ui.lvO2, jet: this.ui.lvJet, ore: this.ui.lvOre }[key];
            const btnEl = { drill: this.ui.buyDrill, o2: this.ui.buyO2, jet: this.ui.buyJet, ore: this.ui.buyOre }[key];
            lvEl.textContent = `Lv.${this.upgrades[key]}`;
            btnEl.textContent = `$${cost}`;
            btnEl.disabled = this.credits < cost;
        });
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
                size: 2.5 + Math.random() * 2.5
            });
        }
    }

    addFloatText(x, y, text, color) {
        this.floatTexts.push({ x, y, text, color, life: 0.85 });
    }

    damageTile(c, r, amount) {
        this.ensureRows(r + 15);
        const cell = this.rows[r]?.[c];
        if (!cell || cell.type === TILES.EMPTY || cell.type === TILES.STATION) return false;
        if (cell.type === TILES.BEDROCK || cell.type === TILES.LAVA) return false;

        cell.hp -= amount;
        const cx = c * TILE + TILE / 2;
        const cy = r * TILE + TILE / 2;
        this.spawnParticles(cx, cy, '#d97706', 3, 2);

        if (cell.hp <= 0) {
            const oldType = cell.type;
            const oldOre = cell.ore;
            cell.type = TILES.EMPTY;
            cell.ore = null;
            cell.hp = 0;

            if (oldType === TILES.TNT) {
                this.triggerExplosion(c, r);
            } else if (oldType === TILES.O2) {
                this.o2 = Math.min(this.maxO2, this.o2 + 35);
                this.sound.playO2();
                this.addFloatText(cx, cy, '+35% O2!', '#22d3ee');
                this.spawnParticles(cx, cy, '#22d3ee', 14, 3.5);
            } else {
                this.sound.playBreak();
                this.score += 10;
            }

            if (oldOre) {
                const oreInfo = ORES[oldOre];
                const mult = 1 + (this.upgrades.ore - 1) * 0.35;
                const val = Math.round(oreInfo.value * mult);
                this.credits += val;
                this.score += val * 2;
                this.sound.playOre();
                this.addFloatText(cx, cy, `+$${val} ${oreInfo.name}`, oreInfo.color);
                this.spawnParticles(cx, cy, oreInfo.color, 12, 3.5);
            }
            return true;
        }
        return false;
    }

    triggerExplosion(cc, cr) {
        this.sound.playExplosion();
        this.shake = 12;
        this.spawnParticles(cc * TILE + 24, cr * TILE + 24, '#f97316', 28, 6);
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                const nr = cr + dr;
                const nc = cc + dc;
                if (nr >= 2 && nc > 0 && nc < COLS - 1) {
                    const cell = this.rows[nr]?.[nc];
                    if (cell && cell.type !== TILES.BEDROCK && cell.type !== TILES.LAVA && cell.type !== TILES.STATION) {
                        cell.hp = 0;
                        this.damageTile(nc, nr, 999);
                    }
                }
            }
        }
    }

    isSolidForMove(c, r) {
        if (c < 0 || c >= COLS || r < 0) return true;
        this.ensureRows(r + 15);
        const t = this.rows[r][c].type;
        return t !== TILES.EMPTY && t !== TILES.STATION && t !== TILES.LAVA;
    }

    hurtPlayer(causeText) {
        if (this.player.invuln > 0) return;
        this.hp--;
        this.player.invuln = 1.5;
        this.shake = 12;
        this.sound.playHurt();
        this.spawnParticles(this.player.x + 16, this.player.y + 18, '#ef4444', 18, 4);
        if (this.hp <= 0) {
            this.endGame(causeText);
        }
    }

    endGame(causeText) {
        this.state = 'GAMEOVER';
        let isNew = false;
        if (this.maxDepthReached > this.save.bestDepth) {
            this.save.bestDepth = this.maxDepthReached;
            isNew = true;
        }
        if (this.score > this.save.highScore) {
            this.save.highScore = this.score;
            isNew = true;
        }
        this.writeSave();
        this.updateSaveUI();

        this.ui.gameoverCause.textContent = causeText;
        this.ui.resDepth.textContent = `${this.maxDepthReached}m`;
        this.ui.resScore.textContent = this.score.toLocaleString();
        this.ui.newRecordBadge.style.display = isNew ? 'block' : 'none';
        this.ui.gameoverOverlay.classList.add('active');
    }

    update(dt) {
        if (this.state !== 'PLAYING') return;
        const dtScale = Math.min(dt / 16.6667, 2.2);
        const sec = dt / 1000;

        if (this.shake > 0) this.shake = Math.max(0, this.shake - 0.6 * dtScale);
        if (this.player.invuln > 0) this.player.invuln -= sec;
        if (this.drillCooldown > 0) this.drillCooldown -= sec;

        const p = this.player;
        const depthM = Math.max(0, Math.floor((p.y - TILE) / TILE));
        if (depthM > this.maxDepthReached) {
            this.score += (depthM - this.maxDepthReached) * 25;
            this.maxDepthReached = depthM;
        }

        // Oxygen drain
        const drainRate = 2.6 + depthM * 0.025;
        this.o2 -= drainRate * sec;
        if (this.o2 <= 0) {
            this.o2 = 0;
            this.endGame('酸素が尽きてしまいました！O2カプセルや25mごとの補給基地を目指そう。');
            return;
        }

        // Controls
        const left = this.keys['KeyA'] || this.keys['ArrowLeft'] || this.touch.left;
        const right = this.keys['KeyD'] || this.keys['ArrowRight'] || this.touch.right;
        const up = this.keys['KeyW'] || this.keys['ArrowUp'] || this.keys['Space'] || this.touch.up;
        const down = this.keys['KeyS'] || this.keys['ArrowDown'] || this.touch.down;

        const moveSpd = 3.2 + (this.upgrades.jet - 1) * 0.45;
        const drillPower = (16 + (this.upgrades.drill - 1) * 14) * dtScale * 0.14;

        if (left) { p.vx = -moveSpd; p.facing = 'left'; }
        else if (right) { p.vx = moveSpd; p.facing = 'right'; }
        else { p.vx *= Math.pow(0.7, dtScale); }

        if (up) {
            p.vy = Math.max(-4.5 - (this.upgrades.jet - 1) * 0.5, p.vy - 0.65 * dtScale);
            p.facing = 'up';
            if (Math.random() < 0.35) this.spawnParticles(p.x + p.w / 2, p.y + p.h, '#38bdf8', 1, 1.5);
        } else {
            p.vy = Math.min(7.5, p.vy + 0.32 * dtScale);
            if (down) p.facing = 'down';
        }

        // Horizontal movement & horizontal drilling
        p.x += p.vx * dtScale;
        const topR = Math.floor((p.y + 4) / TILE);
        const botR = Math.floor((p.y + p.h - 4) / TILE);
        const leftC = Math.floor(p.x / TILE);
        const rightC = Math.floor((p.x + p.w) / TILE);

        for (let r = topR; r <= botR; r++) {
            if (p.vx < 0 && this.isSolidForMove(leftC, r)) {
                p.x = (leftC + 1) * TILE;
                p.vx = 0;
                if (left) {
                    this.damageTile(leftC, r, drillPower);
                    if (this.drillCooldown <= 0) { this.sound.playDrill(); this.drillCooldown = 0.08; }
                }
            } else if (p.vx > 0 && this.isSolidForMove(rightC, r)) {
                p.x = rightC * TILE - p.w;
                p.vx = 0;
                if (right) {
                    this.damageTile(rightC, r, drillPower);
                    if (this.drillCooldown <= 0) { this.sound.playDrill(); this.drillCooldown = 0.08; }
                }
            }
        }

        // Vertical movement & downward drilling
        p.y += p.vy * dtScale;
        p.onGround = false;
        const nLeftC = Math.floor((p.x + 4) / TILE);
        const nRightC = Math.floor((p.x + p.w - 4) / TILE);
        const nTopR = Math.floor(p.y / TILE);
        const nBotR = Math.floor((p.y + p.h) / TILE);

        for (let c = nLeftC; c <= nRightC; c++) {
            if (p.vy > 0 && this.isSolidForMove(c, nBotR)) {
                p.y = nBotR * TILE - p.h;
                p.vy = 0;
                p.onGround = true;
                if (down) {
                    // Drill the tile directly beneath player's center first
                    const centerC = Math.floor((p.x + p.w / 2) / TILE);
                    this.damageTile(centerC, nBotR, drillPower * 1.15);
                    if (this.drillCooldown <= 0) { this.sound.playDrill(); this.drillCooldown = 0.08; }
                }
            } else if (p.vy < 0 && this.isSolidForMove(c, nTopR)) {
                p.y = (nTopR + 1) * TILE;
                p.vy = 0;
            }
        }

        // Check lava or station
        const pc = Math.floor((p.x + p.w / 2) / TILE);
        const pr = Math.floor((p.y + p.h / 2) / TILE);
        this.ensureRows(pr + 15);
        const curCell = this.rows[pr]?.[pc];
        if (curCell) {
            if (curCell.type === TILES.LAVA) {
                this.hurtPlayer('溶岩ポケットに接触してマシンが融解しました！');
            } else if (curCell.type === TILES.STATION && this.o2 < this.maxO2) {
                this.o2 = this.maxO2;
                this.sound.playO2();
                this.addFloatText(p.x + 16, p.y - 10, 'O2 REFILLED!', '#22d3ee');
            }
        }

        // Falling boulders check in visible range
        const startR = Math.max(2, Math.floor(this.cameraY / TILE) - 2);
        const endR = Math.min(this.rows.length - 2, startR + 18);
        for (let r = endR; r >= startR; r--) {
            for (let c = 1; c < COLS - 1; c++) {
                const cell = this.rows[r][c];
                if (cell.type === TILES.BOULDER) {
                    const below = this.rows[r + 1][c];
                    const pCenterC = Math.floor((p.x + p.w / 2) / TILE);
                    const pCenterR = Math.floor((p.y + p.h / 2) / TILE);
                    if (below.type === TILES.EMPTY && !(pCenterC === c && pCenterR === r + 1)) {
                        cell.fallTimer += sec;
                        if (cell.fallTimer > 0.45) {
                            this.rows[r + 1][c] = { ...cell, fallTimer: 0.35 };
                            this.rows[r][c] = { type: TILES.EMPTY, hp: 0, maxHp: 0, ore: null, fallTimer: 0 };
                            if (pCenterC === c && pCenterR === r + 2) {
                                this.hurtPlayer('落石の下敷きになってしまいました！');
                            }
                        }
                    } else {
                        cell.fallTimer = 0;
                    }
                }
            }
        }

        // Smooth camera follow
        const targetCamY = Math.max(0, p.y - this.H * 0.4);
        this.cameraY += (targetCamY - this.cameraY) * 0.12 * dtScale;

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
            ft.y -= 0.7 * dtScale;
            ft.life -= sec;
            if (ft.life <= 0) this.floatTexts.splice(i, 1);
        }

        this.updateHUD();
    }

    updateHUD() {
        const depthM = Math.max(0, Math.floor((this.player.y - TILE) / TILE));
        this.ui.depthLabel.textContent = `${depthM}m`;
        this.ui.creditsLabel.textContent = `$${this.credits}`;
        this.ui.o2Label.textContent = `${Math.ceil((this.o2 / this.maxO2) * 100)}%`;
        this.ui.hpLabel.textContent = '❤️'.repeat(Math.max(0, this.hp)) || '💔';
    }

    draw() {
        const ctx = this.ctx;
        ctx.save();
        if (this.shake > 0) {
            ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
        }

        ctx.fillStyle = '#120b07';
        ctx.fillRect(0, 0, this.W, this.H);

        ctx.translate(0, -this.cameraY);

        const startR = Math.max(0, Math.floor(this.cameraY / TILE) - 1);
        const endR = Math.min(this.rows.length - 1, startR + 14);

        for (let r = startR; r <= endR; r++) {
            for (let c = 0; c < COLS; c++) {
                const cell = this.rows[r][c];
                const x = c * TILE;
                const y = r * TILE;

                if (cell.type === TILES.EMPTY) continue;

                if (cell.type === TILES.STATION) {
                    ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
                    ctx.fillRect(x, y + TILE - 10, TILE, 10);
                    ctx.fillStyle = '#22d3ee';
                    ctx.font = '700 10px "Orbitron", monospace';
                    ctx.textAlign = 'center';
                    ctx.fillText('O2 BAY', x + TILE / 2, y + TILE - 16);
                    continue;
                }

                if (cell.type === TILES.DIRT) {
                    ctx.fillStyle = '#5c3a21';
                    ctx.fillRect(x, y, TILE, TILE);
                    ctx.fillStyle = '#472c18';
                    ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 8);
                } else if (cell.type === TILES.CLAY) {
                    ctx.fillStyle = '#6b4226';
                    ctx.fillRect(x, y, TILE, TILE);
                    ctx.strokeStyle = '#855331';
                    ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
                } else if (cell.type === TILES.ROCK) {
                    ctx.fillStyle = '#3f3f46';
                    ctx.fillRect(x, y, TILE, TILE);
                    ctx.fillStyle = '#27272a';
                    ctx.fillRect(x + 5, y + 5, TILE - 10, TILE - 10);
                } else if (cell.type === TILES.BEDROCK) {
                    ctx.fillStyle = '#18181b';
                    ctx.fillRect(x, y, TILE, TILE);
                    ctx.strokeStyle = '#3f3f46';
                    ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
                } else if (cell.type === TILES.LAVA) {
                    ctx.fillStyle = '#ea580c';
                    ctx.fillRect(x, y, TILE, TILE);
                    ctx.fillStyle = '#facc15';
                    ctx.fillRect(x + 8, y + 8, TILE - 16, TILE - 16);
                } else if (cell.type === TILES.BOULDER) {
                    ctx.fillStyle = '#52525b';
                    ctx.beginPath();
                    ctx.arc(x + TILE / 2 + (cell.fallTimer > 0 ? Math.sin(performance.now() * 0.05) * 2 : 0), y + TILE / 2, 20, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.strokeStyle = '#a1a1aa';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                } else if (cell.type === TILES.TNT) {
                    ctx.fillStyle = '#dc2626';
                    ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 8);
                    ctx.fillStyle = '#fff';
                    ctx.font = '800 11px "Orbitron", monospace';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('TNT', x + TILE / 2, y + TILE / 2);
                } else if (cell.type === TILES.O2) {
                    ctx.fillStyle = '#0891b2';
                    ctx.fillRect(x + 6, y + 6, TILE - 12, TILE - 12);
                    ctx.fillStyle = '#fff';
                    ctx.font = '800 12px "Orbitron", monospace';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('O2', x + TILE / 2, y + TILE / 2);
                }

                // Ore glint
                if (cell.ore) {
                    const oreColor = ORES[cell.ore].color;
                    ctx.fillStyle = oreColor;
                    ctx.beginPath();
                    ctx.moveTo(x + TILE / 2, y + 10);
                    ctx.lineTo(x + TILE - 12, y + TILE / 2);
                    ctx.lineTo(x + TILE / 2, y + TILE - 10);
                    ctx.lineTo(x + 12, y + TILE / 2);
                    ctx.closePath();
                    ctx.fill();
                }

                // Damage crack overlay
                if (cell.maxHp > 0 && cell.hp < cell.maxHp && cell.type !== TILES.BEDROCK && cell.type !== TILES.LAVA) {
                    const dmgRatio = 1 - cell.hp / cell.maxHp;
                    ctx.fillStyle = `rgba(0, 0, 0, ${dmgRatio * 0.55})`;
                    ctx.fillRect(x, y, TILE, TILE);
                }
            }
        }

        // Player Driller Pod
        const p = this.player;
        if (p.invuln <= 0 || Math.floor(performance.now() / 70) % 2 === 0) {
            ctx.save();
            ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
            // Body
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.roundRect(-14, -14, 28, 24, 6);
            ctx.fill();
            // Visor
            ctx.fillStyle = '#22d3ee';
            ctx.fillRect(-8, -9, 16, 9);
            // Drill tip
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath();
            if (p.facing === 'left') {
                ctx.moveTo(-14, -6); ctx.lineTo(-24, 0); ctx.lineTo(-14, 6);
            } else if (p.facing === 'right') {
                ctx.moveTo(14, -6); ctx.lineTo(24, 0); ctx.lineTo(14, 6);
            } else {
                ctx.moveTo(-8, 10); ctx.lineTo(0, 22); ctx.lineTo(8, 10);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        // Particles & float texts
        for (const pt of this.particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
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

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                e.preventDefault();
            }
            if (e.code === 'KeyP' || e.code === 'Escape') this.togglePause();
            if (e.code === 'KeyU') this.toggleShop();
            if ((e.code === 'Space' || e.code === 'Enter') && (this.state === 'START' || this.state === 'GAMEOVER')) {
                this.startGame();
            }
        });
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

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

        this.ui.shopBtn.addEventListener('click', () => this.toggleShop());
        document.getElementById('close-shop-btn').addEventListener('click', () => this.toggleShop());
        this.ui.buyDrill.addEventListener('click', () => this.buyUpgrade('drill'));
        this.ui.buyO2.addEventListener('click', () => this.buyUpgrade('o2'));
        this.ui.buyJet.addEventListener('click', () => this.buyUpgrade('jet'));
        this.ui.buyOre.addEventListener('click', () => this.buyUpgrade('ore'));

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
    new DigGame();
});
