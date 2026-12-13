/**
 * Mini Traffic - Crossroad Rush
 * 053 in Mini Games Collection
 */

// --- 音響システム ---
class TrafficAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
        try {
            const saved = localStorage.getItem('mini-traffic-muted');
            if (saved !== null) this.muted = JSON.parse(saved);
        } catch (e) {}
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playSwitch() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.07);
    }

    playPass() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.06); // E5

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.1);
    }

    playHonk() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        [440, 493.88].forEach(freq => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.19);
        });
    }

    playCrash() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        // 衝突ノイズ
        const bufferSize = this.ctx.sampleRate * 0.4;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.08));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.exponentialRampToValueAtTime(100, now + 0.35);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    playSiren() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(700, now);
        osc.frequency.linearRampToValueAtTime(950, now + 0.15);
        osc.frequency.linearRampToValueAtTime(700, now + 0.3);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.31);
    }

    playLevelUp() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + idx * 0.08);

            gain.gain.setValueAtTime(0.2, now + idx * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.08 + 0.25);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now + idx * 0.08);
            osc.stop(now + idx * 0.08 + 0.26);
        });
    }

    toggleMute() {
        this.muted = !this.muted;
        try {
            localStorage.setItem('mini-traffic-muted', JSON.stringify(this.muted));
        } catch (e) {}
        return this.muted;
    }
}

// --- 車種定義 ---
const VEHICLE_TYPES = {
    car: {
        name: '一般乗用車',
        length: 34,
        width: 18,
        speed: 3.3,
        accel: 0.14,
        color: '#38bdf8',
        points: 10,
        weight: 1.0
    },
    speedster: {
        name: 'スポーツカー',
        length: 32,
        width: 18,
        speed: 4.8,
        accel: 0.22,
        color: '#facc15',
        points: 20,
        weight: 0.4
    },
    bus: {
        name: '大型バス',
        length: 64,
        width: 22,
        speed: 2.3,
        accel: 0.08,
        color: '#34d399',
        points: 25,
        weight: 0.35
    },
    truck: {
        name: '輸送トラック',
        length: 50,
        width: 22,
        speed: 2.5,
        accel: 0.09,
        color: '#fb923c',
        points: 20,
        weight: 0.35
    },
    ambulance: {
        name: '救急車',
        length: 38,
        width: 20,
        speed: 4.6,
        accel: 0.2,
        color: '#ffffff',
        isEmergency: true,
        points: 60,
        weight: 0.15
    }
};

// --- レーン方向定義 ---
// 道路幅: 100px. 中心 (400, 270)
// W->E (東行き): y = 295
// E->W (西行き): y = 245
// N->S (南行き): x = 375
// S->N (北行き): x = 425
const LANES = {
    WE: { id: 'WE', axis: 'h', dir: 1, startX: -50, startY: 295, stopDist: 340, crossStart: 340, crossEnd: 460 },
    EW: { id: 'EW', axis: 'h', dir: -1, startX: 850, startY: 245, stopDist: 460, crossStart: 340, crossEnd: 460 },
    NS: { id: 'NS', axis: 'v', dir: 1, startX: 375, startY: -50, stopDist: 210, crossStart: 210, crossEnd: 330 },
    SN: { id: 'SN', axis: 'v', dir: -1, startX: 425, startY: 590, stopDist: 330, crossStart: 210, crossEnd: 330 }
};

// --- 車両クラス ---
class Vehicle {
    constructor(typeKey, laneKey) {
        this.typeKey = typeKey;
        this.type = VEHICLE_TYPES[typeKey];
        this.lane = LANES[laneKey];
        this.laneKey = laneKey;

        this.x = this.lane.startX;
        this.y = this.lane.startY;
        this.speed = 0;
        this.targetSpeed = this.type.speed;

        this.stopped = false;
        this.hasStopped = false; // スムーズ通過判定用
        this.waitingTime = 0; // 赤信号待機タイマー (秒)
        this.crashed = false;
        this.passed = false;
        this.sirenTimer = 0;
    }

    getFrontPos() {
        if (this.lane.axis === 'h') {
            return this.lane.dir === 1 ? this.x + this.type.length / 2 : this.x - this.type.length / 2;
        } else {
            return this.lane.dir === 1 ? this.y + this.type.length / 2 : this.y - this.type.length / 2;
        }
    }

