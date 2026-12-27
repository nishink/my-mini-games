const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const canvasWrap = canvas.parentElement;
const gridSize = 20;
const cellSize = canvas.width / gridSize;

const $ = (id) => document.getElementById(id);
const ui = {
  level: $('levelValue'), xpBar: $('xpBar'), hp: $('hpValue'), maxHp: $('maxHpValue'),
  hpBar: $('hpBar'), atk: $('atkValue'), score: $('scoreValue'),
  floor: $('floorName'), bossRemaining: $('bossRemaining'), log: $('log'),
  startOverlay: $('startOverlay'), pauseOverlay: $('pauseOverlay'), gameOverOverlay: $('gameOverOverlay')
};

let running = false;
let paused = false;
let gameOver = false;
let lastTick = 0;
let tickInterval = 180;
let state;
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };

function resizeCanvasDisplay() {
  const size = Math.floor(Math.min(canvasWrap.clientWidth, canvasWrap.clientHeight));
  if (size > 0) {
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
  }
}

resizeCanvasDisplay();
window.addEventListener('resize', resizeCanvasDisplay);
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(resizeCanvasDisplay).observe(canvasWrap);
}

function createState() {
  return {
    snake: [{x: 5,y:10},{x:4,y:10},{x:3,y:10}],
    enemies: [],
    treasure: [],
    orb: null,
    level: 1,
    xp: 0,
    xpNeed: 30,
    hp: 20,
    maxHp: 20,
    atk: 4,
    score: 0,
    bossDefeated: 0,
    growPending: 0
  };
}

function randomFreeCell(extra = []) {
  for (let i = 0; i < 500; i++) {
    const p = { x: Math.floor(Math.random()*gridSize), y: Math.floor(Math.random()*gridSize) };
    if (state.snake.some(s => s.x === p.x && s.y === p.y)) continue;
    if (state.enemies.some(e => e.x === p.x && e.y === p.y)) continue;
    if (state.treasure.some(t => t.x === p.x && t.y === p.y)) continue;
    if (extra.some(e => e.x === p.x && e.y === p.y)) continue;
    if (state.orb && state.orb.x === p.x && state.orb.y === p.y) continue;
    return p;
  }
  return {x:10,y:10};
}

function spawnOrb() { state.orb = randomFreeCell(); }

function spawnEnemies(count = 3) {
  for (let i = 0; i < count; i++) {
    const p = randomFreeCell();
    const boss = state.level > 0 && state.level % 10 === 0 && state.bossDefeated < Math.floor(state.level/10);
    state.enemies.push({
      ...p,
      hp: boss ? 24 + state.level*2 : 7 + state.level,
      maxHp: boss ? 24 + state.level*2 : 7 + state.level,
      atk: boss ? 7 + state.level/2 : 2 + Math.floor(state.level/3),
      boss
    });
  }
}

function resetGame() {
  state = createState();
  direction = {x:1,y:0};
  nextDirection = {x:1,y:0};
  paused = false;
  gameOver = false;
  tickInterval = 180;
  lastTick = 0;
  spawnOrb();
  spawnEnemies(3);
  state.treasure.push(randomFreeCell());
  updateUI();
  ui.gameOverOverlay.classList.remove('active');
  ui.pauseOverlay.classList.remove('active');
  ui.log.textContent = '深緑の迷宮に入りました。';
}

function setDirection(nx, ny) {
  if (direction.x === -nx && direction.y === -ny) return;
  nextDirection = {x:nx,y:ny};
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (['arrowup','w','arrowdown','s','arrowleft','a','arrowright','d',' '].includes(key)) e.preventDefault();
  if (key === 'arrowup' || key === 'w') setDirection(0,-1);
  if (key === 'arrowdown' || key === 's') setDirection(0,1);
  if (key === 'arrowleft' || key === 'a') setDirection(-1,0);
  if (key === 'arrowright' || key === 'd') setDirection(1,0);
  if (key === 'p' || key === 'escape') togglePause();
});

