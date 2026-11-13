// Top-level switch between two areas: "Tổng hợp API" (the existing portal) and
// "Demo tích hợp" (tutorial videos + solution files, content added later).
(() => {
  const $ = s => document.querySelector(s);
  const demo = $('#demo-view'), main = $('#main'), nav = $('#nav'), side = $('.side-bottom'), toolbar = $('#api-toolbar');
  const crumb = $('header > div');
  const API_CRUMB = 'Developer portal <span>/</span> <strong id="crumb">Tổng quan</strong>';
  function setMode(m) {
    const api = m !== 'demo';
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('active', (b.dataset.mode === 'demo') === !api));
    if (demo) demo.hidden = api;
    if (main) main.style.display = api ? '' : 'none';
    [nav, side, toolbar].forEach(el => { if (el) el.style.display = api ? '' : 'none'; });
    if (crumb) crumb.innerHTML = api ? API_CRUMB : 'Developer portal <span>/</span> <strong>Demo tích hợp</strong>';
    try { localStorage.setItem('portal_mode', m); } catch {}
    if (api) window.scrollTo(0, 0);
  }
  document.addEventListener('click', e => { const b = e.target.closest('.mode-btn'); if (b) setMode(b.dataset.mode); });
  // Clicking any API item should bring us back to the API area.
  document.addEventListener('click', e => {
    if (!demo || demo.hidden) return;
    if (e.target.closest('#nav, .mode-btn')) return;
  });
  let saved = 'api';
  try { saved = localStorage.getItem('portal_mode') || 'api'; } catch {}
  if (saved === 'demo') setMode('demo');
})();
