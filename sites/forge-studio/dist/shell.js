(() => {
  'use strict';
  const icons = {
    layout:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    barbell:'<g transform="rotate(-35 12 12)"><path d="M7 12h10M1 10v4m22-4v4"/><rect x="3" y="6" width="4" height="12" rx="1"/><rect x="17" y="6" width="4" height="12" rx="1"/></g>',
    utensils:'<path d="M5 3v6a3 3 0 0 0 6 0V3M8 3v18m11 0V3c-3 1-4 5-4 10h4"/>',
    chart:'<path d="M3 4v16h18M6 15l5-6 4 3 6-8"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    play:'<path fill="currentColor" stroke="none" d="M6 3.8a1 1 0 0 1 1.5-.85l12 8.2a1 1 0 0 1 0 1.7l-12 8.2a1 1 0 0 1-1.5-.85z"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M7 3v4m10-4v4"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',
    stack:'<path d="m3 7 9-4 9 4-9 4-9-4Zm0 5 9 4 9-4M3 17l9 4 9-4"/>',
    steps:'<g transform="rotate(20 12 12)"><ellipse cx="7" cy="8" rx="2.8" ry="5"/><path d="M5 15h4v2a2 2 0 0 1-4 0Z"/><ellipse cx="17" cy="12" rx="2.8" ry="5"/><path d="M15 19h4v1a2 2 0 0 1-4 0Z"/></g>',
    scale:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9a7 7 0 0 1 10 0l-3 4h-4L7 9Zm5 2 2-3"/>',
    bolt:'<path d="m13 2-8 12h6l-1 8 9-13h-6l1-7Z"/>',
    activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
    book:'<path d="M5 3h13a1 1 0 0 1 1 1v17H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 14h14M8 7h7m-7 4h5"/>',
    database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 4 16 4 16 0V5M4 12v7c0 4 16 4 16 0v-7"/>',
    check:'<path d="m5 12 4 4L19 6"/>'
  };
  function icon(name,size=20) {
    return '<svg aria-hidden="true" width="'+Number(size)+'" height="'+Number(size)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(icons[name]||icons.activity)+'</svg>';
  }

  window.ForgeIcons = icon;
  const header = document.querySelector('[data-forge-header]');
  const base = header.dataset.base || '';
  const sections = [['today','Overview','layout'],['training','Training','barbell'],['nutrition','Nutrition','utensils'],['progress','Progress','chart']];
  const nav = sections.map(([page,label,symbol]) =>
    `<a href="${base}#${page}" data-page="${page}"${base && page==='training'?' aria-current="page"':''}><i>${icon(symbol,18)}</i>${label}</a>`
  ).join('');
  const quickButton = base
    ? `<a href="${base}#quick-log" class="quick-toggle">${icon('plus',18)}Quick log</a>`
    : `<button type="button" class="quick-toggle" data-shell-action="quick">${icon('plus',18)}Quick log</button>`;
  header.innerHTML = `<div class="mast">
    <a href="${base}#today" class="brand" aria-label="FORGE overview"><img src="${base}media/forge-mark.svg" alt=""><span>FORGE</span></a>
    <nav class="primary-nav" aria-label="Main navigation">${nav}</nav>
    ${quickButton}</div>`;
})();
