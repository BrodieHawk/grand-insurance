// Sends the older online forms to Natalie Grand by opening a pre-filled email,
// the same way the quote page works. Nothing is sent to any other server.
(() => {
  const TO = 'grandinsuranceinc@gmail.com';
  const NAMES = { 'sendto[]': 'Sending instructions', 'special_req[]': 'Special requirements' };

  const tidy = t => t.replace(/\s+/g, ' ').replace(/^[*\s]+|[\s:?]+$/g, '').trim();
  const human = n => tidy(n.replace(/\[\]$/, '').replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/(\D)(\d+)$/, '$1 $2'))
    .replace(/^./, c => c.toUpperCase());

  function labelFor(el) {
    if (NAMES[el.name]) return NAMES[el.name];
    if (/^RequestInformationOn/.test(el.name)) return 'More information requested';
    const row = el.closest('tr');
    const first = row && row.cells && row.cells[0];
    if (first && !first.contains(el) && el.type !== 'checkbox' && el.type !== 'radio') {
      const t = tidy(first.textContent);
      if (t) return t;
    }
    const cell = el.closest('td');
    if ((el.type === 'checkbox' || el.type === 'radio') && row) {
      const q = row.cells[0] && !row.cells[0].contains(el) ? tidy(row.cells[0].textContent) : '';
      if (q) return q;
    }
    return human(el.name);
  }

  function valueFor(el) {
    if (el.type === 'checkbox') {
      let text = '', n = el.nextSibling;
      while (n && !(n.nodeType === 1 && (n.matches('input, br, select, textarea') || n.querySelector('input')))) {
        text += n.textContent; n = n.nextSibling;
      }
      text = tidy(text);
      if (!text) {
        const lab = el.id && document.querySelector('label[for="' + el.id + '"]');
        text = lab ? tidy(lab.textContent) : '';
      }
      if (!text) {
        const cell = el.closest('td');
        const next = cell && cell.nextElementSibling;
        text = next ? tidy(next.textContent) : '';
      }
      return text || (el.value && el.value !== 'on' ? el.value : 'Yes');
    }
    return el.value.trim();
  }

  document.querySelectorAll('form.lead-form').forEach(form => {
    const panel = document.createElement('div');
    panel.className = 'draft-preview';
    panel.hidden = true;
    panel.innerHTML = '<label>Copyable email draft<textarea readonly rows="12"></textarea></label><p class="form-status" role="status"></p>';
    form.append(panel);

    form.addEventListener('submit', event => {
      event.preventDefault();
      const rows = [];
      for (const el of form.elements) {
        if (!el.name || ['submit', 'reset', 'button', 'hidden'].includes(el.type) || el.closest('.draft-preview')) continue;
        if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) continue;
        const value = valueFor(el);
        if (!value) continue;
        rows.push(labelFor(el) + ': ' + value);
      }
      const body = ['Hi Natalie,', '', form.dataset.intro || 'Please see my request below.', '', ...rows].join('\r\n');
      panel.querySelector('textarea').value = body;
      panel.hidden = false;
      panel.querySelector('.form-status').textContent =
        'Your email app should open with this message to ' + TO + '. If it doesn\u2019t, copy the text above and email it to ' + TO + '.';
      location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(form.dataset.subject || 'Website request') + '&body=' + encodeURIComponent(body);
    });
  });
})();
