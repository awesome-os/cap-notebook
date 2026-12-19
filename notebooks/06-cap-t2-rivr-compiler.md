# 06 — `cap-t2-rivr` Multi-Architecture Compiler Targets

Explore the 16 backend families of **`awesome-os/cap-t2-rivr`** (`GPL-2.0-only`, forked from `rxrbln/rivr`) — a dependency-free C++17 native compiler, SSA optimizer, ELF/Mach-O/PE linker, and in-process JIT.

## 1. Interactive Backend Target Matrix

Filter architectures by class (`all`, `modern`, `embedded`, `legacy`):

```js live title="Explore cap-t2-rivr 16 Backend Families"
const backends = [
  { id: 'x86', cls: 'modern', note: 'x86-64 / i386 native codegen & JIT' },
  { id: 'arm', cls: 'modern', note: 'AArch64 (ARM64) native & Apple Silicon' },
  { id: 'riscv', cls: 'modern', note: 'RV64 / RV32 embedded & server' },
  { id: 'arm32', cls: 'embedded', note: '32-bit ARM Cortex/legacy' },
  { id: 'avr', cls: 'embedded', note: '8-bit AVR microcontrollers' },
  { id: 'bpf', cls: 'modern', note: 'eBPF kernel programs' },
  { id: 'mips', cls: 'legacy', note: 'MIPS32 / MIPS64' },
  { id: 'ppc', cls: 'legacy', note: 'PowerPC / PPC64' },
  { id: 'sparc', cls: 'legacy', note: 'SPARC / SPARC64' },
  { id: 'm68k', cls: 'legacy', note: 'Motorola 68000' },
  { id: 'sh', cls: 'embedded', note: 'SuperH (Dreamcast / embedded)' },
  { id: 'alpha', cls: 'legacy', note: 'DEC Alpha' },
  { id: 'hppa', cls: 'legacy', note: 'PA-RISC' },
  { id: 'ia64', cls: 'legacy', note: 'Intel Itanium' },
  { id: 'bfin', cls: 'embedded', note: 'Blackfin DSP' },
  { id: 'i860', cls: 'legacy', note: 'Intel i860' },
];

root.innerHTML = `
  <div style="display:flex;gap:6px;margin-bottom:10px">
    ${['all', 'modern', 'embedded', 'legacy'].map((c) => `<button data-c="${c}" style="background:${c === 'all' ? '#0284c7' : '#1e293b'};color:#fff;border:0;border-radius:6px;padding:4px 10px;font-size:12px;cursor:pointer;text-transform:uppercase;font-weight:700">${c}</button>`).join('')}
  </div>
  <div id="grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px"></div>
`;

const grid = root.querySelector('#grid');
function render(filter) {
  const list = filter === 'all' ? backends : backends.filter((b) => b.cls === filter);
  grid.innerHTML = list.map((b) => `
    <div style="background:#0f172a;border:1px solid #1e293b;border-radius:8px;padding:8px 10px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <strong style="color:#38bdf8;font-family:ui-monospace,Consolas,monospace;font-size:13px">${b.id}</strong>
        <span style="font-size:10px;color:#94a3b8;text-transform:uppercase">${b.cls}</span>
      </div>
      <div style="color:#cbd5e1;font-size:11.5px;margin-top:4px">${b.note}</div>
    </div>
  `).join('');
}
root.querySelectorAll('button[data-c]').forEach((btn) => {
  btn.onclick = () => {
    const c = btn.getAttribute('data-c');
    root.querySelectorAll('button[data-c]').forEach((b) => b.style.background = b === btn ? '#0284c7' : '#1e293b');
    render(c);
  };
});
render('all');
log('Loaded', backends.length, 'rivr backend families.');
```
