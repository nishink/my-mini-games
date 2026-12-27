const wall = document.getElementById('wall');
const $ = (id) => document.getElementById(id);
const duration = 45;
let tiles = [], remaining = duration, started = false, ended = false, timer = null, scrubbing = false;
function buildWall() {
  wall.innerHTML = '';
  const count = innerWidth <= 570 ? 56 : 60;
  tiles = Array.from({ length: count }, (_, i) => ({
    grime: 28 + Math.random() * 47,
    node: null
  }));
  tiles.forEach((tile, i) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'brick'; button.dataset.index = i;
    button.setAttribute('aria-label', `壁タイル ${i + 1}、汚れ`);
    button.style.setProperty('--dirt', String(tile.grime / 100));
    tile.node = button; wall.appendChild(button);
  });
  update();
}
function update() {
  const clean = tiles.reduce((sum, tile) => sum + 100 - tile.grime, 0) / tiles.length;
  $('percent').textContent = `${Math.floor(clean)}%`;
  $('progress').style.width = `${clean}%`;
  $('shine').textContent = clean >= 99 ? '★★★' : clean >= 65 ? '★★☆' : clean >= 30 ? '★☆☆' : '☆☆☆';
  $('wall-state').textContent = clean >= 99 ? '✨ ピッカピカ！' : clean >= 65 ? 'いい感じにきれい！' : clean >= 25 ? '汚れが落ちてきた！' : 'まだまだ汚れてる…';
  $('time').innerHTML = `${remaining}<span>秒</span>`;
  $('time').classList.toggle('urgent', remaining <= 10);
}
function begin() {
  if (started || ended) return;
  started = true; $('start').disabled = true; $('start').innerHTML = '🧽 <span>こすって！こすって！</span>';
  timer = setInterval(() => {
    remaining--; update();
    if (remaining <= 0) finish(false);
  }, 1000);
}
function cleanTile(tile) {
  if (!tile || ended || tile.grime <= 0) return;
  begin();
  tile.grime = Math.max(0, tile.grime - 14.5);
  tile.node.style.setProperty('--dirt', String(tile.grime / 100));
  tile.node.classList.add('cleaning');
  tile.node.setAttribute('aria-label', `壁タイル、汚れ ${Math.ceil(tile.grime)}%`);
  setTimeout(() => tile.node.classList.remove('cleaning'), 140);
  update();
  if (tile.grime <= 0 && tiles.every((item) => item.grime <= 0)) finish(true);
}
function atPoint(x, y) {
  const element = document.elementFromPoint(x, y);
  if (element && element.classList.contains('brick')) cleanTile(tiles[Number(element.dataset.index)]);
}
function finish(won) {
  if (ended) return;
  ended = true; clearInterval(timer); scrubbing = false;
  const clean = Math.floor(tiles.reduce((sum, tile) => sum + 100 - tile.grime, 0) / tiles.length);
  $('result-icon').textContent = won ? '✨' : clean >= 65 ? '🫧' : '🧽';
  $('result-title').textContent = won ? 'ぴっかぴか！大成功！' : 'おそうじ終了！';
  $('result-message').textContent = won ? `時間いっぱい残して壁をピカピカにしたよ！きれい度 ${clean}%。` : `きれい度は ${clean}%。あと少しだったね、また挑戦しよう！`;
  $('result').classList.remove('hidden');
  $('start').disabled = true;
}
wall.addEventListener('pointerdown', (event) => {
  if (ended) return;
  scrubbing = true; event.preventDefault(); atPoint(event.clientX, event.clientY);
});
wall.addEventListener('pointermove', (event) => { if (scrubbing) atPoint(event.clientX, event.clientY); });
document.addEventListener('pointerup', () => { scrubbing = false; });
wall.addEventListener('click', (event) => {
  if (event.detail !== 0) return;
  const brick = event.target.closest('.brick');
  if (brick) cleanTile(tiles[Number(brick.dataset.index)]);
});
$('start').addEventListener('click', () => { if (!started && !ended) begin(); });
$('again').addEventListener('click', () => {
  clearInterval(timer); remaining = duration; started = false; ended = false;
  $('result').classList.add('hidden'); $('start').disabled = false;
  $('start').innerHTML = '🧽 <span>おそうじスタート！</span>'; buildWall();
});
buildWall();