    getBackPos() {
        if (this.lane.axis === 'h') {
            return this.lane.dir === 1 ? this.x - this.type.length / 2 : this.x + this.type.length / 2;
        } else {
            return this.lane.dir === 1 ? this.y - this.type.length / 2 : this.y + this.type.length / 2;
        }
    }

    isInIntersection() {
        if (this.lane.axis === 'h') {
            return this.x + this.type.length / 2 > 340 && this.x - this.type.length / 2 < 460;
        } else {
            return this.y + this.type.length / 2 > 210 && this.y - this.type.length / 2 < 330;
        }
    }

    isPastStopLine() {
        const front = this.getFrontPos();
        if (this.lane.axis === 'h') {
            return this.lane.dir === 1 ? front > this.lane.stopDist : front < this.lane.stopDist;
        } else {
            return this.lane.dir === 1 ? front > this.lane.stopDist : front < this.lane.stopDist;
        }
    }

    update(dt, isLightGo, leadVehicle) {
        if (this.crashed) return;

        // サイレン
        if (this.type.isEmergency) {
            this.sirenTimer += dt;
        }

        // 停止判定
        let mustStop = false;
        let distToTarget = Infinity;

        // 1. 信号による停止判定 (停止線をまだ越えていない場合)
        if (!isLightGo && !this.isPastStopLine()) {
            const front = this.getFrontPos();
            const d = this.lane.dir === 1 ? (this.lane.stopDist - front) : (front - this.lane.stopDist);
            if (d > 0 && d < 140) {
                mustStop = true;
                distToTarget = Math.min(distToTarget, d);
            }
        }

        // 2. 先行車との車間距離判定
        if (leadVehicle && !leadVehicle.crashed) {
            const myFront = this.getFrontPos();
            const leadBack = leadVehicle.getBackPos();
            const d = this.lane.dir === 1 ? (leadBack - myFront) : (myFront - leadBack);
            if (d > 0 && d < 90) {
                mustStop = true;
                distToTarget = Math.min(distToTarget, Math.max(0, d - 14));
            }
        }

        // 加減速
        if (mustStop) {
            if (distToTarget < 8) {
                this.speed = 0;
                this.stopped = true;
                this.hasStopped = true;
            } else {
                const decelRate = Math.min(this.speed, (distToTarget / 80) * this.type.speed);
                this.speed = Math.max(0, this.speed - 0.2);
                if (this.speed > decelRate) this.speed = decelRate;
                if (this.speed < 0.2) {
                    this.speed = 0;
                    this.stopped = true;
                    this.hasStopped = true;
                }
            }
        } else {
            this.stopped = false;
            if (this.speed < this.targetSpeed) {
                this.speed = Math.min(this.targetSpeed, this.speed + this.type.accel);
            }
        }

        // 待機時間計測
        if (this.stopped) {
            this.waitingTime += dt;
        } else if (this.waitingTime > 0) {
            this.waitingTime = Math.max(0, this.waitingTime - dt * 0.5);
        }

        // 位置前進
        if (this.lane.axis === 'h') {
            this.x += this.speed * this.lane.dir;
        } else {
            this.y += this.speed * this.lane.dir;
        }

        // 画面外脱出判定
        if ((this.lane.dir === 1 && this.getBackPos() > (this.lane.axis === 'h' ? 820 : 560)) ||
            (this.lane.dir === -1 && this.getBackPos() < -20)) {
            this.passed = true;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        const angle = this.lane.axis === 'h'
            ? (this.lane.dir === 1 ? 0 : Math.PI)
            : (this.lane.dir === 1 ? Math.PI / 2 : -Math.PI / 2);

        ctx.rotate(angle);

        const w = this.type.length;
        const h = this.type.width;

        // 影
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fillRect(-w / 2 + 2, -h / 2 + 3, w, h);

        // 車体
        ctx.fillStyle = this.type.color;
        ctx.beginPath();
        ctx.roundRect(-w / 2, -h / 2, w, h, 4);
        ctx.fill();

        // ルーフ・フロントガラス
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(-w / 6, -h / 2 + 3, w / 2.2, h - 6, 2);
        ctx.fill();

        // ヘッドライト（前照灯の光線）
        ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
        ctx.beginPath();
        ctx.moveTo(w / 2, -h / 2 + 2);
        ctx.lineTo(w / 2 + 45, -h / 2 - 12);
        ctx.lineTo(w / 2 + 45, h / 2 + 12);
        ctx.lineTo(w / 2, h / 2 - 2);
        ctx.closePath();
        ctx.fill();

        // ヘッドライトランプ本体
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(w / 2 - 2, -h / 2 + 1, 3, 4);
        ctx.fillRect(w / 2 - 2, h / 2 - 5, 3, 4);

        // テールランプ (赤)
        ctx.fillStyle = this.stopped ? '#ef4444' : '#991b1b';
        ctx.fillRect(-w / 2 - 1, -h / 2 + 1, 2, 4);
        ctx.fillRect(-w / 2 - 1, h / 2 - 5, 2, 4);

        // 救急車のパトランプ点滅
        if (this.type.isEmergency) {
            const isRed = Math.floor(this.sirenTimer * 8) % 2 === 0;
            ctx.fillStyle = isRed ? '#ef4444' : '#38bdf8';
            ctx.beginPath();
            ctx.arc(0, 0, 4, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();

        // 待機イライラインジケータ（待ち時間が長くなると出現）
        if (this.waitingTime > 4) {
            ctx.save();
            const pct = Math.min(1, (this.waitingTime - 4) / 12); // 4秒〜16秒
            ctx.fillStyle = pct > 0.7 ? '#ef4444' : '#f59e0b';
            ctx.beginPath();
            ctx.arc(this.x, this.y - 20, 6 + pct * 4, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#fff';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(pct > 0.7 ? '😡' : '⏳', this.x, this.y - 20);
            ctx.restore();
        }
    }
}

// --- メインゲームクラス ---
class TrafficGame {
    constructor() {
        this.audio = new TrafficAudio();
        this.canvas = document.getElementById('traffic-canvas');
        this.ctx = this.canvas.getContext('2d');

        // 信号状態: 'NS_GO' (南北青、東西赤) / 'EW_GO' (東西青、南北赤) / 'ALL_RED' (切替移行時間)
        this.lightState = 'NS_GO';
        this.targetLight = 'NS_GO';
        this.amberTimer = 0; // 切り替え猶予タイマー

        // ゲーム統計
        this.score = 0;
        this.passedCount = 0;
        this.level = 1;
        this.lives = 3;
        this.combo = 1.0;
        this.gameOver = false;

        // 車両リスト
        this.vehicles = [];
        this.particles = [];

        // スポーンタイマー
        this.spawnTimers = {
            WE: 0,
            EW: 0,
            NS: 0,
            SN: 0
        };

        this.lastTime = performance.now();
        this.initUI();
        this.startLoop();
    }

    initUI() {
        // サウンドボタン
        const soundBtn = document.getElementById('sound-btn');
        soundBtn.textContent = this.audio.muted ? '🔇' : '🔊';
        soundBtn.addEventListener('click', () => {
            const isMuted = this.audio.toggleMute();
            soundBtn.textContent = isMuted ? '🔇' : '🔊';
        });

        // リセットボタン
        document.getElementById('reset-button').addEventListener('click', () => this.resetGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.resetGame());

        // 信号切り替え操作
        const switchLights = () => {
            if (this.gameOver || this.amberTimer > 0) return;
            this.audio.playSwitch();

            const next = this.lightState === 'NS_GO' ? 'EW_GO' : 'NS_GO';
            this.targetLight = next;
            this.lightState = 'ALL_RED';
            this.amberTimer = 0.55; // 0.55秒の安全移行（黄信号）

            this.updateLightIndicators();
        };

        document.getElementById('switch-btn').addEventListener('click', switchLights);
        this.canvas.addEventListener('click', switchLights);

        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                switchLights();
            } else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
                e.preventDefault();
                if (this.lightState !== 'EW_GO' && this.amberTimer <= 0) switchLights();
            } else if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
                e.preventDefault();
                if (this.lightState !== 'NS_GO' && this.amberTimer <= 0) switchLights();
            }
        });

