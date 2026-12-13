/**
 * mini-defender - ORBITAL BASTION
 * 全方位固定砲台ディフェンスシューティング
 */

// ==========================================
// 1. サウンドマネージャー (Web Audio API)
// ==========================================
class SoundManager {
    constructor() {
        this.ctx = null;
        this.isMuted = localStorage.getItem('mini-defender-muted') === 'true';
        this.bgmTimer = null;
        this.bgmStep = 0;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        localStorage.setItem('mini-defender-muted', this.isMuted);
        if (this.isMuted) {
            this.stopBgm();
        } else {
            this.startBgm();
        }
        return this.isMuted;
    }

    playShoot() {
        if (this.isMuted || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(880, now);
            osc.frequency.exponentialRampToValueAtTime(110, now + 0.1);

            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.1);
        } catch (e) {}
    }

    playEnemyShoot() {
        if (this.isMuted || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'square';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(160, now + 0.12);

            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.12);
        } catch (e) {}
    }

    playHit() {
        if (this.isMuted || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(320, now);
            osc.frequency.exponentialRampToValueAtTime(80, now + 0.05);

            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.05);
        } catch (e) {}
    }

    playExplosion(isLarge = false) {
        if (this.isMuted || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const bufferSize = this.ctx.sampleRate * (isLarge ? 0.35 : 0.2);
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(isLarge ? 600 : 900, now);
            filter.frequency.exponentialRampToValueAtTime(40, now + (isLarge ? 0.35 : 0.2));

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(isLarge ? 0.3 : 0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + (isLarge ? 0.35 : 0.2));

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            noise.start(now);
        } catch (e) {}
    }

    playEmp() {
        if (this.isMuted || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.exponentialRampToValueAtTime(800, now + 0.15);
            osc.frequency.exponentialRampToValueAtTime(40, now + 0.6);

            gain.gain.setValueAtTime(0.35, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.6);
        } catch (e) {}
    }

    playShieldHit() {
        if (this.isMuted || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(650, now);
            osc.frequency.exponentialRampToValueAtTime(220, now + 0.12);

            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.12);
        } catch (e) {}
    }

    playLevelUp() {
        if (this.isMuted || !this.ctx) return;
        try {
            const notes = [440, 554.37, 659.25, 880]; // A Major
            notes.forEach((freq, idx) => {
                const now = this.ctx.currentTime + idx * 0.08;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now);

                gain.gain.setValueAtTime(0.18, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(now);
                osc.stop(now + 0.2);
            });
        } catch (e) {}
    }

    playBossAlert() {
        if (this.isMuted || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.linearRampToValueAtTime(600, now + 0.3);
            osc.frequency.linearRampToValueAtTime(300, now + 0.6);

            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.6);
        } catch (e) {}
    }

    startBgm() {
        if (this.isMuted || !this.ctx || this.bgmTimer) return;
        const bassline = [110, 110, 130.81, 110, 146.83, 130.81, 98, 110]; // A minor bass
        this.bgmTimer = setInterval(() => {
            if (this.isMuted || !this.ctx) return;
            try {
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                const freq = bassline[this.bgmStep % bassline.length];
                this.bgmStep++;

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now);

                gain.gain.setValueAtTime(0.04, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(now);
                osc.stop(now + 0.18);
            } catch (e) {}
        }, 220);
    }

    stopBgm() {
        if (this.bgmTimer) {
            clearInterval(this.bgmTimer);
            this.bgmTimer = null;
        }
    }
}

// ==========================================
// 2. アップグレード定義
// ==========================================
const UPGRADES = [
    {
        id: 'multi',
        title: 'MULTI-CANNON',
        icon: '🔱',
        tier: 'common',
        maxLevel: 4,
        desc: '同時発射弾数を+1増加。扇状に広がる弾幕を展開します。'
    },
    {
        id: 'rapid',
        title: 'RAPID OVERCLOCK',
        icon: '⚡',
        tier: 'common',
        maxLevel: 5,
        desc: 'タレットの砲撃レートを+25%高速化します。'
    },
    {
        id: 'pierce',
        title: 'PLASMA PIERCE',
        icon: '💎',
        tier: 'rare',
        maxLevel: 3,
        desc: 'プラズマ弾が敵を貫通し、背後の敵にもダメージを与えます。'
    },
    {
        id: 'explosive',
        title: 'EXPLOSIVE ROUNDS',
        icon: '💥',
        tier: 'rare',
        maxLevel: 3,
        desc: '着弾時に範囲爆発を起こし、密集した敵群を吹き飛ばします。'
    },
    {
        id: 'drone',
        title: 'ORBITAL DRONE',
        icon: '🛸',
        tier: 'epic',
        maxLevel: 3,
        desc: 'コア周囲を公転する迎撃ドローンを配備。敵弾を防御し敵に激突します。'
    },
    {
        id: 'missile',
        title: 'SEEKER MISSILES',
        icon: '🚀',
        tier: 'epic',
        maxLevel: 3,
        desc: '定期的に周囲の敵を自動追尾する誘導ミサイルを射出します。'
    },
    {
        id: 'shield',
        title: 'AEGIS SHIELD',
        icon: '🛡️',
        tier: 'common',
        maxLevel: 4,
        desc: 'シールド最大値を+30増加し、即座にシールドを完全復旧します。'
    },
    {
        id: 'magnet',
        title: 'GRAVITY WELL',
        icon: '🧲',
        tier: 'common',
        maxLevel: 3,
        desc: 'エナジーオーブの吸引範囲を+80px拡大し、より遠方からも高速回収できます。'
    },
    {
        id: 'nanorepair',
        title: 'NANO REPAIR',
        icon: '🔧',
        tier: 'common',
        maxLevel: 4,
        desc: 'コアHPを50回復し、最大HPを+25アップします。'
    }
];

