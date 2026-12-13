/**
 * Mini Farm - Harvest Grove
 * 052 in Mini Games Collection
 */

// --- 音響システム ---
class FarmAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
        try {
            const saved = localStorage.getItem('mini-farm-muted');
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

    playWater() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.12;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1200, now);
        filter.Q.setValueAtTime(3, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    playPlant() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.08);

        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.1);
    }

    playHarvest() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        // スポンッ！と抜ける心地よいポップ音
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.13);
    }

    playCoin() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const notes = [987.77, 1318.51]; // B5, E6
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.07);

            gain.gain.setValueAtTime(0.2, now + idx * 0.07);
            gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.07 + 0.18);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now + idx * 0.07);
            osc.stop(now + idx * 0.07 + 0.2);
        });
    }

    playCrow() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(350, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.15);

        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.17);
    }

    toggleMute() {
        this.muted = !this.muted;
        try {
            localStorage.setItem('mini-farm-muted', JSON.stringify(this.muted));
        } catch (e) {}
        return this.muted;
    }
}

// --- 作物データ定義 ---
const CROPS = {
    turnip: {
        id: 'turnip',
        name: 'カブ',
        icon: '🥔',
        seedCost: 5,
        baseGrowTime: 5, // 秒
        sellPrice: 10,
        stages: ['🌰', '🌱', '🌿', '🥔']
    },
    carrot: {
        id: 'carrot',
        name: 'ニンジン',
        icon: '🥕',
        seedCost: 12,
        baseGrowTime: 9,
        sellPrice: 25,
        stages: ['🌰', '🌱', '🌿', '🥕']
    },
    tomato: {
        id: 'tomato',
        name: 'トマト',
        icon: '🍅',
        seedCost: 24,
        baseGrowTime: 14,
        sellPrice: 52,
        stages: ['🌰', '🌱', '🌼', '🍅']
    },
    corn: {
        id: 'corn',
        name: 'トウモロコシ',
        icon: '🌽',
        seedCost: 45,
        baseGrowTime: 20,
        sellPrice: 105,
        stages: ['🌰', '🌱', '🎋', '🌽']
    },
    strawberry: {
        id: 'strawberry',
        name: 'イチゴ',
        icon: '🍓',
        seedCost: 80,
        baseGrowTime: 28,
        sellPrice: 190,
        stages: ['🌰', '🌱', '🌸', '🍓']
    },
    pumpkin: {
        id: 'pumpkin',
        name: 'カボチャ',
        icon: '🎃',
        seedCost: 130,
        baseGrowTime: 38,
        sellPrice: 320,
        stages: ['🌰', '🌱', '🍃', '🎃']
    }
};

// --- 天候定義 ---
const WEATHERS = [
    { id: 'sunny', name: '☀️ 快晴', speed: 1.0, rain: false },
    { id: 'rain', name: '🌧️ 恵みの雨', speed: 1.0, rain: true },
    { id: 'cloudy', name: '⛅ 曇り', speed: 0.9, rain: false },
    { id: 'rainbow', name: '🌈 祝福の虹', speed: 1.8, rain: false }
];

// --- ランク定義 ---
const FARM_RANKS = [
    { minHarvest: 0, title: '🌱 開拓農民' },
    { minHarvest: 15, title: '🌾 新進気鋭の農家' },
    { minHarvest: 45, title: '🌽 熟練ファーマー' },
    { minHarvest: 100, title: '🏡 農園主 (Master)' },
    { minHarvest: 220, title: '👑 伝説の収穫王' }
];

// --- ゲームメインクラス ---
class FarmGame {
    constructor() {
        this.audio = new FarmAudio();
        this.gold = 50;
        this.totalHarvests = 0;
        this.selectedTool = 'water'; // 'water', 'harvest', または cropId ('turnip', etc.)
        this.weatherIndex = 0;

        // グリッドサイズ: 3 (3x3=9), 4 (4x4=16), 5 (5x5=25)
        this.gridSize = 3;

        // 畑タイル配列
        this.plots = [];

        // 収穫カゴの在庫: cropId -> count
        this.basket = {
            turnip: 0,
            carrot: 0,
            tomato: 0,
            corn: 0,
            strawberry: 0,
            pumpkin: 0
        };

        // 設備アップグレード
        this.upgrades = {
            expand: 0, // 0: 3x3, 1: 4x4, 2: 5x5
            sprinkler: 0, // 自動水やり
            scarecrow: 0, // カラス防止
            fertilizer: 0, // 成長加速 +25%
            truck: 0 // 出荷額 +20%
        };

        this.loadSave();
        this.ensurePlots();
        this.initUI();
        this.startLoops();
    }

