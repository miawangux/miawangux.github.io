// Shared helpers for every shot: 1920×1080 stage, fit-to-window, timeline playback.
// Each shot calls initShot(DURATION, render). In ?rec mode (used by the master reel
// and by recording) nothing autoplays; the caller drives window.renderAt(t).
window.$ = s => document.querySelector(s);
window.lerp = (a, b, p) => a + (b - a) * p;
window.clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
window.ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
window.out = p => 1 - Math.pow(1 - p, 3);
window.back = p => { const c = 1.6; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
window.seg = (t, a, b) => clamp((t - a) / (b - a));
window.fmt = n => Math.round(n).toLocaleString('en-US');

window.initShot = function (DUR, render) {
  window.renderAt = render;
  window.SHOT_DUR = DUR;
  const stage = $('#stage');
  const fit = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${k})`; };
  addEventListener('resize', fit); fit();
  const rec = new URLSearchParams(location.search).has('rec');
  if (rec) { document.body.classList.add('rec'); render(0); return; }
  const ui = document.createElement('div'); ui.id = 'ui';
  ui.innerHTML = `<button id="play">Replay</button><input id="scrub" type="range" min="0" max="${DUR}" step="0.01" value="0"><span id="tlabel">0.00s</span>`;
  ui.style.display='none'; document.body.appendChild(ui);
  let t0 = performance.now(), playing = true;
  const loop = now => {
    if (playing) { let t = (now - t0) / 1000; if (t > DUR + 0.8) { t0 = now; t = 0; }
      const tt = Math.min(t, DUR); render(tt); $('#scrub').value = tt; $('#tlabel').textContent = tt.toFixed(2) + 's'; }
    requestAnimationFrame(loop);
  };
  render(0); requestAnimationFrame(loop);
  $('#play').onclick = () => { t0 = performance.now(); playing = true; };
  $('#scrub').oninput = e => { playing = false; const t = +e.target.value; render(t); $('#tlabel').textContent = t.toFixed(2) + 's'; };
};

// ---------- app chrome ----------
// BRAND is a stand-in for the real platform name (client's brand must not appear).
window.BRAND = { small: 'QUALITY', big: 'Connect' };
const ico = d => `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  doc: ico('<rect x="4" y="2.5" width="12" height="15" rx="2"/><path d="M7 7h6M7 10.5h6M7 14h3"/>'),
  dia: ico('<path d="M10 2.5l7.5 7.5-7.5 7.5L2.5 10z"/>'),
  link: ico('<path d="M8 12l4-4M7 9l-2 2a3 3 0 004 4l2-2M13 11l2-2a3 3 0 00-4-4l-2 2"/>'),
  db: ico('<ellipse cx="10" cy="5" rx="6" ry="2.5"/><path d="M4 5v10c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V5M4 10c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5"/>'),
  box: ico('<rect x="3" y="5" width="14" height="11" rx="2"/><path d="M7 5V3.5h6V5M3 9h14"/>'),
  net: ico('<circle cx="4.5" cy="10" r="2"/><circle cx="15.5" cy="5" r="2"/><circle cx="15.5" cy="15" r="2"/><path d="M6.5 10h3l4-5M9.5 10l4 5"/>'),
  cap: ico('<path d="M2.5 8L10 4.5 17.5 8 10 11.5z"/><path d="M5.5 9.5v4c1.5 1.3 7.5 1.3 9 0v-4"/>'),
  globe: ico('<circle cx="10" cy="10" r="7.5"/><path d="M2.5 10h15M10 2.5c2.5 2.5 2.5 12.5 0 15M10 2.5c-2.5 2.5-2.5 12.5 0 15"/>'),
  chart: ico('<rect x="2.5" y="3.5" width="15" height="11" rx="1.5"/><path d="M6 11l3-3 2 2 3-3.5M7 17.5h6"/>'),
  insp: ico('<path d="M4 17V8M8 17V4M12 17v-6M16 17V9"/>'),
  mail: ico('<rect x="2.5" y="4.5" width="15" height="11" rx="1.5"/><path d="M3 5.5l7 5.5 7-5.5"/>'),
};
window.buildChrome = function (page, { top, active, crumb }) {
  const nav = document.createElement('div'); nav.className = 'nav';
  nav.style.left = '-300px'; nav.style.top = top + 'px'; nav.style.height = '1500px';
  const sub = ['Testing Analytics', 'Inspection Analytics', 'Audit Analytics', 'Product Analytics', 'Scorecard'];
  nav.innerHTML = `
    <div class="logo"><div class="lmark"><svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"><path d="M21 9.5A8 8 0 1 0 23 15"/><path d="M15 15l7 7"/></svg></div>
      <div><div class="w1">${BRAND.small}</div><div class="w2">${BRAND.big}</div></div></div>
    <div class="grp">
      <div class="it">${I.doc}Request Service Now</div><div class="it">${I.dia}Get a Quote</div>
      <div class="it">${I.doc}Update a Service</div><div class="it">${I.link}Link to Retailer/Buyer</div></div>
    <div class="list">
      <div class="it">${I.db}Manage Master Data</div><div class="it">${I.doc}Perform Service</div>
      <div class="it">${I.box}Manage Company</div><div class="it">${I.net}Manage Supply Chain</div>
      <div class="it">${I.doc}Program Requirements</div><div class="it">${I.cap}Learn &amp; Train Courses</div>
      <div class="it">${I.globe}Market Insight<span class="chev">⌄</span></div>
      <div class="it open">${I.chart}Analyze Performance<span class="chev" style="color:#2FD3C9">⌃</span></div>
      ${sub.map(s => `<div class="nsub${s === active ? ' on' : ''}">${s}</div>`).join('')}
      <div class="it">${I.insp}Perform Inspection</div><div class="it">${I.mail}Email Template</div>
    </div>`;
  const tb = document.createElement('div'); tb.className = 'topbar';
  tb.style.left = '-20px'; tb.style.top = top + 'px';
  tb.innerHTML = `<div class="bc"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#4A4F63" stroke-width="1.6"><path d="M3 9l7-6 7 6v8H3z"/></svg><span>Foresight</span><span>/</span><b>${crumb}</b></div>
    <div class="rt"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#4A4F63" stroke-width="1.8"><circle cx="9" cy="9" r="6"/><path d="M13.5 13.5L18 18"/></svg>
      ${I.mail}<span style="position:relative;display:flex">${ico('<path d="M5 14V9a5 5 0 0110 0v5l1.5 2h-13zM8.5 18h3"/>')}<span class="badge">6</span></span>
      ${ico('<circle cx="10" cy="10" r="7.5"/><path d="M8 8a2 2 0 113 1.7c-.7.4-1 .8-1 1.6M10 14h.01"/>')}
      <span class="sep"></span><span class="cl">1C</span><span style="font-weight:600">1 Client</span><span class="sep"></span>
      <span class="av"></span><span style="font-weight:600">Dianne Russell</span><span style="color:#B3B8C4">⌄</span></div>`;
  page.appendChild(tb); page.appendChild(nav);
  // keep the nav pinned to the top of the viewport while the camera scrolls
  return { nav, pin(camY, s) { nav.style.top = Math.max(top, -camY / s) + 'px'; } };
};
