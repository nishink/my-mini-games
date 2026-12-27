const games = [
    {
        id: "mini-rpg-saga",
        title: "Mini RPG Saga",
        phase: "main",
        description: "全てのコンポーネントを統合した大作RPG。冒険、戦闘、アイテム収集の集大成。",
        icon: "🌟",
        path: "mini-rpg-saga/public/index.html",
        featured: true
    },
    // 第1期
    {
        id: "mini-action",
        title: "Action",
        phase: "phase1",
        description: "ジャンプとショットで進む横スクロールアクションゲーム。",
        icon: "🏃",
        path: "mini-action/public/index.html"
    },
    {
        id: "mini-roguelike",
        title: "Roguelike",
        phase: "phase1",
        description: "ターン制で進行するグリッドベースのダンジョン探索RPG。",
        icon: "🗡️",
        path: "mini-roguelike/public/index.html"
    },
    {
        id: "mini-snake",
        title: "Snake",
        phase: "phase1",
        description: "エサを食べてヘビを長く成長させるクラシックアーケード。",
        icon: "🐍",
        path: "mini-snake/public/index.html"
    },
    {
        id: "mini-shmup",
        title: "SHMUP",
        phase: "phase1",
        description: "敵の弾幕を避けながら戦う縦スクロールシューティング。",
        icon: "🚀",
        path: "mini-shmup/public/index.html"
    },
    {
        id: "mini-sokoban",
        title: "Sokoban",
        phase: "phase1",
        description: "倉庫の荷物を指定の位置に押し運ぶ論理パズルゲーム。",
        icon: "📦",
        path: "mini-sokoban/public/index.html"
    },
    {
        id: "mini-clicker",
        title: "Clicker",
        phase: "phase1",
        description: "クリックと自動生産施設で数値を爆発的に増やす放置ゲーム。",
        icon: "🖱️",
        path: "mini-clicker/public/index.html"
    },
    {
        id: "mini-defense",
        title: "Defense",
        phase: "phase1",
        description: "防衛塔を配置して敵の侵攻を食い止めるタワーディフェンス。",
        icon: "🏰",
        path: "mini-defense/public/index.html"
    },
    // 第2期
    {
        id: "mini-tetris",
        title: "Tetris",
        phase: "phase2",
        description: "落ちてくるブロックを横一列に揃えて消していく定番パズル。",
        icon: "🧱",
        path: "mini-tetris/public/index.html"
    },
    {
        id: "mini-puyo",
        title: "Puyo",
        phase: "phase2",
        description: "同色のぷよを4つ繋げて消し、大連鎖を狙う落ち物パズル。",
        icon: "💧",
        path: "mini-puyo/public/index.html"
    },
    {
        id: "mini-jumper",
        title: "Jumper",
        phase: "phase2",
        description: "足場を乗り継いでどこまでも高く登り続ける無限ジャンプ。",
        icon: "🦘",
        path: "mini-jumper/public/index.html"
    },
    {
        id: "mini-racer",
        title: "Racer",
        phase: "phase2",
        description: "トップダウン視点のハイスピードレースゲーム。",
        icon: "🏎️",
        path: "mini-racer/public/index.html"
    },
    {
        id: "mini-2048",
        title: "2048",
        phase: "phase2",
        description: "数字タイルをスライドして合算し、「2048」を目指すパズル。",
        icon: "🔢",
        path: "mini-2048/public/index.html"
    },
    {
        id: "mini-typer",
        title: "Typer",
        phase: "phase2",
        description: "タイピングの速度と正確さで敵を倒すタイピングゲーム。",
        icon: "⌨️",
        path: "mini-typer/public/index.html"
    },
    {
        id: "mini-manager",
        title: "Manager",
        phase: "phase2",
        description: "素材を仕入れてポーションを作り販売する店舗経営シミュレーション。",
        icon: "🧪",
        path: "mini-manager/public/index.html"
    },
    {
        id: "mini-stealth",
        title: "Stealth",
        phase: "phase2",
        description: "敵の視野や巡回ルートを避けながらゴールを目指す潜入アクション。",
        icon: "🕵️",
        path: "mini-stealth/public/index.html"
    },
    {
        id: "mini-golf",
        title: "Golf",
        phase: "phase2",
        description: "物理演算を利用し、壁の反射を計算してカップインを狙うゴルフ。",
        icon: "⛳",
        path: "mini-golf/public/index.html"
    },
    {
        id: "mini-wordle",
        title: "Wordle",
        phase: "phase2",
        description: "ヒントを頼りに5文字の英単語を当てる言葉パズル。",
        icon: "🔤",
        path: "mini-wordle/public/index.html"
    },
    // 第3期
    {
        id: "mini-quest",
        title: "Quest",
        phase: "phase3",
        description: "広大な2Dフィールドを探索する、クラシックなRPGプロトタイプ。",
        icon: "🗺️",
        path: "mini-quest/public/index.html"
    },
    {
        id: "mini-wizard",
        title: "Wizard",
        phase: "phase3",
        description: "ワイヤーフレーム風の3D迷宮を探索する主観視点ダンジョンRPG。",
        icon: "🏰",
        path: "mini-wizard/public/index.html"
    },
    {
        id: "mini-story",
        title: "Story",
        phase: "phase3",
        description: "選択肢によって物語が変化する、ビジュアルノベルエンジン。",
        icon: "📖",
        path: "mini-story/public/index.html"
    },
    {
        id: "mini-craft",
        title: "Craft",
        phase: "phase3",
        description: "ブロックを配置・破壊して自由に世界を作るサンドボックス。",
        icon: "🧱",
        path: "mini-craft/public/index.html"
    },
    // RPGコンポーネント
    {
        id: "mini-battle",
        title: "Battle",
        phase: "rpg-comp",
        description: "戦闘シーンに特化したターン制コマンドバトルシステム。",
        icon: "⚔️",
        path: "mini-battle/public/index.html"
    },
    {
        id: "mini-loot",
        title: "Loot",
        phase: "rpg-comp",
        description: "ランダムな報酬獲得とインベントリを管理するアイテムシステム。",
        icon: "💎",
        path: "mini-loot/public/index.html"
    },
    {
        id: "mini-hero",
        title: "Hero",
        phase: "rpg-comp",
        description: "キャラクターの経験値、レベルアップ、ステータス成長システム。",
        icon: "🦸",
        path: "mini-hero/public/index.html"
    },
    // 第4期
    {
        id: "mini-deck",
        title: "Deck",
        phase: "phase4",
        description: "カードを選択・構築して敵と戦うデッキ構築型カードバトル。",
        icon: "🃏",
        path: "mini-deck/public/index.html"
    },
    {
        id: "mini-reversi",
        title: "Reversi",
        phase: "phase4",
        description: "AI対戦を搭載した定番のボードゲーム（オセロ）。",
        icon: "⚪",
        path: "mini-reversi/public/index.html"
    },
    {
        id: "mini-shogi",
        title: "Shogi",
        phase: "phase4",
        description: "5x5マスのミニ将棋（5五将棋）。AI対戦、駒の成りと持ち駒を再現。",
        icon: "☖",
        path: "mini-shogi/public/index.html"
    },
    {
        id: "mini-dice",
        title: "Dice RPG",
        phase: "phase4",
        description: "ダイスを振って進むすごろくRPG。戦闘、宿屋、トラップ、装備強化を搭載。",
        icon: "🎲",
        path: "mini-dice/public/index.html"
    },
    {
        id: "mini-hex",
        title: "Hex",
        phase: "phase4",
        description: "六角形グリッドを用いた領土拡大ボードゲーム。複製とジャンプを使いこなして盤面を支配しよう。",
        icon: "🛑",
        path: "mini-hex/public/index.html"
    },
    {
        id: "mini-mines",
        title: "Mines",
        phase: "phase4",
        description: "地雷を避けてすべての安全なマスを開ける定番パズル。クリックとフラグを切り替えて慎重に進もう。",
        icon: "💣",
        path: "mini-mines/public/index.html"
    },
    {
        id: "mini-solitaire",
        title: "Solitaire",
        phase: "phase4",
        description: "トランプの定番クロンダイク・ソリティア。AからKへ順番にカードを並べ替えよう。",
        icon: "🃏",
        path: "mini-solitaire/public/index.html"
    },
    // 第5期
    {
        id: "mini-logic",
        title: "Logic",
        phase: "phase5",
        description: "数字のヒントを解き明かしドット絵を完成させるお絵かきロジック（ピクロス）。",
        icon: "🧩",
        path: "mini-logic/public/index.html"
    },
    {
        id: "mini-sudoku",
        title: "Sudoku",
        phase: "phase5",
        description: "定番の9x9数独（ナンプレ）。候補数字を書き込めるメモ機能や関連ハイライトを搭載。",
        icon: "🔢",
        path: "mini-sudoku/public/index.html"
    },
    // 第5期B
    {
        id: "mini-pipe",
        title: "Pipe",
        phase: "phase5",
        description: "パイプを回転させて水源からゴールまで水を届けるパズル。全パイプを繋いでパーフェクトを目指せ！",
        icon: "🔧",
        path: "mini-pipe/public/index.html"
    },
    {
        id: "mini-lights",
        title: "Lights",
        phase: "phase5",
        description: "クリックするとそのマスと上下左右のライトが反転。全てのライトを消灯させれば脱出！少ない手数でSランクを狙え。",
        icon: "💡",
        path: "mini-lights/public/index.html"
    },
    {
        id: "mini-slide",
        title: "Slide",
        phase: "phase5",
        description: "空きマスに隣接するタイルをスライドして数字を順番に並べる定番パズル。3×3〜5×5の3サイズ、矢印キーにも対応！",
        icon: "🔲",
        path: "mini-slide/public/index.html"
    },
    {
        id: "mini-match3",
        title: "Match 3",
        phase: "phase5",
        description: "同じ色のジェムを3つ以上並べて消すパズル。4つで矢印ジェム、5つで爆弾ジェムが生成！連鎖コンボで高スコアを狙え。",
        icon: "💎",
        path: "mini-match3/public/index.html"
    },
    {
        id: "mini-sort",
        title: "Sort",
        phase: "phase5",
        description: "色水を試験管に注ぎ分けて、同じ色を揃える整理パズル。Undoとベスト記録にも対応。",
        icon: "🧪",
        path: "mini-sort/public/index.html"
    },
    {
        id: "mini-connect",
        title: "Connect",
        phase: "phase5",
        description: "線で繋がった点を一度ずつ巡り、全てを一筆書きで繋ぐロジックパズル。3ステージ収録。",
        icon: "✦",
        path: "mini-connect/public/index.html"
    },
    {
        id: "mini-tangram",
        title: "Tangram",
        phase: "phase5",
        description: "図形のピースをドラッグして影に合わせるシルエットパズル。回転と吸着で3ステージに挑戦。",
        icon: "◇",
        path: "mini-tangram/public/index.html"
    },
    {
        id: "mini-physics",
        title: "Physics",
        phase: "phase6",
        description: "重力の向きを切り替えて壁を避け、光るゴールへ進む物理パズル。3ステージ収録。",
        icon: "◈",
        path: "mini-physics/public/index.html"
    },
    {
        id: "mini-pinball",
        title: "Pinball",
        phase: "phase6",
        description: "左右のフリッパーとバンパーを活用してボールを返し続け、ハイスコアを狙うシンプルピンボール。",
        icon: "◎",
        path: "mini-pinball/public/index.html"
    },
    {
        id: "mini-bounce",
        title: "Bounce",
        phase: "phase6",
        description: "パドルでボールを返し続け、ブロックを全滅させてハイスコアを狙うシンプルなブロック崩し。",
        icon: "◉",
        path: "mini-bounce/public/index.html"
    },
    {
        id: "mini-hoop",
        title: "Hoop",
        phase: "phase6",
        description: "角度と力を調整して、フリースローを連続で決めるスポーツゲーム。",
        icon: "🏀",
        path: "mini-hoop/public/index.html"
    },
    {
        id: "mini-darts",
        title: "Darts",
        phase: "phase6",
        description: "狙いを定めてダーツを投げ、的の中心へ近づける簡単なスコアゲーム。",
        icon: "🎯",
        path: "mini-darts/public/index.html"
    },
    {
        id: "mini-pool",
        title: "Pool",
        phase: "phase6",
        description: "手球の角度とパワーを読み、反射と摩擦を使ってCPUより先に自分の球を落とすビリヤード。",
        icon: "🎱",
        path: "mini-pool/public/index.html"
    },
    {
        id: "mini-bowling",
        title: "Bowling",
        phase: "phase6",
        description: "ライン、パワー、左右のスピンを決めて10本のピンを倒す5フレームのボウリング。",
        icon: "🎳",
        path: "mini-bowling/public/index.html"
    },
    {
        id: "mini-soccer",
        title: "Soccer",
        phase: "phase6",
        description: "コースとパワーの目押しシュート＆相手のコースを読み切る守護神セーブ！PK戦特化ゲーム。",
        icon: "⚽",
        path: "mini-soccer/public/index.html"
    },
    {
        id: "mini-curling",
        title: "Curling",
        phase: "phase6",
        description: "投球パワーとカールを読み、スイープで摩擦を操ってハウスの中心を奪い合う氷上の知略戦。",
        icon: "🥌",
        path: "mini-curling/public/index.html"
    },
    {
        id: "mini-skate",
        title: "Skate",
        phase: "phase6",
        description: "障害物を跳び越え、空中でトリックを決めて着地せよ！コンボを繋ぐストリートスケート。",
        icon: "🛹",
        path: "mini-skate/public/index.html"
    },
    // 第7期: シミュレーション＆経営
    {
        id: "mini-alchemy",
        title: "Alchemy",
        phase: "phase7",
        description: "4大元素から未知の物質を調合！新レシピを発見し、依頼に応えて工房を発展させる錬金術シミュレーション。",
        icon: "⚗️",
        path: "mini-alchemy/public/index.html"
    },
    {
        id: "mini-farm",
        title: "Farm",
        phase: "phase7",
        description: "作物を育てて水やりし、実った野菜を収穫・出荷！設備を強化して農地を広げる農園経営シミュレーション。",
        icon: "🌾",
        path: "mini-farm/public/index.html"
    },
    {
        id: "mini-traffic",
        title: "Traffic",
        phase: "phase7",
        description: "信号を切り替えて東西・南北の交通流を管制！衝突事故と大渋滞を防ぐ交通整理シミュレーション。",
        icon: "🚦",
        path: "mini-traffic/public/index.html"
    },
    {
        id: "mini-bridge",
        title: "Bridge",
        phase: "phase7",
        description: "予算内で頑丈なトラス橋を設計！車両の通過荷重と応力を見極めて崩落を防ぐ橋梁建築物理パズル。",
        icon: "🌉",
        path: "mini-bridge/public/index.html"
    },
    {
        id: "mini-zoo",
        title: "Zoo",
        phase: "phase7",
        description: "動物たちや売店を配置して来園者の満足度アップ！世界一のサファリパークを目指す動物園経営シミュレーション。",
        icon: "🦁",
        path: "mini-zoo/public/index.html"
    },
    {
        id: "mini-vending",
        title: "Vending",
        phase: "phase7",
        description: "天候や時間帯による客層を読んでドリンクを仕入れ・補充！売り切れゼロを目指す自販機在庫管理シミュレーション。",
        icon: "🥫",
        path: "mini-vending/public/index.html"
    },
    {
        id: "mini-factory",
        title: "Factory",
        phase: "phase7",
        description: "ベルトコンベアを配置して工場ラインを構築し、流れてくる製品を正しい出荷口へ届ける工場パズル＆シミュレーション。",
        icon: "🏭",
        path: "mini-factory/public/index.html"
    },
    {
        id: "mini-ship",
        title: "Ship",
        phase: "phase7",
        description: "貿易船を指揮し、各地の特産品を売買して財を成す！風と海流を読み大海商を目指す海洋交易シミュレーション。",
        icon: "⛵",
        path: "mini-ship/public/index.html"
    },
    {
        id: "mini-market",
        title: "Market",
        phase: "phase7",
        description: "リアルタイムチャートとニュース速報を読み解き、コモディティや株を売買して1000万円を目指す相場シミュレーション。",
        icon: "📈",
        path: "mini-market/public/index.html"
    },
    {
        id: "mini-bakery",
        title: "Bakery",
        phase: "phase7",
        description: "オーブンで香ばしいパンを焼き上げ、来店客の注文通りに素早く提供！五つ星を目指すベーカリー経営シミュレーション。",
        icon: "🥐",
        path: "mini-bakery/public/index.html"
    },
    // 第8期
    {
        id: "mini-defender",
        title: "Defender",
        phase: "phase8",
        description: "全方位360度から迫るインベーダーを固定砲台「セントラル・コア」で迎え撃て！ローグライト強化でタレットを限界突破させる全方位アーケードシューティング。",
        icon: "🛡️",
        path: "mini-defender/public/index.html"
    },
    {
        id: "mini-runner",
        title: "Runner",
        phase: "phase8",
        description: "ネオン煌めくサイバーパンク都市を跳べ！ジャンプ・スライディング・空中ダッシュを駆使して超音速の彼方を目指すハイスピード・パルクールアクション。",
        icon: "🏃",
        path: "mini-runner/public/index.html"
    },
    {
        id: "mini-climb",
        title: "Climb",
        phase: "phase8",
        description: "崩落する峻険な絶壁を登り続けろ！落石や崩れる足場を回避し、ウォールキックを駆使して前人未踏の頂を目指す縦スクロール・クライミングアクション。",
        icon: "🧗",
        path: "mini-climb/public/index.html"
    },
    {
        id: "mini-grappling",
        title: "Grappling",
        phase: "phase8",
        description: "光のワイヤーを放ち、振り子の遠心力で摩天楼を飛翔せよ！ブーストリングや多彩なアンカーを駆使して限界滑空を目指す物理スイングアクション。",
        icon: "🪝",
        path: "mini-grappling/public/index.html"
    },
    {
        id: "mini-bomber",
        title: "Bomber",
        phase: "phase8",
        description: "爆弾を仕掛けてソフトブロックを破壊し、道を切り開け！アイテム回収と連鎖爆破で敵ドローンを殲滅するクラシック・グリッドボムアクション。",
        icon: "💣",
        path: "mini-bomber/public/index.html"
    },
    {
        id: "mini-portal",
        title: "Portal",
        phase: "phase8",
        description: "青とオレンジのワープ空間を壁や床に撃ち込み、運動量保存のフリング跳躍やキューブ・レーザーギミックを解き明かすパズルアクション。",
        icon: "🌀",
        path: "mini-portal/public/index.html"
    },
    {
        id: "mini-bullet",
        title: "Bullet",
        phase: "phase8",
        description: "極小コアで弾幕を紙一重でかすめろ！GRAZEでスコア倍率とHYPERゲージを溜め、ハイパーパルスで全弾を撃ち返す弾幕回避アクション。",
        icon: "✨",
        path: "mini-bullet/public/index.html"
    },
    {
        id: "mini-dig",
        title: "Dig",
        phase: "phase8",
        description: "ドリルで地下深くへと掘り進み、希少鉱石やジェムを採掘！酸素管理とマシンアップグレードを駆使して惑星深部へ挑む地下採掘アクション。",
        icon: "⛏️",
        path: "mini-dig/public/index.html"
    },
    {
        id: "mini-sub",
        title: "Sub",
        phase: "phase8",
        description: "暗闇の深海海溝へ潜水艦でダイブ！ソナーで機雷や遺物を探知し、魚雷で深海生物を撃退しながら最深記録へ挑む潜水艦探索アクション。",
        icon: "🤿",
        path: "mini-sub/public/index.html"
    },
    {
        id: "mini-jump-rope",
        title: "Jump Rope",
        phase: "phase8",
        description: "ビートに同期して回転する光のロープをジャンプ！加速するBPMや逆回転・ダブルダッチを攻略してフィーバーを繋ぐリズム縄跳びアクション。",
        icon: "⚡",
        path: "mini-jump-rope/public/index.html"
    },
    // 第9期: RPGバリエーション
    {
        id: "mini-snake-rpg",
        title: "Snake RPG",
        phase: "phase9",
        description: "スネークの成長と探索に敵バトル、レベルアップ、宝箱、ボス戦を組み合わせたRPGアクション。",
        icon: "🐍",
        path: "mini-snake-rpg/public/index.html"
    },
    {
        id: "mini-monster",
        title: "Monster",
        phase: "phase9",
        description: "野生モンスターを探索・観察して捕獲！タイプ違いの仲間を育て、レベル10で進化させるモンスター育成RPG。",
        icon: "🧬",
        path: "mini-monster/public/index.html"
    },
    {
        id: "mini-dungeon-id",
        title: "Dungeon Idle",
        phase: "phase9",
        description: "勇者がダンジョンを自動攻略！放置とオフライン報酬、装備強化で深い階層を目指す放置型RPG。",
        icon: "🏰",
        path: "mini-dungeon-id/public/index.html"
    },
    {
        id: "mini-blacksmith",
        title: "Blacksmith",
        phase: "phase9",
        description: "揺れるタイミングゲージに合わせて武器を鍛造！判定精度で品質と報酬が変わるリズムゲーム。",
        icon: "⚒️",
        path: "mini-blacksmith/public/index.html"
    },
    {
        id: "mini-library",
        title: "Library",
        phase: "phase9",
        description: "魔法書の紋章を見極めて炎・水・森の書架へ分類！コンボと時間ボーナスで知識記録を伸ばすスピードパズル。",
        icon: "📚",
        path: "mini-library/public/index.html"
    },
    {
        id: "mini-graveyard",
        title: "Graveyard",
        phase: "phase9",
        description: "墓地のアンデッドを育て、侵入する勇者を迎え撃つリバース・タワーディフェンス。",
        icon: "🪦",
        path: "mini-graveyard/public/index.html"
    },
    {
        id: "mini-healer",
        title: "Healer",
        phase: "phase9",
        description: "攻撃手段を持たないヒーラーとして回復と支援を使い分け、勇者の一行を勝利へ導く。",
        icon: "💚",
        path: "mini-healer/public/index.html"
    },
    {
        id: "mini-berserk",
        title: "Berserk",
        phase: "phase9",
        description: "敵の攻撃を受けて怒りを蓄え、限界突破の一撃を叩き込むアクションゲーム。",
        icon: "😡",
        path: "mini-berserk/public/index.html"
    },
    {
        id: "mini-merchant",
        title: "Merchant",
        phase: "phase9",
        description: "冒険者の旅支度を観察して道具を仕入れ、注文に合わせて販売する商店経営ゲーム。",
        icon: "🛍️",
        path: "mini-merchant/public/index.html"
    },
    {
        id: "mini-fishing",
        title: "Fishing",
        phase: "phase10",
        description: "水面の合図を見極めて釣り上げ、魚図鑑のコンプリートを目指そう。",
        icon: "🎣",
        path: "mini-fishing/public/index.html"
    },
    {
        id: "mini-memory",
        title: "Memory",
        phase: "phase10",
        description: "カードをめくってペアを揃える神経衰弱。少ない手数と素早い判断で記録更新。",
        icon: "🃏",
        path: "mini-memory/public/index.html"
    },
    {
        id: "mini-rhythm",
        title: "Rhythm",
        phase: "phase10",
        description: "流れてくるビートに合わせてボタンを押し、コンボと判定精度を伸ばそう。",
        icon: "🎵",
        path: "mini-rhythm/public/index.html"
    },
    {
        id: "mini-cleaning",
        title: "Cleaning",
        phase: "phase10",
        description: "制限時間内に壁の汚れを見つけてタップ！隅々まで磨いて清掃率100%を目指す。",
        icon: "🧽",
        path: "mini-cleaning/public/index.html"
    },
    {
        id: "mini-pancake",
        title: "Pancake",
        phase: "phase10",
        description: "左右に揺れるパンケーキをぴったり重ね、崩さず高く積み上げよう。",
        icon: "🥞",
        path: "mini-pancake/public/index.html"
    },
    {
        id: "mini-drawing",
        title: "Drawing",
        phase: "phase10",
        description: "画面に描いた線を足場や橋にして、物理オブジェクトをゴールへ導くパズル。",
        icon: "✏️",
        path: "mini-drawing/public/index.html"
    },
    {
        id: "mini-shadow",
        title: "Shadow",
        phase: "phase10",
        description: "特徴的な影のシルエットから正体を推理する観察クイズ。",
        icon: "🌘",
        path: "mini-shadow/public/index.html"
    },
    {
        id: "mini-coding",
        title: "Coding",
        phase: "phase10",
        description: "命令ブロックを並べてロボットを動かし、障害物を避けてゴールへ導こう。",
        icon: "🤖",
        path: "mini-coding/public/index.html"
    },
    {
        id: "mini-math",
        title: "Math",
        phase: "phase10",
        description: "制限時間内に次々出題される計算問題へ答え、連続正解をつなぐ脳トレ。",
        icon: "➗",
        path: "mini-math/public/index.html"
    },
    {
        id: "mini-flag",
        title: "Flag",
        phase: "phase10",
        description: "世界各国の国旗を見分けて国名を当てるクイズ。全問正解を目指そう。",
        icon: "🏳️",
        path: "mini-flag/public/index.html"
    },
    {
        id: "mini-sky",
        title: "Sky",
        phase: "phase10",
        description: "星座の星を順番につないで夜空に星々の物語を描くパズル。",
        icon: "✨",
        path: "mini-sky/public/index.html"
    },
    {
        id: "mini-pizza",
        title: "Pizza",
        phase: "phase10",
        description: "注文票を見ながらトッピングを正しく配置し、焼きたてピザを完成させよう。",
        icon: "🍕",
        path: "mini-pizza/public/index.html"
    },
    {
        id: "mini-waiter",
        title: "Waiter",
        phase: "phase10",
        description: "テーブルの注文を覚えて料理を運び、忙しいレストランを切り盛りする配膳ゲーム。",
        icon: "🍽️",
        path: "mini-waiter/public/index.html"
    },
    {
        id: "mini-balance",
        title: "Balance",
        phase: "phase10",
        description: "傾く台の重心を読みながらブロックを積み、崩れる前に高さを伸ばそう。",
        icon: "⚖️",
        path: "mini-balance/public/index.html"
    },
    {
        id: "mini-search",
        title: "Search",
        phase: "phase10",
        description: "散らかった部屋の中から指定されたアイテムを探し出す観察ゲーム。",
        icon: "🔎",
        path: "mini-search/public/index.html"
    },
    {
        id: "mini-color",
        title: "Color",
        phase: "phase10",
        description: "色見本を色相のグラデーション順に並べ替えて感覚を研ぎ澄ませよう。",
        icon: "🎨",
        path: "mini-color/public/index.html"
    },
    {
        id: "mini-pop",
        title: "Pop",
        phase: "phase10",
        description: "次々現れる泡を割ってコンボをつなぐ、気軽で爽快なリラックスゲーム。",
        icon: "🫧",
        path: "mini-pop/public/index.html"
    },
    {
        id: "mini-weather",
        title: "Weather",
        phase: "phase10",
        description: "雲を動かして雨を畑へ届け、作物を元気に育てる天気パズル。",
        icon: "🌦️",
        path: "mini-weather/public/index.html"
    },
    {
        id: "mini-pet",
        title: "Pet",
        phase: "phase10",
        description: "ごはんや遊びでデジタルペットのお世話をして、成長を見守ろう。",
        icon: "🐾",
        path: "mini-pet/public/index.html"
    },
    {
        id: "mini-capsule",
        title: "Capsule",
        phase: "phase10",
        description: "カプセルトイを回してコレクションを集めるワクワクのガチャゲーム。",
        icon: "🧸",
        path: "mini-capsule/public/index.html"
    },
    {
        id: "mini-evolution",
        title: "Evolution",
        phase: "phase10",
        description: "同じ生物を合体させて進化させ、限られた盤面で究極種を目指すパズル。",
        icon: "🧬",
        path: "mini-evolution/public/index.html"
    }
];