        this.updateStatsUI();
        this.updateLightIndicators();
    }

    resetGame() {
        this.score = 0;
        this.passedCount = 0;
        this.level = 1;
        this.lives = 3;
        this.combo = 1.0;
        this.gameOver = false;
        this.lightState = 'NS_GO';
        this.targetLight = 'NS_GO';
        this.amberTimer = 0;
        this.vehicles = [];
        this.particles = [];

        document.getElementById('gameover-modal').classList.add('hidden');
        this.setMessage('[SPACE] または下のボタンを押して信号を切り替え、安全に車を通過させよう！');
        this.updateStatsUI();
        this.updateLightIndicators();
    }

    setMessage(text, isAlert = false) {
        const msgEl = document.getElementById('message');
        msgEl.textContent = text;
        msgEl.style.borderColor = isAlert ? 'rgba(239, 68, 68, 0.5)' : 'rgba(56, 189, 248, 0.25)';
        msgEl.style.color = isAlert ? '#fca5a5' : '#bae6fd';
    }

    updateStatsUI() {
        document.getElementById('score-label').textContent = this.score;
        document.getElementById('passed-label').textContent = `${this.passedCount} 台`;
        document.getElementById('level-label').textContent = this.level;
        document.getElementById('combo-label').textContent = `x${this.combo.toFixed(1)}`;

        // ライフ
        const livesEl = document.getElementById('lives-display');
        let hearts = '';
        for (let i = 0; i < 3; i++) {
            hearts += i < this.lives ? '<span>❤️</span>' : '<span style="opacity:0.25">🖤</span>';
        }
        livesEl.innerHTML = hearts;
    }

    updateLightIndicators() {
        const nsPill = document.getElementById('ns-light-pill');
        const ewPill = document.getElementById('ew-light-pill');

        if (this.lightState === 'NS_GO') {
            nsPill.className = 'light-pill green';
            nsPill.textContent = 'GO 🟢';
            ewPill.className = 'light-pill red';
            ewPill.textContent = 'STOP 🔴';
        } else if (this.lightState === 'EW_GO') {
            nsPill.className = 'light-pill red';
            nsPill.textContent = 'STOP 🔴';
            ewPill.className = 'light-pill green';
            ewPill.textContent = 'GO 🟢';
        } else {
            // ALL_RED / 移行中
            nsPill.className = 'light-pill red';
            nsPill.textContent = 'SLOW 🟡';
            ewPill.className = 'light-pill red';
            ewPill.textContent = 'SLOW 🟡';
        }
    }

    spawnVehicle(laneKey) {
        // レベルに応じた出現比率
        const types = ['car', 'car', 'car', 'speedster', 'bus', 'truck'];
        if (Math.random() < 0.12 + this.level * 0.03) {
            types.push('ambulance');
        }
        const selectedType = types[Math.floor(Math.random() * types.length)];
        this.vehicles.push(new Vehicle(selectedType, laneKey));

        if (selectedType === 'ambulance') {
            this.audio.playSiren();
            this.setMessage('🚑 緊急車両が接近中！最優先で青信号にして通過させよう！', false);
        }
    }

    spawnParticles(x, y, color, count = 25) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.5 + Math.random() * 4.5;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 30 + Math.random() * 20,
                maxLife: 50,
                color,
                size: 2 + Math.random() * 4
            });
        }
    }

    checkCollisions() {
        // 水平車両 vs 垂直車両の交差内接触判定
        for (let i = 0; i < this.vehicles.length; i++) {
            const v1 = this.vehicles[i];
            if (v1.crashed || !v1.isInIntersection()) continue;

            for (let j = i + 1; j < this.vehicles.length; j++) {
                const v2 = this.vehicles[j];
                if (v2.crashed || !v2.isInIntersection()) continue;

                // 異なる軸同士のみ判定
                if (v1.lane.axis !== v2.lane.axis) {
                    const dx = Math.abs(v1.x - v2.x);
                    const dy = Math.abs(v1.y - v2.y);
                    const minDistX = (v1.lane.axis === 'h' ? v1.type.length : v1.type.width) / 2 +
                                     (v2.lane.axis === 'h' ? v2.type.length : v2.type.width) / 2 - 4;
                    const minDistY = (v1.lane.axis === 'v' ? v1.type.length : v1.type.width) / 2 +
                                     (v2.lane.axis === 'v' ? v2.type.length : v2.type.width) / 2 - 4;

                    if (dx < minDistX && dy < minDistY) {
                        // 衝突発生！
                        v1.crashed = true;
                        v2.crashed = true;
                        this.handleCrash((v1.x + v2.x) / 2, (v1.y + v2.y) / 2);
                        return;
                    }
                }
            }
        }
    }

    handleCrash(cx, cy) {
        this.audio.playCrash();
        this.spawnParticles(cx, cy, '#ef4444', 35);
        this.spawnParticles(cx, cy, '#f59e0b', 25);
        this.lives--;
        this.combo = 1.0;
        this.updateStatsUI();

        if (this.lives <= 0) {
            this.triggerGameOver('交差点で大破多重衝突事故が発生しました！');
        } else {
            this.setMessage(`💥 衝突事故が発生！残りライフ: ${this.lives}`, true);
        }
    }

    triggerGameOver(reason) {
        this.gameOver = true;
        document.getElementById('res-score').textContent = this.score;
        document.getElementById('res-passed').textContent = `${this.passedCount} 台`;
        document.getElementById('res-level').textContent = this.level;
        document.getElementById('gameover-reason').textContent = reason;
        document.getElementById('gameover-modal').classList.remove('hidden');
    }

    update(dt) {
        if (this.gameOver) return;

        // 黄信号移行タイマー
        if (this.amberTimer > 0) {
            this.amberTimer -= dt;
            if (this.amberTimer <= 0) {
                this.lightState = this.targetLight;
                this.updateLightIndicators();
            }
        }

        // 車両スポーン判定
        const spawnInterval = Math.max(1.4, 3.2 - this.level * 0.28);
        Object.keys(LANES).forEach(laneKey => {
            this.spawnTimers[laneKey] += dt;
            if (this.spawnTimers[laneKey] >= spawnInterval + (Math.random() * 1.5)) {
                // 先頭車両が十分離れているか確認
                const vehiclesInLane = this.vehicles.filter(v => v.laneKey === laneKey);
                const lastInLane = vehiclesInLane[vehiclesInLane.length - 1];
                let canSpawn = true;
                if (lastInLane) {
                    const startDist = Math.abs(lastInLane.getBackPos() - LANES[laneKey].startX);
                    if (startDist < 70) canSpawn = false;
                }

                if (canSpawn) {
                    this.spawnVehicle(laneKey);
                    this.spawnTimers[laneKey] = 0;
                }
            }
        });

        // 車両の更新
        const isNSGo = this.lightState === 'NS_GO';
        const isEWGo = this.lightState === 'EW_GO';

        // レーンごとに先行車を特定しながら更新
        Object.keys(LANES).forEach(laneKey => {
            const laneVehicles = this.vehicles.filter(v => v.laneKey === laneKey);
            for (let i = 0; i < laneVehicles.length; i++) {
                const v = laneVehicles[i];
                const lead = i > 0 ? laneVehicles[i - 1] : null;
                const isGo = v.lane.axis === 'v' ? isNSGo : isEWGo;

                v.update(dt, isGo, lead);

                // 待たされすぎによる渋滞破綻判定 (18秒以上停車)
                if (v.waitingTime >= 18) {
                    this.audio.playHonk();
                    this.triggerGameOver('交差点が激しい大渋滞に陥り、街の交通が完全に麻痺しました！');
                    return;
                }
            }
        });

        // 衝突判定
        this.checkCollisions();

        // 通過した車両・クラッシュした車両の処理
        for (let i = this.vehicles.length - 1; i >= 0; i--) {
            const v = this.vehicles[i];
            if (v.passed) {
                this.passedCount++;
                const bonus = v.hasStopped ? 1.0 : 1.5;
                const earned = Math.floor(v.type.points * this.combo * bonus);
                this.score += earned;
                this.combo = Math.min(4.0, this.combo + 0.1);

                this.audio.playPass();
                this.vehicles.splice(i, 1);

                // レベルアップ判定 (20台ごと)
                if (this.passedCount % 20 === 0) {
                    this.level++;
                    this.audio.playLevelUp();
                    this.setMessage(`🎉 LEVEL UP! レベル ${this.level} 到達！交通量が増加します！`, false);
                }

                this.updateStatsUI();
            } else if (v.crashed) {
                // クラッシュした車は煙を上げてから消去
                this.spawnParticles(v.x, v.y, '#94a3b8', 2);
                setTimeout(() => {
                    const idx = this.vehicles.indexOf(v);
                    if (idx !== -1) this.vehicles.splice(idx, 1);
                }, 1200);
            }
        }

        // パーティクル更新
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
            p.size *= 0.96;
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // 1. 背景（街並み・アスファルト）
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);

        // 街のブロック区画
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 0, 350, 220); // 左上
        ctx.fillRect(450, 0, 350, 220); // 右上
        ctx.fillRect(0, 320, 350, 220); // 左下
        ctx.fillRect(450, 320, 350, 220); // 右下

        // ビルの屋上装飾 / グリッド
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1;
        for (let x = 30; x < w; x += 50) {
            ctx.beginPath();
            ctx.moveTo(x, 0); ctx.lineTo(x, h);
            ctx.stroke();
        }

        // 2. 道路アスファルト
        ctx.fillStyle = '#1e2538';
        ctx.fillRect(0, 220, w, 100); // 水平道路
        ctx.fillRect(350, 0, 100, h); // 垂直道路

        // 交差点内部
        ctx.fillStyle = '#222c42';
        ctx.fillRect(350, 220, 100, 100);

        // 3. 白線・中央線・横断歩道
        ctx.save();
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 2;

        // 横断歩道 (ゼブラ)
        const drawCrosswalk = (x, y, w, h, vertical) => {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            if (vertical) {
                for (let yy = y; yy < y + h; yy += 12) {
                    ctx.fillRect(x, yy, w, 6);
                }
            } else {
                for (let xx = x; xx < x + w; xx += 12) {
                    ctx.fillRect(xx, y, 6, h);
                }
            }
        };

        drawCrosswalk(332, 220, 14, 100, true);  // 西アプローチ
        drawCrosswalk(454, 220, 14, 100, true);  // 東アプローチ
        drawCrosswalk(350, 202, 100, 14, false); // 北アプローチ
        drawCrosswalk(350, 324, 100, 14, false); // 南アプローチ

        // 停止線 (Stop lines)
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        // 西
        ctx.moveTo(346, 270); ctx.lineTo(346, 320);
        // 東
        ctx.moveTo(454, 220); ctx.lineTo(454, 270);
        // 北
        ctx.moveTo(350, 216); ctx.lineTo(400, 216);
        // 南
        ctx.moveTo(400, 324); ctx.lineTo(450, 324);
        ctx.stroke();

        // 道路中央の破線 (黄/白)
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 10]);

        // 水平道路
        ctx.beginPath();
        ctx.moveTo(0, 270); ctx.lineTo(330, 270);
        ctx.moveTo(470, 270); ctx.lineTo(w, 270);
        ctx.stroke();

        // 垂直道路
        ctx.beginPath();
        ctx.moveTo(400, 0); ctx.lineTo(400, 200);
        ctx.moveTo(400, 340); ctx.lineTo(400, h);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.restore();

        // 4. 車両描画
        this.vehicles.forEach(v => v.draw(ctx));

        // 5. 信号機描画 (交差点4角のポストとLED)
        const isNS = this.lightState === 'NS_GO';
        const isEW = this.lightState === 'EW_GO';
        const isAmber = this.lightState === 'ALL_RED';

        const drawTrafficLight = (x, y, isGreen, label) => {
            ctx.save();
            ctx.fillStyle = '#0b0f19';
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(x - 14, y - 14, 28, 28, 6);
            ctx.fill();
            ctx.stroke();

            // ランプ
            ctx.beginPath();
            ctx.arc(x, y, 9, 0, Math.PI * 2);
            if (isAmber) {
                ctx.fillStyle = '#f59e0b';
                ctx.shadowColor = '#f59e0b';
            } else if (isGreen) {
                ctx.fillStyle = '#10b981';
                ctx.shadowColor = '#10b981';
            } else {
                ctx.fillStyle = '#ef4444';
                ctx.shadowColor = '#ef4444';
            }
            ctx.shadowBlur = 12;
            ctx.fill();
            ctx.restore();
        };

        // 北西角 (東西向け信号)
        drawTrafficLight(330, 200, isEW, 'EW');
        // 南東角 (東西向け信号)
        drawTrafficLight(470, 340, isEW, 'EW');
        // 北東角 (南北向け信号)
        drawTrafficLight(470, 200, isNS, 'NS');
        // 南西角 (南北向け信号)
        drawTrafficLight(330, 340, isNS, 'NS');

        // 6. パーティクル描画 (衝突炎・スモーク)
        this.particles.forEach(p => {
            ctx.save();
            ctx.globalAlpha = p.life / p.maxLife;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    startLoop() {
        const loop = (now) => {
            const dt = Math.min(0.1, (now - this.lastTime) / 1000);
            this.lastTime = now;

            this.update(dt);
            this.draw();

            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }
}

// 起動
window.addEventListener('DOMContentLoaded', () => {
    new TrafficGame();
});
