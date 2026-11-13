// Kéo để chỉnh chiều rộng sidebar. Lưu vào localStorage, có min/max.
(() => {
  const root = document.documentElement;
  const MIN = 210, MAX = 460;
  try { const s = parseInt(localStorage.getItem('side_w') || '', 10); if (s >= MIN && s <= MAX) root.style.setProperty('--side-w', s + 'px'); } catch (e) {}
  const bar = document.createElement('div');
  bar.id = 'side-resizer';
  bar.title = 'Kéo để chỉnh chiều rộng';
  document.body.appendChild(bar);
  let dragging = false;
  const setW = px => root.style.setProperty('--side-w', Math.min(MAX, Math.max(MIN, px)) + 'px');
  const onMove = e => { if (dragging) setW(e.clientX); };
  const onUp = () => {
    if (!dragging) return;
    dragging = false; bar.classList.remove('drag');
    document.body.style.userSelect = ''; document.body.style.cursor = '';
    try { localStorage.setItem('side_w', String(parseInt(getComputedStyle(root).getPropertyValue('--side-w'), 10))); } catch (e) {}
  };
  bar.addEventListener('mousedown', e => { dragging = true; bar.classList.add('drag'); document.body.style.userSelect = 'none'; document.body.style.cursor = 'col-resize'; e.preventDefault(); });
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  // Double-click để về mặc định
  bar.addEventListener('dblclick', () => { root.style.setProperty('--side-w', '282px'); try { localStorage.setItem('side_w', '282'); } catch (e) {} });
})();
