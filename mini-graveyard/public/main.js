const $ = (id) => document.getElementById(id);
const slotRoot = $('slots'), heroRoot = $('heroes');
const types = {
  skeleton: { name: '骸骨', icon: '💀', cost: 4, damage: 3, range: 2 },
  ghoul: { name: 'グール', icon: '🧟', cost: 7, damage: 6, range: 1.5 },
  wraith: { name: '亡霊', icon: '👻', cost: 10, damage: 10, range: 3 }
};
let bones = 12, gate = 3, kills = 0, wave = 1, selected = 'skeleton';
let running = false, timer = null, spawnTimer = 0, tick = 0, spawned = 0, enemies = [], graves = [];
const waveSizes = [4, 5, 6];

function drawGraves() {
  slotRoot.innerHTML = '';
  graves.forEach((unit, i) => {
    const button = document.createElement('button');
    button.className = `grave-slot${unit ? ' occupied' : ''}`;
    button.type = 'button';
    button.setAttribute('aria-label', unit ? `${types[unit].name}の墓標` : `墓標${i + 1}に召喚`);
    button.innerHTML = unit ? `${types[unit].icon}<span class="unit-label">${types[unit].name}</span>` : '🪦';
    button.addEventListener('click', () => summon(i));
    slotRoot.append(button);
  });
}
function update() {
  $('bones').textContent = bones;
  $('gate').textContent = '♥ '.repeat(Math.max(0, gate)).trim() || '×';
  $('wave').textContent = `${Math.min(wave, 3)} / 3`;
  $('kills').textContent = kills;
  $('waveCount').textContent = `${spawned} / ${waveSizes[wave - 1] || 0}`;
  $('waveProgress').style.width = `${wave ? Math.min(100, spawned / waveSizes[wave - 1] * 100) : 100}%`;
  $('status').textContent = !running ? '墓標にアンデッドを配置しよう' : `ウェーブ ${wave} — 英雄を迎え撃て`;
  $('clock').textContent = running ? '🌑 戦闘中' : '🌙 夜';
  heroRoot.innerHTML = '';
  enemies.forEach((enemy) => {
    const el = document.createElement('div');
    el.className = 'hero';
    el.style.left = `${Math.max(0, enemy.x) * 12.5}%`;
    el.innerHTML = `${enemy.icon}<small>${Math.ceil(enemy.hp)} HP</small>`;
    heroRoot.append(el);
  });
}
function summon(i) {
  if (!running) { $('status').textContent = '先に「夜を始める」を押そう'; return; }
  if (graves[i]) { $('status').textContent = 'その墓標は使用中'; return; }
  const unit = types[selected];
  if (bones < unit.cost) { $('status').textContent = '骨が足りない！英雄を倒して集めよう'; return; }
  bones -= unit.cost;
  graves[i] = selected;
  drawGraves(); update();
}
function spawn() {
  const tier = wave;
  const icons = ['🛡️', '🏹', '⚔️', '🧙'];
  enemies.push({ x: 7.6, hp: 14 + tier * 5, maxHp: 14 + tier * 5, speed: .22 + tier * .025, attack: 0, icon: icons[(spawned + wave) % icons.length] });
  spawned++;
}
function step() {
  if (!running) return;
  tick++;
  bones = Math.min(30, bones + 1);
  if (spawned < waveSizes[wave - 1] && ++spawnTimer >= 4) { spawnTimer = 0; spawn(); }
  enemies.forEach((enemy) => {
    graves.forEach((unit, index) => {
      if (!unit || Math.abs(enemy.x - (index * 1.7 + 1)) > types[unit].range) return;
      enemy.hp -= types[unit].damage;
    });
    if (enemy.hp <= 0) { enemy.dead = true; kills++; bones += 3; }
    else {
      enemy.x -= enemy.speed;
      if (enemy.x <= 0) { enemy.dead = true; gate--; }
    }
  });
  enemies = enemies.filter((enemy) => !enemy.dead);
  if (gate <= 0) return finish(false);
  if (spawned === waveSizes[wave - 1] && enemies.length === 0) {
    if (wave === 3) return finish(true);
    wave++; spawned = 0; spawnTimer = 0; bones += 5;
    $('status').textContent = `ウェーブ ${wave - 1} 撃退！骨を5個獲得`;
  }
  update();
}
function finish(won) {
  running = false; clearInterval(timer);
  $('modalTitle').textContent = won ? '墓地を守り抜いた！' : '墓地の門が破られた…';
  $('modalText').textContent = won ? `3ウェーブ撃退！ ${kills}人の英雄を墓地に引き込んだ。` : `${kills}人を撃退したが、英雄が門を突破した。墓標の配置を変えて再挑戦しよう。`;
  $('result').textContent = `撃退数 ${kills} · 到達ウェーブ ${Math.min(wave, 3)}`;
  $('modalBtn').textContent = 'もう一度守る';
  $('overlay').classList.remove('hidden'); update();
}
function begin() {
  bones = 12; gate = 3; kills = 0; wave = 1; spawned = 0; spawnTimer = 0; tick = 0;
  enemies = []; graves = [null, null, null, null]; running = true;
  $('overlay').classList.add('hidden'); $('modalBtn').textContent = '墓守を始める';
  drawGraves(); update(); timer = setInterval(step, 900);
}
document.querySelectorAll('.summon').forEach((button) => button.addEventListener('click', () => {
  selected = button.dataset.unit;
  document.querySelectorAll('.summon').forEach((item) => item.classList.toggle('selected', item === button));
  $('selection').textContent = `${types[selected].name}を召喚`;
}));
$('startBtn').addEventListener('click', begin);
$('modalBtn').addEventListener('click', begin);
graves = [null, null, null, null]; drawGraves(); update();
