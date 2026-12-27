const $ = (id) => document.getElementById(id);
const enemies = [
  { name: '洞窟ゴブリン', icon: '👺', hp: 40, damage: 13 },
  { name: '鎧のオーガ', icon: '👹', hp: 58, damage: 18 },
  { name: '炎竜ヴァルガ', icon: '🐉', hp: 76, damage: 23 }
];
let hp = 100, rage = 0, kills = 0, combo = 0, round = 0, enemyHp = 40, counter = 4, guarded = false, running = false, loop = null, lastAction = 0;
function update() {
  $('hpText').textContent = `${hp} / 100`; $('hpBar').style.width = `${hp}%`;
  $('kills').textContent = `${kills} / 3`; $('combo').textContent = combo;
  $('rageText').textContent = `${rage}%`; $('rageBar').style.width = `${rage}%`;
  $('berserk').disabled = rage < 100 || !running;
  $('roundTag').textContent = `ROUND ${Math.min(round + 1, 3)}`;
  $('foeName').textContent = enemies[round]?.name || '勝利';
  $('foeIcon').textContent = enemies[round]?.icon || '🏆';
  $('foeHp').textContent = `${Math.max(0, Math.ceil(enemyHp))} / ${enemies[round]?.hp || 0}`;
  $('foeBar').style.width = `${Math.max(0, enemyHp / (enemies[round]?.hp || 1) * 100)}%`;
  $('enemyIntent').innerHTML = guarded ? '回避態勢！' : `敵の反撃まで <b>${counter}</b>`;
}
function announce(text, impact = '') {
  $('feed').textContent = text; $('impact').textContent = impact || 'VS';
  $('impact').classList.remove('hit'); void $('impact').offsetWidth; $('impact').classList.add('hit');
}
function strike(damage, rageGain, label) {
  if (!running) return;
  enemyHp -= damage; rage = Math.min(100, rage + rageGain); combo++;
  announce(`${label}！ ${damage} ダメージ、怒り +${rageGain}`, label === '暴走攻撃' ? 'BOOM!' : 'HIT!');
  if (enemyHp <= 0) {
    kills++; round++;
    if (round >= 3) return finish(true);
    enemyHp = enemies[round].hp; counter = 4; rage = Math.min(100, rage + 20);
    announce(`${enemies[round - 1].name}を撃破！次の敵が現れた`, 'NEXT!');
  }
  update();
}
function attack() {
  const now = Date.now();
  if (now - lastAction < 230) return;
  lastAction = now;
  strike(7 + Math.floor(rage / 35), 12, '連打');
}
function berserk() {
  if (!running || rage < 100) return;
  const damage = 32 + Math.floor(combo / 2);
  rage = 0; combo = 0;
  strike(damage, 0, '暴走攻撃');
}
function dodge() {
  if (!running) return;
  guarded = true; announce('身構えた！次の敵の攻撃を大幅軽減', 'DODGE');
  update();
}
function step() {
  if (!running) return;
  counter--;
  if (counter <= 0) {
    const damage = guarded ? 4 : enemies[round].damage;
    hp = Math.max(0, hp - damage); guarded = false; counter = 4; combo = 0;
    announce(`敵の反撃！ ${damage} ダメージ`, 'OUCH!');
    if (hp <= 0) return finish(false);
  }
  update();
}
function finish(won) {
  running = false; clearInterval(loop);
  $('modalTitle').textContent = won ? '闘技場を制覇！' : '闘志が尽きた…';
  $('modalText').textContent = won ? `3体を撃破！怒りを爆発させて勝ち抜いた。` : `${kills}体撃破。回避と暴走のタイミングを見極めて再挑戦しよう。`;
  $('result').textContent = `撃破 ${kills} / 3 · コンボ ${combo}`;
  $('modalBtn').textContent = '再挑戦する'; $('overlay').classList.remove('hidden'); update();
}
function begin() {
  hp = 100; rage = 0; kills = 0; combo = 0; round = 0; enemyHp = enemies[0].hp; counter = 4; guarded = false; running = true; lastAction = 0;
  $('overlay').classList.add('hidden'); $('modalBtn').textContent = '闘技場に入る'; announce('殴って怒りを溜めろ！'); update(); loop = setInterval(step, 1000);
}
$('attack').addEventListener('click', attack); $('berserk').addEventListener('click', berserk);
$('dodge').addEventListener('click', dodge); $('modalBtn').addEventListener('click', begin);
document.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  if (event.code === 'Space') { event.preventDefault(); attack(); }
  if (event.code === 'Enter') berserk();
  if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') dodge();
});
update();
