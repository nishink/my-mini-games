const $ = (id) => document.getElementById(id);
const goodsData = [
  { id: 'potion', name: '回復薬', icon: '🧪', cost: 5, base: 10, stock: 3 },
  { id: 'torch', name: '松明', icon: '🔦', cost: 3, base: 7, stock: 2 },
  { id: 'map', name: '古地図', icon: '🗺️', cost: 7, base: 14, stock: 2 }
];
const customers = [
  { name: 'エルフの旅人', icon: '🧝', ask: 'potion', budget: 13 },
  { name: '見習い剣士', icon: '🧑‍🎤', ask: 'torch', budget: 8 },
  { name: '遺跡ハンター', icon: '🧔', ask: 'map', budget: 19 },
  { name: '薬草採りの魔女', icon: '🧙‍♀️', ask: 'potion', budget: 11 },
  { name: '洞窟探検家', icon: '⛏️', ask: 'torch', budget: 10 },
  { name: '王国の斥候', icon: '🏹', ask: 'map', budget: 16 },
  { name: '若き勇者', icon: '🦸', ask: 'potion', budget: 14 },
  { name: '山道の騎士', icon: '🛡️', ask: 'torch', budget: 9 },
  { name: '宝探しの商人', icon: '🧳', ask: 'map', budget: 21 },
  { name: '竜退治の一行', icon: '🐲', ask: 'potion', budget: 15 }
];
const priceModes = { cheap: .8, normal: 1, high: 1.3 };
let gold = 36, profit = 0, served = 0, rep = 0, selected = null, price = 'normal', customer = null, patience = 12, timer = null, running = false, selling = false, logItems = [];
function addLedger(text) {
  logItems.unshift(`<p>${text}</p>`); logItems = logItems.slice(0, 4); $('ledger').innerHTML = logItems.join('');
}
function updateStats() {
  $('gold').textContent = gold; $('customers').textContent = `${served} / 10`;
  $('profit').textContent = `${profit} G`;
  $('reputation').textContent = `${'★'.repeat(Math.min(5, Math.floor(rep / 2)))}${'☆'.repeat(5 - Math.min(5, Math.floor(rep / 2)))}`;
}
function drawGoods() {
  $('goods').innerHTML = goodsData.map((item) => `<button class="good ${selected === item.id ? 'selected' : ''}" data-good="${item.id}" ${item.stock <= 0 ? 'disabled' : ''}><span>${item.icon}</span><strong>${item.name}</strong><small>仕入 ${item.cost} G · 定価 ${item.base} G</small><b class="stock">在庫 ${item.stock}</b></button>`).join('');
  document.querySelectorAll('.good').forEach((button) => button.addEventListener('click', () => {
    selected = button.dataset.good; $('sell').disabled = false;
    const item = goodsData.find((good) => good.id === selected);
    $('sell').textContent = `${item.name}を販売する`;
    drawGoods();
  }));
}
function nextCustomer() {
  if (served >= customers.length) return finish();
  customer = customers[served]; patience = 12; selected = null; selling = false;
  $('customerType').textContent = `お客さま ${served + 1}人目`;
  $('customerName').textContent = `${customer.name}が来店した！`;
  $('customerIcon').textContent = customer.icon;
  const item = goodsData.find((good) => good.id === customer.ask);
  $('request').textContent = `「${item.name}が欲しい。いくらかな？」`;
  $('budget').textContent = customer.budget; $('requested').textContent = item.name;
  $('sell').disabled = true; $('sell').textContent = '商品を選んで販売';
  $('message').textContent = '注文品を確認して販売しよう';
  drawGoods(); updatePatience();
}
function updatePatience() {
  $('patienceText').textContent = Math.ceil(patience);
  $('patienceBar').style.width = `${Math.max(0, patience / 12 * 100)}%`;
  $('patienceBar').style.background = patience < 4 ? '#e67969' : '#a6cc76';
}
function sell() {
  if (!running || !selected || selling) return;
  const item = goodsData.find((good) => good.id === selected);
  if (item.stock <= 0) { $('message').textContent = '在庫切れ！'; return; }
  if (selected !== customer.ask) {
    patience -= 2; $('message').textContent = '注文と違う品物だ。お客の待ち時間 -2';
    selected = null; $('sell').disabled = true; $('sell').textContent = '商品を選んで販売'; drawGoods(); updatePatience();
    return;
  }
  selling = true;
  $('sell').disabled = true;
  const priceValue = Math.round(item.base * priceModes[price]);
  item.stock--;
  served++;
  if (priceValue > customer.budget) {
    rep = Math.max(0, rep - 1);
    $('message').textContent = `高すぎる！${customer.name}は買わずに帰った…`;
    addLedger(`✕ ${customer.name} — 予算オーバーで帰った`);
  } else {
    const earned = priceValue - item.cost;
    gold += priceValue; profit += earned; rep += priceValue <= Math.floor(item.base * .85) ? 2 : 1;
    $('message').textContent = `${item.name}を ${priceValue} G で販売！利益 +${earned} G`;
    addLedger(`✓ ${customer.name} — ${item.name} ${priceValue} G（利益 +${earned}）`);
  }
  updateStats(); drawGoods();
  if (served >= customers.length) return finish();
  setTimeout(() => { if (running) nextCustomer(); }, 950);
}
function restock(itemId) {
  if (!running) return;
  const item = goodsData.find((good) => good.id === itemId);
  if (gold < item.cost * 2) { $('message').textContent = `仕入れには ${item.cost * 2} G 必要`; return; }
  gold -= item.cost * 2; item.stock += 2; updateStats(); drawGoods();
  $('message').textContent = `${item.name}を2個仕入れた（-${item.cost * 2} G）`;
  addLedger(`📦 ${item.name}を2個仕入れ`);
}
function restockPrompt() {
  if (!running) return;
  const empty = goodsData.find((item) => item.stock === 0);
  if (empty) restock(empty.id);
  else $('message').textContent = '在庫はまだあります。品切れの商品を仕入れよう';
}
function step() {
  if (!running) return;
  patience = Math.max(0, patience - .5); updatePatience();
  if (patience <= 0) {
    served++; rep = Math.max(0, rep - 1); addLedger(`⌛ ${customer.name} — 待ちくたびれて帰った`);
    updateStats();
    if (served >= customers.length) finish();
    else nextCustomer();
  }
}
function finish() {
  running = false; clearInterval(timer);
  $('modalTitle').textContent = '本日の営業終了！';
  $('modalText').textContent = `冒険者 ${served} 人を接客。店の利益は ${profit} G、評判は ${Math.min(5, Math.floor(rep / 2))} つ星。`;
  $('result').textContent = `売上利益 ${profit} G · 最終所持金 ${gold} G · 評判 ${Math.min(5, Math.floor(rep / 2))} / 5`;
  $('modalBtn').textContent = 'もう一日営業する'; $('overlay').classList.remove('hidden');
}
function begin() {
  gold = 36; profit = 0; served = 0; rep = 0; selected = null; price = 'normal'; selling = false; logItems = [];
  goodsData.forEach((item) => { item.stock = item.id === 'potion' ? 3 : 2; });
  running = true; $('overlay').classList.add('hidden'); $('modalBtn').textContent = '店を開く';
  $('ledger').innerHTML = ''; updateStats(); nextCustomer(); timer = setInterval(step, 500);
}
document.querySelectorAll('[data-price]').forEach((button) => button.addEventListener('click', () => {
  price = button.dataset.price;
  document.querySelectorAll('[data-price]').forEach((item) => item.classList.toggle('chosen', item === button));
}));
$('sell').addEventListener('click', sell); $('restockAll').addEventListener('click', restockPrompt);
$('modalBtn').addEventListener('click', begin);
document.addEventListener('keydown', (event) => {
  if (!running) return;
  if (event.key === '1') { selected = 'potion'; $('sell').disabled = false; $('sell').textContent = '回復薬を販売する'; drawGoods(); }
  if (event.key === '2') { selected = 'torch'; $('sell').disabled = false; $('sell').textContent = '松明を販売する'; drawGoods(); }
  if (event.key === '3') { selected = 'map'; $('sell').disabled = false; $('sell').textContent = '古地図を販売する'; drawGoods(); }
  if (event.key === 'Enter') sell();
  if (event.key === 'r' || event.key === 'R') restockPrompt();
});
updateStats(); drawGoods();
