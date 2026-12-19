# 04 — Forensic-Lab Edition Stack (`edition-forensic-lab`)

Unified interactive reference for **`awesome-os/edition-forensic-lab`** — composing a hardened Linux kernel with post-quantum cryptography, forensic statistics, SAST taint analysis, categorical integrity, and capability-gated sandboxed execution.

## 1. Interactive Edition Stack & Seal Policy Inspector

Click any capability card to inspect its role and license in the Forensic-Lab Edition:

```js live title="Inspect Forensic-Lab Edition Capabilities"
const stack = [
  { id: 'kernel-linux (hardened)', license: 'GPL-2.0', role: 'Hardened Clang -O3 ThinLTO kernel (lockdown=confidentiality, iommu=force, init_on_alloc=1)' },
  { id: 'cap-noqtis', license: 'GPL-2.0-or-later', role: 'Pure C11 PQC: ML-DSA-65 (FIPS 204), SLH-DSA (FIPS 205), ML-KEM-768 (FIPS 203), X-Wing, FrodoKEM' },
  { id: 'cap-forensic', license: 'GPL-3.0-or-later', role: 'Cleaned C++17 libcrimlab core with ML-DSA-65 capsule sealing via cap-noqtis' },
  { id: 'cap-rkanary', license: 'GPL-3.0-or-later', role: '768 CWE-mapped SAST rules & 14 tree-sitter grammars (SARIF 2.1.0 / GitLab / JSON)' },
  { id: 'cap-pacwiz', license: 'GPL-3.0-or-later', role: 'Capability-gated sandboxed execution across 11 languages (default-deny network, stripped env)' },
  { id: 'cap-labels', license: 'Apache-2.0', role: 'Categorical integrity: schema pinning, strict recode guards, relabel/swap forensics' },
];

const sealPolicy = {
  provider: 'io.github.awesome-os.cap-noqtis',
  signatureAlgorithm: 'ML-DSA-65',
  digestAlgorithms: ['SHA-256', 'SHA3-256'],
  dualDigestRequired: true,
  readOnlyEvidenceMounts: true,
  telemetry: false,
};

root.innerHTML = `
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin-bottom:12px">
    ${stack.map((c) => `
      <div class="cap-card" data-id="${c.id}" style="background:#0f172a;border:1px solid #1e293b;border-radius:9px;padding:10px 12px;cursor:pointer">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
          <strong style="color:#38bdf8;font-size:12.5px;font-family:ui-monospace,Consolas,monospace">${c.id}</strong>
          <span style="font-size:10px;color:#94a3b8;background:#1e293b;padding:1px 6px;border-radius:99px">${c.license}</span>
        </div>
        <div style="color:#cbd5e1;font-size:11.5px;margin-top:6px;line-height:1.4">${c.role}</div>
      </div>
    `).join('')}
  </div>
  <div id="detail" style="background:#040914;border:1px solid #1e293b;border-radius:8px;padding:10px 12px;font-family:ui-monospace,Consolas,monospace;font-size:11.5px;color:#34d399">
    Active Seal Policy: ${JSON.stringify(sealPolicy, null, 2)}
  </div>
`;

root.querySelectorAll('.cap-card').forEach((el) => {
  el.onclick = () => {
    const item = stack.find((x) => x.id === el.getAttribute('data-id'));
    root.querySelector('#detail').textContent = JSON.stringify({ selected: item, sealPolicy }, null, 2);
  };
});
log('Loaded edition-forensic-lab with', stack.length, 'core capabilities.');
```

## 2. Hardened Boot Cmdline Reference

```html live title="Deterministic Kernel Cmdline Flags"
<div style="display:flex;flex-wrap:wrap;gap:6px;font-family:ui-monospace,Consolas,monospace;font-size:11.5px">
  <span style="background:#0f172a;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;border-radius:6px">lockdown=confidentiality</span>
  <span style="background:#0f172a;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;border-radius:6px">iommu=force</span>
  <span style="background:#0f172a;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;border-radius:6px">slab_nomerge</span>
  <span style="background:#0f172a;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;border-radius:6px">init_on_alloc=1</span>
  <span style="background:#0f172a;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;border-radius:6px">init_on_free=1</span>
  <span style="background:#0f172a;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;border-radius:6px">page_alloc.shuffle=1</span>
  <span style="background:#0f172a;border:1px solid #38bdf8;color:#7dd3fc;padding:4px 9px;border-radius:6px">audit=1</span>
</div>
```
