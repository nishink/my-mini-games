/**
 * Mini Market - Market Trader
 * 059 in Mini Games Collection
 * リアルタイム相場とニュースを読み、商品を売買して資産1000万円を目指すトレーディングシミュレーション
 */

// --- 音響システム (Web Audio API) ---
class MarketAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
        try {
            const saved = localStorage.getItem('mini-market-muted');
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

    playBuy() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1320, now + 0.05);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.13);
    }

    playSellProfit() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const freqs = [1046, 1318, 1567, 2093];
        freqs.forEach((f, i) => {
            const t = this.ctx.currentTime + i * 0.04;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.14, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(t); osc.stop(t + 0.15);
        });
    }

    playSellLoss() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.linearRampToValueAtTime(140, now + 0.15);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.18);
    }

    playNewsAlert() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [587, 880, 1174].forEach((f, i) => {
            const t = now + i * 0.06;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.1, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(t); osc.stop(t + 0.13);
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
            gain.gain.setValueAtTime(0.2, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(t); osc.stop(t + 0.35);
        });
    }
}

// --- 銘柄マスター定義 ---
const ASSETS = {
    grain: {
        id: 'grain',
        name: '小麦 (Grain)',
        icon: '🌾',
        basePrice: 2400,
        volatility: 0.012, // 変動幅（標準偏差）
        driftBias: 0.0,
        riskLabel: '低リスク / 食糧コモディティ',
        color: '#10b981'
    },
    oil: {
        id: 'oil',
        name: '原油 (Crude Oil)',
        icon: '🛢️',
        basePrice: 8500,
        volatility: 0.024,
        driftBias: 0.0,
        riskLabel: '中リスク / エネルギー指標',
        color: '#f59e0b'
    },
    gold: {
        id: 'gold',
        name: '金地金 (Gold)',
        icon: '🪙',
        basePrice: 14200,
        volatility: 0.016,
        driftBias: 0.0005, // ゆるやかなインフレ上昇傾向
        riskLabel: '中リスク / 有事の安全資産',
        color: '#fbbf24'
    },
    chip: {
        id: 'chip',
        name: '半導体 (Tech Chip)',
        icon: '💻',
        basePrice: 32000,
        volatility: 0.038,
        driftBias: 0.001,
        riskLabel: '高リスク / AI・成長ハイテク株',
        color: '#38bdf8'
    },
    crypto: {
        id: 'crypto',
        name: 'クリプト (MoonCoin)',
        icon: '💎',
        basePrice: 65000,
        volatility: 0.065, // 超激しい値動き
        driftBias: 0.0,
        riskLabel: '超高リスク / 乱高下暗号資産',
        color: '#a855f7'
    }
};

// --- ニュースデータベース ---
const NEWS_EVENTS = [
    // 小麦
    { asset: 'grain', text: '🌾 記録的熱波で北米の小麦が壊滅的凶作！供給不足の懸念', impact: 0.35, duration: 16 },
    { asset: 'grain', text: '🌾 最新バイオ農業技術で小麦が大豊作！市場供給過剰へ', impact: -0.25, duration: 14 },
    { asset: 'grain', text: '🌾 国際食糧サミットで穀物備蓄の緊急放出が決定', impact: -0.18, duration: 12 },

    // 原油
    { asset: 'oil', text: '🛢️ 産油国同盟が日量200万バレルの追加減産を発表！原油急騰', impact: 0.42, duration: 18 },
    { asset: 'oil', text: '🛢️ 新世代の高効率バッテリー実用化でガソリン需要減退', impact: -0.28, duration: 15 },
    { asset: 'oil', text: '🛢️ 中東要衝海峡でのタンカー航行障害が発生、供給網に緊張', impact: 0.30, duration: 15 },

    // 金
    { asset: 'gold', text: '🪙 世界的なインフレ懸念と通貨不安で「有事の金」に資金殺到！', impact: 0.28, duration: 16 },
    { asset: 'gold', text: '🪙 南米で超巨大金鉱脈が発見され、今後の供給急増見通し', impact: -0.22, duration: 14 },
    { asset: 'gold', text: '🪙 各国中央銀行が外貨準備としてゴールドの買い増しを継続', impact: 0.20, duration: 15 },

    // 半導体
    { asset: 'chip', text: '💻 新型AIモデルの超大規模需要で世界的な先端チップ争奪戦！', impact: 0.55, duration: 20 },
    { asset: 'chip', text: '💻 主要半導体ファウンドリで装置トラブル発生、出荷遅延へ', impact: 0.32, duration: 14 },
    { asset: 'chip', text: '💻 グローバルPC・スマートフォン出荷台数が前年割れで需要失速', impact: -0.32, duration: 16 },

    // クリプト
    { asset: 'crypto', text: '💎 大手ヘッジファンドが暗号資産への巨額ETF投資を認可！爆上げ開始', impact: 0.75, duration: 22 },
    { asset: 'crypto', text: '💎 大手暗号資産取引所が資金流出疑惑でサービス停止、市場パニック', impact: -0.55, duration: 20 },
    { asset: 'crypto', text: '💎 超大富豪がSNSでMoonCoinを推奨投稿し個人投資家が熱狂！', impact: 0.60, duration: 18 }
];

