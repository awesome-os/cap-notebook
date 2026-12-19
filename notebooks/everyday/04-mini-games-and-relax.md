# Everyday 04 — Take a Break: Water Ripples

No settings, no code — just tap or click anywhere in the pool to make gentle waves and splashes.

## 1. Interactive Water Pool

```js live title="Click or Tap to Make Waves"
root.innerHTML = `<canvas id="pool" width="660" height="220" style="width:100%;height:220px;background:linear-gradient(#0b1224,#071326);border:1px solid #1e293b;border-radius:12px;cursor:pointer;display:block"></canvas>`;
const cv = root.querySelector('#pool');
const ctx = cv.getContext('2d');
const N = 56;
const level = 132;
const cols = Array.from({ length: N }, () => ({ h: 0, v: 0 }));
const drops = [];

function splash(idx, force = 22) {
  if (idx >= 0 && idx < N) cols[idx].v += force;
  if (idx - 1 >= 0) cols[idx - 1].v += force * 0.5;
  if (idx + 1 < N) cols[idx + 1].v += force * 0.5;
  const x = (idx / (N - 1)) * cv.width;
  for (let i = 0; i < 8; i++) {
    drops.push({ x, y: level, vx: (Math.random() - 0.5) * 4, vy: -3 - Math.random() * 4, life: 1 });
  }
}

cv.addEventListener('pointerdown', (e) => {
  const r = cv.getBoundingClientRect();
  const mx = (e.clientX - r.left) * (cv.width / r.width);
  splash(Math.floor((mx / cv.width) * N), 26);
});

function tick() {
  if (!cv.isConnected) return;
  for (const c of cols) { c.v += -0.04 * c.h - 0.035 * c.v; c.h += c.v; }
  const l = new Float32Array(N), r = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    if (i > 0) l[i] = 0.2 * (cols[i].h - cols[i - 1].h);
    if (i < N - 1) r[i] = 0.2 * (cols[i].h - cols[i + 1].h);
  }
  for (let i = 0; i < N; i++) {
    if (i > 0) cols[i - 1].v += l[i];
    if (i < N - 1) cols[i + 1].v += r[i];
  }

  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, cv.height);
  cols.forEach((c, i) => ctx.lineTo((i / (N - 1)) * cv.width, level + c.h));
  ctx.lineTo(cv.width, cv.height);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.x += d.vx; d.y += d.vy; d.vy += 0.22; d.life -= 0.025;
    if (d.life <= 0) { drops.splice(i, 1); continue; }
    ctx.globalAlpha = d.life;
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath(); ctx.arc(d.x, d.y, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px system-ui,sans-serif';
  ctx.fillText('Tap or click anywhere to splash', 16, 26);
  requestAnimationFrame(tick);
}
splash(Math.floor(N / 2), 20);
requestAnimationFrame(tick);
```