// ==========================================
// 3. ゲームメインクラス
// ==========================================
class MiniDefenderGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.sound = new SoundManager();

        // 状態
        this.state = 'start'; // 'start', 'playing', 'paused', 'level_up', 'game_over'
        this.lastTime = 0;
        this.autoFire = true;
        this.isMouseDown = false;
        this.mousePos = { x: this.canvas.width / 2, y: 0 };

        // 進行ステータス
        this.wave = 1;
        this.score = 0;
        this.kills = 0;
        this.level = 1;
        this.exp = 0;
        this.expNeeded = 80;

        // コア（プレイヤー要塞）
        this.core = {
            x: this.canvas.width / 2,
            y: this.canvas.height / 2,
            radius: 32,
            angle: -Math.PI / 2,
            hp: 100,
            maxHp: 100,
            shield: 50,
            maxShield: 50,
            shieldRegenTimer: 0,
            empCharge: 100, // 0 - 100
            empMax: 100,
            // 装備レベル
            multiLevel: 1, // 1〜5
            fireRateLevel: 0,
            pierceLevel: 0,
            explosiveLevel: 0,
            droneCount: 0,
            missileLevel: 0,
            magnetRange: 280,
            lastShotTime: 0,
            lastMissileTime: 0,
            droneAngle: 0
        };

        // アップグレード取得状況マップ { upgradeId: level }
        this.upgradesTaken = {};

        // エンティティ一覧
        this.bullets = [];
        this.missiles = [];
        this.enemies = [];
        this.enemyBullets = [];
        this.xpOrbs = [];
        this.particles = [];
        this.shockwaves = [];
        this.floatTexts = [];

        // ウェイブ管理
        this.waveTime = 0;
        this.waveDuration = 25; // 1ウェーブ約25秒
        this.waveSpawnTimer = 0;
        this.waveEnemiesLeft = 0;
        this.isBossWave = false;
        this.bossActive = false;

        // 画面揺れ
        this.screenShake = 0;

        // 星背景
        this.stars = [];
        for (let i = 0; i < 75; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 1.6 + 0.6,
                alpha: Math.random() * 0.7 + 0.3,
                speed: Math.random() * 0.2 + 0.05
            });
        }

        this.initDom();
        this.initEvents();
    }

    initDom() {
        this.dom = {
            soundBtn: document.getElementById('sound-btn'),
            waveLabel: document.getElementById('wave-label'),
            scoreLabel: document.getElementById('score-label'),
            hpLabel: document.getElementById('hp-label'),
            hpBar: document.getElementById('hp-bar'),
            shieldLabel: document.getElementById('shield-label'),
            shieldBar: document.getElementById('shield-bar'),
            empLabel: document.getElementById('emp-label'),
            empBar: document.getElementById('emp-bar'),
            autoBtn: document.getElementById('auto-btn'),
            empBtn: document.getElementById('emp-btn'),
            levelLabel: document.getElementById('level-label'),
            expText: document.getElementById('exp-text'),
            expFill: document.getElementById('exp-fill'),
            // オーバーレイ
            startOverlay: document.getElementById('start-overlay'),
            startBtn: document.getElementById('start-btn'),
            upgradeOverlay: document.getElementById('upgrade-overlay'),
            cardsContainer: document.getElementById('cards-container'),
            gameoverOverlay: document.getElementById('gameover-overlay'),
            restartBtn: document.getElementById('restart-btn'),
            resultWave: document.getElementById('result-wave'),
            resultKills: document.getElementById('result-kills'),
            resultScore: document.getElementById('result-score'),
            resultLevel: document.getElementById('result-level')
        };

        this.updateSoundBtn();
        this.updateHud();
    }

    initEvents() {
        // サウンドボタン
        this.dom.soundBtn.addEventListener('click', () => {
            this.sound.init();
            const muted = this.sound.toggleMute();
            this.updateSoundBtn();
        });

        // オートボタン
        this.dom.autoBtn.addEventListener('click', () => {
            this.autoFire = !this.autoFire;
            this.dom.autoBtn.textContent = `AUTO: ${this.autoFire ? 'ON' : 'OFF'}`;
            this.dom.autoBtn.classList.toggle('active', this.autoFire);
        });

        // EMPボタン
        this.dom.empBtn.addEventListener('click', () => {
            this.triggerEmp();
        });

        // スタート / リスタート
        this.dom.startBtn.addEventListener('click', () => {
            this.sound.init();
            this.sound.startBgm();
            this.startGame();
        });

        this.dom.restartBtn.addEventListener('click', () => {
            this.sound.init();
            this.startGame();
        });

        // マウス＆ポインタ操作
        const updatePointer = (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            this.mousePos.x = (e.clientX - rect.left) * scaleX;
            this.mousePos.y = (e.clientY - rect.top) * scaleY;
        };

        this.canvas.addEventListener('mousemove', (e) => {
            updatePointer(e);
        });

        this.canvas.addEventListener('mousedown', (e) => {
            if (e.button === 0) {
                this.isMouseDown = true;
                updatePointer(e);
                if (this.state === 'playing' && !this.autoFire) {
                    this.firePrimary();
                }
            } else if (e.button === 2) {
                // 右クリックでEMP
                e.preventDefault();
                this.triggerEmp();
            }
        });

        window.addEventListener('mouseup', (e) => {
            if (e.button === 0) this.isMouseDown = false;
        });

        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        // タッチ操作
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (e.touches.length > 0) {
                updatePointer(e.touches[0]);
            }
        }, { passive: false });

        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.isMouseDown = true;
            if (e.touches.length > 0) {
                updatePointer(e.touches[0]);
                if (this.state === 'playing' && !this.autoFire) {
                    this.firePrimary();
                }
            }
        }, { passive: false });

        window.addEventListener('touchend', () => {
            this.isMouseDown = false;
        });

        // キーボード操作
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.triggerEmp();
            } else if (e.key === 'a' || e.key === 'A') {
                this.autoFire = !this.autoFire;
                this.dom.autoBtn.textContent = `AUTO: ${this.autoFire ? 'ON' : 'OFF'}`;
                this.dom.autoBtn.classList.toggle('active', this.autoFire);
            } else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
                if (this.state === 'playing') {
                    this.state = 'paused';
                } else if (this.state === 'paused') {
                    this.state = 'playing';
                }
            }
        });

        // ループ開始
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    updateSoundBtn() {
        this.dom.soundBtn.textContent = this.sound.isMuted ? '🔇' : '🔊';
        this.dom.soundBtn.title = this.sound.isMuted ? 'サウンドON' : 'サウンドOFF';
    }

    startGame() {
        this.state = 'playing';
        this.wave = 1;
        this.score = 0;
        this.kills = 0;
        this.level = 1;
        this.exp = 0;
        this.expNeeded = 80;

        this.core.hp = 100;
        this.core.maxHp = 100;
        this.core.shield = 50;
        this.core.maxShield = 50;
        this.core.empCharge = 100;
        this.core.multiLevel = 1;
        this.core.fireRateLevel = 0;
        this.core.pierceLevel = 0;
        this.core.explosiveLevel = 0;
        this.core.droneCount = 0;
        this.core.missileLevel = 0;
        this.core.magnetRange = 280;
        this.core.lastShotTime = 0;
        this.core.lastMissileTime = 0;
        this.upgradesTaken = {};

        this.bullets = [];
        this.missiles = [];
        this.enemies = [];
        this.enemyBullets = [];
        this.xpOrbs = [];
        this.particles = [];
        this.shockwaves = [];
        this.floatTexts = [];

        this.dom.startOverlay.style.display = 'none';
        this.dom.startOverlay.classList.remove('active');
        this.dom.upgradeOverlay.style.display = 'none';
        this.dom.gameoverOverlay.style.display = 'none';

        this.startWave(1);
        this.updateHud();
    }

    startWave(waveNum) {
        this.wave = waveNum;
        this.waveTime = 0;
        this.isBossWave = (waveNum % 5 === 0);
        this.bossActive = false;

        // ウェイブに応じた敵総数
        this.waveEnemiesLeft = 14 + waveNum * 6;
        this.waveSpawnTimer = 0;

        this.addFloatText(
            this.canvas.width / 2,
            this.canvas.height / 2 - 70,
            this.isBossWave ? `⚠️ BOSS WAVE ${waveNum} ⚠️` : `WAVE ${waveNum}`,
            this.isBossWave ? '#ef4444' : '#00f0ff',
            24
        );

        if (this.isBossWave) {
            this.sound.playBossAlert();
        }

        // ウェーブ開始時にシールド少し回復
        this.core.shield = Math.min(this.core.maxShield, this.core.shield + 20);
        this.updateHud();
    }

    // ==========================================
    // 4. メインループ＆更新
    // ==========================================
    gameLoop(timestamp) {
        if (!this.lastTime) this.lastTime = timestamp;
        const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
        this.lastTime = timestamp;

        if (this.state === 'playing') {
            this.update(dt);
        }

        this.render();
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    update(dt) {
        const core = this.core;

        // 1. 砲身の照準計算（スムーズ旋回）
        const dx = this.mousePos.x - core.x;
        const dy = this.mousePos.y - core.y;
        const targetAngle = Math.atan2(dy, dx);
        
        let diff = targetAngle - core.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        core.angle += diff * Math.min(1, dt * 18);

        // 2. 射撃制御
        const now = performance.now();
        const baseCooldown = 220; // ms
        const cooldown = Math.max(70, baseCooldown * Math.pow(0.8, core.fireRateLevel));

        if ((this.autoFire || this.isMouseDown) && now - core.lastShotTime >= cooldown) {
            this.firePrimary();
            core.lastShotTime = now;
        }

        // 3. ホーミングミサイル射出
        if (core.missileLevel > 0) {
            const missileInterval = 2200 - core.missileLevel * 300;
            if (now - core.lastMissileTime >= missileInterval) {
                this.fireMissile();
                core.lastMissileTime = now;
            }
        }

        // 4. ドローン旋回
        core.droneAngle += dt * 2.2;

        // 5. シールド自動リチャージ
        core.shieldRegenTimer += dt;
        if (core.shieldRegenTimer > 3.0 && core.shield < core.maxShield) {
            core.shield = Math.min(core.maxShield, core.shield + dt * 10);
            this.updateHud();
        }

        // 6. EMP微小自動チャージ
        if (core.empCharge < core.empMax) {
            core.empCharge = Math.min(core.empMax, core.empCharge + dt * 1.5);
            this.updateHud();
        }

        // 7. 画面揺れ減衰
        if (this.screenShake > 0) {
            this.screenShake = Math.max(0, this.screenShake - dt * 25);
        }

        // 8. 敵スポーン管理
        this.updateSpawner(dt);

        // 9. 各エンティティ更新
        this.updateBullets(dt);
        this.updateMissiles(dt);
        this.updateEnemies(dt);
        this.updateEnemyBullets(dt);
        this.updateXpOrbs(dt);
        this.updateDrones(dt);
        this.updateShockwaves(dt);
        this.updateParticles(dt);
        this.updateFloatTexts(dt);

        // 10. 星空スクロール
        this.stars.forEach(star => {
            star.y += star.speed;
            if (star.y > this.canvas.height) {
                star.y = 0;
                star.x = Math.random() * this.canvas.width;
            }
        });
    }

    updateSpawner(dt) {
        this.waveTime += dt;
        this.waveSpawnTimer += dt;

        // ボス出現ロジック
        if (this.isBossWave && !this.bossActive && this.enemies.filter(e => e.isBoss).length === 0) {
            this.spawnBoss();
            this.bossActive = true;
        }

        // 通常敵スポーン
        const spawnInterval = Math.max(0.4, 1.8 - this.wave * 0.08);
        if (this.waveSpawnTimer >= spawnInterval && (this.waveEnemiesLeft > 0 || this.isBossWave)) {
            this.waveSpawnTimer = 0;
            if (this.waveEnemiesLeft > 0) {
                this.spawnEnemy();
                this.waveEnemiesLeft--;
            } else if (this.isBossWave && this.enemies.length < 8) {
                // ボス戦中はお供が少し湧く
                this.spawnEnemy('swarm');
            }
        }

        // ウェイブクリア判定
        if (this.waveEnemiesLeft <= 0 && this.enemies.length === 0) {
            this.score += this.wave * 500;
            this.addFloatText(this.canvas.width / 2, this.canvas.height / 2 - 50, `WAVE ${this.wave} CLEARED! +${this.wave * 500}`, '#fbbf24', 20);
            this.startWave(this.wave + 1);
        }
    }

    spawnEnemy(forcedType = null) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 480;
        const x = this.core.x + Math.cos(angle) * dist;
        const y = this.core.y + Math.sin(angle) * dist;

        let type = forcedType;
        if (!type) {
            const r = Math.random();
            if (this.wave >= 4 && r < 0.18) type = 'splitter';
            else if (this.wave >= 3 && r < 0.38) type = 'gunner';
            else if (this.wave >= 2 && r < 0.60) type = 'dasher';
            else if (this.wave >= 3 && r < 0.78) type = 'cruiser';
            else type = 'swarm';
        }

        let enemy = {
            id: Math.random(),
            x, y,
            type,
            radius: 14,
            speed: 55,
            hp: 25,
            maxHp: 25,
            color: '#ef4444',
            scoreVal: 50,
            xpVal: 15,
            angle: 0,
            cooldown: Math.random() * 2,
            isBoss: false,
            // 特殊行動用
            subState: 0,
            orbitAngle: angle
        };

        switch (type) {
            case 'swarm':
                enemy.radius = 11;
                enemy.speed = 85 + this.wave * 2;
                enemy.hp = 18 + this.wave * 2;
                enemy.maxHp = enemy.hp;
                enemy.color = '#f87171';
                enemy.scoreVal = 40;
                enemy.xpVal = 10;
                break;
            case 'cruiser':
                enemy.radius = 22;
                enemy.speed = 36 + this.wave;
                enemy.hp = 90 + this.wave * 15;
                enemy.maxHp = enemy.hp;
                enemy.color = '#fb923c';
                enemy.scoreVal = 120;
                enemy.xpVal = 35;
                break;
            case 'gunner':
                enemy.radius = 16;
                enemy.speed = 50;
                enemy.hp = 45 + this.wave * 8;
                enemy.maxHp = enemy.hp;
                enemy.color = '#c084fc';
                enemy.scoreVal = 90;
                enemy.xpVal = 25;
                break;
            case 'dasher':
                enemy.radius = 13;
                enemy.speed = 60;
                enemy.hp = 30 + this.wave * 5;
                enemy.maxHp = enemy.hp;
                enemy.color = '#38bdf8';
                enemy.scoreVal = 70;
                enemy.xpVal = 20;
                break;
            case 'splitter':
                enemy.radius = 19;
                enemy.speed = 45;
                enemy.hp = 60 + this.wave * 10;
                enemy.maxHp = enemy.hp;
                enemy.color = '#a3e635';
                enemy.scoreVal = 110;
                enemy.xpVal = 30;
                break;
        }

        this.enemies.push(enemy);
    }

    spawnBoss() {
        const angle = -Math.PI / 2;
        const dist = 440;
        const boss = {
            id: 'boss',
            x: this.core.x + Math.cos(angle) * dist,
            y: this.core.y + Math.sin(angle) * dist,
            type: 'boss',
            radius: 46,
            speed: 25,
            hp: 650 + this.wave * 220,
            maxHp: 650 + this.wave * 220,
            color: '#e11d48',
            scoreVal: 2500,
            xpVal: 200,
            angle: 0,
            cooldown: 2.0,
            burstCooldown: 5.0,
            isBoss: true
        };
        this.enemies.push(boss);
    }

    // ==========================================
    // 5. プレイヤー射撃
    // ==========================================
    firePrimary() {
        const core = this.core;
        const angle = core.angle;
        const speed = 620;
        const dmg = 24 + core.fireRateLevel * 2;
        const pierce = 1 + core.pierceLevel;
        const explosive = core.explosiveLevel > 0 ? (28 + core.explosiveLevel * 10) : 0;

        // 砲口位置
        const barrelLen = 34;

        // 発射パターン
        const count = core.multiLevel;
        const spread = 0.14; // rad

        for (let i = 0; i < count; i++) {
            const offset = (i - (count - 1) / 2) * spread;
            const bAngle = angle + offset;
            const bx = core.x + Math.cos(angle) * barrelLen;
            const by = core.y + Math.sin(angle) * barrelLen;

            this.bullets.push({
                x: bx,
                y: by,
                vx: Math.cos(bAngle) * speed,
                vy: Math.sin(bAngle) * speed,
                radius: 4.5,
                dmg: dmg,
                pierce: pierce,
                explosive: explosive,
                life: 1.2
            });
        }

        this.sound.playShoot();

        // マズルフラッシュパーティクル
        for (let i = 0; i < 4; i++) {
            this.particles.push({
                x: core.x + Math.cos(angle) * barrelLen,
                y: core.y + Math.sin(angle) * barrelLen,
                vx: Math.cos(angle + (Math.random() - 0.5) * 0.6) * (Math.random() * 80 + 40),
                vy: Math.sin(angle + (Math.random() - 0.5) * 0.6) * (Math.random() * 80 + 40),
                radius: Math.random() * 3 + 1.5,
                color: '#00f0ff',
                alpha: 1,
                decay: 5
            });
        }
    }

    fireMissile() {
        if (this.enemies.length === 0) return;
        const core = this.core;
        const count = Math.min(3, core.missileLevel);

        for (let i = 0; i < count; i++) {
            const launchAngle = core.angle + (Math.random() - 0.5) * 1.5;
            this.missiles.push({
                x: core.x + Math.cos(launchAngle) * 20,
                y: core.y + Math.sin(launchAngle) * 20,
                vx: Math.cos(launchAngle) * 120,
                vy: Math.sin(launchAngle) * 120,
                angle: launchAngle,
                speed: 340,
                dmg: 55 + core.missileLevel * 15,
                target: null,
                life: 3.5,
                turnSpeed: 6.0
            });
        }
    }

    triggerEmp() {
        if (this.core.empCharge < this.core.empMax || this.state !== 'playing') return;
        this.core.empCharge = 0;
        this.updateHud();

        this.sound.playEmp();
        this.screenShake = 16;

        // 衝撃波エフェクト
        this.shockwaves.push({
            x: this.core.x,
            y: this.core.y,
            radius: 20,
            maxRadius: 520,
            speed: 850,
            color: '#d946ef',
            dmg: 120
        });

        // 敵弾全消滅
        this.enemyBullets.forEach(b => {
            for (let i = 0; i < 3; i++) {
                this.particles.push({
                    x: b.x, y: b.y,
                    vx: (Math.random() - 0.5) * 100,
                    vy: (Math.random() - 0.5) * 100,
                    radius: 2,
                    color: '#f43f5e',
                    alpha: 1,
                    decay: 4
                });
            }
        });
        this.enemyBullets = [];

        // 画面内の敵すべてに大ダメージ
        this.enemies.forEach(e => {
            e.hp -= 120;
            const pushAngle = Math.atan2(e.y - this.core.y, e.x - this.core.x);
            e.x += Math.cos(pushAngle) * 70;
            e.y += Math.sin(pushAngle) * 70;

            this.floatTexts.push({
                x: e.x, y: e.y,
                text: '120',
                color: '#d946ef',
                alpha: 1,
                vy: -35,
                size: 16
            });
        });
    }

    // ==========================================
    // 6. 更新サブロジック
    // ==========================================
    updateBullets(dt) {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const b = this.bullets[i];
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.life -= dt;

            // 画面外または寿命
            if (b.life <= 0 || b.x < -20 || b.x > this.canvas.width + 20 || b.y < -20 || b.y > this.canvas.height + 20) {
                this.bullets.splice(i, 1);
                continue;
            }

            // 敵との衝突判定
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                const e = this.enemies[j];
                const distSq = (b.x - e.x) ** 2 + (b.y - e.y) ** 2;
                const hitDist = b.radius + e.radius;

                if (distSq <= hitDist * hitDist) {
                    this.sound.playHit();
                    e.hp -= b.dmg;

                    this.addFloatText(e.x + (Math.random() - 0.5) * 14, e.y - 10, `${Math.round(b.dmg)}`, '#00f0ff', 12);

                    // 爆発属性
                    if (b.explosive > 0) {
                        this.triggerExplosion(b.x, b.y, b.explosive, b.dmg * 0.7);
                    }

                    // ヒットパーティクル
                    for (let p = 0; p < 4; p++) {
                        this.particles.push({
                            x: b.x, y: b.y,
                            vx: (Math.random() - 0.5) * 160,
                            vy: (Math.random() - 0.5) * 160,
                            radius: Math.random() * 2.5 + 1,
                            color: '#00f0ff',
                            alpha: 1,
                            decay: 4.5
                        });
                    }

                    b.pierce--;
                    if (b.pierce <= 0) {
                        this.bullets.splice(i, 1);
                        break;
                    }
                }
            }
        }
    }

    updateMissiles(dt) {
        for (let i = this.missiles.length - 1; i >= 0; i--) {
            const m = this.missiles[i];
            m.life -= dt;

            // 最も近いターゲットを検索
            let nearest = null;
            let minDistSq = Infinity;
            this.enemies.forEach(e => {
                const dSq = (e.x - m.x) ** 2 + (e.y - m.y) ** 2;
                if (dSq < minDistSq) {
                    minDistSq = dSq;
                    nearest = e;
                }
            });

            if (nearest) {
                const targetAngle = Math.atan2(nearest.y - m.y, nearest.x - m.x);
                let diff = targetAngle - m.angle;
                while (diff < -Math.PI) diff += Math.PI * 2;
                while (diff > Math.PI) diff -= Math.PI * 2;
                m.angle += diff * Math.min(1, dt * m.turnSpeed);
            }

            m.vx = Math.cos(m.angle) * m.speed;
            m.vy = Math.sin(m.angle) * m.speed;
            m.x += m.vx * dt;
            m.y += m.vy * dt;

            // スモークトレイル
            if (Math.random() < 0.6) {
                this.particles.push({
                    x: m.x, y: m.y,
                    vx: (Math.random() - 0.5) * 20,
                    vy: (Math.random() - 0.5) * 20,
                    radius: Math.random() * 3 + 2,
                    color: '#94a3b8',
                    alpha: 0.7,
                    decay: 2.5
                });
            }

            // 衝突判定
            let hit = false;
            for (let j = 0; j < this.enemies.length; j++) {
                const e = this.enemies[j];
                const dSq = (m.x - e.x) ** 2 + (m.y - e.y) ** 2;
                if (dSq <= (e.radius + 10) ** 2) {
                    hit = true;
                    break;
                }
            }

            if (hit || m.life <= 0) {
                this.triggerExplosion(m.x, m.y, 45, m.dmg);
                this.missiles.splice(i, 1);
            }
        }
    }

    triggerExplosion(x, y, radius, dmg) {
        this.sound.playExplosion(radius > 40);
        this.screenShake = Math.max(this.screenShake, 6);

        // 範囲内ダメージ
        this.enemies.forEach(e => {
            const dist = Math.hypot(e.x - x, e.y - y);
            if (dist <= radius + e.radius) {
                e.hp -= dmg;
                this.addFloatText(e.x, e.y - 12, `${Math.round(dmg)}`, '#f59e0b', 13);
            }
        });

        // 爆風エフェクト
        for (let i = 0; i < 18; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = Math.random() * radius * 3.5 + 20;
            this.particles.push({
                x, y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                radius: Math.random() * 4 + 2,
                color: Math.random() < 0.5 ? '#f59e0b' : '#ef4444',
                alpha: 1,
                decay: 2.8
            });
        }
    }

    updateEnemies(dt) {
        const core = this.core;

        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const e = this.enemies[i];

            // 死亡判定
            if (e.hp <= 0) {
                this.destroyEnemy(e, i);
                continue;
            }

            // 敵ごとの行動ロジック
            const dx = core.x - e.x;
            const dy = core.y - e.y;
            const dist = Math.hypot(dx, dy);
            const toCoreAngle = Math.atan2(dy, dx);
            e.angle = toCoreAngle;

            switch (e.type) {
                case 'swarm':
                case 'cruiser':
                    // コアへ直進
                    e.x += Math.cos(toCoreAngle) * e.speed * dt;
                    e.y += Math.sin(toCoreAngle) * e.speed * dt;
                    break;

                case 'gunner':
                    // 距離210px付近でホバリングして射撃
                    if (dist > 210) {
                        e.x += Math.cos(toCoreAngle) * e.speed * dt;
                        e.y += Math.sin(toCoreAngle) * e.speed * dt;
                    } else {
                        // 旋回
                        e.orbitAngle += dt * 0.6;
                        e.x = core.x + Math.cos(e.orbitAngle) * 210;
                        e.y = core.y + Math.sin(e.orbitAngle) * 210;
                    }
                    e.cooldown -= dt;
                    if (e.cooldown <= 0) {
                        e.cooldown = 2.4;
                        this.enemyShoot(e.x, e.y, toCoreAngle, 190);
                    }
                    break;

                case 'dasher':
                    // 外周接近後、チャージして猛突撃
                    if (e.subState === 0) {
                        e.x += Math.cos(toCoreAngle) * e.speed * dt;
                        e.y += Math.sin(toCoreAngle) * e.speed * dt;
                        if (dist < 260) {
                            e.subState = 1;
                            e.cooldown = 0.8; // チャージ時間
                        }
                    } else if (e.subState === 1) {
                        e.cooldown -= dt;
                        // 点滅チャージ
                        if (e.cooldown <= 0) {
                            e.subState = 2;
                            e.speed = 360;
                        }
                    } else if (e.subState === 2) {
                        // 突撃
                        e.x += Math.cos(toCoreAngle) * e.speed * dt;
                        e.y += Math.sin(toCoreAngle) * e.speed * dt;
                    }
                    break;

                case 'splitter':
                    e.x += Math.cos(toCoreAngle) * e.speed * dt;
                    e.y += Math.sin(toCoreAngle) * e.speed * dt;
                    break;

                case 'boss':
                    // ボスはゆっくりコアへ近づきつつ弾幕
                    if (dist > 180) {
                        e.x += Math.cos(toCoreAngle) * e.speed * dt;
                        e.y += Math.sin(toCoreAngle) * e.speed * dt;
                    }
                    e.cooldown -= dt;
                    if (e.cooldown <= 0) {
                        e.cooldown = 1.4;
                        // 3WAY弾
                        for (let s = -1; s <= 1; s++) {
                            this.enemyShoot(e.x, e.y, toCoreAngle + s * 0.28, 160);
                        }
                    }
                    e.burstCooldown -= dt;
                    if (e.burstCooldown <= 0) {
                        e.burstCooldown = 5.2;
                        // 8方向リング弾幕
                        for (let r = 0; r < 8; r++) {
                            const ringAng = (Math.PI * 2 / 8) * r;
                            this.enemyShoot(e.x, e.y, ringAng, 130);
                        }
                    }
                    break;
            }

            // コアとの体当たり判定
            if (dist <= core.radius + e.radius) {
                const crashDmg = e.isBoss ? 45 : (e.type === 'cruiser' ? 30 : 15);
                this.damageCore(crashDmg);
                this.sound.playExplosion(false);

                // 爆散
                this.triggerExplosion(e.x, e.y, 25, 0);
                this.enemies.splice(i, 1);
            }
        }
    }

    destroyEnemy(e, index) {
        this.enemies.splice(index, 1);
        this.kills++;
        this.score += e.scoreVal;

        // EMPチャージ加算
        this.core.empCharge = Math.min(this.core.empMax, this.core.empCharge + (e.isBoss ? 50 : 6));
        this.updateHud();

        this.sound.playExplosion(e.isBoss);
        this.screenShake = Math.max(this.screenShake, e.isBoss ? 15 : 4);

        // 分裂機の処理
        if (e.type === 'splitter') {
            for (let s = -1; s <= 1; s += 2) {
                const subAngle = e.angle + s * 0.6;
                this.enemies.push({
                    id: Math.random(),
                    x: e.x + Math.cos(subAngle) * 16,
                    y: e.y + Math.sin(subAngle) * 16,
                    type: 'swarm',
                    radius: 9,
                    speed: 100,
                    hp: 15,
                    maxHp: 15,
                    color: '#bef264',
                    scoreVal: 30,
                    xpVal: 8,
                    angle: subAngle,
                    isBoss: false
                });
            }
        }

        // XPオーブ生成
        const orbCount = e.isBoss ? 16 : (e.type === 'cruiser' ? 4 : 2);
        for (let o = 0; o < orbCount; o++) {
            const ang = Math.random() * Math.PI * 2;
            const dist = Math.random() * 30 + 10;
            this.xpOrbs.push({
                x: e.x + Math.cos(ang) * dist,
                y: e.y + Math.sin(ang) * dist,
                vx: Math.cos(ang) * 40,
                vy: Math.sin(ang) * 40,
                val: Math.ceil(e.xpVal / orbCount),
                radius: 4.5
            });
        }

        // 破片パーティクル
        const partCount = e.isBoss ? 35 : 12;
        for (let p = 0; p < partCount; p++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = Math.random() * 150 + 40;
            this.particles.push({
                x: e.x, y: e.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                radius: Math.random() * 3 + 1.5,
                color: e.color,
                alpha: 1,
                decay: 2.2
            });
        }
    }

    enemyShoot(x, y, angle, speed) {
        this.sound.playEnemyShoot();
        this.enemyBullets.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 5,
            dmg: 12,
            life: 4.5
        });
    }

    updateEnemyBullets(dt) {
        const core = this.core;

        for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
            const b = this.enemyBullets[i];
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.life -= dt;

            if (b.life <= 0 || b.x < -30 || b.x > this.canvas.width + 30 || b.y < -30 || b.y > this.canvas.height + 30) {
                this.enemyBullets.splice(i, 1);
                continue;
            }

            // コアとの衝突
            const distSq = (b.x - core.x) ** 2 + (b.y - core.y) ** 2;
            if (distSq <= (core.radius + b.radius) ** 2) {
                this.damageCore(b.dmg);
                this.enemyBullets.splice(i, 1);
                continue;
            }
        }
    }

    damageCore(amount) {
        const core = this.core;
        core.shieldRegenTimer = 0; // 被弾でリチャージタイマーリセット
        this.screenShake = Math.max(this.screenShake, 8);

        if (core.shield > 0) {
            this.sound.playShieldHit();
            if (core.shield >= amount) {
                core.shield -= amount;
                amount = 0;
            } else {
                amount -= core.shield;
                core.shield = 0;
            }
        }

        if (amount > 0) {
            this.sound.playHit();
            core.hp = Math.max(0, core.hp - amount);
        }

        this.updateHud();

        if (core.hp <= 0) {
            this.gameOver();
        }
    }

    updateDrones(dt) {
        const core = this.core;
        if (core.droneCount <= 0) return;

        const droneDist = 72;
        const total = core.droneCount;

        for (let i = 0; i < total; i++) {
            const ang = core.droneAngle + (Math.PI * 2 / total) * i;
            const dx = core.x + Math.cos(ang) * droneDist;
            const dy = core.y + Math.sin(ang) * droneDist;
            const dRadius = 9;

            // 敵弾を相殺
            for (let b = this.enemyBullets.length - 1; b >= 0; b--) {
                const eb = this.enemyBullets[b];
                const dSq = (eb.x - dx) ** 2 + (eb.y - dy) ** 2;
                if (dSq <= (eb.radius + dRadius) ** 2) {
                    this.enemyBullets.splice(b, 1);
                    this.sound.playHit();
                    for (let p = 0; p < 3; p++) {
                        this.particles.push({
                            x: eb.x, y: eb.y,
                            vx: (Math.random() - 0.5) * 80,
                            vy: (Math.random() - 0.5) * 80,
                            radius: 2,
                            color: '#00f0ff',
                            alpha: 1,
                            decay: 5
                        });
                    }
                }
            }

            // 敵への体当たり削り
            for (let e = 0; e < this.enemies.length; e++) {
                const en = this.enemies[e];
                const dSq = (en.x - dx) ** 2 + (en.y - dy) ** 2;
                if (dSq <= (en.radius + dRadius) ** 2) {
                    en.hp -= 40 * dt;
                    if (Math.random() < 0.2) {
                        this.sound.playHit();
                    }
                }
            }
        }
    }

    updateXpOrbs(dt) {
        const core = this.core;

        for (let i = this.xpOrbs.length - 1; i >= 0; i--) {
            const orb = this.xpOrbs[i];
            const dx = core.x - orb.x;
            const dy = core.y - orb.y;
            const dist = Math.hypot(dx, dy);
            const nx = dx / dist; // 正規化方向
            const ny = dy / dist;

            if (dist < core.magnetRange) {
                // 磁力圏内：強力な吸引
                const pullSpeed = 480;
                orb.vx += nx * pullSpeed * dt * 3;
                orb.vy += ny * pullSpeed * dt * 3;
                orb.x += orb.vx * dt;
                orb.y += orb.vy * dt;
            } else {
                // 磁力圏外：弱い重力でコアへゆっくり漂う（放置しても回収できる）
                const driftSpeed = 60;
                orb.vx = orb.vx * 0.92 + nx * driftSpeed * dt;
                orb.vy = orb.vy * 0.92 + ny * driftSpeed * dt;
                orb.x += orb.vx * dt;
                orb.y += orb.vy * dt;
            }

            // コアに到達でEXP獲得
            if (dist <= core.radius + orb.radius) {
                this.addExp(orb.val);
                this.xpOrbs.splice(i, 1);
            }
        }
    }

    addExp(amount) {
        this.exp += amount;
        this.score += amount * 5;

        if (this.exp >= this.expNeeded) {
            this.exp -= this.expNeeded;
            this.levelUp();
        }

        this.updateHud();
    }

    levelUp() {
        this.level++;
        this.expNeeded = Math.round(this.expNeeded * 1.35 + 20);
        this.sound.playLevelUp();

        // ポーズしてカード選択表示
        this.state = 'level_up';
        this.showUpgradeCards();
    }

    showUpgradeCards() {
        const container = this.dom.cardsContainer;
        container.innerHTML = '';

        // 利用可能なアップグレードをフィルタリング
        const available = UPGRADES.filter(u => {
            const currentLvl = this.upgradesTaken[u.id] || 0;
            return currentLvl < u.maxLevel;
        });

        // ランダム3枚シャッフル
        const shuffled = [...available].sort(() => 0.5 - Math.random());
        const choices = shuffled.slice(0, 3);

        choices.forEach(card => {
            const currentLvl = this.upgradesTaken[card.id] || 0;
            const nextLvl = currentLvl + 1;

            const cardEl = document.createElement('div');
            cardEl.className = `upgrade-card ${card.tier}`;
            cardEl.innerHTML = `
                <div class="card-icon">${card.icon}</div>
                <div class="card-title">${card.title}</div>
                <div class="card-level">RANK ${nextLvl} / ${card.maxLevel}</div>
                <div class="card-desc">${card.desc}</div>
            `;

            cardEl.addEventListener('click', () => {
                this.applyUpgrade(card);
            });

            container.appendChild(cardEl);
        });

        this.dom.upgradeOverlay.style.display = 'flex';
    }

    applyUpgrade(card) {
        this.upgradesTaken[card.id] = (this.upgradesTaken[card.id] || 0) + 1;
        const lvl = this.upgradesTaken[card.id];

        switch (card.id) {
            case 'multi':
                this.core.multiLevel = Math.min(5, this.core.multiLevel + 1);
                break;
            case 'rapid':
                this.core.fireRateLevel = lvl;
                break;
            case 'pierce':
                this.core.pierceLevel = lvl;
                break;
            case 'explosive':
                this.core.explosiveLevel = lvl;
                break;
            case 'drone':
                this.core.droneCount = lvl;
                break;
            case 'missile':
                this.core.missileLevel = lvl;
                break;
            case 'shield':
                this.core.maxShield += 30;
                this.core.shield = this.core.maxShield;
                break;
            case 'magnet':
                this.core.magnetRange += 80;
                break;
            case 'nanorepair':
                this.core.maxHp += 25;
                this.core.hp = Math.min(this.core.maxHp, this.core.hp + 50);
                break;
        }

        this.dom.upgradeOverlay.style.display = 'none';
        this.state = 'playing';
        this.updateHud();
    }

    updateShockwaves(dt) {
        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
            const sw = this.shockwaves[i];
            sw.radius += sw.speed * dt;
            if (sw.radius >= sw.maxRadius) {
                this.shockwaves.splice(i, 1);
            }
        }
    }

    updateParticles(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.alpha -= p.decay * dt;
            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    updateFloatTexts(dt) {
        for (let i = this.floatTexts.length - 1; i >= 0; i--) {
            const t = this.floatTexts[i];
            t.y += t.vy * dt;
            t.alpha -= dt * 1.5;
            if (t.alpha <= 0) {
                this.floatTexts.splice(i, 1);
            }
        }
    }

    addFloatText(x, y, text, color, size = 14) {
        this.floatTexts.push({
            x, y, text, color, size,
            alpha: 1,
            vy: -35
        });
    }

    gameOver() {
        this.state = 'game_over';
        this.sound.stopBgm();
        this.sound.playExplosion(true);

        this.dom.resultWave.textContent = `Wave ${this.wave}`;
        this.dom.resultKills.textContent = `${this.kills}`;
        this.dom.resultScore.textContent = this.score.toLocaleString();
        this.dom.resultLevel.textContent = `LV.${this.level}`;

        this.dom.gameoverOverlay.style.display = 'flex';
    }

    updateHud() {
        const core = this.core;
        this.dom.waveLabel.textContent = this.wave;
        this.dom.scoreLabel.textContent = this.score.toLocaleString();

        // HP
        this.dom.hpLabel.textContent = `${Math.ceil(core.hp)} / ${core.maxHp}`;
        this.dom.hpBar.style.width = `${Math.max(0, (core.hp / core.maxHp) * 100)}%`;

        // Shield
        this.dom.shieldLabel.textContent = `${Math.ceil(core.shield)} / ${core.maxShield}`;
        this.dom.shieldBar.style.width = `${Math.max(0, (core.shield / core.maxShield) * 100)}%`;

        // EMP
        const empPct = Math.min(100, (core.empCharge / core.empMax) * 100);
        this.dom.empBar.style.width = `${empPct}%`;
        const isEmpReady = core.empCharge >= core.empMax;
        this.dom.empLabel.textContent = isEmpReady ? 'READY' : `${Math.floor(empPct)}%`;
        this.dom.empBtn.classList.toggle('ready', isEmpReady);
        this.dom.empBtn.disabled = !isEmpReady;

        // EXP
        this.dom.levelLabel.textContent = `LV.${this.level} DEFENDER`;
        this.dom.expText.textContent = `${this.exp} / ${this.expNeeded} XP`;
        this.dom.expFill.style.width = `${Math.min(100, (this.exp / this.expNeeded) * 100)}%`;
    }

    // ==========================================
    // 7. レンダリング (Canvas)
    // ==========================================
    render() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.save();

        // 画面揺れオフセット
        if (this.screenShake > 0) {
            const ox = (Math.random() - 0.5) * this.screenShake;
            const oy = (Math.random() - 0.5) * this.screenShake;
            ctx.translate(ox, oy);
        }

        // 背景クリア
        ctx.fillStyle = '#030712';
        ctx.fillRect(0, 0, w, h);

        // サイバーグリッド線
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.04)';
        ctx.lineWidth = 1;
        const gridSize = 40;
        for (let x = 0; x < w; x += gridSize) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
        }
        for (let y = 0; y < h; y += gridSize) {
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
        }
        ctx.stroke();

        // 同心円レーダーリング
        const core = this.core;
        [80, 160, 240, 320, 400].forEach(rad => {
            ctx.beginPath();
            ctx.arc(core.x, core.y, rad, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.035)';
            ctx.stroke();
        });

        // 遠景星
        this.stars.forEach(s => {
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
            ctx.fill();
        });

        // XPオーブ
        this.xpOrbs.forEach(orb => {
            ctx.beginPath();
            ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#fbbf24';
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        // プレイヤー弾
        this.bullets.forEach(b => {
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#00f0ff';
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;

            // 弾頭グロー
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius * 0.5, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
        });

        // ミサイル
        this.missiles.forEach(m => {
            ctx.save();
            ctx.translate(m.x, m.y);
            ctx.rotate(m.angle);
            ctx.beginPath();
            ctx.fillStyle = '#e2e8f0';
            ctx.roundRect(-8, -3, 16, 6, 2);
            ctx.fill();
            ctx.beginPath();
            ctx.fillStyle = '#ef4444';
            ctx.arc(-8, 0, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // 敵弾
        this.enemyBullets.forEach(eb => {
            ctx.beginPath();
            ctx.arc(eb.x, eb.y, eb.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#f43f5e';
            ctx.shadowColor = '#f43f5e';
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        // 敵ユニット
        this.enemies.forEach(e => {
            this.renderEnemy(ctx, e);
        });

        // ドローン（迎撃ビット）
        if (core.droneCount > 0) {
            const droneDist = 72;
            const total = core.droneCount;
            for (let i = 0; i < total; i++) {
                const ang = core.droneAngle + (Math.PI * 2 / total) * i;
                const dx = core.x + Math.cos(ang) * droneDist;
                const dy = core.y + Math.sin(ang) * droneDist;

                ctx.save();
                ctx.translate(dx, dy);
                ctx.rotate(ang + Math.PI / 2);

                // オービット軌道リング
                ctx.beginPath();
                ctx.arc(0, 0, 8, 0, Math.PI * 2);
                ctx.fillStyle = '#38bdf8';
                ctx.shadowColor = '#00f0ff';
                ctx.shadowBlur = 8;
                ctx.fill();
                ctx.shadowBlur = 0;

                ctx.beginPath();
                ctx.arc(0, 0, 4, 0, Math.PI * 2);
                ctx.fillStyle = '#ffffff';
                ctx.fill();

                ctx.restore();
            }
        }

        // コア（防衛タレット）
        this.renderCore(ctx);

        // 衝撃波（EMP）
        this.shockwaves.forEach(sw => {
            ctx.beginPath();
            ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
            ctx.strokeStyle = sw.color;
            ctx.lineWidth = Math.max(2, (1 - sw.radius / sw.maxRadius) * 8);
            ctx.shadowColor = sw.color;
            ctx.shadowBlur = 16;
            ctx.stroke();
            ctx.shadowBlur = 0;
        });

        // パーティクル
        this.particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(0.5, p.radius), 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.fill();
            ctx.globalAlpha = 1.0;
        });

        // フローティングテキスト
        this.floatTexts.forEach(ft => {
            ctx.save();
            ctx.font = `bold ${ft.size}px 'Space Mono', monospace`;
            ctx.textAlign = 'center';
            ctx.fillStyle = ft.color;
            ctx.globalAlpha = Math.max(0, ft.alpha);
            ctx.shadowColor = ft.color;
            ctx.shadowBlur = 4;
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.restore();
        });

        // 照準ライン＆レティクル
        if (this.state === 'playing') {
            this.renderCrosshair(ctx);
        }

        // ボスHPバー（ボス生存時のみ画面上部に表示）
        const boss = this.enemies.find(e => e.isBoss);
        if (boss) {
            this.renderBossBar(ctx, boss);
        }

        ctx.restore();
    }

    renderEnemy(ctx, e) {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(e.angle);

        ctx.fillStyle = e.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;

        if (e.isBoss) {
            // ボス巨大艦
            ctx.beginPath();
            ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#881337';
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, 0, e.radius * 0.6, 0, Math.PI * 2);
            ctx.fillStyle = '#e11d48';
            ctx.fill();

            // 左右キャノン
            ctx.fillStyle = '#4c0519';
            ctx.fillRect(10, -32, 24, 10);
            ctx.fillRect(10, 22, 24, 10);
        } else if (e.type === 'cruiser') {
            // 重装甲艦（六角形）
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const ang = (Math.PI / 3) * i;
                const px = Math.cos(ang) * e.radius;
                const py = Math.sin(ang) * e.radius;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else if (e.type === 'gunner') {
            // 狙撃ドローン（菱形）
            ctx.beginPath();
            ctx.moveTo(e.radius * 1.2, 0);
            ctx.lineTo(0, -e.radius);
            ctx.lineTo(-e.radius * 0.8, 0);
            ctx.lineTo(0, e.radius);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else if (e.type === 'dasher') {
            // 突進機（鋭角アロー）
            ctx.beginPath();
            ctx.moveTo(e.radius * 1.4, 0);
            ctx.lineTo(-e.radius, -e.radius);
            ctx.lineTo(-e.radius * 0.4, 0);
            ctx.lineTo(-e.radius, e.radius);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else if (e.type === 'splitter') {
            // 分裂型（八角形・球体）
            ctx.beginPath();
            ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // コア核
            ctx.beginPath();
            ctx.arc(0, 0, e.radius * 0.5, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
        } else {
            // swarm（小型三角）
            ctx.beginPath();
            ctx.moveTo(e.radius, 0);
            ctx.lineTo(-e.radius, -e.radius * 0.8);
            ctx.lineTo(-e.radius * 0.4, 0);
            ctx.lineTo(-e.radius, e.radius * 0.8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        // HPバー（中・大型敵のみ）
        if (e.maxHp >= 40 && !e.isBoss) {
            const bw = 24;
            const bh = 3.5;
            const hpPct = Math.max(0, e.hp / e.maxHp);
            ctx.beginPath();
            ctx.fillStyle = 'rgba(0,0,0,0.6)';
            ctx.fillRect(-bw / 2, -e.radius - 8, bw, bh);
            ctx.beginPath();
            ctx.fillStyle = '#10b981';
            ctx.fillRect(-bw / 2, -e.radius - 8, bw * hpPct, bh);
        }

        ctx.restore();
    }

    renderCore(ctx) {
        const core = this.core;

        // シールドフィールド外輪
        if (core.shield > 0) {
            const sPct = core.shield / core.maxShield;
            ctx.beginPath();
            ctx.arc(core.x, core.y, core.radius + 14, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(0, 240, 255, ${0.25 + sPct * 0.45})`;
            ctx.lineWidth = 2.5;
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 12;
            ctx.stroke();
            ctx.shadowBlur = 0;
        }

        // コア基部（円形プラットフォーム）
        ctx.beginPath();
        ctx.arc(core.x, core.y, core.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();

        // 内部エネルギーセル
        ctx.beginPath();
        ctx.arc(core.x, core.y, core.radius * 0.55, 0, Math.PI * 2);
        ctx.fillStyle = '#0284c7';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        // 砲身（タレットバレル）
        ctx.save();
        ctx.translate(core.x, core.y);
        ctx.rotate(core.angle);

        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.5;

        const count = core.multiLevel;
        if (count === 1) {
            // シングル
            ctx.beginPath();
            ctx.fillRect(6, -4, 28, 8);
            ctx.strokeRect(6, -4, 28, 8);
        } else if (count === 2) {
            // ツインバレル
            ctx.beginPath();
            ctx.fillRect(6, -8, 28, 6);
            ctx.strokeRect(6, -8, 28, 6);
            ctx.beginPath();
            ctx.fillRect(6, 2, 28, 6);
            ctx.strokeRect(6, 2, 28, 6);
        } else {
            // 3WAY以上
            ctx.beginPath();
            ctx.fillRect(6, -4, 30, 8);
            ctx.strokeRect(6, -4, 30, 8);
            // 左右副砲
            ctx.save();
            ctx.rotate(0.18);
            ctx.fillRect(6, -3, 24, 6);
            ctx.strokeRect(6, -3, 24, 6);
            ctx.restore();
            ctx.save();
            ctx.rotate(-0.18);
            ctx.fillRect(6, -3, 24, 6);
            ctx.strokeRect(6, -3, 24, 6);
            ctx.restore();
        }

        // コアセンターハッチ
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();

        ctx.restore();
    }

    renderCrosshair(ctx) {
        const mx = this.mousePos.x;
        const my = this.mousePos.y;

        // 照準ポインタ
        ctx.beginPath();
        ctx.arc(mx, my, 8, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(mx - 12, my);
        ctx.lineTo(mx + 12, my);
        ctx.moveTo(mx, my - 12);
        ctx.lineTo(mx, my + 12);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
        ctx.stroke();

        // コアから照準への薄いガイドライン
        ctx.beginPath();
        ctx.moveTo(this.core.x, this.core.y);
        ctx.lineTo(mx, my);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.12)';
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    renderBossBar(ctx, boss) {
        const barW = 340;
        const barH = 12;
        const bx = (this.canvas.width - barW) / 2;
        const by = 22;

        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx - 4, by - 4, barW + 8, barH + 8, 4);
        ctx.fill();
        ctx.stroke();

        const pct = Math.max(0, boss.hp / boss.maxHp);
        ctx.beginPath();
        ctx.fillStyle = 'linear-gradient(90deg, #e11d48, #f43f5e)';
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(bx, by, barW * pct, barH);

        ctx.font = "bold 11px 'Space Mono', monospace";
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(`DREADNOUGHT CLASS BASTION - ${Math.ceil(boss.hp)} / ${boss.maxHp}`, this.canvas.width / 2, by - 8);
        ctx.restore();
    }
}

// 起動
window.addEventListener('DOMContentLoaded', () => {
    window.game = new MiniDefenderGame();
});
