/**
 * Mini Skate - Street Tricks
 * 050 in Mini Games Collection
 */

// --- 音響システム ---
class SkateAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.rollSource = null;
        this.rollGain = null;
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

    playOllie() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // テールを弾く「パチンッ」という音
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(380, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.09);

        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.11);
    }

    playTrick() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // 空中回転のシュパッという風切り
        osc.type = 'sine';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.12);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.19);
    }

    playLand() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // 着地の「ダンッ」という低音
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.12);

        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.15);
    }

    playGrind() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320 + Math.random() * 80, now);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.09);
    }

    playBail() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // クラッシュ音
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.28);

        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.32);
    }

    playScore() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.setValueAtTime(880, now + 0.08); // A5

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.26);
    }
}

const audio = new SkateAudio();

// --- DOM 取得 ---
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const scoreLabel = document.getElementById('score-label');
const comboLabel = document.getElementById('combo-label');
const distanceLabel = document.getElementById('distance-label');
const livesDisplay = document.getElementById('lives-display');
const messageElem = document.getElementById('message');
const trickPopup = document.getElementById('trick-popup');
const trickNameElem = document.getElementById('trick-name');
const trickScoreElem = document.getElementById('trick-score');

const jumpBtn = document.getElementById('jump-btn');
const trickBtns = document.querySelectorAll('.trick-btn');
const soundBtn = document.getElementById('sound-btn');
const resetBtn = document.getElementById('reset-button');

// --- 定数 & 設定 ---
const GROUND_Y = 370;
const SKATER_X = 180;
const GRAVITY = 1150;
const JUMP_FORCE = -460;

// トリック定義
const TRICK_DEFS = {
    kickflip: { name: 'KICKFLIP!', score: 300, duration: 0.38, rotationType: 'flip' },
    shuvit: { name: '360 SHUVIT!', score: 450, duration: 0.32, rotationType: 'shuvit' },
    indy: { name: 'INDY GRAB!', score: 600, duration: 0.44, rotationType: 'grab' }
};

// --- ゲーム状態 ---
const state = {
    score: 0,
    combo: 1.0,
    distance: 0,
    lives: 3,
    speed: 300,
    gameOver: false,

    // スケーター
    skater: {
        x: SKATER_X,
        y: GROUND_Y,
        vy: 0,
        state: 'ROLLING', // 'ROLLING', 'JUMPING', 'TRICKING', 'GRINDING', 'BAIL'
        currentTrick: null,
        trickTime: 0,
        boardRotation: 0,
        invincibleTime: 0,
        isHoldingJump: false,
        jumpHoldTimer: 0,
        airTricksCount: 0
    },

    // 障害物＆レール
    obstacles: [], // { type: 'CONE'|'BARREL'|'RAIL', x, y, width, height, cleared }
    nextObstacleDist: 400,

    // 背景パララックス
    bgFarX: 0,
    bgMidX: 0,
    bgRoadX: 0,

    // 火花＆パーティクル
    sparks: [],

    popupTimeout: null
};

// --- 初期化 ---
function initGame() {
    state.score = 0;
    state.combo = 1.0;
    state.distance = 0;
    state.lives = 3;
    state.speed = 300;
    state.gameOver = false;

    state.skater.y = GROUND_Y;
    state.skater.vy = 0;
    state.skater.state = 'ROLLING';
    state.skater.currentTrick = null;
    state.skater.trickTime = 0;
    state.skater.boardRotation = 0;
    state.skater.invincibleTime = 0;
    state.skater.isHoldingJump = false;
    state.skater.jumpHoldTimer = 0;
    state.skater.airTricksCount = 0;

    state.obstacles = [];
    state.nextObstacleDist = 500;
    state.sparks = [];

    updateHUD();
    setMessage('走行開始！[SPACE] でジャンプ、空中で [矢印キー] でトリックを繰り出そう！');
}

function updateHUD() {
    scoreLabel.textContent = Math.floor(state.score);
    comboLabel.textContent = `x${state.combo.toFixed(1)}`;
    distanceLabel.textContent = `${Math.floor(state.distance)} m`;

    let hearts = '';
    for (let i = 0; i < 3; i++) {
        hearts += (i < state.lives) ? '❤️' : '🖤';
    }
    livesDisplay.innerHTML = `<span>${hearts}</span>`;
}

