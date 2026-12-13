/**
 * Mini Soccer - Penalty Shootout
 * 048 in Mini Games Collection
 */

// --- 音響システム (Web Audio API) ---
class SoccerAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playWhistle() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        // 笛のピピッという周波数
        osc.frequency.setValueAtTime(2400, now);
        osc.frequency.exponentialRampToValueAtTime(2600, now + 0.08);
        osc.frequency.setValueAtTime(2450, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(2800, now + 0.25);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.36);
    }

    playKick() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.15);
    }

    playNet() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        // ホワイトノイズによるネット着弾「バシュッ」
        const bufferSize = this.ctx.sampleRate * 0.25;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.linearRampToValueAtTime(200, now + 0.2);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    playPost() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // ポスト直撃「カァーン」
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1150, now);
        osc.frequency.exponentialRampToValueAtTime(700, now + 0.35);

        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.42);
    }

    playSave() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // キーパーのグローブ弾き音
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(90, now + 0.15);

        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.2);
    }

    playCheer() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 1.2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(600, now);
        filter.frequency.linearRampToValueAtTime(1200, now + 0.4);
        filter.frequency.linearRampToValueAtTime(400, now + 1.2);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(0.25, now + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    playOoh() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // 観客の落胆の声「おおぅ…」
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(150, now + 0.4);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.55);
    }
}

const audio = new SoccerAudio();

// --- DOM 要素の取得 ---
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const roundLabel = document.getElementById('round-label');
const turnLabel = document.getElementById('turn-label');
const playerScoreElem = document.getElementById('player-score');
const cpuScoreElem = document.getElementById('cpu-score');
const playerDots = document.getElementById('player-dots');
const cpuDots = document.getElementById('cpu-dots');
const commentary = document.getElementById('commentary');
const flashOverlay = document.getElementById('flash-overlay');
const flashTitle = document.getElementById('flash-title');
const flashSub = document.getElementById('flash-sub');

const kickerHud = document.getElementById('kicker-hud');
const keeperHud = document.getElementById('keeper-hud');
const aimCursor = document.getElementById('aim-cursor');
const powerCursor = document.getElementById('power-cursor');
const aimStateLabel = document.getElementById('aim-state');
const powerStateLabel = document.getElementById('power-state');
const kickActionBtn = document.getElementById('kick-action-btn');
const kickBtnText = document.getElementById('kick-btn-text');
const diveButtons = document.querySelectorAll('.dive-btn');

const soundBtn = document.getElementById('sound-btn');
const resetBtn = document.getElementById('reset-button');

// --- ゲーム定数 & ジオメトリ ---
// ゴールのCanvas上の座標（3D遠近感）
const GOAL = {
    xLeft: 220,
    xRight: 580,
    yCrossbar: 140,
    yGround: 250,
    depth: 60, // ネットの奥行き
    get width() { return this.xRight - this.xLeft; },
    get height() { return this.yGround - this.yCrossbar; },
    get centerX() { return (this.xLeft + this.xRight) / 2; }
};

const PENALTY_SPOT = {
    x: 400,
    y: 470
};

// --- ゲーム状態管理 ---
const state = {
    round: 1,
    turn: 'PLAYER', // 'PLAYER' (キッカー) or 'CPU' (キーパー)
    playerScore: 0,
    cpuScore: 0,
    playerAttempts: [], // true: scored, false: missed
    cpuAttempts: [],
    maxRounds: 5,
    isSuddenDeath: false,
    gameOver: false,

    // キッカー時ゲージ管理
    kickerPhase: 'WAITING', // 'WAITING', 'AIM_HORIZ', 'AIM_VERT', 'SHOOTING', 'SHOW_RESULT'
    aimAngle: 0, // -1.0 (最左) 〜 1.0 (最右)
    aimSpeed: 2.2,
    powerValue: 0.5, // 0.0 (下) 〜 1.0 (上)
    powerSpeed: 2.5,
    selectedAimX: 0,
    selectedPowerY: 0,

    // ボールアニメーション
    ball: {
        x: PENALTY_SPOT.x,
        y: PENALTY_SPOT.y,
        startX: PENALTY_SPOT.x,
        startY: PENALTY_SPOT.y,
        targetX: 400,
        targetY: 190,
        targetZ: 0, // 0: ゴールライン, >0: ネット奥
        scale: 1.0,
        progress: 0,
        rotation: 0,
        active: false,
        outcome: null, // 'GOAL', 'SAVED', 'POST', 'WIDE', 'OVER'
        curve: 0
    },

    // キーパーアニメーション
    keeper: {
        x: GOAL.centerX,
        y: GOAL.yGround,
        targetX: GOAL.centerX,
        targetY: GOAL.yGround,
        state: 'IDLE', // 'IDLE', 'DIVING', 'SAVED', 'FAILED'
        diveDir: 'center', // 'top-left', 'bottom-left', 'center', 'center-high', 'top-right', 'bottom-right'
        progress: 0,
        bobble: 0
    },

    // CPUキッカーの演出
    cpuKicker: {
        active: false,
        runProgress: 0,
        x: 400,
        y: 505
    },

    // ネットの揺れエフェクト
    netImpact: {
        active: false,
        x: 0,
        y: 0,
        power: 0,
        time: 0
    },

    // 歓声・紙吹雪パーティクル
    confetti: []
};

