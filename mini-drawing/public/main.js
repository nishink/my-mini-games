(() => {
  const canvas = document.querySelector('#board');
  const ctx = canvas.getContext('2d');
  const status = document.querySelector('#status');
  const count = document.querySelector('#lineCount');
  const W = 800, H = 500;
  let lines = [], active = null, ball = null, running = false, won = false, raf;
  const goal = { x: 715, y: 427, r: 24 };
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * ratio; canvas.height = H * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); draw();
  }
  function point(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#f9fbff'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#eaf0f8'; ctx.lineWidth = 1;
    for (let x = 40; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 40; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.fillStyle = '#dbeafe'; ctx.fillRect(0, 465, W, 35);
    ctx.fillStyle = '#536fee'; ctx.beginPath(); ctx.arc(goal.x, goal.y, goal.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', goal.x, goal.y);
    for (const line of lines.concat(active ? [active] : [])) {
      if (line.length < 2) continue;
      ctx.beginPath(); ctx.moveTo(line[0].x, line[0].y);
      line.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = line === active ? '#a855f7' : '#273957'; ctx.lineWidth = 9;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    }
    if (!running && !ball && !won) {
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(100, 72, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#94a3b8'; ctx.font = '14px system-ui'; ctx.textAlign = 'left'; ctx.fillText('ボール', 126, 72);
    }
    if (ball) { ctx.fillStyle = '#ff824e'; ctx.beginPath(); ctx.arc(ball.x, ball.y, 13, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); }
  }
  function start() {
    if (running || won) return;
    ball = { x: 100, y: 72, vx: 0, vy: 0 }; running = true; status.textContent = 'ボールが移動中…';
    cancelAnimationFrame(raf); tick();
  }
  function tick() {
    if (!running || !ball) return;
    ball.vy += .22; ball.x += ball.vx; ball.y += ball.vy;
    ball.vx *= .996; ball.vy *= .998;
    if (ball.x < 13) { ball.x = 13; ball.vx = Math.abs(ball.vx) * .55; }
    if (ball.x > W - 13) { ball.x = W - 13; ball.vx = -Math.abs(ball.vx) * .55; }
    if (ball.y > 452) { ball.y = 452; ball.vy = -Math.abs(ball.vy) * .48; ball.vx *= .9; }
    for (const line of lines) for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i], dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((ball.x - a.x) * dx + (ball.y - a.y) * dy) / len2));
      const px = a.x + t * dx, py = a.y + t * dy, ox = ball.x - px, oy = ball.y - py, dist = Math.hypot(ox, oy);
      if (dist < 17 && dist > 0) {
        const nx = ox / dist, ny = oy / dist, dot = ball.vx * nx + ball.vy * ny;
        ball.x = px + nx * 17; ball.y = py + ny * 17;
        if (dot < 0) { ball.vx -= 1.55 * dot * nx; ball.vy -= 1.55 * dot * ny; }
        ball.vx *= .985; ball.vy *= .985;
      }
    }
    if (Math.hypot(ball.x - goal.x, ball.y - goal.y) < goal.r + 10) {
      running = false; won = true; status.textContent = 'クリア！ 星に届いたよ ✨';
    } else if (ball.y >= 452) { running = false; status.textContent = '地面に落ちちゃった！ 線を描き直そう'; }
    draw();
    if (running) raf = requestAnimationFrame(tick);
  }
  canvas.addEventListener('pointerdown', e => {
    if (running || won) return;
    canvas.setPointerCapture(e.pointerId); active = [point(e)]; draw();
  });
  canvas.addEventListener('pointermove', e => {
    if (!active) return;
    const p = point(e), prev = active[active.length - 1];
    if (Math.hypot(p.x - prev.x, p.y - prev.y) > 5) active.push(p);
    draw();
  });
  canvas.addEventListener('pointerup', () => {
    if (active) { if (active.length > 1) lines.push(active); active = null; count.textContent = lines.length; status.textContent = '準備OK！ スタートしよう'; draw(); }
  });
  function reset() { cancelAnimationFrame(raf); lines = []; active = null; ball = null; running = won = false; count.textContent = '0'; status.textContent = '線を描いてね'; draw(); }
  document.querySelector('#start').addEventListener('click', start);
  document.querySelector('#reset').addEventListener('click', reset);
  document.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); start(); } if (e.key.toLowerCase() === 'r') reset(); });
  addEventListener('resize', resize); resize();
})();
