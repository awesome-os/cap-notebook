# Everyday 02 — Did Someone Change My File?

Drop or pick **any file** from your computer to create a unique digital fingerprint right inside your browser. **Your file never leaves your device** — everything happens privately on your own machine.

## 1. Private File Fingerprint Checker

Pick a file below, then optionally paste a fingerprint from an email or download page to confirm they match exactly:

```js live title="Private In-Browser File Integrity Checker"
root.innerHTML = `
  <div style="display:grid;gap:10px;font-size:13px">
    <label style="display:block;border:2px dashed #334155;border-radius:12px;padding:18px;text-align:center;cursor:pointer;background:#0f172a">
      <div style="font-size:22px;margin-bottom:4px">📄</div>
      <strong style="color:#f8fafc">Click to choose a file from your computer</strong>
      <div style="font-size:11.5px;color:#94a3b8;margin-top:3px">100% private · never uploaded anywhere</div>
      <input id="fp" type="file" style="display:none" />
    </label>
    <div id="info" style="font-size:12px;color:#94a3b8">No file selected yet.</div>
    <input id="expected" placeholder="Optional: paste expected fingerprint here to compare..." style="background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:8px 11px;font-family:ui-monospace,Consolas,monospace;font-size:12px" />
    <div id="result" style="display:none;padding:10px 12px;border-radius:8px;font-size:12.5px;font-weight:700"></div>
  </div>
`;

const fpEl = root.querySelector('#fp');
const infoEl = root.querySelector('#info');
const expEl = root.querySelector('#expected');
const resEl = root.querySelector('#result');
let currentHash = '';

function compare() {
  const exp = expEl.value.trim().toLowerCase();
  if (!currentHash || !exp) { resEl.style.display = 'none'; return; }
  const match = currentHash === exp;
  resEl.style.display = 'block';
  resEl.style.background = match ? 'rgba(16,185,129,0.16)' : 'rgba(244,63,94,0.16)';
  resEl.style.border = '1px solid ' + (match ? '#10b981' : '#f43f5e');
  resEl.style.color = match ? '#6ee7b7' : '#fda4af';
  resEl.textContent = match
    ? '✓ Exact Match! This file is 100% identical to the original.'
    : '⚠ Warning: The fingerprints do NOT match. The file may have been changed or corrupted.';
}

fpEl.onchange = async () => {
  const file = fpEl.files?.[0];
  if (!file) return;
  infoEl.textContent = 'Checking ' + file.name + '…';
  const buf = await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buf);
  currentHash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  infoEl.innerHTML = `<strong style="color:#f8fafc">${file.name}</strong> (${file.size.toLocaleString()} bytes)<br/><code style="color:#38bdf8;word-break:break-all;font-size:11.5px">${currentHash}</code>`;
  compare();
  log('Fingerprint computed privately for:', file.name);
};
expEl.oninput = compare;
```
