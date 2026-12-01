/* Kodename JPG — interaksi docs minimal.
   - Tema siang/malam: localStorage 'kodename-theme', fallback sistem
     (cuplikan anti-kedip di <head> sudah memasang data-theme duluan).
   - Drawer sidebar (HP), TOC scrollspy, tombol Salin di blok kode,
     progress bar baca, klasifikasi callout, pencarian (halaman search). */
(function () {
  var root = document.documentElement;
  var lang = root.lang || 'id';
  var STORAGE_KEY = 'kodename-theme';

  /* ---------- Tema ---------- */
  function savedTheme() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function systemTheme() {
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  }
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      var dark = theme === 'dark';
      btn.setAttribute('aria-label', dark ? btn.getAttribute('data-label-light') : btn.getAttribute('data-label-dark'));
      btn.title = dark ? btn.getAttribute('data-label-light') : btn.getAttribute('data-label-dark');
    }
  }
  var initial = savedTheme();
  if (initial !== 'light' && initial !== 'dark') initial = systemTheme();
  applyTheme(initial);
  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(STORAGE_KEY, next); } catch (e) {}
      applyTheme(next);
    });
  }

  /* ---------- Drawer (HP) ---------- */
  var drawerBtn = document.getElementById('drawer-toggle');
  var backdrop = document.getElementById('drawer-backdrop');
  var drawerClose = document.getElementById('drawer-close');
  function setDrawer(open) {
    document.body.classList.toggle('drawer-open', open);
    if (drawerBtn) drawerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (drawerBtn) drawerBtn.addEventListener('click', function () { setDrawer(true); });
  if (drawerClose) drawerClose.addEventListener('click', function () { setDrawer(false); });
  if (backdrop) backdrop.addEventListener('click', function () { setDrawer(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setDrawer(false);
  });
  var drawer = document.getElementById('drawer');
  if (drawer) {
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) setDrawer(false);
    });
  }

  /* ---------- Klasifikasi callout (Tips / Perhatian) ---------- */
  document.querySelectorAll('.article-body blockquote, .prose blockquote').forEach(function (bq) {
    var strong = bq.querySelector('strong');
    var label = strong ? strong.textContent.trim().replace(':', '') : '';
    if (label === 'Tips' || label === 'Tip') bq.classList.add('callout-tip');
    if (label === 'Perhatian' || label === 'Warning') bq.classList.add('callout-warn');
  });

  /* ---------- Tombol Salin di blok kode ---------- */
  var copyLabel = lang === 'en' ? 'Copy' : 'Salin';
  var copiedLabel = lang === 'en' ? 'Copied!' : 'Disalin!';
  document.querySelectorAll('.article-body pre, .prose pre').forEach(function (pre) {
    var wrap = document.createElement('div');
    wrap.className = 'codeblock';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = copyLabel;
    btn.addEventListener('click', function () {
      var code = pre.querySelector('code');
      var text = code ? code.textContent : pre.textContent;
      function done() {
        btn.textContent = copiedLabel;
        setTimeout(function () { btn.textContent = copyLabel; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else {
        fallbackCopy(text);
        done();
      }
    });
    wrap.appendChild(btn);
  });
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------- Progress bar + TOC scrollspy ---------- */
  var progress = document.getElementById('reading-progress');
  var article = document.querySelector('.docs-article');
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('[data-toc-link]'));
  var headings = tocLinks
    .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
    .filter(Boolean);
  function onScroll() {
    if (progress) {
      var doc = document.documentElement;
      var total = doc.scrollHeight - doc.clientHeight;
      progress.style.width = total > 0 ? (doc.scrollTop / total * 100) + '%' : '0%';
    }
    if (headings.length) {
      var current = headings[0];
      for (var i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top <= 110) current = headings[i];
        else break;
      }
      var id = current.id;
      tocLinks.forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('href') === '#' + id);
      });
    }
  }
  if (progress || headings.length) {
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Pencarian (halaman search) ---------- */
  var input = document.getElementById('search-input');
  var box = document.getElementById('search-results');
  var empty = document.getElementById('search-empty');
  var indexEl = document.getElementById('search-index');
  if (input && box && indexEl) {
    var TUTORIALS = [];
    try { TUTORIALS = JSON.parse(indexEl.textContent || '[]'); } catch (e) { TUTORIALS = []; }
    var readLabel = input.getAttribute('data-read-label') || 'Baca tutorial →';
    function card(t) {
      return '<article class="card">'
        + '<p class="card-eyebrow">' + t.category + ' · ' + t.date + '</p>'
        + '<h3><a href="' + t.url + '">' + t.title + '</a></h3>'
        + '<p>' + t.description + '</p>'
        + '<div class="card-meta"><span class="badge ' + (t.levelClass || '') + '">' + t.level + '</span>'
        + '<a class="card-link" href="' + t.url + '">' + readLabel + '</a></div>'
        + '</article>';
    }
    function render(list) {
      box.innerHTML = list.map(card).join('');
      if (empty) empty.hidden = list.length !== 0;
    }
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      if (!q) { render(TUTORIALS); return; }
      render(TUTORIALS.filter(function (t) {
        return (t.title + ' ' + t.description + ' ' + t.category).toLowerCase().indexOf(q) !== -1;
      }));
    });
    render(TUTORIALS);
  }
})();
