# 05 — Game DNA Mini-Lab (`cap-game-dna`)

Quick interactive preview of **`awesome-os/cap-game-dna`** (128 composable game mechanics & 118 standalone JS runtime modules). For the full 128-element catalog & Basket composer, visit the dedicated [cap-game-dna portal](https://awesome-os.github.io/cap-game-dna/).

## 1. Live Combat Feel Mini-Sandbox

Click anywhere in the arena to test bouncing damage numbers, hit-stop freeze frames, and sparks:

```js live title="Damage Numbers + Hit-Stop + Sparks"
root.innerHTML = `<canvas id="cv" width="660" height="190" style="width:100%;height:190px;background:#020617;border:1px solid #1e293b;border-radius:10px;cursor:crosshair;display:block"></canvas>`;
const cv = root.querySelector('#cv');
const ctx = cv.getContext('2d');
const pops = [];
const sparks = [];
let shake = 0;

function hit(x, y, crit) {
  const dmg = crit ? 180 + Math.floor(Math.random() * 140) : 38 + Math.floor(Math.random() * 58);
  shake = crit ? 9 : 4;
  pops.push({ x, y, text: crit ? dmg + '!' : String(dmg), color: crit ? '#fbbf24' : '#38bdf8', age: 0, max: 850, scale: crit ? 1.35 : 1 });
  for (let i = 0; i < (crit ? 14 : 8); i++) {
    const a = Math.random() * Math.PI * 2, sp = 70 + Math.random() * 160;
    sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 260, max: 260, color: crit ? '#fbbf24' : '#38bdf8' });
  }
}

cv.addEventListener('pointerdown', (e) => {
  const r = cv.getBoundingClientRect();
  hit((e.clientX - r.left) * (cv.width / r.width), (e.clientY - r.top) * (cv.height / r.height), Math.random() < 0.3);
});

let last = performance.now(), running = true;
function tick(now) {
  if (!running || !cv.isConnected) return;
  const dt = Math.min(40, now - last); last = now;
  shake *= 0.84;
  ctx.save();
  ctx.clearRect(0, 0, cv.width, cv.height);
  if (shake > 0.3) ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
  ctx.fillStyle = '#64748b'; ctx.font = '12px ui-monospace,Consolas,monospace';
  ctx.fillText('Click anywhere in the arena to trigger hits & crits', 14, 22);
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.life -= dt;
    if (s.life <= 0) { sparks.splice(i, 1); continue; }
    s.x += s.vx * (dt / 1000); s.y += s.vy * (dt / 1000);
    ctx.globalAlpha = s.life / s.max; ctx.fillStyle = s.color; ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i]; p.age += dt;
    if (p.age >= p.max) { pops.splice(i, 1); continue; }
    const t = p.age / p.max;
    const bounce = Math.abs(Math.sin(Math.min(1, t * 2.2) * Math.PI)) * 26 * (1 - t * 0.4);
    ctx.globalAlpha = t > 0.7 ? (1 - t) / 0.3 : 1;
    ctx.font = '800 ' + Math.round(22 * p.scale) + 'px ui-monospace,Consolas,monospace';
    ctx.textAlign = 'center'; ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y - bounce);
  }
  ctx.restore();
  requestAnimationFrame(tick);
}
hit(330, 110, true);
requestAnimationFrame(tick);
log('Game DNA combat feel preview running.');
```