function createGameCard(game) {
    const card = document.createElement('a');
    card.href = game.path;
    
    if (game.featured) {
        card.className = 'game-card featured';
        card.innerHTML = `
            <div class="emoji">${game.icon}</div>
            <div class="card-info">
                <h3>${game.title}</h3>
                <p><strong>[MAIN PROJECT]</strong> ${game.description}</p>
            </div>
        `;
    } else {
        card.className = 'game-card';
        card.innerHTML = `
            <div class="emoji">${game.icon}</div>
            <h3>${game.title}</h3>
            <p>${game.description}</p>
        `;
    }
    
    return card;
}

function renderGames(filter = 'all') {
    const grid = document.getElementById('game-grid');
    const featuredContainer = document.getElementById('main-project-container');
    
    // 一旦クリア
    grid.innerHTML = '';
    featuredContainer.innerHTML = '';
    
    // メイン（Featured）は「all」の時のみ上部に表示
    const mainGame = games.find(g => g.featured);
    if (mainGame && (filter === 'all' || filter === 'main')) {
        featuredContainer.appendChild(createGameCard(mainGame));
        featuredContainer.style.display = 'flex';
    } else {
        featuredContainer.style.display = 'none';
    }
    
    // グリッド用ゲームのフィルタリングとレンダリング
    const filteredGames = games.filter(g => !g.featured && (filter === 'all' || g.phase === filter));
    
    filteredGames.forEach(game => {
        grid.appendChild(createGameCard(game));
    });
}

function setupFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // アクティブクラスの切り替え
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // 描画
            const filterValue = btn.getAttribute('data-filter');
            renderGames(filterValue);
        });
    });
}

window.addEventListener('DOMContentLoaded', () => {
    renderGames();
    setupFilters();
});
