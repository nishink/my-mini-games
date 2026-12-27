const fish = [
  { name: 'コイ', icon: '🐟', depth: 'shallow', hint: '浅瀬' },
  { name: '金魚', icon: '🐠', depth: 'shallow', hint: '浅瀬' },
  { name: 'アユ', icon: '🐟', depth: 'middle', hint: '中層' },
  { name: 'ウナギ', icon: '🐍', depth: 'middle', hint: '中層' },
  { name: 'タイ', icon: '🐡', depth: 'deep', hint: '深場' },
  { name: 'リュウグウノツカイ', icon: '🐉', depth: 'deep', hint: '深場' }
];
const $ = (id) => document.getElementById(id);
const grid = $('fish-grid');
let depth = 'shallow', mode = 'idle', biteTimeout, countdown, caughtCount = 0;
const caught = new Set();
const messages = {
  shallow: '水面近くを泳ぐ魚を狙おう。', middle: '中層には珍しい魚もいるかも。', deep: '大物の気配…じっくり待とう。'
};
grid.innerHTML = fish.map((item, i) => `<div class="fish-card" id="fish-${i}"><span class="fish">${item.icon}</span><strong>${item.name}</strong><small>${item.hint}</small></div>`).join('');
document.querySelectorAll('.depth').forEach((button) => button.addEventListener('click', () => {
  if (mode !== 'idle') return;
  depth = button.dataset.depth;
  document.querySelectorAll('.depth').forEach((el) => el.classList.toggle('active', el === button));
  $('message').textContent = messages[depth];
}));
function setStatus(icon, title, text) {
  $('status-icon').textContent = icon;
  $('status-title').textContent = title;
  $('message').textContent = text;
}
function idle(text = '水深を選んで、湖に糸を垂らしてみよう。') {
  clearTimeout(biteTimeout); clearInterval(countdown);
  mode = 'idle';
  $('bobber').className = 'bobber';
  $('ripples').classList.remove('show');
  $('timer').className = 'timer';
  $('action').disabled = false;
  $('action-icon').textContent = '🎣'; $('action-text').textContent = 'キャスト';
  setStatus('🎣', '今夜の釣りを始めよう', text);
}
function cast() {
  if (mode !== 'idle') return;
  mode = 'waiting'; $('action').disabled = true;
  $('bobber').style.left = `${35 + Math.random() * 34}%`;
  $('bobber').className = 'bobber cast';
  $('ripples').classList.add('show');
  $('action-icon').textContent = '👀'; $('action-text').textContent = 'アタリを待とう';
  setStatus('🌙', 'キャスト！', '水面をよく見て…ウキが沈んだらすぐアワセ！');
  biteTimeout = setTimeout(() => {
    if (mode !== 'waiting') return;
    mode = 'bite'; $('bobber').classList.add('bite'); $('action').disabled = false;
    $('action-icon').textContent = '⚡'; $('action-text').textContent = 'アワセる！';
    $('timer').className = 'timer active';
    setStatus('❗', 'ヒット！ 今だ！', 'ウキが沈んだ！すぐにアワセて！');
    const began = performance.now(), duration = 1500;
    countdown = setInterval(() => $('timer').style.width = `${Math.max(0, 86 * (1 - (performance.now() - began) / duration))}px`, 25);
    biteTimeout = setTimeout(() => {
      if (mode !== 'bite') return;
      $('lake-card').classList.remove('shake'); void $('lake-card').offsetWidth; $('lake-card').classList.add('shake');
      idle('あっ、逃げられた…！ ウキが沈んだらすばやくアワセよう。');
    }, duration);
  }, 1800 + Math.random() * 2700);
}
function hook() {
  if (mode === 'idle') { cast(); return; }
  if (mode !== 'bite') return;
  clearTimeout(biteTimeout); clearInterval(countdown);
  mode = 'result'; $('action').disabled = true;
  const pool = fish.filter((f) => f.depth === depth);
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const index = fish.indexOf(chosen);
  const wasNew = !caught.has(index);
  caught.add(index); caughtCount++;
  $('caught').textContent = caughtCount;
  $('fish-' + index).classList.add('found');
  if (wasNew) $('fish-' + index).classList.add('new');
  $('bobber').className = 'bobber';
  $('ripples').classList.remove('show');
  $('timer').className = 'timer';
  $('action-icon').textContent = '✨'; $('action-text').textContent = 'いい釣り！';
  setStatus(chosen.icon, wasNew ? `やった！ ${chosen.name}を釣った！` : `${chosen.name}が釣れた！`, wasNew ? '新しい魚を図鑑に登録したよ。次はどの深さを狙う？' : '図鑑に登録済み。ほかの魚も探してみよう！');
  $('progress').textContent = `${caught.size} / ${fish.length}`;
  if (caught.size === fish.length) $('complete').classList.remove('hidden');
  setTimeout(() => idle(caught.size === fish.length ? '全種類コンプリート！まだまだ釣りを楽しもう。' : '水深を選んで、もう一度キャスト！'), 1750);
}
$('action').addEventListener('click', () => mode === 'idle' ? cast() : hook());
document.addEventListener('keydown', (event) => {
  if (event.code === 'Space' && !event.repeat) { event.preventDefault(); mode === 'idle' ? cast() : hook(); }
});