    ensurePlots() {
        const total = this.gridSize * this.gridSize;
        while (this.plots.length < total) {
            this.plots.push({
                crop: null,
                growProgress: 0, // 0 to 1
                growTime: 0,
                isWet: false,
                wetTimer: 0,
                hasCrow: false,
                isGiant: false
            });
        }
        if (this.plots.length > total) {
            this.plots = this.plots.slice(0, total);
        }
    }

    loadSave() {
        try {
            const raw = localStorage.getItem('mini-farm-save');
            if (raw) {
                const data = JSON.parse(raw);
                if (typeof data.gold === 'number') this.gold = data.gold;
                if (typeof data.totalHarvests === 'number') this.totalHarvests = data.totalHarvests;
                if (data.upgrades) this.upgrades = Object.assign(this.upgrades, data.upgrades);
                if (data.basket) this.basket = Object.assign(this.basket, data.basket);
                if (this.upgrades.expand >= 2) this.gridSize = 5;
                else if (this.upgrades.expand >= 1) this.gridSize = 4;
                else this.gridSize = 3;
                if (data.plots && Array.isArray(data.plots)) {
                    this.plots = data.plots;
                }
            }
        } catch (e) {
            console.error('Failed to load farm save:', e);
        }
    }

    saveGame() {
        try {
            const data = {
                gold: this.gold,
                totalHarvests: this.totalHarvests,
                upgrades: this.upgrades,
                basket: this.basket,
                plots: this.plots
            };
            localStorage.setItem('mini-farm-save', JSON.stringify(data));
        } catch (e) {
            console.error('Failed to save farm:', e);
        }
    }

    resetGame() {
        if (!confirm('本当に農園の記録をリセットしますか？\n（作物の状態やゴールドが初期状態に戻ります）')) return;
        localStorage.removeItem('mini-farm-save');
        this.gold = 50;
        this.totalHarvests = 0;
        this.gridSize = 3;
        this.upgrades = { expand: 0, sprinkler: 0, scarecrow: 0, fertilizer: 0, truck: 0 };
        this.basket = { turnip: 0, carrot: 0, tomato: 0, corn: 0, strawberry: 0, pumpkin: 0 };
        this.plots = [];
        this.ensurePlots();
        this.selectedTool = 'water';
        this.saveGame();
        this.renderAll();
        this.setMessage('農園を初期化しました。新たな開拓をはじめましょう！');
    }