// --- 初期化 ---
function initGame() {
    state.round = 1;
    state.turn = 'PLAYER';
    state.playerScore = 0;
    state.cpuScore = 0;
    state.playerAttempts = [];
    state.cpuAttempts = [];
    state.isSuddenDeath = false;
    state.gameOver = false;
    state.confetti = [];

    renderScoreboard();
    startPlayerTurn();
}

// スコアボードの更新
function renderScoreboard() {
    playerScoreElem.textContent = state.playerScore;
    cpuScoreElem.textContent = state.cpuScore;

    if (state.isSuddenDeath) {
        roundLabel.textContent = `SUDDEN DEATH (R${state.round})`;
    } else {
        roundLabel.textContent = `ROUND ${Math.min(state.round, 5)} / 5`;
    }

    if (state.turn === 'PLAYER') {
        turnLabel.textContent = '⚽ YOUR KICK';
        turnLabel.style.color = '#38bdf8';
        turnLabel.style.borderColor = 'rgba(56, 189, 248, 0.4)';
    } else {
        turnLabel.textContent = '🧤 YOUR SAVE';
        turnLabel.style.color = '#f87171';
        turnLabel.style.borderColor = 'rgba(248, 113, 113, 0.4)';
    }

    // ドット描画
    renderDots(playerDots, state.playerAttempts);
    renderDots(cpuDots, state.cpuAttempts);
}

function renderDots(container, attempts) {
    const totalDots = Math.max(5, state.round);
    container.innerHTML = '';
    for (let i = 0; i < totalDots; i++) {
        const dot = document.createElement('span');
        dot.className = 'dot';
        if (i < attempts.length) {
            dot.classList.add(attempts[i] ? 'scored' : 'missed');
        }
        container.appendChild(dot);
    }
}

// 実況コメント
function setCommentary(text) {
    commentary.textContent = text;
}

// フラッシュ演出
function showFlash(title, sub, color = '#22c55e', duration = 1800) {
    flashTitle.textContent = title;
    flashTitle.style.color = color;
    flashSub.textContent = sub;
    flashOverlay.classList.remove('hidden');

    setTimeout(() => {
        flashOverlay.classList.add('hidden');
    }, duration);
}

// --- プレイヤー（キッカー）の開始 ---
function startPlayerTurn() {
    if (state.gameOver) return;

    state.turn = 'PLAYER';
    renderScoreboard();

    kickerHud.classList.remove('hidden');
    keeperHud.classList.add('hidden');

    state.kickerPhase = 'AIM_HORIZ';
    state.aimAngle = 0;
    state.powerValue = 0.5;

    resetPositions();

    aimStateLabel.textContent = 'SWINGING...';
    powerStateLabel.textContent = 'WAITING';
    kickBtnText.textContent = '左右コース決定 [SPACE]';
    setCommentary('あなたのシュート！左右に動くカーソルをタイミングよく止めてコースを狙おう。');

    audio.playWhistle();
}

// --- CPUキック（プレイヤーがキーパー）の開始 ---
function startCpuTurn() {
    if (state.gameOver) return;

    state.turn = 'CPU';
    renderScoreboard();

    kickerHud.classList.add('hidden');
    keeperHud.classList.remove('hidden');

    resetPositions();

    setCommentary('相手のキック！相手キッカーの助走開始！コースを読んでセーブしよう！');
    audio.playWhistle();

    state.cpuKicker.active = true;
    state.cpuKicker.runProgress = 0;
    state.cpuKicker.y = 510;
}

function resetPositions() {
    state.ball.x = PENALTY_SPOT.x;
    state.ball.y = PENALTY_SPOT.y;
    state.ball.startX = PENALTY_SPOT.x;
    state.ball.startY = PENALTY_SPOT.y;
    state.ball.scale = 1.0;
    state.ball.progress = 0;
    state.ball.active = false;
    state.ball.rotation = 0;
    state.ball.curve = 0;

    state.keeper.x = GOAL.centerX;
    state.keeper.y = GOAL.yGround;
    state.keeper.targetX = GOAL.centerX;
    state.keeper.targetY = GOAL.yGround;
    state.keeper.state = 'IDLE';
    state.keeper.progress = 0;

    state.netImpact.active = false;
}

