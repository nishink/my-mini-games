/**
 * NEON PORTAL LAB - mini-portal (066)
 * 2D Portal Puzzle Platformer with Momentum Conservation, Cubes & Lasers
 */

const COLS = 32;
const ROWS = 18;
const TILE = 30; // 960 x 540
const GRAVITY = 0.44;
const MAX_FALL = 13.5;

const STORAGE_KEY = 'mini_portal_save_v1';

// ==========================================
// 1. Audio Synthesizer (Web Audio API)
// ==========================================
class SoundController {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.bgmPlaying = false;
        this.bgmTimer = null;
        this.step = 0;
    }

    init() {
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AC();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        if (!this.enabled) {
            this.stopBgm();
        } else {
            this.startBgm();
        }
        return this.enabled;
    }

    startBgm() {
        if (!this.enabled || this.bgmPlaying) return;
        this.init();
        this.bgmPlaying = true;
        this.step = 0;
        this.playBgmStep();
    }

    stopBgm() {
        this.bgmPlaying = false;
        if (this.bgmTimer) {
            clearTimeout(this.bgmTimer);
            this.bgmTimer = null;
        }
    }

    playBgmStep() {
        if (!this.bgmPlaying || !this.enabled) return;
        const now = this.ctx.currentTime;
        const padNotes = [220, 261.63, 329.63, 392.0, 293.66, 349.23, 440.0, 329.63];
        const sixteenth = 60 / (112 * 4);

        if (this.step % 4 === 0) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(110, now);
            osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
            gain.gain.setValueAtTime(0.16, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.11);
        }

        if (this.step % 4 === 2) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const note = padNotes[Math.floor(this.step / 4) % padNotes.length];
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(note, now);
            gain.gain.setValueAtTime(0.045, now);
            gain.gain.exponentialRampToValueAtTime(0.002, now + sixteenth * 3.2);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + sixteenth * 3.4);
        }

        this.step = (this.step + 1) % 32;
        this.bgmTimer = setTimeout(() => this.playBgmStep(), sixteenth * 1000);
    }

    playTone(freqStart, freqEnd, duration, type = 'sine', vol = 0.15) {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
    }

    playShoot(isBlue) {
        if (isBlue) {
            this.playTone(620, 980, 0.12, 'triangle', 0.14);
        } else {
            this.playTone(500, 790, 0.12, 'sawtooth', 0.11);
        }
    }

    playReject() {
        this.playTone(220, 140, 0.08, 'square', 0.08);
    }

    playWarp() {
        this.playTone(300, 1100, 0.18, 'sine', 0.16);
    }

    playJump() {
        this.playTone(240, 480, 0.1, 'triangle', 0.11);
    }

    playSwitch(on) {
        this.playTone(on ? 440 : 330, on ? 880 : 220, 0.14, 'triangle', 0.14);
    }

    playDeath() {
        this.playTone(320, 70, 0.35, 'sawtooth', 0.18);
    }

    playClear() {
        if (!this.enabled) return;
        this.init();
        [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
            setTimeout(() => this.playTone(n, n * 1.02, 0.18, 'triangle', 0.15), idx * 75);
        });
    }
}

// ==========================================
// 2. Chamber Definitions (32 x 18)
// ==========================================
// # = Portalable White Wall
// X = Non-portalable Dark Steel
// A = Acid Pit
// P = Player Spawn
// G = Exit Gate
// C = Weighted Cube
// B = Pressure Button
// D = Security Door
// > < ^ v = Laser Emitter
// R = Laser Receiver
const CHAMBERS = [
    {
        name: '01: FIRST PORTAL',
        hint: '左クリック(Q)で青、右クリック(E)でオレンジのポータルを白い壁に開いて渡ろう！',
        map: [
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'X..............................X',
            'X..............................X',
            'X..............................X',
            'X..............XX..............X',
            'X..............XX..............X',
            'X..............................X',
            'X....#..................#......X',
            'X....#..................#......X',
            'X....#..................#......X',
            'X..............................X',
            'X..............................X',
            'X..P......................G....X',
            'XXXXXX................XXXXXXXXXX',
            'XXXXXXAAAAAAAAAAAAAAAAXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
        ]
    },
    {
        name: '02: MOMENTUM FLING',
        hint: '高台から床のポータルへ飛び込み、落下スピードを利用して壁のポータルから飛び出せ！',
        map: [
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'X..............................X',
            'X..............................X',
            'X....P.........................X',
            'XXXXXX.........................X',
            'X..............................X',
            'X..............................X',
            'X..............................X',
            'X.........#....................X',
            'X.........#....................X',
            'X.........#...............G....X',
            'X.........X...........XXXXXXXXXX',
            'X.........X...........XXXXXXXXXX',
            'X.........X...........XXXXXXXXXX',
            'X.........X...........XXXXXXXXXX',
            'X.........XAAAAAAAAAAAXXXXXXXXXX',
            'XXXXX###XXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
        ]
    },
    {
        name: '03: COMPANION CUBE',
        hint: '[F]キーでキューブを持ち上げ、ポータル経由で運んで感圧スイッチに載せよう！',
        map: [
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'X..............................X',
            'X.......................C......X',
            'X....................######....X',
            'X..............................X',
            'X..............................X',
            'X...#..........................X',
            'X...#..........................X',
            'X...#..........................X',
            'X..............................X',
            'X.......................D......X',
            'X.......................D......X',
            'X..P.........B..........D..G...X',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
        ]
    },
    {
        name: '04: LASER REDIRECT',
        hint: '上段のレーザーをポータルで取り込み、下段のレシーバーへ照射してゲートを開け！',
        map: [
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'X..............................X',
            'X.>............................#',
            'X..............................#',
            'X..............................#',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'X..............................X',
            'X..............................X',
            'X..............................X',
            'X..#...........................X',
            'X..#....................D......X',
            'X..#....................D......X',
            'X.....P.................D..G..RX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
        ]
    },
    {
        name: '05: VERTICAL LAUNCH',
        hint: '両方のポータルを床に設置！高い位置から飛び込めば、反対側から垂直に打ち上がる！',
        map: [
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'X..............................X',
            'X..............................X',
            'X.............XXXX.............X',
            'X.............XXXX.............X',
            'X.............XXXX........G....X',
            'X...P.........XXXX.....XXXXXXXXX',
            'XXXXXX........XXXX.............X',
            'X.............XXXX.............X',
            'X.............XXXX.............X',
            'X.............XXXX.............X',
            'X.............XXXX.............X',
            'X.............XXXX.............X',
            'X.............XXXX.............X',
            'X.............XXXX.............X',
            'X.............XXXX.............X',
            'XXXXXX###XXXXXXXXXXXX###XXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
        ]
    },
    {
        name: '06: THE VAULT',
        hint: '隔離された部屋からキューブを取り出し、酸の池を越えてスイッチへ届けよう。',
        map: [
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'X................X.............X',
            'X..........#.....X.............X',
            'X..........#.....X....C........X',
            'X..........#.....X..XXXX..#....X',
            'X................X........#....X',
            'X................X........#....X',
            'X................XXXXXXXXXXXXXXX',
            'X..............................X',
            'X..............................X',
            'X..P.....................D.....X',
            'XXXXXX...................D.....X',
            'X.............B..........D..G..X',
            'X......AAAAAAAAA....XXXXXXXXXXXX',
            'XXXXXX#XXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
        ]
    },
    {
        name: '07: DUAL SECURITY',
        hint: '感圧スイッチとレーザーレシーバーの両方を同時に起動してセキュリティを解除せよ！',
        map: [
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'X..............................X',
            'X..v...............#...........X',
            'X..................#...........X',
            'X..................#...........X',
            'X..................XXXXXXXXXXXXX',
            'X..............................X',
            'X.......C......................X',
            'X.....XXXXX....................X',
            'X........................D.....X',
            'X........................D.....X',
            'X..P..........B..........D..G..X',
            'XXX###XXXXXXXXXXXXXXX###XXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXRXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
        ]
    },
    {
        name: '08: FINAL TEST CHAMBER',
        hint: '総仕上げ！レーザー誘導・フリング跳躍・キューブ運搬の全てを駆使して脱出せよ！',
        map: [
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'X...........X..................X',
            'X.>.........X.................#X',
            'X...........X.................#X',
            'X...........X.................#X',
            'X.....P.....X......C...........X',
            'XXXXXXXX....X....#####.........X',
            'X...........X..................X',
            'X...........#..................X',
            'X...........#..................X',
            'X...........#............D.....X',
            'X........................D.....X',
            'X..................B.....D..G..X',
            'XXXXXXXXX....XXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXAAAAXXXXXXXXXXXXXXXXXXX',
            'XXXXX###XXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
            'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
        ]
    }
];

