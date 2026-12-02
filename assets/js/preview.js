/* Rupnidhi preview helper — only runs on non-production hosts (GitHub Pages, localhost, Netlify, etc.).
   On rupnidhi.com it does nothing, so it is safe to keep in the source during a later host migration. */
(function () {
  var host = location.hostname;
  var isProduction = /^(www\.)?rupnidhi\.com$/i.test(host);
  if (isProduction) return;

  function injectStyles() {
    if (document.getElementById('rn-preview-styles')) return;
    var style = document.createElement('style');
    style.id = 'rn-preview-styles';
    style.textContent = [
      '#rn-preview-badge{position:fixed;left:16px;bottom:16px;z-index:2147483647;max-width:calc(100vw - 32px);',
      'background:#111827;color:#fff;font:600 12px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;',
      'padding:10px 14px;border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.28);display:flex;align-items:center;flex-wrap:wrap;gap:8px;',
      'letter-spacing:.2px;opacity:.96}',
      '#rn-preview-badge strong{background:#f59e0b;color:#111827;padding:2px 6px;border-radius:5px;font-size:10px;letter-spacing:.8px;white-space:nowrap}',
      '#rn-preview-badge a{color:#93c5fd;text-decoration:underline;white-space:nowrap}',
      '.rn-preview-note{margin-top:14px;padding:12px 14px;border-radius:10px;background:#ecfdf5;color:#065f46;',
      'border:1px solid #a7f3d0;font:600 14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}',
      '.rn-preview-note.error{background:#fef2f2;color:#991b1b;border-color:#fecaca}',
      '@media(max-width:600px){#rn-preview-badge{left:10px;right:10px;bottom:10px;font-size:11px}}'
    ].join('');
    document.head.appendChild(style);
  }

  function addBadge() {
    if (document.getElementById('rn-preview-badge')) return;
    var badge = document.createElement('div');
    badge.id = 'rn-preview-badge';
    badge.innerHTML = '<strong>DESIGN PREVIEW</strong><span>Not the official website. Official site: ' +
      '<a href="https://rupnidhi.com" target="_blank" rel="noopener">rupnidhi.com</a></span>';
    document.body.appendChild(badge);
  }

  function noteFor(form, message, isError) {
    var old = form.querySelector('.rn-preview-note');
    if (old) old.remove();
    var note = document.createElement('div');
    note.className = 'rn-preview-note' + (isError ? ' error' : '');
    note.textContent = message;
    form.appendChild(note);
  }

  function cleanFormData(form) {
    var data = new FormData(form);
    ['password', 'confirm_password', 'confirmPassword', 'otp', 'hash'].forEach(function (key) {
      data.delete(key);
    });
    if (data.get('mobile') && !data.get('phone')) data.append('phone', data.get('mobile'));
    if (data.get('company') && !data.get('organization')) data.append('organization', data.get('company'));
    if (data.get('business_type') && !data.get('industry')) data.append('industry', data.get('business_type'));
    if (!data.get('page')) data.append('page', document.title || location.pathname);
    data.append('source_url', location.href);
    return data;
  }

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || form.tagName !== 'FORM') return;
    if (form.hasAttribute('data-preview-skip')) return;

    var data = cleanFormData(form);
    var hasLead = ['name', 'email', 'phone', 'message', 'organization'].some(function (key) {
      return !!data.get(key);
    });
    if (!hasLead) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    var buttons = form.querySelectorAll('button[type="submit"], input[type="submit"], button:not([type])');
    buttons.forEach(function (button) {
      button.disabled = true;
      button.dataset.rnWasDisabled = '1';
    });

    noteFor(form, 'Sending your request to Rupnidhi…', false);

    fetch('https://rupnidhi.com/send_mail.php', {
      method: 'POST',
      body: data,
      mode: 'no-cors',
      credentials: 'omit'
    }).then(function () {
      noteFor(form, 'Thanks! Your request was sent to the live Rupnidhi team.', false);
      form.reset();
      buttons.forEach(function (button) {
        button.disabled = false;
        delete button.dataset.rnWasDisabled;
      });
    }).catch(function () {
      noteFor(form, 'Network error. Please email contact@rupnidhi.com directly.', true);
      buttons.forEach(function (button) {
        button.disabled = false;
      });
    });
  }, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      injectStyles();
      addBadge();
    });
  } else {
    injectStyles();
    addBadge();
  }
})();
