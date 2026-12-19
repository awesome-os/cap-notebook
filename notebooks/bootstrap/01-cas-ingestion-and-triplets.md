# Bootstrap 01 — CAS Ingestion & SemVer-Triplet Calculator

Run **real WebCrypto SHA-256 hashing** in your browser to compute Awesome-OS **SemVer-Triplet** versions (`0.0.0-t<abi8>.<sig8>.<impl8>.0`), preview `cas/v11/files/<aa>/<sha256>` sharding, and classify downstream drift.

## 1. Live SemVer-Triplet & OCI-CAS Shard Simulator

Edit the ABI, signature, or implementation inputs below and press **▶ Run**:

```js live title="Live WebCrypto SemVer-Triplet & CAS Shard Builder"
const abiText = 'export function createCapability() { return { ok: true }; }';
const signatureText = JSON.stringify({ id: 'io.github.awesome-os.cap-demo', provides: ['demo.run'], requires: [] });
const implText = 'export const IMPL_REV = 1;';

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const abiFull = await sha256Hex(abiText);
const sigFull = await sha256Hex(signatureText);
const implFull = await sha256Hex(implText);
const abi = abiFull.slice(0, 8);
const sig = sigFull.slice(0, 8);
const impl = implFull.slice(0, 8);
const version = `0.0.0-t${abi}.${sig}.${impl}.0`;
const layerJson = JSON.stringify({ schemaVersion: 2, version, triplet: { abi, signature: sig, impl } }, null, 2);
const layerSha = await sha256Hex(layerJson);
const casPath = `cas/v11/files/${layerSha.slice(0, 2)}/${layerSha}`;

root.innerHTML = `
  <div style="font-family:ui-monospace,Consolas,monospace;font-size:12px;display:grid;gap:8px">
    <div style="padding:10px 12px;background:#0f172a;border:1px solid #38bdf8;border-radius:8px">
      <div style="color:#94a3b8;font-size:10.5px">COMPUTED SEMVER-TRIPLET</div>
      <div style="color:#38bdf8;font-size:16px;font-weight:800;margin-top:2px">${version}</div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px">
      <div style="padding:8px 10px;background:#0f172a;border:1px solid #1e293b;border-radius:8px"><span style="color:#94a3b8">abi:</span> <strong style="color:#f472b6">${abi}</strong></div>
      <div style="padding:8px 10px;background:#0f172a;border:1px solid #1e293b;border-radius:8px"><span style="color:#94a3b8">signature:</span> <strong style="color:#fbbf24">${sig}</strong></div>
      <div style="padding:8px 10px;background:#0f172a;border:1px solid #1e293b;border-radius:8px"><span style="color:#94a3b8">impl:</span> <strong style="color:#34d399">${impl}</strong></div>
    </div>
    <div style="padding:8px 10px;background:#040914;border:1px solid #1e293b;border-radius:8px;color:#cbd5e1;word-break:break-all">
      <span style="color:#94a3b8">OCI-CAS Path:</span> ${casPath}
    </div>
  </div>
`;
log('Computed SemVer-Triplet:', version);
log('Layer SHA-256:', layerSha);
```

## 2. Node.js Buildchain Equivalent

```ts server title="Run syncAndPackPrebuilt() via awesome-os/buildchain"
import { syncAndPackPrebuilt } from '../buildchain/buildchain/toolchain/index.mts';

const res = syncAndPackPrebuilt({
  rootDir: '.',
  repoSlug: 'awesome-os/cap-example',
  abiFiles: ['src/capability.mts'],
  implFiles: ['src/index.mts', 'src/capability.mts'],
  pack: true,
});
console.log(res.triplet.version, res.sha256);
```