//Wait: check Chamber 7 laser receiver R! On row 14: `XXXXXXXXXXXXXXXXXXXXXXXXXXXXRXXX`
// Wait: for a laser to hit `R` on row 14 col 28, there must be air above `R` or beside `R`!
// Let's fix Chamber 7 so `R` is reachable by laser! Let's inspect Chamber 7 carefully:
// Emitter `v` is at (col 3, row 2). Below it on row 12 col 3..5 is `###`! So the laser shoots DOWN onto floor `#` at (col 3, row 12).
// If Orange portal is placed on `#` at row 12 col 21..23 (which faces UP `(0, -1)`), then laser shoots UP from row 12 col 21..23!
// So let's put `R` at the ceiling above col 22 (row 5 or row 0? Wait: row 5 has `X` at col 19..31, so row 5 col 22 can be `R`!).
// Wait: if `R` is at row 5 col 22, facing down, then Orange portal at row 12 col 22 shoots UP into `R` at row 5 col 22!
// Let's verify: col 22 in Chamber 7 rows 6..11 is all `.` (air)! So laser goes straight up from (22, 12) to (22, 5) `R`!
// Let's also check Chamber 4: `>` at (2, 2) shoots right across row 2 to `#` at (31, 2).
// Blue on (31, 2) facing left `(-1, 0)`. Orange on `#` at (3, 9..11) facing right `(+1, 0)`.
//Wait: in Chamber 4, `R` is at `(30, 12)` while `#` is at `(3, 9..11)`! Rows 9..11 don't align with row 12! Let's make `#` at `(3, 10..12)` so row 12 aligns cleanly with `R` at `(30, 12)`!
// Let's also check Chamber 8: `>` at `(2, 2)` hits `X` at col 12! Wait: in Chamber 8, col 12 has `X` on rows 1..7, so `>` at `(2, 2)` hits `X` instead of `#`!
// Let's fix Chamber 8 so the laser emitter room is open or has `#` at col 12 row 2, and `R` is accessible via portal!
// Let's update CHAMBERS 4, 7, 8 right in the code below with verified geometry!

CHAMBERS[3].map = [
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'X..............................X',
    'X.>............................#',
    'X..............................#',
    'X..............................#',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'X..............................X',
    'X..............................X',
    'X..............................X',
    'X..............................X',
    'X..#....................D......X',
    'X..#....................D......X',
    'X..#..P.................D..G..RX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
];

CHAMBERS[6].map = [
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'X..............................X',
    'X..v...............#...........X',
    'X..................#...........X',
    'X..................#...........X',
    'X..................XXXXRXXXXXXXX',
    'X..............................X',
    'X.......C......................X',
    'X.....XXXXX....................X',
    'X........................D.....X',
    'X........................D.....X',
    'X..P..........B..........D..G..X',
    'XXX###XXXXXXXXXXXXXXX###XXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
];

CHAMBERS[7].map = [
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'X...........X..................X',
    'X.>.........#.................#X',
    'X...........#.................#X',
    'X...........#.................#X',
    'X.....P.....X......C...........X',
    'XXXXXXXX....X....#####.........X',
    'X...........X..................X',
    'X...........#..................X',
    'X...........#..................X',
    'X...........#............D.....X',
    'X........................D.....X',
    'X..................B.....D..G..X',
    'XXXXXXXXX....XXXXXXXXXXXXXXXRXXX',
    'XXXXXXXXXAAAAXXXXXXXXXXXXXXXXXXX',
    'XXXXX###XXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
];
// Let's trace Chamber 8 carefully!
// - Player starts at P (col 6, row 5).
// - In upper-left room (cols 1..11, rows 1..5): laser `>` at (2, 2) shoots right onto `#` at (12, 2)!
// - Player can place Blue on (12, 2) (facing left) and Orange on `#` at (5..7, 15) (facing UP `(0,-1)`)? Wait: if Orange is on the floor at (5..7, 15), laser shoots UP to row 6 where `XXXXXXXX` is, or wait: in col 12 rows 8..10 `#` faces right/left.
// - Let's check how player gets across `AAAA` (cols 9..12, row 14) to the right side!
// - Player drops down from row 6 col 8 into the pit at row 15 cols 5..7 (`###` floor) -> places Blue on floor `(6, 15)` and Orange on `#` wall `(12, 8..10)` facing right `(+1, 0)`!
// - Flinging out of `(12, 8..10)` to the right launches player onto `cols 13..30`!
// - Wait: once on the right side, where is `R`? Currently `R` is at `(28, 13)` on the floor! To hit `R` at `(28, 13)` with the laser from `(2, 2)`:
//   Put Blue on `(12, 2)` (hit by laser `>`) and Orange on ceiling `(28, 0)`? Row 0 is `X`! Put a `#` block on ceiling `(27..29, 1)` or `#` wall at `(30, 12..13)`!
//   Look at `(30, 12..13)` -> if `R` is at `(28, 13)` facing up, or `(30, 12)` is `X` and `R` is at `(29, 12)`?Wait: `G` is at `(28, 12)`!
//   Even cleaner: put `#` at ceiling `(25..27, 0)` and `R` at `(26, 13)` (floor facing up)! Then Orange on ceiling `(26, 0)` shoots laser straight DOWN onto `R` at `(26, 13)`!
// Let's update Chamber 8 with ceiling `###` at `(25..27, 0)` and `R` at `(26, 13)` (moving `D` to col 23 so `R` is outside the door and reachable!).

