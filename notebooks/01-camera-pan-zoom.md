# 01 — Camera Pan & Zoom Playground (`ViewportCamera`)

This interactive notebook demonstrates **Osmium's `ViewportCamera`** primitive side-by-side with **non-camera static HUD elements**. Every live code cell below is editable — tweak the code and press **▶ Run**.

## 1. Interactive Camera Playground (Wheel Zoom + Drag Pan + Double-Click Focus)

Use your **mouse wheel** to zoom at the cursor, **drag** to pan, or **double-click any card** to call `focus()` directly onto that surface.

```js live title="ViewportCamera SVG Playground"
const { attachViewportCamera } = OsmiumCamera;

root.innerHTML = `
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12px;color:#94a3b8">
    <span id="readout">Scale: 100% | World: (0, 0)</span>
    <div style="display:flex;gap:6px">
      <button id="b-out" style="background:#1e293b;color:#fff;border:1px solid #334155;border-radius:5px;padding:3px 9px;cursor:pointer">-</button>
      <button id="b-in" style="background:#1e293b;color:#fff;border:1px solid #334155;border-radius:5px;padding:3px 9px;cursor:pointer">+</button>
      <button id="b-fit" style="background:#0284c7;color:#fff;border:0;border-radius:5px;padding:3px 9px;cursor:pointer">Fit</button>
    </div>
  </div>
  <svg id="cam-svg" style="width:100%;height:300px;background:#020617;border:1px solid #1e293b;border-radius:10px;cursor:grab;touch-action:none">
    <g id="vp"></g>
  </svg>
`;

const svg = root.querySelector('#cam-svg');
const vp = root.querySelector('#vp');
const readout = root.querySelector('#readout');

const cards = [
  { id: 'compositor', x: 40,  y: 30,  w: 200, h: 90, color: '#38bdf8', label: 'compositor/osmium' },
  { id: 'shell',      x: 290, y: 30,  w: 200, h: 90, color: '#a78bfa', label: 'sections/osmium-shell' },
  { id: 'slab',       x: 40,  y: 165, w: 200, h: 90, color: '#34d399', label: 'sections/osmium-slab' },
  { id: 'notebook',   x: 290, y: 165, w: 200, h: 90, color: '#fbbf24', label: 'cap-notebook' },
];

vp.innerHTML = cards.map((c) => `
  <g class="card" data-id="${c.id}" style="cursor:pointer">
    <rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="10" fill="#0f172a" stroke="${c.color}" stroke-width="2" />
    <text x="${c.x + 14}" y="${c.y + 38}" fill="#f8fafc" font-size="13" font-weight="700" font-family="ui-monospace,Consolas,monospace">${c.label}</text>
    <text x="${c.x + 14}" y="${c.y + 62}" fill="#94a3b8" font-size="11">Double-click to focus()</text>
  </g>
`).join('');

const bounds = { x: 20, y: 10, width: 500, height: 265 };
const ctrl = attachViewportCamera(svg, {
  onChange(cam) {
    vp.setAttribute('transform', cam.toSvgTransform());
    readout.textContent = 'Scale: ' + Math.round(cam.scale * 100) + '% | tx: ' + Math.round(cam.tx) + ', ty: ' + Math.round(cam.ty);
  },
});
ctrl.fit(bounds, 20);

svg.addEventListener('pointermove', (e) => {
  const r = svg.getBoundingClientRect();
  const w = ctrl.camera.screenToWorld(e.clientX - r.left, e.clientY - r.top);
  readout.textContent = 'Scale: ' + Math.round(ctrl.camera.scale * 100) + '% | World: (' + Math.round(w.x) + ', ' + Math.round(w.y) + ')';
});

vp.querySelectorAll('.card').forEach((g) => {
  g.addEventListener('dblclick', () => {
    const c = cards.find((x) => x.id === g.getAttribute('data-id'));
    if (c) ctrl.focus({ x: c.x - 16, y: c.y - 16, width: c.w + 32, height: c.h + 32 }, 24);
  });
});

root.querySelector('#b-in').onclick = () => ctrl.zoomBy(1.25);
root.querySelector('#b-out').onclick = () => ctrl.zoomBy(0.8);
root.querySelector('#b-fit').onclick = () => ctrl.fit(bounds, 20);

log('ViewportCamera attached to #cam-svg with', cards.length, 'interactive cards.');
```

## 2. Non-Camera Static HUD Tokens (Fixed 1:1 Chrome)

Elements such as docks, status pills, and modals live on fixed HUD layers (`SHELL_BAR_DOCK` / `OVERLAY_TOP`) and intentionally **do not** pan or zoom with the workspace camera.

```html live title="Non-Camera Static HUD Tokens"
<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
  <div style="background:#111827;border:1px solid #38bdf8;border-radius:10px;padding:10px 14px;font-size:13px">
    <strong style="color:#38bdf8">SHELL_BAR_DOCK (Z3)</strong>
    <div style="color:#94a3b8;font-size:11px;margin-top:3px">Fixed 1:1 · Reserves exclusive workArea</div>
  </div>
  <div style="background:rgba(15,23,42,0.85);border:1px solid #a78bfa;border-radius:10px;padding:10px 14px;font-size:13px;backdrop-filter:blur(12px)">
    <strong style="color:#a78bfa">OVERLAY_TOP (Z4)</strong>
    <div style="color:#94a3b8;font-size:11px;margin-top:3px">Click-through backdrop · Frosted launcher</div>
  </div>
  <div style="background:#0f172a;border:1px solid #34d399;border-radius:10px;padding:10px 14px;font-size:13px">
    <strong style="color:#34d399">WINDOW_TILED (Z1)</strong>
    <div style="color:#94a3b8;font-size:11px;margin-top:3px">Camera-zoomable workspace surface</div>
  </div>
</div>
```

## 3. Cursor-Anchored Zoom Invariance Check

Verify that `screenToWorld(x, y)` maps to the exact same world coordinate before and after `zoomAt(x, y, factor)`:

```js live title="Verify Cursor-Anchored Zoom Invariance"
const cam = new OsmiumCamera.ViewportCamera({ tx: 50, ty: 25, scale: 1.0 });
const before = cam.screenToWorld(400, 220);
cam.zoomAt(400, 220, 2.5);
const after = cam.screenToWorld(400, 220);

const invariantHeld = Math.abs(before.x - after.x) < 1e-6 && Math.abs(before.y - after.y) < 1e-6;
log('World point before zoom:', before);
log('World point after 2.5x zoom:', after);
log('SVG transform:', cam.toSvgTransform());
log('Invariant held:', invariantHeld);

root.innerHTML = `
  <div style="display:flex;align-items:center;gap:10px;font-size:13px">
    <span style="padding:4px 10px;border-radius:99px;font-weight:700;background:${invariantHeld ? '#065f46' : '#7f1d1d'};color:${invariantHeld ? '#6ee7b7' : '#fecaca'}">
      ${invariantHeld ? 'PASS: Invariant Held' : 'FAIL'}
    </span>
    <span style="color:#cbd5e1;font-family:ui-monospace,Consolas,monospace">${cam.toSvgTransform()}</span>
  </div>
`;
```
