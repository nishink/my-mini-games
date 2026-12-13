/**
 * Mini Alchemy - Atelier Forge
 * 051 in Mini Games Collection
 */

// --- 音響システム ---
class AlchemyAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
        try {
            const saved = localStorage.getItem('mini-alchemy-muted');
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

    playClink() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1400, now + 0.08);

        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.1);
    }

    playBubble() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        const startFreq = 300 + Math.random() * 200;
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(startFreq + 250, now + 0.07);

        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.08);
    }

    playTransmute() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        // 魔法の調合スイープ音
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.25);

        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.36);
    }

    playNewDiscovery() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.08);

            gain.gain.setValueAtTime(0.2, now + idx * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.3);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now + idx * 0.08);
            osc.stop(now + idx * 0.08 + 0.32);
        });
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

    playFail() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.22);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.26);
    }

    playVictory() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        // 壮大な勝利ファンファーレ
        const melody = [
            { f: 523.25, d: 0.15 }, // C5
            { f: 659.25, d: 0.15 }, // E5
            { f: 783.99, d: 0.15 }, // G5
            { f: 1046.50, d: 0.4 }, // C6
            { f: 880.00, d: 0.2 },  // A5
            { f: 1046.50, d: 0.6 }  // C6
        ];
        let t = now;
        melody.forEach(m => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(m.f, t);
            gain.gain.setValueAtTime(0.25, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + m.d);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + m.d + 0.05);
            t += m.d;
        });
    }

    toggleMute() {
        this.muted = !this.muted;
        try {
            localStorage.setItem('mini-alchemy-muted', JSON.stringify(this.muted));
        } catch (e) {}
        return this.muted;
    }
}

// --- 素材データ＆レシピ定義 ---
const CATEGORIES = {
    element: '元素',
    nature: '自然',
    material: '物質',
    crafted: '工芸',
    mystic: '神秘'
};

const ELEMENTS = {
    // 四大元素 (基本)
    fire: { id: 'fire', name: '火', icon: '🔥', cat: 'element', desc: '熱く燃え盛る原初の力。' },
    water: { id: 'water', name: '水', icon: '💧', cat: 'element', desc: '全ての生命の源となる清らかな液体。' },
    air: { id: 'air', name: '風', icon: '💨', cat: 'element', desc: '大気と風の自由な息吹。' },
    earth: { id: 'earth', name: '土', icon: '🌱', cat: 'element', desc: '大地と大いなる大地の恵み。' },

    // 自然・天候
    steam: { id: 'steam', name: '蒸気', icon: '♨️', cat: 'nature', desc: '水と火が出会い生まれた気体。' },
    mud: { id: 'mud', name: '泥', icon: '🪵', cat: 'nature', desc: '水を含んだ柔らかな土。' },
    lava: { id: 'lava', name: '溶岩', icon: '🌋', cat: 'nature', desc: '灼熱に融解した岩石。' },
    rain: { id: 'rain', name: '雨', icon: '🌧️', cat: 'nature', desc: '空から降り注ぐ恵みの滴。' },
    sand: { id: 'sand', name: '砂', icon: '🌪️', cat: 'nature', desc: '風によって細かく削られた大地の粒子。' },
    energy: { id: 'energy', name: 'エネルギー', icon: '⚡', cat: 'nature', desc: '火と風が擦れ合って生まれた純粋な力。' },
    plant: { id: 'plant', name: '植物', icon: '🌿', cat: 'nature', desc: '大地の養分と雨で芽生えた命。' },
    stone: { id: 'stone', name: '石', icon: '🪨', cat: 'nature', desc: '冷え固まった頑丈な鉱石。' },
    ice: { id: 'ice', name: '氷', icon: '🧊', cat: 'nature', desc: '凍てついた水。冷徹な硬度を持つ。' },
    storm: { id: 'storm', name: '嵐', icon: '🌩️', cat: 'nature', desc: 'エネルギーと雨が交錯する激しい気象。' },
    charcoal: { id: 'charcoal', name: '炭', icon: '🪵', cat: 'nature', desc: '植物が火に燻されてできた燃料。' },

    // 物質・鉱物
    glass: { id: 'glass', name: 'ガラス', icon: '🪟', cat: 'material', desc: '砂を高温で熱して透き通らせた物質。' },
    metal: { id: 'metal', name: '金属', icon: '🪙', cat: 'material', desc: '石から製錬された光沢ある素材。' },
    brick: { id: 'brick', name: 'レンガ', icon: '🧱', cat: 'material', desc: '泥を火で焼き固めた建材。' },
    crystal: { id: 'crystal', name: '水晶', icon: '🔮', cat: 'material', desc: '大地の圧とエネルギーが凝縮した輝石。' },
    steel: { id: 'steel', name: '鋼鉄', icon: '🔩', cat: 'material', desc: '金属と炭を鍛え上げた強靭な合金。' },
    gunpowder: { id: 'gunpowder', name: '火薬', icon: '💥', cat: 'material', desc: '炭とエネルギーからなる爆発性の粉末。' },
    gold: { id: 'gold', name: '黄金', icon: '💰', cat: 'material', desc: '金属と太陽の魔力が結実した貴金属。' },
    electricity: { id: 'electricity', name: '電気', icon: '🔌', cat: 'material', desc: '金属を流れるエネルギーの奔流。' },

    // 工芸・道具・ポーション
    herb: { id: 'herb', name: '薬草液', icon: '🍵', cat: 'crafted', desc: '植物を水で煮出した癒やしのエキス。' },
    tool: { id: 'tool', name: '道具', icon: '🔨', cat: 'crafted', desc: '金属と石から作られた創造の器具。' },
    wood: { id: 'wood', name: '木材', icon: '🪵', cat: 'crafted', desc: '道具で植物を加工した加工材。' },
    torch: { id: 'torch', name: '松明', icon: '🕯️', cat: 'crafted', desc: '木材に火を灯した夜道の明かり。' },
    sword: { id: 'sword', name: '剣', icon: '⚔️', cat: 'crafted', desc: '鍛冶によって研ぎ澄まされた刃。' },
    shield: { id: 'shield', name: '盾', icon: '🛡️', cat: 'crafted', desc: '鋼鉄と木材で作られた防具。' },
    potion: { id: 'potion', name: '癒しの薬', icon: '🧪', cat: 'crafted', desc: 'ガラス瓶に薬草液を詰めたポーション。' },
    hourglass: { id: 'hourglass', name: '砂時計', icon: '⏳', cat: 'crafted', desc: 'ガラスと砂で時の流れを刻む器具。' },
    machine: { id: 'machine', name: '機械', icon: '⚙️', cat: 'crafted', desc: '道具と電気で動く精巧な装置。' },
    paper: { id: 'paper', name: '羊皮紙', icon: '📜', cat: 'crafted', desc: '木材を薄く梳いて作った紙。' },
    light: { id: 'light', name: '魔導ランプ', icon: '💡', cat: 'crafted', desc: 'ガラスの中に電気を閉じ込めた照明。' },

    // 神秘・魔術・生命
    microbe: { id: 'microbe', name: '微生物', icon: '🦠', cat: 'mystic', desc: '泥とエネルギーから芽生えた極小の生命。' },
    fish: { id: 'fish', name: '魚', icon: '🐟', cat: 'mystic', desc: '水中で育まれた生命体。' },
    mana: { id: 'mana', name: 'マナの霊水', icon: '✨', cat: 'mystic', desc: '水晶の魔力を水に溶かし込んだ霊液。' },
    spellbook: { id: 'spellbook', name: '魔導書', icon: '📖', cat: 'mystic', desc: '紙にマナで古代呪文を記した書物。' },
    golem: { id: 'golem', name: 'ゴーレム', icon: '🗿', cat: 'mystic', desc: '石にマナを吹き込んだ動く石像。' },
    homunculus: { id: 'homunculus', name: 'ホムンクルス', icon: '🧬', cat: 'mystic', desc: '生命とマナから人工的に創造された命。' },
    dragon: { id: 'dragon', name: '幻獣ドラゴン', icon: '🐉', cat: 'mystic', desc: '火と生命の究極の進化形。' },
    elixir: { id: 'elixir', name: '万病の秘薬', icon: '🍶', cat: 'mystic', desc: '黄金と癒しの薬が昇華した神薬。' },
    philosopher: { id: 'philosopher', name: '賢者の石', icon: '💎', cat: 'mystic', desc: '錬金術の究極点。万物を変成させる奇跡の宝玉。' }
};