// --- キッカー操作（クリック・スペースキー） ---
function handleKickAction() {
    if (state.turn !== 'PLAYER' || state.ball.active || state.gameOver) return;

    if (state.kickerPhase === 'AIM_HORIZ') {
        // コース決定
        state.selectedAimX = Math.sin(state.aimAngle);
        state.kickerPhase = 'AIM_VERT';
        aimStateLabel.textContent = state.selectedAimX < -0.85 ? 'WIDE LEFT' : (state.selectedAimX > 0.85 ? 'WIDE RIGHT' : 'LOCKED');
        powerStateLabel.textContent = 'SWINGING...';
        kickBtnText.textContent = '高さ＆パワー決定 [SPACE]';
        setCommentary('コース決定！次は上下の高さ・威力をストップ！高すぎると枠上アウト！');
    } else if (state.kickerPhase === 'AIM_VERT') {
        // 高さ・パワー決定
        state.selectedPowerY = state.powerValue;
        state.kickerPhase = 'SHOOTING';
        powerStateLabel.textContent = `${Math.round(state.selectedPowerY * 100)}%`;
        kickBtnText.textContent = 'SHOOT!';
        setCommentary('シュート放たれた！入れっ！');

        executePlayerShoot();
    }
}

// プレイヤーのシュート実行
function executePlayerShoot() {
    audio.playKick();

    // 狙いのコースをCanvas座標に変換
    // selectedAimX: -1.0 〜 1.0
    // ゴール幅: GOAL.width (360px), center: 400
    const margin = 50; // 枠外までの許容範囲
    const targetX = GOAL.centerX + state.selectedAimX * (GOAL.width / 2 + margin);

    // selectedPowerY: 0.0 (下) 〜 1.0 (上)
    // 0.0 -> 地面付近 (245)
    // 0.8 -> クロスバー付近 (140)
    // 1.0 -> クロスバーの上 (90)
    const targetY = GOAL.yGround - state.selectedPowerY * (GOAL.height + 40);

    state.ball.startX = PENALTY_SPOT.x;
    state.ball.startY = PENALTY_SPOT.y;
    state.ball.targetX = targetX;
    state.ball.targetY = targetY;
    state.ball.active = true;
    state.ball.progress = 0;
    state.ball.curve = (Math.random() - 0.5) * 30;

    // CPUキーパーのAI判断
    // ヤマを張る（5方向）
    const diveOptions = ['top-left', 'bottom-left', 'center', 'center-high', 'top-right', 'bottom-right'];
    // プレイヤーの狙いに少し引き寄せつつ、完全一致するかどうか
    const correctDive = getDiveDirectionFromTarget(targetX, targetY);

    // CPUのセーブ確率（コースが厳しいほどGKが届かない）
    let cpuDive = diveOptions[Math.floor(Math.random() * diveOptions.length)];
    // 40%の確率でコースを当てるが、ポスト際かつ高パワーならセーブ不可
    if (Math.random() < 0.45) {
        cpuDive = correctDive;
    }

    state.keeper.diveDir = cpuDive;
    state.keeper.state = 'DIVING';
    state.keeper.progress = 0;
    setKeeperTarget(state.keeper, cpuDive);

    // 結果の先行判定
    const isInsideGoal = (targetX >= GOAL.xLeft + 10 && targetX <= GOAL.xRight - 10 && targetY >= GOAL.yCrossbar + 10 && targetY <= GOAL.yGround);
    const isPost = (Math.abs(targetX - GOAL.xLeft) < 14 || Math.abs(targetX - GOAL.xRight) < 14) && targetY <= GOAL.yGround && targetY >= GOAL.yCrossbar - 10;
    const isCrossbar = targetX >= GOAL.xLeft && targetX <= GOAL.xRight && Math.abs(targetY - GOAL.yCrossbar) < 14;

    if (!isInsideGoal) {
        if (isPost || isCrossbar) {
            state.ball.outcome = 'POST';
        } else if (targetY < GOAL.yCrossbar) {
            state.ball.outcome = 'OVER';
        } else {
            state.ball.outcome = 'WIDE';
        }
    } else {
        // 枠内！GKが読んでいるか判定
        if (cpuDive === correctDive) {
            // コースと高さをドンピシャで読まれた
            // ただしポスト際ギリギリ（隅）ならGK届かずゴールの可能性も
            const cornerProximity = Math.abs(state.selectedAimX) > 0.72 && state.selectedPowerY > 0.65;
            if (cornerProximity && Math.random() < 0.5) {
                state.ball.outcome = 'GOAL';
            } else {
                state.ball.outcome = 'SAVED';
            }
        } else {
            state.ball.outcome = 'GOAL';
        }
    }
}

// 目標座標からダイブ方向を判定
function getDiveDirectionFromTarget(x, y) {
    const isLeft = x < GOAL.centerX - 40;
    const isRight = x > GOAL.centerX + 40;
    const isTop = y < GOAL.yCrossbar + (GOAL.height / 2);

    if (isLeft) return isTop ? 'top-left' : 'bottom-left';
    if (isRight) return isTop ? 'top-right' : 'bottom-right';
    return isTop ? 'center-high' : 'center';
}

