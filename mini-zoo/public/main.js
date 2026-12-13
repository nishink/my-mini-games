/**
 * Mini Zoo - Safari Tycoon
 * 055 in Mini Games Collection
 * 動物と施設を配置して来園者満足度を高める動物園経営シミュレーション
 */

// --- 音響システム (Web Audio API) ---
class ZooAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
        try {
            const saved = localStorage.getItem('mini-zoo-muted');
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

    playBuild() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
    }

    playDemolish() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(70, now + 0.12);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
    }

    playCoin() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, now); // B5
        osc.frequency.setValueAtTime(1318.51, now + 0.06); // E6

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
    }

    playCamera() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        // シャッター音（短いノイズ＋クリック）
        const bufferSize = this.ctx.sampleRate * 0.05;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.01));
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

        noise.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    playFeed() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const start = now + idx * 0.06;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.15, start);
            gain.gain.exponentialRampToValueAtTime(0.01, start + 0.1);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(start);
            osc.stop(start + 0.12);
        });
    }

    playRankUp() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, idx) => {
            const now = this.ctx.currentTime + idx * 0.08;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.005, now + 0.3);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.35);
        });
    }
}

// --- アイテムカタログ ---
const CATALOG = [
    // 動物
    {
        id: 'rabbit',
        name: 'ウサギ牧場',
        category: 'animals',
        icon: '🐰',
        cost: 150,
        appeal: 15,
        tipRate: 4,
        reqStars: 1,
        desc: '子供に大人気！小スペースで飼えるふれあい動物。'
    },
    {
        id: 'penguin',
        name: 'ペンギンプール',
        category: 'animals',
        icon: '🐧',
        cost: 300,
        appeal: 25,
        tipRate: 8,
        reqStars: 2,
        desc: '涼しげな水場。売店との相乗効果が高い人気者。'
    },
    {
        id: 'panda',
        name: 'パンダの森',
        category: 'animals',
        icon: '🐼',
        cost: 650,
        appeal: 45,
        tipRate: 15,
        reqStars: 3,
        desc: '圧倒的な癒やしパワー！自然豊かな場所を好む。'
    },
    {
        id: 'lion',
        name: 'サバンナキング',
        category: 'animals',
        icon: '🦁',
        cost: 1200,
        appeal: 70,
        tipRate: 25,
        reqStars: 4,
        desc: '迫力満点の百獣の王。園のシンボルとして大人気。'
    },
    {
        id: 'elephant',
        name: 'サファリゾーン',
        category: 'animals',
        icon: '🐘',
        cost: 2000,
        appeal: 100,
        tipRate: 40,
        reqStars: 5,
        desc: '巨大なゾウとキリン！最高峰の集客とチップを生む。'
    },

    // 施設
    {
        id: 'icecream',
        name: 'アイス屋',
        category: 'facilities',
        icon: '🍦',
        cost: 120,
        appeal: 10,
        incomePerSec: 6,
        reqStars: 1,
        desc: '来園者の喉を潤し、定期的な売上をもたらす。'
    },
    {
        id: 'burger',
        name: 'バーガー屋',
        category: 'facilities',
        icon: '🍔',
        cost: 350,
        appeal: 20,
        incomePerSec: 16,
        reqStars: 2,
        desc: '空腹を満たす人気軽食。高い売上を安定供給。'
    },
    {
        id: 'bench',
        name: '休憩ベンチ',
        category: 'facilities',
        icon: '🪑',
        cost: 60,
        appeal: 8,
        incomePerSec: 0,
        reqStars: 1,
        desc: '疲れた来園者のスタミナを回復し滞在時間を延ばす。'
    },

    // 道・景観
    {
        id: 'path',
        name: '石畳の歩道',
        category: 'decor',
        icon: '🧱',
        cost: 15,
        appeal: 2,
        reqStars: 1,
        desc: '来園者が歩く道。動物や施設をつなごう。'
    },
    {
        id: 'flower',
        name: '花壇',
        category: 'decor',
        icon: '🌸',
        cost: 80,
        appeal: 12,
        reqStars: 1,
        desc: 'パークの美観を整え、周囲の満足度を底上げ。'
    },
    {
        id: 'fountain',
        name: 'やすらぎの噴水',
        category: 'decor',
        icon: '⛲',
        cost: 250,
        appeal: 30,
        reqStars: 2,
        desc: '水しぶきが心地よいモニュメント。観光写真の名所。'
    }
];

