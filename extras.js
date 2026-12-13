/* extras.js: terug-naar-boven en printbare paklijst */
(function () {
  'use strict';
  var d = document;


  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* 1. Terug naar boven */
  var up = el('button', 'totop', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>');
  up.type = 'button'; up.setAttribute('aria-label', 'Terug naar boven'); up.title = 'Terug naar boven';
  up.onclick = function () {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };
  d.body.appendChild(up);
  var tick = false;
  function toon() { tick = false; up.classList.toggle('zie', (window.pageYOffset || d.documentElement.scrollTop) > 700); }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(toon); } }, { passive: true });
  toon();

  /* 2. Paklijst en uitgebreide checklists printen of als PDF opslaan */
  var DATUM = new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
  var TIP = 'Voor een PDF kies je bij printer \u201COpslaan als PDF\u201D.';
  function knoppen(attr, mijn, leeg) {
    return el('div', 'pakacties', '<button type="button" ' + attr + '="mijn">\uD83D\uDDA8\uFE0F ' + mijn + '</button><button type="button" ' + attr + '="leeg">\uD83D\uDCCB ' + leeg + '</button><small>' + TIP + '</small>');
  }

  /* modus: 'print-pak' = alleen de algemene lijst, 'print-ck' = alleen de checklist in doel */
  function druk(modus, doel, leeg) {
    var b = d.body, kop = null, was = null;
    b.classList.add(modus); if (leeg) b.classList.add('blanco');
    if (modus === 'print-ck') {
      doel.classList.add('print-doel');
      if (doel.tagName === 'DETAILS') { was = doel.open; doel.open = true; }
      var t = ((doel.id === 'chkbox' ? d.querySelector('h1') : (doel.querySelector('summary b') || doel.querySelector('h2'))) || {}).textContent || 'Checklist';
      kop = el('div', 'printkop', '<b></b> &middot; Kamperen met d\u2019n Dennenappeltjes<br><small>' + DATUM + '</small>');
      kop.firstChild.textContent = t;
      var sm = doel.querySelector('summary');
      doel.insertBefore(kop, sm ? sm.nextSibling : doel.firstChild);
    }
    function klaar() {
      removeEventListener('afterprint', klaar);
      b.classList.remove(modus, 'blanco');
      if (kop) kop.remove();
      if (doel) { doel.classList.remove('print-doel'); if (was === false) doel.open = false; }
    }
    addEventListener('afterprint', klaar);
    setTimeout(function () { window.print(); }, 60);
  }

  /* algemene paklijst */
  var host = d.getElementById('pakbox') || d.getElementById('algemeen');
  if (host) {
    var kop0 = el('div', 'printkop', '<b>Paklijst</b> &middot; Kamperen met d\u2019n Dennenappeltjes<br><small>' + DATUM + ' &middot; dennenappeltjes.nl/paklijst/</small>');
    var balk = knoppen('data-p', 'Printen / PDF (met mijn vinkjes)', 'Lege lijst printen');
    host.insertBefore(kop0, host.firstChild);
    host.insertBefore(balk, host.querySelector('.voortgang') || kop0.nextSibling);
  }

  /* uitgebreide checklists: elk zijn eigen knoppen (op de aparte pagina en op de homepage) */
  function ckKnoppen() {
    [].forEach.call(d.querySelectorAll('details.uk'), function (dt) {
      if (dt.querySelector('.pakacties')) return;
      var v = dt.querySelector('.voortgang'); if (!v) return;
      v.parentNode.insertBefore(knoppen('data-druk', 'Deze lijst printen / PDF', 'Lege lijst printen'), v);
    });
    var cb = d.getElementById('chkbox') || d.getElementById('ckbody');
    if (cb && cb.querySelector('.voortgang') && !cb.querySelector('.pakacties'))
      cb.insertBefore(knoppen('data-druk', 'Deze lijst printen / PDF', 'Lege lijst printen'), cb.querySelector('.voortgang'));
  }
  ckKnoppen();
  var ub = d.getElementById('uitgebreid');
  if (ub && window.MutationObserver) new MutationObserver(ckKnoppen).observe(ub, { childList: true, subtree: true });

  d.addEventListener('click', function (e) {
    var p = e.target.closest && e.target.closest('button[data-p],button[data-druk]'); if (!p) return;
    var leeg = (p.getAttribute('data-p') || p.getAttribute('data-druk')) === 'leeg';
    if (p.hasAttribute('data-p')) return druk('print-pak', null, leeg);
    var doel = p.closest('details.uk') || d.getElementById('chkbox') || d.getElementById('uitgebreid');
    if (doel) druk('print-ck', doel, leeg);
  });

  /* 3. Kaarten zacht in beeld laten schuiven tijdens het scrollen (niet bij "minder beweging") */
  var rustig = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!rustig && 'IntersectionObserver' in window) {
    var SEL = '.kaart,.camp,.pk,.tegel,.tc,.vlog,.cat,.uk,.blok,.overkort,.vlak,.galerij figure,.fcard';
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (!it.isIntersecting) return;
        it.target.classList.add('zien'); io.unobserve(it.target);
      });
    }, { rootMargin: '0px 0px -40px 0px' });
    var zoek = function () {
      var vh = window.innerHeight || 800, n = 0;
      [].forEach.call(d.querySelectorAll(SEL), function (e) {
        if (e.__vs) return; e.__vs = 1;
        var r = e.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) return; /* al in beeld: niet verbergen */
        if (!r.width && !r.height) { e.__vs = 0; return; } /* verborgen pagina: later opnieuw */
        e.classList.add('verschijn'); e.style.transitionDelay = ((n++ % 4) * 70) + 'ms'; io.observe(e);
      });
    };
    var wacht = 0, later = function () { clearTimeout(wacht); wacht = setTimeout(zoek, 60); };
    zoek();
    if (window.MutationObserver) new MutationObserver(later).observe(d.querySelector('main') || d.body, { childList: true, subtree: true });
    addEventListener('hashchange', later);
  }

  /* 4. Telefoon: een kaart reageert zodra je hem aanraakt, ook als je daarmee gaat scrollen */
  if (!rustig && 'ontouchstart' in window) { /* sommige telefoons zeggen ten onrechte dat ze kunnen 'zweven', dus niet op hover:none vertrouwen */
    var KAART = '.kaart,.camp,.pk,.tegel,.tc,.vlog,.fcard';
    d.addEventListener('touchstart', function (e) {
      var k = e.target.closest && e.target.closest(KAART); if (!k) return;
      clearTimeout(k.__aan); k.classList.add('aan');
    }, { passive: true });
    var los = function (e) {
      var k = e.target.closest && e.target.closest(KAART); if (!k) return;
      clearTimeout(k.__aan); k.__aan = setTimeout(function () { k.classList.remove("aan"); }, 900);
    };
    d.addEventListener('touchend', los, { passive: true });
    d.addEventListener('touchcancel', los, { passive: true });
  }
})();