function setKeeperTarget(keeper, diveDir) {
    switch (diveDir) {
        case 'top-left':
            keeper.targetX = GOAL.xLeft + 50;
            keeper.targetY = GOAL.yCrossbar + 35;
            break;
        case 'bottom-left':
            keeper.targetX = GOAL.xLeft + 40;
            keeper.targetY = GOAL.yGround - 15;
            break;
        case 'top-right':
            keeper.targetX = GOAL.xRight - 50;
            keeper.targetY = GOAL.yCrossbar + 35;
            break;
        case 'bottom-right':
            keeper.targetX = GOAL.xRight - 40;
            keeper.targetY = GOAL.yGround - 15;
            break;
        case 'center-high':
            keeper.targetX = GOAL.centerX;
            keeper.targetY = GOAL.yCrossbar + 30;
            break;
        case 'center':
        default:
            keeper.targetX = GOAL.centerX;
            keeper.targetY = GOAL.yGround - 10;
            break;
    }
}

// --- キーパー操作（プレイヤーが守る） ---
function handleKeeperDive(diveDir) {
    if (state.turn !== 'CPU' || state.ball.active || state.gameOver) return;

    state.keeper.diveDir = diveDir;
    state.keeper.state = 'DIVING';
    state.keeper.progress = 0;
    setKeeperTarget(state.keeper, diveDir);

    setCommentary(`守護神ダイブ！[${getDiveLabel(diveDir)}] へ跳んだ！`);
    executeCpuShoot(diveDir);
}

function getDiveLabel(dir) {
    const labels = {
        'top-left': '左上',
        'bottom-left': '左下',
        'center': '中央',
        'center-high': '中央高め',
        'top-right': '右上',
        'bottom-right': '右下'
    };
    return labels[dir] || dir;
}

// CPUのシュート実行
function executeCpuShoot(playerDiveDir) {
    audio.playKick();

    // CPUのシュートコース決定
    const targetDirs = ['top-left', 'bottom-left', 'center', 'top-right', 'bottom-right'];
    const chosenDir = targetDirs[Math.floor(Math.random() * targetDirs.length)];

    let targetX = GOAL.centerX;
    let targetY = GOAL.yGround - 40;

    switch (chosenDir) {
        case 'top-left':
            targetX = GOAL.xLeft + 45;
            targetY = GOAL.yCrossbar + 30;
            break;
        case 'bottom-left':
            targetX = GOAL.xLeft + 40;
            targetY = GOAL.yGround - 20;
            break;
        case 'top-right':
            targetX = GOAL.xRight - 45;
            targetY = GOAL.yCrossbar + 30;
            break;
        case 'bottom-right':
            targetX = GOAL.xRight - 40;
            targetY = GOAL.yGround - 20;
            break;
        case 'center':
            targetX = GOAL.centerX + (Math.random() - 0.5) * 40;
            targetY = GOAL.yGround - 40;
            break;
    }

    // 10%の確率でCPUが枠外ミス
    if (Math.random() < 0.12) {
        if (Math.random() < 0.5) {
            targetX = Math.random() < 0.5 ? GOAL.xLeft - 30 : GOAL.xRight + 30;
        } else {
            targetY = GOAL.yCrossbar - 30;
        }
    }

    state.ball.startX = PENALTY_SPOT.x;
    state.ball.startY = PENALTY_SPOT.y;
    state.ball.targetX = targetX;
    state.ball.targetY = targetY;
    state.ball.active = true;
    state.ball.progress = 0;
    state.ball.curve = (Math.random() - 0.5) * 20;

    const isInside = (targetX >= GOAL.xLeft && targetX <= GOAL.xRight && targetY >= GOAL.yCrossbar && targetY <= GOAL.yGround);

    if (!isInside) {
        state.ball.outcome = targetY < GOAL.yCrossbar ? 'OVER' : 'WIDE';
    } else {
        // プレイヤーのダイブ方向と一致しているか
        if (playerDiveDir === chosenDir) {
            state.ball.outcome = 'SAVED';
        } else {
            state.ball.outcome = 'GOAL';
        }
    }
}

