# Everyday 03 — Spot Swapped Spreadsheet Labels

Ever opened an imported spreadsheet or survey report and had a nagging feeling two columns got accidentally swapped? Paste your **before** and **after** counts below to check in one click.

## 1. Friendly Swap Detective

```js live title="Check If Two Categories Got Accidentally Swapped"
root.innerHTML = `
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">
    <div>
      <div style="font-size:12px;font-weight:700;color:#94a3b8;margin-bottom:4px">Original Report</div>
      <textarea id="a" rows="4" style="width:100%;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:8px;font-family:ui-monospace,Consolas,monospace;font-size:12px">Approved: 742
Declined: 128
Pending: 15</textarea>
    </div>
    <div>
      <div style="font-size:12px;font-weight:700;color:#94a3b8;margin-bottom:4px">New / Imported Report</div>
      <textarea id="b" rows="4" style="width:100%;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:8px;font-family:ui-monospace,Consolas,monospace;font-size:12px">Approved: 128
Declined: 742
Pending: 15</textarea>
    </div>
  </div>
  <button id="chk" style="background:#0284c7;color:#fff;border:0;border-radius:8px;padding:7px 14px;font-weight:700;cursor:pointer;margin-bottom:10px">Check for Swaps</button>
  <div id="verdict" style="padding:12px;border-radius:9px;font-size:13px"></div>
`;

function parse(text) {
  const map = {};
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([^:]+?)\s*:\s*(\d+)\s*$/);
    if (m) map[m[1].trim()] = Number(m[2]);
  }
  return map;
}

function runCheck() {
  const A = parse(root.querySelector('#a').value);
  const B = parse(root.querySelector('#b').value);
  const keys = [...new Set([...Object.keys(A), ...Object.keys(B)])].sort();
  const diff = keys.filter((k) => (A[k] ?? 0) !== (B[k] ?? 0));
  const sa = keys.map((k) => A[k] ?? 0).sort((x, y) => x - y);
  const sb = keys.map((k) => B[k] ?? 0).sort((x, y) => x - y);
  const sameSet = sa.every((v, i) => v === sb[i]);
  const v = root.querySelector('#verdict');

  if (diff.length === 0) {
    v.style.cssText = 'padding:12px;border-radius:9px;font-size:13px;background:rgba(16,185,129,0.14);border:1px solid #10b981;color:#6ee7b7';
    v.textContent = '✓ Everything matches! No labels changed between the two reports.';
  } else if (diff.length >= 2 && sameSet) {
    v.style.cssText = 'padding:12px;border-radius:9px;font-size:13px;background:rgba(244,63,94,0.14);border:1px solid #f43f5e;color:#fda4af';
    v.innerHTML = `<strong>⚠ Heads up — looks like a label swap!</strong> The exact same numbers are present, just attached to different names: <code>${diff.join(', ')}</code>.`;
  } else {
    v.style.cssText = 'padding:12px;border-radius:9px;font-size:13px;background:rgba(251,191,36,0.14);border:1px solid #fbbf24;color:#fde68a';
    v.innerHTML = `<strong>ℹ Numbers changed</strong> on: <code>${diff.join(', ')}</code> (not a simple swap).`;
  }
}

root.querySelector('#chk').onclick = runCheck;
runCheck();
```
