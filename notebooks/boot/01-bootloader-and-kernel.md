# Boot 01 — `ttfx-bootloader` & `kernel-linux` Profile Builder

Compose the exact **Clang + LLD `-O3` ThinLTO** `make` invocation for all **12 `awesome-os/kernel-linux` profiles** (matching full `CachyOS/linux-cachyos` flavor parity plus embedded ARM64/RISC-V).

## 1. Interactive Kernel Flavor & Arch Matrix

```js live title="Kernel-Linux 12-Profile Make Args Generator"
const flavors = [
  'default-bore', 'lts', 'eevdf', 'bmq', 'rt-bore', 'hardened',
  'server', 'deckify', 'rc', 'mainline', 'embedded-aarch64', 'embedded-riscv64',
];
const marchOpts = ['x86-64-v3', 'x86-64-v4', 'znver4', 'x86-64', 'armv8-a', 'rv64gc'];

root.innerHTML = `
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">
    <label style="font-size:12px;color:#94a3b8">Flavor:
      <select id="flv" style="background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:6px;padding:5px 9px;margin-left:6px">
        ${flavors.map((f) => `<option value="${f}" ${f === 'hardened' ? 'selected' : ''}>${f}</option>`).join('')}
      </select>
    </label>
    <label style="font-size:12px;color:#94a3b8">Microarch:
      <select id="arch" style="background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:6px;padding:5px 9px;margin-left:6px">
        ${marchOpts.map((m) => `<option value="${m}">${m}</option>`).join('')}
      </select>
    </label>
    <label style="font-size:12px;color:#94a3b8;display:flex;align-items:center;gap:5px">
      <input id="lto" type="checkbox" checked /> ThinLTO
    </label>
  </div>
  <pre id="out" style="background:#040914;border:1px solid #1e293b;border-radius:8px;padding:12px;color:#7dd3fc;font-size:12px;white-space:pre-wrap"></pre>
`;

const flvEl = root.querySelector('#flv');
const archEl = root.querySelector('#arch');
const ltoEl = root.querySelector('#lto');
const outEl = root.querySelector('#out');

function update() {
  const flv = flvEl.value;
  const march = archEl.value;
  const isArm = flv === 'embedded-aarch64' || march === 'armv8-a';
  const isRiscv = flv === 'embedded-riscv64' || march === 'rv64gc';
  const linuxArch = isArm ? 'arm64' : isRiscv ? 'riscv' : 'x86_64';
  const lto = ltoEl.checked ? 'CONFIG_LTO_CLANG_THIN=y' : 'CONFIG_LTO_NONE=y';
  const cmdline = flv === 'hardened'
    ? 'lockdown=confidentiality iommu=force slab_nomerge init_on_alloc=1 audit=1'
    : flv === 'server'
      ? 'mitigations=auto transparent_hugepage=madvise'
      : 'quiet splash loglevel=3';
  outEl.textContent = [
    `# Awesome-OS kernel-linux profile: ${flv} (${linuxArch})`,
    `make -j$(nproc) ARCH=${linuxArch} LLVM=1 LLVM_IAS=1 \\`,
    `  KCFLAGS="-O3 -march=${march}" \\`,
    `  ${lto}`,
    ``,
    `# Recommended ttfx-bootloader cmdline:`,
    cmdline,
  ].join('\n');
}
flvEl.onchange = update;
archEl.onchange = update;
ltoEl.onchange = update;
update();
log('Kernel matrix ready with', flavors.length, 'flavors.');
```