// 合成レシピリスト (a, b -> result)
const RAW_RECIPES = [
    // 元素同士
    ['fire', 'water', 'steam'],
    ['water', 'earth', 'mud'],
    ['fire', 'earth', 'lava'],
    ['air', 'water', 'rain'],
    ['air', 'earth', 'sand'],
    ['fire', 'air', 'energy'],

    // 自然・天候
    ['earth', 'rain', 'plant'],
    ['lava', 'water', 'stone'],
    ['rain', 'air', 'ice'],
    ['rain', 'energy', 'storm'],
    ['plant', 'fire', 'charcoal'],

    // 物質・鉱物
    ['sand', 'fire', 'glass'],
    ['stone', 'fire', 'metal'],
    ['mud', 'fire', 'brick'],
    ['stone', 'energy', 'crystal'],
    ['metal', 'charcoal', 'steel'],
    ['charcoal', 'energy', 'gunpowder'],
    ['metal', 'energy', 'electricity'],
    ['metal', 'fire', 'gold'],

    // 工芸・道具・ポーション
    ['plant', 'water', 'herb'],
    ['metal', 'stone', 'tool'],
    ['tool', 'plant', 'wood'],
    ['wood', 'fire', 'torch'],
    ['steel', 'fire', 'sword'],
    ['steel', 'wood', 'shield'],
    ['glass', 'herb', 'potion'],
    ['glass', 'sand', 'hourglass'],
    ['tool', 'electricity', 'machine'],
    ['wood', 'tool', 'paper'],
    ['glass', 'electricity', 'light'],

    // 神秘・魔術・生命
    ['mud', 'energy', 'microbe'],
    ['microbe', 'water', 'fish'],
    ['crystal', 'water', 'mana'],
    ['paper', 'mana', 'spellbook'],
    ['stone', 'mana', 'golem'],
    ['microbe', 'mana', 'homunculus'],
    ['fish', 'fire', 'dragon'],
    ['gold', 'potion', 'elixir'],
    ['elixir', 'crystal', 'philosopher']
];

// レシピハッシュマップの構築: 'a+b' -> result
const RECIPE_MAP = new Map();
const DISCOVERY_RECIPES = new Map(); // result -> [a, b]

RAW_RECIPES.forEach(([a, b, result]) => {
    const key1 = `${a}+${b}`;
    const key2 = `${b}+${a}`;
    RECIPE_MAP.set(key1, result);
    RECIPE_MAP.set(key2, result);
    if (!DISCOVERY_RECIPES.has(result)) {
        DISCOVERY_RECIPES.set(result, [a, b]);
    }
});