// --- クエスト/目標 ---
const QUESTS = [
    { id: 1, title: '歩道を延ばしてウサギ牧場を配置しよう', check: (g) => g.countItem('rabbit') >= 1, reward: 200 },
    { id: 2, title: 'アイス屋を設置して来園者を潤そう', check: (g) => g.countItem('icecream') >= 1, reward: 250 },
    { id: 3, title: 'ペンギンプールを建設して★2つ星へ昇格しよう', check: (g) => g.countItem('penguin') >= 1 && g.parkStars >= 2, reward: 400 },
    { id: 4, title: '花壇やベンチを置いて満足度85%以上を達成しよう', check: (g) => g.happiness >= 85 && g.visitors.length >= 10, reward: 500 },
    { id: 5, title: 'パンダの森またはサバンナキングを誘致しよう', check: (g) => g.countItem('panda') >= 1 || g.countItem('lion') >= 1, reward: 800 },
    { id: 6, title: 'サファリゾーン（ゾウ）を配置して★5つ星パークを完成させよう！', check: (g) => g.countItem('elephant') >= 1 && g.parkStars >= 5, reward: 2000 }
];

// --- メインゲームクラス ---
class MiniZoo {
    constructor() {
        this.audio = new ZooAudio();
        this.canvas = document.getElementById('zoo-canvas');
        this.ctx = this.canvas.getContext('2d');

        // マップ設定
        this.cols = 14;
        this.rows = 9;
        this.tileW = this.canvas.width / this.cols; // 60
        this.tileH = this.canvas.height / this.rows; // 57.77...

        // 状態
        this.funds = 1000;
        this.totalVisitorsCount = 0;
        this.parkStars = 1;
        this.happiness = 100;
        this.selectedItem = null;
        this.activeTab = 'animals';
        this.isDemolishMode = false;
        this.currentQuestIdx = 0;

        // 時間経過
        this.day = 1;
        this.hour = 9;
        this.minute = 0;
        this.timeTick = 0;

        // グリッドデータ
        this.grid = [];
        this.initGrid();

        // 来園者
        this.visitors = [];
        this.spawnTimer = 0;

        // フローティングポップアップ（ハートやコイン）
        this.popups = [];

        // DOM参照
        this.initDom();
        this.setupEventListeners();
        this.renderPalette();
        this.updateStatus();

        // ゲームループ
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    initGrid() {
        this.grid = [];
        for (let r = 0; r < this.rows; r++) {
            const row = [];
            for (let c = 0; c < this.cols; c++) {
                row.push({
                    type: 'grass',
                    item: null,
                    fedTimer: 0
                });
            }
            this.grid.push(row);
        }

        // 初期歩道（左端の入口ゲートから中央へ）
        for (let c = 0; c <= 4; c++) {
            this.grid[4][c] = { type: 'path', item: CATALOG.find(i => i.id === 'path'), fedTimer: 0 };
        }
        this.grid[3][4] = { type: 'path', item: CATALOG.find(i => i.id === 'path'), fedTimer: 0 };
        this.grid[5][4] = { type: 'path', item: CATALOG.find(i => i.id === 'path'), fedTimer: 0 };
    }

    initDom() {
        this.dom = {
            funds: document.getElementById('funds-label'),
            visitors: document.getElementById('visitors-label'),
            happiness: document.getElementById('happiness-label'),
            rating: document.getElementById('rating-label'),
            income: document.getElementById('income-label'),
            message: document.getElementById('message'),
            timeBadge: document.getElementById('time-badge'),
            feedAllBtn: document.getElementById('feed-all-btn'),
            soundBtn: document.getElementById('sound-btn'),
            resetBtn: document.getElementById('reset-button'),
            demolishBtn: document.getElementById('demolish-btn'),
            itemsContainer: document.getElementById('items-container'),
            rankModal: document.getElementById('rank-modal'),
            modalIcon: document.getElementById('modal-icon'),
            modalTitle: document.getElementById('modal-title'),
            modalDesc: document.getElementById('modal-desc'),
            modalRewardVal: document.getElementById('modal-reward-val'),
            modalCloseBtn: document.getElementById('modal-close-btn')
        };

        if (this.audio.muted) {
            this.dom.soundBtn.textContent = '🔇';
        }
    }

    setupEventListeners() {
        // サウンド
        this.dom.soundBtn.addEventListener('click', () => {
            this.audio.muted = !this.audio.muted;
            try {
                localStorage.setItem('mini-zoo-muted', JSON.stringify(this.audio.muted));
            } catch (e) {}
            this.dom.soundBtn.textContent = this.audio.muted ? '🔇' : '🔊';
        });

        // リセット
        this.dom.resetBtn.addEventListener('click', () => {
            if (confirm('パークを初期状態にリセットしますか？')) {
                this.funds = 1000;
                this.totalVisitorsCount = 0;
                this.parkStars = 1;
                this.happiness = 100;
                this.day = 1;
                this.hour = 9;
                this.minute = 0;
                this.currentQuestIdx = 0;
                this.visitors = [];
                this.popups = [];
                this.initGrid();
                this.renderPalette();
                this.updateStatus();
            }
        });

        // タブ切り替え
        document.querySelectorAll('.tab-btn:not(.danger-tab)').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.activeTab = btn.dataset.tab;
                this.isDemolishMode = false;
                this.dom.demolishBtn.classList.remove('active');
                this.renderPalette();
            });
        });

        // 撤去モード
        this.dom.demolishBtn.addEventListener('click', () => {
            this.isDemolishMode = !this.isDemolishMode;
            this.dom.demolishBtn.classList.toggle('active', this.isDemolishMode);
            if (this.isDemolishMode) {
                document.querySelectorAll('.tab-btn:not(.danger-tab)').forEach(b => b.classList.remove('active'));
                this.selectedItem = null;
                document.querySelectorAll('.item-card').forEach(c => c.classList.remove('active'));
                this.dom.message.textContent = '🚜 撤去モード: クリックしたマスを撤去して半額を回収します。';
            } else {
                const activeBtn = document.querySelector(`.tab-btn[data-tab="${this.activeTab}"]`);
                if (activeBtn) activeBtn.classList.add('active');
                this.updateQuestMessage();
            }
        });

        // 一括お世話
        this.dom.feedAllBtn.addEventListener('click', () => {
            this.feedAllAnimals();
        });

        // モーダル閉じる
        this.dom.modalCloseBtn.addEventListener('click', () => {
            this.dom.rankModal.classList.add('hidden');
        });

        // キャンバスクリック
        this.canvas.addEventListener('pointerdown', (e) => this.onCanvasClick(e));

        // キーボードショートカット
        window.addEventListener('keydown', (e) => {
            if (e.key === '1') {
                const btn = document.querySelector('.tab-btn[data-tab="animals"]');
                if (btn) btn.click();
            } else if (e.key === '2') {
                const btn = document.querySelector('.tab-btn[data-tab="facilities"]');
                if (btn) btn.click();
            } else if (e.key === '3') {
                const btn = document.querySelector('.tab-btn[data-tab="decor"]');
                if (btn) btn.click();
            } else if (e.key === 'x' || e.key === 'X') {
                this.dom.demolishBtn.click();
            } else if (e.key === 'f' || e.key === 'F') {
                this.feedAllAnimals();
            }
        });
    }

    renderPalette() {
        this.dom.itemsContainer.innerHTML = '';
        const items = CATALOG.filter(i => i.category === this.activeTab);

        items.forEach(item => {
            const card = document.createElement('div');
            const isLocked = this.parkStars < item.reqStars;
            const isSelected = this.selectedItem && this.selectedItem.id === item.id;

            card.className = `item-card ${isSelected ? 'active' : ''} ${isLocked ? 'locked' : ''}`;
            card.innerHTML = `
                <div class="c-icon">${item.icon}</div>
                <strong>${item.name}</strong>
                <span class="c-cost">${isLocked ? `⭐${item.reqStars}で解放` : `🪙 ${item.cost}`}</span>
                <span class="c-info">${item.desc}</span>
            `;

            if (!isLocked) {
                card.addEventListener('click', () => {
                    this.isDemolishMode = false;
                    this.dom.demolishBtn.classList.remove('active');
                    document.querySelectorAll('.item-card').forEach(c => c.classList.remove('active'));
                    card.classList.add('active');
                    this.selectedItem = item;
                    this.dom.message.textContent = `【${item.name}】を選択中。マップ上のマスをクリックして配置してください。`;
                });
            }

            this.dom.itemsContainer.appendChild(card);
        });

        // 最初のアイテムをデフォルト選択
        if (!this.selectedItem && items.length > 0 && this.parkStars >= items[0].reqStars) {
            this.selectedItem = items[0];
            const firstCard = this.dom.itemsContainer.querySelector('.item-card:not(.locked)');
            if (firstCard) firstCard.classList.add('active');
        }
    }

    onCanvasClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        const c = Math.floor(x / this.tileW);
        const r = Math.floor(y / this.tileH);

        if (c < 0 || c >= this.cols || r < 0 || r >= this.rows) return;

        // 入口ゲート位置は変更不可
        if (c === 0 && r === 4) {
            this.showFloatingText(x, y, '🚪 パーク入口', '#38bdf8');
            return;
        }

        const tile = this.grid[r][c];

        // 撤去モード
        if (this.isDemolishMode) {
            if (tile.type !== 'grass') {
                const refund = Math.floor(tile.item.cost * 0.5);
                this.funds += refund;
                this.grid[r][c] = { type: 'grass', item: null, fedTimer: 0 };
                this.audio.playDemolish();
                this.showFloatingText(x, y, `+ 🪙 ${refund}`, '#f59e0b');
                this.updateStatus();
            }
            return;
        }

        // 動物エリアをクリックした場合はお世話（エサやり）
        if (tile.item && tile.item.category === 'animals') {
            this.feedAnimal(tile, x, y);
            return;
        }

        // 配置処理
        if (!this.selectedItem) return;

        if (this.funds < this.selectedItem.cost) {
            this.showFloatingText(x, y, '資金不足！', '#ef4444');
            return;
        }

        if (tile.type !== 'grass') {
            this.showFloatingText(x, y, '既に配置されています', '#94a3b8');
            return;
        }

        // 配置実行
        this.funds -= this.selectedItem.cost;
        this.grid[r][c] = {
            type: this.selectedItem.category === 'decor' && this.selectedItem.id === 'path' ? 'path' : 'building',
            item: this.selectedItem,
            fedTimer: 10 // 最初は機嫌が良い
        };

        this.audio.playBuild();
        this.showFloatingText(x, y, `- 🪙 ${this.selectedItem.cost}`, '#10b981');
        this.updateStatus();
        this.checkQuests();
        this.checkParkStars();
    }

    feedAnimal(tile, x, y) {
        tile.fedTimer = 30; // 30秒間ご機嫌
        this.audio.playFeed();
        this.showFloatingText(x, y, '🥕 もぐもぐ！ ❤️', '#f43f5e');
        this.happiness = Math.min(100, this.happiness + 5);
        this.updateStatus();
    }

    feedAllAnimals() {
        let fedCount = 0;
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const tile = this.grid[r][c];
                if (tile.item && tile.item.category === 'animals') {
                    tile.fedTimer = 30;
                    fedCount++;
                    const x = (c + 0.5) * this.tileW;
                    const y = (r + 0.5) * this.tileH;
                    this.showFloatingText(x, y, '❤️', '#f43f5e');
                }
            }
        }
        if (fedCount > 0) {
            this.audio.playFeed();
            this.happiness = Math.min(100, this.happiness + 8);
            this.updateStatus();
            this.dom.message.textContent = `🥕 パーク内の全動物（${fedCount}頭）にごちそうを与えました！`;
        } else {
            this.dom.message.textContent = '動物がまだ配置されていません。';
        }
    }

    countItem(itemId) {
        let count = 0;
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.grid[r][c].item && this.grid[r][c].item.id === itemId) {
                    count++;
                }
            }
        }
        return count;
    }

    getTotalAppeal() {
        let appeal = 10;
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.grid[r][c].item) {
                    appeal += this.grid[r][c].item.appeal;
                }
            }
        }
        return appeal;
    }

    getIncomePerSec() {
        let inc = Math.floor(this.visitors.length * 1.5);
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const item = this.grid[r][c].item;
                if (item && item.incomePerSec) {
                    inc += item.incomePerSec;
                }
            }
        }
        return inc;
    }

    updateStatus() {
        this.dom.funds.textContent = `🪙 ${this.funds.toLocaleString()}`;
        this.dom.visitors.textContent = `👥 ${this.visitors.length}人`;
        this.dom.happiness.textContent = `😊 ${Math.round(this.happiness)}%`;

        let starStr = '⭐'.repeat(this.parkStars) + '☆'.repeat(5 - this.parkStars);
        this.dom.rating.textContent = starStr;

        const inc = this.getIncomePerSec();
        this.dom.income.textContent = `+🪙 ${inc}/s`;

        this.dom.timeBadge.textContent = `Day ${this.day} - ${String(this.hour).padStart(2, '0')}:${String(this.minute).padStart(2, '0')}`;
    }

    updateQuestMessage() {
        if (this.currentQuestIdx < QUESTS.length) {
            const q = QUESTS[this.currentQuestIdx];
            this.dom.message.textContent = `【目標 ${q.id}】${q.title}（報酬: 🪙 ${q.reward}）`;
        } else {
            this.dom.message.textContent = '🎉 全ての目標を達成！世界一のメガ・サファリパークが完成しました！';
        }
    }

    checkQuests() {
        if (this.currentQuestIdx >= QUESTS.length) return;
        const q = QUESTS[this.currentQuestIdx];
        if (q.check(this)) {
            this.funds += q.reward;
            this.audio.playRankUp();
            this.showFloatingText(this.canvas.width / 2, 60, `TARGET CLEAR! +🪙 ${q.reward}`, '#10b981');
            this.currentQuestIdx++;
            this.updateQuestMessage();
            this.updateStatus();
        }
    }

    checkParkStars() {
        const appeal = this.getTotalAppeal();
        let newStars = 1;
        if (appeal >= 240 && this.countItem('elephant') >= 1 && this.happiness >= 90) newStars = 5;
        else if (appeal >= 160 && (this.countItem('panda') >= 1 || this.countItem('lion') >= 1)) newStars = 4;
        else if (appeal >= 90 && this.countItem('penguin') >= 1) newStars = 3;
        else if (appeal >= 40) newStars = 2;

        if (newStars > this.parkStars) {
            this.parkStars = newStars;
            const reward = newStars * 300;
            this.funds += reward;
            this.audio.playRankUp();

            this.dom.modalTitle.textContent = `PARK RANK UP! ★${newStars}`;
            this.dom.modalDesc.textContent = `パーク評価が★${newStars}つ星に昇格！新しい動物や施設が解放されました！`;
            this.dom.modalRewardVal.textContent = `+ 🪙 ${reward}`;
            this.dom.rankModal.classList.remove('hidden');

            this.renderPalette();
            this.updateStatus();
        }
    }

    showFloatingText(x, y, text, color) {
        this.popups.push({
            x: x,
            y: y,
            text: text,
            color: color,
            alpha: 1.0,
            vy: -1.2
        });
    }

    // --- 来園者AI ---
    spawnVisitor() {
        // パーク魅力度に応じた上限人数
        const maxVisitors = Math.min(30, 6 + this.parkStars * 5);
        if (this.visitors.length >= maxVisitors) return;

        // 入口(0, 4)にスポーン
        const colors = ['#38bdf8', '#f43f5e', '#a855f7', '#fbbf24', '#34d399'];
        this.visitors.push({
            x: 0.5 * this.tileW,
            y: 4.5 * this.tileH,
            col: 0,
            row: 4,
            targetCol: 1,
            targetRow: 4,
            progress: 0,
            color: colors[Math.floor(Math.random() * colors.length)],
            speed: 0.02 + Math.random() * 0.015,
            state: 'walk', // walk, watch, rest, leave
            stateTimer: 0,
            happiness: 80 + Math.random() * 20,
            bubble: null,
            bubbleTimer: 0
        });

        this.totalVisitorsCount++;
    }

    updateVisitors() {
        // スポーン
        this.spawnTimer++;
        const spawnInterval = Math.max(80, 240 - this.parkStars * 35);
        if (this.spawnTimer >= spawnInterval) {
            this.spawnTimer = 0;
            this.spawnVisitor();
        }

        // 更新
        for (let i = this.visitors.length - 1; i >= 0; i--) {
            const v = this.visitors[i];

            // 吹き出し
            if (v.bubbleTimer > 0) {
                v.bubbleTimer--;
                if (v.bubbleTimer <= 0) v.bubble = null;
            }

            if (v.state === 'walk') {
                v.progress += v.speed;
                v.x = (v.col + (v.targetCol - v.col) * v.progress + 0.5) * this.tileW;
                v.y = (v.row + (v.targetRow - v.row) * v.progress + 0.5) * this.tileH;

                if (v.progress >= 1.0) {
                    v.col = v.targetCol;
                    v.row = v.targetRow;
                    v.progress = 0;

                    // 周囲に動物がいるかチェック
                    const adjacentAnimals = this.getAdjacentEnclosures(v.col, v.row);
                    if (adjacentAnimals.length > 0 && Math.random() < 0.6) {
                        const target = adjacentAnimals[Math.floor(Math.random() * adjacentAnimals.length)];
                        v.state = 'watch';
                        v.stateTimer = 60 + Math.floor(Math.random() * 60);
                        v.bubble = Math.random() < 0.5 ? '📸' : '❤️';
                        v.bubbleTimer = 50;

                        if (v.bubble === '📸') this.audio.playCamera();

                        // チップ獲得
                        const tip = target.item.tipRate * (target.fedTimer > 0 ? 2 : 1);
                        this.funds += tip;
                        this.audio.playCoin();
                        this.showFloatingText(v.x, v.y - 20, `+🪙${tip}`, '#f59e0b');

                        this.happiness = Math.min(100, this.happiness + 0.2);
                        continue;
                    }

                    // 次の歩道タイルを選択
                    const nextTiles = this.getAdjacentPaths(v.col, v.row);
                    if (nextTiles.length > 0) {
                        const next = nextTiles[Math.floor(Math.random() * nextTiles.length)];
                        v.targetCol = next.c;
                        v.targetRow = next.r;
                    } else {
                        // 行き止まりなら退園
                        v.state = 'leave';
                    }
                }
            } else if (v.state === 'watch') {
                v.stateTimer--;
                if (v.stateTimer <= 0) {
                    v.state = 'walk';
                    const nextTiles = this.getAdjacentPaths(v.col, v.row);
                    if (nextTiles.length > 0) {
                        const next = nextTiles[Math.floor(Math.random() * nextTiles.length)];
                        v.targetCol = next.c;
                        v.targetRow = next.r;
                    }
                }
            }
        }
    }

    getAdjacentPaths(col, row) {
        const dirs = [
            { c: col + 1, r: row },
            { c: col - 1, r: row },
            { c: col, r: row + 1 },
            { c: col, r: row - 1 }
        ];
        return dirs.filter(d =>
            d.c >= 0 && d.c < this.cols &&
            d.r >= 0 && d.r < this.rows &&
            this.grid[d.r][d.c].type === 'path'
        );
    }

    getAdjacentEnclosures(col, row) {
        const dirs = [
            { c: col + 1, r: row },
            { c: col - 1, r: row },
            { c: col, r: row + 1 },
            { c: col, r: row - 1 }
        ];
        return dirs
            .filter(d => d.c >= 0 && d.c < this.cols && d.r >= 0 && d.r < this.rows)
            .map(d => this.grid[d.r][d.c])
            .filter(tile => tile.item && tile.item.category === 'animals');
    }

    // --- メインループ ---
    gameLoop(timestamp) {
        const dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        this.updateTime(dt);
        this.updateVisitors();
        this.updatePopups();
        this.render();

        requestAnimationFrame((t) => this.gameLoop(t));
    }

    updateTime(dt) {
        this.timeTick += dt;
        if (this.timeTick >= 1.0) {
            this.timeTick = 0;
            // 毎秒の売上収入
            const inc = this.getIncomePerSec();
            if (inc > 0) {
                this.funds += inc;
            }

            // 動物の食事タイマー減少
            for (let r = 0; r < this.rows; r++) {
                for (let c = 0; c < this.cols; c++) {
                    const tile = this.grid[r][c];
                    if (tile.fedTimer > 0) tile.fedTimer--;
                }
            }

            // 時計
            this.minute += 10;
            if (this.minute >= 60) {
                this.minute = 0;
                this.hour++;
                if (this.hour >= 20) {
                    this.hour = 9;
                    this.day++;
                }
            }

            this.updateStatus();
            this.checkQuests();
        }
    }

    updatePopups() {
        for (let i = this.popups.length - 1; i >= 0; i--) {
            const p = this.popups[i];
            p.y += p.vy;
            p.alpha -= 0.02;
            if (p.alpha <= 0) {
                this.popups.splice(i, 1);
            }
        }
    }

    // --- 描画 ---
    render() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // 1. タイルマップ
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const x = c * this.tileW;
                const y = r * this.tileH;
                const tile = this.grid[r][c];

                // 芝生ベース
                ctx.fillStyle = (r + c) % 2 === 0 ? '#15803d' : '#16a34a';
                ctx.fillRect(x, y, this.tileW, this.tileH);

                if (tile.type === 'path') {
                    // 歩道
                    ctx.fillStyle = '#e2e8f0';
                    ctx.fillRect(x + 4, y + 4, this.tileW - 8, this.tileH - 8);
                    ctx.fillStyle = '#cbd5e1';
                    ctx.fillRect(x + 8, y + 8, this.tileW - 16, this.tileH - 16);
                } else if (tile.item) {
                    // 施設 / 動物エリア
                    this.renderBuilding(ctx, x, y, tile);
                }

                // 入口ゲート
                if (c === 0 && r === 4) {
                    ctx.fillStyle = '#f59e0b';
                    ctx.font = '24px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText('🚪', x + this.tileW / 2, y + this.tileH / 2 + 8);
                }
            }
        }

        // 2. 来園者
        this.visitors.forEach(v => {
            ctx.save();
            // 影
            ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
            ctx.beginPath();
            ctx.ellipse(v.x, v.y + 6, 6, 3, 0, 0, Math.PI * 2);
            ctx.fill();

            // 体
            ctx.fillStyle = v.color;
            ctx.beginPath();
            ctx.arc(v.x, v.y - 4, 7, 0, Math.PI * 2);
            ctx.fill();

            // 頭
            ctx.fillStyle = '#fcd34d';
            ctx.beginPath();
            ctx.arc(v.x, v.y - 12, 5, 0, Math.PI * 2);
            ctx.fill();

            // 吹き出し
            if (v.bubble) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(v.x + 10, v.y - 24, 9, 0, Math.PI * 2);
                ctx.fill();
                ctx.font = '12px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(v.bubble, v.x + 10, v.y - 20);
            }
            ctx.restore();
        });

        // 3. ポップアップテキスト
        this.popups.forEach(p => {
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.font = 'bold 14px "Space Mono", monospace';
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
            ctx.shadowBlur = 4;
            ctx.fillText(p.text, p.x, p.y);
            ctx.restore();
        });
    }

    renderBuilding(ctx, x, y, tile) {
        const item = tile.item;
        ctx.save();

        if (item.category === 'animals') {
            // 動物の柵
            ctx.fillStyle = '#854d0e';
            ctx.strokeRect(x + 2, y + 2, this.tileW - 4, this.tileH - 4);
            ctx.fillStyle = '#bbf7d0';
            ctx.fillRect(x + 4, y + 4, this.tileW - 8, this.tileH - 8);

            // アイコン
            ctx.font = '28px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(item.icon, x + this.tileW / 2, y + this.tileH / 2 + 10);

            // ご機嫌ハート
            if (tile.fedTimer > 0) {
                ctx.font = '12px sans-serif';
                ctx.fillText('❤️', x + this.tileW - 10, y + 14);
            }
        } else {
            // 施設・装飾
            ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
            ctx.fillRect(x + 4, y + 4, this.tileW - 8, this.tileH - 8);

            ctx.font = '28px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(item.icon, x + this.tileW / 2, y + this.tileH / 2 + 10);
        }

        ctx.restore();
    }
}

// 起動
window.addEventListener('DOMContentLoaded', () => {
    window.game = new MiniZoo();
});
