const board = document.getElementById('board');
const stackLayer = document.getElementById('stack');
const moving = document.getElementById('moving');
const $ = (id) => document.getElementById(id);
const layerHeight = 17, baseBottom = 38, minimumOverlap = 17;
let layers = [], running = false, ended = false, x = 0, direction = 1, speed = 150, width = 0, lastTime = 0, raf = 0, best = 0, combo = 0;
try { best = Number(localStorage.getItem('mini-pancake-best')) || 0; } catch (_) { best = 0; }
$('best').textContent = best;
function boardWidth() { return board.getBoundingClientRect().width; }
function makePancake(left, size, bottom, extraClass = '') {
  const el = document.createElement('div');
  el.className = `pancake ${extraClass}`;
  el.style.left = `${left}px`; el.style.width = `${size}px`; el.style.bottom = `${bottom}px`;
  return el;
}
function reset() {
  cancelAnimationFrame(raf); running = false; ended = false; layers = []; combo = 0;
  stackLayer.innerHTML = ''; width = Math.min(190, boardWidth() * .42);
  const left = (boardWidth() - width) / 2;
  layers.push({ left, width });
  stackLayer.appendChild(makePancake(left, width, baseBottom));
  x = 0; direction = 1; speed = 145;
  $('score').textContent = '0'; $('combo').textContent = 'READY?';
  $('moving').style.display = 'none'; $('hint').classList.remove('hidden');
  $('start').disabled = false; $('start').innerHTML = '🥞 <span>スタート</span>';
  $('message').textContent = '動くパンケーキを重ねてみよう。';
  $('result').classList.add('hidden');
}
function start() {
  if (running || ended) return;
  if (!layers.length) reset();
  running = true; combo = 0; speed = 145; direction = 1; x = 0; lastTime = performance.now();
  $('start').disabled = true; $('start').innerHTML = '🥞 <span>タイミング！</span>';
  $('hint').classList.add('hidden'); $('moving').style.display = 'block';
  $('message').textContent = '重なる瞬間にタップ！';
  animate(lastTime);
}
function animate(now) {
  if (!running) return;
  const elapsed = Math.min((now - lastTime) / 1000, .04);
  lastTime = now;
  const upper = layers[layers.length - 1];
  const maxX = Math.max(0, boardWidth() - upper.width);
  x += direction * speed * elapsed;
  if (x >= maxX) { x = maxX; direction = -1; }
  if (x <= 0) { x = 0; direction = 1; }
  const top = baseBottom + (layers.length - 1) * layerHeight;
  moving.style.left = `${x}px`; moving.style.width = `${upper.width}px`; moving.style.bottom = `${top + layerHeight}px`;
  raf = requestAnimationFrame(animate);
}
function drop() {
  if (!running) { if (!ended) start(); return; }
  const upper = layers[layers.length - 1];
  const left = Math.max(x, upper.left);
  const right = Math.min(x + upper.width, upper.left + upper.width);
  const overlap = right - left;
  if (overlap < minimumOverlap) { gameOver(); return; }
  const ratio = overlap / upper.width;
  layers.push({ left, width: overlap });
  stackLayer.appendChild(makePancake(left, overlap, baseBottom + (layers.length - 1) * layerHeight));
  $('score').textContent = layers.length - 1;
  combo++;
  $('combo').textContent = ratio > .9 ? 'PERFECT STACK!' : ratio > .7 ? 'NICE STACK!' : 'KEEP IT UP!';
  $('combo').style.color = ratio > .9 ? '#bb8542' : '#d49356';
  $('message').textContent = ratio > .9 ? 'ぴったり！この調子！' : 'いい感じ！次の一枚を狙おう。';
  speed = Math.min(390, 145 + layers.length * 15);
  direction *= -1;
  const crumb = document.createElement('span');
  crumb.className = 'crumb';
  crumb.style.left = `${left + overlap / 2}px`; crumb.style.bottom = `${baseBottom + layers.length * layerHeight}px`;
  crumb.style.setProperty('--dx', `${(Math.random() - .5) * 90}px`);
  board.appendChild(crumb); setTimeout(() => crumb.remove(), 600);
  if (layers.length > 16) gameOver();
}
function gameOver() {
  running = false; ended = true; cancelAnimationFrame(raf);
  $('moving').style.display = 'none'; $('start').disabled = false;
  $('start').innerHTML = '🥞 <span>もう一度</span>';
  const score = layers.length - 1;
  const newRecord = score > best;
  if (newRecord) {
    best = score; $('best').textContent = best;
    try { localStorage.setItem('mini-pancake-best', String(best)); } catch (_) { /* High score is optional. */ }
  }
  $('cake-icon').textContent = score >= 10 ? '🏆' : '🍯';
  $('result-title').textContent = score >= 10 ? 'タワー名人！' : score >= 5 ? 'いい積みっぷり！' : 'おいしそう！';
  $('final-score').textContent = score;
  $('result-message').textContent = score > 0 ? `${score}段まで積み上げたよ。${newRecord ? '新記録だ！' : 'もっと高く積んでみよう！'}` : '惜しい！重なるタイミングを狙ってもう一度。';
  $('result').classList.remove('hidden');
}
board.addEventListener('pointerdown', (event) => { event.preventDefault(); drop(); });
document.addEventListener('keydown', (event) => {
  if (event.code === 'Space' || event.code === 'Enter') {
    if (document.activeElement === $('again') || document.activeElement === $('start')) return;
    event.preventDefault(); drop();
  }
});
$('start').addEventListener('click', start);
$('again').addEventListener('click', reset);
window.addEventListener('resize', () => { if (!running && !ended) reset(); });
reset();
