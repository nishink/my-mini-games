/**
 * Mini Ship - Age of Trade
 * 058 in Mini Games Collection
 * 貿易船を指揮し、世界の港を渡り歩いて特産品を売買する海洋交易シミュレーション
 */

// --- 音響システム (Web Audio API) ---
class ShipAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
        try {
            const saved = localStorage.getItem('mini-ship-muted');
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

    playCoin() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const freqs = [1046, 1318, 1567];
        freqs.forEach((f, i) => {
            const t = now + i * 0.04;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.12, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.13);
        });
    }

    playShipHorn() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.7);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.85);
    }

    playDock() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const freqs = [523, 659, 784];
        freqs.forEach((f, i) => {
            const t = now + i * 0.08;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.15, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.28);
        });
    }

    playCannon() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.35);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.42);
    }

    playUpgrade() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const notes = [440, 554, 659, 880];
        notes.forEach((f, i) => {
            const t = this.ctx.currentTime + i * 0.08;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.16, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.25);
        });
    }

    playWin() {
        if (this.muted) return;
        this.init(); if (!this.ctx) return;
        const notes = [523, 659, 784, 1046, 784, 1046];
        notes.forEach((f, i) => {
            const t = this.ctx.currentTime + i * 0.12;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.2, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.4);
        });
    }
}

// --- 商品データマスター ---
const ITEMS = {
    grain:    { id: 'grain',    name: '穀物',     icon: '🌾', basePrice: 20,  desc: '人々の主食。どんな港でも確実に売れる基本貨物。' },
    wine:     { id: 'wine',     name: '名産ワイン', icon: '🍷', basePrice: 45,  desc: '芳醇な熟成酒。遠方の鉱山や極寒地で大人気。' },
    fruit:    { id: 'fruit',    name: '熱帯果実',  icon: '🍍', basePrice: 30,  desc: '瑞々しい南国の味。北海フロストでは貴重な贅沢品。' },
    iron:     { id: 'iron',     name: '鉄鉱石',   icon: '⛏️', basePrice: 65,  desc: '武具や造船の材料。スパイス島で需要が高い。' },
    spice:    { id: 'spice',    name: '高級香辛料', icon: '🌶️', basePrice: 140, desc: '黄金と同等の価値を持つ胡椒とシナモン。王都で高値取引。' },
    sulfur:   { id: 'sulfur',   name: '火山硫黄',  icon: '🌋', basePrice: 85,  desc: '火薬の原料。東方オリエントで歓迎される。' },
    goldOre:  { id: 'goldOre',  name: '金鉱石',   icon: '🪙', basePrice: 260, desc: 'まばゆい貴金属。本国ポルトの王室が喜んで買い取る。' },
    fur:      { id: 'fur',      name: '高級毛皮',  icon: '🦊', basePrice: 170, desc: '極北の防寒具。オリエントの貴族層に爆売れ。' },
    whaleOil: { id: 'whaleOil', name: '精製鯨油',  icon: '🪔', basePrice: 110, desc: '灯火用の貴重な油。夜間照明に欠かせない。' },
    silk:     { id: 'silk',     name: '極上絹織物', icon: '👘', basePrice: 220, desc: '東方の至宝。王都ポルトで莫大な利益を生む。' },
    pottery:  { id: 'pottery',  name: '白磁陶器',  icon: '🏺', basePrice: 150, desc: '繊細な美術工芸品。フロストやスパイス島で羨望の的。' },
    tea:      { id: 'tea',      name: '銘茶葉',   icon: '🍵', basePrice: 95,  desc: '心安らぐ香り。鉱山労働者や船乗りが渇望する。' },
};

// --- 港町データ ---
const PORTS = [
    {
        id: 0,
        name: '王都ポルト',
        enName: 'Port Royale',
        icon: '👑',
        x: 170, y: 150,
        desc: '王国の首都にして最大貿易港。穀物とワインが豊富で、香辛料・金・絹を熱望している。',
        specialties: ['grain', 'wine'],          // 特産（安く買える: base * 0.7）
        highDemands: ['spice', 'goldOre', 'silk'], // 高需要（高く売れる: base * 1.55）
        color: '#38bdf8'
    },
    {
        id: 1,
        name: 'スパイス島',
        enName: 'Isla Especias',
        icon: '🌶️',
        x: 390, y: 370,
        desc: '芳醇なスパイスが香る南洋の楽園。香辛料と果実が安価。鉄鉱石や陶磁器を求めている。',
        specialties: ['spice', 'fruit'],
        highDemands: ['iron', 'pottery', 'wine'],
        color: '#fbbf24'
    },
    {
        id: 2,
        name: '鉱山港カルデラ',
        enName: 'Caldera Port',
        icon: '⛏️',
        x: 690, y: 330,
        desc: '黒煙上げる活火山の鉱山島。金鉱石と硫黄の産地。食糧の穀物や酒を求めている。',
        specialties: ['goldOre', 'sulfur'],
        highDemands: ['grain', 'wine', 'tea'],
        color: '#f97316'
    },
    {
        id: 3,
        name: 'シルク港オリエント',
        enName: 'Orient Bay',
        icon: '🏮',
        x: 710, y: 130,
        desc: '東方の雅な都。絹織物・陶磁器・銘茶の宝庫。北方の毛皮や硫黄を高値で買い付ける。',
        specialties: ['silk', 'pottery', 'tea'],
        highDemands: ['fur', 'sulfur', 'wine'],
        color: '#ec4899'
    },
    {
        id: 4,
        name: '氷雪港フロスト',
        enName: 'Frosthaven',
        icon: '❄️',
        x: 430, y: 80,
        desc: '流氷漂う北の果ての拠点。毛皮と鯨油が手に入る。暖まるスパイスや果実を熱望。',
        specialties: ['fur', 'whaleOil'],
        highDemands: ['spice', 'fruit', 'pottery'],
        color: '#a78bfa'
    }
];