// --- 依頼候補テンプレート ---
const ORDER_TEMPLATES = [
    { client: '村の薬師', item: 'potion', reward: 35, rep: 12, desc: '怪我人を手当てするための癒しの薬が必要です。' },
    { client: '見習い剣士', item: 'sword', reward: 40, rep: 15, desc: '冒険に出るための頑丈な剣を打ってほしい！' },
    { client: '大工の親方', item: 'wood', reward: 20, rep: 8, desc: '新しい工房の増築のために良質な木材を頼む。' },
    { client: '炭鉱夫', item: 'torch', reward: 18, rep: 6, desc: '地下深くの坑道を照らす明るい松明が要るんだ。' },
    { client: '城塞の衛兵', item: 'shield', reward: 45, rep: 16, desc: 'モンスターの襲来に備え、強固な盾を納品せよ。' },
    { client: '旅の学者', item: 'hourglass', reward: 30, rep: 10, desc: '天体観測と実験のための砂時計を探しています。' },
    { client: '王宮魔術師', item: 'mana', reward: 55, rep: 20, desc: '儀式に使用する純度の高いマナの霊水を所望する。' },
    { client: '図書館長', item: 'spellbook', reward: 60, rep: 22, desc: '失われた秘術を書き残すための魔導書が必要です。' },
    { client: '発明家', item: 'machine', reward: 50, rep: 18, desc: '新しいからくり装置を作るための精巧な機械を！' },
    { client: '富豪の商人', item: 'gold', reward: 70, rep: 25, desc: '見事な輝きを放つ黄金を高く買い取ろう。' },
    { client: '農園主', item: 'plant', reward: 15, rep: 5, desc: '新しい畑に植えるための元気な植物を分けてくれ。' },
    { client: '石工ギルド', item: 'brick', reward: 22, rep: 7, desc: '街の防壁の補修に使う耐熱レンガが必要です。' },
    { client: '鉱山長', item: 'steel', reward: 38, rep: 14, desc: '採掘道具を補強するための鋼鉄を納品してくれ。' },
    { client: '夜警隊長', item: 'light', reward: 48, rep: 16, desc: '雨風でも消えない魔導ランプを配備したい。' },
    { client: '貴族の令嬢', item: 'crystal', reward: 42, rep: 15, desc: 'ドレスを飾る清らかな水晶を求めております。' },
    { client: '王宮侍医', item: 'elixir', reward: 120, rep: 40, desc: '王の病を治すための伝説の万病の秘薬を頼む…！' }
];

// --- 称号・ランク ---
const RANKS = [
    { threshold: 0, title: '🌱 見習い' },
    { threshold: 50, title: '🌿 一人前' },
    { threshold: 140, title: '🔮 熟練錬金術師' },
    { threshold: 280, title: '⭐ 工房マスター' },
    { threshold: 500, title: '👑 伝説の大錬金術師' }
];

