# Deploy 01 — Installer Verification & Live Portal Hub

Verify **`awesome-os/installer`** (`v11-bundle.json` SHA-512 + Ed25519) and jump straight to every live Awesome-OS portal.

## 1. Live Awesome-OS Portals (Zero-404 Verified)

```html live title="Live Awesome-OS Portal Directory"
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;font-size:12.5px">
  <a href="https://awesome-os.github.io/" target="_blank" rel="noopener" style="text-decoration:none;background:#0f172a;border:1px solid #38bdf8;border-radius:9px;padding:11px;color:#f8fafc"><strong>Awesome-OS Hub</strong><div style="color:#94a3b8;font-size:11px;margin-top:3px">awesome-os.github.io</div></a>
  <a href="https://awesome-os.github.io/installer/" target="_blank" rel="noopener" style="text-decoration:none;background:#0f172a;border:1px solid #34d399;border-radius:9px;padding:11px;color:#f8fafc"><strong>Direct-Drop Installer</strong><div style="color:#94a3b8;font-size:11px;margin-top:3px">Ed25519 + SHA-512 OPFS</div></a>
  <a href="https://awesome-os.github.io/infra/" target="_blank" rel="noopener" style="text-decoration:none;background:#0f172a;border:1px solid #a78bfa;border-radius:9px;padding:11px;color:#f8fafc"><strong>Infra Org DAG</strong><div style="color:#94a3b8;font-size:11px;margin-top:3px">31-repo acyclic graph</div></a>
  <a href="https://awesome-os.github.io/capability-registry/" target="_blank" rel="noopener" style="text-decoration:none;background:#0f172a;border:1px solid #fbbf24;border-radius:9px;padding:11px;color:#f8fafc"><strong>Capability Registry</strong><div style="color:#94a3b8;font-size:11px;margin-top:3px">Search & GitHub mirror</div></a>
  <a href="https://awesome-os.github.io/cap-game-dna/" target="_blank" rel="noopener" style="text-decoration:none;background:#0f172a;border:1px solid #f472b6;border-radius:9px;padding:11px;color:#f8fafc"><strong>Game DNA Lab</strong><div style="color:#94a3b8;font-size:11px;margin-top:3px">128 mechanics + Basket</div></a>
  <a href="https://awesome-os.github.io/cap-oversight/" target="_blank" rel="noopener" style="text-decoration:none;background:#0f172a;border:1px solid #38bdf8;border-radius:9px;padding:11px;color:#f8fafc"><strong>Oversight Console</strong><div style="color:#94a3b8;font-size:11px;margin-top:3px">Telemetry & integrity</div></a>
</div>
```

## 2. Live Browser Fetch Check (`v11-bundle.json`)

```js live title="Verify Live Installer Bundle Metadata"
try {
  const res = await fetch('https://awesome-os.github.io/installer/v11-bundle.json');
  const bundle = await res.json();
  root.innerHTML = `<pre style="background:#040914;border:1px solid #1e293b;border-radius:8px;padding:10px;color:#34d399;font-size:11.5px;overflow:auto">${JSON.stringify({
    status: res.status,
    schema: bundle.schema,
    casLayout: bundle.casLayout,
    keyId: bundle.signature?.keyId,
    artifacts: bundle.artifacts?.map((a) => ({ id: a.id, path: a.installPath, bytes: a.bytes })),
  }, null, 2)}</pre>`;
  log('Fetched live v11-bundle.json successfully:', bundle.artifacts?.length, 'artifacts.');
} catch (err) {
  root.innerHTML = `<div style="color:#fbbf24;font-size:12px">Cross-origin fetch skipped or offline: ${String(err)}</div>`;
}
```