// --- ボール到達時のリザルト処理 ---
function onBallReached() {
    state.ball.active = false;

    if (state.turn === 'PLAYER') {
        if (state.ball.outcome === 'GOAL') {
            audio.playNet();
            audio.playCheer();
            state.playerScore++;
            state.playerAttempts.push(true);
            triggerNetImpact(state.ball.targetX, state.ball.targetY);
            showFlash('GOAL!!', 'ゴールネットを揺らした！ナイスシュート！', '#22c55e');
            createConfetti(state.ball.targetX, state.ball.targetY, '#4ade80');
        } else if (state.ball.outcome === 'SAVED') {
            audio.playSave();
            audio.playOoh();
            state.playerAttempts.push(false);
            showFlash('SAVED!!', 'キーパーにコースを完全に読まれた！', '#f87171');
        } else if (state.ball.outcome === 'POST') {
            audio.playPost();
            audio.playOoh();
            state.playerAttempts.push(false);
            showFlash('POST HIT!!', '無情のポスト直撃！', '#fbbf24');
        } else {
            audio.playOoh();
            state.playerAttempts.push(false);
            showFlash('MISS!!', state.ball.outcome === 'OVER' ? 'ふかして枠上へ消えた…' : '枠の外へ外れた…', '#ef4444');
        }

        renderScoreboard();
        checkMatchFlowAfterPlayer();
    } else {
        // CPUターン
        if (state.ball.outcome === 'GOAL') {
            audio.playNet();
            state.cpuScore++;
            state.cpuAttempts.push(true);
            triggerNetImpact(state.ball.targetX, state.ball.targetY);
            showFlash('GOAL...', '相手のシュートが決まってしまった…', '#ef4444');
        } else if (state.ball.outcome === 'SAVED') {
            audio.playSave();
            audio.playCheer();
            state.cpuAttempts.push(false);
            showFlash('SUPER SAVE!!', '神がかり的なセーブでゴール死守！', '#38bdf8');
            createConfetti(state.keeper.x, state.keeper.y, '#38bdf8');
        } else {
            state.cpuAttempts.push(false);
            showFlash('CPU MISS!!', '相手が枠外へ外した！命拾い！', '#22c55e');
        }

        renderScoreboard();
        checkMatchFlowAfterCpu();
    }
}

// ネットの衝撃エフェクト発生
function triggerNetImpact(x, y) {
    state.netImpact.active = true;
    state.netImpact.x = x;
    state.netImpact.y = y;
    state.netImpact.power = 1.0;
    state.netImpact.time = 0;
}

// プレイヤーキック後の試合進行判定
function checkMatchFlowAfterPlayer() {
    setTimeout(() => {
        // 通常5本制での途中コールド判定
        if (!state.isSuddenDeath && state.round <= 5) {
            const playerRemaining = 5 - state.playerAttempts.length;
            const cpuRemaining = 5 - state.cpuAttempts.length;

            if (state.playerScore > state.cpuScore + cpuRemaining) {
                endGame(true, '勝利！圧倒的な差で優勝を掴み取った！');
                return;
            }
        }

        startCpuTurn();
    }, 2000);
}

// CPUキック後の試合進行判定
function checkMatchFlowAfterCpu() {
    setTimeout(() => {
        const pLen = state.playerAttempts.length;
        const cLen = state.cpuAttempts.length;

        if (!state.isSuddenDeath) {
            const playerRemaining = 5 - pLen;
            const cpuRemaining = 5 - cLen;

            // CPU逆転不能判定
            if (state.cpuScore > state.playerScore + playerRemaining) {
                endGame(false, '敗北…相手チームの勝利。リベンジしよう！');
                return;
            }
            if (state.playerScore > state.cpuScore + cpuRemaining) {
                endGame(true, '勝利！PK戦を制した！');
                return;
            }

            if (pLen >= 5 && cLen >= 5) {
                if (state.playerScore === state.cpuScore) {
                    state.isSuddenDeath = true;
                    state.round++;
                    showFlash('SUDDEN DEATH!', '5本で決着つかず！1本勝負のサドンデス突入！', '#facc15', 2500);
                    setTimeout(startPlayerTurn, 2600);
                    return;
                } else {
                    endGame(state.playerScore > state.cpuScore, state.playerScore > state.cpuScore ? '勝利！歓喜のPK戦勝利！' : '敗北…惜しくも届かず！');
                    return;
                }
            }
        } else {
            // サドンデス判定 (両者同じ本数蹴った時点で差があれば終了)
            if (pLen === cLen) {
                if (state.playerScore !== state.cpuScore) {
                    endGame(state.playerScore > state.cpuScore, state.playerScore > state.cpuScore ? 'サドンデス勝利！！見事な決着！' : 'サドンデス敗北…');
                    return;
                }
            }
        }

        state.round++;
        startPlayerTurn();
    }, 2000);
}

// 試合終了
function endGame(isWin, msg) {
    state.gameOver = true;
    if (isWin) {
        audio.playCheer();
        for (let i = 0; i < 60; i++) {
            createConfetti(canvas.width / 2, 200, ['#38bdf8', '#22c55e', '#facc15', '#ec4899'][i % 4]);
        }
    }
    showFlash(isWin ? 'VICTORY!! 🏆' : 'GAME OVER', msg, isWin ? '#22c55e' : '#ef4444', 6000);
    setCommentary(`試合終了！ ${isWin ? '勝利おめでとう！' : 'ドンマイ！'} [↻ リセット] ボタンで再戦できます。`);
}

// 紙吹雪パーティクル
function createConfetti(x, y, color) {
    for (let i = 0; i < 25; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 6;
        state.confetti.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 3,
            color,
            size: 4 + Math.random() * 5,
            life: 1.0,
            decay: 0.015 + Math.random() * 0.02
        });
    }
}

// --- メインループとレンダリング ---
let lastTime = performance.now();