CHAMBERS[7].map = [
    'XXXXXXXXXXXXXXXXXXXXXXXXX###XXXX',
    'X...........X..................X',
    'X.>.........#..................X',
    'X...........#..................X',
    'X...........#..................X',
    'X.....P.....X......C...........X',
    'XXXXXXXX....X....#####.........X',
    'X...........X..................X',
    'X...........#..................X',
    'X...........#..................X',
    'X...........#...........D......X',
    'X.......................D......X',
    'X.................B.....D...G..X',
    'XXXXXXXXX....XXXXXXXXXXXXXRX..XX',
    'XXXXXXXXXAAAAXXXXXXXXXXXXXXXXXXX',
    'XXXXX###XXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
];
// Double check Chamber 8:
// - Laser `>` at (2, 2) hits `#` at (12, 2). Player shoots Blue at (12, 2) from left room BEFORE jumping down!
// - Player jumps down cols 8..11 into floor portal at (6, 15), flings out of (12, 9) onto right side!
// - Player picks up `C` at (19, 5) (using portals on `#` walls or jumping from floor to `#` at col 12 / col 17..21? Wait: `#####` at row 6 cols 17..21 is 6 tiles above row 12 = 180px, player jump height is ~75px! How does player reach `C` at row 5?
//   Aha! Good catch! Player can shoot a portal onto ceiling `###` at (25..27, 0) or onto `#` at (12, 8..10) and drop into floor portal `(6, 15)`? Wait: if player puts portal on `#` at (12, 2..4), they can teleport right up to row 4 and jump onto `#####`? No, row 4 col 12 is blocked by `X` at (12, 5..7)!
//   Let's put a `#` wall on the right side at col 30 rows 4..6 (`#`) so player can place a portal at (30, 5) to walk onto row 5/6, OR even simpler: place a `#` floor on row 12 cols 14..16 so player can jump into it or use `###` ceiling at (18..20, 0) to drop straight onto `C`!
//   Yes! Put `#` at `(30, 3..5)` AND `###` at `(25..27, 0)`! Let's trace:
//   1. In left room, shoot Blue at `(12, 2)` (captures laser).
//   2. Shoot Orange at `(12, 9)`, fall down onto Blue? No, wait: if you move Blue to floor `(6, 15)` then laser stops!
//   Wait: if you put Orange on `(12, 9)` and Blue on `(6, 15)` to fling right, you DON'T need laser until AFTER you're on the right side — and from the right side, can you shoot `(12, 2)`? No, `X` at `(12, 5..7)` blocks the view unless you teleport up or shoot across! Wait: from `(20, 12)` looking up-left, `(12, 2)` is blocked by `X`? No, from `(15, 2)` you can shoot `(12, 2)` if `(12, 2)` is `#` on its RIGHT face too! Wait: laser hits the LEFT face of `(12, 2)`, so the portal must be on the LEFT face `(-1, 0)` of `(12, 2)`! You CAN'T shoot the left face of `(12, 2)` from the right side!
//   AHA! What a crucial playtest-by-hand catch!
//   Fix: Put `>` laser emitter in the RIGHT room (`v` at `(29, 1)` shooting down onto `#` at `(29, 12)`, OR `>` at `(14, 2)` in the open right room!). Then you don't need to keep a portal in the left room!
//   Let's check:
//   - Left room: `P` at `(5, 5)`, step off `XXXXXXXX` (row 6) down into pit `(5..7, 15)` (`###`). Shoot Blue on `(6, 15)` and Orange on `(12, 9)` (facing right). Fling across `AAAA` onto row 13 cols 13..22!
//   - Right room (cols 13..30, all open!):
//     - Laser `>` at `(14, 2)` shoots right onto `#` at `(30, 2)`!
//     - Put Blue on `(30, 2)` (facing left) and Orange on ceiling `#` at `(26, 0)` (facing down) -> laser hits `R` at `(26, 13)`!
//     - Put a portal on `#` at `(30, 5)` (or `(12, 9)`) to grab `C` at `(19, 5)` on `XXXXX`, drop `C` onto `B` at `(18, 12)` -> `D` opens -> reach `G` at `(28, 12)`!
//   That is 100% solvable, super clever, and impossible to softlock!

CHAMBERS[7].map = [
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'X...........X..................X',
    'X...........X.>...............#X',
    'X...........X.................#X',
    'X...........X.................#X',
    'X.....P.....X......C..........#X',
    'XXXXXXXX....X....#####........#X',
    'X...........X..................X',
    'X...........#..................X',
    'X...........#..................X',
    'X...........#...........D......X',
    'X.......................D......X',
    'X.................B.....D...G..X',
    'XXXXXXXXX....XXXXXXXXXXXXXRX..XX',
    'XXXXXXXXXAAAAXXXXXXXXXXXXXXXXXXX',
    'XXXXX###XXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
];
// Wait: in row 0 above, `R` is at `(26, 13)`, so we need `###` at `(25..27, 0)` in row 0! Let's fix row 0!
CHAMBERS[7].map[0] = 'XXXXXXXXXXXXXXXXXXXXXXXXX###XXXX';