    initUI() {
        // サウンドボタン
        const soundBtn = document.getElementById('sound-btn');
        soundBtn.textContent = this.audio.muted ? '🔇' : '🔊';
        soundBtn.addEventListener('click', () => {
            const isMuted = this.audio.toggleMute();
            soundBtn.textContent = isMuted ? '🔇' : '🔊';
        });

        // リセットボタン
        document.getElementById('reset-button').addEventListener('click', () => this.resetGame());

        // 道具ボタン
        const toolWater = document.getElementById('tool-water');
        const toolHarvest = document.getElementById('tool-harvest');

        const selectTool = (tool) => {
            this.selectedTool = tool;
            toolWater.classList.toggle('active', tool === 'water');
            toolHarvest.classList.toggle('active', tool === 'harvest');
            document.querySelectorAll('.seed-card').forEach(c => {
                c.classList.toggle('active', c.getAttribute('data-crop') === tool);
            });
        };

        toolWater.addEventListener('click', () => selectTool('water'));
        toolHarvest.addEventListener('click', () => selectTool('harvest'));

        // 一括水やり＆一括収穫
        document.getElementById('water-all-btn').addEventListener('click', () => this.waterAll());
        document.getElementById('harvest-all-btn').addEventListener('click', () => this.harvestAll());

        // タブ切り替え（出荷 vs 強化）
        const tabShippingBtn = document.getElementById('tab-shipping-btn');
        const tabUpgradesBtn = document.getElementById('tab-upgrades-btn');
        const shippingContent = document.getElementById('shipping-content');
        const upgradesContent = document.getElementById('upgrades-content');

        tabShippingBtn.addEventListener('click', () => {
            tabShippingBtn.classList.add('active');
            tabUpgradesBtn.classList.remove('active');
            shippingContent.classList.add('active');
            upgradesContent.classList.remove('active');
        });

        tabUpgradesBtn.addEventListener('click', () => {
            tabUpgradesBtn.classList.add('active');
            tabShippingBtn.classList.remove('active');
            upgradesContent.classList.add('active');
            shippingContent.classList.remove('active');
            this.renderUpgrades();
        });

        // 一括出荷ボタン
        document.getElementById('ship-all-btn').addEventListener('click', () => this.shipAll());

        this.renderSeedsList();
        this.renderAll();
    }

    startLoops() {
        // ゲームTick (1秒ごと)
        setInterval(() => {
            this.tick();
        }, 1000);

        // 天候変化 (35秒ごと)
        setInterval(() => {
            this.changeWeather();
        }, 35000);

        // カラス襲来チェック (20秒ごと)
        setInterval(() => {
            this.crowCheck();
        }, 20000);

        // スプリンクラー作動 (8秒ごと)
        setInterval(() => {
            if (this.upgrades.sprinkler > 0) {
                this.runSprinkler();
            }
        }, 8000);
    }

    changeWeather() {
        this.weatherIndex = (this.weatherIndex + 1) % WEATHERS.length;
        const w = WEATHERS[this.weatherIndex];
        document.getElementById('weather-label').textContent = w.name;

        if (w.rain) {
            // 雨が降ったら全マスに水が行き届く
            this.plots.forEach(p => {
                p.isWet = true;
                p.wetTimer = 30; // 30秒潤う
            });
            this.setMessage('🌧️ 恵みの雨が降り出しました！全ての畑が潤います。', true);
            this.renderField();
        } else if (w.id === 'rainbow') {
            this.setMessage('🌈 祝福の虹が出ました！作物の成長速度が大幅にアップ！', true);
        }
    }

    crowCheck() {
        // カカシがある場合は飛来しない
        if (this.upgrades.scarecrow > 0) return;

        // 成長中の作物があるタイルをランダムに選んでカラスを止まらせる
        const grownPlots = this.plots.filter(p => p.crop && p.growProgress >= 0.5 && !p.hasCrow);
        if (grownPlots.length > 0 && Math.random() < 0.45) {
            const target = grownPlots[Math.floor(Math.random() * grownPlots.length)];
            target.hasCrow = true;
            this.audio.playCrow();
            this.setMessage('🐦 カラスが作物を狙ってやってきました！タップして追い払いましょう！', false);
            this.renderField();
        }
    }

    runSprinkler() {
        // スプリンクラーレベルに応じてランダムマスまたは全マスに散水
        let wateredCount = 0;
        this.plots.forEach(p => {
            if (!p.isWet && Math.random() < 0.4 + this.upgrades.sprinkler * 0.2) {
                p.isWet = true;
                p.wetTimer = 18;
                wateredCount++;
            }
        });
        if (wateredCount > 0) {
            this.renderField();
        }
    }