function update(dt) {
    // ゲージ更新
    if (state.turn === 'PLAYER' && !state.ball.active && !state.gameOver) {
        if (state.kickerPhase === 'AIM_HORIZ') {
            state.aimAngle += state.aimSpeed * dt;
            const normX = Math.sin(state.aimAngle); // -1.0 〜 1.0
            const pct = (normX + 1) / 2 * 100;
            aimCursor.style.left = `${pct}%`;
        } else if (state.kickerPhase === 'AIM_VERT') {
            state.powerValue += state.powerSpeed * dt;
            if (state.powerValue > 1.0) {
                state.powerValue = 1.0;
                state.powerSpeed = -Math.abs(state.powerSpeed);
            } else if (state.powerValue < 0.0) {
                state.powerValue = 0.0;
                state.powerSpeed = Math.abs(state.powerSpeed);
            }
            powerCursor.style.left = `${state.powerValue * 100}%`;
        }
    }

    // ボールアニメーション
    if (state.ball.active) {
        state.ball.progress += dt * 1.55; // 約0.65秒でゴール到達
        if (state.ball.progress >= 1.0) {
            state.ball.progress = 1.0;
            onBallReached();
        }

        const t = state.ball.progress;
        // 遠近法：徐々に奥へ縮小
        state.ball.scale = 1.0 - t * 0.62; // 1.0 -> 0.38

        // 水平方向
        const curveOffset = Math.sin(t * Math.PI) * state.ball.curve;
        state.ball.x = state.ball.startX + (state.ball.targetX - state.ball.startX) * t + curveOffset;

        // 垂直方向 (放物線)
        const straightY = state.ball.startY + (state.ball.targetY - state.ball.startY) * t;
        const arch = Math.sin(t * Math.PI) * -35;
        state.ball.y = straightY + arch;

        state.ball.rotation += dt * 18;
    }

    // キーパーアニメーション
    if (state.keeper.state === 'DIVING') {
        state.keeper.progress += dt * 2.2;
        if (state.keeper.progress > 1.0) state.keeper.progress = 1.0;

        const ease = 1 - Math.pow(1 - state.keeper.progress, 3);
        state.keeper.x = GOAL.centerX + (state.keeper.targetX - GOAL.centerX) * ease;
        state.keeper.y = GOAL.yGround + (state.keeper.targetY - GOAL.yGround) * ease;
    } else {
        // 待機時の小刻みな揺れ
        state.keeper.bobble += dt * 6;
    }

    // ネットの揺れ
    if (state.netImpact.active) {
        state.netImpact.time += dt * 8;
        state.netImpact.power *= 0.93;
        if (state.netImpact.power < 0.02) {
            state.netImpact.active = false;
        }
    }

    // 紙吹雪
    for (let i = state.confetti.length - 1; i >= 0; i--) {
        const c = state.confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.15; // 重力
        c.life -= c.decay;
        if (c.life <= 0) {
            state.confetti.splice(i, 1);
        }
    }
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawStadium();
    drawGoalNet();
    drawGoalFrame();
    drawGoalkeeper();
    drawBall();
    drawKicker();
    drawConfetti();
}

// スタジアムピッチ背景描画
function drawStadium() {
    // 夜間スタジアムの夜空と照明
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 160);
    skyGrad.addColorStop(0, '#040b08');
    skyGrad.addColorStop(1, '#0e2318');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, 160);

    // スタジアム観客席の光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(0, 70, canvas.width, 70);

    for (let i = 0; i < 40; i++) {
        const x = (i * 27 + (Date.now() * 0.02) % 30) % canvas.width;
        const y = 80 + (i % 5) * 10;
        ctx.fillStyle = i % 7 === 0 ? 'rgba(255, 255, 255, 0.7)' : 'rgba(100, 200, 150, 0.2)';
        ctx.fillRect(x, y, 3, 3);
    }

    // ピッチ（芝生）
    const pitchGrad = ctx.createLinearGradient(0, 140, 0, canvas.height);
    pitchGrad.addColorStop(0, '#155e2d');
    pitchGrad.addColorStop(1, '#1e833f');
    ctx.fillStyle = pitchGrad;
    ctx.fillRect(0, 140, canvas.width, canvas.height - 140);

    // 芝生のストライプ模様
    const stripeCount = 9;
    for (let i = 0; i < stripeCount; i++) {
        if (i % 2 === 0) {
            const y1 = 140 + (i / stripeCount) * (canvas.height - 140);
            const y2 = 140 + ((i + 1) / stripeCount) * (canvas.height - 140);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.07)';
            ctx.fillRect(0, y1, canvas.width, y2 - y1);
        }
    }

    // ペナルティエリアの白線（パースペクティブ）
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 3;

    // ゴールライン
    ctx.beginPath();
    ctx.moveTo(100, GOAL.yGround);
    ctx.lineTo(700, GOAL.yGround);
    ctx.stroke();

    // ペナルティエリア枠線
    ctx.beginPath();
    ctx.moveTo(150, GOAL.yGround);
    ctx.lineTo(40, canvas.height);
    ctx.moveTo(650, GOAL.yGround);
    ctx.lineTo(760, canvas.height);
    ctx.stroke();

    // ペナルティマーク
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(PENALTY_SPOT.x, PENALTY_SPOT.y, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // ペナルティアーク（円弧）
    ctx.beginPath();
    ctx.ellipse(PENALTY_SPOT.x, PENALTY_SPOT.y - 10, 80, 25, 0, Math.PI * 0.1, Math.PI * 0.9, true);
    ctx.stroke();

    ctx.restore();
}

