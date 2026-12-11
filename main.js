// Hopping Chat site: nav, theme, scroll effects, card spotlight, hero mesh, reveal-on-scroll.
// No dependencies, nothing loaded from other sites, no tracking.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Mobile nav ----------
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links) {
    var closeNav = function () {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    };
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) closeNav(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('open')) { closeNav(); toggle.focus(); }
    });
  }

  // ---------- Theme toggle ----------
  var themeBtn = document.querySelector('.theme-toggle');
  var systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
  function isDark() {
    var t = root.getAttribute('data-theme');
    return t ? t === 'dark' : !!(systemDark && systemDark.matches);
  }
  function syncThemeBtn() {
    if (!themeBtn) return;
    var dark = isDark();
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.setAttribute('aria-pressed', String(dark));
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('hc-theme', next); } catch (e) {}
      syncThemeBtn();
    });
    if (systemDark && systemDark.addEventListener) systemDark.addEventListener('change', syncThemeBtn);
    syncThemeBtn();
  }

  // ---------- Scroll: header shadow, progress bar, back-to-top, active nav ----------
  var header = document.querySelector('.site-header');
  var bar = document.querySelector('.progress span');
  var toTop = document.querySelector('.to-top');
  var navAnchors = links ? Array.prototype.slice.call(links.querySelectorAll('a[href^="#"]')) : [];
  var sections = navAnchors
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (bar) bar.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    if (toTop) toTop.classList.toggle('show', y > window.innerHeight * 1.2);
    var current = null;
    var line = y + window.innerHeight * 0.35;
    sections.forEach(function (s) { if (s.offsetTop <= line) current = s.id; });
    navAnchors.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + current;
      a.classList.toggle('active', on && !a.classList.contains('nav-cta'));
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // ---------- Card spotlight follows the pointer ----------
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
      card.addEventListener('pointerleave', function () {
        card.style.removeProperty('--mx');
        card.style.removeProperty('--my');
      });
    });
  }

  // ---------- Hero mesh: phones (dots) linking up, with messages hopping along ----------
  var canvas = document.querySelector('.mesh-bg');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var nodes = [], packets = [], W = 0, H = 0, dpr = 1, running = false, raf = 0;
    var LINK = 150;
    function resize() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(14, Math.min(46, Math.round(W * H / 26000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25
        });
      }
      packets = [];
      if (!running) draw(); // static frame for reduced motion / before start
    }
    function neighbours(n) {
      var out = [];
      for (var i = 0; i < nodes.length; i++) {
        var m = nodes[i]; if (m === n) continue;
        var dx = m.x - n.x, dy = m.y - n.y;
        if (dx * dx + dy * dy < LINK * LINK) out.push(m);
      }
      return out;
    }
    function spawn() {
      var a = nodes[(Math.random() * nodes.length) | 0];
      var nb = neighbours(a);
      if (nb.length) packets.push({ a: a, b: nb[(Math.random() * nb.length) | 0], t: 0, hops: 0 });
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var dark = isDark();
      var lineRGB = dark ? '95,224,210' : '18,140,160';
      var i, j, a, b, dx, dy, d2;
      ctx.lineWidth = 1;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y; d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            ctx.strokeStyle = 'rgba(' + lineRGB + ',' + (0.22 * (1 - Math.sqrt(d2) / LINK)).toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      ctx.fillStyle = dark ? 'rgba(163,177,198,.55)' : 'rgba(71,85,105,.35)';
      for (i = 0; i < nodes.length; i++) {
        ctx.beginPath(); ctx.arc(nodes[i].x, nodes[i].y, 2.4, 0, Math.PI * 2); ctx.fill();
      }
      for (i = 0; i < packets.length; i++) {
        var p = packets[i];
        var x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        var g = ctx.createRadialGradient(x, y, 0, x, y, 9);
        g.addColorStop(0, 'rgba(61,123,247,.95)'); g.addColorStop(1, 'rgba(18,181,165,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
      }
    }
    function step() {
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      }
      for (var k = packets.length - 1; k >= 0; k--) {
        var p = packets[k];
        p.t += 0.018;
        if (p.t >= 1) {
          // hop on to a new neighbour, like the real mesh does
          var nb = neighbours(p.b).filter(function (m) { return m !== p.a; });
          if (nb.length && p.hops < 6) { p.a = p.b; p.b = nb[(Math.random() * nb.length) | 0]; p.t = 0; p.hops++; }
          else packets.splice(k, 1);
        }
      }
      if (packets.length < 5 && Math.random() < 0.03) spawn();
      draw();
      raf = requestAnimationFrame(step);
    }
    function start() { if (!running && !reduce) { running = true; raf = requestAnimationFrame(step); } }
    function stop() { running = false; cancelAnimationFrame(raf); }
    resize();
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 150); });
    if (themeBtn) themeBtn.addEventListener('click', function () { if (!running) draw(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }).observe(canvas);
    } else { start(); }
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  }

  // ---------- Reveal on scroll (staggered inside grids) ----------
  var items = document.querySelectorAll('.reveal');
  document.querySelectorAll('.cards, .steps, .uses, .privacy-grid, .reach').forEach(function (grid) {
    var kids = grid.querySelectorAll(':scope > .reveal');
    kids.forEach(function (el, i) { el.style.setProperty('--d', Math.min(i % 4, 3) * 0.07 + 's'); });
  });
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
  // Safety net: never leave content hidden if the observer doesn't fire.
  setTimeout(function () { items.forEach(function (el) { el.classList.add('in'); }); }, 4000);
})();
