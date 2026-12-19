# Everyday 01 — Welcome to Awesome-OS (No Coding Needed)

Not sure which version of Awesome-OS fits you? Answer one simple question below — no technical jargon, no terminal, and no guessing.

## 1. Find Your Perfect Setup

Click the option that sounds most like you:

```js live title="What Do You Want Your Computer To Do?"
const choices = [
  {
    id: 'laptop',
    icon: '💻',
    title: 'Everyday Work & Browsing',
    desc: 'Fast, clean, battery-friendly, no ads or pop-ups.',
    rec: 'Awesome-OS Desktop',
    why: 'Designed to stay out of your way with instant updates that never break your files.',
    action: 'https://awesome-os.github.io/installer/',
    actionText: 'Open the Guided Installer',
  },
  {
    id: 'gaming',
    icon: '🎮',
    title: 'Games & Handheld Play',
    desc: 'Smooth frame rates, controller-ready, quick resume.',
    rec: 'Awesome-OS Handheld Edition',
    why: 'Tuned for low latency, great graphics, and quick access to your game library.',
    action: 'https://awesome-os.github.io/cap-game-dna/',
    actionText: 'Try Interactive Game Demos',
  },
  {
    id: 'safe',
    icon: '🔒',
    title: 'Private Research & Documents',
    desc: 'Check spreadsheets, lock evidence, zero tracking.',
    rec: 'Awesome-OS Forensic-Lab Edition',
    why: 'Keeps original files read-only, catches silent spreadsheet mistakes, and seals records safely.',
    action: 'https://awesome-os.github.io/installer/',
    actionText: 'Set Up Safely in Browser',
  },
  {
    id: 'home',
    icon: '🏠',
    title: 'Quiet Home Server',
    desc: 'Back up family photos, share files, run 24/7.',
    rec: 'Awesome-OS Server Edition',
    why: 'Runs cool and quiet with safe automatic rollback if an update ever goes wrong.',
    action: 'https://awesome-os.github.io/installer/',
    actionText: 'Explore Server Setup',
  },
];

root.innerHTML = `
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin-bottom:14px">
    ${choices.map((c) => `
      <button data-id="${c.id}" style="text-align:left;background:#0f172a;border:1px solid #1e293b;border-radius:12px;padding:14px;cursor:pointer;color:#f8fafc;transition:border-color 140ms">
        <div style="font-size:26px;margin-bottom:6px">${c.icon}</div>
        <div style="font-size:14px;font-weight:700">${c.title}</div>
        <div style="font-size:12px;color:#94a3b8;margin-top:4px;line-height:1.4">${c.desc}</div>
      </button>
    `).join('')}
  </div>
  <div id="rec" style="display:none;background:linear-gradient(135deg,rgba(56,189,248,0.14),rgba(52,211,153,0.1));border:1px solid #38bdf8;border-radius:12px;padding:16px"></div>
`;

const recEl = root.querySelector('#rec');
root.querySelectorAll('button[data-id]').forEach((btn) => {
  btn.onclick = () => {
    const c = choices.find((x) => x.id === btn.getAttribute('data-id'));
    root.querySelectorAll('button[data-id]').forEach((b) => b.style.borderColor = b === btn ? '#38bdf8' : '#1e293b');
    recEl.style.display = 'block';
    recEl.innerHTML = `
      <div style="font-size:12px;color:#38bdf8;font-weight:700;text-transform:uppercase;letter-spacing:0.06em">Recommended for you</div>
      <div style="font-size:19px;font-weight:800;margin:4px 0">${c.icon} ${c.rec}</div>
      <p style="font-size:13.5px;color:#e2e8f0;margin-bottom:12px">${c.why}</p>
      <a href="${c.action}" target="_blank" rel="noopener" style="display:inline-block;background:#38bdf8;color:#050811;padding:8px 14px;border-radius:8px;font-weight:700;font-size:13px;text-decoration:none">${c.actionText} →</a>
    `;
    log('Recommended:', c.rec);
  };
});
```