// ゴールネットの描画
function drawGoalNet() {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1;

    const cols = 24;
    const rows = 12;

    for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        const t = r / rows;
        let y = GOAL.yCrossbar + t * (GOAL.yGround - GOAL.yCrossbar);

        // ネット揺れの変形
        if (state.netImpact.active) {
            const distY = Math.abs(y - state.netImpact.y);
            const wave = Math.sin(state.netImpact.time - distY * 0.08) * state.netImpact.power * 15;
            y += wave;
        }

        ctx.moveTo(GOAL.xLeft, y);
        ctx.lineTo(GOAL.xRight, y);
        ctx.stroke();
    }

    for (let c = 0; c <= cols; c++) {
        ctx.beginPath();
        const t = c / cols;
        let x = GOAL.xLeft + t * (GOAL.xRight - GOAL.xLeft);

        if (state.netImpact.active) {
            const distX = Math.abs(x - state.netImpact.x);
            const wave = Math.cos(state.netImpact.time - distX * 0.08) * state.netImpact.power * 12;
            x += wave;
        }

        ctx.moveTo(x, GOAL.yCrossbar);
        ctx.lineTo(x, GOAL.yGround);
        ctx.stroke();
    }

    // ネットの奥行き（側面と天井）
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.beginPath();
    ctx.moveTo(GOAL.xLeft, GOAL.yCrossbar);
    ctx.lineTo(GOAL.xLeft + 25, GOAL.yCrossbar - 25);
    ctx.lineTo(GOAL.xRight - 25, GOAL.yCrossbar - 25);
    ctx.lineTo(GOAL.xRight, GOAL.yCrossbar);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
}

// ゴールフレーム（ポスト・クロスバー）の描画
function drawGoalFrame() {
    ctx.save();
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#f8fafc';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;

    ctx.beginPath();
    // 左ポスト -> クロスバー -> 右ポスト
    ctx.moveTo(GOAL.xLeft, GOAL.yGround);
    ctx.lineTo(GOAL.xLeft, GOAL.yCrossbar);
    ctx.lineTo(GOAL.xRight, GOAL.yCrossbar);
    ctx.lineTo(GOAL.xRight, GOAL.yGround);
    ctx.stroke();

    ctx.restore();
}

// ゴールキーパーの描画
function drawGoalkeeper() {
    ctx.save();
    const kx = state.keeper.x;
    let ky = state.keeper.y;

    if (state.keeper.state === 'IDLE') {
        ky += Math.sin(state.keeper.bobble) * 2;
    }

    const isCpuGK = (state.turn === 'PLAYER'); // プレイヤー攻撃時はGKは相手(赤/黄)
    const jerseyColor = isCpuGK ? '#ef4444' : '#0284c7';
    const gloveColor = '#facc15';

    // キーパーの影
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(kx, GOAL.yGround + 2, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // ダイブ姿勢
    if (state.keeper.state === 'DIVING') {
        const isLeft = state.keeper.diveDir.includes('left');
        const isRight = state.keeper.diveDir.includes('right');
        const angle = isLeft ? -0.55 : (isRight ? 0.55 : 0);

        ctx.translate(kx, ky - 30);
        ctx.rotate(angle);

        // 体（ユニフォーム）
        ctx.fillStyle = jerseyColor;
        ctx.fillRect(-12, -15, 24, 30);

        // 頭
        ctx.fillStyle = '#fbcfe8';
        ctx.beginPath();
        ctx.arc(0, -25, 10, 0, Math.PI * 2);
        ctx.fill();

        // 髪
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(0, -28, 9, Math.PI, Math.PI * 2);
        ctx.fill();

        // 伸ばした腕とグローブ
        ctx.fillStyle = jerseyColor;
        ctx.fillRect(-18, -35, 8, 22);
        ctx.fillRect(10, -35, 8, 22);

        ctx.fillStyle = gloveColor;
        ctx.beginPath();
        ctx.arc(-14, -38, 8, 0, Math.PI * 2);
        ctx.arc(14, -38, 8, 0, Math.PI * 2);
        ctx.fill();

        // 脚
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-10, 15, 8, 20);
        ctx.fillRect(2, 15, 8, 20);
    } else {
        // 直立構え姿勢
        // 体
        ctx.fillStyle = jerseyColor;
        ctx.fillRect(kx - 14, ky - 48, 28, 28);

        // 頭
        ctx.fillStyle = '#fbcfe8';
        ctx.beginPath();
        ctx.arc(kx, ky - 58, 11, 0, Math.PI * 2);
        ctx.fill();

        // 髪
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(kx, ky - 61, 10, Math.PI, Math.PI * 2);
        ctx.fill();

        // 横に広げた腕とグローブ
        ctx.fillStyle = jerseyColor;
        ctx.fillRect(kx - 26, ky - 44, 12, 8);
        ctx.fillRect(kx + 14, ky - 44, 12, 8);

        ctx.fillStyle = gloveColor;
        ctx.beginPath();
        ctx.arc(kx - 28, ky - 40, 7, 0, Math.PI * 2);
        ctx.arc(kx + 28, ky - 40, 7, 0, Math.PI * 2);
        ctx.fill();

        // パンツ＆脚
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(kx - 12, ky - 20, 10, 18);
        ctx.fillRect(kx + 2, ky - 20, 10, 18);

        // シューズ
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(kx - 14, ky - 2, 12, 6);
        ctx.fillRect(kx + 2, ky - 2, 12, 6);
    }

    ctx.restore();
}

