const laneButtons = [...document.querySelectorAll('.lane')];
const keys = ['d', 'f', 'j', 'k'];
const totalBeats = 16, lead = 440, windowSize = 170, stepDuration = 780;
let chart = [], current = -1, beatAt = 0, hit = false, beatPlayed = false, running = false, score = 0, combo = 0, maxCombo = 0, judgments = [], audio = null, muted = false, raf = 0;
const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(6, '0');
function makeChart() {
  chart = [];
  for (let i = 0; i < totalBeats; i++) {
    let lane = Math.floor(Math.random() * 4);
    if (i > 1 && chart[i - 1] === lane && chart[i - 2] === lane) lane = (lane + 1 + Math.floor(Math.random() * 3)) % 4;
    chart.push(lane);
  }
}
function playBeat() {
  if (muted) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = 'sine'; osc.frequency.value = 660;
    gain.gain.setValueAtTime(.0001, audio.currentTime); gain.gain.exponentialRampToValueAtTime(.09, audio.currentTime + .01); gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + .12);
    osc.connect(gain).connect(audio.destination); osc.start(); osc.stop(audio.currentTime + .13);
  } catch (_) { /* Audio is optional; visual timing remains playable. */ }
}
function pulse(lane) {
  const button = laneButtons[lane];
  button.classList.add('pressed');
  setTimeout(() => button.classList.remove('pressed'), 120);
}
function setJudge(text, style = '') {
  $('judge').textContent = text;
  $('judge').className = `judge ${style}`;
}
function renderProgress() {
  const resolved = judgments.length;
  $('score').textContent = pad(score);
  $('combo').textContent = combo;
  $('max-combo').textContent = maxCombo;
  const hits = judgments.filter((item) => item !== 'MISS').length;
  $('accuracy').textContent = resolved ? `${Math.round(hits / resolved * 100)}%` : '—';
  $('meter').style.width = `${resolved / totalBeats * 100}%`;
}
function step(index) {
  if (!running || index >= totalBeats) { finish(); return; }
  current = index; hit = false; beatPlayed = false;
  beatAt = performance.now() + lead;
  $('beat').textContent = `${String(index + 1).padStart(2, '0')} / ${totalBeats}`;
  $('guide').textContent = `レーン ${keys[chart[index]].toUpperCase()} を狙って！`;
  laneButtons.forEach((button, i) => button.classList.toggle('active', i === chart[index]));
  setJudge(index === 0 ? 'READY…' : 'NEXT BEAT', '');
  function animate() {
    if (!running || current !== index) return;
    const remaining = Math.max(0, (beatAt - performance.now()) / lead);
    $('playfield').style.setProperty('--pulse', String(remaining));
    if (remaining <= 0 && !beatPlayed) { playBeat(); beatPlayed = true; }
    if (remaining <= 0) $('playfield').classList.add('on-beat'); else $('playfield').classList.remove('on-beat');
    raf = requestAnimationFrame(animate);
  }
  cancelAnimationFrame(raf); raf = requestAnimationFrame(animate);
  setTimeout(() => {
    if (!running || current !== index) return;
    if (!hit) {
      judgments.push('MISS'); combo = 0; setJudge('MISS', 'miss'); $('timing').textContent = '惜しい！ 次の拍へ';
      renderProgress();
    }
    setTimeout(() => step(index + 1), stepDuration - lead - windowSize);
  }, lead + windowSize);
}
function press(lane) {
  pulse(lane);
  if (!running || current < 0 || hit) return;
  const delta = performance.now() - beatAt;
  if (Math.abs(delta) > windowSize) {
    if (delta < -windowSize) setJudge('TOO EARLY', 'miss');
    return;
  }
  hit = true;
  const abs = Math.abs(delta);
  const result = abs <= 75 ? 'PERFECT' : abs <= 145 ? 'GREAT' : 'GOOD';
  const points = abs <= 75 ? 1000 : abs <= 145 ? 700 : 400;
  if (lane !== chart[current]) {
    judgments.push('MISS'); combo = 0; setJudge('WRONG LANE', 'miss');
  } else {
    judgments.push(result); combo++; maxCombo = Math.max(maxCombo, combo);
    score += points + Math.min(combo - 1, 50) * 10;
    setJudge(result, result.toLowerCase());
    $('timing').textContent = delta < 0 ? `${Math.round(-delta)}ms 早い` : `${Math.round(delta)}ms 遅い`;
    $('burst').classList.remove('pop'); void $('burst').offsetWidth; $('burst').classList.add('pop');
  }
  renderProgress();
}
function finish() {
  running = false; cancelAnimationFrame(raf);
  laneButtons.forEach((button) => button.classList.remove('active'));
  $('start').disabled = false; $('start').innerHTML = '▶ <span>もう一度</span>';
  $('message').textContent = 'ナイスプレイ！もう一度挑戦してベストを更新しよう。';
  $('result-title').textContent = score >= 12000 ? 'PERFECT GROOVE!' : score >= 8000 ? 'GOOD GROOVE!' : 'KEEP THE BEAT!';
  $('result-score').textContent = pad(score);
  const perfect = judgments.filter((item) => item === 'PERFECT').length;
  $('result-copy').textContent = `最大 ${maxCombo} コンボ · PERFECT ${perfect} 回 · 精度 ${$('accuracy').textContent}`;
  $('result').classList.remove('hidden');
}
function start() {
  $('result').classList.add('hidden'); makeChart();
  score = combo = maxCombo = 0; judgments = []; current = -1; running = true;
  $('start').disabled = true; $('message').textContent = '拍が来る少し前から入力できるよ。';
  $('timing').textContent = '拍の少し前から入力OK'; $('meter').style.width = '0%';
  renderProgress(); step(0);
}
laneButtons.forEach((button) => button.addEventListener('click', () => press(Number(button.dataset.lane))));
document.addEventListener('keydown', (event) => {
  const lane = keys.indexOf(event.key.toLowerCase());
  if (lane >= 0 && !event.repeat) { event.preventDefault(); press(lane); }
});
$('start').addEventListener('click', start);
$('again').addEventListener('click', start);
$('sound').addEventListener('click', () => { muted = !muted; $('sound').innerHTML = `♫ <span>${muted ? 'OFF' : 'ON'}</span>`; });
