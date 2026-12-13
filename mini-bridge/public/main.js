/**
 * Mini Bridge - Truss Architect
 * 054 in Mini Games Collection
 * 予算内でトラス橋を設計し、車両を安全に対岸へ導く物理パズルシミュレーション
 */

// --- 音響システム (Web Audio API) ---
class BridgeAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
        try {
            const saved = localStorage.getItem('mini-bridge-muted');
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

    playPlace(matType) {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        if (matType === 'road') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(320, now);
            osc.frequency.exponentialRampToValueAtTime(160, now + 0.08);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);
        } else if (matType === 'steel') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, now);
            osc.frequency.exponentialRampToValueAtTime(1760, now + 0.06);
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        } else if (matType === 'cable') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1200, now);
            osc.frequency.exponentialRampToValueAtTime(600, now + 0.15);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
        } else { // wood
            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(220, now + 0.07);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        }

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
    }

    playDelete() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.09);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
    }

    playSnap() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        // ノイズバースト（破断音）
        const bufferSize = this.ctx.sampleRate * 0.15;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.03));
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600, now);
        filter.frequency.exponentialRampToValueAtTime(200, now + 0.15);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    playSplash() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const bufferSize = this.ctx.sampleRate * 0.35;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.1));
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(600, now);
        filter.frequency.exponentialRampToValueAtTime(150, now + 0.35);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    playClear() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
            const now = this.ctx.currentTime + idx * 0.09;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.005, now + 0.35);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.4);
        });
    }

    playCreak() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        if (this.lastCreak && Date.now() - this.lastCreak < 400) return;
        this.lastCreak = Date.now();

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.linearRampToValueAtTime(180, now + 0.12);

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.005, now + 0.15);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
    }
}

// --- 材料定義 ---
const MATERIALS = {
    road: {
        id: 'road',
        name: '道路',
        costPerM: 16,
        color: '#475569',
        border: '#1e293b',
        maxStress: 0.20,
        isRoad: true,
        stiffness: 0.95,
        mass: 1.0,
        maxLength: 100
    },
    wood: {
        id: 'wood',
        name: '木材',
        costPerM: 8,
        color: '#d97706',
        border: '#92400e',
        maxStress: 0.22,
        isRoad: false,
        stiffness: 0.90,
        mass: 0.5,
        maxLength: 100
    },
    steel: {
        id: 'steel',
        name: '鉄骨',
        costPerM: 28,
        color: '#94a3b8',
        border: '#475569',
        maxStress: 0.15,
        isRoad: false,
        stiffness: 1.00,
        mass: 1.6,
        maxLength: 100
    },
    cable: {
        id: 'cable',
        name: 'ワイヤー',
        costPerM: 12,
        color: '#cbd5e1',
        border: '#64748b',
        maxStress: 0.28,
        isRoad: false,
        tensionOnly: true,
        stiffness: 0.85,
        mass: 0.2,
        maxLength: 140
    }
};

// --- ステージ定義 ---
const STAGES = [
    {
        id: 'stage-1',
        title: '1. はじめての小川',
        desc: '川幅が狭い入門ステージ。道路の下に三角トラスを組んで支えよう。',
        budget: 1500,
        waterY: 450,
        leftBank: { x: 180, y: 300, w: 180, h: 220 },
        rightBank: { x: 460, y: 300, w: 380, h: 220 },
        anchors: [
            { x: 180, y: 300, isRoadAnchor: true },
            { x: 460, y: 300, isRoadAnchor: true },
            { x: 180, y: 380 },
            { x: 460, y: 380 }
        ],
        vehicle: {
            type: 'sedan',
            name: '普通車',
            weight: 1.0,
            speed: 2.0,
            wheelDist: 40,
            wheelRadius: 10
        },
        startX: 40,
        goalX: 580
    },
    {
        id: 'stage-2',
        title: '2. 谷底の渓谷',
        desc: '深い谷のため下からの支柱が遠い。高い岸壁からアーチや吊り構造で支えよう。',
        budget: 2000,
        waterY: 470,
        leftBank: { x: 160, y: 260, w: 160, h: 260 },
        rightBank: { x: 500, y: 260, w: 340, h: 260 },
        anchors: [
            { x: 160, y: 260, isRoadAnchor: true },
            { x: 500, y: 260, isRoadAnchor: true },
            { x: 100, y: 160 },
            { x: 560, y: 160 },
            { x: 160, y: 360 },
            { x: 500, y: 360 }
        ],
        vehicle: {
            type: 'van',
            name: 'ミニバン',
            weight: 1.4,
            speed: 1.8,
            wheelDist: 46,
            wheelRadius: 11
        },
        startX: 30,
        goalX: 620
    },
    {
        id: 'stage-3',
        title: '3. 巨大重量トラック',
        desc: '重量級のダンプカーが走行！川底の岩盤アンカーを活用して鉄骨トラスを組もう。',
        budget: 2600,
        waterY: 450,
        leftBank: { x: 160, y: 300, w: 160, h: 220 },
        rightBank: { x: 500, y: 300, w: 340, h: 220 },
        anchors: [
            { x: 160, y: 300, isRoadAnchor: true },
            { x: 500, y: 300, isRoadAnchor: true },
            { x: 160, y: 380 },
            { x: 500, y: 380 },
            { x: 330, y: 440 } // 川底の岩盤アンカー
        ],
        vehicle: {
            type: 'truck',
            name: '重ダンプカー',
            weight: 2.8,
            speed: 1.5,
            wheelDist: 54,
            wheelRadius: 13
        },
        startX: 30,
        goalX: 620
    },
    {
        id: 'stage-4',
        title: '4. 崖っぷちの段差',
        desc: '高低差のある崖同士をつなぐ下りスロープ。車両が飛び出さない滑らかな勾配を作ろう。',
        budget: 2200,
        waterY: 460,
        leftBank: { x: 160, y: 200, w: 160, h: 320 },
        rightBank: { x: 480, y: 340, w: 360, h: 180 },
        anchors: [
            { x: 160, y: 200, isRoadAnchor: true },
            { x: 480, y: 340, isRoadAnchor: true },
            { x: 160, y: 280 },
            { x: 400, y: 420 },
            { x: 480, y: 420 }
        ],
        vehicle: {
            type: 'coupe',
            name: 'スポーツカー',
            weight: 1.1,
            speed: 2.3,
            wheelDist: 42,
            wheelRadius: 10
        },
        startX: 30,
        goalX: 600
    },
    {
        id: 'stage-5',
        title: '5. 大峡谷の吊り橋',
        desc: '長大な距離を誇る大峡谷。主塔のアンカーからワイヤーケーブルを張り渡そう。',
        budget: 3600,
        waterY: 470,
        leftBank: { x: 140, y: 270, w: 140, h: 250 },
        rightBank: { x: 560, y: 270, w: 280, h: 250 },
        anchors: [
            { x: 140, y: 270, isRoadAnchor: true },
            { x: 560, y: 270, isRoadAnchor: true },
            { x: 80, y: 130 },
            { x: 620, y: 130 },
            { x: 140, y: 370 },
            { x: 560, y: 370 }
        ],
        vehicle: {
            type: 'bus',
            name: '長距離バス',
            weight: 2.3,
            speed: 1.7,
            wheelDist: 60,
            wheelRadius: 12
        },
        startX: 20,
        goalX: 680
    },
    {
        id: 'stage-6',
        title: '6. フリービルド',
        desc: '予算制限なし！自由に巨大トラスや実験的な橋を建設して遊ぼう。',
        budget: 99999,
        waterY: 450,
        leftBank: { x: 180, y: 300, w: 180, h: 220 },
        rightBank: { x: 520, y: 300, w: 320, h: 220 },
        anchors: [
            { x: 180, y: 300, isRoadAnchor: true },
            { x: 520, y: 300, isRoadAnchor: true },
            { x: 180, y: 380 },
            { x: 520, y: 380 },
            { x: 120, y: 180 },
            { x: 580, y: 180 },
            { x: 350, y: 440 }
        ],
        vehicle: {
            type: 'truck',
            name: '重ダンプカー',
            weight: 2.5,
            speed: 1.6,
            wheelDist: 54,
            wheelRadius: 13
        },
        startX: 30,
        goalX: 640
    }
];

