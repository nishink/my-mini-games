/**
 * Mini Curling - Ice Tactics
 * 049 in Mini Games Collection
 */

// --- 音響システム ---
class CurlingAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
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

    playClack() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // 花崗岩ストーン同士の硬い衝突音
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.08);

        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.12);
    }

    playSweep() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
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
        filter.frequency.setValueAtTime(1500, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    playGlide() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.linearRampToValueAtTime(70, now + 0.25);

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.26);
    }

    playCheer() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.8;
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

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }
}

const audio = new CurlingAudio();

// --- DOM 取得 ---
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const endLabel = document.getElementById('end-label');
const turnLabel = document.getElementById('turn-label');
const playerScoreElem = document.getElementById('player-score');
const cpuScoreElem = document.getElementById('cpu-score');
const powerLabel = document.getElementById('power-label');
const messageElem = document.getElementById('message');
const sweepIndicator = document.getElementById('sweep-indicator');

const aimControls = document.getElementById('aim-controls');
const sweepControls = document.getElementById('sweep-controls');
const throwBtn = document.getElementById('throw-btn');
const sweepBtn = document.getElementById('sweep-btn');
const heatBar = document.getElementById('heat-bar');

const curlLeftBtn = document.getElementById('curl-left');
const curlNoneBtn = document.getElementById('curl-none');
const curlRightBtn = document.getElementById('curl-right');

const soundBtn = document.getElementById('sound-btn');
const resetBtn = document.getElementById('reset-button');

// --- リンク＆ゲーム定数 ---
const TEE = { x: 400, y: 150 }; // ハウスの中心
const HOUSE_RADII = [115, 80, 45, 18]; // 外枠(青), 白, 赤, ボタン(中心)
const HOG_LINE_Y = 300;
const BACK_LINE_Y = 32;
const HACK_POS = { x: 400, y: 495 };
const STONE_RADIUS = 14;

// --- ゲーム状態 ---
const state = {
    end: 1,
    maxEnds: 3,
    turnCount: 0, // 0..3 (各エンド計4投: P0, C0, P1, C1)
    currentTeam: 'YELLOW', // 'YELLOW' (YOU) or 'RED' (CPU)
    playerScore: 0,
    cpuScore: 0,
    gameOver: false,

    // 投球フェーズ: 'AIMING', 'CHARGING', 'SLIDING', 'END_SUMMARY'
    phase: 'AIMING',
    aimAngle: -Math.PI / 2, // 上向き
    power: 0,
    charging: false,
    chargeStartTime: 0,
    curlSpin: 0, // -1: 左, 0: 直進, 1: 右

    // スイープ
    sweepHeat: 0, // 0.0 〜 1.0

    // ストーン群
    stones: [], // { x, y, vx, vy, team: 'YELLOW'|'RED', spin, active, stopped }

    // 現在滑走中のストーン
    movingStone: null,

    // 氷の粉パーティクル
    iceDust: []
};

// --- 初期化 ---
function initGame() {
    state.end = 1;
    state.turnCount = 0;
    state.playerScore = 0;
    state.cpuScore = 0;
    state.gameOver = false;
    startEnd(1);
}

function startEnd(endNum) {
    state.end = endNum;
    state.turnCount = 0;
    state.stones = [];
    state.movingStone = null;
    state.iceDust = [];
    startTurn();
}

function startTurn() {
    if (state.gameOver) return;

    // 0: Player, 1: CPU, 2: Player, 3: CPU
    state.currentTeam = (state.turnCount % 2 === 0) ? 'YELLOW' : 'RED';
    state.aimAngle = -Math.PI / 2;
    state.power = 0;
    state.charging = false;
    state.sweepHeat = 0;

    updateHUD();

    if (state.currentTeam === 'YELLOW') {
        state.phase = 'AIMING';
        aimControls.classList.remove('hidden');
        sweepControls.classList.add('hidden');
        sweepIndicator.classList.add('hidden');
        setMessage('あなたの番です。角度を合わせ、[投球ボタン] を長押ししてパワーを溜めてください。');
    } else {
        state.phase = 'CPU_THINKING';
        aimControls.classList.add('hidden');
        sweepControls.classList.add('hidden');
        sweepIndicator.classList.add('hidden');
        setMessage('CPUが投球コースを思考中…');
        setTimeout(executeCpuTurn, 1200);
    }
}