    tick() {
        const weather = WEATHERS[this.weatherIndex];
        let changed = false;

        this.plots.forEach(plot => {
            // 湿り気タイマー
            if (plot.wetTimer > 0) {
                plot.wetTimer--;
                if (plot.wetTimer <= 0) {
                    plot.isWet = false;
                    changed = true;
                }
            }

            // 成長処理
            if (plot.crop && plot.growProgress < 1 && !plot.hasCrow) {
                // 土が濡れているか雨天なら成長進行
                if (plot.isWet || weather.rain) {
                    let speedMult = weather.speed;
                    if (this.upgrades.fertilizer > 0) {
                        speedMult *= 1 + (this.upgrades.fertilizer * 0.25);
                    }
                    const step = (1 / plot.growTime) * speedMult;
                    plot.growProgress = Math.min(1, plot.growProgress + step);
                    changed = true;

                    // カボチャの巨大化判定 (収穫可能になった瞬間)
                    if (plot.crop === 'pumpkin' && plot.growProgress >= 1 && !plot.isGiant) {
                        const giantChance = 0.15 + (this.upgrades.fertilizer * 0.1);
                        if (Math.random() < giantChance) {
                            plot.isGiant = true;
                        }
                    }
                }
            }
        });

        if (changed) {
            this.renderField();
        }
    }

    setMessage(text, isGood = null) {
        const msgEl = document.getElementById('message');
        msgEl.textContent = text;
        if (isGood === true) {
            msgEl.style.borderColor = 'rgba(16, 185, 129, 0.6)';
            msgEl.style.color = '#6ee7b7';
        } else if (isGood === false) {
            msgEl.style.borderColor = 'rgba(239, 68, 68, 0.5)';
            msgEl.style.color = '#fca5a5';
        } else {
            msgEl.style.borderColor = 'rgba(16, 185, 129, 0.25)';
            msgEl.style.color = '#a7f3d0';
        }
    }

    getRank() {
        let title = FARM_RANKS[0].title;
        for (const r of FARM_RANKS) {
            if (this.totalHarvests >= r.minHarvest) {
                title = r.title;
            }
        }
        return title;
    }

    renderStats() {
        document.getElementById('gold-label').textContent = `💰 ${this.gold} G`;
        document.getElementById('harvest-label').textContent = `🧺 ${this.totalHarvests} 収穫`;
        document.getElementById('rank-label').textContent = this.getRank();
        document.getElementById('weather-label').textContent = WEATHERS[this.weatherIndex].name;

        // 所持金の変動に応じて設備強化ボタンの活性/非活性状態をリアルタイム更新
        this.renderUpgrades();
    }

    renderSeedsList() {
        const list = document.getElementById('seeds-list');
        list.innerHTML = '';

        Object.values(CROPS).forEach(crop => {
            const card = document.createElement('div');
            card.className = 'seed-card';
            card.setAttribute('data-crop', crop.id);
            if (this.selectedTool === crop.id) card.classList.add('active');

            card.innerHTML = `
                <div class="s-icon">${crop.icon}</div>
                <div class="seed-info">
                    <div class="seed-name">${crop.name}</div>
                    <div class="seed-meta">買: ${crop.seedCost}G | 育: ${crop.baseGrowTime}s</div>
                </div>
            `;

            card.addEventListener('click', () => {
                document.getElementById('tool-water').classList.remove('active');
                document.getElementById('tool-harvest').classList.remove('active');
                document.querySelectorAll('.seed-card').forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                this.selectedTool = crop.id;
            });

            list.appendChild(card);
        });
    }

    renderField() {
        const grid = document.getElementById('field-grid');
        grid.className = `field-grid size-${this.gridSize}`;
        grid.innerHTML = '';

        this.plots.forEach((plot, index) => {
            const tile = document.createElement('div');
            tile.className = 'plot-tile';
            if (plot.isWet) tile.classList.add('wet');
            if (plot.hasCrow) tile.classList.add('has-crow');

            if (plot.crop) {
                const cropDef = CROPS[plot.crop];
                const stageIdx = Math.min(3, Math.floor(plot.growProgress * 3.99));
                let icon = cropDef.stages[stageIdx];

                if (plot.growProgress >= 1) {
                    tile.classList.add('ready');
                    if (plot.isGiant) icon = '🎃✨';
                }

                tile.innerHTML = `
                    <div class="crop-icon">${icon}</div>
                    <div class="growth-bar">
                        <div class="growth-progress" style="width: ${plot.growProgress * 100}%"></div>
                    </div>
                `;
            } else {
                tile.innerHTML = `<span style="font-size: 0.8rem; color: rgba(255,255,255,0.25); font-family: monospace;">空き</span>`;
            }

            if (plot.hasCrow) {
                const crow = document.createElement('div');
                crow.className = 'crow-badge';
                crow.textContent = '🐦';
                tile.appendChild(crow);
            }

            tile.addEventListener('click', () => this.handlePlotClick(index));

            grid.appendChild(tile);
        });
    }

