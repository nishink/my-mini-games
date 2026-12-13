window.onerror = function(msg, url, lineNo, columnNo, error) {
    console.error('MiniVending Error:', msg, lineNo, error);
    return false;
};

// --- 音響システム (Web Audio API) ---
class VendingAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
        try {
            const saved = localStorage.getItem('mini-vending-muted');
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
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400, now);
        osc.frequency.setValueAtTime(2200, now + 0.04);

        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
    }

    playButton() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, now);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.07);
    }

    playDrop() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        // ドン！という落下衝撃音
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(35, now + 0.18);

        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.22);

        // ガコンという金属共鳴
        setTimeout(() => {
            if (!this.ctx || this.muted) return;
            const t2 = this.ctx.currentTime;
            const osc2 = this.ctx.createOscillator();
            const gain2 = this.ctx.createGain();
            osc2.type = 'square';
            osc2.frequency.setValueAtTime(220, t2);
            osc2.frequency.exponentialRampToValueAtTime(80, t2 + 0.1);
            gain2.gain.setValueAtTime(0.12, t2);
            gain2.gain.exponentialRampToValueAtTime(0.01, t2 + 0.1);
            osc2.connect(gain2);
            gain2.connect(this.ctx.destination);
            osc2.start(t2);
            osc2.stop(t2 + 0.12);
        }, 60);
    }

    playCanOpen() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const bufferSize = this.ctx.sampleRate * 0.12;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.025));
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(3000, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    playRestock() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const notes = [300, 420, 560, 700];
        notes.forEach((freq, idx) => {
            const now = this.ctx.currentTime + idx * 0.05;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.09);
        });
    }

    playSoldOut() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.setValueAtTime(140, now + 0.08);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
    }
}

// --- ドリンク商品マスター ---
const DRINKS = {
    water: {
        id: 'water',
        name: '天然水 550ml',
        shortName: '天然水',
        icon: '💧',
        color: '#38bdf8',
        buyPrice: 60,
        defaultPrice: 110,
        defaultTemp: 'cold',
        desc: '原価安の基本飲料。猛暑日やスポーツ時に大人気。'
    },
    greenTea: {
        id: 'greenTea',
        name: '緑茶 500ml',
        shortName: '緑茶',
        icon: '🍵',
        color: '#10b981',
        buyPrice: 70,
        defaultPrice: 140,
        defaultTemp: 'cold',
        desc: '老若男女に愛される定番。年中安定した需要。'
    },
    coffee: {
        id: 'coffee',
        name: '微糖缶コーヒー',
        shortName: '微糖珈琲',
        icon: '☕',
        color: '#b45309',
        buyPrice: 75,
        defaultPrice: 140,
        defaultTemp: 'hot',
        desc: 'オフィス街の主力。朝の通勤時に爆発的需要。'
    },
    blackCoffee: {
        id: 'blackCoffee',
        name: 'ブラック無糖',
        shortName: 'ブラック',
        icon: '☕',
        color: '#334155',
        buyPrice: 75,
        defaultPrice: 140,
        defaultTemp: 'cold',
        desc: 'シャキッと目覚める大人の味。ビジネス層に人気。'
    },
    cola: {
        id: 'cola',
        name: '爽快コーラ 500ml',
        shortName: 'コーラ',
        icon: '🥤',
        color: '#ef4444',
        buyPrice: 80,
        defaultPrice: 160,
        defaultTemp: 'cold',
        desc: '学生・若者に圧倒的人気。午後やおやつ時にヒット。'
    },
    energy: {
        id: 'energy',
        name: 'エナジードリンク',
        shortName: 'エナジー',
        icon: '⚡',
        color: '#eab308',
        buyPrice: 120,
        defaultPrice: 210,
        defaultTemp: 'cold',
        desc: '高単価・高利益率！深夜帯や残業タイムに飛ぶように売れる。'
    },
    milkTea: {
        id: 'milkTea',
        name: 'ロイヤルミルクティー',
        shortName: 'ミルクTea',
        icon: '🧋',
        color: '#f97316',
        buyPrice: 80,
        defaultPrice: 160,
        defaultTemp: 'cold',
        desc: '甘くて濃厚。放課後の女子学生や夕方の糖分補給に。'
    },
    cornSoup: {
        id: 'cornSoup',
        name: '粒コーンポタージュ',
        shortName: 'コーンSoup',
        icon: '🌽',
        color: '#facc15',
        buyPrice: 85,
        defaultPrice: 150,
        defaultTemp: 'hot',
        desc: '冬の救世主。寒い夕暮れ時に爆発的ヒット。'
    },
    shiruko: {
        id: 'shiruko',
        name: '贅沢おしるこ',
        shortName: 'おしるこ',
        icon: '♨️',
        color: '#831843',
        buyPrice: 90,
        defaultPrice: 160,
        defaultTemp: 'hot',
        desc: '極寒の日にプレミアムな高値でも売れる隠れた名品。'
    }
};

// --- 自販機配置レイアウト定数 ---
const VENDING_LAYOUT = {
    x: 80,
    y: 40,
    width: 380,
    height: 440,
    slots: {
        startX: 105,
        startY: 85,
        slotW: 100,
        slotH: 85,
        gapX: 14,
        gapY: 16
    }
};

