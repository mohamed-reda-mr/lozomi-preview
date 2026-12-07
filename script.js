/* Lozomi — behaviour. No libraries. Everything here is an enhancement:
   with JS off all content is visible. Links and email come from site-config.js */
(function () {
  'use strict';
  var CFG = window.LOZOMI || {};
  var EMAIL = (CFG.email || '').trim();   /* the address lives only in site-config.js */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return document.querySelectorAll(s); };

  /* ---------- email from config ---------- */
  Array.prototype.forEach.call($$('[data-mail]'), function (a) {
    if (!EMAIL) return;
    var sub = a.getAttribute('data-mail-subject');
    a.setAttribute('href', 'mailto:' + EMAIL + (sub ? '?subject=' + encodeURIComponent(sub) : ''));
    if (a.hasAttribute('data-mail-text')) {
      /* break the address at the @ on narrow phones instead of mid-word */
      a.textContent = '';
      var at = EMAIL.indexOf('@');
      if (at > 0) {
        a.appendChild(document.createTextNode(EMAIL.slice(0, at)));
        a.appendChild(document.createElement('wbr'));
        a.appendChild(document.createTextNode(EMAIL.slice(at)));
      } else {
        a.textContent = EMAIL;
      }
    }
    a.hidden = false;
  });

  /* ---------- download state (the swap point lives in site-config.js) ---------- */
  var apk = (CFG.apkUrl || '').trim();
  var play = (CFG.playUrl || '').trim();
  var live = !!(apk || play);

  var apkBtn = $('[data-apk-btn]');
  if (apkBtn && apk) {
    apkBtn.setAttribute('href', apk);
    apkBtn.removeAttribute('aria-disabled');
    apkBtn.removeAttribute('role');
    apkBtn.setAttribute('download', '');
    apkBtn.classList.remove('is-soon');
    var m = $('[data-apk-main]'); if (m) m.textContent = 'حمّل الآن';
    var sub = $('[data-apk-sub]'); if (sub) sub.textContent = 'أندرويد · APK' + (CFG.apkVersion ? ' · ' + CFG.apkVersion : '');
  } else if (apkBtn) {
    apkBtn.addEventListener('click', function (e) { e.preventDefault(); });
  }
  var playBtn = $('[data-play-btn]');
  if (playBtn && play) { playBtn.hidden = false; playBtn.setAttribute('href', play); }
  if (apkBtn && !apk && play) { apkBtn.hidden = true; }

  var st = $('[data-dl-status-text]');
  if (st && live) st.textContent = 'متاح الآن';
  var note = $('#dlNote');
  if (note && live) note.textContent = 'حمّل من الرابط الرسمي بس.';
  var teaser = $('[data-dl-label]');
  if (teaser && live) {
    teaser.textContent = 'حمّل التطبيق';
    var tb = $('[data-dl-btn]');
    if (tb) { tb.setAttribute('href', apk || play); tb.classList.remove('btn-glass'); tb.classList.add('btn-red'); }
  }
  var heroCta = $('#heroCta');
  if (heroCta && live) { heroCta.textContent = 'نزّل التطبيق'; heroCta.setAttribute('href', apk || play); }
  if (live) Array.prototype.forEach.call($$('.hero-note'), function (n) { if (n.id !== 'dlNote') n.textContent = 'التطبيق متاح للتحميل الآن.'; });

  /* ---------- nav ---------- */
  var nav = $('#nav');
  var tick = false, glow = $('#heroGlow');
  function onScroll() {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 6);
    if (glow && !reduce) glow.style.transform = 'translate3d(0,' + Math.round(window.scrollY * 0.12) + 'px,0)';
    tick = false;
  }
  window.addEventListener('scroll', function () {
    if (!tick) { tick = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var btn = $('#menuBtn'), panel = $('#menuPanel'), closeT = null;
  function setMenu(open) {
    if (!btn || !panel) return;
    window.clearTimeout(closeT);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'اقفل القايمة' : 'افتح القايمة');
    document.body.classList.toggle('menu-open', open);
    if (nav) nav.classList.toggle('is-open', open);
    if (open) {
      panel.hidden = false;
      window.requestAnimationFrame(function () { panel.classList.add('is-open'); });
    } else {
      panel.classList.remove('is-open');
      closeT = window.setTimeout(function () {
        if (btn.getAttribute('aria-expanded') === 'false') panel.hidden = true;
      }, 340);
    }
  }
  if (btn && panel) {
    btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
    panel.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setMenu(false); btn.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900 && btn.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
  }

  /* ---------- scroll reveals ---------- */
  var els = $$('[data-reveal]');
  function showAll() { for (var i = 0; i < els.length; i++) els[i].classList.add('is-in'); }
  if (!('IntersectionObserver' in window) || reduce) {
    showAll();
  } else if (els.length) {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) { entries[i].target.classList.add('is-in'); io.unobserve(entries[i].target); }
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    for (var r = 0; r < els.length; r++) io.observe(els[r]);
    window.setTimeout(function () { if (!document.querySelector('[data-reveal].is-in')) showAll(); }, 2600);
  }

  /* ---------- copy email ---------- */
  var cb = $('#copyEmail');
  if (cb && EMAIL) {
    var lab = $('#copyLabel'), rt = null;
    var done = function (ok) {
      if (!lab) return;
      lab.textContent = ok ? 'اتنسخ' : 'اضغط مطوّلًا';
      cb.classList.toggle('is-copied', ok);
      window.clearTimeout(rt);
      rt = window.setTimeout(function () { lab.textContent = 'انسخ'; cb.classList.remove('is-copied'); }, 2400);
    };
    var legacy = function () {
      var f = document.createElement('textarea');
      f.value = EMAIL; f.setAttribute('readonly', '');
      f.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
      document.body.appendChild(f); f.focus(); f.select(); f.setSelectionRange(0, EMAIL.length);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(f); done(ok);
    };
    cb.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
        navigator.clipboard.writeText(EMAIL).then(function () { done(true); }, legacy);
      } else { legacy(); }
    });
  }

  /* ---------- contact form -> mailto (no backend) ---------- */
  var form = $('#contactForm');
  if (form) {
    var status = $('#formStatus');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!EMAIL) return;
      if (form.reportValidity && !form.reportValidity()) return;
      var n = (form.elements.name.value || '').trim();
      var f = (form.elements.email.value || '').trim();
      var m = (form.elements.message.value || '').trim();
      var subject = 'رسالة من موقع لُزومي: ' + (n || '');
      var body = m + '\n\n---\n' + n + '\n' + f;
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      if (status) status.textContent = 'بنفتحلك تطبيق الإيميل…';
    });
  }

  var y = $('#year'); if (y) y.textContent = String(new Date().getFullYear());
})();
