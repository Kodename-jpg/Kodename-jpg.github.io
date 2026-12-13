/* Kodename JPG — interaktivitas beranda (Paket B).
   Hanya dimuat di beranda (ID + EN): count-up statistik, pencarian live +
   chip filter seri/level, tombol acak, spotlight kartu, terminal hero,
   dan command palette Ctrl+K. Tanpa JS halaman tetap utuh (konten
   server-rendered); elemen .js-only disembunyikan sampai script ini jalan. */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var data = null;
  var dataEl = document.getElementById('home-data');
  if (dataEl) {
    try { data = JSON.parse(dataEl.textContent || 'null'); } catch (e) { data = null; }
  }
  var S = (data && data.strings) || {};
  var TUTORIALS = (data && data.tutorials) || [];
  var SERIES = (data && data.series) || [];

  document.querySelectorAll('.js-only').forEach(function (el) { el.hidden = false; });

  /* ---------- Count-up statistik hero ---------- */
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    if (reducedMotion) { el.textContent = String(target); return; }
    var start = null;
    var dur = 700;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  });

  /* ---------- Filter kartu (cari + seri + level) ---------- */
  var grid = document.getElementById('home-card-grid');
  var searchInput = document.getElementById('home-search');
  var counter = document.getElementById('filter-count');
  var emptyMsg = document.getElementById('filter-empty');
  var cards = grid ? Array.prototype.slice.call(grid.querySelectorAll('.card[data-search]')) : [];
  var state = { q: '', series: 'all', level: 'all' };

  function applyFilter() {
    var visible = 0;
    cards.forEach(function (card) {
      var okSeries = state.series === 'all' || card.getAttribute('data-series') === state.series;
      var okLevel = state.level === 'all' || card.getAttribute('data-level') === state.level;
      var okSearch = !state.q || (card.getAttribute('data-search') || '').indexOf(state.q) !== -1;
      var show = okSeries && okLevel && okSearch;
      card.hidden = !show;
      if (show) visible++;
    });
    if (counter) {
      var tpl = counter.getAttribute('data-template') || '{x}';
      counter.textContent = tpl.replace('{x}', String(visible));
    }
    if (emptyMsg) emptyMsg.hidden = visible !== 0;
    if (!reducedMotion && grid) {
      cards.forEach(function (card) { card.classList.remove('card-in'); });
      void grid.offsetWidth;
      cards.forEach(function (card) { if (!card.hidden) card.classList.add('card-in'); });
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      state.q = searchInput.value.trim().toLowerCase();
      applyFilter();
    });
  }

  function wireChips(attr, key) {
    var chips = Array.prototype.slice.call(document.querySelectorAll('[' + attr + ']'));
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        state[key] = chip.getAttribute(attr);
        chips.forEach(function (c) {
          c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
        });
        applyFilter();
      });
    });
  }
  wireChips('data-filter-series', 'series');
  wireChips('data-filter-level', 'level');

  var resetBtn = document.getElementById('filter-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      state = { q: '', series: 'all', level: 'all' };
      if (searchInput) searchInput.value = '';
      document.querySelectorAll('[data-filter-series]').forEach(function (c) {
        c.setAttribute('aria-pressed', c.getAttribute('data-filter-series') === 'all' ? 'true' : 'false');
      });
      document.querySelectorAll('[data-filter-level]').forEach(function (c) {
        c.setAttribute('aria-pressed', c.getAttribute('data-filter-level') === 'all' ? 'true' : 'false');
      });
      applyFilter();
    });
  }

  if (cards.length) applyFilter();

  /* ---------- Tombol acak ---------- */
  function randomTutorial() {
    if (!TUTORIALS.length) return null;
    return TUTORIALS[Math.floor(Math.random() * TUTORIALS.length)];
  }
  var randomBtn = document.getElementById('home-random');
  if (randomBtn) {
    randomBtn.addEventListener('click', function () {
      var t = randomTutorial();
      if (t) window.location.href = t.url;
    });
  }

  /* ---------- Spotlight kartu ---------- */
  if (grid && !reducedMotion) {
    var spotTick = false;
    grid.addEventListener('pointermove', function (e) {
      if (spotTick) return;
      spotTick = true;
      requestAnimationFrame(function () {
        spotTick = false;
        var card = e.target.closest ? e.target.closest('.card') : null;
        if (!card) return;
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- Command palette ---------- */
  var backdrop = document.getElementById('palette-backdrop');
  var pInput = document.getElementById('palette-input');
  var pList = document.getElementById('palette-list');
  var pEmpty = document.getElementById('palette-empty');
  var pOpenBtn = document.getElementById('palette-open');
  var pActive = 0;
  var pItems = [];
  var lastFocus = null;

  function paletteRender(q) {
    if (!pList) return;
    var query = (q || '').trim().toLowerCase();
    var matches = TUTORIALS.filter(function (t) {
      return !query || t.search.indexOf(query) !== -1;
    });
    pList.innerHTML = '';
    pItems = matches.map(function (t, i) {
      var li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.id = 'palette-item-' + i;
      var a = document.createElement('a');
      a.href = t.url;
      var title = document.createElement('span');
      title.textContent = t.title;
      var meta = document.createElement('span');
      meta.className = 'palette-meta';
      meta.textContent = t.seriesName + ' · ' + t.level;
      a.appendChild(title);
      a.appendChild(meta);
      li.appendChild(a);
      li.addEventListener('mouseenter', function () { paletteSetActive(i); });
      pList.appendChild(li);
      return li;
    });
    if (pEmpty) pEmpty.hidden = matches.length !== 0;
    paletteSetActive(0);
  }

  function paletteSetActive(i) {
    if (!pItems.length) { pActive = 0; return; }
    pActive = Math.max(0, Math.min(i, pItems.length - 1));
    pItems.forEach(function (li, idx) {
      var on = idx === pActive;
      li.classList.toggle('palette-active', on);
      li.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) li.scrollIntoView({ block: 'nearest' });
    });
    if (pInput) pInput.setAttribute('aria-activedescendant', 'palette-item-' + pActive);
  }

  function paletteOpen() {
    if (!backdrop) return;
    lastFocus = document.activeElement;
    backdrop.hidden = false;
    if (pInput) {
      pInput.value = '';
      paletteRender('');
      pInput.focus();
    }
  }

  function paletteClose() {
    if (!backdrop) return;
    backdrop.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (backdrop && pInput) {
    if (pOpenBtn) pOpenBtn.addEventListener('click', paletteOpen);
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) paletteClose();
    });
    pInput.addEventListener('input', function () { paletteRender(pInput.value); });
    pInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); paletteSetActive(pActive + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); paletteSetActive(pActive - 1); }
      else if (e.key === 'Enter') {
        var li = pItems[pActive];
        var a = li ? li.querySelector('a') : null;
        if (a) window.location.href = a.href;
      } else if (e.key === 'Escape') { paletteClose(); }
    });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (backdrop.hidden) paletteOpen(); else paletteClose();
      } else if (e.key === 'Escape' && !backdrop.hidden) {
        paletteClose();
      }
    });
  }

  /* ---------- Terminal hero ---------- */
  var term = document.getElementById('home-terminal');
  var termOut = document.getElementById('term-output');
  var termForm = document.getElementById('term-form');
  var termInput = document.getElementById('term-input');
  var PROMPT = 'febriyan@kodename:~$';

  function termScroll() {
    if (termOut) termOut.scrollTop = termOut.scrollHeight;
  }

  function termLine(text, cls) {
    var p = document.createElement('p');
    p.className = 'term-line' + (cls ? ' ' + cls : '');
    p.textContent = text;
    termOut.appendChild(p);
    termScroll();
    return p;
  }

  function termEcho(cmd) {
    var p = document.createElement('p');
    p.className = 'term-line';
    var s = document.createElement('span');
    s.className = 'term-prompt';
    s.textContent = PROMPT;
    p.appendChild(s);
    p.appendChild(document.createTextNode(' ' + cmd));
    termOut.appendChild(p);
    termScroll();
  }

  function termLinks(items) {
    items.forEach(function (t) {
      var p = document.createElement('p');
      p.className = 'term-line term-out';
      p.appendChild(document.createTextNode('  → '));
      var a = document.createElement('a');
      a.href = t.url;
      a.textContent = t.title;
      p.appendChild(a);
      termOut.appendChild(p);
    });
    termScroll();
  }

  function termGo(url, title) {
    var msg = (S.termOpening || 'Opening {title}…').replace('{title}', title || url);
    termLine(msg, 'term-out term-dim');
    setTimeout(function () { window.location.href = url; }, reducedMotion ? 0 : 350);
  }

  function termSearch(q) {
    var query = q.trim().toLowerCase();
    var matches = TUTORIALS.filter(function (t) { return t.search.indexOf(query) !== -1; }).slice(0, 6);
    if (!matches.length) {
      termLine((S.termNoMatch || '').replace('{q}', q), 'term-out');
      return;
    }
    termLine((S.termMatchHeader || '').replace('{q}', q), 'term-out');
    termLinks(matches);
  }

  function termRun(raw) {
    var cmd = raw.trim();
    if (!cmd) return;
    termEcho(cmd);
    var parts = cmd.toLowerCase().split(/\s+/);
    var head = parts[0];
    var arg = parts.slice(1).join(' ');
    if (head === 'help' || head === 'bantuan') {
      (S.termHelp || '').split('\n').forEach(function (line) { termLine(line, 'term-out'); });
    } else if (head === 'ls' && !arg) {
      termLine(S.termSeriesHeader || '', 'term-out');
      SERIES.forEach(function (s) {
        termLine('  ' + s.name + ' (' + s.count + ')', 'term-out');
      });
    } else if (head === 'ls' && (arg === 'tutorial' || arg === 'tutorials')) {
      termLine(S.termLatestHeader || '', 'term-out');
      termLinks(TUTORIALS.slice(0, 5));
    } else if (head === 'ls') {
      termLine((S.termUnknown || '').replace('{cmd}', cmd), 'term-out');
    } else if (head === 'random' || head === 'acak') {
      var t = randomTutorial();
      if (t) termGo(t.url, t.title);
    } else if (head === 'tentang' || head === 'about') {
      if (data && data.aboutUrl) termGo(data.aboutUrl, data.lang === 'en' ? 'About' : 'Tentang');
    } else if (head === 'tutorial' || head === 'tutorials') {
      if (data && data.tutorialsUrl) termGo(data.tutorialsUrl, data.lang === 'en' ? 'Tutorials' : 'Tutorial');
    } else if (head === 'clear') {
      termOut.innerHTML = '';
    } else if (head === 'whoami') {
      termLine(S.termWhoami || '', 'term-out');
    } else {
      termSearch(cmd);
    }
  }

  if (term && termOut && termForm && termInput) {
    term.addEventListener('click', function () { termInput.focus(); });
    termForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = termInput.value;
      termInput.value = '';
      termRun(v);
    });

    if (!reducedMotion) {
      termOut.innerHTML = '';
      var demo = 'whoami';
      var line = document.createElement('p');
      line.className = 'term-line';
      var promptSpan = document.createElement('span');
      promptSpan.className = 'term-prompt';
      promptSpan.textContent = PROMPT;
      line.appendChild(promptSpan);
      var typed = document.createElement('span');
      typed.className = 'term-typing';
      line.appendChild(document.createTextNode(' '));
      line.appendChild(typed);
      termOut.appendChild(line);
      var i = 0;
      var timer = setInterval(function () {
        typed.textContent = demo.slice(0, ++i);
        termScroll();
        if (i >= demo.length) {
          clearInterval(timer);
          setTimeout(function () {
            typed.classList.remove('term-typing');
            termLine(S.termWhoami || '', 'term-out');
            termLine(S.termHint || '', 'term-out term-dim');
          }, 250);
        }
      }, 55);
    }
  }
})();
