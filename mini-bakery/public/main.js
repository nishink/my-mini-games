/**
 * Mini Bakery - Master Baker
 * 060 in Mini Games Collection
 * 香ばしいパンを最高のタイミングで焼き上げ、来店客の注文に応えるベーカリー経営シミュレーション
 */

// --- 音響システム (Web Audio API) ---
class BakeryAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
        try {
            const saved = localStorage.getItem('mini-bakery-muted');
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

    playOvenStart() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(440, now + 0.08);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.11);
    }

    playOvenBell() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        // ベルの「チーン！」という澄んだ高音
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1760, now);
        osc.frequency.setValueAtTime(1760, now + 0.4);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.65);
    }

    playCashRegister() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [1046, 1318, 1567, 2093].forEach((f, i) => {
            const t = now + i * 0.04;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.15, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(t); osc.stop(t + 0.15);
        });
    }

    playBurnt() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.linearRampToValueAtTime(100, now + 0.2);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.25);
    }

    playServe() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [523, 659, 784].forEach((f, i) => {
            const t = now + i * 0.05;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.12, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(t); osc.stop(t + 0.16);
        });
    }

    playWin() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const notes = [523, 659, 784, 1046, 784, 1046, 1318];
        notes.forEach((f, i) => {
            const t = this.ctx.currentTime + i * 0.1;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.22, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(t); osc.stop(t + 0.4);
        });
    }
}

// --- パンレシピマスター ---
const RECIPES = {
    croissant: {
        id: 'croissant',
        name: 'クロワッサン',
        icon: '🥐',
        cost: 60,
        price: 240,
        bakeTime: 7.0, // 秒
        color: '#f59e0b',
        desc: '発酵バター香るサクサクの人気No.1看板商品。'
    },
    melon: {
        id: 'melon',
        name: 'メロンパン',
        icon: '🍈',
        cost: 70,
        price: 280,
        bakeTime: 8.5,
        color: '#84cc16',
        desc: '格子模様のサクサククッキー生地で包んだ定番。'
    },
    baguette: {
        id: 'baguette',
        name: '本格バゲット',
        icon: '🥖',
        cost: 90,
        price: 360,
        bakeTime: 10.0,
        color: '#d97706',
        desc: '小麦本来の香ばしさとパリッとした食感のフランスパン。'
    },
    toast: {
        id: 'toast',
        name: '角食トースト',
        icon: '🍞',
        cost: 100,
        price: 420,
        bakeTime: 12.0,
        color: '#fbbf24',
        desc: 'ふんわりもっちり。朝食を彩る最高級食パン。'
    },
    cinnamon: {
        id: 'cinnamon',
        name: 'シナモンロール',
        icon: '🍥',
        cost: 80,
        price: 320,
        bakeTime: 8.0,
        color: '#ea580c',
        desc: 'スパイシーなシナモンと甘いシュガーアイシング。'
    },
    curry: {
        id: 'curry',
        name: '揚げカレーパン',
        icon: '🍛',
        cost: 85,
        price: 340,
        bakeTime: 9.0,
        color: '#b45309',
        desc: 'スパイスの効いた自家製カレーを詰めた大人気総菜パン。'
    }
};

// --- お客さんタイプマスター ---
const CUSTOMER_TYPES = [
    { type: 'student', name: '学生さん', icon: '🎒', patienceMax: 32 },
    { type: 'office', name: '会社員', icon: '💼', patienceMax: 26 },
    { type: 'elder', name: 'おばあちゃん', icon: '👵', patienceMax: 38 },
    { type: 'gourmet', name: '美食家', icon: '🎩', patienceMax: 24 }
];

