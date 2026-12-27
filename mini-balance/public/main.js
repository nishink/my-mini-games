const objects = [
  { icon: "📦", name: "箱", weight: 3 },
  { icon: "🍎", name: "りんご", weight: 1 },
  { icon: "🏀", name: "ボール", weight: 2 },
  { icon: "🧸", name: "ぬいぐるみ", weight: 2 },
  { icon: "🪨", name: "石", weight: 4 }
];
const $ = id => document.getElementById(id);
let placed = [];
let selected = null;
let side = 0;
let over = false;
let won = false;

function torque() {
  return placed.reduce((sum, item) => sum + item.weight * item.side, 0);
}

function render() {
  const available = objects.filter(item => !placed.some(placedItem => placedItem.name === item.name));
  $("choices").innerHTML = available.map(item =>
    `<button class="choice${selected === item.name ? " selected" : ""}" data-item="${item.name}" aria-label="${item.name} 重さ${item.weight}">${item.icon}<small>${item.weight}</small></button>`
  ).join("");
  $("choices").querySelectorAll("button").forEach(button => button.addEventListener("click", () => {
    if (over || won) return;
    selected = button.dataset.item;
    render();
  }));
  $("choices").querySelectorAll("button").forEach(button => {
    button.disabled = over || won;
  });

  const pileCounts = new Map();
  $("stack").innerHTML = placed.map(item => {
    const pileIndex = pileCounts.get(item.side) || 0;
    pileCounts.set(item.side, pileIndex + 1);
    return `<span class="object" style="left:${50 + item.side * 35}%;bottom:calc(100% + ${pileIndex * 34}px)">${item.icon}</span>`;
  }).join("");
  const balance = torque();
  const tilt = Math.max(-20, Math.min(20, balance * 2.7));
  $("scene").style.setProperty("--tilt", `${tilt}deg`);
  $("progress").innerHTML = `のせた数 <b>${placed.length} / ${objects.length}</b>`;
  $("status").textContent = over
    ? (Math.abs(balance) > 7 ? "くずれちゃった！" : "左右の配置を見直そう")
    : won
      ? "バランス成功！"
      : Math.abs(balance) > 4
        ? `あぶない！${balance < 0 ? "左" : "右"}に傾いてる`
        : Math.abs(balance) > 1
          ? "少しかたむいてる"
          : "板は安定中";

  const centerUsed = placed.some(item => item.side === 0);
  const centerButton = document.querySelector('[data-side="0"]');
  centerButton.disabled = centerUsed || over || won;
  $("place").disabled = over || won || selected === null || placed.length === objects.length;
}

function setSide(nextSide) {
  side = nextSide;
  document.querySelectorAll("[data-side]").forEach(button => {
    button.classList.toggle("active", Number(button.dataset.side) === side);
  });
}

document.querySelectorAll("[data-side]").forEach(button => button.addEventListener("click", () => {
  if (over || won || button.disabled) return;
  setSide(Number(button.dataset.side));
}));

$("place").addEventListener("click", () => {
  if (selected === null || over || won) return;
  const item = objects.find(value => value.name === selected);
  placed.push({ ...item, side });
  selected = null;
  const balance = torque();

  if (Math.abs(balance) > 7) {
    over = true;
    $("message").textContent = "傾きすぎて崩れちゃった！重さと置く位置を工夫してもう一度。";
  } else if (placed.length === objects.length) {
    const hasLeft = placed.some(placedItem => placedItem.side < 0);
    const hasRight = placed.some(placedItem => placedItem.side > 0);
    if (hasLeft && hasRight) {
      won = true;
      $("message").textContent = "大成功！左右のバランスを取りながら5つ全部を積めたよ。";
    } else {
      over = true;
      $("message").textContent = "全部のせたけれど、左右どちらにも荷物が必要だよ。置き方を工夫してもう一度！";
    }
  } else if (side === 0) {
    $("message").textContent = `${item.icon}を中央に置いたよ。中央は1つまで。次は左右を使ってみよう。`;
    setSide(-1);
  } else {
    $("message").textContent = `${item.icon}をのせたよ。次のものもバランスよく！`;
  }
  render();
});

$("restart").addEventListener("click", () => {
  placed = [];
  selected = null;
  over = false;
  won = false;
  setSide(0);
  $("message").textContent = "5つ全部を積み、左右に少なくとも1つずつ置こう。";
  render();
});

setSide(0);
$("message").textContent = "5つ全部を積み、左右に少なくとも1つずつ置こう。中央は1つまで！";
render();