    handlePlotClick(index) {
        const plot = this.plots[index];

        // カラスがいたらタップで追い払う
        if (plot.hasCrow) {
            plot.hasCrow = false;
            this.audio.playCrow();
            this.setMessage('カラスを追い払いました！', true);
            this.renderField();
            return;
        }

        // ツールに応じた処理
        if (this.selectedTool === 'water') {
            if (!plot.isWet) {
                plot.isWet = true;
                plot.wetTimer = 20;
                this.audio.playWater();
                this.setMessage('水をあげました。土が潤って作物が育ちます！');
                this.renderField();
            }
        } else if (this.selectedTool === 'harvest') {
            if (plot.crop && plot.growProgress >= 1) {
                this.harvestPlot(index);
            } else if (plot.crop) {
                this.setMessage('この作物はまだ成長途中です。水をあげて見守りましょう。');
            }
        } else {
            // 種まき (CROPS のいずれか)
            const cropDef = CROPS[this.selectedTool];
            if (cropDef) {
                if (plot.crop) {
                    // 既に実っているなら収穫を優先
                    if (plot.growProgress >= 1) {
                        this.harvestPlot(index);
                    } else {
                        this.setMessage('この区画にはすでに作物が植えられています。');
                    }
                    return;
                }

                if (this.gold < cropDef.seedCost) {
                    this.setMessage(`ゴールドが足りません！（種代: ${cropDef.seedCost}G）`, false);
                    return;
                }

                this.gold -= cropDef.seedCost;
                plot.crop = cropDef.id;
                plot.growProgress = 0;
                plot.growTime = cropDef.baseGrowTime;
                plot.isGiant = false;

                this.audio.playPlant();
                this.setMessage(`『${cropDef.name}』の種をまきました (-${cropDef.seedCost}G)`);
                this.renderStats();
                this.renderField();
                this.saveGame();
            }
        }
    }

    harvestPlot(index) {
        const plot = this.plots[index];
        if (!plot.crop || plot.growProgress < 1) return;

        const cropId = plot.crop;
        const cropDef = CROPS[cropId];
        const isGiant = plot.isGiant;

        plot.crop = null;
        plot.growProgress = 0;
        plot.isGiant = false;

        this.basket[cropId] = (this.basket[cropId] || 0) + 1;
        this.totalHarvests++;

        this.audio.playHarvest();
        if (isGiant) {
            this.gold += 300; // 巨大ボーナス即金
            this.setMessage(`✨ 大豊作！『巨大カボチャ』を収穫しました！ (+300G ボーナス！)`, true);
        } else {
            this.setMessage(`『${cropDef.name}』を収穫してカゴに入れました！`, true);
        }

        this.renderStats();
        this.renderField();
        this.renderShipping();
        this.saveGame();
    }

    waterAll() {
        let count = 0;
        this.plots.forEach(p => {
            if (!p.isWet) {
                p.isWet = true;
                p.wetTimer = 22;
                count++;
            }
        });
        if (count > 0) {
            this.audio.playWater();
            this.setMessage(`畑のすべての区画に水やりを完了しました！`, true);
            this.renderField();
        } else {
            this.setMessage(`すべての畑はすでに充分潤っています。`);
        }
    }

    harvestAll() {
        let count = 0;
        this.plots.forEach((p, idx) => {
            if (p.crop && p.growProgress >= 1) {
                this.harvestPlot(idx);
                count++;
            }
        });
        if (count === 0) {
            this.setMessage('現在収穫できる作物はまだありません。');
        }
    }