function setMessage(txt) {
    messageElem.textContent = txt;
}

// ポップアップ表示
function showTrickPopup(name, scoreText) {
    trickNameElem.textContent = name;
    trickScoreElem.textContent = scoreText;
    trickPopup.classList.remove('hidden');

    if (state.popupTimeout) clearTimeout(state.popupTimeout);
    state.popupTimeout = setTimeout(() => {
        trickPopup.classList.add('hidden');
    }, 1100);
}

// --- 操作 ---
function handleJumpStart() {
    if (state.gameOver) return;
    audio.init();

    if (state.skater.state === 'ROLLING' || state.skater.state === 'GRINDING') {
        state.skater.state = 'JUMPING';
        state.skater.vy = JUMP_FORCE;
        state.skater.isHoldingJump = true;
        state.skater.jumpHoldTimer = 0;
        state.skater.currentTrick = null;
        state.skater.boardRotation = 0;
        state.skater.airTricksCount = 0;
        audio.playOllie();
    }
}

function handleJumpEnd() {
    state.skater.isHoldingJump = false;
}

function handleTrick(trickType) {
    if (state.gameOver) return;
    audio.init();

    const s = state.skater;
    // 空中にいる時のみ発動可能
    if (s.state === 'JUMPING' || s.state === 'TRICKING') {
        const def = TRICK_DEFS[trickType];
        if (!def) return;

        s.state = 'TRICKING';
        s.currentTrick = def;
        s.trickTime = 0;
        s.boardRotation = 0;
        s.airTricksCount++;

        audio.playTrick();
        setMessage(`AIR TRICK!! [${def.name}] 発動中！着地までに決めろ！`);
    }
}

// 転倒 (Bail)
function triggerBail(reason) {
    const s = state.skater;
    s.state = 'BAIL';
    s.currentTrick = null;
    s.invincibleTime = 1.6;
    state.combo = 1.0;
    state.lives--;

    audio.playBail();
    updateHUD();

    // 転倒火花
    for (let i = 0; i < 20; i++) {
        state.sparks.push({
            x: s.x,
            y: s.y,
            vx: (Math.random() - 0.5) * 200,
            vy: -Math.random() * 200,
            color: '#f43f5e',
            life: 0.6
        });
    }

    if (state.lives <= 0) {
        state.gameOver = true;
        setMessage(`💥 GAME OVER! 走行距離: ${Math.floor(state.distance)}m, 最終スコア: ${Math.floor(state.score)}点。[↻ リセット] でリベンジしよう！`);
    } else {
        setMessage(`💥 BAIL!! (${reason}) ライフ残り ${state.lives}！`);
        setTimeout(() => {
            if (!state.gameOver) {
                s.state = 'ROLLING';
                s.y = GROUND_Y;
                s.vy = 0;
            }
        }, 800);
    }
}

// 着地成功 (Landed)
function triggerLanding() {
    const s = state.skater;
    audio.playLand();

    if (s.currentTrick) {
        // トリック成功ボーナス
        const points = s.currentTrick.score * state.combo;
        state.score += points;
        state.combo += 0.5;
        audio.playScore();

        showTrickPopup(s.currentTrick.name, `+${Math.floor(points)} (x${state.combo.toFixed(1)})`);
        setMessage(`✨ PERFECT LANDING! ${s.currentTrick.name} 成功！コンボ継続中！`);
    }

    s.state = 'ROLLING';
    s.currentTrick = null;
    s.boardRotation = 0;
    s.y = GROUND_Y;
    s.vy = 0;
    updateHUD();
}