// --- メインゲームクラス ---
class MiniBakery {
    constructor() {
        this.audio = new BakeryAudio();
        this.canvas = document.getElementById('bakery-canvas');
        this.ctx = this.canvas.getContext('2d');

        // 経営ステータス
        this.funds = 3000;
        this.todaySales = 0;
        this.servedCount = 0;
        this.reputation = 4.8;
        this.hasWon = false;

        // 営業時間パラメータ
        this.hour = 8;
        this.minute = 0;
        this.timeTick = 0;

        // オーブン（初期2基、最大4基）
        this.maxOvens = 2;
        this.ovens = [
            { id: 0, status: 'empty', recipeId: null, progress: 0, bakeTime: 0 },
            { id: 1, status: 'empty', recipeId: null, progress: 0, bakeTime: 0 }
        ];

        // 陳列棚の在庫 { croissant: 2, melon: 0, ... }
        this.stock = {};
        Object.keys(RECIPES).forEach(id => this.stock[id] = 0);

        // 来店客リスト [{ id, customerType, items: [{ recipeId, count }], patience, maxPatience }, ...]
        this.customers = [];
        this.customerSpawnTimer = 3;
        this.nextCustomerId = 1;

        // アップグレード状態
        this.upgrades = {
            extraOven1: false,  // 3基目オーブン
            extraOven2: false,  // 4基目オーブン
            steamOven: false,   // 焼き時間25%短縮
            butter: false,      // 販売価格+20%
            cafe: false         // 客の忍耐度減少緩和
        };

        // アニメーション用ポップアップエフェクト
        this.popups = [];

        // DOM参照
        this.initDom();
        this.setupEventListeners();
        this.renderDoughPalette();
        this.renderOrders();
        this.renderUpgrades();
        this.updateStatus();

        // ループ開始
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    // --- DOM初期化 ---
    initDom() {
        this.dom = {
            funds: document.getElementById('funds-label'),
            sales: document.getElementById('sales-label'),
            time: document.getElementById('time-label'),
            reputation: document.getElementById('rep-label'),
            served: document.getElementById('served-label'),
            message: document.getElementById('message'),
            soundBtn: document.getElementById('sound-btn'),
            resetBtn: document.getElementById('reset-button'),
            doughPalette: document.getElementById('dough-palette'),
            ordersContainer: document.getElementById('orders-container'),
            upgradesGrid: document.getElementById('upgrades-grid'),
            winModal: document.getElementById('win-modal'),
            winContinueBtn: document.getElementById('win-continue-btn'),
            finalFunds: document.getElementById('final-funds'),
            finalServed: document.getElementById('final-served'),
            finalStars: document.getElementById('final-stars')
        };

        if (this.audio.muted) this.dom.soundBtn.textContent = '🔇';
    }

    setupEventListeners() {
        // サウンド
        this.dom.soundBtn.addEventListener('click', () => {
            this.audio.muted = !this.audio.muted;
            try { localStorage.setItem('mini-bakery-muted', JSON.stringify(this.audio.muted)); } catch (e) {}
            this.dom.soundBtn.textContent = this.audio.muted ? '🔇' : '🔊';
        });

        // リセット
        this.dom.resetBtn.addEventListener('click', () => {
            if (confirm('ベーカリーを初期状態（¥3,000）からやり直しますか？')) {
                this.funds = 3000;
                this.todaySales = 0;
                this.servedCount = 0;
                this.reputation = 4.8;
                this.hasWon = false;
                this.hour = 8;
                this.minute = 0;
                this.maxOvens = 2;
                this.ovens = [
                    { id: 0, status: 'empty', recipeId: null, progress: 0, bakeTime: 0 },
                    { id: 1, status: 'empty', recipeId: null, progress: 0, bakeTime: 0 }
                ];
                Object.keys(RECIPES).forEach(id => this.stock[id] = 0);
                this.customers = [];
                this.upgrades = { extraOven1: false, extraOven2: false, steamOven: false, butter: false, cafe: false };
                this.dom.message.textContent = 'お店をリセットしました。最高のパンでお客さんを笑顔にしましょう！';
                this.updateStatus();
                this.renderDoughPalette();
                this.renderOrders();
                this.renderUpgrades();
            }
        });

        // タブ切替
        document.querySelectorAll('.panel-tabs .tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.panel-tabs .tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const target = btn.dataset.tab;
                document.querySelectorAll('.control-panel .tab-content').forEach(c => c.classList.add('hidden'));
                const content = document.getElementById(`tab-${target}`);
                if (content) content.classList.remove('hidden');

                if (target === 'counter') this.renderOrders();
                if (target === 'kitchen') this.renderDoughPalette();
                if (target === 'upgrades') this.renderUpgrades();
            });
        });

        // キャンバスクリック（オーブンや陳列棚の操作）
        this.canvas.addEventListener('pointerdown', (e) => this.onCanvasClick(e));

        // 勝利モーダル
        this.dom.winContinueBtn.addEventListener('click', () => {
            this.dom.winModal.classList.add('hidden');
        });

        // キーボード（スペースキーで焼き上がりパン全回収）
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.collectAllReadyBreads();
            }
        });
    }

    // --- 製パン・オーブン投入 ---
    putDoughInOven(recipeId) {
        const recipe = RECIPES[recipeId];
        if (this.funds < recipe.cost) {
            this.dom.message.textContent = `⚠️ 材料費が不足しています！（必要: ¥${recipe.cost} / 所持: ¥${this.funds}）`;
            return;
        }

        // 空きオーブンを探す
        const emptyOven = this.ovens.find(o => o.status === 'empty');
        if (!emptyOven) {
            this.dom.message.textContent = `⚠️ すべてのオーブンが稼働中です！焼き上がりを取り出すかオーブンを増設してください。`;
            return;
        }

        this.funds -= recipe.cost;
        emptyOven.status = 'baking';
        emptyOven.recipeId = recipeId;
        emptyOven.progress = 0;

        // スチームオーブン導入時は焼き時間25%短縮
        const speedBonus = this.upgrades.steamOven ? 0.75 : 1.0;
        emptyOven.bakeTime = recipe.bakeTime * speedBonus;

        this.audio.playOvenStart();
        this.dom.message.textContent = `【${recipe.name}】の生地をオーブン#${emptyOven.id + 1}に投入！こんがり黄金色になるまで見守ろう。`;

        this.updateStatus();
    }

    // --- オーブンからの回収 ---
    collectFromOven(oven) {
        if (oven.status === 'empty') return;

        const recipe = RECIPES[oven.recipeId];

        if (oven.status === 'baking') {
            this.dom.message.textContent = `⚠️ まだ生焼けです！香ばしい焼き色がつくまで少し待ってください。`;
            return;
        }

        if (oven.status === 'ready') {
            // 黄金のこんがり焼き上がり！
            this.stock[oven.recipeId]++;
            this.audio.playOvenBell();
            this.addPopup(130 + (oven.id % 2) * 110, 150 + Math.floor(oven.id / 2) * 110, `+1 ${recipe.icon} 焼き上がり！`, '#10b981');
            this.dom.message.textContent = `焼き立て熱々の【${recipe.name}】を陳列棚へ並べました！`;

            oven.status = 'empty';
            oven.recipeId = null;
            oven.progress = 0;

            this.renderOrders();
            return;
        }

        if (oven.status === 'burnt') {
            // 焦げ付き廃棄
            this.audio.playBurnt();
            this.addPopup(130 + (oven.id % 2) * 110, 150 + Math.floor(oven.id / 2) * 110, `黒焦げ廃棄...`, '#ef4444');
            this.dom.message.textContent = `ああ！【${recipe.name}】が真っ黒に焦げてしまいました...廃棄処分します。`;

            oven.status = 'empty';
            oven.recipeId = null;
            oven.progress = 0;
            return;
        }
    }

    collectAllReadyBreads() {
        let collected = 0;
        this.ovens.forEach(o => {
            if (o.status === 'ready') {
                this.collectFromOven(o);
                collected++;
            }
        });
        if (collected === 0) {
            this.dom.message.textContent = `現在回収できる焼き上がりパンはありません。`;
        }
    }

    onCanvasClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        // オーブン位置判定
        // オーブン0: x: 70..170, y: 100..200
        // オーブン1: x: 185..285, y: 100..200
        // オーブン2: x: 70..170, y: 215..315
        // オーブン3: x: 185..285, y: 215..315
        this.ovens.forEach((oven, idx) => {
            const ox = 70 + (idx % 2) * 115;
            const oy = 100 + Math.floor(idx / 2) * 115;
            if (x >= ox && x <= ox + 100 && y >= oy && y <= oy + 100) {
                this.collectFromOven(oven);
            }
        });
    }

    // --- 来店客の注文提供 ---
    serveOrder(customerId) {
        const cIdx = this.customers.findIndex(c => c.id === customerId);
        if (cIdx === -1) return;

        const customer = this.customers[cIdx];

        // 在庫チェック
        for (let item of customer.items) {
            if ((this.stock[item.recipeId] || 0) < item.count) {
                this.dom.message.textContent = `⚠️ 【${RECIPES[item.recipeId].name}】の在庫が足りません！オーブンで焼きましょう。`;
                return;
            }
        }

        // 在庫消費 & 売上計算
        let subtotal = 0;
        customer.items.forEach(item => {
            this.stock[item.recipeId] -= item.count;
            const basePrice = RECIPES[item.recipeId].price;
            // 高級バター導入時は売上20%UP
            const price = this.upgrades.butter ? Math.round(basePrice * 1.2) : basePrice;
            subtotal += price * item.count;
        });

        // 迅速提供チップボーナス
        const patiencePct = customer.patience / customer.maxPatience;
        const tip = patiencePct > 0.6 ? Math.round(subtotal * 0.25) : 0;
        const total = subtotal + tip;

        this.funds += total;
        this.todaySales += total;
        this.servedCount++;
        this.reputation = Math.min(5.0, Number((this.reputation + 0.05).toFixed(2)));

        this.audio.playCashRegister();
        this.addPopup(650, 160 + cIdx * 70, `+¥${total.toLocaleString()} ${tip > 0 ? '(チップ込!)' : ''}`, '#fbbf24');
        this.dom.message.textContent = `【${customer.name}】にお買い上げいただきました！お代 ¥${total.toLocaleString()} を獲得。`;

        // お客さん退店
        this.customers.splice(cIdx, 1);

        this.updateStatus();
        this.renderOrders();
        this.checkWinCondition();
    }

    // --- 設備投資・アップグレード ---
    buyUpgrade(type) {
        if (type === 'extraOven1') {
            const cost = 8000;
            if (this.funds < cost) return;
            this.funds -= cost;
            this.maxOvens = 3;
            this.ovens.push({ id: 2, status: 'empty', recipeId: null, progress: 0, bakeTime: 0 });
            this.upgrades.extraOven1 = true;
            this.audio.playCashRegister();
            this.dom.message.textContent = `🎉 第3オーブンを増設しました！一度にたくさんのパンが焼けます。`;
        } else if (type === 'extraOven2') {
            const cost = 18000;
            if (this.funds < cost) return;
            this.funds -= cost;
            this.maxOvens = 4;
            this.ovens.push({ id: 3, status: 'empty', recipeId: null, progress: 0, bakeTime: 0 });
            this.upgrades.extraOven2 = true;
            this.audio.playCashRegister();
            this.dom.message.textContent = `🎉 第4オーブンを増設！大繁盛店に対応する万全の厨房体制です。`;
        } else if (type === 'steamOven') {
            const cost = 12000;
            if (this.funds < cost) return;
            this.funds -= cost;
            this.upgrades.steamOven = true;
            this.audio.playCashRegister();
            this.dom.message.textContent = `💨 スチーム急速ヒーターを導入！パンの焼き時間が25%短縮されます。`;
        } else if (type === 'butter') {
            const cost = 25000;
            if (this.funds < cost) return;
            this.funds -= cost;
            this.upgrades.butter = true;
            this.audio.playCashRegister();
            this.dom.message.textContent = `🧈 特選発酵バターを導入！パン全品の販売価格が20%アップしました！`;
        } else if (type === 'cafe') {
            const cost = 40000;
            if (this.funds < cost) return;
            this.funds -= cost;
            this.upgrades.cafe = true;
            this.audio.playCashRegister();
            this.dom.message.textContent = `☕ カフェイートインスペースを併設！お客さんがゆっくり待てるようになりました。`;
        }

        this.updateStatus();
        this.renderUpgrades();
        this.checkWinCondition();
    }

    // --- 勝利条件 ---
    checkWinCondition() {
        if (this.hasWon) return;
        if (this.todaySales >= 100000 || this.funds >= 100000) {
            this.hasWon = true;
            this.audio.playWin();
            this.dom.finalFunds.textContent = `¥${this.funds.toLocaleString()}`;
            this.dom.finalServed.textContent = `${this.servedCount} 人`;
            this.dom.finalStars.textContent = `★★★★★ (${this.reputation.toFixed(1)})`;
            this.dom.winModal.classList.remove('hidden');
        }
    }

    // --- シミュレーション更新 ---
    update(dt) {
        // 営業時間進行（1秒 = ゲーム内約3分）
        this.timeTick += dt;
        if (this.timeTick >= 1.0) {
            this.timeTick -= 1.0;
            this.minute += 3;
            if (this.minute >= 60) {
                this.minute = 0;
                this.hour++;
                if (this.hour >= 21) {
                    this.hour = 8; // 翌朝
                    this.todaySales = 0;
                    this.dom.message.textContent = `新しい1日が始まりました！本日も焼き立てのパンをお届けしましょう。`;
                }
            }
            this.updateTimeLabel();
        }

        // オーブン進行
        this.ovens.forEach(o => {
            if (o.status === 'baking' || o.status === 'ready') {
                o.progress += dt / o.bakeTime;
                if (o.progress >= 1.0 && o.status === 'baking') {
                    o.status = 'ready';
                    this.audio.playOvenBell();
                    this.dom.message.textContent = `🔔 チーン！オーブン#${o.id + 1}のパンが焼き上がりました！早く取り出そう。`;
                } else if (o.progress >= 1.65 && o.status === 'ready') {
                    o.status = 'burnt';
                    this.audio.playBurnt();
                    this.dom.message.textContent = `⚠️ オーブン#${o.id + 1}のパンが焦げてしまいました！`;
                }
            }
        });

        // 来店客生成
        this.customerSpawnTimer -= dt;
        if (this.customerSpawnTimer <= 0 && this.customers.length < 4) {
            this.spawnCustomer();
            this.customerSpawnTimer = 5 + Math.random() * 4;
        }

        // お客さんの忍耐度減少
        const patienceDecay = this.upgrades.cafe ? 0.7 : 1.0;
        for (let i = this.customers.length - 1; i >= 0; i--) {
            const c = this.customers[i];
            c.patience -= dt * patienceDecay;
            if (c.patience <= 0) {
                this.reputation = Math.max(1.0, Number((this.reputation - 0.2).toFixed(2)));
                this.addPopup(650, 160 + i * 70, `待ちきれず退店...`, '#ef4444');
                this.dom.message.textContent = `【${c.name}】が待ちきれずに帰ってしまいました...評判が下がりました。`;
                this.customers.splice(i, 1);
                this.renderOrders();
                this.updateStatus();
            }
        }

        // ポップアップエフェクト
        for (let i = this.popups.length - 1; i >= 0; i--) {
            const p = this.popups[i];
            p.y -= 18 * dt;
            p.alpha -= 0.6 * dt;
            if (p.alpha <= 0) this.popups.splice(i, 1);
        }
    }

    spawnCustomer() {
        const typeObj = CUSTOMER_TYPES[Math.floor(Math.random() * CUSTOMER_TYPES.length)];
        const keys = Object.keys(RECIPES);

        // 1〜2種類のパンを注文
        const itemCount = Math.random() < 0.6 ? 1 : 2;
        const items = [];
        const chosenKeys = [...keys].sort(() => Math.random() - 0.5).slice(0, itemCount);

        chosenKeys.forEach(k => {
            const qty = Math.random() < 0.7 ? 1 : 2;
            items.push({ recipeId: k, count: qty });
        });

        this.customers.push({
            id: this.nextCustomerId++,
            type: typeObj.type,
            name: typeObj.name,
            icon: typeObj.icon,
            items: items,
            patience: typeObj.patienceMax,
            maxPatience: typeObj.patienceMax
        });

        this.renderOrders();
    }

    addPopup(x, y, text, color) {
        this.popups.push({ x, y, text, color, alpha: 1.0 });
    }

    // --- UI同期 ---
    updateStatus() {
        this.dom.funds.textContent = `¥${this.funds.toLocaleString()}`;
        this.dom.sales.textContent = `¥${this.todaySales.toLocaleString()}`;
        this.dom.reputation.textContent = `⭐ ${this.reputation.toFixed(1)} (評判)`;
        this.dom.served.textContent = `${this.servedCount} 人`;
        this.updateTimeLabel();
    }

    updateTimeLabel() {
        const hh = String(this.hour).padStart(2, '0');
        const mm = String(this.minute).padStart(2, '0');
        const status = (this.hour >= 8 && this.hour < 20) ? '営業中' : '準備中';
        this.dom.time.textContent = `⏰ ${hh}:${mm} (${status})`;
    }

    // --- 生地パレット描画 ---
    renderDoughPalette() {
        this.dom.doughPalette.innerHTML = '';
        Object.values(RECIPES).forEach(r => {
            const card = document.createElement('div');
            card.className = 'dough-card';
            card.innerHTML = `
                <span class="dough-icon">${r.icon}</span>
                <div class="dough-info">
                    <span class="dough-name">${r.name}</span>
                    <span class="dough-cost">材料費: ¥${r.cost} (売値 ¥${this.upgrades.butter ? Math.round(r.price * 1.2) : r.price})</span>
                </div>
            `;
            card.addEventListener('click', () => {
                this.putDoughInOven(r.id);
            });
            this.dom.doughPalette.appendChild(card);
        });
    }

    // --- 注文一覧描画 ---
    renderOrders() {
        this.dom.ordersContainer.innerHTML = '';

        if (this.customers.length === 0) {
            this.dom.ordersContainer.innerHTML = `
                <div style="grid-column: 1/-1; padding: 32px; text-align: center; color: var(--muted); font-size: 0.84rem;">
                    現在並んでいるお客さんはいません。焼き立てパンをストックして次の来店に備えましょう！
                </div>
            `;
            return;
        }

        this.customers.forEach(c => {
            const card = document.createElement('div');
            card.className = 'order-card';

            const pct = Math.max(0, (c.patience / c.maxPatience) * 100);
            let canServeAll = true;

            const itemsHtml = c.items.map(item => {
                const recipe = RECIPES[item.recipeId];
                const held = this.stock[item.recipeId] || 0;
                const isReady = held >= item.count;
                if (!isReady) canServeAll = false;
                return `
                    <span class="order-item-chip ${isReady ? 'ready' : 'missing'}">
                        ${recipe.icon} ${recipe.name} x${item.count} (所持:${held})
                    </span>
                `;
            }).join('');

            card.innerHTML = `
                <div class="order-top">
                    <div class="customer-info">
                        <span>${c.icon}</span>
                        <span>${c.name}</span>
                    </div>
                    <span style="font-size:0.75rem; color:var(--muted);">${Math.ceil(c.patience)}秒</span>
                </div>
                <div class="order-patience-bar">
                    <div class="order-patience-fill" style="width: ${pct}%; background: ${pct < 30 ? 'var(--accent-red)' : (pct < 60 ? 'var(--accent-gold)' : 'var(--accent-green)')}"></div>
                </div>
                <div class="order-items-list">
                    ${itemsHtml}
                </div>
                <button class="serve-btn" data-customer="${c.id}" ${canServeAll ? '' : 'disabled'}>
                    ${canServeAll ? 'パンをお渡しする (SERVE)' : 'パンを焼き中...'}
                </button>
            `;

            card.querySelector('.serve-btn').addEventListener('click', () => {
                this.serveOrder(c.id);
            });

            this.dom.ordersContainer.appendChild(card);
        });
    }

    // --- 設備投資レンダリング ---
    renderUpgrades() {
        this.dom.upgradesGrid.innerHTML = '';

        const upgradesList = [
            {
                id: 'extraOven1',
                title: '🔥 第3オーブン増設',
                desc: '3つ目のオーブンを設置し、パンの同時焼き上げ能力を拡張します。',
                cost: 8000,
                unlocked: this.upgrades.extraOven1,
                visible: true
            },
            {
                id: 'extraOven2',
                title: '🔥 第4オーブン増設',
                desc: '4つ目のオーブンを設置し、超繁盛時のラッシュを完全に捌きます。',
                cost: 18000,
                unlocked: this.upgrades.extraOven2,
                visible: this.upgrades.extraOven1
            },
            {
                id: 'steamOven',
                title: '💨 スチーム急速ヒーター',
                desc: '蒸気と高火力で焼き時間を全品25%短縮し、回転率を大幅向上。',
                cost: 12000,
                unlocked: this.upgrades.steamOven,
                visible: true
            },
            {
                id: 'butter',
                title: '🧈 特選発酵バター導入',
                desc: '香り豊かな最高級バターを使い、パン全品の販売価格を20%アップ。',
                cost: 25000,
                unlocked: this.upgrades.butter,
                visible: true
            },
            {
                id: 'cafe',
                title: '☕ カフェ・イートイン併設',
                desc: '待合席を設けてお客さんの忍耐度減少を30%緩和し、退店を防ぎます。',
                cost: 40000,
                unlocked: this.upgrades.cafe,
                visible: true
            }
        ];

        upgradesList.forEach(u => {
            if (!u.visible) return;
            const card = document.createElement('div');
            card.className = 'upgrade-card';
            card.innerHTML = `
                <div>
                    <h4>${u.title}</h4>
                    <p>${u.desc}</p>
                </div>
                <button class="upgrade-btn" data-upgrade="${u.id}" ${u.unlocked || this.funds < u.cost ? 'disabled' : ''}>
                    ${u.unlocked ? '導入済み (ACTIVE)' : `購入 (¥${u.cost.toLocaleString()})`}
                </button>
            `;

            if (!u.unlocked) {
                card.querySelector('button').addEventListener('click', () => this.buyUpgrade(u.id));
            }

            this.dom.upgradesGrid.appendChild(card);
        });
    }

    // --- Canvas 描画 ---
    render() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // 1. 厨房・店舗背景（落ち着いたダークウッド調）
        ctx.beginPath();
        const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
        bgGrad.addColorStop(0, '#1c1917');
        bgGrad.addColorStop(0.7, '#292524');
        bgGrad.addColorStop(1, '#0c0a09');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // レンガ・タイルのライン
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1;
        for (let y = 0; y < 240; y += 30) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }

        // 厨房フロアとカウンターの境界線
        ctx.beginPath();
        ctx.fillStyle = '#44403c';
        ctx.fillRect(0, 240, w, 8);

        // 2. 左側：オーブンエリア (Oven Rack)
        this.renderOvens(ctx);

        // 3. 中央：焼き立てパンの陳列棚 (Bread Showcase)
        this.renderShowcase(ctx);

        // 4. 右側：注文カウンターとお客さん (Customer Queue)
        this.renderCounter(ctx);

        // 5. ポップアップテキスト
        this.popups.forEach(p => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.fillStyle = p.color;
            ctx.font = 'bold 14px "Space Mono", monospace';
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
            ctx.shadowBlur = 4;
            ctx.fillText(p.text, p.x, p.y);
            ctx.restore();
        });
    }

    renderOvens(ctx) {
        ctx.save();

        // エリア見出し
        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 12px "Space Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('【 BAKING OVENS 】', 70, 85);

        this.ovens.forEach((oven, idx) => {
            const ox = 70 + (idx % 2) * 115;
            const oy = 100 + Math.floor(idx / 2) * 115;
            const ow = 100;
            const oh = 100;

            // オーブン外枠（スチール＆真鍮）
            ctx.beginPath();
            ctx.fillStyle = '#1e293b';
            ctx.roundRect(ox, oy, ow, oh, 8);
            ctx.fill();
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 2;
            ctx.roundRect(ox, oy, ow, oh, 8);
            ctx.stroke();

            // オーブンガラス窓
            ctx.beginPath();
            const winGrad = ctx.createLinearGradient(ox + 12, oy + 12, ox + ow - 12, oy + oh - 25);
            if (oven.status === 'baking') {
                winGrad.addColorStop(0, '#f97316');
                winGrad.addColorStop(1, '#7c2d12');
            } else if (oven.status === 'ready') {
                winGrad.addColorStop(0, '#fbbf24');
                winGrad.addColorStop(1, '#ea580c');
            } else if (oven.status === 'burnt') {
                winGrad.addColorStop(0, '#1c1917');
                winGrad.addColorStop(1, '#000000');
            } else {
                winGrad.addColorStop(0, '#0f172a');
                winGrad.addColorStop(1, '#020617');
            }
            ctx.fillStyle = winGrad;
            ctx.roundRect(ox + 12, oy + 12, ow - 24, oh - 35, 4);
            ctx.fill();

            // パンのアイコンと状態
            if (oven.status !== 'empty') {
                const recipe = RECIPES[oven.recipeId];
                ctx.font = '24px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(oven.status === 'burnt' ? '💀' : recipe.icon, ox + ow / 2, oy + 38);

                // 湯気・煙エフェクト
                if (oven.status === 'ready') {
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
                    ctx.beginPath();
                    ctx.arc(ox + ow / 2 - 6, oy + 20 + Math.sin(performance.now() * 0.01) * 3, 3, 0, Math.PI * 2);
                    ctx.arc(ox + ow / 2 + 6, oy + 16 + Math.cos(performance.now() * 0.01) * 3, 4, 0, Math.PI * 2);
                    ctx.fill();
                } else if (oven.status === 'burnt') {
                    ctx.fillStyle = 'rgba(80, 80, 80, 0.6)';
                    ctx.beginPath();
                    ctx.arc(ox + ow / 2, oy + 16, 5, 0, Math.PI * 2);
                    ctx.fill();
                }

                // ゲージバー（下部）
                const barX = ox + 12;
                const barY = oy + oh - 16;
                const barW = ow - 24;
                const barH = 6;

                ctx.beginPath();
                ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
                ctx.roundRect(barX, barY, barW, barH, 2);
                ctx.fill();

                ctx.beginPath();
                if (oven.status === 'ready') {
                    ctx.fillStyle = '#fbbf24';
                    ctx.roundRect(barX, barY, barW, barH, 2);
                } else if (oven.status === 'burnt') {
                    ctx.fillStyle = '#ef4444';
                    ctx.roundRect(barX, barY, barW, barH, 2);
                } else {
                    ctx.fillStyle = '#38bdf8';
                    ctx.roundRect(barX, barY, barW * Math.min(1.0, oven.progress), barH, 2);
                }
                ctx.fill();

                // 状態テキスト
                ctx.font = 'bold 9px "Space Mono", monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                if (oven.status === 'ready') {
                    ctx.fillStyle = '#fef08a';
                    ctx.fillText('READY! 取出', ox + ow / 2, oy + oh - 26);
                } else if (oven.status === 'burnt') {
                    ctx.fillStyle = '#fca5a5';
                    ctx.fillText('BURNT 焦げ', ox + ow / 2, oy + oh - 26);
                } else {
                    ctx.fillStyle = '#bae6fd';
                    ctx.fillText(`${Math.round(oven.progress * 100)}% 焼き中`, ox + ow / 2, oy + oh - 26);
                }
            } else {
                ctx.fillStyle = '#64748b';
                ctx.font = 'bold 11px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(`空き #${oven.id + 1}`, ox + ow / 2, oy + 38);
                ctx.font = '9px sans-serif';
                ctx.fillText('生地投入待ち', ox + ow / 2, oy + 54);
            }
        });

        ctx.restore();
    }

    renderShowcase(ctx) {
        ctx.save();
        const sx = 320;
        const sy = 70;
        const sw = 250;
        const sh = 310;

        // 陳列棚タイトル
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 12px "Space Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('【 BREAD SHOWCASE 】', sx, sy + 15);

        // ショーケース外枠（木製ラック）
        ctx.beginPath();
        ctx.fillStyle = '#292524';
        ctx.roundRect(sx, sy + 25, sw, sh - 25, 8);
        ctx.fill();
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3;
        ctx.roundRect(sx, sy + 25, sw, sh - 25, 8);
        ctx.stroke();

        // 3段のウッドシェルフ
        const recipes = Object.values(RECIPES);
        recipes.forEach((r, idx) => {
            const row = Math.floor(idx / 2);
            const col = idx % 2;
            const rx = sx + 14 + col * 115;
            const ry = sy + 38 + row * 90;
            const count = this.stock[r.id] || 0;

            // バスケット台座
            ctx.beginPath();
            ctx.fillStyle = '#44403c';
            ctx.roundRect(rx, ry, 105, 78, 6);
            ctx.fill();
            ctx.strokeStyle = count > 0 ? '#d97706' : '#292524';
            ctx.lineWidth = 1.5;
            ctx.roundRect(rx, ry, 105, 78, 6);
            ctx.stroke();

            // アイコン
            ctx.font = '28px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(r.icon, rx + 30, ry + 36);

            // パン名 & 在庫数
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(r.name.slice(0, 5), rx + 52, ry + 26);

            ctx.font = 'bold 13px "Space Mono", monospace';
            ctx.fillStyle = count > 0 ? '#fbbf24' : '#64748b';
            ctx.fillText(`x ${count}`, rx + 54, ry + 46);

            // 価格
            const p = this.upgrades.butter ? Math.round(r.price * 1.2) : r.price;
            ctx.font = '9px "Space Mono", monospace';
            ctx.fillStyle = '#a8a29e';
            ctx.fillText(`¥${p}`, rx + 54, ry + 62);
        });

        ctx.restore();
    }

    renderCounter(ctx) {
        ctx.save();
        const cx = 600;
        const cy = 70;

        // 見出し
        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 12px "Space Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('【 CUSTOMER COUNTER 】', cx, cy + 15);

        // カウンター台
        ctx.beginPath();
        ctx.fillStyle = '#1c1917';
        ctx.roundRect(cx, cy + 25, 230, 310, 8);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.roundRect(cx, cy + 25, 230, 310, 8);
        ctx.stroke();

        // レジスター
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx + 15, cy + 40, 48, 32);
        ctx.strokeStyle = '#475569';
        ctx.strokeRect(cx + 15, cy + 40, 48, 32);
        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 9px "Space Mono", monospace';
        ctx.fillText('REG ￥', cx + 22, cy + 58);

        // お客さんの列
        if (this.customers.length === 0) {
            ctx.fillStyle = '#64748b';
            ctx.font = '11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('来店待ち...', cx + 115, cy + 160);
        } else {
            this.customers.forEach((c, idx) => {
                const py = cy + 90 + idx * 56;

                // お客さんアイコン
                ctx.font = '24px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(c.icon, cx + 32, py);

                // 注文フキダシ
                ctx.beginPath();
                ctx.fillStyle = '#334155';
                ctx.roundRect(cx + 56, py - 18, 160, 36, 6);
                ctx.fill();

                // 注文内容アイコン列
                let orderIcons = c.items.map(item => `${RECIPES[item.recipeId].icon}x${item.count}`).join(' ');
                ctx.fillStyle = '#f8fafc';
                ctx.font = 'bold 11px sans-serif';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillText(orderIcons, cx + 66, py);

                // 忍耐度ドット
                const pct = c.patience / c.maxPatience;
                ctx.fillStyle = pct < 0.3 ? '#ef4444' : (pct < 0.6 ? '#f59e0b' : '#10b981');
                ctx.beginPath();
                ctx.arc(cx + 204, py, 4, 0, Math.PI * 2);
                ctx.fill();
            });
        }

        ctx.restore();
    }

    // --- メインゲームループ ---
    gameLoop(timestamp) {
        const dt = Math.min(0.1, (timestamp - this.lastTime) / 1000);
        this.lastTime = timestamp;

        this.update(dt);
        this.render();

        requestAnimationFrame((t) => this.gameLoop(t));
    }
}

// 起動
window.addEventListener('DOMContentLoaded', () => {
    window.game = new MiniBakery();
});