    shipSingle(cropId) {
        const count = this.basket[cropId] || 0;
        if (count <= 0) return;

        const cropDef = CROPS[cropId];
        let pricePer = cropDef.sellPrice;
        if (this.upgrades.truck > 0) {
            pricePer = Math.floor(pricePer * (1 + this.upgrades.truck * 0.2));
        }

        const totalEarned = count * pricePer;
        this.gold += totalEarned;
        this.basket[cropId] = 0;

        this.audio.playCoin();
        this.setMessage(`『${cropDef.name}』を ${count} 個出荷し、+${totalEarned}G 獲得！`, true);

        this.renderStats();
        this.renderShipping();
        this.saveGame();
    }

    shipAll() {
        let totalEarned = 0;
        let totalItems = 0;

        Object.keys(this.basket).forEach(cropId => {
            const count = this.basket[cropId] || 0;
            if (count > 0) {
                const cropDef = CROPS[cropId];
                let pricePer = cropDef.sellPrice;
                if (this.upgrades.truck > 0) {
                    pricePer = Math.floor(pricePer * (1 + this.upgrades.truck * 0.2));
                }
                totalEarned += count * pricePer;
                totalItems += count;
                this.basket[cropId] = 0;
            }
        });

        if (totalItems > 0) {
            this.gold += totalEarned;
            this.audio.playCoin();
            this.setMessage(`📦 収穫した作物を一括出荷し、+${totalEarned}G を獲得しました！`, true);
            this.renderStats();
            this.renderShipping();
            this.saveGame();
        }
    }

    renderShipping() {
        const list = document.getElementById('shipping-list');
        list.innerHTML = '';

        let totalInBasket = 0;

        Object.values(CROPS).forEach(crop => {
            const count = this.basket[crop.id] || 0;
            totalInBasket += count;

            let pricePer = crop.sellPrice;
            if (this.upgrades.truck > 0) {
                pricePer = Math.floor(pricePer * (1 + this.upgrades.truck * 0.2));
            }

            const item = document.createElement('div');
            item.className = 'shipping-item';
            item.innerHTML = `
                <div class="s-item-info">
                    <span class="s-item-icon">${crop.icon}</span>
                    <span class="s-item-name">${crop.name}</span>
                    <span class="s-item-count">× ${count}</span>
                </div>
                <button class="ship-single-btn" ${count > 0 ? '' : 'disabled'}>
                    出荷 (+${count * pricePer}G)
                </button>
            `;

            if (count > 0) {
                item.querySelector('.ship-single-btn').addEventListener('click', () => {
                    this.shipSingle(crop.id);
                });
            }

            list.appendChild(item);
        });

        document.getElementById('ship-all-btn').disabled = (totalInBasket === 0);
    }

    buyUpgrade(type) {
        if (type === 'expand') {
            const cost = this.upgrades.expand === 0 ? 120 : 350;
            if (this.gold < cost) {
                this.setMessage('ゴールドが不足しています！', false);
                return;
            }
            this.gold -= cost;
            this.upgrades.expand++;
            this.gridSize = this.upgrades.expand === 1 ? 4 : 5;
            this.ensurePlots();
            this.audio.playCoin();
            this.setMessage(`🏡 畑を拡張しました！ (${this.gridSize}×${this.gridSize}マス)`, true);
        } else if (type === 'sprinkler') {
            const cost = 80 + this.upgrades.sprinkler * 90;
            if (this.gold < cost) {
                this.setMessage('ゴールドが不足しています！', false);
                return;
            }
            this.gold -= cost;
            this.upgrades.sprinkler++;
            this.audio.playCoin();
            this.setMessage(`💧 自動スプリンクラーを強化！(Lv.${this.upgrades.sprinkler})`, true);
        } else if (type === 'scarecrow') {
            const cost = 100;
            if (this.gold < cost) {
                this.setMessage('ゴールドが不足しています！', false);
                return;
            }
            this.gold -= cost;
            this.upgrades.scarecrow = 1;
            // 既存のカラスを追い払う
            this.plots.forEach(p => p.hasCrow = false);
            this.audio.playCoin();
            this.setMessage(`🌾 カカシを設置しました！もうカラスはやってきません。`, true);
        } else if (type === 'fertilizer') {
            const cost = 110 + this.upgrades.fertilizer * 120;
            if (this.gold < cost) {
                this.setMessage('ゴールドが不足しています！', false);
                return;
            }
            this.gold -= cost;
            this.upgrades.fertilizer++;
            this.audio.playCoin();
            this.setMessage(`✨ 高級肥料を導入！(Lv.${this.upgrades.fertilizer}) 成長速度UP！`, true);
        } else if (type === 'truck') {
            const cost = 150 + this.upgrades.truck * 150;
            if (this.gold < cost) {
                this.setMessage('ゴールドが不足しています！', false);
                return;
            }
            this.gold -= cost;
            this.upgrades.truck++;
            this.audio.playCoin();
            this.setMessage(`🚚 大型出荷トラックを強化！(Lv.${this.upgrades.truck}) 出荷売上UP！`, true);
        }

        this.renderStats();
        this.renderField();
        this.renderUpgrades();
        this.renderShipping();
        this.saveGame();
    }