function updateHUD() {
    endLabel.textContent = `${state.end} / ${state.maxEnds}`;
    playerScoreElem.textContent = state.playerScore;
    cpuScoreElem.textContent = state.cpuScore;
    powerLabel.textContent = `${Math.round(state.power * 100)}%`;

    if (state.currentTeam === 'YELLOW') {
        turnLabel.textContent = 'YOU (YELLOW)';
        turnLabel.className = 'player-turn';
    } else {
        turnLabel.textContent = 'CPU (RED)';
        turnLabel.className = 'cpu-turn';
    }
}

function setMessage(txt) {
    messageElem.textContent = txt;
}

// --- プレイヤーの投球操作 ---
function setCurl(spin) {
    state.curlSpin = spin;
    curlLeftBtn.classList.toggle('active', spin === -1);
    curlNoneBtn.classList.toggle('active', spin === 0);
    curlRightBtn.classList.toggle('active', spin === 1);
}

function startCharging() {
    if (state.phase !== 'AIMING' || state.currentTeam !== 'YELLOW') return;
    audio.init();
    state.phase = 'CHARGING';
    state.charging = true;
    state.chargeStartTime = performance.now();
    throwBtn.classList.add('charging');
    setMessage('パワー蓄積中… ちょうど良い力加減でボタンを離せ！');
}

function releaseCharge() {
    if (state.phase !== 'CHARGING' || !state.charging) return;
    state.charging = false;
    throwBtn.classList.remove('charging');

    launchStone(state.aimAngle, state.power, state.curlSpin, 'YELLOW');
}

// 投球の実行
function launchStone(angle, powerRatio, spin, team) {
    audio.playGlide();
    state.phase = 'SLIDING';

    // パワー計算 (ハウスまで届く適正スピード: 約 380〜480 px/s)
    // powerRatio: 0.0〜1.0 -> speed: 280〜520
    const speed = 280 + powerRatio * 240;

    const stone = {
        x: HACK_POS.x,
        y: HACK_POS.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        spin: spin,
        team: team,
        active: true,
        stopped: false
    };

    state.stones.push(stone);
    state.movingStone = stone;

    aimControls.classList.add('hidden');
    if (team === 'YELLOW') {
        sweepControls.classList.remove('hidden');
        setMessage('滑走中！[SWEEP連打] または [スペース連打] で摩擦を減らして距離を伸ばせ！');
    } else {
        setMessage('相手のストーンが滑走中…！');
    }
}

// --- スイープ操作 ---
function handleSweep() {
    if (state.phase !== 'SLIDING' || state.currentTeam !== 'YELLOW') return;
    audio.playSweep();

    state.sweepHeat = Math.min(1.0, state.sweepHeat + 0.22);
    sweepIndicator.classList.remove('hidden');

    // 氷の粉エフェクト生成
    if (state.movingStone) {
        for (let i = 0; i < 4; i++) {
            state.iceDust.push({
                x: state.movingStone.x + (Math.random() - 0.5) * 20,
                y: state.movingStone.y - 15 - Math.random() * 10,
                vx: (Math.random() - 0.5) * 25,
                vy: (Math.random() - 0.5) * 15,
                alpha: 1.0,
                size: 2 + Math.random() * 3
            });
        }
    }
}

// --- CPU AI の投球 ---
function executeCpuTurn() {
    if (state.gameOver) return;

    // CPUの狙い決定:
    // ハウス内にプレイヤーのストーンがあればそれを狙って弾く、なければティー中心を狙う
    let target = { x: TEE.x, y: TEE.y };
    let bestDist = Infinity;
    let targetPlayerStone = null;

    state.stones.forEach(s => {
        if (s.team === 'YELLOW' && s.stopped && s.y <= HOG_LINE_Y) {
            const d = Math.hypot(s.x - TEE.x, s.y - TEE.y);
            if (d < 110 && d < bestDist) {
                bestDist = d;
                targetPlayerStone = s;
            }
        }
    });

    let desiredPower = 0.55; // ティーまでちょうど届くパワー目安
    let desiredAngle = -Math.PI / 2;
    let spin = (Math.random() > 0.5 ? 1 : -1) * (Math.random() > 0.4 ? 1 : 0);

    if (targetPlayerStone) {
        // テイクアウト狙い（少し強め）
        target = { x: targetPlayerStone.x, y: targetPlayerStone.y };
        desiredPower = 0.72 + (Math.random() - 0.5) * 0.08;
    } else {
        // ドロー狙い（中心近くに止める）
        target = {
            x: TEE.x + (Math.random() - 0.5) * 35,
            y: TEE.y + (Math.random() - 0.5) * 35
        };
        desiredPower = 0.56 + (Math.random() - 0.5) * 0.06;
    }

    const dx = target.x - HACK_POS.x;
    const dy = target.y - HACK_POS.y;
    desiredAngle = Math.atan2(dy, dx);

    launchStone(desiredAngle, desiredPower, spin, 'RED');
}