// --- 障害物生成 ---
function spawnObstacle() {
    const types = ['CONE', 'BARREL', 'RAIL'];
    const type = types[Math.floor(Math.random() * types.length)];

    let obs = null;
    if (type === 'CONE') {
        obs = { type: 'CONE', x: canvas.width + 40, y: GROUND_Y - 32, width: 26, height: 32, cleared: false };
    } else if (type === 'BARREL') {
        obs = { type: 'BARREL', x: canvas.width + 40, y: GROUND_Y - 48, width: 34, height: 48, cleared: false };
    } else {
        // レール（グラインド可能）
        obs = { type: 'RAIL', x: canvas.width + 40, y: GROUND_Y - 50, width: 170, height: 12, cleared: false };
    }

    state.obstacles.push(obs);
    state.nextObstacleDist = 380 + Math.random() * 260;
}

// --- 更新ロジック ---
function update(dt) {
    if (state.gameOver) return;

    // 速度と走行距離
    state.speed = Math.min(520, 300 + state.distance * 0.15);
    state.distance += (state.speed * dt) / 10;
    state.score += dt * 10 * state.combo;
    updateHUD();

    // 背景パララックス
    state.bgFarX = (state.bgFarX - state.speed * 0.15 * dt) % canvas.width;
    state.bgMidX = (state.bgMidX - state.speed * 0.5 * dt) % canvas.width;
    state.bgRoadX = (state.bgRoadX - state.speed * dt) % 40;

    const s = state.skater;

    // 無敵タイマー
    if (s.invincibleTime > 0) {
        s.invincibleTime -= dt;
    }

    // ジャンプ中の重力と可変ジャンプ力
    if (s.state === 'JUMPING' || s.state === 'TRICKING') {
        if (s.isHoldingJump && s.jumpHoldTimer < 0.22) {
            s.jumpHoldTimer += dt;
            s.vy += (GRAVITY * 0.4) * dt;
        } else {
            s.vy += GRAVITY * dt;
        }

        s.y += s.vy * dt;

        // トリックの進行
        if (s.state === 'TRICKING' && s.currentTrick) {
            s.trickTime += dt;
            const progress = s.trickTime / s.currentTrick.duration;
            s.boardRotation = progress * Math.PI * 2;

            if (progress >= 1.0) {
                // トリック技完了（空中で水平復帰）
                s.boardRotation = 0;
            }
        }

        // 着地判定
        if (s.y >= GROUND_Y) {
            s.y = GROUND_Y;
            s.vy = 0;

            if (s.state === 'TRICKING' && s.currentTrick) {
                const progress = s.trickTime / s.currentTrick.duration;
                if (progress < 0.82) {
                    // トリック回転が間に合わず激突
                    triggerBail('技の回転不足');
                } else {
                    triggerLanding();
                }
            } else {
                triggerLanding();
            }
        }
    }

    // レール上でのグラインド判定
    let onRail = false;
    state.obstacles.forEach(obs => {
        if (obs.type === 'RAIL') {
            const railTop = obs.y;
            const withinX = (s.x >= obs.x && s.x <= obs.x + obs.width);
            const closeY = Math.abs(s.y - railTop) < 14;

            if (withinX && closeY && s.vy >= 0 && s.state !== 'BAIL') {
                onRail = true;
                s.y = railTop;
                s.vy = 0;
                s.state = 'GRINDING';
                s.boardRotation = 0.25; // グラインド角度

                // グラインドスコア加算
                state.score += dt * 180 * state.combo;
                if (Math.random() < 0.3) {
                    audio.playGrind();
                }

                // 火花
                state.sparks.push({
                    x: s.x + 5,
                    y: s.y + 12,
                    vx: -state.speed * 0.8 + (Math.random() - 0.5) * 60,
                    vy: -Math.random() * 80,
                    color: '#fbbf24',
                    life: 0.25
                });
            }
        }
    });

    if (s.state === 'GRINDING' && !onRail) {
        // レール終了 -> 落下
        s.state = 'JUMPING';
        s.vy = 50;
    }

    // 障害物の移動と衝突判定
    for (let i = state.obstacles.length - 1; i >= 0; i--) {
        const obs = state.obstacles[i];
        obs.x -= state.speed * dt;

        // 通過チェック
        if (!obs.cleared && obs.x + obs.width < s.x) {
            obs.cleared = true;
            state.score += 50 * state.combo;
        }

        // コーンやドラム缶との激突判定
        if ((obs.type === 'CONE' || obs.type === 'BARREL') && s.invincibleTime <= 0 && s.state !== 'BAIL') {
            const boxSkater = { x: s.x - 12, y: s.y - 36, w: 24, h: 36 };
            const boxObs = { x: obs.x, y: obs.y, w: obs.width, h: obs.height };

            if (checkCollision(boxSkater, boxObs)) {
                triggerBail('障害物に激突');
            }
        }

        // 画面外除去
        if (obs.x + obs.width < -50) {
            state.obstacles.splice(i, 1);
        }
    }

    // 新たな障害物スポーン
    state.nextObstacleDist -= state.speed * dt;
    if (state.nextObstacleDist <= 0) {
        spawnObstacle();
    }

    // 火花パーティクル更新
    for (let i = state.sparks.length - 1; i >= 0; i--) {
        const p = state.sparks[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt * 2.5;
        if (p.life <= 0) {
            state.sparks.splice(i, 1);
        }
    }
}

function checkCollision(r1, r2) {
    return (
        r1.x < r2.x + r2.w &&
        r1.x + r1.w > r2.x &&
        r1.y < r2.y + r2.h &&
        r1.y + r1.h > r2.y
    );
}

// --- レンダリング ---
function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
    drawStreet();
    drawObstacles();
    drawSkater();
    drawSparks();
}

