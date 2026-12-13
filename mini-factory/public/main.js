/**
 * Mini Factory - Conveyor Craft
 * 057 in Mini Games Collection
 * ベルトコンベアを配置して工場ラインを構築し、製品を正しい出荷口へ届ける工場パズル＆シミュレーション
 */

// --- 音響システム (Web Audio API) ---
class FactoryAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
        try {
            const saved = localStorage.getItem('mini-factory-muted');
            if (saved !== null) this.muted = JSON.parse(saved);
        } catch (e) {}
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    }

    playPlace() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.linearRampToValueAtTime(500, now + 0.04);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.07);
    }

    playDelete() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.linearRampToValueAtTime(150, now + 0.07);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.09);
    }

    playShip(score) {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const freqs = score >= 3 ? [523, 659, 784] : [440, 554];
        freqs.forEach((f, i) => {
            const now = this.ctx.currentTime + i * 0.07;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now);
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(now); osc.stop(now + 0.2);
        });
    }

    playWrong() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [180, 160].forEach((f, i) => {
            const t = now + i * 0.12;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.15, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(t); osc.stop(t + 0.11);
        });
    }

    playLevelUp() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        [523, 659, 784, 1047].forEach((f, i) => {
            const now = this.ctx.currentTime + i * 0.09;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(now); osc.stop(now + 0.28);
        });
    }
}

// --- タイル種別 ---
const TILE = {
    EMPTY: 'empty',
    BELT_R: 'belt_r',
    BELT_L: 'belt_l',
    BELT_U: 'belt_u',
    BELT_D: 'belt_d',
    SPLITTER: 'splitter',  // T字分岐（進行方向を保ちつつ左右に分岐）
    MERGER:   'merger',    // 2ライン合流
    FILTER_R: 'filter_r',  // 赤のみ通す
    FILTER_B: 'filter_b',  // 青のみ通す
    FILTER_G: 'filter_g',  // 緑のみ通す
};

const BELT_TILES = [TILE.BELT_R, TILE.BELT_L, TILE.BELT_U, TILE.BELT_D];

const TILE_META = {
    [TILE.BELT_R]: { dir: [1, 0],  icon: '▶', label: '右送り' },
    [TILE.BELT_L]: { dir: [-1, 0], icon: '◀', label: '左送り' },
    [TILE.BELT_U]: { dir: [0, -1], icon: '▲', label: '上送り' },
    [TILE.BELT_D]: { dir: [0, 1],  icon: '▼', label: '下送り' },
    [TILE.SPLITTER]: { icon: '⑂', label: '分岐器' },
    [TILE.MERGER]:   { icon: '⑃', label: '合流器' },
    [TILE.FILTER_R]: { icon: '🔴', label: '赤フィルター' },
    [TILE.FILTER_B]: { icon: '🔵', label: '青フィルター' },
    [TILE.FILTER_G]: { icon: '🟢', label: '緑フィルター' },
};

