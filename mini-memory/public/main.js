const faces = ['🌙', '🪐', '☄️', '🌟', '🪷', '🦋', '🪄', '🐈‍⬛'];
const board = document.getElementById('board');
let deck = [], first = null, lock = false, pairs = 0, moves = 0, seconds = 0, timer = null, mismatchTimeout = null, started = false;
const $ = (id) => document.getElementById(id);
const timeText = (value) => `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
function startGame() {
  clearInterval(timer); clearTimeout(mismatchTimeout); first = null; lock = false; pairs = 0; moves = 0; seconds = 0; started = false;
  $('pairs').textContent = '0'; $('moves').textContent = '0'; $('time').textContent = '00:00';
  $('progress').style.width = '0%'; $('message').textContent = 'カードの位置を覚えて、同じ絵柄をそろえよう。';
  $('win').classList.add('hidden');
  deck = shuffle([...faces, ...faces].map((face, id) => ({ face, id })));
  board.innerHTML = deck.map((card, i) => `
    <button class="card" type="button" data-index="${i}" aria-label="カード ${i + 1}、裏向き">
      <span class="face back-face"><span>✦</span></span><span class="face front-face">${card.face}</span>
    </button>`).join('');
  board.querySelectorAll('.card').forEach((card) => card.addEventListener('click', () => reveal(card)));
}
function reveal(card) {
  if (lock || card.classList.contains('flipped') || card.classList.contains('matched')) return;
  if (!started) { started = true; timer = setInterval(() => { seconds++; $('time').textContent = timeText(seconds); }, 1000); }
  const index = Number(card.dataset.index);
  card.classList.add('flipped', 'seen');
  card.setAttribute('aria-label', `カード ${index + 1}、${deck[index].face}`);
  if (!first) { first = card; return; }
  moves++; $('moves').textContent = moves;
  const firstIndex = Number(first.dataset.index);
  if (deck[firstIndex].face === deck[index].face) {
    first.classList.remove('flipped'); card.classList.remove('flipped');
    first.classList.add('matched'); card.classList.add('matched');
    first.disabled = true; card.disabled = true;
    pairs++; $('pairs').textContent = pairs; $('progress').style.width = `${pairs / 8 * 100}%`;
    first = null;
    $('message').textContent = pairs === 8 ? 'お見事！星座のすべてがつながったよ。' : 'ペア発見！その調子で次の星座へ。';
    if (pairs === 8) {
      clearInterval(timer);
      $('result').textContent = `${moves}回でコンプリート · タイム ${timeText(seconds)}。すてきな星空の旅だったね！`;
      setTimeout(() => $('win').classList.remove('hidden'), 650);
    }
  } else {
    lock = true; $('message').textContent = 'おしい！カードの場所を覚えておこう。';
    mismatchTimeout = setTimeout(() => {
      first.classList.remove('flipped'); card.classList.remove('flipped');
      first.setAttribute('aria-label', `カード ${firstIndex + 1}、裏向き`);
      card.setAttribute('aria-label', `カード ${index + 1}、裏向き`);
      first = null; lock = false;
    }, 850);
  }
}
$('restart').addEventListener('click', startGame);
$('play-again').addEventListener('click', startGame);
startGame();