document.querySelectorAll('[data-dir]').forEach(btn => {
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const d = btn.dataset.dir;
    if (d === 'up') setDirection(0,-1);
    if (d === 'down') setDirection(0,1);
    if (d === 'left') setDirection(-1,0);
    if (d === 'right') setDirection(1,0);
  });
});

let touchStart = null;
canvas.addEventListener('touchstart', e => {
  const t = e.touches[0];
  touchStart = {x:t.clientX,y:t.clientY};
}, {passive:true});
canvas.addEventListener('touchend', e => {
  if (!touchStart) return;
  const t = e.changedTouches[0];
  const dx = t.clientX-touchStart.x, dy = t.clientY-touchStart.y;
  if (Math.max(Math.abs(dx),Math.abs(dy)) > 20) {
    if (Math.abs(dx)>Math.abs(dy)) setDirection(dx>0?1:-1,0);
    else setDirection(0,dy>0?1:-1);
  }
  touchStart = null;
}, {passive:true});

$('startBtn').addEventListener('click', () => {
  resetGame();
  running = true;
  ui.startOverlay.classList.remove('active');
  requestAnimationFrame(loop);
});
$('retryBtn').addEventListener('click', () => {
  resetGame();
  running = true;
  requestAnimationFrame(loop);
});
$('pauseBtn').addEventListener('click', togglePause);
$('resumeBtn').addEventListener('click', togglePause);

function togglePause() {
  if (!running || gameOver) return;
  paused = !paused;
  ui.pauseOverlay.classList.toggle('active', paused);
  if (!paused) { lastTick = performance.now(); }
}

function loop(timestamp) {
  if (!running) return;
  if (!paused) {
    if (timestamp-lastTick >= tickInterval) {
      update();
      lastTick = timestamp;
    }
    draw();
  }
  if (running) requestAnimationFrame(loop);
}

function update() {
  direction = {...nextDirection};
  const head = state.snake[0];
  const next = {x:head.x+direction.x,y:head.y+direction.y};

  if (next.x < 0 || next.x >= gridSize || next.y < 0 || next.y >= gridSize) {
    endGame('迷宮の壁にぶつかってしまった。');
    return;
  }

  const selfHit = state.snake.some((s,i) => i > 0 && s.x === next.x && s.y === next.y);
  if (selfHit) {
    endGame('自分の体に迷ってしまった。');
    return;
  }

  state.snake.unshift(next);
  if (state.growPending > 0) state.growPending--;
  else state.snake.pop();

  if (state.orb && next.x === state.orb.x && next.y === state.orb.y) collectOrb();

  const enemyIndex = state.enemies.findIndex(e => e.x === next.x && e.y === next.y);
  if (enemyIndex >= 0) battleEnemy(enemyIndex);

  const treasureIndex = state.treasure.findIndex(t => t.x === next.x && t.y === next.y);
  if (treasureIndex >= 0) openTreasure(treasureIndex);
}

function collectOrb() {
  state.growPending += 1;
  state.score += 10 * state.level;
  state.xp += 12;
  tickInterval = Math.max(95, tickInterval-0.25);
  ui.log.textContent = '光のオーブを獲得！経験値 +12';
  spawnOrb();
  while (state.xp >= state.xpNeed) levelUp();
}

function levelUp() {
  state.xp -= state.xpNeed;
  state.level++;
  state.xpNeed = Math.round(state.xpNeed*1.28);
  state.maxHp += 4;
  state.hp = Math.min(state.maxHp, state.hp+6);
  state.atk += 2;
  state.growPending += 2;
  state.score += 100*state.level;
  ui.log.textContent = `レベルアップ！Lv.${state.level} となった！`;

  if (state.level % 3 === 0) {
    state.enemies.push({...randomFreeCell(), hp:7+state.level*2, maxHp:7+state.level*2, atk:2+Math.floor(state.level/3), boss:false});
  }
  if (state.level % 5 === 0) {
    state.treasure.push(randomFreeCell());
  }
  if (state.level % 10 === 0) {
    const boss = randomFreeCell();
    state.enemies.push({
      ...boss,
      hp: 24 + state.level*2,
      maxHp: 24 + state.level*2,
      atk: 7 + state.level/2,
      boss: true
    });
  }
  updateUI();
}