// --- ステージ定義 ---
const STAGES = [
    {
        id: 1,
        title: '1. 一本道の仕分け',
        desc: '流れてくる製品を右の出荷口まで届けよう。まずはベルトを繋いでみよう！',
        gridW: 9, gridH: 7,
        budget: 12,   // 使えるベルト枚数
        // sources: [{ col, row, product }]  products: 'red', 'blue', 'green'
        sources: [
            { col: 0, row: 3, product: 'red', interval: 120 },
        ],
        // exits: [{ col, row, accepts: ['red', 'blue', 'green'] }]
        exits: [
            { col: 8, row: 3, accepts: ['red'], label: '🔴' },
        ],
        targetShipped: 6,
    },
    {
        id: 2,
        title: '2. 色別の仕分け',
        desc: '赤と青の製品をそれぞれ正しい出荷口へ分けよう。フィルターを活用して！',
        gridW: 9, gridH: 7,
        budget: 18,
        sources: [
            { col: 0, row: 2, product: 'red',  interval: 100 },
            { col: 0, row: 4, product: 'blue', interval: 100 },
        ],
        exits: [
            { col: 8, row: 2, accepts: ['red'],  label: '🔴' },
            { col: 8, row: 4, accepts: ['blue'], label: '🔵' },
        ],
        targetShipped: 10,
    },
    {
        id: 3,
        title: '3. 三色全仕分け',
        desc: '赤・青・緑の3種類をそれぞれの出口へ。フィルターと分岐器を使いこなそう！',
        gridW: 11, gridH: 7,
        budget: 26,
        sources: [
            { col: 0, row: 1, product: 'red',   interval: 90 },
            { col: 0, row: 3, product: 'blue',  interval: 90 },
            { col: 0, row: 5, product: 'green', interval: 90 },
        ],
        exits: [
            { col: 10, row: 1, accepts: ['red'],   label: '🔴' },
            { col: 10, row: 3, accepts: ['blue'],  label: '🔵' },
            { col: 10, row: 5, accepts: ['green'], label: '🟢' },
        ],
        targetShipped: 15,
    },
    {
        id: 4,
        title: '4. 合流ライン',
        desc: '3つの供給口を1本のラインに合流させて一か所の出荷口へ届けよう。',
        gridW: 11, gridH: 7,
        budget: 22,
        sources: [
            { col: 0, row: 1, product: 'red',   interval: 110 },
            { col: 0, row: 3, product: 'blue',  interval: 110 },
            { col: 0, row: 5, product: 'green', interval: 110 },
        ],
        exits: [
            { col: 10, row: 3, accepts: ['red', 'blue', 'green'], label: '📦' },
        ],
        targetShipped: 18,
    },
    {
        id: 5,
        title: '5. 混合ライン仕分け',
        desc: 'ランダムに混合された製品を一つの入口から受け取り、3色すべての出口へ仕分けよう。',
        gridW: 13, gridH: 9,
        budget: 35,
        sources: [
            { col: 0, row: 4, product: 'mixed', interval: 85 },
        ],
        exits: [
            { col: 12, row: 2, accepts: ['red'],   label: '🔴' },
            { col: 12, row: 4, accepts: ['blue'],  label: '🔵' },
            { col: 12, row: 6, accepts: ['green'], label: '🟢' },
        ],
        targetShipped: 20,
    },
];