// --- 船種カタログ ---
const SHIPS = [
    {
        id: 'sloop',
        name: 'スループ号',
        rank: '小型軽快船',
        cargo: 20,
        speed: 1.0,
        durability: 100,
        cannons: 0,
        price: 0,
        desc: '小回りの利く初期船。近海での手堅い取引に向く。'
    },
    {
        id: 'caravel',
        name: 'キャラベル号',
        rank: '快速探検船',
        cargo: 50,
        speed: 1.35,
        durability: 220,
        cannons: 2,
        price: 2500,
        desc: '三角帆を備え逆風に強い。本格的な外洋貿易の相棒。'
    },
    {
        id: 'galleon',
        name: 'ガレオン号',
        rank: '大型武装商船',
        cargo: 120,
        speed: 1.6,
        durability: 450,
        cannons: 6,
        price: 11000,
        desc: '巨大な船倉と強固な砲門。海賊を恐れず大量輸送が可能。'
    },
    {
        id: 'indiaman',
        name: '東インド貿易船',
        rank: '超大型覇王船',
        cargo: 300,
        speed: 1.9,
        durability: 900,
        cannons: 12,
        price: 38000,
        desc: '七つの海を制覇する巨大商船。一度の航海で莫大な富を生み出す。'
    }
];

// --- メインゲームクラス ---
class MiniShip {
    constructor() {
        this.audio = new ShipAudio();
        this.canvas = document.getElementById('ship-canvas');
        this.ctx = this.canvas.getContext('2d');

        // プレイヤー資産 & 状態
        this.gold = 500;
        this.totalTradeVolume = 0;
        this.currentShipIdx = 0;
        this.shipCustomCargo = 0; // 追加アップグレード分
        this.shipCustomSpeed = 0;
        this.shipCannons = 0;

        // 船体位置・航海パラメータ
        this.shipX = PORTS[0].x;
        this.shipY = PORTS[0].y;
        this.shipAngle = 0;
        this.targetPort = null;
        this.currentPort = PORTS[0]; // 寄港中
        this.isSailing = false;

        // 貨物インベントリ { grain: 5, wine: 2, ... }
        this.cargo = {};

        // 時間と環境
        this.year = 1500;
        this.month = 4;
        this.day = 1;
        this.windAngle = Math.PI * 0.25; // 南東の風
        this.windSpeed = 4; // knots
        this.windTimer = 0;

        // 相場変動倍率 { portId: { itemId: multiplier } }
        this.marketFluctuations = {};
        this.initMarkets();

        // 航海日誌
        this.logs = [];

        // 勝利フラグ
        this.hasWon = false;

        // DOM参照
        this.initDom();
        this.setupEventListeners();
        this.updateStatus();
        this.renderMarket();
        this.renderShipyard();
        this.renderIntel();

        this.addLog(`⚓ 王都ポルトより貿易会社を設立。初期資金 500G で出帆！`, 'event');

        // ループ開始
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    // --- 相場初期化 ---
    initMarkets() {
        PORTS.forEach(port => {
            this.marketFluctuations[port.id] = {};
            Object.keys(ITEMS).forEach(itemId => {
                // 基本のランダム揺らぎ (0.90 〜 1.10)
                this.marketFluctuations[port.id][itemId] = 0.95 + Math.random() * 0.1;
            });
        });
    }

    // --- DOM初期化 ---
    initDom() {
        this.dom = {
            gold: document.getElementById('gold-label'),
            cargo: document.getElementById('cargo-label'),
            port: document.getElementById('port-label'),
            date: document.getElementById('date-label'),
            wind: document.getElementById('wind-label'),
            message: document.getElementById('message'),
            soundBtn: document.getElementById('sound-btn'),
            resetBtn: document.getElementById('reset-button'),
            sellAllBtn: document.getElementById('sell-all-btn'),
            marketGrid: document.getElementById('market-items-grid'),
            marketTitle: document.getElementById('current-market-title'),
            marketDesc: document.getElementById('market-desc'),
            upgradesList: document.getElementById('ship-upgrades-list'),
            shipBadge: document.getElementById('ship-rank-badge'),
            shipName: document.getElementById('ship-name-label'),
            specCargo: document.getElementById('spec-cargo'),
            specSpeed: document.getElementById('spec-speed'),
            specDurability: document.getElementById('spec-durability'),
            specCannon: document.getElementById('spec-cannon'),
            portPriceTable: document.getElementById('port-price-table'),
            tradeLogBox: document.getElementById('trade-log-box'),
            winModal: document.getElementById('win-modal'),
            winContinueBtn: document.getElementById('win-continue-btn'),
            finalGold: document.getElementById('final-gold'),
            finalDays: document.getElementById('final-days'),
            finalVolume: document.getElementById('final-volume')
        };

        if (this.audio.muted) {
            this.dom.soundBtn.textContent = '🔇';
        }
    }

    setupEventListeners() {
        // サウンド切替
        this.dom.soundBtn.addEventListener('click', () => {
            this.audio.muted = !this.audio.muted;
            try { localStorage.setItem('mini-ship-muted', JSON.stringify(this.audio.muted)); } catch (e) {}
            this.dom.soundBtn.textContent = this.audio.muted ? '🔇' : '🔊';
        });

        // リセット
        this.dom.resetBtn.addEventListener('click', () => {
            if (confirm('船長、貿易事業を初期状態（500G）からやり直しますか？')) {
                this.gold = 500;
                this.totalTradeVolume = 0;
                this.currentShipIdx = 0;
                this.shipCustomCargo = 0;
                this.shipCustomSpeed = 0;
                this.shipCannons = 0;
                this.cargo = {};
                this.year = 1500;
                this.month = 4;
                this.day = 1;
                this.hasWon = false;
                this.currentPort = PORTS[0];
                this.shipX = PORTS[0].x;
                this.shipY = PORTS[0].y;
                this.targetPort = null;
                this.isSailing = false;
                this.initMarkets();
                this.logs = [];
                this.addLog(`⚓ 事業をリセットしました。王都ポルトより再出発！`, 'event');
                this.updateStatus();
                this.renderMarket();
                this.renderShipyard();
                this.renderIntel();
            }
        });

        // 全売却ボタン
        this.dom.sellAllBtn.addEventListener('click', () => {
            this.sellAllCargo();
        });

        // タブ切替
        document.querySelectorAll('.panel-tabs .tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.panel-tabs .tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const target = btn.dataset.tab;
                document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
                const content = document.getElementById(`tab-${target}`);
                if (content) content.classList.remove('hidden');

                if (target === 'intel') this.renderIntel();
                if (target === 'shipyard') this.renderShipyard();
            });
        });

        // 港町ショートカットボタン
        document.querySelectorAll('.port-shortcuts .ps-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const portId = parseInt(btn.dataset.port, 10);
                this.setDestination(PORTS[portId]);
            });
        });

        // キャンバスクリック（港をクリックして航行）
        this.canvas.addEventListener('pointerdown', (e) => this.onCanvasClick(e));

        // 勝利モーダル
        this.dom.winContinueBtn.addEventListener('click', () => {
            this.dom.winModal.classList.add('hidden');
        });

        // キーボード操作（1~5で港選択、スペースで全売却）
        window.addEventListener('keydown', (e) => {
            if (['1', '2', '3', '4', '5'].includes(e.key)) {
                const idx = parseInt(e.key, 10) - 1;
                if (PORTS[idx]) this.setDestination(PORTS[idx]);
            } else if (e.key === 'r' || e.key === 'R') {
                if (this.currentPort) this.sellAllCargo();
            }
        });
    }

    // --- 目的地設定・出帆 ---
    setDestination(port) {
        if (this.currentPort && this.currentPort.id === port.id) {
            this.dom.message.textContent = `すでに【${port.name}】に寄港中です。市場で商品を取引しましょう。`;
            return;
        }

        this.targetPort = port;
        this.isSailing = true;
        this.currentPort = null;
        this.audio.playShipHorn();
        this.dom.message.textContent = `【${port.name}】へ向けて出帆！舵輪を取り、風に乗れ！`;
        this.updateStatus();

        // ショートカットボタンのハイライト更新
        document.querySelectorAll('.port-shortcuts .ps-btn').forEach(b => {
            b.classList.toggle('active', parseInt(b.dataset.port, 10) === port.id);
        });
    }

    onCanvasClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        // 港町アイコンの当たり判定（半径36px）
        for (let port of PORTS) {
            const dist = Math.hypot(x - port.x, y - port.y);
            if (dist < 40) {
                this.setDestination(port);
                return;
            }
        }
    }

    // --- 計算プロパティ ---
    getMaxCargo() {
        const base = SHIPS[this.currentShipIdx].cargo;
        return base + this.shipCustomCargo;
    }

    getUsedCargo() {
        return Object.values(this.cargo).reduce((sum, count) => sum + count, 0);
    }

    getSpeed() {
        const base = SHIPS[this.currentShipIdx].speed;
        return base + this.shipCustomSpeed;
    }

    getItemPrice(portId, itemId) {
        const item = ITEMS[itemId];
        const port = PORTS[portId];
        let mult = this.marketFluctuations[portId][itemId] || 1.0;

        // 特産品なら安価（0.68倍）
        if (port.specialties.includes(itemId)) {
            mult *= 0.68;
        }
        // 需要品なら高価（1.55倍）
        else if (port.highDemands.includes(itemId)) {
            mult *= 1.55;
        }

        return Math.max(5, Math.round(item.basePrice * mult));
    }

    // --- 取引処理 ---
    buyItem(itemId, qty = 1) {
        if (!this.currentPort) return;
        const price = this.getItemPrice(this.currentPort.id, itemId);
        const item = ITEMS[itemId];

        const maxAvailable = Math.min(
            Math.floor(this.gold / price),
            this.getMaxCargo() - this.getUsedCargo()
        );

        if (maxAvailable <= 0) {
            if (this.getUsedCargo() >= this.getMaxCargo()) {
                this.dom.message.textContent = `⚠️ 船倉がいっぱいです！（最大 ${this.getMaxCargo()}T）市場で売却するか造船所で拡張してください。`;
            } else {
                this.dom.message.textContent = `⚠️ 資金が不足しています！（必要: ${price}G / 所持: ${this.gold}G）`;
            }
            return;
        }

        const actualQty = Math.min(qty, maxAvailable);
        const cost = price * actualQty;

        this.gold -= cost;
        this.cargo[itemId] = (this.cargo[itemId] || 0) + actualQty;
        this.totalTradeVolume += cost;

        this.audio.playCoin();
        this.addLog(`📥 【${this.currentPort.name}】にて【${item.name}】x${actualQty} を購入 (-${cost}G)`);
        this.dom.message.textContent = `【${item.name}】x${actualQty} を購入しました！需要の高い港へ運んで高く売りましょう。`;

        this.updateStatus();
        this.renderMarket();
        this.checkWinCondition();
    }

    sellItem(itemId, qty = 1) {
        if (!this.currentPort) return;
        const currentHeld = this.cargo[itemId] || 0;
        if (currentHeld <= 0) return;

        const actualQty = Math.min(qty, currentHeld);
        const price = this.getItemPrice(this.currentPort.id, itemId);
        const revenue = price * actualQty;
        const item = ITEMS[itemId];

        this.gold += revenue;
        this.cargo[itemId] -= actualQty;
        if (this.cargo[itemId] <= 0) delete this.cargo[itemId];
        this.totalTradeVolume += revenue;

        this.audio.playCoin();
        const isHighDemand = this.currentPort.highDemands.includes(itemId);
        const logMsg = isHighDemand
            ? `🔥 大利益！【${this.currentPort.name}】にて需要品【${item.name}】x${actualQty} を高値売却 (+${revenue}G)`
            : `📤 【${this.currentPort.name}】にて【${item.name}】x${actualQty} を売却 (+${revenue}G)`;
        this.addLog(logMsg, 'profit');
        this.dom.message.textContent = `【${item.name}】x${actualQty} を売却し、${revenue}G の代金を受け取りました！`;

        this.updateStatus();
        this.renderMarket();
        this.checkWinCondition();
    }

    sellAllCargo() {
        if (!this.currentPort) return;
        const keys = Object.keys(this.cargo);
        if (keys.length === 0) {
            this.dom.message.textContent = `積載中の貨物がありません。市場で特産品を購入しましょう。`;
            return;
        }

        let totalRevenue = 0;
        let soldItemsCount = 0;

        keys.forEach(itemId => {
            const count = this.cargo[itemId];
            if (count > 0) {
                const price = this.getItemPrice(this.currentPort.id, itemId);
                totalRevenue += price * count;
                soldItemsCount += count;
            }
        });

        this.cargo = {};
        this.gold += totalRevenue;
        this.totalTradeVolume += totalRevenue;
        this.audio.playCoin();

        this.addLog(`💰 【${this.currentPort.name}】にて全積載貨物(${soldItemsCount}T)を一括売却 (+${totalRevenue}G)`, 'profit');
        this.dom.message.textContent = `全貨物を一括売却し、${totalRevenue}G を獲得しました！大商人の手腕です。`;

        this.updateStatus();
        this.renderMarket();
        this.checkWinCondition();
    }

    // --- 船アップグレード購入 ---
    buyShip(shipIdx) {
        const nextShip = SHIPS[shipIdx];
        if (this.gold < nextShip.price) {
            this.dom.message.textContent = `⚠️ 資金が不足しています！（必要: ${nextShip.price}G）`;
            return;
        }

        this.gold -= nextShip.price;
        this.currentShipIdx = shipIdx;
        this.audio.playUpgrade();
        this.addLog(`🔨 造船所にて新型船【${nextShip.name}】を購入！船隊を強化しました。`, 'event');
        this.dom.message.textContent = `【${nextShip.name}】（${nextShip.rank}）に乗り換えました！最大積載量 ${this.getMaxCargo()}T に拡張！`;

        this.updateStatus();
        this.renderShipyard();
        this.checkWinCondition();
    }

    upgradePart(type) {
        if (type === 'cargo') {
            const cost = 800 + this.shipCustomCargo * 60;
            if (this.gold < cost) return;
            this.gold -= cost;
            this.shipCustomCargo += 10;
            this.audio.playUpgrade();
            this.dom.message.textContent = `船倉を拡張しました！（積載量 +10T）`;
        } else if (type === 'sail') {
            const cost = 1200 + Math.round(this.shipCustomSpeed * 2000);
            if (this.gold < cost) return;
            this.gold -= cost;
            this.shipCustomSpeed += 0.15;
            this.audio.playUpgrade();
            this.dom.message.textContent = `最高級の帆に張り替えました！（航行速度 +15%）`;
        } else if (type === 'cannon') {
            const cost = 1500 + this.shipCannons * 800;
            if (this.gold < cost) return;
            this.gold -= cost;
            this.shipCannons += 2;
            this.audio.playCannon();
            this.dom.message.textContent = `防衛用カノン砲を2門増設しました！（海賊撃退率UP）`;
        }

        this.updateStatus();
        this.renderShipyard();
    }

    // --- 勝利判定 ---
    checkWinCondition() {
        if (this.hasWon) return;
        if (this.gold >= 100000) {
            this.hasWon = true;
            this.audio.playWin();
            this.dom.finalGold.textContent = `${this.gold.toLocaleString()} G`;
            const daysPassed = (this.year - 1500) * 360 + (this.month - 4) * 30 + this.day;
            this.dom.finalDays.textContent = `${daysPassed} 日間`;
            this.dom.finalVolume.textContent = `${this.totalTradeVolume.toLocaleString()} G`;
            this.dom.winModal.classList.remove('hidden');
            this.addLog(`👑 【祝】総資産10万ゴールド達成！七つの海を支配する大海商となりました！`, 'event');
        }
    }

    // --- 航海シミュレーション更新 ---
    update(dt) {
        // 風向きの微変動
        this.windTimer += dt;
        if (this.windTimer > 8) {
            this.windTimer = 0;
            this.windAngle += (Math.random() - 0.5) * 0.4;
            this.windSpeed = Math.round(3 + Math.random() * 5);
            this.updateWindLabel();
        }

        // 航海中
        if (this.isSailing && this.targetPort) {
            const dx = this.targetPort.x - this.shipX;
            const dy = this.targetPort.y - this.shipY;
            const dist = Math.hypot(dx, dy);

            if (dist < 8) {
                // 入港！
                this.shipX = this.targetPort.x;
                this.shipY = this.targetPort.y;
                this.currentPort = this.targetPort;
                this.targetPort = null;
                this.isSailing = false;

                this.audio.playDock();
                this.onPortArrival(this.currentPort);
            } else {
                // 船の移動
                const targetAngle = Math.atan2(dy, dx);
                // 角度をスムーズに補間
                let diff = targetAngle - this.shipAngle;
                while (diff < -Math.PI) diff += Math.PI * 2;
                while (diff > Math.PI) diff -= Math.PI * 2;
                this.shipAngle += diff * 0.08;

                // 風による影響計算（追い風で速度UP、向かい風で速度低下）
                const windAlignment = Math.cos(this.shipAngle - this.windAngle);
                const windBonus = 1.0 + windAlignment * 0.35; // 0.65x 〜 1.35x

                const baseMoveSpeed = 80 * this.getSpeed() * windBonus;
                this.shipX += Math.cos(this.shipAngle) * baseMoveSpeed * dt;
                this.shipY += Math.sin(this.shipAngle) * baseMoveSpeed * dt;

                // 日付進行（航海中に時間が進む）
                this.advanceTime(dt * 0.8);
            }
        }
    }

    advanceTime(dayIncrement) {
        this.day += dayIncrement;
        if (this.day >= 30) {
            this.day = 1;
            this.month++;
            if (this.month > 12) {
                this.month = 1;
                this.year++;
            }
            this.onMonthChange();
        }
        this.updateDateLabel();
    }

    onMonthChange() {
        // 月替わりに市場価格が変動
        this.initMarkets();
        // ランダム相場イベント
        const eventPort = PORTS[Math.floor(Math.random() * PORTS.length)];
        const eventItemKey = Object.keys(ITEMS)[Math.floor(Math.random() * Object.keys(ITEMS).length)];
        const isBoom = Math.random() > 0.5;

        if (isBoom) {
            this.marketFluctuations[eventPort.id][eventItemKey] = 2.0;
            this.addLog(`📢 【相場急変】${eventPort.name}にて【${ITEMS[eventItemKey].name}】が大高騰！`, 'event');
        } else {
            this.marketFluctuations[eventPort.id][eventItemKey] = 0.5;
            this.addLog(`📢 【相場急変】${eventPort.name}にて【${ITEMS[eventItemKey].name}】が供給過多で大暴落！`, 'event');
        }

        if (this.currentPort) this.renderMarket();
    }

    onPortArrival(port) {
        this.dom.message.textContent = `【${port.name}】に無事入港しました！市場で現地の特産品を仕入れましょう。`;
        this.addLog(`⚓ 【${port.name}】に入港。旅の補給と取引を開始。`);
        this.updateStatus();
        this.renderMarket();
        this.renderShipyard();

        // ショートカットボタンのハイライト更新
        document.querySelectorAll('.port-shortcuts .ps-btn').forEach(b => {
            b.classList.toggle('active', parseInt(b.dataset.port, 10) === port.id);
        });
    }

    addLog(text, type = '') {
        const dateStr = `${this.year}年${this.month}月${Math.floor(this.day)}日`;
        this.logs.unshift({ date: dateStr, text, type });
        if (this.logs.length > 50) this.logs.pop();

        if (this.dom && this.dom.tradeLogBox) {
            const row = document.createElement('div');
            row.className = `log-item ${type}`;
            row.innerHTML = `<span style="color:#64748b;">[${dateStr}]</span> ${text}`;
            this.dom.tradeLogBox.prepend(row);
        }
    }

    // --- UI更新 ---
    updateStatus() {
        this.dom.gold.textContent = `🪙 ${this.gold.toLocaleString()} G`;
        this.dom.cargo.textContent = `📦 ${this.getUsedCargo()} / ${this.getMaxCargo()} T`;
        this.dom.port.textContent = this.currentPort ? `⚓ ${this.currentPort.name}` : `🌊 航海中 (${this.targetPort ? this.targetPort.name + 'へ' : ''})`;
        this.updateDateLabel();
        this.updateWindLabel();
    }

    updateDateLabel() {
        this.dom.date.textContent = `📅 ${this.year}年 ${this.month}月 ${Math.floor(this.day)}日`;
    }

    updateWindLabel() {
        const dirs = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
        const normalized = ((this.windAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const idx = Math.round(normalized / (Math.PI / 4)) % 8;
        this.dom.wind.textContent = `🧭 ${dirs[idx]} ${this.windSpeed}kt`;
    }

    // --- 市場レンダリング ---
    renderMarket() {
        if (!this.currentPort) {
            this.dom.marketTitle.textContent = `🌊 航海中 - 船上`;
            this.dom.marketDesc.textContent = `港に入港すると現地の市場で商品の買付・売却ができます。`;
            this.dom.marketGrid.innerHTML = `
                <div style="grid-column: 1/-1; padding: 30px; text-align: center; color: var(--muted);">
                    航海中です。寄港するまで市場は利用できません。
                </div>
            `;
            return;
        }

        const port = this.currentPort;
        this.dom.marketTitle.textContent = `${port.icon} ${port.name}の市場`;
        this.dom.marketDesc.textContent = port.desc;
        this.dom.marketGrid.innerHTML = '';

        Object.values(ITEMS).forEach(item => {
            const price = this.getItemPrice(port.id, item.id);
            const holding = this.cargo[item.id] || 0;
            const isSpecialty = port.specialties.includes(item.id);
            const isHighDemand = port.highDemands.includes(item.id);

            const card = document.createElement('div');
            card.className = `market-card ${isSpecialty ? 'specialty' : ''}`;

            let badgeHtml = '';
            if (isSpecialty) badgeHtml = `<span class="item-badge badge-specialty">★特産 安値</span>`;
            else if (isHighDemand) badgeHtml = `<span class="item-badge badge-demand">🔥高需要 高値</span>`;

            card.innerHTML = `
                <div class="item-top">
                    <div class="item-icon-title">
                        <span class="item-icon">${item.icon}</span>
                        <div>
                            <span class="item-title">${item.name}</span>
                            ${badgeHtml}
                        </div>
                    </div>
                    <div class="item-holding">所持: <strong>${holding}T</strong></div>
                </div>
                <div class="item-prices">
                    <span>取引価格 (1T):</span>
                    <strong>🪙 ${price} G</strong>
                </div>
                <div class="item-actions">
                    <button class="trade-btn buy-btn" data-action="buy" data-item="${item.id}" ${this.gold < price || this.getUsedCargo() >= this.getMaxCargo() ? 'disabled' : ''}>
                        買付 +1
                    </button>
                    <button class="trade-btn buy-btn" data-action="buy-max" data-item="${item.id}" ${this.gold < price || this.getUsedCargo() >= this.getMaxCargo() ? 'disabled' : ''}>
                        最大買付
                    </button>
                    <button class="trade-btn sell-item-btn" data-action="sell" data-item="${item.id}" ${holding <= 0 ? 'disabled' : ''}>
                        売却 -1
                    </button>
                    <button class="trade-btn sell-item-btn" data-action="sell-all" data-item="${item.id}" ${holding <= 0 ? 'disabled' : ''}>
                        全売却
                    </button>
                </div>
            `;

            // ボタンイベント
            card.querySelectorAll('.trade-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const action = btn.dataset.action;
                    const id = btn.dataset.item;
                    if (action === 'buy') this.buyItem(id, 1);
                    else if (action === 'buy-max') this.buyItem(id, 999);
                    else if (action === 'sell') this.sellItem(id, 1);
                    else if (action === 'sell-all') this.sellItem(id, 999);
                });
            });

            this.dom.marketGrid.appendChild(card);
        });
    }

    // --- 造船所レンダリング ---
    renderShipyard() {
        const curShip = SHIPS[this.currentShipIdx];
        this.dom.shipBadge.textContent = curShip.rank;
        this.dom.shipName.textContent = curShip.name;
        this.dom.specCargo.textContent = `${this.getMaxCargo()} T`;
        this.dom.specSpeed.textContent = `${this.getSpeed().toFixed(2)}x`;
        this.dom.specDurability.textContent = `${curShip.durability} / ${curShip.durability}`;
        this.dom.specCannon.textContent = `${curShip.cannons + this.shipCannons} 門`;

        this.dom.upgradesList.innerHTML = '';

        // 新型船への乗換
        SHIPS.forEach((ship, idx) => {
            if (idx <= this.currentShipIdx) return; // すでに所持以下の船はスキップ
            const card = document.createElement('div');
            card.className = 'upgrade-card';
            card.innerHTML = `
                <div>
                    <h4>⛵ ${ship.name} (${ship.rank})</h4>
                    <p>${ship.desc}</p>
                    <div style="margin: 6px 0; font-size: 0.8rem; color: var(--accent);">
                        積載: ${ship.cargo}T | 速度: ${ship.speed}x | 砲門: ${ship.cannons}門
                    </div>
                </div>
                <button class="upgrade-btn" data-ship="${idx}" ${this.gold < ship.price ? 'disabled' : ''}>
                    購入換装 (🪙 ${ship.price.toLocaleString()} G)
                </button>
            `;
            card.querySelector('button').addEventListener('click', () => this.buyShip(idx));
            this.dom.upgradesList.appendChild(card);
        });

        // パーツアップグレード
        const cargoCost = 800 + this.shipCustomCargo * 60;
        const sailCost = 1200 + Math.round(this.shipCustomSpeed * 2000);
        const cannonCost = 1500 + this.shipCannons * 800;

        const parts = [
            { type: 'cargo', title: '📦 船倉の増築 (+10T)', desc: '貨物スペースを拡張し一度に運べる量を増やします。', cost: cargoCost },
            { type: 'sail', title: '💨 快速帆の張替え (+15%速度)', desc: '東方特注の織布で航海速度を恒久的に向上させます。', cost: sailCost },
            { type: 'cannon', title: '💣 防衛用カノン砲 (+2門)', desc: '遭遇した海賊からの略奪を退ける防備を固めます。', cost: cannonCost },
        ];

        parts.forEach(p => {
            const card = document.createElement('div');
            card.className = 'upgrade-card';
            card.innerHTML = `
                <div>
                    <h4>${p.title}</h4>
                    <p>${p.desc}</p>
                </div>
                <button class="upgrade-btn" data-type="${p.type}" ${this.gold < p.cost ? 'disabled' : ''}>
                    強化実施 (🪙 ${p.cost.toLocaleString()} G)
                </button>
            `;
            card.querySelector('button').addEventListener('click', () => this.upgradePart(p.type));
            this.dom.upgradesList.appendChild(card);
        });
    }

    // --- 相場・日誌レンダリング ---
    renderIntel() {
        this.dom.portPriceTable.innerHTML = '';
        PORTS.forEach(p => {
            const row = document.createElement('div');
            row.className = 'port-price-row';
            const specNames = p.specialties.map(id => ITEMS[id].icon + ITEMS[id].name).join(', ');
            const demandNames = p.highDemands.map(id => ITEMS[id].icon + ITEMS[id].name).join(', ');
            row.innerHTML = `
                <div style="font-weight: 800; color: ${p.color}; margin-bottom: 3px;">
                    ${p.icon} ${p.name}
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 0.78rem;">
                    <span>安価特産: <span style="color:var(--accent-gold);">${specNames}</span></span>
                    <span>高価需要: <span style="color:var(--accent-green);">${demandNames}</span></span>
                </div>
            `;
            this.dom.portPriceTable.appendChild(row);
        });
    }

    // --- 描画ループ ---
    render() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // 1. 海洋背景（グラデーション & 波）
        ctx.beginPath();
        const oceanGrad = ctx.createLinearGradient(0, 0, w, h);
        oceanGrad.addColorStop(0, '#0c4a6e');
        oceanGrad.addColorStop(0.5, '#075985');
        oceanGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = oceanGrad;
        ctx.fillRect(0, 0, w, h);

        // 波模様のライン
        const time = performance.now() * 0.001;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = 1.5;
        for (let y = 30; y < h; y += 40) {
            ctx.beginPath();
            for (let x = 0; x < w; x += 20) {
                const waveY = y + Math.sin(x * 0.03 + time + y) * 4;
                if (x === 0) ctx.moveTo(x, waveY);
                else ctx.lineTo(x, waveY);
            }
            ctx.stroke();
        }

        // 2. 航路ライン（目的地が設定されている場合）
        if (this.targetPort) {
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 6]);
            ctx.moveTo(this.shipX, this.shipY);
            ctx.lineTo(this.targetPort.x, this.targetPort.y);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // 3. 港町・島々の描画
        PORTS.forEach(port => {
            this.drawPortIsland(ctx, port);
        });

        // 4. 船の描画
        this.drawShip(ctx, this.shipX, this.shipY, this.shipAngle);

        // 5. 風向きインジケーター（画面右上）
        this.drawWindCompass(ctx, w - 50, 45);
    }

    drawPortIsland(ctx, port) {
        ctx.save();
        const { x, y, name, icon, color } = port;

        // 浅瀬（エメラルドグリーンのハロー）
        ctx.beginPath();
        ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
        ctx.ellipse(x, y + 4, 34, 24, 0, 0, Math.PI * 2);
        ctx.fill();

        // 島の陸地
        ctx.beginPath();
        ctx.fillStyle = port.id === 4 ? '#e2e8f0' : (port.id === 2 ? '#451a03' : '#15803d');
        ctx.ellipse(x, y, 26, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        // 港アイコン（バッジ）
        ctx.beginPath();
        ctx.fillStyle = '#0f172a';
        ctx.arc(x, y - 6, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(icon, x, y - 6);

        // 港の名前ラベル
        ctx.font = 'bold 11px "Space Mono", monospace';
        ctx.fillStyle = '#f8fafc';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = 4;
        ctx.fillText(name, x, y + 26);

        // 現在地マーカー
        if (this.currentPort && this.currentPort.id === port.id) {
            ctx.beginPath();
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2.5;
            ctx.arc(x, y - 6, 21 + Math.sin(performance.now() * 0.006) * 3, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.restore();
    }

    drawShip(ctx, x, y, angle) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);

        // 船の航跡の泡
        if (this.isSailing) {
            ctx.beginPath();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
            ctx.arc(-18, 0, 6 + Math.random() * 3, 0, Math.PI * 2);
            ctx.arc(-26, -4, 4 + Math.random() * 2, 0, Math.PI * 2);
            ctx.arc(-26, 4, 4 + Math.random() * 2, 0, Math.PI * 2);
            ctx.fill();
        }

        // 船体（木製ボディ）
        ctx.beginPath();
        ctx.fillStyle = '#78350f';
        ctx.moveTo(18, 0);       // 船首
        ctx.lineTo(-12, -9);     // 左舷
        ctx.lineTo(-16, -6);     // 船尾左
        ctx.lineTo(-16, 6);      // 船尾右
        ctx.lineTo(-12, 9);      // 右舷
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // デッキ（甲板）
        ctx.beginPath();
        ctx.fillStyle = '#b45309';
        ctx.ellipse(-2, 0, 10, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // 白い帆（マストとセイル）
        ctx.beginPath();
        ctx.fillStyle = '#f8fafc';
        ctx.ellipse(0, 0, 3, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.stroke();

        // 船首マスト
        if (this.currentShipIdx >= 1) {
            ctx.beginPath();
            ctx.fillStyle = '#f8fafc';
            ctx.ellipse(8, 0, 2.5, 9, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // 大砲発射（武装時）
        if (this.currentShipIdx >= 2) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-6, -11, 3, 2);
            ctx.fillRect(-6, 9, 3, 2);
            ctx.fillRect(2, -11, 3, 2);
            ctx.fillRect(2, 9, 3, 2);
        }

        ctx.restore();
    }

    drawWindCompass(ctx, cx, cy) {
        ctx.save();
        ctx.beginPath();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
        ctx.arc(cx, cy, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // 風向き矢印
        ctx.translate(cx, cy);
        ctx.rotate(this.windAngle);

        ctx.beginPath();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.moveTo(0, -16);
        ctx.lineTo(0, 16);
        ctx.lineTo(-5, 9);
        ctx.moveTo(0, 16);
        ctx.lineTo(5, 9);
        ctx.stroke();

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
    window.game = new MiniShip();
});