// サンセット・シティ背景
function drawBackground() {
    // 夕暮れ空のグラデーション
    const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    skyGrad.addColorStop(0, '#1e112a');
    skyGrad.addColorStop(0.5, '#4a154b');
    skyGrad.addColorStop(0.85, '#f43f5e');
    skyGrad.addColorStop(1, '#fbbf24');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, GROUND_Y);

    // 遠景のビル影 (多重スクロール)
    ctx.fillStyle = 'rgba(24, 10, 38, 0.7)';
    for (let i = -1; i < 9; i++) {
        const x = (i * 110 + state.bgFarX);
        const h = 90 + ((i * 37) % 80);
        ctx.fillRect(x, GROUND_Y - h, 75, h);
    }

    // 中景のビル群とヤシの木
    ctx.fillStyle = '#150921';
    for (let i = -1; i < 8; i++) {
        const x = (i * 140 + state.bgMidX);
        const h = 50 + ((i * 43) % 70);
        ctx.fillRect(x, GROUND_Y - h, 95, h);

        // ビルの窓の明かり
        ctx.fillStyle = 'rgba(251, 191, 36, 0.4)';
        for (let r = 0; r < 4; r++) {
            ctx.fillRect(x + 15, GROUND_Y - h + 12 + r * 12, 12, 6);
            ctx.fillRect(x + 45, GROUND_Y - h + 12 + r * 12, 12, 6);
        }
        ctx.fillStyle = '#150921';
    }
}

// ストリート道路描画
function drawStreet() {
    // アスファルト道路
    const roadGrad = ctx.createLinearGradient(0, GROUND_Y, 0, canvas.height);
    roadGrad.addColorStop(0, '#1e293b');
    roadGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);

    // 歩道との境界線（カーブ石・ネオン縁取り）
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(canvas.width, GROUND_Y);
    ctx.stroke();

    // 白破線（道路の中央ストライプ）
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 4;
    for (let x = state.bgRoadX - 40; x < canvas.width; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, GROUND_Y + 45);
        ctx.lineTo(x + 35, GROUND_Y + 45);
        ctx.stroke();
    }
}