// --- メインゲームクラス ---
class MiniFactory {
    constructor() {
        this.audio = new FactoryAudio();
        this.canvas = document.getElementById('factory-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.currentStageIdx = 0;
        this.selectedTile = TILE.BELT_R;
        this.isEraserMode = false;
        this.isRunning = false;

        // スコア
        this.score = 0;
        this.mistakes = 0;
        this.shipped = 0;

        // undo スタック
        this.undoStack = [];

        this.loadStage(0);

        this.initDom();
        this.setupEventListeners();
        this.updateStatus();

        this.lastTime = performance.now();
        requestAnimationFrame(t => this.gameLoop(t));
    }

    // ---- ステージ読み込み ----
    loadStage(idx) {
        this.isRunning = false;
        this.currentStageIdx = idx;
        const stage = STAGES[idx];
        this.stage = stage;
        this.gridW = stage.gridW;
        this.gridH = stage.gridH;
        this.tileSize = Math.min(
            Math.floor((this.canvas.width - 40) / stage.gridW),
            Math.floor((this.canvas.height - 40) / stage.gridH)
        );
        this.offsetX = Math.floor((this.canvas.width  - this.tileSize * stage.gridW) / 2);
        this.offsetY = Math.floor((this.canvas.height - this.tileSize * stage.gridH) / 2);

        // グリッド初期化
        this.grid = [];
        for (let r = 0; r < stage.gridH; r++) {
            this.grid.push(new Array(stage.gridW).fill(null).map(() => ({ type: TILE.EMPTY })));
        }

        // 予算残枚数
        this.budgetRemain = stage.budget;

        // 製品オブジェクトのリスト (シミュレーション用)
        this.products = [];
        this.sourceTimers = stage.sources.map(s => ({ ...s, timer: 0 }));

        // 出荷カウント
        this.score = 0;
        this.mistakes = 0;
        this.shipped = 0;

        this.undoStack = [];
        this.popups = [];

        if (this.dom) {
            this.dom.stageSelect.value = idx;
            this.dom.resultModal.classList.add('hidden');
            this.updateStatus();
            this.updateQuestMsg();
        }
    }

    // ---- DOM ----
    initDom() {
        this.dom = {
            stageSelect: document.getElementById('stage-select'),
            budgetLabel:  document.getElementById('budget-label'),
            shippedLabel: document.getElementById('shipped-label'),
            scoreLabel:   document.getElementById('score-label'),
            mistakeLabel: document.getElementById('mistake-label'),
            message:      document.getElementById('message'),
            runBtn:       document.getElementById('run-btn'),
            soundBtn:     document.getElementById('sound-btn'),
            resetBtn:     document.getElementById('reset-button'),
            undoBtn:      document.getElementById('undo-btn'),
            eraserBtn:    document.getElementById('eraser-btn'),
            resultModal:  document.getElementById('result-modal'),
            resIcon:      document.getElementById('res-icon'),
            resTitle:     document.getElementById('res-title'),
            resDesc:      document.getElementById('res-desc'),
            resScore:     document.getElementById('res-score'),
            resMistakes:  document.getElementById('res-mistakes'),
            modalRetry:   document.getElementById('modal-retry-btn'),
            modalNext:    document.getElementById('modal-next-btn'),
        };

        // パレットボタンの active 同期
        this.updatePaletteActive();

        if (this.audio.muted) this.dom.soundBtn.textContent = '🔇';
        this.dom.stageSelect.value = this.currentStageIdx;
        this.updateQuestMsg();
    }

    updatePaletteActive() {
        document.querySelectorAll('.tile-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.tile === this.selectedTile && !this.isEraserMode);
        });
        this.dom && this.dom.eraserBtn.classList.toggle('active', this.isEraserMode);
    }

    updateQuestMsg() {
        const stage = this.stage;
        this.dom.message.textContent =
            `【${stage.title}】 目標: ${stage.targetShipped}個出荷 | 予算: ${this.budgetRemain}枚残`;
    }

    updateStatus() {
        this.dom.budgetLabel.textContent  = `${this.budgetRemain} 枚`;
        this.dom.shippedLabel.textContent = `${this.shipped} / ${this.stage.targetShipped}`;
        this.dom.scoreLabel.textContent   = `${this.score} pt`;
        this.dom.mistakeLabel.textContent = `${this.mistakes} 回`;
    }

