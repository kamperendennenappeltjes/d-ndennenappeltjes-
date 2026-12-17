/* Pop-up met een afbeelding (bijvoorbeeld een feestdagenwens). Instellen in beheer > Pop-up.
   Verschijnt na een paar seconden, één keer per bezoek, alleen tussen de begin- en einddatum. */
(function () {
  var P = window.POPUP || (typeof INST !== 'undefined' && INST && INST.popup) || null;
  if (!P || !P.img || P.aan === false) return;
  if (P.waar === 'home' && !window.POPUP_HOME) return;
  var nu = new Date(), vandaag = nu.getFullYear() + '-' + ('0' + (nu.getMonth() + 1)).slice(-2) + '-' + ('0' + nu.getDate()).slice(-2);
  if (P.van && vandaag < P.van) return;
  if (P.tot && vandaag > P.tot) return;
  // Opnieuw tonen pas als de bezoeker een tijd (standaard 2 uur) niet op de site is geweest, of bij een nieuwe afbeelding
  var SL = 'dennenappeltjes-popup', pauze = (parseFloat(P.pauze) > 0 ? parseFloat(P.pauze) : 2) * 3600000, tijd = Date.now(), oud = null;
  try { oud = JSON.parse(localStorage.getItem(SL) || 'null'); } catch (e) {}
  var nodig = !oud || oud.img !== P.img || !oud.gezien || (tijd - (oud.laatst || 0)) > pauze;
  try { localStorage.setItem(SL, JSON.stringify({ img: P.img, gezien: oud && oud.img === P.img ? oud.gezien : 0, laatst: tijd })); } catch (e) {}
  if (!nodig) return;
  var src = /^(https?:)?\//.test(P.img) ? P.img : '/' + P.img;
  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function toon() {
    if (document.getElementById('dpop')) return;
    // Staat de cookiemelding nog open? Dan pas tonen als de bezoeker een keuze heeft gemaakt.
    var ck = document.querySelector('.ck-bar');
    if (ck && !ck.hidden) {
      if ('MutationObserver' in window) {
        var mo = new MutationObserver(function () { if (ck.hidden) { mo.disconnect(); setTimeout(toon, 600); } });
        mo.observe(ck, { attributes: true, attributeFilter: ['hidden'] });
      }
      return;
    }
    var st = document.createElement('style');
    st.textContent = '#dpop{position:fixed;inset:0;z-index:9999;background:rgba(8,14,10,.78);display:flex;align-items:center;justify-content:center;padding:16px;opacity:0;transition:opacity .35s}'
      + '#dpop.zicht{opacity:1}#dpop .dpv{display:flex;flex-direction:column;align-items:center;gap:14px;max-width:min(92vw,900px);transform:scale(.92);transition:transform .35s}'
      + '#dpop.zicht .dpv{transform:none}#dpop img{display:block;max-width:100%;max-height:calc(100vh - 120px);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.6)}'
      + '#dpop button{font:700 1rem Nunito,system-ui,sans-serif;background:#f08a3c;color:#1a0f05;border:0;border-radius:999px;padding:12px 30px;cursor:pointer}'
      + '#dpop button:focus-visible{outline:3px solid #f6ecd6;outline-offset:3px}#dpop a{display:block}';
    document.head.appendChild(st);
    var d = document.createElement('div');
    d.id = 'dpop'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', P.alt || 'Mededeling');
    var img = '<img src="' + esc(src) + '" alt="' + esc(P.alt || '') + '">';
    d.innerHTML = '<div class="dpv">' + (P.link ? '<a href="' + esc(P.link) + '">' + img + '</a>' : img) + '<button type="button">' + esc(P.sluiten || 'Sluiten') + '</button></div>';
    function dicht() { d.classList.remove('zicht'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 350); document.removeEventListener('keydown', toets); }
    function toets(e) { if (e.key === 'Escape') dicht(); }
    d.querySelector('button').onclick = dicht;
    d.onclick = function (e) { if (e.target === d) dicht(); };
    document.addEventListener('keydown', toets);
    document.body.appendChild(d);
    requestAnimationFrame(function () { d.classList.add('zicht'); });
    d.querySelector('button').focus({ preventScroll: true });
    try { localStorage.setItem(SL, JSON.stringify({ img: P.img, gezien: Date.now(), laatst: Date.now() })); } catch (e) {}
  }
  var wacht = Math.max(0, Math.min(30, parseFloat(P.wacht) >= 0 ? parseFloat(P.wacht) : 2)) * 1000;
  var plaatje = new Image();
  plaatje.onload = function () { setTimeout(toon, wacht); };
  plaatje.src = src;
})();
