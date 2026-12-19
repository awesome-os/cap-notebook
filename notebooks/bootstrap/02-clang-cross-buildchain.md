# Bootstrap 02 — Pure Clang + LLD Cross-Buildchain

Generate deterministic **Clang + LLD** cross-compilation commands (zero Zig) using Awesome-OS's freestanding UEFI 2.10 sysroot (`awesome-os/buildchain`).

## 1. Interactive Target Triple & Command Generator

Pick a target platform to inspect the exact Clang + LLD flags:

```js live title="Pure Clang + LLD Cross-Build Command Builder"
const targets = {
  'uefi-x86_64': {
    triple: 'x86_64-unknown-windows',
    flags: ['-target', 'x86_64-unknown-windows', '-ffreestanding', '-fno-stack-protector', '-fshort-wchar', '-mno-red-zone', '-O2', '-Iinfra/toolchain/sysroot/include', '-fuse-ld=lld-link', '-Wl,/subsystem:efi_application', '-Wl,/entry:efi_main', '-o', 'dist/BOOTX64.EFI'],
  },
  'uefi-aarch64': {
    triple: 'aarch64-unknown-windows',
    flags: ['-target', 'aarch64-unknown-windows', '-ffreestanding', '-fno-stack-protector', '-fshort-wchar', '-O2', '-Iinfra/toolchain/sysroot/include', '-fuse-ld=lld-link', '-Wl,/subsystem:efi_application', '-Wl,/entry:efi_main', '-o', 'dist/BOOTAA64.EFI'],
  },
  'linux-x86_64-v3': {
    triple: 'x86_64-linux-gnu',
    flags: ['-std=c11', '-O3', '-march=x86-64-v3', '-fPIC', '-shared', '-Wall', '-Wextra', '-Werror', '-fvisibility=hidden', '-fuse-ld=lld', '-o', 'dist/libcap_abi.so'],
  },
  'linux-aarch64': {
    triple: 'aarch64-linux-gnu',
    flags: ['-std=c11', '-O3', '-march=armv8-a', '-fPIC', '-shared', '-fvisibility=hidden', '-fuse-ld=lld', '-o', 'dist/libcap_abi_arm64.so'],
  },
  'linux-riscv64': {
    triple: 'riscv64-linux-gnu',
    flags: ['-std=c11', '-O3', '-march=rv64gc', '-fPIC', '-shared', '-fvisibility=hidden', '-fuse-ld=lld', '-o', 'dist/libcap_abi_rv64.so'],
  },
};

root.innerHTML = `
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
    ${Object.keys(targets).map((k, i) => `<button data-t="${k}" style="background:${i === 0 ? '#0284c7' : '#1e293b'};color:#fff;border:0;border-radius:6px;padding:5px 10px;font-size:11.5px;font-family:ui-monospace,Consolas,monospace;cursor:pointer">${k}</button>`).join('')}
  </div>
  <pre id="cmd" style="background:#040914;border:1px solid #1e293b;border-radius:8px;padding:12px;color:#34d399;font-size:12px;white-space:pre-wrap;word-break:break-word"></pre>
`;

const cmdEl = root.querySelector('#cmd');
function show(key) {
  const t = targets[key];
  cmdEl.textContent = `# Target triple: ${t.triple}\nclang ${t.flags.join(' \\\n  ')}`;
}
root.querySelectorAll('button[data-t]').forEach((btn) => {
  btn.onclick = () => {
    root.querySelectorAll('button[data-t]').forEach((b) => b.style.background = b === btn ? '#0284c7' : '#1e293b');
    show(btn.getAttribute('data-t'));
  };
});
show('uefi-x86_64');
log('Ready with', Object.keys(targets).length, 'Clang + LLD targets.');
```
