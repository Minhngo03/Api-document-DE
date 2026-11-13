(() => {
  const KEY = 'api-directory-card-settings-v1';
  const defaults = { font: 'system', title: 17, body: 14, meta: 12, padding: 22, radius: 14, span: 1, color: '#172b4d', background: '#ffffff' };
  const fonts = { system: '"Segoe UI", system-ui, sans-serif', arial: 'Arial, sans-serif', vietnam: '"Be Vietnam Pro", system-ui, sans-serif' };
  let settings = {};
  try { settings = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch {}
  const main = document.querySelector('#main');
  const dialog = document.createElement('dialog');
  dialog.className = 'card-settings-dialog';
  dialog.innerHTML = `<form method="dialog">
    <div class="dialog-head"><h2>Cấu hình block</h2><button value="cancel" aria-label="Đóng">×</button></div>
    <p class="card-settings-name"></p>
    <label>Phông chữ<select name="font"><option value="system">Segoe UI / System</option><option value="arial">Arial</option><option value="vietnam">Be Vietnam Pro</option></select></label>
    <div class="card-settings-fields">
      <label>Cỡ tiêu đề (px)<input name="title" type="number" min="14" max="30" required></label>
      <label>Cỡ mô tả (px)<input name="body" type="number" min="12" max="24" required></label>
      <label>Cỡ thông tin phụ (px)<input name="meta" type="number" min="11" max="20" required></label>
      <label>Khoảng đệm (px)<input name="padding" type="number" min="14" max="40" required></label>
      <label>Bo góc (px)<input name="radius" type="number" min="0" max="28" required></label>
      <label>Độ rộng<select name="span"><option value="1">Một cột</option><option value="2">Hai cột</option></select></label>
      <label>Màu chữ<input name="color" type="color"></label>
      <label>Màu nền<input name="background" type="color"></label>
    </div>
    <div class="card-settings-actions"><button type="button" data-card-reset>Khôi phục mặc định</button><button class="primary" type="submit" value="save">Lưu cấu hình</button></div>
    <p role="status" class="card-settings-status">Thiết lập lưu riêng trong trình duyệt này.</p>
  </form>`;
  document.body.append(dialog);
  let activeKey = '';
  function config(key) { return { ...defaults, ...settings[key] }; }
  function paint(shell, key) {
    const c = config(key);
    shell.style.setProperty('--card-font', fonts[c.font] || fonts.system);
    for (const field of ['title', 'body', 'meta', 'padding', 'radius']) shell.style.setProperty('--card-' + field, c[field] + 'px');
    shell.style.setProperty('--card-color', c.color);
    shell.style.setProperty('--card-background', c.background);
    shell.style.setProperty('--card-span', String(c.span));
  }
  function decorate() {
    for (const card of main.querySelectorAll('[data-version-collection]')) {
      const key = card.dataset.versionCollection;
      if (card.parentElement.classList.contains('api-card-shell')) continue;
      const shell = document.createElement('div');
      shell.className = 'api-card-shell';
      card.before(shell); shell.append(card);
      const control = document.createElement('button');
      control.type = 'button'; control.className = 'api-card-config'; control.textContent = '⚙';
      control.setAttribute('aria-label', 'Cấu hình block ' + (card.querySelector('.dir-name')?.textContent || key));
      control.title = 'Cấu hình block';
      control.addEventListener('click', () => {
        activeKey = key;
        dialog.querySelector('.card-settings-name').textContent = card.querySelector('.dir-name').textContent;
        const c = config(key);
        for (const [name, value] of Object.entries(c)) if (dialog.querySelector(`[name="${name}"]`)) dialog.querySelector(`[name="${name}"]`).value = value;
        dialog.showModal();
      });
      shell.append(control); paint(shell, key);
    }
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); }
    catch { dialog.querySelector('.card-settings-status').textContent = 'Không lưu được trong trình duyệt; thiết lập chỉ áp dụng cho phiên hiện tại.'; }
    for (const card of main.querySelectorAll('[data-version-collection]')) paint(card.parentElement, card.dataset.versionCollection);
  }
  dialog.querySelector('form').addEventListener('submit', event => {
    if (event.submitter?.value !== 'save') return;
    event.preventDefault();
    const form = new FormData(event.target); const c = {};
    for (const name of Object.keys(defaults)) c[name] = ['title', 'body', 'meta', 'padding', 'radius', 'span'].includes(name) ? Number(form.get(name)) : form.get(name);
    settings[activeKey] = c; persist(); dialog.close();
  });
  dialog.querySelector('[data-card-reset]').addEventListener('click', () => { delete settings[activeKey]; persist(); dialog.close(); });
  new MutationObserver(decorate).observe(main, { childList: true, subtree: true });
  decorate();
})();