    renderUpgrades() {
        const list = document.getElementById('upgrades-list');
        list.innerHTML = '';

        const expandCost = this.upgrades.expand === 0 ? 120 : (this.upgrades.expand === 1 ? 350 : null);
        const sprinklerCost = 80 + this.upgrades.sprinkler * 90;
        const fertilizerCost = 110 + this.upgrades.fertilizer * 120;
        const truckCost = 150 + this.upgrades.truck * 150;

        const data = [
            {
                type: 'expand',
                icon: '🚜',
                title: this.upgrades.expand >= 2 ? '畑拡張 (最大)' : `農地拡張 (${this.gridSize + 1}×${this.gridSize + 1}マス)`,
                desc: '栽培できる区画を増やします。',
                cost: expandCost,
                canBuy: expandCost !== null && this.gold >= expandCost,
                isMax: expandCost === null
            },
            {
                type: 'sprinkler',
                icon: '💧',
                title: `自動スプリンクラー Lv.${this.upgrades.sprinkler}`,
                desc: '一定間隔で畑に自動散水します。',
                cost: sprinklerCost,
                canBuy: this.gold >= sprinklerCost,
                isMax: false
            },
            {
                type: 'scarecrow',
                icon: '🌾',
                title: this.upgrades.scarecrow > 0 ? 'カカシ (設置済み)' : '守護のカカシ',
                desc: '作物を荒らす害鳥（カラス）を完全に撃退します。',
                cost: this.upgrades.scarecrow > 0 ? null : 100,
                canBuy: this.upgrades.scarecrow === 0 && this.gold >= 100,
                isMax: this.upgrades.scarecrow > 0
            },
            {
                type: 'fertilizer',
                icon: '✨',
                title: `黄金の高級肥料 Lv.${this.upgrades.fertilizer}`,
                desc: '作物の成長速度+25%＆変異確率UP。',
                cost: fertilizerCost,
                canBuy: this.gold >= fertilizerCost,
                isMax: false
            },
            {
                type: 'truck',
                icon: '🚚',
                title: `大型出荷トラック Lv.${this.upgrades.truck}`,
                desc: '野菜の出荷売却価格を+20%底上げします。',
                cost: truckCost,
                canBuy: this.gold >= truckCost,
                isMax: false
            }
        ];

        data.forEach(up => {
            const card = document.createElement('div');
            card.className = 'upgrade-card';
            card.innerHTML = `
                <div class="upgrade-icon">${up.icon}</div>
                <div class="upgrade-info">
                    <h3 class="upgrade-title">${up.title}</h3>
                    <p class="upgrade-desc">${up.desc}</p>
                </div>
                <button class="upgrade-btn" ${up.canBuy ? '' : 'disabled'}>
                    ${up.isMax ? '完了' : `💰 ${up.cost}G`}
                </button>
            `;

            if (up.canBuy) {
                card.querySelector('.upgrade-btn').addEventListener('click', () => {
                    this.buyUpgrade(up.type);
                });
            }

            list.appendChild(card);
        });
    }

    renderAll() {
        this.renderStats();
        this.renderField();
        this.renderShipping();
        this.renderUpgrades();
    }
}

// 起動
window.addEventListener('DOMContentLoaded', () => {
    new FarmGame();
});