    setupEventListeners() {
        // サウンド
        this.dom.soundBtn.addEventListener('click', () => {
            this.audio.muted = !this.audio.muted;
            try { localStorage.setItem('mini-factory-muted', JSON.stringify(this.audio.muted)); } catch(e){}
            this.dom.soundBtn.textContent = this.audio.muted ? '🔇' : '🔊';
        });

        // リセット
        this.dom.resetBtn.addEventListener('click', () => { this.loadStage(this.currentStageIdx); });

        // ステージ選択
        this.dom.stageSelect.addEventListener('change', e => {
            this.loadStage(parseInt(e.target.value, 10));
        });

        // 実行 / 停止
        this.dom.runBtn.addEventListener('click', () => this.toggleRun());

        // アンドゥ
        this.dom.undoBtn.addEventListener('click', () => this.undo());

        // 消しゴム
        this.dom.eraserBtn.addEventListener('click', () => {
            this.isEraserMode = !this.isEraserMode;
            this.updatePaletteActive();
        });

        // パレットボタン
        document.querySelectorAll('.tile-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectedTile = btn.dataset.tile;
                this.isEraserMode = false;
                this.updatePaletteActive();
            });
        });

        // モーダル
        this.dom.modalRetry.addEventListener('click', () => { this.loadStage(this.currentStageIdx); });
        this.dom.modalNext.addEventListener('click', () => {
            const next = Math.min(this.currentStageIdx + 1, STAGES.length - 1);
            this.loadStage(next);
            this.dom.stageSelect.value = next;
        });

        // キャンバスクリック
        this.canvas.addEventListener('pointerdown', e => this.onCanvasDown(e));

        // キーボード
        window.addEventListener('keydown', e => {
            if (['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)) return;
            if (e.code === 'Space') { e.preventDefault(); this.toggleRun(); }
            else if (e.key === 'z' || e.key === 'Z') { if (e.ctrlKey || e.metaKey) { e.preventDefault(); this.undo(); } }
            else if (e.key === 'e' || e.key === 'E') { this.dom.eraserBtn.click(); }
            else if (e.key === 'r' || e.key === 'R') {
                this.selectedTile = TILE.BELT_R; this.isEraserMode = false; this.updatePaletteActive();
            }
            else if (e.key === 'l' || e.key === 'L') {
                this.selectedTile = TILE.BELT_L; this.isEraserMode = false; this.updatePaletteActive();
            }
            else if (e.key === 'u' || e.key === 'U') {
                this.selectedTile = TILE.BELT_U; this.isEraserMode = false; this.updatePaletteActive();
            }
            else if (e.key === 'd' || e.key === 'D') {
                this.selectedTile = TILE.BELT_D; this.isEraserMode = false; this.updatePaletteActive();
            }
        });
    }

    // ---- ゲーム実行制御 ----
    toggleRun() {
        if (this.isRunning) {
            this.isRunning = false;
            this.products = [];
            this.sourceTimers.forEach(s => s.timer = 0);
            this.dom.runBtn.classList.remove('stop');
            this.dom.runBtn.querySelector('.btn-icon').textContent = '▶️';
            this.dom.runBtn.querySelector('.btn-title').textContent = 'ラインを稼働させる';
            this.dom.message.textContent = 'ラインを停止しました。ベルトを調整してもう一度稼働させよう。';
        } else {
            this.isRunning = true;
            this.products = [];
            this.sourceTimers = this.stage.sources.map(s => ({ ...s, timer: 0 }));
            this.score = 0; this.mistakes = 0; this.shipped = 0;
            this.dom.runBtn.classList.add('stop');
            this.dom.runBtn.querySelector('.btn-icon').textContent = '⏹️';
            this.dom.runBtn.querySelector('.btn-title').textContent = 'ラインを停止する';
            this.dom.message.textContent = '工場ラインが稼働しました！製品を正しい出荷口へ届けよう。';
            this.updateStatus();
        }
    }

    // ---- キャンバス操作 ----
    onCanvasDown(e) {
        if (this.isRunning) return;
        const { col, row } = this.canvasToGrid(e);
        if (col < 0 || col >= this.gridW || row < 0 || row >= this.gridH) return;

        // 供給口・出荷口は変更不可
        if (this.isSource(col, row) || this.isExit(col, row)) return;

        this.saveUndo();

        if (this.isEraserMode) {
            const cur = this.grid[row][col];
            if (cur.type !== TILE.EMPTY) {
                if (BELT_TILES.includes(cur.type)) this.budgetRemain++;
                this.grid[row][col] = { type: TILE.EMPTY };
                this.audio.playDelete();
                this.updateStatus(); this.updateQuestMsg();
            }
        } else {
            const cur = this.grid[row][col];
            if (cur.type === TILE.EMPTY) {
                // ベルトなら予算消費
                if (BELT_TILES.includes(this.selectedTile) || [TILE.SPLITTER, TILE.MERGER, TILE.FILTER_R, TILE.FILTER_B, TILE.FILTER_G].includes(this.selectedTile)) {
                    if (this.budgetRemain <= 0) {
                        this.dom.message.textContent = '⚠️ ベルト予算が残っていません！消しゴムで不要なベルトを撤去してください。';
                        return;
                    }
                    this.budgetRemain--;
                }
                this.grid[row][col] = { type: this.selectedTile };
                this.audio.playPlace();
                this.updateStatus(); this.updateQuestMsg();
            } else if (cur.type === this.selectedTile) {
                // 同タイルを置いたら消す（トグル）
                if (BELT_TILES.includes(cur.type)) this.budgetRemain++;
                this.grid[row][col] = { type: TILE.EMPTY };
                this.audio.playDelete();
                this.updateStatus(); this.updateQuestMsg();
            } else {
                // 上書き
                const isOldBelt = BELT_TILES.includes(cur.type);
                const isNewBelt = BELT_TILES.includes(this.selectedTile);
                if (isOldBelt && !isNewBelt) this.budgetRemain++;
                else if (!isOldBelt && isNewBelt) this.budgetRemain--;
                this.grid[row][col] = { type: this.selectedTile };
                this.audio.playPlace();
                this.updateStatus(); this.updateQuestMsg();
            }
        }
    }

    canvasToGrid(e) {
        const rect = this.canvas.getBoundingClientRect();
        const sx = this.canvas.width  / rect.width;
        const sy = this.canvas.height / rect.height;
        const cx = (e.clientX - rect.left) * sx - this.offsetX;
        const cy = (e.clientY - rect.top)  * sy - this.offsetY;
        return {
            col: Math.floor(cx / this.tileSize),
            row: Math.floor(cy / this.tileSize)
        };
    }

    isSource(col, row) { return this.stage.sources.some(s => s.col === col && s.row === row); }
    isExit(col, row)   { return this.stage.exits.some(x => x.col === col && x.row === row); }

    saveUndo() {
        const snapshot = this.grid.map(r => r.map(c => ({ ...c })));
        this.undoStack.push({ grid: snapshot, budget: this.budgetRemain });
        if (this.undoStack.length > 30) this.undoStack.shift();
    }

    undo() {
        if (this.isRunning || this.undoStack.length === 0) return;
        const prev = this.undoStack.pop();
        this.grid = prev.grid;
        this.budgetRemain = prev.budget;
        this.audio.playDelete();
        this.updateStatus(); this.updateQuestMsg();
    }

    // ---- シミュレーション ----
    updateSim(dt) {
        if (!this.isRunning) return;

        // 供給口から製品を生成
        this.sourceTimers.forEach(src => {
            src.timer++;
            if (src.timer >= src.interval) {
                src.timer = 0;
                const products = src.product === 'mixed'
                    ? ['red', 'blue', 'green']
                    : [src.product];
                const product = products[Math.floor(Math.random() * products.length)];
                this.products.push({
                    col: src.col, row: src.row,
                    px: src.col, py: src.row,  // 画面上の浮動座標
                    product,
                    progress: 0,    // 現タイルの進行度 0~1
                    nextCol: null, nextRow: null,
                    dead: false,
                    sparkTimer: 0,
                });
            }
        });

        // 製品の移動
        const speed = 0.025;
        this.products.forEach(p => {
            if (p.dead) return;
            p.progress += speed;

            if (p.progress >= 1.0) {
                p.progress -= 1.0;
                // 次のタイルを決定
                const { dc, dr } = this.getBeltDir(p.col, p.row, p.product);
                if (dc === null) {
                    // 行き先なし → 詰まり（製品消滅）
                    p.dead = true;
                    this.mistakes++;
                    this.audio.playWrong();
                    this.addPopup(
                        this.offsetX + (p.col + 0.5) * this.tileSize,
                        this.offsetY + (p.row + 0.5) * this.tileSize,
                        '詰まり！', '#ef4444'
                    );
                    this.updateStatus();
                    return;
                }
                const nc = p.col + dc;
                const nr = p.row + dr;

                // 出口チェック
                const exitMatch = this.stage.exits.find(x => x.col === nc && x.row === nr);
                if (exitMatch) {
                    if (exitMatch.accepts.includes(p.product) || exitMatch.accepts.length === 3) {
                        // 正常出荷
                        p.dead = true;
                        this.score += 10;
                        this.shipped++;
                        this.audio.playShip(1);
                        this.addPopup(
                            this.offsetX + (nc + 0.5) * this.tileSize,
                            this.offsetY + (nr + 0.5) * this.tileSize,
                            '+10 出荷！', '#10b981'
                        );
                        this.updateStatus();
                        if (this.shipped >= this.stage.targetShipped) {
                            setTimeout(() => this.showResult(true), 500);
                        }
                    } else {
                        // 誤出荷
                        p.dead = true;
                        this.mistakes++;
                        this.audio.playWrong();
                        this.addPopup(
                            this.offsetX + (nc + 0.5) * this.tileSize,
                            this.offsetY + (nr + 0.5) * this.tileSize,
                            '誤出荷！', '#f59e0b'
                        );
                        this.updateStatus();
                    }
                    return;
                }

                // 境界外チェック
                if (nc < 0 || nc >= this.gridW || nr < 0 || nr >= this.gridH) {
                    p.dead = true;
                    this.mistakes++;
                    this.audio.playWrong();
                    this.updateStatus();
                    return;
                }

                p.col = nc;
                p.row = nr;
            }

            // 浮動座標を更新（現在タイル → 次タイルへ補間）
            const { dc, dr } = this.getBeltDir(p.col, p.row, p.product);
            if (dc !== null) {
                p.px = p.col + dc * p.progress;
                p.py = p.row + dr * p.progress;
            } else {
                p.px = p.col;
                p.py = p.row;
            }
        });

        // 死んだ製品を除去
        this.products = this.products.filter(p => !p.dead);
    }

    getBeltDir(col, row, product) {
        const tile = this.grid[row]?.[col];
        if (!tile) return { dc: null, dr: null };

        const type = tile.type;
        const meta = TILE_META[type];

        if (meta && meta.dir) {
            return { dc: meta.dir[0], dr: meta.dir[1] };
        }

        // フィルター
        if (type === TILE.FILTER_R) {
            return product === 'red' ? { dc: 1, dr: 0 } : { dc: null, dr: null };
        }
        if (type === TILE.FILTER_B) {
            return product === 'blue' ? { dc: 1, dr: 0 } : { dc: null, dr: null };
        }
        if (type === TILE.FILTER_G) {
            return product === 'green' ? { dc: 1, dr: 0 } : { dc: null, dr: null };
        }

        // 分岐器: とりあえず右優先、次に下
        if (type === TILE.SPLITTER) {
            return { dc: 1, dr: 0 };
        }
        if (type === TILE.MERGER) {
            return { dc: 1, dr: 0 };
        }

        // 供給口にいる場合は右向きに押し出す
        if (this.isSource(col, row)) {
            return { dc: 1, dr: 0 };
        }

        return { dc: null, dr: null };
    }

    addPopup(x, y, text, color) {
        this.popups.push({ x, y, text, color, alpha: 1.0, vy: -1.2 });
    }

    showResult(success) {
        this.isRunning = false;
        this.products = [];

        const icon = success ? '🏭' : '⚠️';
        const title = success ? 'STAGE CLEAR!' : 'GAME OVER';
        const desc = success
            ? `素晴らしい！${this.shipped}個の製品を出荷しました！`
            : `ラインが詰まってしまいました。設計を見直しましょう。`;

        this.dom.resIcon.textContent  = icon;
        this.dom.resTitle.textContent = title;
        this.dom.resDesc.textContent  = desc;
        this.dom.resScore.textContent   = `${this.score} pt`;
        this.dom.resMistakes.textContent = `${this.mistakes} 回`;

        const isLast = this.currentStageIdx >= STAGES.length - 1;
        this.dom.modalNext.style.display = success && !isLast ? 'inline-block' : 'none';

        this.dom.resultModal.classList.remove('hidden');
        if (success) this.audio.playLevelUp();
    }

    // ---- メインループ ----
    gameLoop(timestamp) {
        const dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        this.updateSim(dt);
        this.updatePopups();
        this.render();

        requestAnimationFrame(t => this.gameLoop(t));
    }

    updatePopups() {
        for (let i = this.popups.length - 1; i >= 0; i--) {
            const p = this.popups[i];
            p.y  += p.vy;
            p.alpha -= 0.018;
            if (p.alpha <= 0) this.popups.splice(i, 1);
        }
    }

    // ---- 描画 ----
    render() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const ts = this.tileSize;
        const ox = this.offsetX;
        const oy = this.offsetY;

        ctx.clearRect(0, 0, w, h);

        // 暗い工場背景
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0f172a');
        bg.addColorStop(1, '#1e293b');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // グリッド
        for (let r = 0; r < this.gridH; r++) {
            for (let c = 0; c < this.gridW; c++) {
                const x = ox + c * ts;
                const y = oy + r * ts;
                this.drawTile(ctx, x, y, ts, this.grid[r][c].type, r, c);
            }
        }

        // 供給口（入口）
        this.stage.sources.forEach(src => {
            const x = ox + src.col * ts;
            const y = oy + src.row * ts;
            this.drawSource(ctx, x, y, ts, src.product);
        });

        // 出荷口（出口）
        this.stage.exits.forEach(ex => {
            const x = ox + ex.col * ts;
            const y = oy + ex.row * ts;
            this.drawExit(ctx, x, y, ts, ex);
        });

        // 製品
        this.products.forEach(p => {
            const px = ox + (p.px + 0.5) * ts;
            const py = oy + (p.py + 0.5) * ts;
            this.drawProduct(ctx, px, py, ts, p.product);
        });

        // ポップアップ
        this.popups.forEach(p => {
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.font = 'bold 13px "Space Mono", monospace';
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(0,0,0,0.8)';
            ctx.shadowBlur = 4;
            ctx.fillText(p.text, p.x, p.y);
            ctx.restore();
        });

        // 停止中のヒントオーバーレイ
        if (!this.isRunning && this.products.length === 0) {
            ctx.save();
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.fillRect(ox, oy, ts * this.gridW, ts * this.gridH);
            ctx.restore();
        }
    }

    drawTile(ctx, x, y, ts, type, row, col) {
        // ベースセル
        ctx.fillStyle = (row + col) % 2 === 0 ? '#1e293b' : '#263244';
        ctx.fillRect(x, y, ts, ts);

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, ts, ts);

        if (type === TILE.EMPTY) return;

        ctx.save();
        const cx = x + ts / 2;
        const cy = y + ts / 2;

        // ベルトコンベア
        if (BELT_TILES.includes(type)) {
            ctx.fillStyle = '#334155';
            ctx.fillRect(x + 3, y + 3, ts - 6, ts - 6);

            // ストライプアニメーション（進行方向に沿ってスクロール）
            const t = (Date.now() / 200) % 1;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x + 3, y + 3, ts - 6, ts - 6);
            ctx.clip();
            ctx.strokeStyle = 'rgba(99,102,241,0.5)';
            ctx.lineWidth = 3;

            if (type === TILE.BELT_R || type === TILE.BELT_L) {
                const dir = type === TILE.BELT_R ? 1 : -1;
                for (let i = -1; i <= ts / 12 + 1; i++) {
                    const lx = x + 3 + ((i * 12 + t * 12 * dir) % (ts - 6));
                    ctx.beginPath();
                    ctx.moveTo(lx, y + 3);
                    ctx.lineTo(lx, y + ts - 3);
                    ctx.stroke();
                }
            } else {
                const dir = type === TILE.BELT_D ? 1 : -1;
                for (let i = -1; i <= ts / 12 + 1; i++) {
                    const ly = y + 3 + ((i * 12 + t * 12 * dir) % (ts - 6));
                    ctx.beginPath();
                    ctx.moveTo(x + 3, ly);
                    ctx.lineTo(x + ts - 3, ly);
                    ctx.stroke();
                }
            }
            ctx.restore();

            // 矢印
            ctx.fillStyle = '#818cf8';
            ctx.font = `bold ${Math.floor(ts * 0.45)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(TILE_META[type].icon, cx, cy);
        }

        // フィルター
        else if ([TILE.FILTER_R, TILE.FILTER_B, TILE.FILTER_G].includes(type)) {
            const colors = { [TILE.FILTER_R]: '#dc2626', [TILE.FILTER_B]: '#2563eb', [TILE.FILTER_G]: '#16a34a' };
            ctx.fillStyle = colors[type];
            ctx.globalAlpha = 0.3;
            ctx.fillRect(x + 3, y + 3, ts - 6, ts - 6);
            ctx.globalAlpha = 1;
            ctx.strokeStyle = colors[type];
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 4, y + 4, ts - 8, ts - 8);

            ctx.font = `${Math.floor(ts * 0.45)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(TILE_META[type].icon, cx, cy);
        }

        // 分岐・合流
        else if (type === TILE.SPLITTER || type === TILE.MERGER) {
            ctx.fillStyle = '#92400e';
            ctx.globalAlpha = 0.4;
            ctx.fillRect(x + 3, y + 3, ts - 6, ts - 6);
            ctx.globalAlpha = 1;
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 4, y + 4, ts - 8, ts - 8);
            ctx.fillStyle = '#fbbf24';
            ctx.font = `bold ${Math.floor(ts * 0.42)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(TILE_META[type].icon, cx, cy);
        }

        ctx.restore();
    }

    drawSource(ctx, x, y, ts, product) {
        ctx.save();
        const colors = { red: '#dc2626', blue: '#2563eb', green: '#16a34a', mixed: '#7c3aed' };
        ctx.fillStyle = colors[product] || '#6b7280';
        ctx.fillRect(x, y, ts, ts);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, ts - 2, ts - 2);

        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.floor(ts * 0.28)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('IN', x + ts / 2, y + ts * 0.35);

        const icons = { red: '🔴', blue: '🔵', green: '🟢', mixed: '🎨' };
        ctx.font = `${Math.floor(ts * 0.38)}px sans-serif`;
        ctx.fillText(icons[product] || '📦', x + ts / 2, y + ts * 0.7);
        ctx.restore();
    }

    drawExit(ctx, x, y, ts, ex) {
        ctx.save();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x, y, ts, ts);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, ts - 2, ts - 2);

        ctx.fillStyle = '#10b981';
        ctx.font = `bold ${Math.floor(ts * 0.28)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('OUT', x + ts / 2, y + ts * 0.32);

        ctx.font = `${Math.floor(ts * 0.38)}px sans-serif`;
        ctx.fillText(ex.label, x + ts / 2, y + ts * 0.68);
        ctx.restore();
    }

    drawProduct(ctx, px, py, ts, product) {
        const r = ts * 0.25;
        const colors = { red: '#f87171', blue: '#60a5fa', green: '#4ade80' };
        const glows  = { red: 'rgba(248,113,113,0.5)', blue: 'rgba(96,165,250,0.5)', green: 'rgba(74,222,128,0.5)' };

        ctx.save();
        ctx.shadowColor = glows[product] || 'rgba(255,255,255,0.4)';
        ctx.shadowBlur = 8;
        ctx.fillStyle = colors[product] || '#e2e8f0';
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();

        // ハイライト
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(px - r * 0.28, py - r * 0.28, r * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// ---- 起動 ----
window.addEventListener('DOMContentLoaded', () => {
    window.game = new MiniFactory();
});