// --- メインゲームクラス ---
class MiniBridge {
    constructor() {
        this.audio = new BridgeAudio();
        this.canvas = document.getElementById('bridge-canvas');
        this.ctx = this.canvas.getContext('2d');

        // 状態
        this.currentStageIdx = 0;
        this.mode = 'build'; // 'build' or 'sim'
        this.currentMaterial = 'road';
        this.activeTool = 'build'; // 'build' or 'eraser'
        this.gridSnap = true;
        this.gridSize = 20;

        // トラスデータ
        this.nodes = [];
        this.beams = [];
        this.undoStack = [];

        // ドラッグ状態
        this.dragStartNode = null;
        this.dragPos = null;
        this.hoverNode = null;
        this.hoverBeam = null;

        // シミュレーション用
        this.simNodes = [];
        this.simBeams = [];
        this.particles = [];
        this.vehicle = null;
        this.simState = 'ready'; // 'ready', 'running', 'success', 'failed'
        this.maxStressRecorded = 0;
        this.waterWaveOffset = 0;

        // DOM参照
        this.initDom();
        this.setupEventListeners();
        this.loadStage(0);

        // ループ開始
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    initDom() {
        this.dom = {
            budget: document.getElementById('budget-label'),
            cost: document.getElementById('cost-label'),
            remain: document.getElementById('remain-label'),
            remainCard: document.getElementById('remain-card'),
            stress: document.getElementById('stress-label'),
            stressCard: document.querySelector('.stress-card'),
            message: document.getElementById('message'),
            stageSelect: document.getElementById('stage-select'),
            soundBtn: document.getElementById('sound-btn'),
            resetBtn: document.getElementById('reset-button'),
            simBtn: document.getElementById('sim-btn'),
            modeBadge: document.getElementById('mode-badge'),
            vehicleStatus: document.getElementById('vehicle-status'),
            eraserBtn: document.getElementById('eraser-btn'),
            undoBtn: document.getElementById('undo-btn'),
            clearBtn: document.getElementById('clear-btn'),
            gridBtn: document.getElementById('grid-btn'),
            resultModal: document.getElementById('result-modal'),
            resIcon: document.getElementById('res-icon'),
            resTitle: document.getElementById('res-title'),
            resDesc: document.getElementById('res-desc'),
            resStars: document.getElementById('res-stars'),
            resCost: document.getElementById('res-cost'),
            resRemain: document.getElementById('res-remain'),
            resStress: document.getElementById('res-stress'),
            modalRetryBtn: document.getElementById('modal-retry-btn'),
            modalNextBtn: document.getElementById('modal-next-btn')
        };

        if (this.audio.muted) {
            this.dom.soundBtn.textContent = '🔇';
        }
    }

    setupEventListeners() {
        // サウンドトグル
        this.dom.soundBtn.addEventListener('click', () => {
            this.audio.muted = !this.audio.muted;
            try {
                localStorage.setItem('mini-bridge-muted', JSON.stringify(this.audio.muted));
            } catch (e) {}
            this.dom.soundBtn.textContent = this.audio.muted ? '🔇' : '🔊';
        });

        // ステージ変更
        this.dom.stageSelect.addEventListener('change', (e) => {
            this.loadStage(parseInt(e.target.value, 10));
        });

        // リセット
        this.dom.resetBtn.addEventListener('click', () => {
            this.loadStage(this.currentStageIdx);
        });

        // シミュレーションボタン
        this.dom.simBtn.addEventListener('click', () => {
            this.toggleSimulation();
        });

        // 材料ボタン
        document.querySelectorAll('.mat-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.mat-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentMaterial = btn.dataset.mat;
                this.activeTool = 'build';
                this.dom.eraserBtn.classList.remove('active');
                this.showMessage(`${MATERIALS[this.currentMaterial].name}を選択しました。ドラッグして部材を配置できます。`);
            });
        });

        // 消しゴム
        this.dom.eraserBtn.addEventListener('click', () => {
            if (this.activeTool === 'eraser') {
                this.activeTool = 'build';
                this.dom.eraserBtn.classList.remove('active');
                this.showMessage('建築モードに戻りました。');
            } else {
                this.activeTool = 'eraser';
                this.dom.eraserBtn.classList.add('active');
                this.showMessage('消しゴムツール: 部材やノードをクリックして削除します。');
            }
        });

        // アンドゥ
        this.dom.undoBtn.addEventListener('click', () => this.undo());

        // 全消去
        this.dom.clearBtn.addEventListener('click', () => {
            if (this.mode === 'sim') this.stopSimulation();
            if (confirm('建設した部材をすべて消去しますか？')) {
                this.saveUndo();
                this.clearPlayerBeams();
                this.updateCostAndBudget();
                this.showMessage('すべての部材を消去しました。');
            }
        });

        // グリッド
        this.dom.gridBtn.addEventListener('click', () => {
            this.gridSnap = !this.gridSnap;
            this.dom.gridBtn.classList.toggle('active', this.gridSnap);
            this.showMessage(this.gridSnap ? 'グリッドスナップ: ON' : 'グリッドスナップ: OFF');
        });

        // モーダルボタン
        this.dom.modalRetryBtn.addEventListener('click', () => {
            this.dom.resultModal.classList.add('hidden');
            this.stopSimulation();
        });

        this.dom.modalNextBtn.addEventListener('click', () => {
            this.dom.resultModal.classList.add('hidden');
            const nextIdx = (this.currentStageIdx + 1) % STAGES.length;
            this.dom.stageSelect.value = nextIdx;
            this.loadStage(nextIdx);
        });

        // キーボードショートカット
        window.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

            if (e.code === 'Space') {
                e.preventDefault();
                this.toggleSimulation();
            } else if (e.key === '1') {
                this.selectMaterial('road');
            } else if (e.key === '2') {
                this.selectMaterial('wood');
            } else if (e.key === '3') {
                this.selectMaterial('steel');
            } else if (e.key === '4') {
                this.selectMaterial('cable');
            } else if (e.key === 'g' || e.key === 'G') {
                this.dom.gridBtn.click();
            } else if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
                e.preventDefault();
                this.undo();
            } else if (e.key === 'c' || e.key === 'C') {
                if (this.mode === 'build') this.dom.clearBtn.click();
            }
        });

        // マウス / タッチ操作
        this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
        window.addEventListener('pointermove', (e) => this.onPointerMove(e));
        window.addEventListener('pointerup', (e) => this.onPointerUp(e));
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.handleRightClick(e);
        });
    }

    selectMaterial(type) {
        const btn = document.querySelector(`.mat-btn[data-mat="${type}"]`);
        if (btn) btn.click();
    }

    showMessage(text) {
        this.dom.message.textContent = text;
    }

    // --- ステージ読み込み ---
    loadStage(stageIdx) {
        this.currentStageIdx = stageIdx;
        const stage = STAGES[stageIdx];
        this.dom.stageSelect.value = stageIdx;

        this.stopSimulation();
        this.dom.resultModal.classList.add('hidden');

        // アンカー初期化
        this.nodes = stage.anchors.map((a, idx) => ({
            id: `anchor-${idx}`,
            x: a.x,
            y: a.y,
            isAnchor: true,
            isRoadAnchor: !!a.isRoadAnchor
        }));

        this.beams = [];
        this.undoStack = [];
        this.particles = [];

        this.updateCostAndBudget();
        this.showMessage(`【${stage.title}】${stage.desc}`);
    }

    clearPlayerBeams() {
        this.beams = [];
        // アンカー以外の孤立したノードを削除
        this.nodes = this.nodes.filter(n => n.isAnchor);
    }

    // --- Undo ---
    saveUndo() {
        this.undoStack.push({
            nodes: JSON.parse(JSON.stringify(this.nodes)),
            beams: JSON.parse(JSON.stringify(this.beams))
        });
        if (this.undoStack.length > 20) this.undoStack.shift();
    }

    undo() {
        if (this.mode === 'sim') this.stopSimulation();
        if (this.undoStack.length === 0) return;
        const prev = this.undoStack.pop();
        this.nodes = prev.nodes;
        this.beams = prev.beams;
        this.updateCostAndBudget();
        this.audio.playDelete();
        this.showMessage('直前の操作を取り消しました。');
    }

    // --- コストと予算 ---
    calculateTotalCost() {
        let total = 0;
        this.beams.forEach(b => {
            const n1 = this.findNode(b.nodeA);
            const n2 = this.findNode(b.nodeB);
            if (n1 && n2) {
                const len = Math.hypot(n2.x - n1.x, n2.y - n1.y);
                const mat = MATERIALS[b.mat];
                total += Math.round((len / 20) * mat.costPerM);
            }
        });
        return total;
    }

    updateCostAndBudget() {
        const stage = STAGES[this.currentStageIdx];
        const cost = this.calculateTotalCost();
        const remain = stage.budget - cost;

        this.dom.budget.textContent = stage.budget >= 99999 ? '∞' : `$${stage.budget.toLocaleString()}`;
        this.dom.cost.textContent = `$${cost.toLocaleString()}`;
        this.dom.remain.textContent = stage.budget >= 99999 ? '∞' : `$${remain.toLocaleString()}`;

        if (remain < 0 && stage.budget < 99999) {
            this.dom.remainCard.classList.add('overbudget');
        } else {
            this.dom.remainCard.classList.remove('overbudget');
        }
    }

    // --- 座標変換 ---
    getCanvasPos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }

    snapPos(pos) {
        if (!this.gridSnap) return pos;
        return {
            x: Math.round(pos.x / this.gridSize) * this.gridSize,
            y: Math.round(pos.y / this.gridSize) * this.gridSize
        };
    }

    findNode(id) {
        return this.nodes.find(n => n.id === id);
    }

    findNodeAt(pos, maxDist = 14) {
        for (const n of this.nodes) {
            if (Math.hypot(n.x - pos.x, n.y - pos.y) <= maxDist) {
                return n;
            }
        }
        return null;
    }

    findBeamAt(pos, maxDist = 10) {
        for (const b of this.beams) {
            const n1 = this.findNode(b.nodeA);
            const n2 = this.findNode(b.nodeB);
            if (!n1 || !n2) continue;

            const dist = this.distToSegment(pos, n1, n2);
            if (dist <= maxDist) return b;
        }
        return null;
    }

    distToSegment(p, v, w) {
        const l2 = (w.x - v.x) ** 2 + (w.y - v.y) ** 2;
        if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
        let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
        t = Math.max(0, Math.min(1, t));
        return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
    }

    // --- ポインターイベント ---
    onPointerDown(e) {
        if (this.mode === 'sim') return;
        const pos = this.getCanvasPos(e);

        if (this.activeTool === 'eraser') {
            this.deleteAtPos(pos);
            return;
        }

        // 建築ツール
        const snapped = this.snapPos(pos);
        let node = this.findNodeAt(pos, 16);

        if (!node) {
            // スナップ位置にノードがあるか確認
            node = this.findNodeAt(snapped, 8);
        }

        if (node) {
            this.dragStartNode = node;
            this.dragPos = snapped;
        } else {
            // 新規ノードを起点として配置
            this.saveUndo();
            const newNode = {
                id: `node-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                x: snapped.x,
                y: snapped.y,
                isAnchor: false
            };
            this.nodes.push(newNode);
            this.dragStartNode = newNode;
            this.dragPos = snapped;
        }
    }

    onPointerMove(e) {
        const pos = this.getCanvasPos(e);
        const snapped = this.snapPos(pos);

        if (this.mode === 'build') {
            this.hoverNode = this.findNodeAt(pos, 14);
            this.hoverBeam = !this.hoverNode ? this.findBeamAt(pos, 10) : null;

            if (this.dragStartNode) {
                this.dragPos = snapped;
            }
        }
    }

    onPointerUp(e) {
        if (this.mode === 'sim' || !this.dragStartNode) return;
        const pos = this.getCanvasPos(e);
        const snapped = this.snapPos(pos);

        let targetNode = this.findNodeAt(pos, 16);
        if (!targetNode) {
            targetNode = this.findNodeAt(snapped, 8);
        }

        const startNode = this.dragStartNode;
        this.dragStartNode = null;
        this.dragPos = null;

        // 同じノードへの接続は無視
        if (targetNode && targetNode.id === startNode.id) return;

        const endX = targetNode ? targetNode.x : snapped.x;
        const endY = targetNode ? targetNode.y : snapped.y;
        const dist = Math.hypot(endX - startNode.x, endY - startNode.y);

        const mat = MATERIALS[this.currentMaterial];

        // 距離チェック
        if (dist < 12) {
            // 短すぎる場合は起点ノードが孤立していれば削除
            this.cleanupIsolatedNodes();
            return;
        }

        if (dist > mat.maxLength) {
            this.showMessage(`長すぎます！（最大長: ${mat.maxLength}px）短く区切ってトラスを組みましょう。`);
            this.cleanupIsolatedNodes();
            return;
        }

        // ターゲットノードが無ければ作成
        this.saveUndo();
        if (!targetNode) {
            targetNode = {
                id: `node-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                x: snapped.x,
                y: snapped.y,
                isAnchor: false
            };
            this.nodes.push(targetNode);
        }

        // 既に同じノード間に部材が存在するかチェック
        const exists = this.beams.some(b =>
            (b.nodeA === startNode.id && b.nodeB === targetNode.id) ||
            (b.nodeA === targetNode.id && b.nodeB === startNode.id)
        );

        if (exists) {
            this.showMessage('すでに部材が接続されています。');
            this.cleanupIsolatedNodes();
            return;
        }

        // 部材を追加
        const newBeam = {
            id: `beam-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            nodeA: startNode.id,
            nodeB: targetNode.id,
            mat: this.currentMaterial
        };
        this.beams.push(newBeam);

        this.audio.playPlace(this.currentMaterial);
        this.updateCostAndBudget();

        // 予算チェック警告
        const stage = STAGES[this.currentStageIdx];
        const cost = this.calculateTotalCost();
        if (cost > stage.budget && stage.budget < 99999) {
            this.showMessage('⚠️ 予算を超過しました！不要な部材を削減するか安い材料に変えてください。');
        } else {
            this.showMessage(`${mat.name}を配置しました。`);
        }
    }

    handleRightClick(e) {
        if (this.mode === 'sim') return;
        const pos = this.getCanvasPos(e);
        this.deleteAtPos(pos);
    }

    deleteAtPos(pos) {
        const node = this.findNodeAt(pos, 16);
        if (node && !node.isAnchor) {
            this.saveUndo();
            // このノードに接続されたビームも削除
            this.beams = this.beams.filter(b => b.nodeA !== node.id && b.nodeB !== node.id);
            this.nodes = this.nodes.filter(n => n.id !== node.id);
            this.audio.playDelete();
            this.updateCostAndBudget();
            this.showMessage('ノードと接続部材を削除しました。');
            return;
        }

        const beam = this.findBeamAt(pos, 12);
        if (beam) {
            this.saveUndo();
            this.beams = this.beams.filter(b => b.id !== beam.id);
            this.cleanupIsolatedNodes();
            this.audio.playDelete();
            this.updateCostAndBudget();
            this.showMessage('部材を削除しました。');
        }
    }

    cleanupIsolatedNodes() {
        this.nodes = this.nodes.filter(n => {
            if (n.isAnchor) return true;
            return this.beams.some(b => b.nodeA === n.id || b.nodeB === n.id);
        });
    }

    // --- シミュレーション切り替え ---
    toggleSimulation() {
        if (this.mode === 'build') {
            this.startSimulation();
        } else {
            this.stopSimulation();
        }
    }

    startSimulation() {
        // 道路部材が存在するかチェック
        const hasRoad = this.beams.some(b => b.mat === 'road');
        if (!hasRoad) {
            this.showMessage('⚠️ 車両が渡るための「道路」が敷かれていません！道路部材を配置してください。');
            return;
        }

        const stage = STAGES[this.currentStageIdx];
        const cost = this.calculateTotalCost();
        if (cost > stage.budget && stage.budget < 99999) {
            if (!confirm('予算を超過しています。このままシミュレーションを実行しますか？（クリア時の評価は下がります）')) {
                return;
            }
        }

        this.mode = 'sim';
        this.simState = 'running';
        this.maxStressRecorded = 0;
        this.particles = [];

        // DOMの更新
        this.dom.simBtn.classList.add('stop');
        this.dom.simBtn.querySelector('.btn-icon').textContent = '⏹️';
        this.dom.simBtn.querySelector('.btn-title').textContent = '設計モードに戻る';
        this.dom.modeBadge.textContent = '🚀 シミュレーション中';
        this.dom.modeBadge.classList.add('simulating');
        this.dom.vehicleStatus.textContent = '車両: 走行中';

        // 物理シミュレーション用インスタンスのクローン
        this.simNodes = this.nodes.map(n => ({
            id: n.id,
            x: n.x,
            y: n.y,
            prevX: n.x,
            prevY: n.y,
            isAnchor: n.isAnchor,
            isRoadAnchor: n.isRoadAnchor,
            mass: 1.0,
            attachedRoads: []
        }));

        this.simBeams = this.beams.map(b => {
            const n1 = this.findSimNode(b.nodeA);
            const n2 = this.findSimNode(b.nodeB);
            const restLen = Math.hypot(n2.x - n1.x, n2.y - n1.y);
            return {
                id: b.id,
                nodeA: b.nodeA,
                nodeB: b.nodeB,
                mat: b.mat,
                restLen: restLen,
                broken: false,
                stress: 0,
                breakTimer: 0
            };
        });

        // 質量の計算
        this.simNodes.forEach(sn => {
            if (sn.isAnchor) return;
            let totalM = 0.4;
            this.simBeams.forEach(sb => {
                if (sb.nodeA === sn.id || sb.nodeB === sn.id) {
                    totalM += MATERIALS[sb.mat].mass * 0.5;
                }
            });
            sn.mass = totalM;
        });

        // 車両の初期化
        const vSpec = stage.vehicle;
        this.vehicle = {
            spec: vSpec,
            x: stage.startX,
            y: stage.leftBank.y - vSpec.wheelRadius,
            vx: vSpec.speed,
            vy: 0,
            angle: 0,
            onBridge: false,
            grounded: false,
            fallen: false,
            wheelR: { x: stage.startX, y: stage.leftBank.y - vSpec.wheelRadius },
            wheelF: { x: stage.startX + vSpec.wheelDist, y: stage.leftBank.y - vSpec.wheelRadius },
            driveForce: 0.12 * vSpec.speed
        };

        this.showMessage('シミュレーション開始！車両が橋に向かって発進しました。');
    }

    stopSimulation() {
        this.mode = 'build';
        this.simState = 'ready';
        this.vehicle = null;
        this.simNodes = [];
        this.simBeams = [];
        this.particles = [];

        this.dom.simBtn.classList.remove('stop');
        this.dom.simBtn.querySelector('.btn-icon').textContent = '▶️';
        this.dom.simBtn.querySelector('.btn-title').textContent = 'テスト走行開始';
        this.dom.modeBadge.textContent = '🛠️ 設計モード';
        this.dom.modeBadge.classList.remove('simulating');
        this.dom.vehicleStatus.textContent = '車両: 待機中';
        this.dom.stress.textContent = '0%';
        this.dom.stressCard.className = 'stat-card stress-card';
    }

    findSimNode(id) {
        return this.simNodes.find(n => n.id === id);
    }

    // --- 物理更新ループ ---
    updatePhysics(dt) {
        if (this.mode !== 'sim' || this.simState === 'ready') return;

        const stage = STAGES[this.currentStageIdx];
        const gravity = 0.22;
        const damping = 0.994;

        // 1. ノードのベルレ積分（外力加算）
        this.simNodes.forEach(n => {
            if (n.isAnchor) return;
            const vx = (n.x - n.prevX) * damping;
            const vy = (n.y - n.prevY) * damping + gravity;

            n.prevX = n.x;
            n.prevY = n.y;
            n.x += vx;
            n.y += vy;
        });

        // 2. 車両の挙動と橋への荷重伝達
        if (this.vehicle && !this.vehicle.fallen) {
            this.updateVehicle(stage);
        }

        // 3. 拘束解決（Relaxation iterations）
        const iterations = 10;
        let maxStressThisFrame = 0;

        for (let iter = 0; iter < iterations; iter++) {
            this.simBeams.forEach(b => {
                if (b.broken) return;

                const n1 = this.findSimNode(b.nodeA);
                const n2 = this.findSimNode(b.nodeB);
                if (!n1 || !n2) return;

                const dx = n2.x - n1.x;
                const dy = n2.y - n1.y;
                const dist = Math.hypot(dx, dy);
                if (dist === 0) return;

                const mat = MATERIALS[b.mat];
                const diff = (dist - b.restLen) / dist;
                const stress = Math.abs(dist - b.restLen) / b.restLen;
                b.stress = stress;

                if (stress > maxStressThisFrame) {
                    maxStressThisFrame = stress;
                }

                // ケーブルは圧縮時はたわむ（力を伝達しない）
                if (mat.tensionOnly && dist < b.restLen) {
                    return;
                }

                // 破断チェック（最後の反復時のみ判定）
                if (iter === iterations - 1) {
                    if (stress > mat.maxStress) {
                        b.breakTimer++;
                        if (b.breakTimer > 4) { // 少しの粘りの後に破断
                            b.broken = true;
                            this.audio.playSnap();
                            this.createBreakParticles((n1.x + n2.x) / 2, (n1.y + n2.y) / 2, mat.color);
                            this.showMessage('💥 バキッ！部材が許容耐荷重を超えて破断しました！');
                        }
                    } else {
                        b.breakTimer = Math.max(0, b.breakTimer - 1);
                    }
                }

                // 位置修正の分配
                const w1 = n1.isAnchor ? 0 : 1 / n1.mass;
                const w2 = n2.isAnchor ? 0 : 1 / n2.mass;
                const totalW = w1 + w2;
                if (totalW === 0) return;

                const stiffness = mat.stiffness;
                const deltaX = dx * diff * stiffness;
                const deltaY = dy * diff * stiffness;

                if (!n1.isAnchor) {
                    n1.x += deltaX * (w1 / totalW);
                    n1.y += deltaY * (w1 / totalW);
                }
                if (!n2.isAnchor) {
                    n2.x -= deltaX * (w2 / totalW);
                    n2.y -= deltaY * (w2 / totalW);
                }
            });
        }

        // ストレス音（軋み）とUI更新
        this.maxStressRecorded = Math.max(this.maxStressRecorded, maxStressThisFrame);
        const stressPercent = Math.min(100, Math.round((maxStressThisFrame / 0.20) * 100));
        this.dom.stress.textContent = `${stressPercent}%`;

        if (stressPercent >= 80) {
            this.dom.stressCard.className = 'stat-card stress-card danger';
            this.audio.playCreak();
        } else if (stressPercent >= 50) {
            this.dom.stressCard.className = 'stat-card stress-card warning';
        } else {
            this.dom.stressCard.className = 'stat-card stress-card';
        }

        // 4. パーティクルの更新
        this.updateParticles();
    }

    updateVehicle(stage) {
        const v = this.vehicle;
        const vSpec = v.spec;

        // 重力
        v.vy += 0.24;
        v.vx *= 0.99;

        // タイヤ位置の更新（ボディ中心から車輪へ）
        const halfDist = vSpec.wheelDist / 2;
        v.x += v.vx;
        v.y += v.vy;

        const wR = { x: v.x - halfDist, y: v.y };
        const wF = { x: v.x + halfDist, y: v.y };

        let wheelRGrounded = false;
        let wheelFGrounded = false;

        // 地面（左岸・右岸）との接地
        if (wR.x <= stage.leftBank.x && wR.y >= stage.leftBank.y - vSpec.wheelRadius) {
            wR.y = stage.leftBank.y - vSpec.wheelRadius;
            wheelRGrounded = true;
        }
        if (wF.x <= stage.leftBank.x && wF.y >= stage.leftBank.y - vSpec.wheelRadius) {
            wF.y = stage.leftBank.y - vSpec.wheelRadius;
            wheelFGrounded = true;
        }
        if (wR.x >= stage.rightBank.x && wR.y >= stage.rightBank.y - vSpec.wheelRadius) {
            wR.y = stage.rightBank.y - vSpec.wheelRadius;
            wheelRGrounded = true;
        }
        if (wF.x >= stage.rightBank.x && wF.y >= stage.rightBank.y - vSpec.wheelRadius) {
            wF.y = stage.rightBank.y - vSpec.wheelRadius;
            wheelFGrounded = true;
        }

        // 道路部材（road）との接地判定
        const roadBeams = this.simBeams.filter(b => b.mat === 'road' && !b.broken);
        const checkWheelOnRoad = (wheel) => {
            let bestSegment = null;
            let minDist = Infinity;
            let bestT = 0;
            let bestProjY = 0;

            for (const b of roadBeams) {
                const n1 = this.findSimNode(b.nodeA);
                const n2 = this.findSimNode(b.nodeB);
                if (!n1 || !n2) continue;

                const leftN = n1.x < n2.x ? n1 : n2;
                const rightN = n1.x < n2.x ? n2 : n1;

                if (wheel.x >= leftN.x - 2 && wheel.x <= rightN.x + 2) {
                    const t = (wheel.x - leftN.x) / (rightN.x - leftN.x || 1);
                    const roadY = leftN.y + t * (rightN.y - leftN.y);
                    const diffY = wheel.y - (roadY - vSpec.wheelRadius);

                    if (diffY >= -6 && diffY <= 24 && Math.abs(diffY) < minDist) {
                        minDist = Math.abs(diffY);
                        bestSegment = { leftN, rightN, b };
                        bestT = t;
                        bestProjY = roadY - vSpec.wheelRadius;
                    }
                }
            }

            if (bestSegment) {
                wheel.y = bestProjY;
                // 車両の重さを道路ノードに分配して下向き荷重をかける
                const load = (vSpec.weight * 0.45);
                if (!bestSegment.leftN.isAnchor) {
                    bestSegment.leftN.y += load * (1 - bestT);
                }
                if (!bestSegment.rightN.isAnchor) {
                    bestSegment.rightN.y += load * bestT;
                }
                return true;
            }
            return false;
        };

        if (checkWheelOnRoad(wR)) wheelRGrounded = true;
        if (checkWheelOnRoad(wF)) wheelFGrounded = true;

        v.wheelR = wR;
        v.wheelF = wF;

        if (wheelRGrounded || wheelFGrounded) {
            v.vy = 0;
            // 接地時は前進力を加える
            v.vx = Math.min(vSpec.speed, v.vx + v.driveForce);
            v.angle = Math.atan2(wF.y - wR.y, wF.x - wR.x);
            v.y = (wR.y + wF.y) / 2;
        } else {
            v.angle += 0.03; // 空中回転
        }

        // 水没判定
        if (v.y >= stage.waterY) {
            v.fallen = true;
            this.simState = 'failed';
            this.audio.playSplash();
            this.createSplashParticles(v.x, stage.waterY);
            this.showMessage('🌊 車両が川に転落しました！橋の補強を見直してください。');
            setTimeout(() => this.showResultModal(false), 800);
            return;
        }

        // ゴール到達判定
        if (v.x >= stage.goalX) {
            this.simState = 'success';
            this.audio.playClear();
            this.showMessage('🎉 おめでとうございます！車両が対岸のゴールへ無事到達しました！');
            setTimeout(() => this.showResultModal(true), 600);
        }
    }

    createBreakParticles(x, y, color) {
        for (let i = 0; i < 14; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 6,
                vy: (Math.random() - 0.5) * 6 - 2,
                color: color,
                size: Math.random() * 4 + 2,
                life: 1.0
            });
        }
    }

    createSplashParticles(x, y) {
        for (let i = 0; i < 26; i++) {
            this.particles.push({
                x: x + (Math.random() - 0.5) * 30,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: -Math.random() * 8 - 2,
                color: '#38bdf8',
                size: Math.random() * 5 + 3,
                life: 1.0
            });
        }
    }

    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.2;
            p.life -= 0.03;
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    // --- リザルトモーダル表示 ---
    showResultModal(success) {
        const stage = STAGES[this.currentStageIdx];
        const cost = this.calculateTotalCost();
        const remain = Math.max(0, stage.budget - cost);
        const maxStressPct = Math.min(100, Math.round((this.maxStressRecorded / 0.20) * 100));

        this.dom.resCost.textContent = `$${cost.toLocaleString()}`;
        this.dom.resRemain.textContent = stage.budget >= 99999 ? '∞' : `$${remain.toLocaleString()}`;
        this.dom.resStress.textContent = `${maxStressPct}%`;

        const card = this.dom.resultModal.querySelector('.result-card');

        if (success) {
            card.classList.remove('failed');
            this.dom.resIcon.textContent = '🏆';
            this.dom.resTitle.textContent = 'STAGE CLEAR!';
            this.dom.resDesc.textContent = '見事なトラス橋を設計し、車両が安全に渡りきりました！';

            // 星評価
            let stars = '⭐';
            if (remain >= stage.budget * 0.15 && maxStressPct <= 75) {
                stars = '⭐⭐⭐';
            } else if (cost <= stage.budget) {
                stars = '⭐⭐☆';
            } else {
                stars = '⭐☆☆';
            }
            this.dom.resStars.textContent = stars;
            this.dom.modalNextBtn.style.display = 'inline-block';
        } else {
            card.classList.add('failed');
            this.dom.resIcon.textContent = '💥';
            this.dom.resTitle.textContent = 'BRIDGE COLLAPSED';
            this.dom.resDesc.textContent = '荷重に耐え切れず橋が崩落しました。三角形のトラス補強を増やしてみましょう！';
            this.dom.resStars.textContent = '☆☆☆';
            this.dom.modalNextBtn.style.display = 'none';
        }

        this.dom.resultModal.classList.remove('hidden');
    }

    // --- 描画ループ ---
    gameLoop(timestamp) {
        const dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        this.updatePhysics(dt);
        this.render();

        requestAnimationFrame((t) => this.gameLoop(t));
    }

    render() {
        const ctx = this.ctx;
        const stage = STAGES[this.currentStageIdx];
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // 1. 背景（空、グラデーション、遠景の山）
        this.renderEnvironment(ctx, stage, w, h);

        // 2. グリッドの描画（設計モード時のみ）
        if (this.mode === 'build' && this.gridSnap) {
            this.renderGrid(ctx, w, h);
        }

        // 3. トラス部材の描画
        if (this.mode === 'build') {
            this.renderBuildBeams(ctx);
            this.renderBuildNodes(ctx);
            this.renderDragPreview(ctx);
        } else {
            this.renderSimBeams(ctx);
            this.renderSimNodes(ctx);
            this.renderVehicle(ctx);
        }

        // 4. パーティクル
        this.renderParticles(ctx);

        // 5. ゴールフラッグ・ランドマーク
        this.renderGoal(ctx, stage);
    }

    renderEnvironment(ctx, stage, w, h) {
        // 空のグラデーション
        const skyGrad = ctx.createLinearGradient(0, 0, 0, stage.waterY);
        skyGrad.addColorStop(0, '#0f172a');
        skyGrad.addColorStop(0.7, '#1e293b');
        skyGrad.addColorStop(1, '#334155');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, stage.waterY);

        // 遠景の山
        ctx.fillStyle = 'rgba(30, 41, 59, 0.5)';
        ctx.beginPath();
        ctx.moveTo(0, stage.waterY);
        ctx.lineTo(120, 180);
        ctx.lineTo(260, 240);
        ctx.lineTo(440, 150);
        ctx.lineTo(600, 220);
        ctx.lineTo(760, 160);
        ctx.lineTo(w, stage.waterY);
        ctx.closePath();
        ctx.fill();

        // 川 / 水面
        this.waterWaveOffset += 0.04;
        const waterGrad = ctx.createLinearGradient(0, stage.waterY, 0, h);
        waterGrad.addColorStop(0, '#0284c7');
        waterGrad.addColorStop(0.2, '#0369a1');
        waterGrad.addColorStop(1, '#0c4a6e');
        ctx.fillStyle = waterGrad;
        ctx.fillRect(0, stage.waterY, w, h - stage.waterY);

        // 水面の波ハイライト
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 20) {
            const waveY = stage.waterY + Math.sin(x * 0.03 + this.waterWaveOffset) * 3;
            if (x === 0) ctx.moveTo(x, waveY);
            else ctx.lineTo(x, waveY);
        }
        ctx.stroke();

        // 地形（左岸と右岸の岩壁・台地）
        this.renderCliff(ctx, stage.leftBank, 'left');
        this.renderCliff(ctx, stage.rightBank, 'right');
    }

    renderCliff(ctx, bank, side) {
        ctx.save();
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;

        // 土台ブロック
        ctx.beginPath();
        if (side === 'left') {
            ctx.rect(0, bank.y, bank.x, this.canvas.height - bank.y);
        } else {
            ctx.rect(bank.x, bank.y, this.canvas.width - bank.x, this.canvas.height - bank.y);
        }
        ctx.fill();
        ctx.stroke();

        // 草・道路舗装の上面
        ctx.fillStyle = '#10b981';
        if (side === 'left') {
            ctx.fillRect(0, bank.y, bank.x, 8);
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, bank.y + 8, bank.x, 14);
        } else {
            ctx.fillRect(bank.x, bank.y, this.canvas.width - bank.x, 8);
            ctx.fillStyle = '#334155';
            ctx.fillRect(bank.x, bank.y + 8, this.canvas.width - bank.x, 14);
        }

        ctx.restore();
    }

    renderGrid(ctx, w, h) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;

        for (let x = 0; x < w; x += this.gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }
        for (let y = 0; y < h; y += this.gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }
        ctx.restore();
    }

    renderBuildBeams(ctx) {
        this.beams.forEach(b => {
            const n1 = this.findNode(b.nodeA);
            const n2 = this.findNode(b.nodeB);
            if (!n1 || !n2) return;

            const isHovered = this.hoverBeam && this.hoverBeam.id === b.id;
            this.drawBeam(ctx, n1, n2, b.mat, 0, false, isHovered);
        });
    }

    renderBuildNodes(ctx) {
        this.nodes.forEach(n => {
            const isHover = this.hoverNode && this.hoverNode.id === n.id;
            this.drawNode(ctx, n, isHover);
        });
    }

    renderDragPreview(ctx) {
        if (!this.dragStartNode || !this.dragPos) return;

        const n1 = this.dragStartNode;
        const n2 = this.dragPos;
        const dist = Math.hypot(n2.x - n1.x, n2.y - n1.y);
        const mat = MATERIALS[this.currentMaterial];
        const tooLong = dist > mat.maxLength;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(n1.x, n1.y);
        ctx.lineTo(n2.x, n2.y);
        ctx.lineWidth = 4;
        ctx.strokeStyle = tooLong ? '#ef4444' : 'rgba(56, 189, 248, 0.8)';
        ctx.setLineDash([6, 6]);
        ctx.stroke();

        // コスト・距離プレビュー
        const cost = Math.round((dist / 20) * mat.costPerM);
        ctx.font = '12px "Space Mono", monospace';
        ctx.fillStyle = tooLong ? '#ef4444' : '#38bdf8';
        ctx.textAlign = 'center';
        ctx.fillText(`$${cost} (${Math.round(dist)}px)`, (n1.x + n2.x) / 2, (n1.y + n2.y) / 2 - 10);

        ctx.restore();
    }

    renderSimBeams(ctx) {
        this.simBeams.forEach(b => {
            if (b.broken) return;
            const n1 = this.findSimNode(b.nodeA);
            const n2 = this.findSimNode(b.nodeB);
            if (!n1 || !n2) return;

            this.drawBeam(ctx, n1, n2, b.mat, b.stress, true, false);
        });
    }

    renderSimNodes(ctx) {
        this.simNodes.forEach(n => {
            this.drawNode(ctx, n, false);
        });
    }

    drawBeam(ctx, n1, n2, matKey, stress, isSim, isHovered) {
        const mat = MATERIALS[matKey];
        ctx.save();

        let beamColor = mat.color;
        let lineWidth = mat.isRoad ? 8 : (matKey === 'steel' ? 7 : (matKey === 'wood' ? 6 : 3));

        if (isSim) {
            // ストレスに応じた色変化（緑 0% -> 黄 50% -> 赤 100%）
            const stressRatio = Math.min(1.0, stress / mat.maxStress);
            if (stressRatio > 0.85) {
                beamColor = '#ef4444'; // 破断寸前
                if (Math.random() < 0.3) beamColor = '#ffffff'; // 点滅
            } else if (stressRatio > 0.5) {
                beamColor = '#f59e0b';
            } else if (stressRatio > 0.2) {
                beamColor = '#eab308';
            } else {
                beamColor = mat.isRoad ? '#38bdf8' : mat.color;
            }
        }

        if (isHovered) {
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 10;
        }

        ctx.strokeStyle = beamColor;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(n1.x, n1.y);
        ctx.lineTo(n2.x, n2.y);
        ctx.stroke();

        // 道路なら白の破線を描く
        if (mat.isRoad) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.moveTo(n1.x, n1.y);
            ctx.lineTo(n2.x, n2.y);
            ctx.stroke();
        }

        ctx.restore();
    }

    drawNode(ctx, n, isHovered) {
        ctx.save();

        if (n.isAnchor) {
            // 岩盤アンカー（四角形＋ボルト）
            ctx.fillStyle = '#475569';
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 2;
            ctx.fillRect(n.x - 7, n.y - 7, 14, 14);
            ctx.strokeRect(n.x - 7, n.y - 7, 14, 14);

            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(n.x, n.y, 2.5, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // トラスノード（円形ジョイント）
            ctx.fillStyle = isHovered ? '#38bdf8' : '#e2e8f0';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(n.x, n.y, isHovered ? 6 : 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        ctx.restore();
    }

    renderVehicle(ctx) {
        const v = this.vehicle;
        if (!v) return;

        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.rotate(v.angle);

        const vSpec = v.spec;
        const wDist = vSpec.wheelDist;
        const wRadius = vSpec.wheelRadius;

        // 車体ボディの描画
        if (vSpec.type === 'truck') {
            // ダンプカー
            ctx.fillStyle = '#eab308';
            ctx.fillRect(-wDist / 2 - 8, -26, wDist + 16, 20); // 荷台
            ctx.fillStyle = '#ca8a04';
            ctx.fillRect(wDist / 2 - 12, -32, 22, 26); // キャブ
            // 窓
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(wDist / 2 - 2, -28, 10, 12);
        } else if (vSpec.type === 'bus') {
            // バス
            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(-wDist / 2 - 10, -28, wDist + 20, 22);
            // 窓
            ctx.fillStyle = '#bae6fd';
            for (let i = -wDist / 2 - 4; i < wDist / 2 + 6; i += 12) {
                ctx.fillRect(i, -24, 8, 8);
            }
        } else {
            // セダン / クーペ
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.roundRect(-wDist / 2 - 6, -18, wDist + 12, 14, 4);
            ctx.fill();
            // キャビン
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(-10, -25, 20, 10);
            ctx.fillStyle = '#bae6fd';
            ctx.fillRect(-6, -23, 14, 7);
        }

        // タイヤの描画
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;

        // 後輪
        ctx.beginPath();
        ctx.arc(-wDist / 2, 0, wRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 前輪
        ctx.beginPath();
        ctx.arc(wDist / 2, 0, wRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    renderParticles(ctx) {
        this.particles.forEach(p => {
            ctx.save();
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    renderGoal(ctx, stage) {
        // 右岸のゴールフラッグ
        const gx = stage.goalX;
        const gy = stage.rightBank.y;

        ctx.save();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx, gy - 36);
        ctx.stroke();

        // 旗
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.moveTo(gx, gy - 36);
        ctx.lineTo(gx + 22, gy - 26);
        ctx.lineTo(gx, gy - 16);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }
}

// 起動
window.addEventListener('DOMContentLoaded', () => {
    window.game = new MiniBridge();
});