// --- 物理更新 ---
function updatePhysics(dt) {
    // パワー蓄積中のゲージ更新
    if (state.phase === 'CHARGING') {
        const elapsed = (performance.now() - state.chargeStartTime) / 1000;
        // 1.2秒で 0 -> 100% -> 0 の往復
        const cycle = (elapsed % 1.6) / 1.6;
        state.power = Math.sin(cycle * Math.PI);
        powerLabel.textContent = `${Math.round(state.power * 100)}%`;
    }

    // スイープヒートの減衰
    if (state.sweepHeat > 0) {
        state.sweepHeat = Math.max(0, state.sweepHeat - dt * 0.85);
        heatBar.style.width = `${state.sweepHeat * 100}%`;
        if (state.sweepHeat <= 0.05) {
            sweepIndicator.classList.add('hidden');
        }
    }

    // ストーンの滑走物理
    let anyMoving = false;

    // スイープによる摩擦係数変化
    // 通常摩擦: 0.982 (毎秒減衰), スイープ最大時: 0.993
    const baseDecay = 0.983;
    const effectiveDecay = baseDecay + state.sweepHeat * 0.012;

    state.stones.forEach(stone => {
        if (!stone.active) return;

        const speed = Math.hypot(stone.vx, stone.vy);
        if (speed > 2) {
            anyMoving = true;
            stone.stopped = false;

            // 位置更新
            stone.x += stone.vx * dt;
            stone.y += stone.vy * dt;

            // 摩擦減衰
            stone.vx *= Math.pow(effectiveDecay, dt * 60);
            stone.vy *= Math.pow(effectiveDecay, dt * 60);

            // カール（回転による横滑り効果）
            // スピードが落ちてきた終盤ほどよく曲がる
            if (stone.spin !== 0) {
                const curlIntensity = (1.0 - state.sweepHeat * 0.6) * 18 * dt;
                stone.vx += stone.spin * curlIntensity;
            }

            // 壁（左右のシート端）でのバウンド
            if (stone.x < 180 + STONE_RADIUS) {
                stone.x = 180 + STONE_RADIUS;
                stone.vx = -stone.vx * 0.5;
            } else if (stone.x > 620 - STONE_RADIUS) {
                stone.x = 620 - STONE_RADIUS;
                stone.vx = -stone.vx * 0.5;
            }

            // バックライン突破アウト
            if (stone.y < BACK_LINE_Y) {
                stone.active = false;
            }
        } else {
            stone.vx = 0;
            stone.vy = 0;
            stone.stopped = true;
        }
    });

    // ストーン同士の2D弾性衝突
    for (let i = 0; i < state.stones.length; i++) {
        for (let j = i + 1; j < state.stones.length; j++) {
            const s1 = state.stones[i];
            const s2 = state.stones[j];
            if (!s1.active || !s2.active) continue;

            const dx = s2.x - s1.x;
            const dy = s2.y - s1.y;
            const dist = Math.hypot(dx, dy);

            if (dist < STONE_RADIUS * 2) {
                audio.playClack();

                // 重なり解消
                const overlap = (STONE_RADIUS * 2) - dist;
                const nx = dx / dist;
                const ny = dy / dist;

                s1.x -= nx * overlap * 0.5;
                s1.y -= ny * overlap * 0.5;
                s2.x += nx * overlap * 0.5;
                s2.y += ny * overlap * 0.5;

                // 弾性反発ベクトル計算
                const kx = s1.vx - s2.vx;
                const ky = s1.vy - s2.vy;
                const p = 2 * (nx * kx + ny * ky) / 2;

                s1.vx -= p * nx * 0.95;
                s1.vy -= p * ny * 0.95;
                s2.vx += p * nx * 0.95;
                s2.vy += p * ny * 0.95;
            }
        }
    }

    // ホグライン未達の除去（完全に止まった時点でホグライン手前なら失格）
    state.stones.forEach(stone => {
        if (stone.active && stone.stopped && stone.y > HOG_LINE_Y) {
            stone.active = false; // ホグライン越えられず除外
        }
    });

    // 全てのストーンが停止したかチェック
    if (state.phase === 'SLIDING' && !anyMoving) {
        onStoneHalted();
    }

    // 氷粉パーティクル
    for (let i = state.iceDust.length - 1; i >= 0; i--) {
        const p = state.iceDust[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= dt * 2.5;
        if (p.alpha <= 0) {
            state.iceDust.splice(i, 1);
        }
    }
}

// 投球ストーン停止後の処理
function onStoneHalted() {
    sweepControls.classList.add('hidden');
    sweepIndicator.classList.add('hidden');
    state.turnCount++;

    if (state.turnCount < 4) {
        // 次の投球へ
        setTimeout(startTurn, 1000);
    } else {
        // エンド終了・採点
        evaluateEnd();
    }
}

// エンド採点判定（カーリング公式ルール）
function evaluateEnd() {
    state.phase = 'END_SUMMARY';

    // ハウス内にある有効なストーン（中心からの距離がハウス最大半径115px以内）
    const validStones = state.stones
        .filter(s => s.active && s.y <= HOG_LINE_Y)
        .map(s => {
            const dist = Math.hypot(s.x - TEE.x, s.y - TEE.y);
            return { ...s, dist };
        })
        .filter(s => s.dist <= HOUSE_RADII[0])
        .sort((a, b) => a.dist - b.dist);

    if (validStones.length === 0) {
        setMessage(`エンド ${state.end} 終了: ブランクエンド（無得点）。`);
    } else {
        const winningTeam = validStones[0].team;
        let points = 0;

        // 相手の最も近いストーンより内側にある自チームのストーンの数
        const opponentStone = validStones.find(s => s.team !== winningTeam);
        const cutoffDist = opponentStone ? opponentStone.dist : Infinity;

        validStones.forEach(s => {
            if (s.team === winningTeam && s.dist < cutoffDist) {
                points++;
            }
        });

        if (winningTeam === 'YELLOW') {
            state.playerScore += points;
            audio.playCheer();
            setMessage(`エンド ${state.end} 終了: あなたのチームが ${points} 点獲得！🎉`);
        } else {
            state.cpuScore += points;
            setMessage(`エンド ${state.end} 終了: CPUが ${points} 点獲得！`);
        }
    }

    updateHUD();

    setTimeout(() => {
        if (state.end < state.maxEnds) {
            startEnd(state.end + 1);
        } else {
            // 試合終了
            state.gameOver = true;
            const isWin = state.playerScore > state.cpuScore;
            const isDraw = state.playerScore === state.cpuScore;

            if (isWin) {
                audio.playCheer();
                setMessage(`🏆 試合終了！ ${state.playerScore} - ${state.cpuScore} であなたの完全勝利！おめでとうございます！`);
            } else if (isDraw) {
                setMessage(`試合終了！ ${state.playerScore} - ${state.cpuScore} の同点引き分けでした！ナイスゲーム！`);
            } else {
                setMessage(`試合終了！ ${state.playerScore} - ${state.cpuScore} でCPUの勝利… [↻ リセット] でリベンジしよう！`);
            }
        }
    }, 2800);
}

// --- レンダリング ---
function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawSheet();
    drawHouse();
    drawGuide();
    drawStones();
    drawIceDust();
}