// --- メインゲームクラス ---
class MiniMarket {
    constructor() {
        this.audio = new MarketAudio();
        this.canvas = document.getElementById('market-canvas');
        this.ctx = this.canvas.getContext('2d');

        // 資金 & トレード成績
        this.initialCash = 100000;
        this.cash = this.initialCash;
        this.totalTradesCount = 0;
        this.realizedProfit = 0;
        this.hasWon = false;

        // 選択中銘柄
        this.selectedAsset = 'grain';
        this.orderQtyMode = 1; // 1, 5, 10, 'max'

        // 銘柄データ状態
        this.assetStates = {};
        this.initAssetStates();

        // ポートフォリオ保有状態 { grain: { qty: 0, totalCost: 0, avgCost: 0 }, ... }
        this.positions = {};
        Object.keys(ASSETS).forEach(id => {
            this.positions[id] = { qty: 0, totalCost: 0, avgCost: 0 };
        });

        // アップグレード状態
        this.upgrades = {
            scanner: false, // ニュース早期察知
            feeFree: false, // 手数料無料
            leverage: false // レバレッジ信用枠
        };

        // ニュースタイマー
        this.newsTimer = 8;
        this.activeEvent = null;
        this.eventRemaining = 0;

        // チャートアニメーション
        this.chartHistoryLength = 90; // 表示する過去ポイント数

        // DOM参照
        this.initDom();
        this.setupEventListeners();
        this.updateStatus();
        this.updateAssetTabs();
        this.renderOrderBox();
        this.renderPositions();
        this.renderUpgrades();

        // ティックタイマー（0.6秒ごとに相場更新）
        this.tickInterval = setInterval(() => this.tickMarket(), 600);

        // 描画ループ
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    // --- 銘柄の初期化 ---
    initAssetStates() {
        Object.keys(ASSETS).forEach(id => {
            const asset = ASSETS[id];
            const history = [];
            let p = asset.basePrice;
            // 過去90ポイントを生成
            for (let i = 0; i < 90; i++) {
                const change = (Math.random() - 0.49) * asset.volatility;
                p = Math.max(10, Math.round(p * (1 + change)));
                history.push(p);
            }
            this.assetStates[id] = {
                currentPrice: p,
                prevClose: history[history.length - 20] || p,
                history: history,
                momentum: 0 // ニュースによる追加ドリフト
            };
        });
    }

    // --- DOM要素 ---
    initDom() {
        this.dom = {
            totalAssets: document.getElementById('total-assets-label'),
            cash: document.getElementById('cash-label'),
            portfolio: document.getElementById('portfolio-label'),
            profit: document.getElementById('profit-label'),
            resetBtn: document.getElementById('reset-button'),
            soundBtn: document.getElementById('sound-btn'),
            newsText: document.getElementById('news-text'),
            chartIcon: document.getElementById('chart-icon'),
            chartName: document.getElementById('chart-name'),
            chartBadge: document.getElementById('chart-risk-badge'),
            chartPrice: document.getElementById('chart-price-display'),
            chartChange: document.getElementById('chart-change-display'),
            holdingQty: document.getElementById('order-holding-qty'),
            avgCost: document.getElementById('order-avg-cost'),
            unrealizedPnl: document.getElementById('order-unrealized-pnl'),
            buyBtn: document.getElementById('buy-btn'),
            sellBtn: document.getElementById('sell-btn'),
            buySub: document.getElementById('buy-total-cost'),
            sellSub: document.getElementById('sell-total-return'),
            positionTable: document.getElementById('position-table'),
            upgradesGrid: document.getElementById('upgrades-grid'),
            winModal: document.getElementById('win-modal'),
            winContinueBtn: document.getElementById('win-continue-btn'),
            finalAssets: document.getElementById('final-assets'),
            finalProfit: document.getElementById('final-net-profit'),
            finalTrades: document.getElementById('final-trades')
        };

        if (this.audio.muted) this.dom.soundBtn.textContent = '🔇';
    }

    setupEventListeners() {
        // サウンド
        this.dom.soundBtn.addEventListener('click', () => {
            this.audio.muted = !this.audio.muted;
            try { localStorage.setItem('mini-market-muted', JSON.stringify(this.audio.muted)); } catch (e) {}
            this.dom.soundBtn.textContent = this.audio.muted ? '🔇' : '🔊';
        });

        // リセット
        this.dom.resetBtn.addEventListener('click', () => {
            if (confirm('取引口座を初期資金（¥100,000）でリセットしますか？')) {
                this.cash = this.initialCash;
                this.totalTradesCount = 0;
                this.realizedProfit = 0;
                this.hasWon = false;
                Object.keys(ASSETS).forEach(id => {
                    this.positions[id] = { qty: 0, totalCost: 0, avgCost: 0 };
                });
                this.upgrades = { scanner: false, feeFree: false, leverage: false };
                this.initAssetStates();
                this.dom.newsText.textContent = '口座を初期化しました。新たな戦略で相場に挑みましょう！';
                this.updateStatus();
                this.updateAssetTabs();
                this.renderOrderBox();
                this.renderPositions();
                this.renderUpgrades();
            }
        });

        // 銘柄タブ切替
        document.querySelectorAll('.asset-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.asset-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.selectedAsset = tab.dataset.asset;
                this.audio.playBuy();
                this.updateChartHeader();
                this.renderOrderBox();
            });
        });

        // 数量プリセット切替
        document.querySelectorAll('.qty-preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.qty-preset-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const q = btn.dataset.qty;
                this.orderQtyMode = q === 'max' ? 'max' : parseInt(q, 10);
                this.renderOrderBox();
            });
        });

        // 買付ボタン
        this.dom.buyBtn.addEventListener('click', () => {
            this.executeBuy();
        });

        // 売却ボタン
        this.dom.sellBtn.addEventListener('click', () => {
            this.executeSell();
        });

        // タブ切替（ポートフォリオ / アップグレード）
        document.querySelectorAll('.portfolio-box .tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.portfolio-box .tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const target = btn.dataset.tab;
                document.querySelectorAll('.portfolio-box .tab-content').forEach(c => c.classList.add('hidden'));
                const content = document.getElementById(`tab-${target}`);
                if (content) content.classList.remove('hidden');

                if (target === 'upgrades') this.renderUpgrades();
                if (target === 'portfolio') this.renderPositions();
            });
        });

        // 勝利モーダル継続ボタン
        this.dom.winContinueBtn.addEventListener('click', () => {
            this.dom.winModal.classList.add('hidden');
        });

        // キーボード操作（Bで買付、Sで売却、1~5で銘柄切替）
        window.addEventListener('keydown', (e) => {
            if (e.key === 'b' || e.key === 'B') {
                this.executeBuy();
            } else if (e.key === 's' || e.key === 'S') {
                this.executeSell();
            } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
                const keys = Object.keys(ASSETS);
                const idx = parseInt(e.key, 10) - 1;
                if (keys[idx]) {
                    const btn = document.querySelector(`.asset-tab[data-asset="${keys[idx]}"]`);
                    if (btn) btn.click();
                }
            }
        });
    }

    // --- 相場進行ティック ---
    tickMarket() {
        // ニュースイベントの進行
        if (this.activeEvent) {
            this.eventRemaining--;
            if (this.eventRemaining <= 0) {
                this.assetStates[this.activeEvent.asset].momentum = 0;
                this.activeEvent = null;
            }
        } else {
            this.newsTimer--;
            if (this.newsTimer <= 0) {
                this.triggerRandomNews();
                this.newsTimer = 12 + Math.floor(Math.random() * 12);
            }
        }

        // 各銘柄の価格を更新
        Object.keys(ASSETS).forEach(id => {
            const asset = ASSETS[id];
            const state = this.assetStates[id];

            // ランダム変動 (正規乱数近似)
            const u1 = Math.random();
            const u2 = Math.random();
            const randNorm = Math.sqrt(-2.0 * Math.log(u1 || 0.001)) * Math.cos(2.0 * Math.PI * u2);

            // 平均回帰力（基準値から離れすぎると戻る圧力）
            const meanRevert = (asset.basePrice - state.currentPrice) / asset.basePrice * 0.005;

            // 変動率 = ドリフト + ボラティリティ*乱数 + ニュースモメンタム + 平均回帰
            const rate = asset.driftBias + (asset.volatility * randNorm) + state.momentum + meanRevert;
            let nextPrice = Math.round(state.currentPrice * (1 + rate));
            nextPrice = Math.max(10, nextPrice);

            state.currentPrice = nextPrice;
            state.history.push(nextPrice);
            if (state.history.length > this.chartHistoryLength) {
                state.history.shift();
            }
        });

        this.updateStatus();
        this.updateAssetTabs();
        this.updateChartHeader();
        this.renderOrderBox();
        this.renderPositions();
        this.checkWinCondition();
    }

    triggerRandomNews() {
        const ev = NEWS_EVENTS[Math.floor(Math.random() * NEWS_EVENTS.length)];
        this.activeEvent = ev;
        this.eventRemaining = ev.duration;

        // モメンタム付与（1ティックあたりの加速）
        this.assetStates[ev.asset].momentum = ev.impact / ev.duration;

        this.audio.playNewsAlert();
        this.dom.newsText.textContent = ev.text;
    }

    // --- 計算プロパティ ---
    getPortfolioValue() {
        return Object.keys(this.positions).reduce((sum, id) => {
            const pos = this.positions[id];
            const price = this.assetStates[id].currentPrice;
            return sum + (pos.qty * price);
        }, 0);
    }

    getTotalAssets() {
        return this.cash + this.getPortfolioValue();
    }

    getEffectiveCash() {
        // レバレッジ枠なら所持金の1.5倍まで買付可能
        return this.upgrades.leverage ? this.cash * 1.5 : this.cash;
    }

    getFeeRate() {
        return this.upgrades.feeFree ? 0.0 : 0.002; // 通常0.2%手数料
    }

    // --- 注文執行 ---
    getCalculatedQty(assetId, isBuy) {
        const price = this.assetStates[assetId].currentPrice;
        const pos = this.positions[assetId];

        if (isBuy) {
            const maxAffordable = Math.floor(this.getEffectiveCash() / (price * (1 + this.getFeeRate())));
            if (this.orderQtyMode === 'max') return maxAffordable;
            return Math.min(this.orderQtyMode, maxAffordable);
        } else {
            if (this.orderQtyMode === 'max') return pos.qty;
            return Math.min(this.orderQtyMode, pos.qty);
        }
    }

    executeBuy() {
        const id = this.selectedAsset;
        const price = this.assetStates[id].currentPrice;
        const qty = this.getCalculatedQty(id, true);

        if (qty <= 0) return;

        const subtotal = price * qty;
        const fee = Math.round(subtotal * this.getFeeRate());
        const totalCost = subtotal + fee;

        if (this.cash < totalCost && !this.upgrades.leverage) return;

        this.cash -= totalCost;
        const pos = this.positions[id];
        pos.totalCost += totalCost;
        pos.qty += qty;
        pos.avgCost = Math.round(pos.totalCost / pos.qty);

        this.totalTradesCount++;
        this.audio.playBuy();

        this.updateStatus();
        this.renderOrderBox();
        this.renderPositions();
        this.checkWinCondition();
    }

    executeSell() {
        const id = this.selectedAsset;
        const price = this.assetStates[id].currentPrice;
        const qty = this.getCalculatedQty(id, false);

        if (qty <= 0) return;

        const subtotal = price * qty;
        const fee = Math.round(subtotal * this.getFeeRate());
        const netReturn = subtotal - fee;

        const pos = this.positions[id];
        const costBasis = pos.avgCost * qty;
        const profit = netReturn - costBasis;

        this.cash += netReturn;
        pos.qty -= qty;
        pos.totalCost = Math.max(0, pos.totalCost - costBasis);
        if (pos.qty === 0) {
            pos.totalCost = 0;
            pos.avgCost = 0;
        }

        this.realizedProfit += profit;
        this.totalTradesCount++;

        if (profit >= 0) {
            this.audio.playSellProfit();
        } else {
            this.audio.playSellLoss();
        }

        this.updateStatus();
        this.renderOrderBox();
        this.renderPositions();
        this.checkWinCondition();
    }

    // --- アップグレード購入 ---
    buyUpgrade(type) {
        if (type === 'scanner') {
            const cost = 50000;
            if (this.cash < cost) return;
            this.cash -= cost;
            this.upgrades.scanner = true;
            this.audio.playBuy();
            this.dom.newsText.textContent = '📡 【高精度アンテナ開通】速報ニュースの先回りでより有利に取引できます！';
        } else if (type === 'feeFree') {
            const cost = 150000;
            if (this.cash < cost) return;
            this.cash -= cost;
            this.upgrades.feeFree = true;
            this.audio.playBuy();
            this.dom.newsText.textContent = '💳 【VIPライセンス取得】全取引の手数料が永年無料になりました！';
        } else if (type === 'leverage') {
            const cost = 300000;
            if (this.cash < cost) return;
            this.cash -= cost;
            this.upgrades.leverage = true;
            this.audio.playBuy();
            this.dom.newsText.textContent = '📈 【信用取引枠開設】所持金の1.5倍まで買付可能なレバレッジが解禁されました！';
        }

        this.updateStatus();
        this.renderUpgrades();
        this.renderOrderBox();
    }

    // --- 勝利条件 ---
    checkWinCondition() {
        if (this.hasWon) return;
        if (this.getTotalAssets() >= 10000000) {
            this.hasWon = true;
            this.audio.playWin();
            this.dom.finalAssets.textContent = `¥${this.getTotalAssets().toLocaleString()}`;
            const net = this.getTotalAssets() - this.initialCash;
            this.dom.finalProfit.textContent = `+¥${net.toLocaleString()}`;
            this.dom.finalTrades.textContent = `${this.totalTradesCount} 回`;
            this.dom.winModal.classList.remove('hidden');
        }
    }

    // --- UI同期 ---
    updateStatus() {
        const totalAssets = this.getTotalAssets();
        const portfolioVal = this.getPortfolioValue();
        const netProfit = totalAssets - this.initialCash;
        const profitRate = (netProfit / this.initialCash) * 100;

        this.dom.totalAssets.textContent = `¥${Math.round(totalAssets).toLocaleString()}`;
        this.dom.cash.textContent = `¥${Math.round(this.cash).toLocaleString()}`;
        this.dom.portfolio.textContent = `¥${Math.round(portfolioVal).toLocaleString()}`;

        const sign = netProfit >= 0 ? '+' : '';
        this.dom.profit.textContent = `${sign}¥${Math.round(netProfit).toLocaleString()} (${sign}${profitRate.toFixed(1)}%)`;
        this.dom.profit.style.color = netProfit >= 0 ? 'var(--accent-green)' : 'var(--accent-red)';
    }

    updateAssetTabs() {
        Object.keys(ASSETS).forEach(id => {
            const state = this.assetStates[id];
            const priceEl = document.getElementById(`tab-price-${id}`);
            const changeEl = document.getElementById(`tab-change-${id}`);
            if (!priceEl || !changeEl) return;

            priceEl.textContent = `¥${state.currentPrice.toLocaleString()}`;
            const changeRate = ((state.currentPrice - state.prevClose) / state.prevClose) * 100;
            const sign = changeRate >= 0 ? '+' : '';
            changeEl.textContent = `${sign}${changeRate.toFixed(1)}%`;
            changeEl.className = `a-change ${changeRate >= 0 ? 'up' : 'down'}`;
        });
    }

    updateChartHeader() {
        const asset = ASSETS[this.selectedAsset];
        const state = this.assetStates[this.selectedAsset];

        this.dom.chartIcon.textContent = asset.icon;
        this.dom.chartName.textContent = asset.name;
        this.dom.chartBadge.textContent = asset.riskLabel;
        this.dom.chartPrice.textContent = `¥${state.currentPrice.toLocaleString()}`;

        const changeRate = ((state.currentPrice - state.prevClose) / state.prevClose) * 100;
        const sign = changeRate >= 0 ? '+' : '';
        this.dom.chartChange.textContent = `${sign}${changeRate.toFixed(1)}%`;
        this.dom.chartChange.className = `chart-change ${changeRate >= 0 ? 'up' : 'down'}`;
        this.dom.chartChange.style.color = changeRate >= 0 ? 'var(--accent-green)' : 'var(--accent-red)';
        this.dom.chartChange.style.background = changeRate >= 0 ? 'var(--accent-green-dim)' : 'var(--accent-red-dim)';
    }

    renderOrderBox() {
        const id = this.selectedAsset;
        const pos = this.positions[id];
        const state = this.assetStates[id];
        const curPrice = state.currentPrice;

        this.dom.holdingQty.textContent = `${pos.qty.toLocaleString()} 口`;
        this.dom.avgCost.textContent = pos.qty > 0 ? `¥${pos.avgCost.toLocaleString()}` : '¥0';

        if (pos.qty > 0) {
            const pnl = (curPrice - pos.avgCost) * pos.qty;
            const pnlRate = ((curPrice / pos.avgCost) - 1) * 100;
            const sign = pnl >= 0 ? '+' : '';
            this.dom.unrealizedPnl.textContent = `${sign}¥${Math.round(pnl).toLocaleString()} (${sign}${pnlRate.toFixed(1)}%)`;
            this.dom.unrealizedPnl.style.color = pnl >= 0 ? 'var(--accent-green)' : 'var(--accent-red)';
        } else {
            this.dom.unrealizedPnl.textContent = '±¥0 (0.0%)';
            this.dom.unrealizedPnl.style.color = 'var(--muted)';
        }

        const buyQty = this.getCalculatedQty(id, true);
        const sellQty = this.getCalculatedQty(id, false);

        const buyCost = buyQty * curPrice;
        const sellVal = sellQty * curPrice;

        this.dom.buySub.textContent = buyQty > 0 ? `概算: ¥${Math.round(buyCost).toLocaleString()} (${buyQty}口)` : '資金不足';
        this.dom.sellSub.textContent = sellQty > 0 ? `概算: ¥${Math.round(sellVal).toLocaleString()} (${sellQty}口)` : '保有なし';

        this.dom.buyBtn.disabled = buyQty <= 0;
        this.dom.sellBtn.disabled = sellQty <= 0;
    }

    renderPositions() {
        this.dom.positionTable.innerHTML = '';
        const holdingKeys = Object.keys(this.positions).filter(id => this.positions[id].qty > 0);

        if (holdingKeys.length === 0) {
            this.dom.positionTable.innerHTML = `
                <div style="padding: 24px; text-align: center; color: var(--muted); font-size: 0.82rem;">
                    現在保有しているポジションはありません。市場で買い注文を出しましょう。
                </div>
            `;
            return;
        }

        holdingKeys.forEach(id => {
            const asset = ASSETS[id];
            const pos = this.positions[id];
            const price = this.assetStates[id].currentPrice;
            const curVal = pos.qty * price;
            const pnl = (price - pos.avgCost) * pos.qty;
            const pnlRate = ((price / pos.avgCost) - 1) * 100;
            const sign = pnl >= 0 ? '+' : '';

            const row = document.createElement('div');
            row.className = 'pos-row';
            row.innerHTML = `
                <div class="pos-asset">
                    <span>${asset.icon}</span>
                    <span>${asset.name.split(' ')[0]}</span>
                </div>
                <div class="pos-num">${pos.qty}口 (¥${pos.avgCost.toLocaleString()})</div>
                <div class="pos-num">¥${Math.round(curVal).toLocaleString()}</div>
                <div class="pos-pnl ${pnl >= 0 ? 'profit' : 'loss'}">${sign}¥${Math.round(pnl).toLocaleString()} (${sign}${pnlRate.toFixed(1)}%)</div>
                <button class="quick-close-btn" data-asset="${id}">全売却</button>
            `;

            row.querySelector('.quick-close-btn').addEventListener('click', () => {
                this.selectedAsset = id;
                this.orderQtyMode = 'max';
                this.executeSell();
            });

            this.dom.positionTable.appendChild(row);
        });
    }

    renderUpgrades() {
        this.dom.upgradesGrid.innerHTML = '';

        const upgradeList = [
            {
                id: 'scanner',
                title: '📡 ニュース先行アンテナ',
                desc: '相場を急変させるニュースを他社よりいち早く検知し、有利にトレード。',
                cost: 50000,
                unlocked: this.upgrades.scanner
            },
            {
                id: 'feeFree',
                title: '💳 VIP手数料ゼロ・ライセンス',
                desc: '取引のたびにかかる売買手数料（0.2%）が完全無料になります。',
                cost: 150000,
                unlocked: this.upgrades.feeFree
            },
            {
                id: 'leverage',
                title: '📈 信用取引レバレッジ口座',
                desc: '所持金の1.5倍まで買付可能な証拠金枠が解禁され、利益速度が急加速。',
                cost: 300000,
                unlocked: this.upgrades.leverage
            }
        ];

        upgradeList.forEach(u => {
            const card = document.createElement('div');
            card.className = 'upgrade-card';
            card.innerHTML = `
                <div>
                    <h4>${u.title}</h4>
                    <p>${u.desc}</p>
                </div>
                <button class="upgrade-btn" data-upgrade="${u.id}" ${u.unlocked || this.cash < u.cost ? 'disabled' : ''}>
                    ${u.unlocked ? '導入済み (ACTIVE)' : `購入 (¥${u.cost.toLocaleString()})`}
                </button>
            `;

            if (!u.unlocked) {
                card.querySelector('button').addEventListener('click', () => this.buyUpgrade(u.id));
            }

            this.dom.upgradesGrid.appendChild(card);
        });
    }

    // --- Canvas チャート描画 ---
    renderChart() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const state = this.assetStates[this.selectedAsset];
        const history = state.history;

        ctx.clearRect(0, 0, w, h);

        // 背景
        ctx.beginPath();
        ctx.fillStyle = '#0a0f1d';
        ctx.fillRect(0, 0, w, h);

        if (history.length < 2) return;

        // チャート余白
        const padLeft = 20;
        const padRight = 75; // 価格ラベル用
        const padTop = 25;
        const padBottom = 25;
        const chartW = w - padLeft - padRight;
        const chartH = h - padTop - padBottom;

        // 最高値と最安値
        let minP = Math.min(...history);
        let maxP = Math.max(...history);
        if (minP === maxP) {
            minP *= 0.95;
            maxP *= 1.05;
        } else {
            const diff = maxP - minP;
            minP -= diff * 0.08;
            maxP += diff * 0.08;
        }

        const getY = (val) => padTop + chartH - ((val - minP) / (maxP - minP)) * chartH;
        const getX = (idx) => padLeft + (idx / (history.length - 1)) * chartW;

        // 水平グリッド線 & 価格ラベル (4本)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = 1;
        ctx.font = '10px "Space Mono", monospace';
        ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';

        for (let i = 0; i <= 4; i++) {
            const priceLevel = minP + (maxP - minP) * (i / 4);
            const gy = getY(priceLevel);
            ctx.beginPath();
            ctx.moveTo(padLeft, gy);
            ctx.lineTo(w - padRight, gy);
            ctx.stroke();

            ctx.fillText(`¥${Math.round(priceLevel).toLocaleString()}`, w - padRight + 8, gy);
        }

        // 垂直グリッド線 (5本)
        for (let i = 0; i <= 5; i++) {
            const gx = padLeft + (chartW / 5) * i;
            ctx.beginPath();
            ctx.moveTo(gx, padTop);
            ctx.lineTo(gx, h - padBottom);
            ctx.stroke();
        }

        // 20期間移動平均線 (SMA20)
        if (history.length >= 20) {
            ctx.beginPath();
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 4]);
            let first = true;
            for (let i = 19; i < history.length; i++) {
                let sum = 0;
                for (let k = 0; k < 20; k++) sum += history[i - k];
                const sma = sum / 20;
                const sx = getX(i);
                const sy = getY(sma);
                if (first) { ctx.moveTo(sx, sy); first = false; }
                else ctx.lineTo(sx, sy);
            }
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // メイン価格折れ線グラフ
        const isUp = history[history.length - 1] >= history[0];
        const lineColor = isUp ? '#10b981' : '#ef4444';
        const fillGrad = ctx.createLinearGradient(0, padTop, 0, h - padBottom);
        if (isUp) {
            fillGrad.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
            fillGrad.addColorStop(1, 'rgba(16, 185, 129, 0.0)');
        } else {
            fillGrad.addColorStop(0, 'rgba(239, 68, 68, 0.28)');
            fillGrad.addColorStop(1, 'rgba(239, 68, 68, 0.0)');
        }

        // エリア塗りつぶし
        ctx.beginPath();
        ctx.moveTo(getX(0), getY(history[0]));
        for (let i = 1; i < history.length; i++) {
            ctx.lineTo(getX(i), getY(history[i]));
        }
        ctx.lineTo(getX(history.length - 1), h - padBottom);
        ctx.lineTo(getX(0), h - padBottom);
        ctx.closePath();
        ctx.fillStyle = fillGrad;
        ctx.fill();

        // メインライン
        ctx.beginPath();
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2.5;
        ctx.moveTo(getX(0), getY(history[0]));
        for (let i = 1; i < history.length; i++) {
            ctx.lineTo(getX(i), getY(history[i]));
        }
        ctx.stroke();

        // 現在値の水平点線 & 点滅ドット
        const curX = getX(history.length - 1);
        const curY = getY(state.currentPrice);

        ctx.beginPath();
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.moveTo(padLeft, curY);
        ctx.lineTo(w - padRight, curY);
        ctx.stroke();
        ctx.setLineDash([]);

        // 現在値タグ（右端バッジ）
        ctx.beginPath();
        ctx.fillStyle = lineColor;
        ctx.roundRect(w - padRight + 4, curY - 10, padRight - 8, 20, 3);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`¥${state.currentPrice.toLocaleString()}`, w - padRight / 2, curY);

        // 現在値の光るドット
        ctx.beginPath();
        ctx.fillStyle = lineColor;
        ctx.arc(curX, curY, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.arc(curX, curY, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    // --- メインループ ---
    gameLoop(timestamp) {
        this.renderChart();
        requestAnimationFrame((t) => this.gameLoop(t));
    }
}

// 起動
window.addEventListener('DOMContentLoaded', () => {
    window.game = new MiniMarket();
});
