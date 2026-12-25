/* ─────────────────────────────────────────────────────────────
   AGENDAR VISITA (web móvil y desktop)
   Proponer día, hora y lugar desde el chat o la publicación; la otra persona
   confirma o propone otra hora. Sin tablas nuevas: viaja como un mensaje normal
   que se lee bien en cualquier versión de la app, y aquí se pinta como tarjeta.
     propuesta     "Te propongo vernos: sábado 27 de diciembre, 11:00 a.m. Lugar: X"
     confirmación  "Confirmo la visita: sábado 27 de diciembre, 11:00 a.m."
     cancelación   "Cancelo la visita: sábado 27 de diciembre, 11:00 a.m."
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var EN = window.RDV_LANG === 'en';
  var DIAS = EN ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = EN ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] : ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var T = EN ? {
    P: "Let's meet: ", C: 'See you there: ', X: "I can't make it: ", lugar: 'Place: ',
    agendar: 'Schedule a viewing', titulo: 'schedule a viewing', sub: 'Pick a day and a time. The other person confirms.', dia: 'Day', hora: 'Time', donde: 'Where', dondePh: 'A busy public place', hoy: 'Today', man: 'Tomorrow', enviar: 'Send', cancelar: 'cancel',
    visita: 'Viewing', espera: 'Waiting for an answer', conf: 'Confirmed', canc: 'Cancelled', otra: 'Another time was proposed', paso: 'This time has passed', ok: 'Confirm', cambiar: 'Another time', anular: 'Cancel viewing',
    elige: 'pick a time', enviada: 'viewing proposed', login: 'sign in to schedule a viewing', tuya: 'this is your listing', error: 'could not send, try again', notif: 'New viewing request', notifB: ' wants to see '
  } : {
    P: 'Te propongo vernos: ', C: 'Confirmo la visita: ', X: 'Cancelo la visita: ', lugar: 'Lugar: ',
    agendar: 'Agendar visita', titulo: 'agendar visita', sub: 'Elige día y hora. La otra persona confirma.', dia: 'Día', hora: 'Hora', donde: 'Lugar', dondePh: 'Un sitio público y concurrido', hoy: 'Hoy', man: 'Mañana', enviar: 'Proponer visita', cancelar: 'cancelar',
    visita: 'Visita', espera: 'Esperando respuesta', conf: 'Confirmada', canc: 'Cancelada', otra: 'Se propuso otra hora', paso: 'Esta fecha ya pasó', ok: 'Confirmar', cambiar: 'Otra hora', anular: 'Cancelar visita',
    elige: 'elige una hora', enviada: 'visita propuesta', login: 'inicia sesión para agendar', tuya: 'esta es tu publicación', error: 'no se pudo enviar, intenta de nuevo', notif: 'Te proponen una visita', notifB: ' quiere ver '
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var hap = function (k) { try { _rdHaptic(k || 'LIGHT'); } catch (e) {} };
  var toast = function (t, ok) { try { showToast(t, ok); } catch (e) {} };

  // ── texto ⇄ fecha ──
  function hora(d) { var h = d.getHours(), m = d.getMinutes(); return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' a.m.' : ' p.m.'); }
  function dia(d) { return EN ? DIAS[d.getDay()] + ', ' + MESES[d.getMonth()] + ' ' + d.getDate() : DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; }
  function cuando(d) { return dia(d) + ', ' + hora(d); }
  var q = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  var RX = new RegExp('^(' + q(T.P) + '|' + q(T.C) + '|' + q(T.X) + ')(' + (EN ? '[A-Za-z]+, ([A-Za-z]+) (\\d{1,2})' : '[a-záéíóú]+ (\\d{1,2}) de ([a-z]+)') + ', (\\d{1,2}):(\\d{2}) (a|p)\\.m\\.)(?:\\s*' + q(T.lugar.trim()) + '\\s*([^\\n]*))?\\s*$');
  function lee(t) {
    var m = RX.exec(String(t || '').replace(/\n?\[\[rd\w+:[\w-]+\]\]/g, '').trim()); if (!m) return null;
    var dd = +(EN ? m[4] : m[3]), mm = MESES.indexOf(EN ? m[3] : m[4]); if (mm < 0) return null;
    var h = +m[5] % 12 + (m[7] === 'p' ? 12 : 0), hoy = new Date(), d = new Date(hoy.getFullYear(), mm, dd, h, +m[6]);
    if (d - hoy > 200 * 864e5) d.setFullYear(d.getFullYear() - 1); else if (hoy - d > 200 * 864e5) d.setFullYear(d.getFullYear() + 1); // el mensaje no lleva año: el más cercano
    return { k: m[1] === T.P ? 'P' : m[1] === T.C ? 'C' : 'X', cuando: m[2], d: d, dia: dia(d), hora: hora(d), lugar: (m[8] || '').trim() };
  }
  /** estado de la propuesta i dentro de la conversación */
  function estado(ms, i) {
    var v = ms[i].v, conf = false;
    for (var j = i + 1; j < ms.length; j++) {
      var w = ms[j].v; if (!w) continue;
      if (w.k === 'P') return conf ? 'conf-' : 'otra';
      if (w.cuando !== v.cuando) continue;
      if (w.k === 'X') return 'canc';
      if (w.k === 'C' && ms[j].mine !== ms[i].mine) conf = true;
    }
    return conf ? (v.d < new Date() ? 'conf-' : 'conf') : v.d < new Date() ? 'paso' : 'espera';
  }

  // ── estilos ──
  var css = document.createElement('style');
  css.textContent = '\
.rv-c{position:relative;box-sizing:border-box;width:min(280px,72vw);padding:16px;border-radius:22px;font-family:var(--font);text-align:left;white-space:normal}\
.rv-c::after{content:"";position:absolute;top:17px;right:16px;width:58px;height:16px;background:currentColor;-webkit-mask:var(--rv-l) right center/contain no-repeat;mask:var(--rv-l) right center/contain no-repeat}\
.rv-c.yo{background:var(--white);color:var(--bg)}.rv-c.el{background:var(--w10);color:var(--white)}\
.rv-c small{display:block;font-size:13px;line-height:17px;font-weight:600;opacity:.62}\
.rv-c strong{display:block;margin-top:4px;font-size:21px;line-height:25px;font-weight:700;letter-spacing:-.7px}.rv-c strong::first-letter{text-transform:uppercase}\
.rv-c p{margin:5px 0 0;font-size:14px;line-height:19px;opacity:.7;overflow-wrap:anywhere}\
.rv-c .s{display:flex;align-items:center;gap:7px;margin-top:13px;font-size:14px;line-height:18px;font-weight:700}.rv-c .s svg{width:17px;height:17px;flex:none}.rv-c .s.g{font-weight:500;opacity:.62}\
.rv-c .b{display:flex;gap:8px;margin-top:14px}.rv-c button{flex:1;min-height:44px;padding:0 8px;border:0;border-radius:22px;font:700 14px var(--font);letter-spacing:-.15px;background:var(--white);color:var(--bg);cursor:pointer;-webkit-tap-highlight-color:transparent}.rv-c button+button{background:var(--w10);color:var(--white)}.rv-c button:active{transform:scale(.97)}.rv-c button:disabled{opacity:.5}\
.rv-c button.t{flex:none;min-height:36px;margin:5px 0 -8px;padding:0;background:none;color:inherit;font-weight:500;font-size:13.5px;opacity:.62;text-decoration:underline;text-underline-offset:3px}\
.rv-c.off{opacity:.55}\
.thread-bubble .bubble-body.rv-b{background:none!important;border:0!important;padding:0!important;box-shadow:none!important;max-width:none!important}\
#thread-input-bar.rv-on{flex-wrap:wrap}#thread-messages.rv-on{padding-bottom:225px!important}\
.rv-chip{flex:0 0 100%;display:flex}.rv-chip button,.rd-pmq .rv-q{display:flex;align-items:center;justify-content:center;gap:7px;min-height:36px;padding:0 14px;border:0;border-radius:18px;background:var(--w10);color:var(--white);font:600 13.5px var(--font);letter-spacing:-.15px;cursor:pointer;-webkit-tap-highlight-color:transparent}.rd-pmq .rv-q{grid-column:1/-1;min-height:40px;border-radius:20px}.rv-chip svg,.rv-q svg,.rv-det svg{width:16px;height:16px;flex:none}\
.rv-chip button:active,.rv-q:active{transform:scale(.97)}\
#view-market-detail .rd-acc .btn-watchlist.rv-det{width:100%;height:46px}\
.rv-v{position:fixed;inset:0;z-index:9300;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,0);transition:background .28s;font-family:var(--font);color:var(--white)}.rv-v.on{background:rgba(0,0,0,.5)}\
.rv-h{box-sizing:border-box;width:100%;max-width:520px;max-height:92vh;overflow:auto;padding:12px 20px calc(18px + env(safe-area-inset-bottom));border-radius:30px 30px 0 0;background:var(--card);transform:translateY(102%);transition:transform .36s cubic-bezier(.32,.72,0,1);overscroll-behavior:contain}.rv-v.on .rv-h{transform:none}\
.rv-g{width:36px;height:4px;margin:0 auto 18px;border-radius:2px;background:var(--w15)}\
.rv-h h3{margin:0;font-size:26px;line-height:30px;font-weight:700;letter-spacing:-1px}.rv-h>p{margin:5px 0 0;font-size:14.5px;line-height:20px;color:var(--w60)}\
.rv-h h4{margin:22px 0 10px;font-size:14px;line-height:18px;font-weight:600}\
.rv-d{display:flex;gap:8px;overflow:auto;margin:0 -20px;padding:0 20px;scrollbar-width:none}.rv-d::-webkit-scrollbar{display:none}\
.rv-h .o{flex:none;border:0;background:var(--w8);color:var(--white);font-family:var(--font);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s,color .15s}.rv-h .o.on{background:var(--white);color:var(--bg)}.rv-h .o:disabled{opacity:.28}\
.rv-d .o{width:66px;padding:11px 0 12px;border-radius:18px}.rv-d .o span{display:block;font-size:12.5px;line-height:16px;opacity:.7}.rv-d .o span::first-letter{text-transform:uppercase}.rv-d .o b{display:block;margin-top:2px;font-size:22px;line-height:26px;letter-spacing:-.6px}\
.rv-t{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.rv-t .o{min-height:44px;border-radius:14px;font-size:14px;font-weight:600;letter-spacing:-.2px}\
.rv-h input{box-sizing:border-box;width:100%;height:50px;padding:0 16px;border:0;border-radius:16px;outline:0;background:var(--w8);color:var(--white);font:500 16px var(--font)}.rv-h input::placeholder{color:var(--w40)}\
.rv-h .go{display:block;width:100%;min-height:54px;margin-top:22px;border:0;border-radius:27px;background:var(--white);color:var(--bg);font:700 16px var(--font);letter-spacing:-.2px;cursor:pointer}.rv-h .go:disabled{opacity:.4}\
.rv-h .no{display:block;width:100%;min-height:44px;margin-top:4px;border:0;background:none;color:var(--w60);font:500 14.5px var(--font);cursor:pointer}\
@media(min-width:760px){.rv-v{align-items:center}.rv-h{border-radius:30px;padding-bottom:20px;transform:translateY(24px);opacity:0;transition:transform .3s cubic-bezier(.32,.72,0,1),opacity .2s}.rv-v.on .rv-h{opacity:1}.rv-g{display:none}.rv-h h3{margin-top:10px}}\
@media(prefers-reduced-motion:reduce){.rv-v,.rv-h{transition:none}}';
  document.head.appendChild(css);
  var svg = function (d, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var CAL = svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M8 3v4M16 3v4M3.5 10.5h17"/>'), OK = svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.8);

  // ── hoja para elegir ──
  var vieja = null;
  function hoja(ini, enviar) {
    if (vieja) vieja.remove();
    var v = vieja = document.createElement('div'), S = { d: null, h: null }, hoy = new Date(); hoy.setHours(0, 0, 0, 0); v.className = 'rv-v'; v.setAttribute('data-no-i18n', '');
    var ds = [], hs = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]; for (var i = 0; i < 14; i++) ds.push(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i));
    var en = function (d, h) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), h); }, libre = function (d, h) { return en(d, h) - Date.now() > 30 * 6e4; };
    v.innerHTML = '<div class="rv-h" role="dialog" aria-modal="true" aria-label="' + T.agendar + '"><div class="rv-g"></div><h3>' + T.titulo + '</h3><p>' + T.sub + '</p><h4>' + T.dia + '</h4><div class="rv-d">' +
      ds.map(function (d, i) { return '<button type="button" class="o" data-d="' + i + '" aria-label="' + dia(d) + '"><span>' + (i === 0 ? T.hoy : i === 1 ? T.man : DIAS[d.getDay()].slice(0, 3)) + '</span><b>' + d.getDate() + '</b></button>'; }).join('') + '</div><h4>' + T.hora + '</h4><div class="rv-t">' +
      hs.map(function (h) { return '<button type="button" class="o" data-h="' + h + '">' + hora(new Date(2000, 0, 1, h)) + '</button>'; }).join('') + '</div><h4>' + T.donde + '</h4><input maxlength="80" placeholder="' + T.dondePh + '" aria-label="' + T.donde + '" value="' + esc(ini && ini.lugar || '') + '"><button type="button" class="go" disabled></button><button type="button" class="no">' + T.cancelar + '</button></div>';
    document.body.appendChild(v);
    var go = v.querySelector('.go'), inp = v.querySelector('input'), out = false;
    function pinta() {
      v.querySelectorAll('[data-d]').forEach(function (b) { var d = ds[+b.dataset.d], on = d === S.d; b.disabled = !hs.some(function (h) { return libre(d, h); }); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      v.querySelectorAll('[data-h]').forEach(function (b) { b.disabled = !libre(S.d, +b.dataset.h); if (b.disabled && S.h === +b.dataset.h) S.h = null; var on = S.h === +b.dataset.h; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      go.disabled = S.h == null; go.textContent = S.h == null ? T.enviar : T.enviar + (EN ? ' ' : ': ') + DIAS[S.d.getDay()] + ', ' + hora(en(S.d, S.h));
    }
    function cierra() { if (out) return; out = true; v.classList.remove('on'); document.removeEventListener('keydown', tec); if (fit && window.visualViewport) visualViewport.removeEventListener('resize', fit); setTimeout(function () { v.remove(); if (vieja === v) vieja = null; }, 340); }
    function tec(e) { if (e.key === 'Escape') cierra(); } document.addEventListener('keydown', tec);
    var fit = function () { v.style.paddingBottom = Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px'; }; if (window.visualViewport) visualViewport.addEventListener('resize', fit); // la hoja sube con el teclado
    S.d = ds.filter(function (d) { return hs.some(function (h) { return libre(d, h); }); })[0]; pinta();
    v.addEventListener('click', async function (e) {
      var d = e.target.closest('[data-d]'), h = e.target.closest('[data-h]');
      if (d) { S.d = ds[+d.dataset.d]; hap(); pinta(); } if (h) { S.h = +h.dataset.h; hap(); pinta(); }
      if (e.target === v || e.target.closest('.no')) cierra();
      if (e.target.closest('.go') && !go.disabled) { go.disabled = true; hap('MEDIUM'); var l = inp.value.replace(/\s+/g, ' ').trim(), t = T.P + cuando(en(S.d, S.h)) + (l ? ' ' + T.lugar + l : ''); if (await enviar(t)) cierra(); else pinta(); }
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () { v.classList.add('on'); }); });
  }

  // ── enviar ──
  var hilo = async function (t) { // dentro de una conversación: mismo camino que escribir
    var i = document.getElementById('thread-input'); if (!i || !currentThread) return false; var b = i.value; i.value = t; var p = sendThreadReply(); i.value = b; await p; i.blur(); return true;
  };
  async function nuevo(c, t) {
    if (!_supa) return false; var r = await _supa.from('private_messages').insert({ sender_id: USER_STATE.id, receiver_id: c.to, source_id: String(c.sid), source_type: c.st, source_title: c.title, text: t });
    if (r.error) { toast(T.error); return false; }
    _supa.from('notifications').insert({ user_id: c.to, tipo: 'pm', titulo: T.notif, body: (USER_STATE.nombre || USER_STATE.username || 'Karrera') + T.notifB + (c.title || ''), icon: 'lime', source_id: String(USER_STATE.id), source_type: 'pm' }).then(null, function () {});
    toast(T.enviada, true); try { _closePmPanel(); } catch (e) {}
    try { await _loadPrivateMessages(true); if (typeof _openPmThreadFrom === 'function') _openPmThreadFrom(String(c.to), String(c.sid)); } catch (e) {}
    return true;
  }
  function para(c) {
    if (isGuest()) { toast(T.login); return; } if (!c.to) return; if (String(c.to) === String(USER_STATE.id)) { toast(T.tuya); return; }
    hoja(null, function (t) { return nuevo(c, t); });
  }
  window.RDVisita = {
    lee: lee, texto: { P: T.P, C: T.C, X: T.X, lugar: T.lugar }, cuando: cuando,
    /** desde la publicación abierta */
    carro: function () { var l = currentMarketListing; hap('MEDIUM'); if (l) para({ to: l.user_id, sid: l.id, st: 'listing', title: l.title || '' }); },
    chat: function (ini) { hoja(ini, hilo); }
  };

  // ── tarjetas dentro de la conversación ──
  function logo() { // el botón rojo decide la marca: se mira al pintar
    var k = !!window.__RD_KARRERA_FIJO || document.documentElement.classList.contains('rd-karrera'); try { k = k || localStorage.getItem('rd_brand_k') === '1'; } catch (e) {}
    document.documentElement.style.setProperty('--rv-l', 'url(' + (k ? '/assets/karrera/wordmark-negro.png' : '/assets/ruedda-wordmark-negro.png') + ')');
  }
  function tarjetas() {
    var el = document.getElementById('thread-messages'), bar = document.getElementById('thread-input-bar'), th = currentThread; if (!el || !th) return;
    logo(); var pm = !!th.isPM && !th.isOfficial; el.classList.toggle('rv-on', pm);
    if (bar) { bar.classList.toggle('rv-on', pm); var c = bar.querySelector('.rv-chip'); if (pm && !c) { c = document.createElement('div'); c.className = 'rv-chip'; c.setAttribute('data-no-i18n', ''); c.innerHTML = '<button type="button">' + CAL + T.agendar + '</button>'; c.firstChild.onclick = function () { hap(); RDVisita.chat(); }; bar.insertBefore(c, bar.firstChild); } if (c) c.style.display = pm ? '' : 'none'; }
    var ms = (th.messages || []).map(function (m) { return { mine: !!m.mine, v: lee(m.text) }; }), bs = el.querySelectorAll('.thread-bubble'); if (bs.length !== ms.length) return;
    ms.forEach(function (m, i) {
      if (!m.v || m.v.k !== 'P') return; var b = bs[i].querySelector('.bubble-body'), e = estado(ms, i), sig = e + m.v.cuando; if (!b || b.dataset.rv === sig) return;
      var s = e === 'espera' ? (m.mine ? '<div class="s g">' + T.espera + '</div>' : '<div class="b"><button type="button" data-v="ok">' + T.ok + '</button><button type="button" data-v="otra">' + T.cambiar + '</button></div>')
        : e.indexOf('conf') === 0 ? '<div class="s">' + OK + T.conf + '</div>' + (e === 'conf' ? '<button type="button" class="t" data-v="no">' + T.anular + '</button>' : '') : '<div class="s g">' + (e === 'canc' ? T.canc : e === 'otra' ? T.otra : T.paso) + '</div>';
      var h = b.querySelector('.rdrx-pill,.rdrx-hov') ? [].map.call(b.querySelectorAll('.rdrx-pill,.rdrx-hov'), function (x) { return x.outerHTML; }).join('') : '';
      b.dataset.rv = sig; b.classList.add('rv-b'); b.innerHTML = '<div class="rv-c ' + (m.mine ? 'yo' : 'el') + (/canc|otra|paso/.test(e) ? ' off' : '') + '" data-no-i18n><small>' + T.visita + '</small><strong>' + esc(m.v.dia) + '</strong><p>' + esc(m.v.hora) + (m.v.lugar ? '<br>' + esc(m.v.lugar) : '') + '</p>' + s + '</div>' + h;
      b.querySelectorAll('[data-v]').forEach(function (x) {
        x.onclick = async function (ev) {
          ev.stopPropagation(); var k = x.dataset.v; if (k === 'otra') { hap(); return RDVisita.chat({ lugar: m.v.lugar }); }
          b.querySelectorAll('button').forEach(function (z) { z.disabled = true; }); hap('MEDIUM'); await hilo((k === 'ok' ? T.C : T.X) + m.v.cuando); b.querySelectorAll('button').forEach(function (z) { z.disabled = false; });
        };
      });
    });
  }
  function engancha() {
    if (typeof renderThreadMessages !== 'function' || typeof _openPmPanel !== 'function') return;
    var r = window.renderThreadMessages; window.renderThreadMessages = function () { var x = r.apply(this, arguments); try { tarjetas(); } catch (e) { console.warn('[visita]', e.message); } return x; };
    var o = window._openPmPanel; window._openPmPanel = function (to, name, sid, st, title) {
      var x = o.apply(this, arguments); try { var g = document.querySelector('#pm-panel .rd-pmq'); if (g && (st === 'listing' || st === 'market')) { var b = document.createElement('button'); b.type = 'button'; b.className = 'rv-q'; b.setAttribute('data-no-i18n', ''); b.innerHTML = CAL + T.agendar; b.onclick = function () { hap(); try { _closePmPanel(); } catch (e) {} para({ to: to, sid: sid, st: st, title: title }); }; g.appendChild(b); } } catch (e) {} return x;
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', engancha); else engancha();
})();