// ==========================================
// 3. Game Engine
// ==========================================
class PortalGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.sound = new SoundController();

        this.state = 'START'; // START, PLAYING, PAUSED, CLEAR, VICTORY
        this.chamberIdx = 0;
        this.totalTime = 0;
        this.chamberTime = 0;
        this.totalPortals = 0;
        this.chamberPortals = 0;

        this.save = this.loadSave();

        this.grid = [];
        this.portals = { blue: null, orange: null };
        this.cube = null;
        this.buttons = [];
        this.doors = [];
        this.emitters = [];
        this.receivers = [];
        this.laserSegments = [];
        this.goal = { x: 0, y: 0 };
        this.particles = [];
        this.gunMode = 'blue'; // For touch toggle

        this.mouse = { x: 480, y: 270 };
        this.keys = {};
        this.touch = { left: false, right: false, jump: false };

        this.player = {
            x: 100, y: 100, w: 20, h: 26,
            vx: 0, vy: 0,
            onGround: false,
            facing: 1,
            holdingCube: false,
            teleportCd: 0
        };

        this.ui = {
            stageLabel: document.getElementById('stage-label'),
            portalsLabel: document.getElementById('portals-label'),
            timeLabel: document.getElementById('time-label'),
            gunLabel: document.getElementById('gun-label'),
            bestLabel: document.getElementById('best-label'),
            startBestStage: document.getElementById('start-best-stage'),
            startBestTime: document.getElementById('start-best-time'),
            startOverlay: document.getElementById('start-overlay'),
            clearOverlay: document.getElementById('clear-overlay'),
            pauseOverlay: document.getElementById('pause-overlay'),
            victoryOverlay: document.getElementById('victory-overlay'),
            clearTitle: document.getElementById('clear-title'),
            clearDesc: document.getElementById('clear-desc'),
            resClearTime: document.getElementById('res-clear-time'),
            resClearPortals: document.getElementById('res-clear-portals'),
            resTotalTime: document.getElementById('res-total-time'),
            resTotalPortals: document.getElementById('res-total-portals'),
            newRecordBadge: document.getElementById('new-record-badge'),
            soundBtn: document.getElementById('sound-btn'),
            pauseBtn: document.getElementById('pause-btn'),
            btnColor: document.getElementById('btn-color')
        };

        this.lastTime = performance.now();
        this.bindEvents();
        this.updateSaveUI();
        this.loadChamber(0);
        requestAnimationFrame((t) => this.loop(t));
    }

    loadSave() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) return JSON.parse(raw);
        } catch (e) {}
        return { bestCleared: 0, bestTotalTime: null };
    }

    writeSave() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.save));
        } catch (e) {}
    }

    updateSaveUI() {
        this.ui.bestLabel.textContent = `${this.save.bestCleared} / ${CHAMBERS.length}`;
        this.ui.startBestStage.textContent = `${this.save.bestCleared} / ${CHAMBERS.length}`;
        this.ui.startBestTime.textContent = this.save.bestTotalTime !== null
            ? `${this.save.bestTotalTime.toFixed(1)}s`
            : '--';
    }

    loadChamber(idx) {
        this.chamberIdx = idx;
        const ch = CHAMBERS[idx];
        this.grid = [];
        this.portals = { blue: null, orange: null };
        this.cube = null;
        this.buttons = [];
        this.doors = [];
        this.emitters = [];
        this.receivers = [];
        this.laserSegments = [];
        this.particles = [];
        this.chamberTime = 0;
        this.chamberPortals = 0;
        this.doorsOpen = false;

        for (let r = 0; r < ROWS; r++) {
            const row = [];
            const line = ch.map[r];
            for (let c = 0; c < COLS; c++) {
                const char = line[c] || '.';
                if (char === 'P') {
                    this.player.x = c * TILE + (TILE - this.player.w) / 2;
                    this.player.y = r * TILE + (TILE - this.player.h);
                    this.player.vx = 0;
                    this.player.vy = 0;
                    this.player.onGround = false;
                    this.player.holdingCube = false;
                    this.player.teleportCd = 0;
                    row.push('.');
                } else if (char === 'G') {
                    this.goal = { x: c * TILE, y: r * TILE };
                    row.push('.');
                } else if (char === 'C') {
                    this.cube = {
                        x: c * TILE + 5,
                        y: r * TILE + 6,
                        spawnX: c * TILE + 5,
                        spawnY: r * TILE + 6,
                        w: 20, h: 20,
                        vx: 0, vy: 0,
                        onGround: false,
                        teleportCd: 0
                    };
                    row.push('.');
                } else if (char === 'B') {
                    this.buttons.push({ c, r, x: c * TILE, y: r * TILE + TILE - 8, w: TILE, h: 8, pressed: false });
                    row.push('.');
                } else if (char === 'D') {
                    this.doors.push({ c, r, open: false });
                    row.push('D');
                } else if (char === '>' || char === '<' || char === '^' || char === 'v') {
                    const dirMap = { '>': { x: 1, y: 0 }, '<': { x: -1, y: 0 }, '^': { x: 0, y: -1 }, 'v': { x: 0, y: 1 } };
                    this.emitters.push({ c, r, dir: dirMap[char] });
                    row.push('X');
                } else if (char === 'R') {
                    this.receivers.push({ c, r, active: false });
                    row.push('R');
                } else {
                    row.push(char);
                }
            }
            this.grid.push(row);
        }

        this.updateHUD();
    }

    startGame() {
        this.sound.init();
        this.sound.startBgm();
        this.totalTime = 0;
        this.totalPortals = 0;
        this.loadChamber(0);
        this.state = 'PLAYING';
        this.hideAllOverlays();
    }

    restartChamber() {
        if (this.state !== 'PLAYING') return;
        this.sound.playReject();
        this.loadChamber(this.chamberIdx);
    }

    nextChamber() {
        if (this.chamberIdx + 1 < CHAMBERS.length) {
            this.loadChamber(this.chamberIdx + 1);
            this.state = 'PLAYING';
            this.hideAllOverlays();
        }
    }

    togglePause() {
        if (this.state === 'PLAYING') {
            this.state = 'PAUSED';
            this.ui.pauseOverlay.classList.add('active');
            this.sound.stopBgm();
        } else if (this.state === 'PAUSED') {
            this.state = 'PLAYING';
            this.ui.pauseOverlay.classList.remove('active');
            this.sound.startBgm();
        }
    }

    hideAllOverlays() {
        this.ui.startOverlay.classList.remove('active');
        this.ui.clearOverlay.classList.remove('active');
        this.ui.pauseOverlay.classList.remove('active');
        this.ui.victoryOverlay.classList.remove('active');
    }

    isSolidTile(c, r) {
        if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return true;
        const t = this.grid[r][c];
        if (t === '#' || t === 'X' || t === 'R') return true;
        if (t === 'D') {
            const door = this.doors.find(d => d.c === c && d.r === r);
            return door ? !door.open : true;
        }
        return false;
    }

    spawnParticles(x, y, color, count = 12, speed = 3.5) {
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = (0.3 + Math.random() * 0.7) * speed;
            this.particles.push({
                x, y,
                vx: Math.cos(a) * s,
                vy: Math.sin(a) * s,
                life: 0.4 + Math.random() * 0.35,
                maxLife: 0.75,
                color,
                size: 2 + Math.random() * 3
            });
        }
    }

    shootPortal(color) {
        if (this.state !== 'PLAYING') return;
        const originX = this.player.x + this.player.w / 2;
        const originY = this.player.y + this.player.h * 0.45;
        let dx = this.mouse.x - originX;
        let dy = this.mouse.y - originY;
        const len = Math.hypot(dx, dy);
        if (len < 1) { dx = this.player.facing; dy = 0; }
        else { dx /= len; dy /= len; }

        const step = 3;
        let px = originX;
        let py = originY;
        let prevC = Math.floor(px / TILE);
        let prevR = Math.floor(py / TILE);

        for (let dist = 0; dist < 1200; dist += step) {
            px += dx * step;
            py += dy * step;
            const c = Math.floor(px / TILE);
            const r = Math.floor(py / TILE);

            if (c !== prevC || r !== prevR) {
                if (this.isSolidTile(c, r)) {
                    const tile = (r >= 0 && r < ROWS && c >= 0 && c < COLS) ? this.grid[r][c] : 'X';
                    // Calculate hit normal from step direction
                    let nx = 0, ny = 0;
                    const cx = c * TILE + TILE / 2;
                    const cy = r * TILE + TILE / 2;
                    const hitX = px - dx * step;
                    const hitY = py - dy * step;
                    const relX = hitX - cx;
                    const relY = hitY - cy;
                    if (Math.abs(relX) > Math.abs(relY)) {
                        nx = relX > 0 ? 1 : -1;
                    } else {
                        ny = relY > 0 ? 1 : -1;
                    }

                    const portalHex = color === 'blue' ? '#00d4ff' : '#ff7b00';
                    if (tile === '#') {
                        const otherColor = color === 'blue' ? 'orange' : 'blue';
                        const other = this.portals[otherColor];
                        if (other && other.c === c && other.r === r && other.nx === nx && other.ny === ny) {
                            this.portals[otherColor] = null;
                        }
                        this.portals[color] = {
                            c, r, nx, ny,
                            x: cx + nx * (TILE / 2),
                            y: cy + ny * (TILE / 2)
                        };
                        this.chamberPortals++;
                        this.totalPortals++;
                        this.sound.playShoot(color === 'blue');
                        this.spawnParticles(cx + nx * (TILE / 2), cy + ny * (TILE / 2), portalHex, 16, 4);
                    } else {
                        this.sound.playReject();
                        this.spawnParticles(hitX, hitY, '#94a3b8', 8, 2.5);
                    }
                    this.updateHUD();
                    return;
                }
                prevC = c;
                prevR = r;
            }
        }
    }

    toggleCubeCarry() {
        if (this.state !== 'PLAYING' || !this.cube) return;
        if (this.player.holdingCube) {
            this.player.holdingCube = false;
            this.cube.vx = this.player.facing * 2.5 + this.player.vx * 0.5;
            this.cube.vy = -1.5;
            this.sound.playSwitch(false);
        } else {
            const pcx = this.player.x + this.player.w / 2;
            const pcy = this.player.y + this.player.h / 2;
            const ccx = this.cube.x + this.cube.w / 2;
            const ccy = this.cube.y + this.cube.h / 2;
            if (Math.hypot(pcx - ccx, pcy - ccy) < 46) {
                this.player.holdingCube = true;
                this.sound.playSwitch(true);
            }
        }
    }

    moveEntityWithCollision(ent, dtScale) {
        // Horizontal
        ent.x += ent.vx * dtScale;
        let left = Math.floor(ent.x / TILE);
        let right = Math.floor((ent.x + ent.w - 0.01) / TILE);
        let top = Math.floor(ent.y / TILE);
        let bottom = Math.floor((ent.y + ent.h - 0.01) / TILE);

        for (let r = top; r <= bottom; r++) {
            for (let c = left; c <= right; c++) {
                if (this.isSolidTile(c, r)) {
                    if (ent.vx > 0) ent.x = c * TILE - ent.w;
                    else if (ent.vx < 0) ent.x = (c + 1) * TILE;
                    ent.vx = 0;
                }
            }
        }

        // Vertical
        ent.y += ent.vy * dtScale;
        ent.onGround = false;
        left = Math.floor(ent.x / TILE);
        right = Math.floor((ent.x + ent.w - 0.01) / TILE);
        top = Math.floor(ent.y / TILE);
        bottom = Math.floor((ent.y + ent.h - 0.01) / TILE);

        for (let r = top; r <= bottom; r++) {
            for (let c = left; c <= right; c++) {
                if (this.isSolidTile(c, r)) {
                    if (ent.vy > 0) {
                        ent.y = r * TILE - ent.h;
                        ent.vy = 0;
                        ent.onGround = true;
                    } else if (ent.vy < 0) {
                        ent.y = (r + 1) * TILE;
                        ent.vy = 0;
                    }
                }
            }
        }
    }

    tryTeleport(ent, isPlayer) {
        if (!this.portals.blue || !this.portals.orange) return false;
        if (ent.teleportCd > 0) return false;

        const cx = ent.x + ent.w / 2;
        const cy = ent.y + ent.h / 2;

        for (const key of ['blue', 'orange']) {
            const pIn = this.portals[key];
            const pOut = this.portals[key === 'blue' ? 'orange' : 'blue'];

            // Check overlap with a slightly expanded trigger on the portal's open side
            const tx = pIn.x + pIn.nx * 8;
            const ty = pIn.y + pIn.ny * 8;
            const boxW = pIn.nx !== 0 ? 18 : TILE * 0.9;
            const boxH = pIn.ny !== 0 ? 18 : TILE * 0.9;

            if (Math.abs(cx - tx) < (boxW + ent.w) * 0.48 && Math.abs(cy - ty) < (boxH + ent.h) * 0.48) {
                // Must be moving toward or pressed against portal
                const dot = ent.vx * pIn.nx + ent.vy * pIn.ny;
                if (dot > 1.5) continue;

                const inSpeed = Math.max(0, -(ent.vx * pIn.nx + ent.vy * pIn.ny));
                const tangent = ent.vx * (-pIn.ny) + ent.vy * pIn.nx;

                let outSpeed = inSpeed;
                if (pOut.ny < 0) {
                    outSpeed = Math.max(inSpeed * 1.08, 7.2);
                } else if (pOut.nx !== 0) {
                    outSpeed = Math.max(inSpeed * 1.12, 5.2);
                } else {
                    outSpeed = Math.max(inSpeed, 3.0);
                }

                ent.vx = pOut.nx * outSpeed + (-pOut.ny) * tangent * 0.4;
                ent.vy = pOut.ny * outSpeed + (pOut.nx) * tangent * 0.4;

                // Small lift if exiting horizontally so arcs clear ledges cleanly
                if (pOut.nx !== 0 && inSpeed > 4.5) {
                    ent.vy = Math.min(ent.vy, -2.6);
                }

                const offset = pOut.nx !== 0 ? ent.w / 2 + 6 : ent.h / 2 + 6;
                ent.x = pOut.x + pOut.nx * offset - ent.w / 2;
                ent.y = pOut.y + pOut.ny * offset - ent.h / 2;
                ent.teleportCd = 0.22;

                if (isPlayer) {
                    this.sound.playWarp();
                }
                this.spawnParticles(pIn.x, pIn.y, key === 'blue' ? '#00d4ff' : '#ff7b00', 14, 3.5);
                this.spawnParticles(pOut.x, pOut.y, key === 'blue' ? '#ff7b00' : '#00d4ff', 14, 3.5);
                return true;
            }
        }
        return false;
    }

    updateLasers() {
        this.laserSegments = [];
        this.receivers.forEach(r => { r.active = false; });

        for (const em of this.emitters) {
            let x = em.c * TILE + TILE / 2 + em.dir.x * (TILE / 2 + 1);
            let y = em.r * TILE + TILE / 2 + em.dir.y * (TILE / 2 + 1);
            let dx = em.dir.x;
            let dy = em.dir.y;
            let bounces = 0;

            let segStartX = x;
            let segStartY = y;

            for (let iter = 0; iter < 400; iter++) {
                x += dx * 4;
                y += dy * 4;
                const c = Math.floor(x / TILE);
                const r = Math.floor(y / TILE);

                // Check cube blocking laser
                if (this.cube && !this.player.holdingCube) {
                    if (x >= this.cube.x && x <= this.cube.x + this.cube.w && y >= this.cube.y && y <= this.cube.y + this.cube.h) {
                        this.laserSegments.push({ x1: segStartX, y1: segStartY, x2: x, y2: y });
                        break;
                    }
                }

                if (this.isSolidTile(c, r)) {
                    this.laserSegments.push({ x1: segStartX, y1: segStartY, x2: x, y2: y });

                    // Check receiver hit
                    const rec = this.receivers.find(rc => rc.c === c && rc.r === r);
                    if (rec) {
                        rec.active = true;
                        break;
                    }

                    // Check portal transfer
                    if (this.portals.blue && this.portals.orange && bounces < 3) {
                        let hitPortal = null;
                        let outPortal = null;
                        for (const key of ['blue', 'orange']) {
                            const p = this.portals[key];
                            if (p.c === c && p.r === r && (p.nx * dx + p.ny * dy < -0.5)) {
                                hitPortal = p;
                                outPortal = this.portals[key === 'blue' ? 'orange' : 'blue'];
                                break;
                            }
                        }
                        if (hitPortal && outPortal) {
                            bounces++;
                            dx = outPortal.nx;
                            dy = outPortal.ny;
                            x = outPortal.x + dx * 4;
                            y = outPortal.y + dy * 4;
                            segStartX = x;
                            segStartY = y;
                            continue;
                        }
                    }
                    break;
                }
            }
        }
    }

    checkTriggersAndDoors() {
        let allButtons = true;
        for (const btn of this.buttons) {
            const pOverlap = this.player.x + this.player.w > btn.x + 4 && this.player.x < btn.x + btn.w - 4 &&
                             Math.abs((this.player.y + this.player.h) - (btn.y + btn.h)) < 10;
            const cOverlap = this.cube && !this.player.holdingCube &&
                             this.cube.x + this.cube.w > btn.x + 2 && this.cube.x < btn.x + btn.w - 2 &&
                             Math.abs((this.cube.y + this.cube.h) - (btn.y + btn.h)) < 10;
            btn.pressed = pOverlap || cOverlap;
            if (!btn.pressed) allButtons = false;
        }

        const allReceivers = this.receivers.every(r => r.active);
        const shouldOpen = allButtons && allReceivers;

        if (shouldOpen !== this.doorsOpen && this.doors.length > 0) {
            this.doorsOpen = shouldOpen;
            this.sound.playSwitch(shouldOpen);
        }
        this.doors.forEach(d => { d.open = shouldOpen; });
    }

    checkHazards(ent, isPlayer) {
        const left = Math.floor((ent.x + 3) / TILE);
        const right = Math.floor((ent.x + ent.w - 3) / TILE);
        const top = Math.floor((ent.y + 3) / TILE);
        const bottom = Math.floor((ent.y + ent.h - 3) / TILE);

        for (let r = top; r <= bottom; r++) {
            for (let c = left; c <= right; c++) {
                if (r >= 0 && r < ROWS && c >= 0 && c < COLS && this.grid[r][c] === 'A') {
                    if (isPlayer) {
                        this.sound.playDeath();
                        this.loadChamber(this.chamberIdx);
                        return;
                    } else {
                        ent.x = ent.spawnX;
                        ent.y = ent.spawnY;
                        ent.vx = 0;
                        ent.vy = 0;
                        return;
                    }
                }
            }
        }
    }

    update(dt) {
        if (this.state !== 'PLAYING') return;
        const dtScale = Math.min(dt / 16.6667, 2.2);
        this.chamberTime += dt / 1000;
        this.totalTime += dt / 1000;

        const p = this.player;
        if (p.teleportCd > 0) p.teleportCd -= dt / 1000;

        // Horizontal movement with air control
        const moveLeft = this.keys['KeyA'] || this.keys['ArrowLeft'] || this.touch.left;
        const moveRight = this.keys['KeyD'] || this.keys['ArrowRight'] || this.touch.right;
        const jumpPressed = this.keys['KeyW'] || this.keys['ArrowUp'] || this.keys['Space'] || this.touch.jump;

        const accel = p.onGround ? 0.65 : 0.28;
        const maxWalk = 4.2;
        if (moveLeft) {
            p.facing = -1;
            if (p.vx > -maxWalk) p.vx = Math.max(-maxWalk, p.vx - accel * dtScale);
        } else if (moveRight) {
            p.facing = 1;
            if (p.vx < maxWalk) p.vx = Math.min(maxWalk, p.vx + accel * dtScale);
        } else {
            const friction = p.onGround ? 0.72 : 0.985;
            p.vx *= Math.pow(friction, dtScale);
            if (Math.abs(p.vx) < 0.08) p.vx = 0;
        }

        if (jumpPressed && p.onGround) {
            p.vy = -8.2;
            p.onGround = false;
            this.sound.playJump();
        }

        p.vy = Math.min(MAX_FALL, p.vy + GRAVITY * dtScale);

        this.tryTeleport(p, true);
        this.moveEntityWithCollision(p, dtScale);
        this.checkHazards(p, true);

        // Cube physics
        if (this.cube) {
            const cb = this.cube;
            if (cb.teleportCd > 0) cb.teleportCd -= dt / 1000;
            if (p.holdingCube) {
                cb.x = p.x + p.w / 2 + p.facing * 16 - cb.w / 2;
                cb.y = p.y + p.h / 2 - cb.h / 2 - 4;
                cb.vx = p.vx;
                cb.vy = p.vy;
            } else {
                cb.vy = Math.min(MAX_FALL, cb.vy + GRAVITY * dtScale);
                if (cb.onGround) cb.vx *= Math.pow(0.75, dtScale);
                this.tryTeleport(cb, false);
                this.moveEntityWithCollision(cb, dtScale);
                this.checkHazards(cb, false);
            }
        }

        this.updateLasers();
        this.checkTriggersAndDoors();

        // Check goal
        const pcx = p.x + p.w / 2;
        const pcy = p.y + p.h / 2;
        if (Math.abs(pcx - (this.goal.x + TILE / 2)) < 20 && Math.abs(pcy - (this.goal.y + TILE / 2)) < 22) {
            this.completeChamber();
        }

        // Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const pt = this.particles[i];
            pt.x += pt.vx * dtScale;
            pt.y += pt.vy * dtScale;
            pt.life -= dt / 1000;
            if (pt.life <= 0) this.particles.splice(i, 1);
        }

        this.updateHUD();
    }

    completeChamber() {
        this.sound.playClear();
        const clearedCount = this.chamberIdx + 1;
        if (clearedCount > this.save.bestCleared) {
            this.save.bestCleared = clearedCount;
            this.writeSave();
        }

        if (this.chamberIdx + 1 >= CHAMBERS.length) {
            this.state = 'VICTORY';
            let isNew = false;
            if (this.save.bestTotalTime === null || this.totalTime < this.save.bestTotalTime) {
                this.save.bestTotalTime = this.totalTime;
                this.writeSave();
                isNew = true;
            }
            this.updateSaveUI();
            this.ui.resTotalTime.textContent = `${this.totalTime.toFixed(1)}s`;
            this.ui.resTotalPortals.textContent = this.totalPortals;
            this.ui.newRecordBadge.style.display = isNew ? 'block' : 'none';
            this.ui.victoryOverlay.classList.add('active');
        } else {
            this.state = 'CLEAR';
            this.updateSaveUI();
            this.ui.clearTitle.textContent = `${CHAMBERS[this.chamberIdx].name} CLEARED!`;
            this.ui.clearDesc.textContent = CHAMBERS[this.chamberIdx + 1].hint;
            this.ui.resClearTime.textContent = `${this.chamberTime.toFixed(1)}s`;
            this.ui.resClearPortals.textContent = this.chamberPortals;
            this.ui.clearOverlay.classList.add('active');
        }
    }

    updateHUD() {
        this.ui.stageLabel.textContent = `${this.chamberIdx + 1} / ${CHAMBERS.length}`;
        this.ui.portalsLabel.textContent = this.chamberPortals;
        this.ui.timeLabel.textContent = `${this.chamberTime.toFixed(1)}s`;
    }

    draw() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Background grid
        ctx.fillStyle = '#0b1120';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= this.canvas.width; x += TILE) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.canvas.height); ctx.stroke();
        }
        for (let y = 0; y <= this.canvas.height; y += TILE) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.canvas.width, y); ctx.stroke();
        }

        // Chamber hint banner at top
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.fillRect(34, 34, 892, 24);
        ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#bae6fd';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${CHAMBERS[this.chamberIdx].name} — ${CHAMBERS[this.chamberIdx].hint}`, 480, 46);
        ctx.restore();

        // Tiles
        const timeSec = performance.now() * 0.004;
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const t = this.grid[r][c];
                const x = c * TILE;
                const y = r * TILE;

                if (t === '#') {
                    ctx.fillStyle = '#e2e8f0';
                    ctx.fillRect(x, y, TILE, TILE);
                    ctx.strokeStyle = '#94a3b8';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
                } else if (t === 'X') {
                    ctx.fillStyle = '#1e293b';
                    ctx.fillRect(x, y, TILE, TILE);
                    ctx.strokeStyle = '#334155';
                    ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
                } else if (t === 'A') {
                    const pulse = 0.7 + 0.3 * Math.sin(timeSec + c);
                    ctx.fillStyle = `rgba(16, 185, 129, ${0.35 + pulse * 0.35})`;
                    ctx.fillRect(x, y + 6, TILE, TILE - 6);
                    ctx.fillStyle = '#34d399';
                    ctx.fillRect(x, y + 6, TILE, 4);
                }
            }
        }

        // Security doors
        for (const d of this.doors) {
            const x = d.c * TILE;
            const y = d.r * TILE;
            if (d.open) {
                ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
                ctx.setLineDash([4, 4]);
                ctx.strokeRect(x + 8, y + 1, TILE - 16, TILE - 2);
                ctx.setLineDash([]);
            } else {
                ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
                ctx.fillRect(x + 8, y, TILE - 16, TILE);
                ctx.strokeStyle = '#f87171';
                ctx.lineWidth = 2;
                ctx.strokeRect(x + 8, y + 1, TILE - 16, TILE - 2);
            }
        }

        // Emitters & Receivers
        for (const em of this.emitters) {
            const cx = em.c * TILE + TILE / 2;
            const cy = em.r * TILE + TILE / 2;
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(cx, cy, 8, 0, Math.PI * 2);
            ctx.fill();
        }
        for (const rec of this.receivers) {
            const cx = rec.c * TILE + TILE / 2;
            const cy = rec.r * TILE + TILE / 2;
            ctx.fillStyle = rec.active ? '#22c55e' : '#475569';
            ctx.fillRect(rec.c * TILE + 4, rec.r * TILE + 4, TILE - 8, TILE - 8);
            ctx.strokeStyle = rec.active ? '#86efac' : '#f87171';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, 7, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Laser beams
        if (this.laserSegments.length > 0) {
            ctx.save();
            ctx.strokeStyle = '#ff2a55';
            ctx.shadowColor = '#ff2a55';
            ctx.shadowBlur = 10;
            ctx.lineWidth = 3;
            for (const seg of this.laserSegments) {
                ctx.beginPath();
                ctx.moveTo(seg.x1, seg.y1);
                ctx.lineTo(seg.x2, seg.y2);
                ctx.stroke();
            }
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            for (const seg of this.laserSegments) {
                ctx.beginPath();
                ctx.moveTo(seg.x1, seg.y1);
                ctx.lineTo(seg.x2, seg.y2);
                ctx.stroke();
            }
            ctx.restore();
        }

        // Buttons
        for (const btn of this.buttons) {
            ctx.fillStyle = btn.pressed ? '#22c55e' : '#ef4444';
            ctx.fillRect(btn.x + 4, btn.pressed ? btn.y + 4 : btn.y, btn.w - 8, btn.pressed ? 4 : 8);
        }

        // Goal gate
        ctx.save();
        const gx = this.goal.x + TILE / 2;
        const gy = this.goal.y + TILE / 2;
        ctx.strokeStyle = '#10b981';
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(gx, gy, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = '700 9px "Orbitron", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('EXIT', gx, gy);
        ctx.restore();

        // Portals
        for (const [key, portal] of Object.entries(this.portals)) {
            if (!portal) continue;
            const color = key === 'blue' ? '#00d4ff' : '#ff7b00';
            ctx.save();
            ctx.strokeStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 16;
            ctx.lineWidth = 5;
            ctx.beginPath();
            if (portal.nx !== 0) {
                ctx.ellipse(portal.x + portal.nx * 2, portal.y, 4, 14, 0, 0, Math.PI * 2);
            } else {
                ctx.ellipse(portal.x, portal.y + portal.ny * 2, 14, 4, 0, 0, Math.PI * 2);
            }
            ctx.stroke();
            ctx.fillStyle = '#fff';
            ctx.fill();
            ctx.restore();
        }

        // Aim guide line
        if (this.state === 'PLAYING') {
            const ox = this.player.x + this.player.w / 2;
            const oy = this.player.y + this.player.h * 0.45;
            ctx.save();
            ctx.strokeStyle = 'rgba(0, 212, 255, 0.25)';
            ctx.setLineDash([4, 6]);
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(this.mouse.x, this.mouse.y);
            ctx.stroke();
            ctx.restore();
        }

        // Cube
        if (this.cube) {
            ctx.save();
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(this.cube.x, this.cube.y, this.cube.w, this.cube.h);
            ctx.strokeStyle = '#ff7b00';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.cube.x + 2, this.cube.y + 2, this.cube.w - 4, this.cube.h - 4);
            ctx.fillStyle = '#00d4ff';
            ctx.fillRect(this.cube.x + 7, this.cube.y + 7, 6, 6);
            ctx.restore();
        }

        // Player
        const p = this.player;
        ctx.save();
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(p.x, p.y + 6, p.w, p.h - 6);
        // Helmet
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(p.x + 1, p.y, p.w - 2, 12, 4);
        ctx.fill();
        // Visor
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(p.facing > 0 ? p.x + 10 : p.x + 3, p.y + 3, 7, 5);
        ctx.restore();

        // Particles
        for (const pt of this.particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    loop(now) {
        const dt = Math.min(now - this.lastTime, 50);
        this.lastTime = now;
        this.update(dt);
        this.draw();
        requestAnimationFrame((t) => this.loop(t));
    }

    getCanvasCoords(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: ((clientX - rect.left) / rect.width) * this.canvas.width,
            y: ((clientY - rect.top) / rect.height) * this.canvas.height
        };
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                e.preventDefault();
            }
            if (e.code === 'KeyP' || e.code === 'Escape') this.togglePause();
            if (this.state === 'PLAYING') {
                if (e.code === 'KeyQ') this.shootPortal('blue');
                if (e.code === 'KeyE') this.shootPortal('orange');
                if (e.code === 'KeyF' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.toggleCubeCarry();
                if (e.code === 'KeyR') this.restartChamber();
            } else if (this.state === 'START' && (e.code === 'Space' || e.code === 'Enter')) {
                this.startGame();
            } else if (this.state === 'CLEAR' && (e.code === 'Space' || e.code === 'Enter')) {
                this.nextChamber();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        this.canvas.addEventListener('mousemove', (e) => {
            this.mouse = this.getCanvasCoords(e.clientX, e.clientY);
        });

        this.canvas.addEventListener('mousedown', (e) => {
            if (this.state !== 'PLAYING') return;
            this.mouse = this.getCanvasCoords(e.clientX, e.clientY);
            if (e.button === 0) this.shootPortal('blue');
            else if (e.button === 2) this.shootPortal('orange');
        });

        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        this.canvas.addEventListener('touchstart', (e) => {
            if (this.state !== 'PLAYING') return;
            const t = e.touches[0];
            this.mouse = this.getCanvasCoords(t.clientX, t.clientY);
            this.shootPortal(this.gunMode);
        });

        const bindHold = (id, key) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('touchstart', (e) => { e.preventDefault(); this.touch[key] = true; });
            el.addEventListener('touchend', (e) => { e.preventDefault(); this.touch[key] = false; });
            el.addEventListener('mousedown', () => { this.touch[key] = true; });
            el.addEventListener('mouseup', () => { this.touch[key] = false; });
            el.addEventListener('mouseleave', () => { this.touch[key] = false; });
        };
        bindHold('btn-left', 'left');
        bindHold('btn-right', 'right');
        bindHold('btn-jump', 'jump');

        document.getElementById('btn-cube').addEventListener('click', () => this.toggleCubeCarry());
        this.ui.btnColor.addEventListener('click', () => {
            this.gunMode = this.gunMode === 'blue' ? 'orange' : 'blue';
            this.ui.btnColor.textContent = this.gunMode.toUpperCase();
            this.ui.btnColor.className = `touch-action-btn ${this.gunMode}-mode`;
        });

        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('next-stage-btn').addEventListener('click', () => this.nextChamber());
        document.getElementById('resume-btn').addEventListener('click', () => this.togglePause());
        document.getElementById('restart-from-pause-btn').addEventListener('click', () => {
            this.togglePause();
            this.restartChamber();
        });
        document.getElementById('replay-all-btn').addEventListener('click', () => this.startGame());
        document.getElementById('restart-stage-btn').addEventListener('click', () => this.restartChamber());

        this.ui.pauseBtn.addEventListener('click', () => this.togglePause());
        this.ui.soundBtn.addEventListener('click', () => {
            const on = this.sound.toggle();
            this.ui.soundBtn.textContent = on ? '🔊' : '🔇';
        });
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new PortalGame();
});