// 氷上シートの描画
function drawSheet() {
    // リンク全体の背景（ペブルのあるアイス）
    const iceGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    iceGrad.addColorStop(0, '#0f2744');
    iceGrad.addColorStop(0.5, '#163b66');
    iceGrad.addColorStop(1, '#0e2947');
    ctx.fillStyle = iceGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // シート境界（白線）
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 3;
    ctx.strokeRect(180, 0, 440, canvas.height);

    // センターライン
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(400, 0);
    ctx.lineTo(400, canvas.height);
    ctx.stroke();

    // バックライン
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.moveTo(180, BACK_LINE_Y);
    ctx.lineTo(620, BACK_LINE_Y);
    ctx.stroke();

    // ティーライン（ハウス中心の横線）
    ctx.beginPath();
    ctx.moveTo(180, TEE.y);
    ctx.lineTo(620, TEE.y);
    ctx.stroke();

    // ホグライン（これを超えないとアウト）
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(180, HOG_LINE_Y);
    ctx.lineTo(620, HOG_LINE_Y);
    ctx.stroke();

    // HOG LINE テキスト
    ctx.fillStyle = 'rgba(239, 68, 68, 0.6)';
    ctx.font = 'bold 10px Space Mono';
    ctx.textAlign = 'right';
    ctx.fillText('HOG LINE', 612, HOG_LINE_Y - 6);

    ctx.restore();
}