function battleEnemy(index) {
  const enemy = state.enemies[index];
  const playerDamage = Math.max(1, state.atk + Math.floor(Math.random()*3)-1);
  enemy.hp -= playerDamage;
  ui.log.textContent = `${enemy.boss?'ボス':'スライム'}に ${playerDamage} ダメージ！`;

  if (enemy.hp <= 0) {
    const xp = enemy.boss ? 80 : 18 + state.level*2;
    state.score += enemy.boss ? 1000 : 100*state.level;
    state.xp += xp;
    state.enemies.splice(index,1);
    ui.log.textContent = enemy.boss ? 'ボス討伐！伝説の宝が開放された！' : `敵を倒した！経験値 +${xp}`;
    if (enemy.boss) state.bossDefeated++;
    while (state.xp >= state.xpNeed) levelUp();
    if (!state.enemies.length) spawnEnemies(2 + Math.floor(state.level/4));
  } else {
    const damage = Math.max(1, enemy.atk-Math.floor(state.level/5));
    state.hp -= damage;
    if (state.hp <= 0) {
      state.hp = 0;
      updateUI();
      endGame(`${enemy.boss?'ボス':'敵'}からの反撃に耐えきれなかった。`);
      return;
    }
  }
  updateUI();
}

function openTreasure(index) {
  state.treasure.splice(index,1);
  const roll = Math.random();
  if (roll < .45) {
    const heal = 7+state.level;
    state.hp = Math.min(state.maxHp,state.hp+heal);
    ui.log.textContent = `宝箱：回復の薬！HP +${heal}`;
  } else if (roll < .75) {
    state.atk += 2;
    ui.log.textContent = '宝箱：鋭い剣！ATK +2';
  } else {
    state.maxHp += 5;
    state.hp += 5;
    ui.log.textContent = '宝箱：古代の鎧！最大HP +5';
  }
  state.score += 250;
  const p = randomFreeCell();
  state.treasure.push(p);
  updateUI();
}

function endGame(message) {
  running = false;
  gameOver = true;
  const highScore = Math.max(Number(localStorage.getItem('snakeRpgHighScore')||0),state.score);
  localStorage.setItem('snakeRpgHighScore',highScore);
  $('resultText').innerHTML = `${message}<br>スコア <strong>${state.score}</strong> / Lv.${state.level}`;
  ui.gameOverOverlay.classList.add('active');
}

function updateUI() {
  ui.level.textContent = state.level;
  ui.hp.textContent = state.hp;
  ui.maxHp.textContent = state.maxHp;
  ui.atk.textContent = state.atk;
  ui.score.textContent = state.score;
  ui.hpBar.style.width = `${Math.max(0,state.hp/state.maxHp*100)}%`;
  ui.xpBar.style.width = `${Math.min(100,state.xp/state.xpNeed*100)}%`;
  ui.floor.textContent = `深緑の迷宮・${state.level}F`;
  ui.bossRemaining.textContent = 10-(state.level%10);
}

function draw() {
  ctx.fillStyle = '#173629';
  ctx.fillRect(0,0,canvas.width,canvas.height);

  ctx.strokeStyle = 'rgba(180,205,150,.08)';
  ctx.lineWidth = 1;
  for (let i=0;i<=gridSize;i++) {
    ctx.beginPath();
    ctx.moveTo(i*cellSize,0); ctx.lineTo(i*cellSize,canvas.height); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0,i*cellSize); ctx.lineTo(canvas.width,i*cellSize); ctx.stroke();
  }

  state.treasure.forEach(t => drawBox(t,'#ffc857','#fff1a6'));
  if (state.orb) drawOrb(state.orb);
  state.enemies.forEach((e,i) => drawEnemy(e,i));
  state.snake.forEach((s,i) => drawSnake(s,i));
}