// --- 錬金釜の描画エンジン ---
class CauldronVisualizer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.bubbles = [];
        this.particles = [];
        this.liquidColor = { r: 16, g: 185, b: 129 }; // エメラルド
        this.targetColor = { r: 16, g: 185, b: 129 };
        this.wavePhase = 0;
        this.animatingTransmute = 0; // 調合演出タイマー

        // 気泡初期化
        for (let i = 0; i < 20; i++) {
            this.bubbles.push({
                x: 120 + Math.random() * 100,
                y: 130 + Math.random() * 40,
                radius: 2 + Math.random() * 5,
                speed: 0.6 + Math.random() * 1.2,
                opacity: 0.3 + Math.random() * 0.6
            });
        }
    }

    setLiquidColor(r, g, b) {
        this.targetColor = { r, g, b };
    }

    startTransmuteAnim() {
        this.animatingTransmute = 45; // 約0.75秒
        // 調合用スパークパーティクルを生成
        for (let i = 0; i < 35; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 30 + Math.random() * 50;
            this.particles.push({
                x: 170 + Math.cos(angle) * dist,
                y: 130 + Math.sin(angle) * dist * 0.4,
                vx: -Math.cos(angle) * (1.5 + Math.random() * 2),
                vy: -Math.sin(angle) * (1.5 + Math.random() * 2) - 1,
                life: 30 + Math.random() * 20,
                maxLife: 50,
                color: Math.random() > 0.4 ? '#facc15' : '#38bdf8',
                size: 2 + Math.random() * 3
            });
        }
    }

    spawnSteam(x, y) {
        this.particles.push({
            x: x || (150 + (Math.random() - 0.5) * 60),
            y: y || 110,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -1 - Math.random() * 1.2,
            life: 40 + Math.random() * 25,
            maxLife: 65,
            color: 'rgba(255, 255, 255, 0.4)',
            size: 4 + Math.random() * 6
        });
    }

    update() {
        this.wavePhase += 0.05;

        // リキッドカラーのスムーズ補間
        this.liquidColor.r += (this.targetColor.r - this.liquidColor.r) * 0.05;
        this.liquidColor.g += (this.targetColor.g - this.liquidColor.g) * 0.05;
        this.liquidColor.b += (this.targetColor.b - this.liquidColor.b) * 0.05;

        // 気泡更新
        this.bubbles.forEach(b => {
            b.y -= b.speed;
            b.x += Math.sin(this.wavePhase + b.y * 0.05) * 0.4;
            if (b.y < 118) {
                b.y = 150 + Math.random() * 20;
                b.x = 125 + Math.random() * 90;
                if (Math.random() < 0.3) this.spawnSteam(b.x, 115);
            }
        });

        // 煙・スパーク更新
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
            p.size *= 0.98;
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }

        if (this.animatingTransmute > 0) {
            this.animatingTransmute--;
        }

        // 定期的な蒸気
        if (Math.random() < 0.2) {
            this.spawnSteam();
        }
    }

    draw() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        const cx = w / 2; // 170
        const cy = 135;

        // 1. 釜の脚部と台座
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(cx - 75, cy + 30);
        ctx.lineTo(cx - 90, cy + 68);
        ctx.lineTo(cx - 70, cy + 68);
        ctx.lineTo(cx - 60, cy + 35);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(cx + 75, cy + 30);
        ctx.lineTo(cx + 90, cy + 68);
        ctx.lineTo(cx + 70, cy + 68);
        ctx.lineTo(cx + 60, cy + 35);
        ctx.fill();

        // 2. 下部の燃える炎 / 魔力
        const flameGrad = ctx.createRadialGradient(cx, cy + 65, 5, cx, cy + 65, 50);
        flameGrad.addColorStop(0, 'rgba(245, 158, 11, 0.7)');
        flameGrad.addColorStop(0.5, 'rgba(239, 68, 68, 0.4)');
        flameGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.arc(cx, cy + 65, 45 + Math.sin(this.wavePhase * 3) * 4, 0, Math.PI * 2);
        ctx.fill();

        // 3. 釜の外殻 (Cauldron Body)
        ctx.save();
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.arc(cx, cy + 20, 85, 0, Math.PI, false);
        ctx.lineTo(cx - 85, cy);
        ctx.ellipse(cx, cy, 85, 24, 0, Math.PI, 0, true);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 釜のリブ・ハイライト
        const metalGrad = ctx.createLinearGradient(cx - 85, cy, cx + 85, cy);
        metalGrad.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
        metalGrad.addColorStop(0.3, 'rgba(255, 255, 255, 0.15)');
        metalGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0.4)');
        metalGrad.addColorStop(1, 'rgba(255, 255, 255, 0.05)');
        ctx.fillStyle = metalGrad;
        ctx.fill();
        ctx.restore();

        // 4. 釜の縁 (Rim)
        ctx.save();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(cx, cy - 8, 76, 20, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 5. 釜の内側の液体 (Liquid)
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy - 6, 72, 18, 0, 0, Math.PI * 2);
        ctx.clip();

        const cr = Math.floor(this.liquidColor.r);
        const cg = Math.floor(this.liquidColor.g);
        const cb = Math.floor(this.liquidColor.b);
        const liqGrad = ctx.createRadialGradient(cx, cy - 6, 10, cx, cy - 6, 70);
        liqGrad.addColorStop(0, `rgba(${cr + 40}, ${cg + 40}, ${cb + 40}, 0.95)`);
        liqGrad.addColorStop(0.7, `rgba(${cr}, ${cg}, ${cb}, 0.85)`);
        liqGrad.addColorStop(1, `rgba(${Math.max(0, cr - 40)}, ${Math.max(0, cg - 40)}, ${Math.max(0, cb - 40)}, 0.9)`);

        ctx.fillStyle = liqGrad;
        ctx.fillRect(cx - 80, cy - 30, 160, 60);

        // ぐつぐつ波紋
        ctx.fillStyle = `rgba(255, 255, 255, 0.25)`;
        ctx.beginPath();
        for (let x = cx - 72; x <= cx + 72; x += 4) {
            const dy = Math.sin(this.wavePhase * 2 + x * 0.1) * 2.5;
            if (x === cx - 72) ctx.moveTo(x, cy - 6 + dy);
            else ctx.lineTo(x, cy - 6 + dy);
        }
        ctx.lineTo(cx + 72, cy + 30);
        ctx.lineTo(cx - 72, cy + 30);
        ctx.closePath();
        ctx.fill();

        // 気泡
        this.bubbles.forEach(b => {
            ctx.fillStyle = `rgba(255, 255, 255, ${b.opacity})`;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.restore();

        // 6. パーティクル (蒸気・スパーク)
        this.particles.forEach(p => {
            const alpha = p.life / p.maxLife;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // 7. 調合時の魔法陣エフェクト
        if (this.animatingTransmute > 0) {
            ctx.save();
            const prog = 1 - (this.animatingTransmute / 45);
            ctx.translate(cx, cy - 8);
            ctx.rotate(this.wavePhase * 4);
            ctx.strokeStyle = `rgba(245, 158, 11, ${1 - prog})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(0, 0, 60 * prog, 16 * prog, 0, 0, Math.PI * 2);
            ctx.stroke();

            ctx.rotate(Math.PI / 4);
            ctx.strokeStyle = `rgba(16, 185, 129, ${1 - prog})`;
            ctx.beginPath();
            ctx.ellipse(0, 0, 50 * prog, 13 * prog, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
    }
}

// --- ゲームメイン管理クラス ---
class AlchemyGame {
    constructor() {
        this.audio = new AlchemyAudio();
        this.discovered = new Set(['fire', 'water', 'air', 'earth']);
        this.discoveredRecipes = []; // 既知の合成履歴: { a, b, result }
        this.gold = 10;
        this.reputation = 0;
        this.activeFilter = 'all';

        // スロット選択
        this.slot1 = null;
        this.slot2 = null;

        // 工房強化
        this.upgrades = {
            hint: 0,
            extractor: 0,
            catalyst: 0,
            board: 0
        };

        // 依頼リスト
        this.orders = [];

        // キャンバス初期化
        const canvas = document.getElementById('cauldron-canvas');
        this.visualizer = new CauldronVisualizer(canvas);

        // ロード
        this.loadSave();

        // 依頼がなければ初期生成
        const maxOrders = 3 + this.upgrades.board;
        while (this.orders.length < maxOrders) {
            this.addNewOrder();
        }

        this.initUI();
        this.startLoop();
        this.startTimers();
    }

    loadSave() {
        try {
            const raw = localStorage.getItem('mini-alchemy-save');
            if (raw) {
                const data = JSON.parse(raw);
                if (data.discovered && Array.isArray(data.discovered)) {
                    this.discovered = new Set(data.discovered);
                }
                if (typeof data.gold === 'number') this.gold = data.gold;
                if (typeof data.reputation === 'number') this.reputation = data.reputation;
                if (data.upgrades) this.upgrades = Object.assign(this.upgrades, data.upgrades);
                if (data.discoveredRecipes) this.discoveredRecipes = data.discoveredRecipes;
                if (data.orders && Array.isArray(data.orders)) this.orders = data.orders;
            }
        } catch (e) {
            console.error('Failed to load save:', e);
        }
    }

    saveGame() {
        try {
            const data = {
                discovered: Array.from(this.discovered),
                discoveredRecipes: this.discoveredRecipes,
                gold: this.gold,
                reputation: this.reputation,
                upgrades: this.upgrades,
                orders: this.orders
            };
            localStorage.setItem('mini-alchemy-save', JSON.stringify(data));
        } catch (e) {
            console.error('Failed to save game:', e);
        }
    }

    resetGame() {
        if (!confirm('本当に工房の記録を初期化しますか？\n（発見した素材やゴールドが初期状態に戻ります）')) return;
        localStorage.removeItem('mini-alchemy-save');
        this.discovered = new Set(['fire', 'water', 'air', 'earth']);
        this.discoveredRecipes = [];
        this.gold = 10;
        this.reputation = 0;
        this.upgrades = { hint: 0, extractor: 0, catalyst: 0, board: 0 };
        this.slot1 = null;
        this.slot2 = null;
        this.orders = [];
        const maxOrders = 3;
        while (this.orders.length < maxOrders) {
            this.addNewOrder();
        }
        this.saveGame();
        this.renderAll();
        this.setMessage('工房の記録を初期化しました。新たな調合をはじめましょう！');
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

        // カテゴリ切り替え
        const catBtns = document.querySelectorAll('.cat-btn');
        catBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                catBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.activeFilter = btn.getAttribute('data-cat');
                this.renderMaterials();
            });
        });

        // スロットクリックで解除
        document.getElementById('slot-1').addEventListener('click', () => {
            if (this.slot1) {
                this.audio.playClink();
                this.slot1 = null;
                this.updateSlots();
            }
        });
        document.getElementById('slot-2').addEventListener('click', () => {
            if (this.slot2) {
                this.audio.playClink();
                this.slot2 = null;
                this.updateSlots();
            }
        });

        // 調合ボタン & クリアボタン
        document.getElementById('clear-btn').addEventListener('click', () => {
            this.slot1 = null;
            this.slot2 = null;
            this.audio.playClink();
            this.updateSlots();
            this.setMessage('スロットをクリアしました。');
        });

        document.getElementById('transmute-btn').addEventListener('click', () => {
            this.transmute();
        });

        // タブ切り替え（依頼 vs 強化）
        const tabOrdersBtn = document.getElementById('tab-orders-btn');
        const tabUpgradesBtn = document.getElementById('tab-upgrades-btn');
        const ordersContent = document.getElementById('orders-content');
        const upgradesContent = document.getElementById('upgrades-content');

        tabOrdersBtn.addEventListener('click', () => {
            tabOrdersBtn.classList.add('active');
            tabUpgradesBtn.classList.remove('active');
            ordersContent.classList.add('active');
            upgradesContent.classList.remove('active');
        });

        tabUpgradesBtn.addEventListener('click', () => {
            tabUpgradesBtn.classList.add('active');
            tabOrdersBtn.classList.remove('active');
            upgradesContent.classList.add('active');
            ordersContent.classList.remove('active');
            this.renderUpgrades();
        });

        // 図鑑モーダル
        const grimoireBtn = document.getElementById('grimoire-btn');
        const grimoireModal = document.getElementById('grimoire-modal');
        const modalCloseBtn = document.getElementById('modal-close-btn');
        const modalBackdrop = document.getElementById('modal-close-backdrop');

        const openGrimoire = () => {
            this.renderGrimoire();
            grimoireModal.classList.remove('hidden');
        };
        const closeGrimoire = () => {
            grimoireModal.classList.add('hidden');
        };

        grimoireBtn.addEventListener('click', openGrimoire);
        modalCloseBtn.addEventListener('click', closeGrimoire);
        modalBackdrop.addEventListener('click', closeGrimoire);

        // 勝利モーダル
        document.getElementById('victory-continue-btn').addEventListener('click', () => {
            document.getElementById('victory-modal').classList.add('hidden');
        });

        // 初回描画
        this.renderAll();
    }

    startLoop() {
        const loop = () => {
            this.visualizer.update();
            this.visualizer.draw();
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }

    startTimers() {
        // 自動抽出器タイマー (3秒ごと)
        setInterval(() => {
            if (this.upgrades.extractor > 0) {
                const addGold = this.upgrades.extractor * 2;
                this.gold += addGold;
                this.renderStats();
                this.saveGame();
            }
        }, 3000);

        // 依頼の自然更新 (一定確率で新しい依頼)
        setInterval(() => {
            const maxOrders = 3 + this.upgrades.board;
            if (this.orders.length < maxOrders) {
                this.addNewOrder();
                this.renderOrders();
                this.saveGame();
            }
        }, 12000);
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
        let currentRank = RANKS[0].title;
        for (const r of RANKS) {
            if (this.reputation >= r.threshold) {
                currentRank = r.title;
            }
        }
        return currentRank;
    }

    renderStats() {
        document.getElementById('gold-label').textContent = `💰 ${this.gold} G`;
        document.getElementById('rank-label').textContent = this.getRank();
        document.getElementById('reputation-label').textContent = `🏆 ${this.reputation} ★`;

        const totalItems = Object.keys(ELEMENTS).length;
        const discCount = this.discovered.size;
        const pct = Math.floor((discCount / totalItems) * 100);
        document.getElementById('discovery-label').textContent = `${discCount} / ${totalItems} (${pct}%)`;
        document.getElementById('material-count-tag').textContent = `${discCount} 種`;

        // 所持ゴールドの変化に合わせて工房強化ボタンの活性/非活性状態をリアルタイム更新
        this.renderUpgrades();
    }

    renderMaterials() {
        const grid = document.getElementById('materials-grid');
        grid.innerHTML = '';

        const list = Array.from(this.discovered)
            .map(id => ELEMENTS[id])
            .filter(item => item && (this.activeFilter === 'all' || item.cat === this.activeFilter));

        list.forEach(item => {
            const card = document.createElement('div');
            card.className = 'material-card';
            if (this.slot1 === item.id || this.slot2 === item.id) {
                card.classList.add('selected');
            }
            card.innerHTML = `
                <div class="icon">${item.icon}</div>
                <div class="name">${item.name}</div>
            `;
            card.title = `${item.name}: ${item.desc}`;

            card.addEventListener('click', () => {
                this.selectMaterial(item.id);
            });

            grid.appendChild(card);
        });
    }

    selectMaterial(id) {
        this.audio.playClink();
        if (!this.slot1) {
            this.slot1 = id;
        } else if (!this.slot2) {
            this.slot2 = id;
        } else {
            // 両方埋まっている場合はスロット2を上書き
            this.slot2 = id;
        }
        this.updateSlots();
    }

    updateSlots() {
        const s1El = document.getElementById('slot-1');
        const s2El = document.getElementById('slot-2');
        const btn = document.getElementById('transmute-btn');

        if (this.slot1) {
            const item = ELEMENTS[this.slot1];
            s1El.classList.add('filled');
            s1El.innerHTML = `<span class="icon">${item.icon}</span><span class="name">${item.name}</span>`;
        } else {
            s1El.classList.remove('filled');
            s1El.innerHTML = `<span class="slot-placeholder">素材 1</span>`;
        }

        if (this.slot2) {
            const item = ELEMENTS[this.slot2];
            s2El.classList.add('filled');
            s2El.innerHTML = `<span class="icon">${item.icon}</span><span class="name">${item.name}</span>`;
        } else {
            s2El.classList.remove('filled');
            s2El.innerHTML = `<span class="slot-placeholder">素材 2</span>`;
        }

        btn.disabled = !(this.slot1 && this.slot2);

        // 素材カードのハイライト更新
        document.querySelectorAll('.material-card').forEach(card => {
            const name = card.querySelector('.name').textContent;
            const isSel = (this.slot1 && ELEMENTS[this.slot1]?.name === name) ||
                          (this.slot2 && ELEMENTS[this.slot2]?.name === name);
            card.classList.toggle('selected', !!isSel);
        });
    }

    transmute() {
        if (!this.slot1 || !this.slot2) return;

        const a = this.slot1;
        const b = this.slot2;
        const pairKey = `${a}+${b}`;
        const resultId = RECIPE_MAP.get(pairKey);

        const resDisplay = document.getElementById('result-display');
        resDisplay.className = 'result-display';

        // 演出発動
        this.visualizer.startTransmuteAnim();

        if (resultId) {
            const item = ELEMENTS[resultId];
            const isNew = !this.discovered.has(resultId);

            if (isNew) {
                this.discovered.add(resultId);
                this.discoveredRecipes.push({ a, b, result: resultId });
                this.audio.playNewDiscovery();

                // ボーナスゴールド
                let bonus = 10;
                if (this.upgrades.catalyst > 0) {
                    bonus += this.upgrades.catalyst * 5;
                }
                this.gold += bonus;
                this.reputation += 8;

                resDisplay.classList.add('new-discovery');
                resDisplay.innerHTML = `
                    <div class="result-content">
                        <span class="result-icon">${item.icon}</span>
                        <div class="result-info">
                            <div class="result-title">✨ 新素材発見！【${item.name}】(+${bonus}G)</div>
                            <div class="result-desc">${item.desc}</div>
                        </div>
                    </div>
                `;
                this.setMessage(`【大成功】新しい物質『${item.name}』を解き明かしました！`, true);

                // 賢者の石の完成チェック
                if (resultId === 'philosopher') {
                    this.showVictoryModal();
                }
            } else {
                this.audio.playTransmute();
                // 既存の合成
                let bonus = 2;
                if (this.upgrades.catalyst > 0) bonus += this.upgrades.catalyst * 2;
                this.gold += bonus;

                resDisplay.classList.add('success');
                resDisplay.innerHTML = `
                    <div class="result-content">
                        <span class="result-icon">${item.icon}</span>
                        <div class="result-info">
                            <div class="result-title">調合成功：【${item.name}】(+${bonus}G)</div>
                            <div class="result-desc">${item.desc}</div>
                        </div>
                    </div>
                `;
                this.setMessage(`調合に成功し、『${item.name}』を錬成しました。`, true);
            }

            this.visualizer.setLiquidColor(168, 85, 247); // 紫に変色
            setTimeout(() => {
                this.visualizer.setLiquidColor(16, 185, 129); // 緑に戻る
            }, 1200);

        } else {
            // 調合失敗（相性なし）
            this.audio.playFail();
            resDisplay.classList.add('failure');
            resDisplay.innerHTML = `
                <div class="result-content">
                    <span class="result-icon">💨</span>
                    <div class="result-info">
                        <div class="result-title">反応なし</div>
                        <div class="result-desc">二つの素材は混ざり合わず、白煙を上げて消えてしまった…</div>
                    </div>
                </div>
            `;
            this.setMessage('素材の相性が合わず、調合できませんでした。別の組み合わせを試そう。', false);

            this.visualizer.setLiquidColor(100, 116, 139); // 灰色
            setTimeout(() => {
                this.visualizer.setLiquidColor(16, 185, 129);
            }, 1000);
        }

        this.renderStats();
        this.renderMaterials();
        this.renderOrders(); // 依頼条件を満たしたか再評価
        this.saveGame();
    }

    addNewOrder() {
        // 発見済みの素材、またはまだ発見していないが作成可能な素材から優先的に選定
        const candidates = ORDER_TEMPLATES;
        const template = candidates[Math.floor(Math.random() * candidates.length)];
        const orderId = 'order_' + Date.now() + '_' + Math.floor(Math.random() * 1000);

        this.orders.push({
            id: orderId,
            client: template.client,
            item: template.item,
            reward: template.reward,
            rep: template.rep,
            desc: template.desc
        });
    }

    deliverOrder(orderId) {
        const orderIndex = this.orders.findIndex(o => o.id === orderId);
        if (orderIndex === -1) return;

        const order = this.orders[orderIndex];
        if (!this.discovered.has(order.item)) {
            this.setMessage('まだその素材を発見していません！調合して解き明かしましょう。', false);
            return;
        }

        this.audio.playCoin();
        this.gold += order.reward;
        this.reputation += order.rep;
        const itemName = ELEMENTS[order.item]?.name || order.item;

        this.setMessage(`『${order.client}』へ【${itemName}】を納品！ +${order.reward}G 獲得！`, true);

        // 依頼削除
        this.orders.splice(orderIndex, 1);

        // 枠が空いたら補充
        const maxOrders = 3 + this.upgrades.board;
        if (this.orders.length < maxOrders) {
            this.addNewOrder();
        }

        this.renderStats();
        this.renderOrders();
        this.saveGame();
    }

    renderOrders() {
        const list = document.getElementById('orders-list');
        list.innerHTML = '';

        if (this.orders.length === 0) {
            list.innerHTML = '<p style="color: var(--muted); font-size: 0.85rem; text-align: center; margin-top: 20px;">現在依頼はありません。しばらくお待ちください。</p>';
            return;
        }

        this.orders.forEach(order => {
            const hasItem = this.discovered.has(order.item);
            const item = ELEMENTS[order.item];
            const card = document.createElement('div');
            card.className = 'order-card';

            card.innerHTML = `
                <div class="order-header">
                    <span class="client-name">${order.client}</span>
                    <span class="order-reward">💰 +${order.reward}G / 🏆 +${order.rep}★</span>
                </div>
                <div class="order-body">
                    <div class="order-item-icon">${hasItem ? item.icon : '❓'}</div>
                    <div class="order-item-details">
                        <div class="order-item-name">${hasItem ? item.name : '未発見の素材'}</div>
                        <div class="order-desc">${order.desc}</div>
                    </div>
                    <button class="deliver-btn" ${hasItem ? '' : 'disabled'}>
                        ${hasItem ? '納品する' : '未調合'}
                    </button>
                </div>
            `;

            const btn = card.querySelector('.deliver-btn');
            if (hasItem) {
                btn.addEventListener('click', () => this.deliverOrder(order.id));
            }

            list.appendChild(card);
        });
    }

    buyUpgrade(type) {
        let cost = 0;
        if (type === 'hint') {
            cost = 20 + this.upgrades.hint * 15;
            if (this.gold < cost) {
                this.setMessage('ゴールドが不足しています！', false);
                return;
            }
            // 未発見のレシピを探す
            const undiscovered = RAW_RECIPES.filter(([a, b, res]) => !this.discovered.has(res));
            if (undiscovered.length === 0) {
                this.setMessage('全てのレシピを既に解き明かしています！', true);
                return;
            }
            const hintRecipe = undiscovered[Math.floor(Math.random() * undiscovered.length)];
            const [ha, hb, hres] = hintRecipe;
            const aName = ELEMENTS[ha]?.name || ha;
            const bName = ELEMENTS[hb]?.name || hb;
            const resName = ELEMENTS[hres]?.name || hres;

            this.audio.playClink();
            this.gold -= cost;
            this.upgrades.hint++;
            this.setMessage(`📜 古代文書の啓示: 『${aName}』と『${bName}』で『${resName}』が生まれる…！`, true);
        } else if (type === 'extractor') {
            cost = 40 + this.upgrades.extractor * 35;
            if (this.gold < cost) {
                this.setMessage('ゴールドが不足しています！', false);
                return;
            }
            this.audio.playCoin();
            this.gold -= cost;
            this.upgrades.extractor++;
            this.setMessage(`🌀 元素抽出器を強化！(Lv.${this.upgrades.extractor}) 自動生成速度UP！`, true);
        } else if (type === 'catalyst') {
            cost = 35 + this.upgrades.catalyst * 30;
            if (this.gold < cost) {
                this.setMessage('ゴールドが不足しています！', false);
                return;
            }
            this.audio.playCoin();
            this.gold -= cost;
            this.upgrades.catalyst++;
            this.setMessage(`🔥 触媒の大釜を強化！(Lv.${this.upgrades.catalyst}) 調合時のゴールド獲得量UP！`, true);
        } else if (type === 'board') {
            cost = 50 + this.upgrades.board * 60;
            if (this.gold < cost) {
                this.setMessage('ゴールドが不足しています！', false);
                return;
            }
            this.audio.playCoin();
            this.gold -= cost;
            this.upgrades.board++;
            this.addNewOrder();
            this.setMessage(`📋 掲示板を拡張！(Lv.${this.upgrades.board}) 同時受注枠が増加しました！`, true);
        }

        this.renderStats();
        this.renderUpgrades();
        this.renderOrders();
        this.saveGame();
    }

    renderUpgrades() {
        const list = document.getElementById('upgrades-list');
        list.innerHTML = '';

        const hintCost = 20 + this.upgrades.hint * 15;
        const extCost = 40 + this.upgrades.extractor * 35;
        const catCost = 35 + this.upgrades.catalyst * 30;
        const boardCost = 50 + this.upgrades.board * 60;

        const data = [
            {
                type: 'hint',
                icon: '📜',
                title: `古代の羊皮紙 (ヒント)`,
                desc: '未発見レシピのヒントを1つ解読します。',
                cost: hintCost,
                canBuy: this.gold >= hintCost
            },
            {
                type: 'extractor',
                icon: '🌀',
                title: `元素自動抽出器 Lv.${this.upgrades.extractor}`,
                desc: '3秒ごとにゴールドを自動抽出します。',
                cost: extCost,
                canBuy: this.gold >= extCost
            },
            {
                type: 'catalyst',
                icon: '🔥',
                title: `触媒の大釜 Lv.${this.upgrades.catalyst}`,
                desc: '調合成功時に追加のゴールドを獲得します。',
                cost: catCost,
                canBuy: this.gold >= catCost
            },
            {
                type: 'board',
                icon: '📋',
                title: `掲示板の増築 Lv.${this.upgrades.board}`,
                desc: '同時に受注できる依頼の枠を+1します。',
                cost: boardCost,
                canBuy: this.gold >= boardCost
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
                    💰 ${up.cost}G
                </button>
            `;

            card.querySelector('.upgrade-btn').addEventListener('click', () => {
                this.buyUpgrade(up.type);
            });

            list.appendChild(card);
        });
    }

    renderGrimoire() {
        const grid = document.getElementById('grimoire-grid');
        grid.innerHTML = '';

        const allIds = Object.keys(ELEMENTS);
        const total = allIds.length;
        const discCount = this.discovered.size;
        const pct = Math.floor((discCount / total) * 100);

        document.getElementById('grimoire-progress').textContent = `${pct}%`;
        document.getElementById('grimoire-counts').textContent = `${discCount} / ${total}`;

        allIds.forEach(id => {
            const isDisc = this.discovered.has(id);
            const item = ELEMENTS[id];
            const card = document.createElement('div');
            card.className = `grimoire-card ${isDisc ? '' : 'locked'}`;

            if (isDisc) {
                // 発見済み
                const recipePair = DISCOVERY_RECIPES.get(id);
                let recipeText = '基本元素';
                if (recipePair) {
                    const [ra, rb] = recipePair;
                    const aName = ELEMENTS[ra]?.name || ra;
                    const bName = ELEMENTS[rb]?.name || rb;
                    recipeText = `${aName} + ${bName}`;
                }

                card.innerHTML = `
                    <div class="g-icon">${item.icon}</div>
                    <div class="g-name">${item.name}</div>
                    <div class="g-recipe">${recipeText}</div>
                `;
                card.title = item.desc;
            } else {
                card.innerHTML = `
                    <div class="g-icon">❓</div>
                    <div class="g-name">？？？</div>
                    <div class="g-recipe">[未解明]</div>
                `;
            }

            grid.appendChild(card);
        });
    }

    showVictoryModal() {
        this.audio.playVictory();
        const modal = document.getElementById('victory-modal');
        const statsEl = document.getElementById('victory-stats');
        statsEl.innerHTML = `
            <span>総所持金: <strong>${this.gold} G</strong></span>
            <span>獲得名声: <strong>${this.reputation} ★</strong></span>
            <span>解明率: <strong>${Math.floor((this.discovered.size / Object.keys(ELEMENTS).length) * 100)}%</strong></span>
        `;
        modal.classList.remove('hidden');
    }

    renderAll() {
        this.renderStats();
        this.renderMaterials();
        this.updateSlots();
        this.renderOrders();
        this.renderUpgrades();
    }
}

// 起動
window.addEventListener('DOMContentLoaded', () => {
    new AlchemyGame();
});
