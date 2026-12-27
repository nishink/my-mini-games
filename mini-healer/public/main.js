const $ = (id) => document.getElementById(id);
const names = [
  { name: 'ガルド', role: '騎士 · 前衛', icon: '🛡️', hp: 100, max: 100, damage: 6 },
  { name: 'リナ', role: '狩人 · 中衛', icon: '🏹', hp: 82, max: 82, damage: 9 },
  { name: 'ミオ', role: '魔導士 · 後衛', icon: '🧙‍♀️', hp: 70, max: 70, damage: 12 }
];
const foes = [
  { name: '苔むすドラゴン', icon: '🐲', hp: 100, damage: 17 },
  { name: '闇の騎士', icon: '🦇', hp: 125, damage: 21 },
  { name: '古代の魔王', icon: '👹', hp: 155, damage: 25 }
];
let mana = 60, battle = 1, defeated = 0, heals = 0, enemyHp = 100, attackCount = 3, target = 0, running = false, loop = null, attackClock = 0;
let logItems = [];
function addLog(text) { logItems.unshift(text); logItems = logItems.slice(0, 4); $('log').innerHTML = logItems.map((line) => `<p>${line}</p>`).join(''); }
function renderParty() {
  $('party').innerHTML = names.map((m, i) => `<button class="member ${i === target ? 'targeted' : ''} ${m.hp < m.max * .35 ? 'low' : ''}" data-index="${i}" aria-label="${m.name}を回復"><div class="member-top"><span class="member-icon">${m.icon}</span><div><span class="member-name">${m.name}</span><span class="member-role">${m.role}</span></div></div><div class="hp-label"><span>体力</span><b>${Math.ceil(m.hp)} / ${m.max}</b></div><div class="hpbar"><i style="width:${Math.max(0, m.hp / m.max * 100)}%"></i></div></button>`).join('');
  document.querySelectorAll('.member').forEach((button) => button.addEventListener('click', () => {
    target = Number(button.dataset.index);
    if (running) healOne();
    else renderParty();
  }));
}
function update() {
  $('mana').textContent = Math.floor(mana);
  $('manaBar').style.width = `${mana}%`;
  $('battle').textContent = `${Math.min(battle, 3)} / 3`;
  $('defeated').textContent = defeated;
  $('heals').textContent = heals;
  $('enemyName').textContent = foes[battle - 1].name;
  $('enemyIcon').textContent = foes[battle - 1].icon;
  $('enemyKind').textContent = `ENCOUNTER ${battle} · 敵の攻撃力 ${foes[battle - 1].damage}`;
  $('enemyHpText').textContent = `${Math.ceil(enemyHp)} / ${foes[battle - 1].hp}`;
  $('enemyHp').style.width = `${Math.max(0, enemyHp / foes[battle - 1].hp * 100)}%`;
  $('attackCount').textContent = attackCount;
  $('warning').classList.toggle('urgent', attackCount <= 1);
  $('groupHeal').disabled = mana < 60 || !running;
  renderParty();
}
function healOne() {
  if (!running || mana < 25) { $('status').textContent = 'マナが足りない！'; return; }
  const member = names[target];
  const restored = Math.min(35, member.max - member.hp);
  member.hp += restored; mana -= 25; heals++;
  addLog(`${member.name}を回復。体力 +${restored}`);
  $('status').textContent = `${member.name}に祈りを届けた`;
  update();
}
function healAll() {
  if (!running || mana < 60) return;
  let total = 0;
  names.forEach((m) => { const amount = Math.min(24, m.max - m.hp); m.hp += amount; total += amount; });
  mana -= 60; heals++;
  addLog(`聖なる光！みんなの体力が合計 +${total}`);
  $('status').textContent = '全体回復！';
  update();
}
function step() {
  if (!running) return;
  mana = Math.min(100, mana + 4);
  attackClock++;
  if (attackClock % 2 === 0) {
    enemyHp -= names.filter((m) => m.hp > 0).reduce((total, member) => total + member.damage, 0);
  }
  if (enemyHp <= 0) {
    defeated++; battle++;
    if (battle > 3) return finish(true);
    enemyHp = foes[battle - 1].hp; attackCount = 3; attackClock = 0; mana = Math.min(100, mana + 25);
    addLog(`${foes[battle - 2].name}を撃破！次の敵が現れた`);
    update();
    return;
  }
  attackCount--;
  if (attackCount <= 0) {
    const available = names.map((m, i) => ({ m, i })).filter(({ m }) => m.hp > 0);
    if (available.length) {
      const pick = available[Math.floor(Math.random() * available.length)];
      pick.m.hp = Math.max(0, pick.m.hp - foes[battle - 1].damage);
      addLog(`${foes[battle - 1].name}の攻撃！${pick.m.name}に ${foes[battle - 1].damage} ダメージ`);
      attackCount = 3; target = pick.i;
    }
  }
  if (names.every((m) => m.hp <= 0)) return finish(false);
  update();
}
function finish(won) {
  running = false; clearInterval(loop);
  $('modalTitle').textContent = won ? '一行は生き延びた！' : 'パーティーは倒れた…';
  $('modalText').textContent = won ? `3戦を突破し、仲間を ${heals} 回癒した。あなたの祈りが旅を救った！` : '回復のタイミングを見直して、もう一度旅に出よう。';
  $('result').textContent = `撃破 ${defeated} · 回復 ${heals} 回`;
  $('modalBtn').textContent = 'もう一度旅に出る';
  $('overlay').classList.remove('hidden'); update();
}
function begin() {
  names[0].hp = 100; names[1].hp = 82; names[2].hp = 70;
  mana = 60; battle = 1; defeated = 0; heals = 0; enemyHp = foes[0].hp; attackCount = 3; target = 0; attackClock = 0; logItems = []; running = true;
  $('overlay').classList.add('hidden'); $('modalBtn').textContent = '旅を始める'; $('status').textContent = '仲間は自動で攻撃中';
  addLog('旅が始まった。敵の予告を見て回復しよう。'); update(); loop = setInterval(step, 1000);
}
$('groupHeal').addEventListener('click', healAll);
$('modalBtn').addEventListener('click', begin);
document.addEventListener('keydown', (event) => {
  if (event.key >= '1' && event.key <= '3') { target = Number(event.key) - 1; if (running) healOne(); else renderParty(); }
  if (event.key === ' ' && running) { event.preventDefault(); healOne(); }
});
update();
