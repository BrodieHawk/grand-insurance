const hero = document.querySelector('.hero');
const heroImage = document.querySelector('.hero-image');

if (hero && heroImage) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function moveHero() {
    frame = 0;
    const bounds = hero.getBoundingClientRect();
    const distance = Math.min(100, Math.max(0, -bounds.top) * 0.24);
    heroImage.style.setProperty('--hero-shift', reducedMotion.matches ? '0px' : distance + 'px');
  }

  function scheduleHero() {
    if (!frame) frame = requestAnimationFrame(moveHero);
  }

  addEventListener('scroll', scheduleHero, { passive: true });
  addEventListener('resize', scheduleHero);
  reducedMotion.addEventListener('change', scheduleHero);
  scheduleHero();
}

function setupQuote(quoteForm, search) {
  if (!quoteForm) return;
  const coverage = quoteForm.elements.namedItem('coverage');
  const requested = new URLSearchParams(search).get('coverage');
  const preview = quoteForm.querySelector('.draft-preview');
  const status = quoteForm.querySelector('.form-status');

  if (Array.from(coverage.options).some(option => option.value === requested)) {
    coverage.value = requested;
  }
  quoteForm.querySelector('button').disabled = false;

  quoteForm.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(quoteForm);
    const body = [
      'Hi Natalie,',
      '',
      'I would like a commercial insurance quote.',
      '',
      'Name: ' + fields.get('name').trim(),
      'Business: ' + fields.get('business').trim(),
      'Email: ' + fields.get('email').trim(),
      'Phone: ' + (fields.get('phone').trim() || 'Not provided'),
      'Coverage: ' + fields.get('coverage'),
      '',
      fields.get('details').trim()
    ].join('\r\n');
    preview.querySelector('textarea').value = body;
    preview.hidden = false;
    status.textContent = 'Review and send the draft in your email app, or copy it from above.';
    location.href = 'mailto:grandinsuranceinc@gmail.com?subject=Commercial%20insurance%20quote%20request&body=' + encodeURIComponent(body);
  });
}

setupQuote(document.querySelector('.quote-form'), location.search);

const aboutMenu = document.querySelector('.about-menu');

if (aboutMenu) {
  const toggle = aboutMenu.querySelector('summary');

  document.addEventListener('click', event => {
    if (aboutMenu.open && !aboutMenu.contains(event.target)) aboutMenu.open = false;
  });

  aboutMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && aboutMenu.open) {
      aboutMenu.open = false;
      toggle.focus();
    }
  });
}

const tabContent = document.querySelector('#tab-content');

if (tabContent) {
  const templates = new Map(Array.from(document.querySelectorAll('template[data-tab]'), template => [template.dataset.tab, template]));
  const homepageContent = Array.from(tabContent.childNodes);
  const homepageTitle = document.title;
  const headerLinks = Array.from(document.querySelectorAll('.site-header a[href]'));

  function showTab() {
    const route = location.hash.slice(1);
    const match = /^tab-([a-z]+)(\?[^#]*)?(#.*)?$/.exec(route);
    const template = match && templates.get(match[1]);
    const name = template ? match[1] : 'index';
    document.body.classList.toggle('tab-open', Boolean(template));
    tabContent.className = template ? 'interior' : '';
    if (template) {
      const panel = document.createElement('div');
      panel.className = 'tab-enter';
      panel.append(template.content.cloneNode(true));
      tabContent.replaceChildren(panel);
    } else {
      tabContent.replaceChildren(...homepageContent);
    }
    document.title = template ? template.dataset.title : homepageTitle;

    let markedCurrent = false;
    for (const link of headerLinks) {
      const current = !markedCurrent && link.getAttribute('href') === name + '.html' &&
        (name !== 'quote' || link.classList.contains('header-cta'));
      if (current) {
        link.setAttribute('aria-current', 'page');
        markedCurrent = true;
      } else {
        link.removeAttribute('aria-current');
      }
    }

    if (!template) {
      if (!route) window.scrollTo({ top: 0 });
      return;
    }
    setupQuote(tabContent.querySelector('.quote-form'), match[2] || '');
    const sectionId = match[3]?.slice(1);
    const selected = sectionId && document.getElementById(sectionId);
    if (name === 'coverage' && selected?.matches('#coverage .products article')) {
      const section = selected.closest('#coverage');
      section.classList.add('coverage-detail');
      selected.classList.add('selected-coverage');
      const back = document.createElement('a');
      back.className = 'button outline coverage-back';
      back.href = 'coverage.html';
      back.textContent = 'View all coverages';
      section.insertBefore(back, section.querySelector('.products'));
    }
    tabContent.focus({ preventScroll: true });
    tabContent.scrollIntoView({ block: 'start' });
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return;
    const destination = /^([a-z]+)\.html(\?[^#]*)?(#.*)?$/.exec(link.getAttribute('href'));
    if (!destination) return;
    const [, name, search = '', section = ''] = destination;
    if (name !== 'index' && !templates.has(name)) return;

    event.preventDefault();
    if (aboutMenu) aboutMenu.open = false;
    const hash = name === 'index' ? '' : '#tab-' + name + search + section;
    if (location.hash === hash) showTab();
    else location.hash = hash;
  });

  addEventListener('hashchange', showTab);
  if (location.hash.startsWith('#tab-')) showTab();
}