// --- エリア定義 ---
const AREAS = [
    {
        id: 0,
        name: '学校前通り',
        icon: '🏫',
        desc: '学生や生徒が行き交う通学路。甘いジュースやコーラが人気。',
        preferredDrinks: ['cola', 'milkTea', 'water', 'energy']
    },
    {
        id: 1,
        name: 'ビジネス街',
        icon: '🏢',
        desc: '高層オフィスが並ぶビジネスハブ。朝の缶コーヒーやエナドリ特需。',
        preferredDrinks: ['coffee', 'blackCoffee', 'greenTea', 'energy']
    },
    {
        id: 2,
        name: 'スポーツ公園',
        icon: '🏟️',
        desc: '運動する市民や家族連れが集う。水分補給の天然水やスポドリが主役。',
        preferredDrinks: ['water', 'cola', 'greenTea']
    },
    {
        id: 3,
        name: 'ネオン繁華街',
        icon: '🌃',
        desc: '夜になっても賑わう眠らない街。深夜のエナジードリンクが激売れ。',
        preferredDrinks: ['energy', 'water', 'coffee', 'cola']
    }
];

// --- メインゲームクラス ---
class MiniVending {
    constructor() {
        this.audio = new VendingAudio();
        this.canvas = document.getElementById('vending-canvas');
        this.ctx = this.canvas.getContext('2d');

        // 状態
        this.funds = 15000;
        this.todaySales = 0;
        this.happiness = 98;
        this.currentAreaIdx = 0;

        // 倉庫在庫 { water: 30, coffee: 20, ... }
        this.warehouse = {
            water: 40,
            greenTea: 30,
            coffee: 30,
            blackCoffee: 20,
            cola: 30,
            energy: 15,
            milkTea: 20,
            cornSoup: 15,
            shiruko: 10
        };

        // 自販機設定（エリアごと）
        this.vendings = AREAS.map((area, aIdx) => ({
            areaId: aIdx,
            maxColCapacity: 15,
            eMoney: false,
            roulette: false,
            eco: false,
            slots: this.initDefaultSlots(aIdx)
        }));

        // 天候と時間
        this.weatherList = [
            { icon: '☀️', name: '猛暑', temp: 33, hotDemand: 0.05, coldDemand: 1.4 },
            { icon: '⛅', name: '快適', temp: 22, hotDemand: 0.35, coldDemand: 0.9 },
            { icon: '🌧️', name: '雨天', temp: 16, hotDemand: 0.65, coldDemand: 0.7 },
            { icon: '❄️', name: '極寒', temp: 4, hotDemand: 1.5, coldDemand: 0.25 }
        ];
        this.currentWeather = this.weatherList[0];
        this.hour = 8;
        this.minute = 0;
        this.timeTick = 0;

        // 通行人
        this.pedestrians = [];
        this.spawnTimer = 0;

        // 落下缶アニメーション
        this.droppedCan = null;

        // ポップアップ
        this.popups = [];

        // 統計
        this.stats = {
            totalSold: 0,
            soldOutMisses: 0,
            bestSeller: 'water'
        };

        // モーダル編集用スロット番号
        this.editingSlotIdx = null;

        // DOM参照
        this.initDom();
        this.setupEventListeners();
        this.renderWarehouse();
        this.renderUpgrades();
        this.updateStatus();

        // ループ開始
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    initDefaultSlots(areaIdx) {
        // 9スロット（3x3）
        const defaults = [
            ['water', 'cold'], ['cola', 'cold'], ['greenTea', 'cold'],
            ['coffee', 'hot'], ['coffee', 'cold'], ['blackCoffee', 'cold'],
            ['milkTea', 'cold'], ['energy', 'cold'], ['cornSoup', 'hot']
        ];
        return defaults.map(([drinkId, temp]) => ({
            drinkId: drinkId,
            temp: temp,
            stock: 12,
            price: DRINKS[drinkId].defaultPrice
        }));
    }

    initDom() {
        this.dom = {
            funds: document.getElementById('funds-label'),
            sales: document.getElementById('sales-label'),
            weather: document.getElementById('weather-label'),
            time: document.getElementById('time-label'),
            happiness: document.getElementById('happiness-label'),
            message: document.getElementById('message'),
            soundBtn: document.getElementById('sound-btn'),
            resetBtn: document.getElementById('reset-button'),
            restockAllBtn: document.getElementById('restock-all-btn'),
            warehouseContainer: document.getElementById('warehouse-container'),
            upgradeContainer: document.getElementById('upgrade-container'),
            reportContainer: document.getElementById('report-container'),
            slotModal: document.getElementById('slot-modal'),
            modalSlotTitle: document.getElementById('modal-slot-title'),
            setColdBtn: document.getElementById('set-cold-btn'),
            setHotBtn: document.getElementById('set-hot-btn'),
            drinkSelectList: document.getElementById('drink-select-list'),
            slotModalCancel: document.getElementById('slot-modal-cancel')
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
                localStorage.setItem('mini-vending-muted', JSON.stringify(this.audio.muted));
            } catch (e) {}
            this.dom.soundBtn.textContent = this.audio.muted ? '🔇' : '🔊';
        });

