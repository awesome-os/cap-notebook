# Editions 01 — Interactive Distro Edition Composer

Compose an **Awesome-OS distro edition** live right inside this notebook! Choose a preset (`server`, `handheld`, `forensic-lab`) or toggle individual capabilities to generate ready-to-commit **`manifest.json`**, **`edition.json`**, and **`DEPS.json`** snippets.

## 1. Live Edition Builder

```js live title="Interactive Awesome-OS Edition Composer"
const ALL_CAPS = [
  { id: 'cap-noqtis', label: 'cap-noqtis (PQC ML-DSA/ML-KEM)', group: 'security' },
  { id: 'cap-forensic', label: 'cap-forensic (libcrimlab)', group: 'forensics' },
  { id: 'cap-rkanary', label: 'cap-rkanary (SAST / 768 CWE)', group: 'forensics' },
  { id: 'cap-pacwiz', label: 'cap-pacwiz (11-lang sandbox)', group: 'forensics' },
  { id: 'cap-labels', label: 'cap-labels (categorical integrity)', group: 'integrity' },
  { id: 'cap-scheduler', label: 'cap-scheduler (BORE/EEVDF)', group: 'system' },
  { id: 'cap-updater', label: 'cap-updater (atomic CAS)', group: 'system' },
  { id: 'cap-recovery', label: 'cap-recovery (A/B rollback)', group: 'system' },
  { id: 'cap-hw-detect', label: 'cap-hw-detect (PCI/modalias)', group: 'system' },
  { id: 'cap-skia', label: 'cap-skia (shared Graphite)', group: 'graphics' },
  { id: 'cap-dawn', label: 'cap-dawn (shared WebGPU)', group: 'graphics' },
  { id: 'cap-game-dna', label: 'cap-game-dna (128 mechanics)', group: 'creative' },
  { id: 'cap-t2-rivr', label: 'cap-t2-rivr (16-arch compiler)', group: 'toolchain' },
];

const PRESETS = {
  'forensic-lab': {
    name: 'edition-forensic-lab',
    kernel: 'hardened',
    caps: ['cap-noqtis', 'cap-forensic', 'cap-rkanary', 'cap-pacwiz', 'cap-labels', 'cap-scheduler', 'cap-updater', 'cap-recovery'],
  },
  server: {
    name: 'edition-server',
    kernel: 'server',
    caps: ['cap-scheduler', 'cap-updater', 'cap-recovery', 'cap-noqtis', 'cap-labels'],
  },
  handheld: {
    name: 'edition-handheld',
    kernel: 'deckify',
    caps: ['cap-hw-detect', 'cap-scheduler', 'cap-skia', 'cap-dawn', 'cap-game-dna'],
  },
};

let edName = 'edition-forensic-lab';
let kernelProfile = 'hardened';
const selected = new Set(PRESETS['forensic-lab'].caps);

root.innerHTML = `
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;align-items:center">
    <span style="font-size:11.5px;color:#94a3b8;margin-right:4px">Presets:</span>
    ${Object.keys(PRESETS).map((k) => `<button data-p="${k}" style="background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:6px;padding:4px 10px;font-size:12px;cursor:pointer">${k}</button>`).join('')}
  </div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">
    <input id="edname" value="${edName}" style="background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:6px;padding:5px 9px;font-family:ui-monospace,Consolas,monospace;font-size:12px" />
    <select id="kern" style="background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:6px;padding:5px 9px;font-size:12px">
      ${['hardened', 'server', 'deckify', 'default-bore', 'lts', 'eevdf', 'rt-bore', 'embedded-aarch64', 'embedded-riscv64'].map((k) => `<option value="${k}" ${k === kernelProfile ? 'selected' : ''}>kernel: ${k}</option>`).join('')}
    </select>
  </div>
  <div id="caps" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px;margin-bottom:12px"></div>
  <pre id="manifest" style="background:#040914;border:1px solid #1e293b;border-radius:8px;padding:12px;color:#34d399;font-size:11.5px;max-height:260px;overflow:auto"></pre>
`;

const capsEl = root.querySelector('#caps');
const manifestEl = root.querySelector('#manifest');
const edInput = root.querySelector('#edname');
const kernSel = root.querySelector('#kern');

function render() {
  capsEl.innerHTML = ALL_CAPS.map((c) => `
    <label style="display:flex;align-items:center;gap:7px;background:#0f172a;border:1px solid ${selected.has(c.id) ? '#38bdf8' : '#1e293b'};border-radius:7px;padding:6px 9px;font-size:11.5px;cursor:pointer">
      <input type="checkbox" data-id="${c.id}" ${selected.has(c.id) ? 'checked' : ''} />
      <span>${c.label}</span>
    </label>
  `).join('');
  capsEl.querySelectorAll('input[data-id]').forEach((cb) => {
    cb.onchange = () => {
      const id = cb.getAttribute('data-id');
      if (cb.checked) selected.add(id); else selected.delete(id);
      render();
    };
  });
  const requires = ['io.github.awesome-os.kernel-linux', ...[...selected].map((id) => 'io.github.awesome-os.' + id)];
  manifestEl.textContent = JSON.stringify({
    schemaVersion: 1,
    id: 'io.github.awesome-os.' + edInput.value.trim(),
    kinds: ['edition'],
    kernelProfile: kernSel.value,
    requires,
  }, null, 2);
}

root.querySelectorAll('button[data-p]').forEach((btn) => {
  btn.onclick = () => {
    const p = PRESETS[btn.getAttribute('data-p')];
    edInput.value = p.name;
    kernSel.value = p.kernel;
    selected.clear();
    p.caps.forEach((c) => selected.add(c));
    render();
  };
});
edInput.oninput = render;
kernSel.onchange = render;
render();
log('Edition composer ready with', ALL_CAPS.length, 'capabilities.');
```