function drawSnake(s,index) {
  const pad=3;
  const x=s.x*cellSize,y=s.y*cellSize;
  ctx.fillStyle=index===0?'#a7f432':(index%2?'#38bc66':'#51d47a');
  roundRect(ctx,x+pad,y+pad,cellSize-pad*2,cellSize-pad*2,7);
  ctx.fill();
  if(index===0) {
    ctx.fillStyle='#102119';
    const eyeX=direction.x===-1?x+9:x+cellSize-11;
    const eyeY=direction.y===-1?y+9:y+(direction.y===1?cellSize-11:12);
    ctx.beginPath(); ctx.arc(eyeX,eyeY,2.5,0,Math.PI*2); ctx.fill();
  }
}

function drawOrb(p) {
  const cx=p.x*cellSize+cellSize/2,cy=p.y*cellSize+cellSize/2;
  ctx.shadowColor='#78e7ff'; ctx.shadowBlur=12;
  ctx.fillStyle='#dafcff';
  ctx.beginPath(); ctx.arc(cx,cy,cellSize*.28,0,Math.PI*2); ctx.fill();
  ctx.shadowBlur=0;
  ctx.fillStyle='#54b9d6';
  ctx.beginPath(); ctx.arc(cx-3,cy-3,cellSize*.09,0,Math.PI*2); ctx.fill();
}

function drawEnemy(e,index) {
  const x=e.x*cellSize,y=e.y*cellSize,cx=x+cellSize/2,cy=y+cellSize/2;
  ctx.fillStyle=e.boss?'#7b4fc4':'#e85d52';
  roundRect(ctx,x+4,y+5,cellSize-8,cellSize-8,e.boss?9:12); ctx.fill();
  ctx.fillStyle='#fff';
  ctx.beginPath(); ctx.arc(cx-6,cy-3,3,0,Math.PI*2); ctx.arc(cx+6,cy-3,3,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#102119';
  ctx.beginPath(); ctx.arc(cx-6,cy-3,1.4,0,Math.PI*2); ctx.arc(cx+6,cy-3,1.4,0,Math.PI*2); ctx.fill();
  if(e.boss) {
    ctx.fillStyle='#ffc857';
    ctx.beginPath(); ctx.moveTo(x+7,y+7); ctx.lineTo(x+13,y-1); ctx.lineTo(x+18,y+7); ctx.fill();
  }
  if(e.maxHp > 0) {
    ctx.fillStyle='#102119'; ctx.fillRect(x+5,y+1,cellSize-10,3);
    ctx.fillStyle='#ff7777'; ctx.fillRect(x+5,y+1,(cellSize-10)*Math.max(0,e.hp/e.maxHp),3);
  }
}

function drawBox(t) {
  const x=t.x*cellSize,y=t.y*cellSize;
  ctx.fillStyle='#ffc857';
  roundRect(ctx,x+5,y+7,cellSize-10,cellSize-12,4); ctx.fill();
  ctx.fillStyle='#9e6b2f';
  ctx.fillRect(x+cellSize/2-2,y+8,4,cellSize-15);
  ctx.fillStyle='#fff1a6';
  ctx.beginPath(); ctx.arc(x+cellSize/2,y+cellSize*.55,3,0,Math.PI*2); ctx.fill();
}

function roundRect(context,x,y,w,h,r) {
  context.beginPath();
  context.moveTo(x+r,y);
  context.arcTo(x+w,y,x+w,y+h,r);
  context.arcTo(x+w,y+h,x,y+h,r);
  context.arcTo(x,y+h,x,y,r);
  context.arcTo(x,y,x+w,y,r);
  context.closePath();
}

resetGame();
draw();
