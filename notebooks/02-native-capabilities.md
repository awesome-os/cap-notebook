# 02 — Awesome-OS Native Capabilities & SemVer-Triplet Algebra

Every module in **Awesome-OS** is shipped as a self-contained **capability** with explicit isolation (`section`), declared OS capabilities (`osCaps`), and deterministic **SemVer-Triplet** versioning (`0.0.0-t<abi>.<signature>.<impl>.0`).

## 1. Interactive Capability Triplet Explorer

Edit the ABI, signature, or implementation inputs below and press **▶ Run** to compute a deterministic SemVer-Triplet tag in the browser.

```js live title="SemVer-Triplet Algebra Explorer"
function fnv1a32(input) {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

const spec = {
  id: 'io.github.awesome-os.cap-notebook',
  abiSource: 'notebook.parse|notebook.list|notebook.renderHtml',
  sigSource: 'section:PROACTOR_NATIVE_IO:Apache-2.0',
  implSource: 'parser.mts+index.mts+capability.mts@v1',
};

const abi = fnv1a32(spec.abiSource);
const sig = fnv1a32(spec.sigSource);
const impl = fnv1a32(spec.implSource);
const version = `0.0.0-t${abi}.${sig}.${impl}.0`;

log('Capability ID:', spec.id);
log('SemVer-Triplet:', version);

root.innerHTML = `
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px">
    <div style="background:#0f172a;border:1px solid #38bdf8;border-radius:10px;padding:12px">
      <div style="font-size:11px;color:#94a3b8;text-transform:uppercase">ABI Hash</div>
      <div style="font-family:ui-monospace,Consolas,monospace;font-size:16px;color:#38bdf8;margin-top:4px">${abi}</div>
    </div>
    <div style="background:#0f172a;border:1px solid #a78bfa;border-radius:10px;padding:12px">
      <div style="font-size:11px;color:#94a3b8;text-transform:uppercase">Signature Hash</div>
      <div style="font-family:ui-monospace,Consolas,monospace;font-size:16px;color:#a78bfa;margin-top:4px">${sig}</div>
    </div>
    <div style="background:#0f172a;border:1px solid #34d399;border-radius:10px;padding:12px">
      <div style="font-size:11px;color:#94a3b8;text-transform:uppercase">Impl Hash</div>
      <div style="font-family:ui-monospace,Consolas,monospace;font-size:16px;color:#34d399;margin-top:4px">${impl}</div>
    </div>
  </div>
  <div style="margin-top:12px;padding:10px 12px;background:#020617;border:1px solid #1e293b;border-radius:8px;font-family:ui-monospace,Consolas,monospace;font-size:12.5px;color:#f8fafc">
    ${spec.id} @ <span style="color:#38bdf8">${version}</span>
  </div>
`;
```

## 2. Capability Isolation & Contract Card

Capabilities declare their `isolation` boundary and `provides` operations in `manifest.json`:

```html live title="Capability Manifest Card"
<div style="background:rgba(15,23,42,0.88);border:1px solid #1e293b;border-radius:12px;padding:16px;backdrop-filter:blur(12px)">
  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
    <strong style="color:#f8fafc;font-size:15px">io.github.awesome-os.cap-notebook</strong>
    <span style="background:#0c4a6e;color:#7dd3fc;padding:3px 9px;border-radius:99px;font-size:11px;font-weight:700">isolation: section</span>
  </div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;font-family:ui-monospace,Consolas,monospace;font-size:12px">
    <span style="background:#1e293b;color:#34d399;padding:4px 8px;border-radius:6px">notebook.parse</span>
    <span style="background:#1e293b;color:#34d399;padding:4px 8px;border-radius:6px">notebook.list</span>
    <span style="background:#1e293b;color:#34d399;padding:4px 8px;border-radius:6px">notebook.renderHtml</span>
  </div>
</div>
```

## 3. Native Node.js Section Invocation (Reference)

When executed inside an Awesome-OS Node.js section host, `createNotebookCapability()` exposes the three declared capability methods directly with zero external dependencies:

```ts server title="Invoke createNotebookCapability() in Node.js"
import { createNotebookCapability } from '../src/capability.mts';

const cap = createNotebookCapability();
const notebooks = cap['notebook.list']();
const html = cap['notebook.renderHtml'](notebooks);
console.log({ count: notebooks.length, htmlBytes: html.length });
```