// サッカーボールの描画
function drawBall() {
    const b = state.ball;
    const radius = 18 * b.scale;

    ctx.save();

    // ボールの影
    const shadowDist = (b.startY - b.y) * 0.15;
    ctx.fillStyle = `rgba(0, 0, 0, ${Math.max(0.1, 0.45 - shadowDist * 0.005)})`;
    ctx.beginPath();
    ctx.ellipse(b.x, b.y + shadowDist + radius * 0.6, radius * 1.1, radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // ボール本体
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rotation);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // ボールの五角形パターン（クラシックサッカーボール）
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 5; i++) {
        const ang = (i * Math.PI * 2) / 5;
        const px = Math.cos(ang) * radius * 0.75;
        const py = Math.sin(ang) * radius * 0.75;
        ctx.beginPath();
        ctx.arc(px, py, radius * 0.22, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
}

// キッカーの描画（助走とキックモーション）
function drawKicker() {
    if (state.ball.active && state.ball.progress > 0.4) return;

    ctx.save();
    const isPlayer = (state.turn === 'PLAYER');
    const jerseyColor = isPlayer ? '#0284c7' : '#ef4444';
    const x = 360;
    const y = 490;

    // 影
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(x, y + 25, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // キッカーの体
    ctx.fillStyle = jerseyColor;
    ctx.fillRect(x - 14, y - 25, 28, 30);

    // 背番号
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Space Mono';
    ctx.textAlign = 'center';
    ctx.fillText('10', x, y - 5);

    // 頭
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.arc(x, y - 35, 11, 0, Math.PI * 2);
    ctx.fill();

    // 髪
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(x, y - 38, 11, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();

    // 脚
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 12, y + 5, 10, 20);
    ctx.fillRect(x + 2, y + 5, 10, 20);

    // スパイク
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x - 14, y + 22, 12, 6);
    ctx.fillRect(x + 2, y + 22, 12, 6);

    ctx.restore();
}

// 紙吹雪描画
function drawConfetti() {
    for (const c of state.confetti) {
        ctx.save();
        ctx.fillStyle = c.color;
        ctx.globalAlpha = Math.max(0, c.life);
        ctx.fillRect(c.x, c.y, c.size, c.size);
        ctx.restore();
    }
}

// ゲームループ
function gameLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
}

// --- イベントリスナー設定 ---
kickActionBtn.addEventListener('click', () => {
    audio.init();
    handleKickAction();
});

diveButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        audio.init();
        const dive = btn.getAttribute('data-dive');
        handleKeeperDive(dive);
    });
});

window.addEventListener('keydown', (e) => {
    audio.init();
    if (e.code === 'Space') {
        e.preventDefault();
        if (state.turn === 'PLAYER') {
            handleKickAction();
        } else if (state.turn === 'CPU' && !state.ball.active) {
            handleKeeperDive('center');
        }
    } else if (state.turn === 'CPU' && !state.ball.active) {
        if (e.code === 'ArrowLeft') {
            e.preventDefault();
            handleKeeperDive(e.shiftKey ? 'top-left' : 'bottom-left');
        } else if (e.code === 'ArrowRight') {
            e.preventDefault();
            handleKeeperDive(e.shiftKey ? 'top-right' : 'bottom-right');
        } else if (e.code === 'ArrowUp') {
            e.preventDefault();
            handleKeeperDive('center-high');
        } else if (e.code === 'ArrowDown') {
            e.preventDefault();
            handleKeeperDive('center');
        }
    }
});

// Canvasクリックでもシュート可能
canvas.addEventListener('pointerdown', () => {
    audio.init();
    if (state.turn === 'PLAYER') {
        handleKickAction();
    }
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
