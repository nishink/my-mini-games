const width = 9;
const height = 6;
const kitchen = { x: 1, y: 4 };
const tables = [
  { x: 7, y: 1, order: "🍛 カレーライス" },
  { x: 7, y: 3, order: "🍰 いちごケーキ" },
  { x: 1, y: 1, order: "🍜 きつねうどん" }
];
const walls = new Set(["3,0", "3,1", "3,2", "5,1", "5,2", "5,4", "2,3", "6,5"]);
const $ = id => document.getElementById(id);
let player = { x: 1, y: 5 };
let delivered = 0;
let carrying = false;

function seatIndexAt(x, y) {
  return tables.findIndex((table, index) => table.x === x && table.y === y && index >= delivered);
}

function cell(x, y) {
  if (x === player.x && y === player.y) return "🧑‍🍽️";
  if (x === kitchen.x && y === kitchen.y) return "🍳";
  const seatIndex = seatIndexAt(x, y);
  if (seatIndex >= 0) return String(seatIndex + 1);
  return walls.has(`${x},${y}`) ? "🧱" : "";
}

function renderOrders() {
  $("orders").innerHTML = tables.map((table, index) => {
    const isDelivered = index < delivered;
    const isCurrent = index === delivered;
    const status = isDelivered ? "配達済み" : isCurrent ? (carrying ? "お届け中" : "次のお届け") : "待機中";
    const classes = ["order-row", isCurrent && "current", isDelivered && "done"].filter(Boolean).join(" ");
    return `<div class="${classes}"><span class="order-seat">席${index + 1}</span><strong>${table.order}</strong><span class="order-status">${status}</span></div>`;
  }).join("");
}

function render() {
  const map = $("map");
  map.innerHTML = "";
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const seatIndex = seatIndexAt(x, y);
      const item = document.createElement("div");
      item.className = `cell${walls.has(`${x},${y}`) ? " wall" : ""}${x === kitchen.x && y === kitchen.y ? " kitchen" : ""}${seatIndex >= 0 ? " seat" : ""}${x === player.x && y === player.y ? " player" : ""}`;
      item.setAttribute("role", "gridcell");
      if (seatIndex >= 0) item.setAttribute("aria-label", `席${seatIndex + 1}、${tables[seatIndex].order}`);
      item.textContent = cell(x, y);
      map.appendChild(item);
    }
  }
  renderOrders();

  if (delivered === tables.length) {
    $("order").textContent = "ご注文をすべてお届け！";
    $("score").textContent = `${delivered} / ${tables.length}`;
    $("message").textContent = "お見事！今日の配達は完了です。";
    $("interact").textContent = "配達完了";
    $("interact").disabled = true;
    return;
  }

  const currentTable = tables[delivered];
  $("order").textContent = `席${delivered + 1} · ${currentTable.order}`;
  $("score").textContent = `${delivered} / ${tables.length}`;
  const atKitchen = player.x === kitchen.x && player.y === kitchen.y;
  const atSeat = player.x === currentTable.x && player.y === currentTable.y;
  $("interact").textContent = carrying ? `🪑 席${delivered + 1}に配膳` : atKitchen ? "🍳 料理を受け取る" : "🍽️ 移動中…";
  $("interact").disabled = !carrying && !atKitchen;

  if (carrying && atSeat) $("message").textContent = `席${delivered + 1}のお客さまが${currentTable.order}をお待ちです。配膳しよう！`;
  else if (carrying) $("message").textContent = `${currentTable.order}を席${delivered + 1}へ運んでいます。`;
  else if (atKitchen) $("message").textContent = "厨房に着いたよ。ボタンで料理を受け取ろう。";
  else $("message").textContent = `注文票を見て、厨房（🍳）で席${delivered + 1}の料理を受け取ろう。`;
}

function move(dx, dy) {
  if (delivered >= tables.length) return;
  const x = player.x + dx;
  const y = player.y + dy;
  if (x < 0 || x >= width || y < 0 || y >= height || walls.has(`${x},${y}`)) return;
  player = { x, y };
  render();
}

document.addEventListener("keydown", event => {
  const moves = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  if (moves[event.key]) {
    event.preventDefault();
    move(...moves[event.key]);
  }
});

document.querySelectorAll("[data-move]").forEach(button => button.addEventListener("click", () => {
  const directions = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  move(...directions[button.dataset.move]);
}));

$("interact").addEventListener("click", () => {
  if (carrying) {
    if (player.x === tables[delivered].x && player.y === tables[delivered].y) {
      carrying = false;
      delivered++;
    }
  } else if (player.x === kitchen.x && player.y === kitchen.y) {
    carrying = true;
  }
  render();
});

$("restart").addEventListener("click", () => {
  player = { x: 1, y: 5 };
  delivered = 0;
  carrying = false;
  $("interact").disabled = false;
  render();
});

render();