        // リセット
        this.dom.resetBtn.addEventListener('click', () => {
            if (confirm('自販機事業を初期資金でリセットしますか？')) {
                this.funds = 15000;
                this.todaySales = 0;
                this.happiness = 98;
                this.currentAreaIdx = 0;
                this.vendings = AREAS.map((area, aIdx) => ({
                    areaId: aIdx,
                    maxColCapacity: 15,
                    eMoney: false,
                    roulette: false,
                    eco: false,
                    slots: this.initDefaultSlots(aIdx)
                }));
                this.updateStatus();
                this.renderWarehouse();
                this.renderUpgrades();
            }
        });

        // エリア切替
        document.querySelectorAll('.area-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.area-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentAreaIdx = parseInt(btn.dataset.area, 10);
                this.audio.playButton();
                this.dom.message.textContent = `【${AREAS[this.currentAreaIdx].name}】へ移動しました。${AREAS[this.currentAreaIdx].desc}`;
            });
        });

        // 一括補充
        this.dom.restockAllBtn.addEventListener('click', () => {
            this.restockAll();
        });

        // パネルタブ切替
        document.querySelectorAll('.panel-tabs .tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.panel-tabs .tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const target = btn.dataset.tab;
                document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
                const content = document.getElementById(`tab-${target}`);
                if (content) content.classList.remove('hidden');

                if (target === 'report') this.renderReport();
            });
        });

        // キャンバスクリック（スロット選択）
        this.canvas.addEventListener('pointerdown', (e) => this.onCanvasClick(e));

        // モーダル温度切替
        this.dom.setColdBtn.addEventListener('click', () => {
            this.dom.setColdBtn.classList.add('active');
            this.dom.setHotBtn.classList.remove('active');
            this.applySlotTemp('cold');
        });

        this.dom.setHotBtn.addEventListener('click', () => {
            this.dom.setHotBtn.classList.add('active');
            this.dom.setColdBtn.classList.remove('active');
            this.applySlotTemp('hot');
        });

        this.dom.slotModalCancel.addEventListener('click', () => {
            this.dom.slotModal.classList.add('hidden');
        });

        // キーボードショートカット
        window.addEventListener('keydown', (e) => {
            if (e.key === 'r' || e.key === 'R') {
                this.restockAll();
            } else if (['1', '2', '3', '4'].includes(e.key)) {
                const idx = parseInt(e.key, 10) - 1;
                const btn = document.querySelector(`.area-btn[data-area="${idx}"]`);
                if (btn) btn.click();
            }
        });
    }

    onCanvasClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        const { startX, startY, slotW, slotH, gapX, gapY } = VENDING_LAYOUT.slots;

        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 3; col++) {
                const sx = startX + col * (slotW + gapX);
                const sy = startY + row * (slotH + gapY);
                if (x >= sx && x <= sx + slotW && y >= sy && y <= sy + slotH) {
                    const slotIdx = row * 3 + col;
                    this.openSlotModal(slotIdx);
                    return;
                }
            }
        }
    }

    openSlotModal(slotIdx) {
        this.editingSlotIdx = slotIdx;
        const curVending = this.vendings[this.currentAreaIdx];
        const slot = curVending.slots[slotIdx];

        this.dom.modalSlotTitle.textContent = `スロット ${slotIdx + 1} の設定`;

        if (slot.temp === 'cold') {
            this.dom.setColdBtn.classList.add('active');
            this.dom.setHotBtn.classList.remove('active');
        } else {
            this.dom.setHotBtn.classList.add('active');
            this.dom.setColdBtn.classList.remove('active');
        }

        // ドリンク選択肢の生成
        this.dom.drinkSelectList.innerHTML = '';
        Object.values(DRINKS).forEach(d => {
            const btn = document.createElement('div');
            btn.className = `drink-option-btn ${slot.drinkId === d.id ? 'selected' : ''}`;
            btn.innerHTML = `
                <span class="icon">${d.icon}</span>
                <strong>${d.name}</strong>
                <small>倉庫在庫: ${this.warehouse[d.id] || 0}本</small>
            `;
            btn.addEventListener('click', () => {
                slot.drinkId = d.id;
                slot.price = d.defaultPrice;
                this.audio.playButton();
                this.dom.slotModal.classList.add('hidden');
                this.dom.message.textContent = `スロット ${slotIdx + 1} に【${d.name}】をセットしました。`;
            });
            this.dom.drinkSelectList.appendChild(btn);
        });

        this.dom.slotModal.classList.remove('hidden');
    }

    applySlotTemp(temp) {
        if (this.editingSlotIdx === null) return;
        const curVending = this.vendings[this.currentAreaIdx];
        curVending.slots[this.editingSlotIdx].temp = temp;
        this.audio.playButton();
    }

    // --- 一括補充 ---
    restockAll() {
        const curVending = this.vendings[this.currentAreaIdx];
        let filledCount = 0;

        curVending.slots.forEach(slot => {
            const need = curVending.maxColCapacity - slot.stock;
            if (need > 0) {
                const available = this.warehouse[slot.drinkId] || 0;
                const canFill = Math.min(need, available);
                if (canFill > 0) {
                    slot.stock += canFill;
                    this.warehouse[slot.drinkId] -= canFill;
                    filledCount += canFill;
                }
            }
        });

        if (filledCount > 0) {
            this.audio.playRestock();
            this.showFloatingText(270, 260, `+${filledCount}本 補充完了！`, '#10b981');
            this.dom.message.textContent = `自販機に合計 ${filledCount} 本のドリンクを補充しました！`;
            this.renderWarehouse();
        } else {
            this.dom.message.textContent = '倉庫に補充可能な在庫がありません。仕入れを行ってください。';
        }
    }

    // --- 倉庫 & 仕入れUI ---
    renderWarehouse() {
        this.dom.warehouseContainer.innerHTML = '';
        Object.values(DRINKS).forEach(d => {
            const stock = this.warehouse[d.id] || 0;
            const card = document.createElement('div');
            card.className = 'stock-card';
            card.innerHTML = `
                <div class="stock-card-header">
                    <span class="icon">${d.icon}</span>
                    <div class="info">
                        <strong>${d.name}</strong>
                        <small>原価: ¥${d.buyPrice} / 定価: ¥${d.defaultPrice}</small>
                    </div>
                </div>
                <div class="stock-count-bar">
                    <span>倉庫在庫</span>
                    <strong>${stock} 本</strong>
                </div>
                <div class="buy-btn-row">
                    <button class="buy-btn" data-id="${d.id}" data-qty="10">+10本 (¥${d.buyPrice * 10})</button>
                    <button class="buy-btn" data-id="${d.id}" data-qty="30">+30本 (¥${Math.floor(d.buyPrice * 30 * 0.95)})</button>
                </div>
            `;

            // 発注ボタン
            card.querySelectorAll('.buy-btn').forEach(b => {
                b.addEventListener('click', () => {
                    const qty = parseInt(b.dataset.qty, 10);
                    let cost = d.buyPrice * qty;
                    if (qty >= 30) cost = Math.floor(cost * 0.95); // まとめ買い割

                    if (this.funds >= cost) {
                        this.funds -= cost;
                        this.warehouse[d.id] = (this.warehouse[d.id] || 0) + qty;
                        this.audio.playCoin();
                        this.updateStatus();
                        this.renderWarehouse();
                        this.showFloatingText(window.innerWidth / 2, 200, `仕入れ +${qty}本 (-¥${cost.toLocaleString()})`, '#38bdf8');
                    } else {
                        alert('資金が不足しています！');
                    }
                });
            });

            this.dom.warehouseContainer.appendChild(card);
        });
    }

    // --- アップグレードUI ---
    renderUpgrades() {
        const curVending = this.vendings[this.currentAreaIdx];
        this.dom.upgradeContainer.innerHTML = '';

        const upgrades = [
            {
                id: 'cap25',
                name: '大型コラム拡張 (25本)',
                desc: '1スロットあたりの最大装填数を25本に拡張。売り切れ頻度を大幅低減。',
                cost: 8000,
                bought: curVending.maxColCapacity >= 25,
                apply: () => { curVending.maxColCapacity = 25; }
            },
            {
                id: 'cap35',
                name: '超大型メガコラム (35本)',
                desc: 'スロット容量を35本に拡張。長時間の放置でも売り切れゼロ！',
                cost: 16000,
                bought: curVending.maxColCapacity >= 35,
                apply: () => { curVending.maxColCapacity = 35; }
            },
            {
                id: 'emoney',
                name: '電子マネー決済端末',
                desc: '交通系ICやスマホ決済に対応。スムーズな購入で購入率+25%！',
                cost: 12000,
                bought: curVending.eMoney,
                apply: () => { curVending.eMoney = true; }
            },
            {
                id: 'roulette',
                name: '当たり付きルーレット機能',
                desc: '777が揃うともう1本！遊び心で来客数が+30%増加。',
                cost: 9500,
                bought: curVending.roulette,
                apply: () => { curVending.roulette = true; }
            }
        ];

        upgrades.forEach(u => {
            const card = document.createElement('div');
            card.className = 'upgrade-card';
            card.innerHTML = `
                <div>
                    <strong>${u.name}</strong>
                    <p>${u.desc}</p>
                </div>
                <button class="upgrade-buy-btn" ${u.bought ? 'disabled' : ''}>
                    ${u.bought ? '導入済み' : `導入する (¥${u.cost.toLocaleString()})`}
                </button>
            `;

            if (!u.bought) {
                card.querySelector('.upgrade-buy-btn').addEventListener('click', () => {
                    if (this.funds >= u.cost) {
                        this.funds -= u.cost;
                        u.apply();
                        this.audio.playCoin();
                        this.updateStatus();
                        this.renderUpgrades();
                        this.dom.message.textContent = `【${u.name}】を自販機に導入しました！`;
                    } else {
                        alert('資金が不足しています！');
                    }
                });
            }

            this.dom.upgradeContainer.appendChild(card);
        });
    }

    // --- 日報UI ---
    renderReport() {
        this.dom.reportContainer.innerHTML = `
            <div class="rep-stat">
                <span>本日累計売上</span>
                <strong>¥${this.todaySales.toLocaleString()}</strong>
            </div>
            <div class="rep-stat">
                <span>総販売本数</span>
                <strong>${this.stats.totalSold} 本</strong>
            </div>
            <div class="rep-stat">
                <span>売り切れによる機会損失</span>
                <strong style="color: #ef4444;">${this.stats.soldOutMisses} 回</strong>
            </div>
            <div class="rep-stat">
                <span>一番人気の看板商品</span>
                <strong>${DRINKS[this.stats.bestSeller].name}</strong>
            </div>
        `;
    }

    updateStatus() {
        this.dom.funds.textContent = `¥${this.funds.toLocaleString()}`;
        this.dom.sales.textContent = `¥${this.todaySales.toLocaleString()}`;
        this.dom.weather.textContent = `${this.currentWeather.icon} ${this.currentWeather.temp}℃ (${this.currentWeather.name})`;
        this.dom.time.textContent = `${String(this.hour).padStart(2, '0')}:${String(this.minute).padStart(2, '0')}`;
        this.dom.happiness.textContent = `😊 ${Math.round(this.happiness)}%`;
    }

    showFloatingText(x, y, text, color) {
        this.popups.push({
            x: x,
            y: y,
            text: text,
            color: color,
            alpha: 1.0,
            vy: -1.0
        });
    }

    // --- 通行人AI & 自販機購入 ---
    spawnPedestrian() {
        if (this.pedestrians.length >= 8) return;

        const curArea = AREAS[this.currentAreaIdx];
        const curVending = this.vendings[this.currentAreaIdx];

        // 進行方向（左から右、または右から左）
        const fromLeft = Math.random() < 0.5;
        const speed = fromLeft ? (1.2 + Math.random() * 0.8) : -(1.2 + Math.random() * 0.8);
        const y = 380 + Math.random() * 70;

        // タイプ
        const types = ['salaryman', 'student', 'runner', 'lady'];
        const type = types[Math.floor(Math.random() * types.length)];

        this.pedestrians.push({
            x: fromLeft ? -40 : this.canvas.width + 40,
            y: y,
            speed: speed,
            type: type,
            state: 'walk', // walk, approach, buy, leave
            stateTimer: 0,
            wantsToBuy: Math.random() < (0.45 + (curVending.eMoney ? 0.15 : 0) + (curVending.roulette ? 0.15 : 0)),
            desiredDrink: this.chooseDesiredDrink(curArea),
            bubble: null,
            bubbleTimer: 0
        });
    }

    chooseDesiredDrink(area) {
        // 気温と天候の影響
        const weather = this.currentWeather;
        let pool = [...area.preferredDrinks];

        if (weather.temp >= 30) {
            pool.push('water', 'cola');
        } else if (weather.temp <= 8) {
            pool.push('coffee', 'cornSoup', 'shiruko');
        }

        return pool[Math.floor(Math.random() * pool.length)];
    }

    updatePedestrians() {
        this.spawnTimer++;
        if (this.spawnTimer >= 70) {
            this.spawnTimer = 0;
            this.spawnPedestrian();
        }

        const vendingX = 270; // 自販機の購入立ち位置

        for (let i = this.pedestrians.length - 1; i >= 0; i--) {
            const p = this.pedestrians[i];

            if (p.bubbleTimer > 0) {
                p.bubbleTimer--;
                if (p.bubbleTimer <= 0) p.bubble = null;
            }

            if (p.state === 'walk') {
                p.x += p.speed;

                // 自販機前を通過する際に購入を試みる
                if (p.wantsToBuy && Math.abs(p.x - vendingX) < 20) {
                    p.state = 'buy';
                    p.stateTimer = 45;
                    p.bubble = DRINKS[p.desiredDrink].icon;
                    p.bubbleTimer = 60;
                    this.executePurchase(p);
                }

                // 画面外へ出たら消去
                if (p.x < -60 || p.x > this.canvas.width + 60) {
                    this.pedestrians.splice(i, 1);
                }
            } else if (p.state === 'buy') {
                p.stateTimer--;
                if (p.stateTimer <= 0) {
                    p.state = 'walk';
                    p.wantsToBuy = false;
                }
            }
        }
    }

    executePurchase(pedestrian) {
        const curVending = this.vendings[this.currentAreaIdx];
        const drinkId = pedestrian.desiredDrink;

        // 自販機内にこの商品があるスロットを探す
        const matchingSlots = curVending.slots.filter(s => s.drinkId === drinkId);

        if (matchingSlots.length === 0) {
            // 取り扱いなし
            pedestrian.bubble = '❓';
            return;
        }

        // 在庫のあるスロットを探す
        const availableSlot = matchingSlots.find(s => s.stock > 0);

        if (availableSlot) {
            // 購入成功！
            availableSlot.stock--;
            const price = availableSlot.price;
            this.funds += price;
            this.todaySales += price;
            this.stats.totalSold++;
            this.stats.bestSeller = drinkId;

            this.audio.playCoin();
            setTimeout(() => {
                this.audio.playButton();
                this.audio.playDrop();
                this.triggerDropAnimation(drinkId);
            }, 120);

            pedestrian.bubble = '❤️';
            this.happiness = Math.min(100, this.happiness + 0.1);
            this.showFloatingText(270, 360, `+¥${price}`, '#10b981');
            this.updateStatus();
        } else {
            // 売り切れ (SOLD OUT)
            this.audio.playSoldOut();
            pedestrian.bubble = '💢';
            this.stats.soldOutMisses++;
            this.happiness = Math.max(40, this.happiness - 1.2);
            this.showFloatingText(270, 360, 'SOLD OUT!', '#ef4444');
            this.updateStatus();
        }
    }

    triggerDropAnimation(drinkId) {
        this.droppedCan = {
            drinkId: drinkId,
            y: 400,
            timer: 30
        };
    }

    // --- メインループ ---
    gameLoop(timestamp) {
        const dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        this.updateTime(dt);
        this.updatePedestrians();
        this.updatePopups();
        this.render();

        requestAnimationFrame((t) => this.gameLoop(t));
    }

    updateTime(dt) {
        this.timeTick += dt;
        if (this.timeTick >= 1.5) {
            this.timeTick = 0;
            this.minute += 10;
            if (this.minute >= 60) {
                this.minute = 0;
                this.hour++;

                // 4時間ごとに天候がランダムにシフト
                if (this.hour % 4 === 0) {
                    this.currentWeather = this.weatherList[Math.floor(Math.random() * this.weatherList.length)];
                    this.dom.message.textContent = `天候が【${this.currentWeather.name}（${this.currentWeather.temp}℃）】に変わりました！需要の変化に注意しましょう。`;
                }

                if (this.hour >= 24) {
                    this.hour = 7;
                    this.todaySales = 0; // 新しい日のスタート
                }
            }
            this.updateStatus();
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

        if (this.droppedCan) {
            this.droppedCan.timer--;
            if (this.droppedCan.timer <= 0) {
                this.droppedCan = null;
            }
        }
    }

    // --- 描画エンジン ---
    render() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // 1. ストリート背景
        this.renderStreetBackground(ctx, w, h);

        // 2. 自販機本体
        this.renderVendingMachine(ctx);

        // 3. 通行人
        this.renderPedestrians(ctx);

        // 4. フローティングテキスト
        this.renderPopups(ctx);
    }

    renderStreetBackground(ctx, w, h) {
        // 空・ビル街遠景
        const skyGrad = ctx.createLinearGradient(0, 0, 0, 340);
        if (this.currentWeather.name === '猛暑') {
            skyGrad.addColorStop(0, '#0c4a6e');
            skyGrad.addColorStop(1, '#0284c7');
        } else if (this.currentWeather.name === '極寒') {
            skyGrad.addColorStop(0, '#1e1b4b');
            skyGrad.addColorStop(1, '#312e81');
        } else if (this.currentWeather.name === '雨天') {
            skyGrad.addColorStop(0, '#1e293b');
            skyGrad.addColorStop(1, '#475569');
        } else {
            skyGrad.addColorStop(0, '#0f172a');
            skyGrad.addColorStop(1, '#1e293b');
        }
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, 340);

        // 遠景のビル群
        ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
        ctx.fillRect(450, 120, 80, 220);
        ctx.fillRect(550, 80, 110, 260);
        ctx.fillRect(680, 140, 120, 200);

        // ビルの窓の明かり
        ctx.fillStyle = 'rgba(253, 224, 71, 0.4)';
        for (let bx = 560; bx < 650; bx += 20) {
            for (let by = 100; by < 320; by += 24) {
                if (Math.sin(bx + by) > 0) ctx.fillRect(bx, by, 8, 12);
            }
        }

        // 歩道と車道
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, 340, w, 180);

        // 歩道の舗装タイル線
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
        ctx.lineWidth = 1;
        for (let py = 360; py < h; py += 35) {
            ctx.beginPath();
            ctx.moveTo(0, py);
            ctx.lineTo(w, py);
            ctx.stroke();
        }

        // 街灯
        ctx.fillStyle = '#64748b';
        ctx.fillRect(720, 150, 8, 200);
        ctx.beginPath();
        ctx.arc(724, 150, 18, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.8)';
        ctx.fill();
    }

    renderVendingMachine(ctx) {
        const curVending = this.vendings[this.currentAreaIdx];

        ctx.save();
        const { x: mx, y: my, width: mw, height: mh, slots: slotLayout } = VENDING_LAYOUT;

        // --- 1. 自販機外枠ボディ ---
        ctx.beginPath();
        const bodyGrad = ctx.createLinearGradient(mx, my, mx + mw, my);
        bodyGrad.addColorStop(0, '#991b1b');
        bodyGrad.addColorStop(0.2, '#dc2626');
        bodyGrad.addColorStop(0.8, '#b91c1c');
        bodyGrad.addColorStop(1, '#7f1d1d');
        ctx.fillStyle = bodyGrad;
        ctx.roundRect(mx, my, mw, mh, 14);
        ctx.fill();

        ctx.beginPath();
        ctx.strokeStyle = '#450a0a';
        ctx.lineWidth = 4;
        ctx.roundRect(mx, my, mw, mh, 14);
        ctx.stroke();

        // 上部看板・イルミネーション帯
        ctx.beginPath();
        const headerGrad = ctx.createLinearGradient(mx + 18, my + 10, mx + mw - 18, my + 10);
        headerGrad.addColorStop(0, '#0f172a');
        headerGrad.addColorStop(0.5, '#1e293b');
        headerGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = headerGrad;
        ctx.roundRect(mx + 18, my + 10, mw - 36, 26, 6);
        ctx.fill();

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 12px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('★ COLD & HOT DRINKS ★', mx + mw / 2, my + 27);

        // --- 2. 正面メインパネル（アクリルディスプレイ窓） ---
        ctx.beginPath();
        ctx.fillStyle = '#0a0f1d';
        ctx.roundRect(mx + 18, my + 44, mw - 36, 304, 8);
        ctx.fill();

        ctx.beginPath();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.roundRect(mx + 18, my + 44, mw - 36, 304, 8);
        ctx.stroke();

        // --- 3. 9スロット（3x3）の描画 ---
        const { startX: slotStartX, startY: slotStartY, slotW, slotH, gapX, gapY } = slotLayout;

        curVending.slots.forEach((slot, idx) => {
            const row = Math.floor(idx / 3);
            const col = idx % 3;
            const sx = slotStartX + col * (slotW + gapX);
            const sy = slotStartY + row * (slotH + gapY);

            const drink = DRINKS[slot.drinkId] || DRINKS.water;
            const isSoldOut = slot.stock === 0;

            // スロット台座（商品ディスプレイ枠）
            ctx.beginPath();
            const slotGrad = ctx.createLinearGradient(sx, sy, sx, sy + slotH);
            slotGrad.addColorStop(0, '#1e293b');
            slotGrad.addColorStop(1, '#0f172a');
            ctx.fillStyle = slotGrad;
            ctx.roundRect(sx, sy, slotW, slotH, 6);
            ctx.fill();

            ctx.beginPath();
            ctx.strokeStyle = isSoldOut ? '#7f1d1d' : '#334155';
            ctx.lineWidth = 1.5;
            ctx.roundRect(sx, sy, slotW, slotH, 6);
            ctx.stroke();

            // ドリンク缶のグラフィック（左寄り配置）
            const canX = sx + 8;
            const canY = sy + 6;
            const canW = 28;
            const canH = 46;

            // 缶の影
            ctx.beginPath();
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.ellipse(canX + canW / 2, canY + canH, canW / 2, 3, 0, 0, Math.PI * 2);
            ctx.fill();

            // 缶本体
            ctx.beginPath();
            const canGrad = ctx.createLinearGradient(canX, canY, canX + canW, canY);
            canGrad.addColorStop(0, '#334155');
            canGrad.addColorStop(0.3, drink.color);
            canGrad.addColorStop(0.7, drink.color);
            canGrad.addColorStop(1, '#0f172a');
            ctx.fillStyle = canGrad;
            ctx.roundRect(canX, canY, canW, canH, 4);
            ctx.fill();

            // 缶の上部シルバーリム
            ctx.beginPath();
            ctx.fillStyle = '#94a3b8';
            ctx.roundRect(canX + 2, canY + 1, canW - 4, 3, 2);
            ctx.fill();

            // 缶の中央アイコン
            ctx.font = '16px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(drink.icon, canX + canW / 2, canY + canH / 2);

            // 右側：商品情報（短縮名・価格・在庫）
            const infoX = sx + 40;

            // 商品名
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText(drink.shortName || drink.name.slice(0, 5), infoX, sy + 7);

            // 価格表示
            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 12px "Space Mono", monospace';
            ctx.fillText(`¥${slot.price}`, infoX, sy + 21);

            // 在庫数ゲージ
            const cap = curVending.maxColCapacity || 15;
            const pct = Math.min(1, Math.max(0, slot.stock / cap));
            const barW = slotW - 48;
            const barH = 5;
            const barX = infoX;
            const barY = sy + 38;

            ctx.beginPath();
            ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
            ctx.roundRect(barX, barY, barW, barH, 2);
            ctx.fill();

            if (slot.stock > 0) {
                ctx.beginPath();
                ctx.fillStyle = pct < 0.25 ? '#f59e0b' : '#10b981';
                ctx.roundRect(barX, barY, Math.max(3, barW * pct), barH, 2);
                ctx.fill();
            }

            // 残り本数テキスト
            ctx.fillStyle = slot.stock === 0 ? '#ef4444' : '#94a3b8';
            ctx.font = '9px "Space Mono", monospace';
            ctx.fillText(`${slot.stock}本`, infoX, sy + 46);

            // HOT / COLD ボタン・プレート（下部）
            const btnX = sx + 4;
            const btnY = sy + slotH - 22;
            const btnW = slotW - 8;
            const btnH = 17;
            const isHot = slot.temp === 'hot';

            ctx.beginPath();
            if (isSoldOut) {
                // 売り切れ表示プレート
                ctx.fillStyle = '#991b1b';
                ctx.roundRect(btnX, btnY, btnW, btnH, 4);
                ctx.fill();

                ctx.beginPath();
                ctx.strokeStyle = '#ef4444';
                ctx.lineWidth = 1;
                ctx.roundRect(btnX, btnY, btnW, btnH, 4);
                ctx.stroke();

                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 10px "Space Mono", monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('売切 SOLD OUT', btnX + btnW / 2, btnY + btnH / 2);
            } else {
                // 通常HOT/COLDプレート
                const plateGrad = ctx.createLinearGradient(btnX, btnY, btnX, btnY + btnH);
                if (isHot) {
                    plateGrad.addColorStop(0, '#ef4444');
                    plateGrad.addColorStop(1, '#b91c1c');
                } else {
                    plateGrad.addColorStop(0, '#0284c7');
                    plateGrad.addColorStop(1, '#0369a1');
                }
                ctx.fillStyle = plateGrad;
                ctx.roundRect(btnX, btnY, btnW, btnH, 4);
                ctx.fill();

                ctx.beginPath();
                ctx.strokeStyle = isHot ? '#fca5a5' : '#7dd3fc';
                ctx.lineWidth = 1;
                ctx.roundRect(btnX, btnY, btnW, btnH, 4);
                ctx.stroke();

                // 点灯LEDランプ風
                ctx.beginPath();
                ctx.fillStyle = '#ffffff';
                ctx.arc(btnX + 10, btnY + btnH / 2, 2.5, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 10px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(isHot ? 'あたたか〜い ♨' : 'つめた〜い ❄', btnX + btnW / 2 + 4, btnY + btnH / 2);
            }
        });

        // アクリルガラスの反射光ハイライト（斜めの光沢線）
        ctx.save();
        ctx.beginPath();
        ctx.rect(mx + 18, my + 44, mw - 36, 304);
        ctx.clip();
        ctx.beginPath();
        const glassGrad = ctx.createLinearGradient(mx + 18, my + 44, mx + mw - 18, my + 348);
        glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
        glassGrad.addColorStop(0.3, 'rgba(255, 255, 255, 0.03)');
        glassGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0.1)');
        glassGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
        glassGrad.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
        ctx.fillStyle = glassGrad;
        ctx.fillRect(mx + 18, my + 44, mw - 36, 304);
        ctx.restore();

        // --- 4. 下部コイン返却口・各種装備・取り出し口 ---
        const dropY = my + 358;
        const dropH = 68;

        // コイン投入口 & 返却レバー（右側）
        ctx.beginPath();
        ctx.fillStyle = '#1e293b';
        ctx.roundRect(mx + mw - 70, dropY, 52, dropH, 4);
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // コイン口スリット
        ctx.beginPath();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(mx + mw - 52, dropY + 12, 16, 3);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '8px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText('COIN', mx + mw - 44, dropY + 18);

        // 電子マネータッチ部（アップグレード時）
        if (curVending.eMoney) {
            ctx.beginPath();
            ctx.fillStyle = '#0284c7';
            ctx.roundRect(mx + mw - 62, dropY + 36, 36, 22, 3);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 9px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('IC📱', mx + mw - 44, dropY + 47);
        }

        // 下部商品取り出し口（フラップ式）
        ctx.beginPath();
        ctx.fillStyle = '#090d16';
        ctx.roundRect(mx + 28, dropY, mw - 110, dropH, 6);
        ctx.fill();

        ctx.beginPath();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.roundRect(mx + 28, dropY, mw - 110, dropH, 6);
        ctx.stroke();

        // フラップ扉の取っ手
        ctx.beginPath();
        ctx.fillStyle = '#1e293b';
        ctx.roundRect(mx + 40, dropY + 8, mw - 134, 14, 3);
        ctx.fill();

        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('取り出し口 (PUSH)', mx + (mw - 110) / 2 + 28, dropY + 15);

        // 落ちてきた缶のアニメーション
        if (this.droppedCan) {
            const dropDrink = DRINKS[this.droppedCan.drinkId] || DRINKS.water;
            ctx.save();
            ctx.font = '28px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(dropDrink.icon, mx + (mw - 110) / 2 + 28, dropY + 44);
            ctx.restore();
        }

        ctx.restore();
    }

    renderPedestrians(ctx) {
        this.pedestrians.forEach(p => {
            ctx.save();
            // 影
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.beginPath();
            ctx.ellipse(p.x, p.y + 10, 10, 4, 0, 0, Math.PI * 2);
            ctx.fill();

            // 体
            let color = '#38bdf8';
            if (p.type === 'salaryman') color = '#334155';
            else if (p.type === 'student') color = '#10b981';
            else if (p.type === 'runner') color = '#f43f5e';

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(p.x, p.y - 8, 9, 0, Math.PI * 2);
            ctx.fill();

            // 頭
            ctx.fillStyle = '#fcd34d';
            ctx.beginPath();
            ctx.arc(p.x, p.y - 20, 6, 0, Math.PI * 2);
            ctx.fill();

            // 吹き出し
            if (p.bubble) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(p.x + 14, p.y - 36, 12, 0, Math.PI * 2);
                ctx.fill();
                ctx.font = '14px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(p.bubble, p.x + 14, p.y - 31);
            }

            ctx.restore();
        });
    }

    renderPopups(ctx) {
        this.popups.forEach(p => {
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.font = 'bold 15px "Space Mono", monospace';
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
            ctx.shadowBlur = 4;
            ctx.fillText(p.text, p.x, p.y);
            ctx.restore();
        });
    }
}

// 起動
window.addEventListener('DOMContentLoaded', () => {
    window.game = new MiniVending();
});
