# 03 — `cap-labels` Categorical Integrity Lab

Interactive browser lab for **`awesome-os/cap-labels`** (`io.github.awesome-os.cap-labels`): strict recoding, schema drift audits, and silent category swap/rotation forensics (`relabelForensics`).

## 1. Silent Swap / Rotation Forensics (`relabelForensics`)

Edit the baseline vs. observed frequency tables below — try swapping `YES` and `NO` counts — and press **▶ Run** to detect silent relabeling cycles:

```js live title="Live Relabel & Swap Forensics"
const baseline = { YES: 742, NO: 128, UNKNOWN: 15 };
const observed = { YES: 128, NO: 742, UNKNOWN: 15 };

const keys = [...new Set([...Object.keys(baseline), ...Object.keys(observed)])].sort();
const unchanged = keys.filter((k) => (baseline[k] ?? 0) === (observed[k] ?? 0));
const mismatched = keys.filter((k) => (baseline[k] ?? 0) !== (observed[k] ?? 0));
const baseSorted = keys.map((k) => baseline[k] ?? 0).sort((a, b) => a - b);
const obsSorted = keys.map((k) => observed[k] ?? 0).sort((a, b) => a - b);
const exactMultiset = baseSorted.every((v, i) => v === obsSorted[i]);
const suspicious = mismatched.length >= 2 && exactMultiset;

root.innerHTML = `
  <div style="font-family:ui-monospace,Consolas,monospace;font-size:12.5px;display:grid;gap:8px">
    <div style="padding:10px 12px;border-radius:8px;border:1px solid ${suspicious ? '#f43f5e' : '#10b981'};background:${suspicious ? 'rgba(244,63,94,0.14)' : 'rgba(16,185,129,0.14)'}">
      <strong style="color:${suspicious ? '#fda4af' : '#6ee7b7'}">
        ${suspicious ? '⚠ SILENT SWAP DETECTED (exact frequency permutation)' : '✓ No swap detected'}
      </strong>
    </div>
    <table style="width:100%;border-collapse:collapse;background:#0f172a;border-radius:8px;overflow:hidden">
      <tr style="color:#94a3b8;text-align:left;border-bottom:1px solid #1e293b">
        <th style="padding:7px 10px">Label</th><th style="padding:7px 10px">Baseline</th><th style="padding:7px 10px">Observed</th><th style="padding:7px 10px">Status</th>
      </tr>
      ${keys.map((k) => {
        const b = baseline[k] ?? 0, o = observed[k] ?? 0;
        const ok = b === o;
        return `<tr style="border-bottom:1px solid #1e293b">
          <td style="padding:6px 10px;color:#38bdf8">${k}</td>
          <td style="padding:6px 10px">${b}</td>
          <td style="padding:6px 10px">${o}</td>
          <td style="padding:6px 10px;color:${ok ? '#34d399' : '#fb7185'}">${ok ? 'MATCH' : 'SWAPPED / DRIFT'}</td>
        </tr>`;
      }).join('')}
    </table>
  </div>
`;
log('Unchanged:', unchanged, '| Mismatched:', mismatched, '| Exact multiset match:', exactMultiset);
```

## 2. Node.js Capability API

```ts server title="Run cap-labels in Node.js"
import { createLabelsCapability } from '../cap-labels/src/capability.mts';

const labels = createLabelsCapability();
const schema = labels['labels.pinSchema']('case-v1', 'Case Disposition', [
  { code: '1', label: 'VERIFIED' },
  { code: '2', label: 'PENDING' },
]);
const report = labels['labels.relabelForensics'](
  { VERIFIED: 742, PENDING: 128 },
  { VERIFIED: 128, PENDING: 742 },
);
console.log({ schemaDigest: schema.digest.sha256.slice(0, 16), report });
```