// ハウス（同心円）の描画
function drawHouse() {
    ctx.save();

    // 12フット円（ブルー）
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(TEE.x, TEE.y, HOUSE_RADII[0], 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 8フット円（ホワイト）
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(TEE.x, TEE.y, HOUSE_RADII[1], 0, Math.PI * 2);
    ctx.fill();

    // 4フット円（レッド）
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(TEE.x, TEE.y, HOUSE_RADII[2], 0, Math.PI * 2);
    ctx.fill();

    // ボタン（中心のホワイト）
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(TEE.x, TEE.y, HOUSE_RADII[3], 0, Math.PI * 2);
    ctx.fill();

    // 十字ティーマーク
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(TEE.x - 8, TEE.y);
    ctx.lineTo(TEE.x + 8, TEE.y);
    ctx.moveTo(TEE.x, TEE.y - 8);
    ctx.lineTo(TEE.x, TEE.y + 8);
    ctx.stroke();

    ctx.restore();
}

// 投球ガイド矢印の描画
function drawGuide() {
    if (state.phase !== 'AIMING' && state.phase !== 'CHARGING') return;
    if (state.currentTeam !== 'YELLOW') return;

    ctx.save();
    const length = 60 + state.power * 90;
    const endX = HACK_POS.x + Math.cos(state.aimAngle) * length;
    const endY = HACK_POS.y + Math.sin(state.aimAngle) * length;

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);

    ctx.beginPath();
    ctx.moveTo(HACK_POS.x, HACK_POS.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // 先端の矢印
    ctx.setLineDash([]);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(endX, endY, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// ストーン群の描画
function drawStones() {
    state.stones.forEach(stone => {
        if (!stone.active) return;

        ctx.save();
        ctx.translate(stone.x, stone.y);

        // 影
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.ellipse(2, 4, STONE_RADIUS, STONE_RADIUS * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();

        // 花崗岩の本体（グレーのグラデーション）
        const grad = ctx.createRadialGradient(-3, -3, 2, 0, 0, STONE_RADIUS);
        grad.addColorStop(0, '#94a3b8');
        grad.addColorStop(0.7, '#475569');
        grad.addColorStop(1, '#1e293b');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, STONE_RADIUS, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // チームカラーの取っ手リング
        ctx.fillStyle = stone.team === 'YELLOW' ? '#facc15' : '#ef4444';
        ctx.beginPath();
        ctx.arc(0, 0, STONE_RADIUS * 0.55, 0, Math.PI * 2);
        ctx.fill();

        // ハンドルバー
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-2, -STONE_RADIUS * 0.45, 4, STONE_RADIUS * 0.9);

        ctx.restore();
    });
}

// 氷粉パーティクル
function drawIceDust() {
    state.iceDust.forEach(p => {
        ctx.save();
        ctx.fillStyle = `rgba(224, 242, 254, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });
}

// --- ゲームループ ---
let lastTime = performance.now();

function gameLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    updatePhysics(dt);
    render();

    requestAnimationFrame(gameLoop);
}

// --- イベントリスナー ---
throwBtn.addEventListener('mousedown', startCharging);
window.addEventListener('mouseup', releaseCharge);
throwBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startCharging();
});
window.addEventListener('touchend', releaseCharge);

sweepBtn.addEventListener('click', handleSweep);

curlLeftBtn.addEventListener('click', () => setCurl(-1));
curlNoneBtn.addEventListener('click', () => setCurl(0));
curlRightBtn.addEventListener('click', () => setCurl(1));

// キャンバスマウス移動で狙い角度調整
canvas.addEventListener('mousemove', (e) => {
    if (state.phase !== 'AIMING' && state.phase !== 'CHARGING') return;
    if (state.currentTeam !== 'YELLOW') return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const mouseY = ((e.clientY - rect.top) / rect.height) * canvas.height;

    // 上方向（-Y）への角度計算
    const dx = mouseX - HACK_POS.x;
    const dy = mouseY - HACK_POS.y;

    if (dy < -10) {
        state.aimAngle = Math.atan2(dy, dx);
    }
});

// キーボード操作
window.addEventListener('keydown', (e) => {
    audio.init();
    if (e.code === 'Space') {
        e.preventDefault();
        if (state.phase === 'AIMING') {
            startCharging();
        } else if (state.phase === 'SLIDING') {
            handleSweep();
        }
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && state.phase === 'CHARGING') {
        releaseCharge();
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