// 障害物描画
function drawObstacles() {
    state.obstacles.forEach(obs => {
        ctx.save();
        if (obs.type === 'CONE') {
            // 三角コーン
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.moveTo(obs.x + obs.width / 2, obs.y);
            ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
            ctx.lineTo(obs.x, obs.y + obs.height);
            ctx.closePath();
            ctx.fill();

            // 白帯
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(obs.x + 4, obs.y + 14, obs.width - 8, 6);
        } else if (obs.type === 'BARREL') {
            // ドラム缶
            ctx.fillStyle = '#0284c7';
            ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
            // 補強リブ
            ctx.strokeStyle = '#0f172a';
            ctx.strokeRect(obs.x, obs.y + 14, obs.width, 2);
            ctx.strokeRect(obs.x, obs.y + 32, obs.width, 2);
        } else if (obs.type === 'RAIL') {
            // 金属グラインドレール
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(obs.x, obs.y, obs.width, 8);
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(obs.x, obs.y, obs.width, 8);

            // 支柱
            ctx.fillStyle = '#475569';
            ctx.fillRect(obs.x + 15, obs.y + 8, 8, GROUND_Y - obs.y - 8);
            ctx.fillRect(obs.x + obs.width - 23, obs.y + 8, 8, GROUND_Y - obs.y - 8);
        }
        ctx.restore();
    });
}

// スケーター描画
function drawSkater() {
    const s = state.skater;

    // 無敵点滅
    if (s.invincibleTime > 0 && Math.floor(Date.now() / 80) % 2 === 0) {
        return;
    }

    ctx.save();
    ctx.translate(s.x, s.y);

    // 転倒モーション
    if (s.state === 'BAIL') {
        ctx.rotate(0.9);
        // コケた体
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(-15, -15, 30, 16);
        // 頭
        ctx.fillStyle = '#fbcfe8';
        ctx.beginPath();
        ctx.arc(-22, -18, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
    }

    // 影
    if (s.y < GROUND_Y) {
        const dist = GROUND_Y - s.y;
        ctx.fillStyle = `rgba(0, 0, 0, ${Math.max(0.1, 0.4 - dist * 0.002)})`;
        ctx.beginPath();
        ctx.ellipse(0, dist + 2, 22, 6, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    // トリック・グラインドの回転傾き
    ctx.rotate(s.boardRotation);

    // スケートボード
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(-24, -4, 48, 6); // デッキ
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-20, -6, 40, 2); // グリップテープ

    // ウィール（車輪）
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-16, 4, 4, 0, Math.PI * 2);
    ctx.arc(16, 4, 4, 0, Math.PI * 2);
    ctx.fill();

    // スケーター人形 (ベクターキャラクター)
    const isCrouch = (s.state === 'ROLLING' && s.isHoldingJump);
    const bodyY = isCrouch ? -16 : -26;

    // 脚
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-12, -14, 8, 12);
    ctx.fillRect(4, -14, 8, 12);

    // 体 (パーカー)
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-10, bodyY, 20, 16);

    // 頭 & キャップ
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.arc(0, bodyY - 10, 8, 0, Math.PI * 2);
    ctx.fill();

    // つば付きキャップ
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-8, bodyY - 18, 16, 6);
    ctx.fillRect(2, bodyY - 14, 10, 3); // つば

    ctx.restore();
}

// 火花パーティクル描画
function drawSparks() {
    state.sparks.forEach(p => {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillRect(p.x, p.y, 3, 3);
        ctx.restore();
    });
}

// --- ゲームループ ---
let lastTime = performance.now();

function gameLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
}

// --- イベントリスナー ---
jumpBtn.addEventListener('mousedown', handleJumpStart);
window.addEventListener('mouseup', handleJumpEnd);
jumpBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    handleJumpStart();
});
window.addEventListener('touchend', handleJumpEnd);

trickBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const trick = btn.getAttribute('data-trick');
        handleTrick(trick);
    });
});

window.addEventListener('keydown', (e) => {
    audio.init();
    if (e.code === 'Space') {
        e.preventDefault();
        handleJumpStart();
    } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        handleTrick('kickflip');
    } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleTrick('shuvit');
    } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        handleTrick('indy');
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
        handleJumpEnd();
    }
});

// キャンバスクリックでもジャンプ
canvas.addEventListener('pointerdown', () => {
    handleJumpStart();
});
canvas.addEventListener('pointerup', () => {
    handleJumpEnd();
});

soundBtn.addEventListener('click', () => {
    audio.init();
    audio.muted = !audio.muted;
    soundBtn.textContent = audio.muted ? '🔇' : '🔊';
});

resetBtn.addEventListener('click', () => {
    audio.init();
    initGame();
});

// 開始
initGame();
requestAnimationFrame(gameLoop);
