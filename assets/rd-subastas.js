// íconos sólidos de las subastas: silueta negra, ventanas y aros calados en el color del fondo (--rds-tile)
(function () {
  var T = 'var(--rds-tile)';
  var BODY = 'M5 37v-6c0-3 2-4.5 5-5l12-2 11-8.5c2-1.5 4-2 7-2h16c3 0 5 1 7 3l8 7.5 17 2.5c4 .7 7 3.5 7 7V37c0 1.5-1 2.5-2.5 2.5h-85C6 39.5 5 38.5 5 37z';
  var WIN = '<path fill="' + T + '" d="M35 17.5 28 23.5h19v-7h-9c-1.2 0-2.2.3-3 1zM50 16.5v7h16l-6-5.5c-1-1-2.2-1.5-3.5-1.5z"/>';
  function wheels(x1, x2) {
    return [x1, x2].map(function (x) { return '<circle cx="' + x + '" cy="39.5" r="9.6" fill="' + T + '"/><circle cx="' + x + '" cy="39.5" r="7.4" fill="currentColor"/><circle cx="' + x + '" cy="39.5" r="2.8" fill="' + T + '"/>'; }).join('');
  }
  var SEDAN = '<path fill="currentColor" d="' + BODY + '"/>' + WIN + wheels(24, 77);
  // frente arrugado: el capó se quiebra en dientes
  var CRASH = '<path fill="currentColor" d="M5 37v-6c0-3 2-4.5 5-5l12-2 11-8.5c2-1.5 4-2 7-2h16c3 0 5 1 7 3l8 7.5 7 1 3-3 2.5 4.5 3.5-2.5.5 4.5 3.5 1.5-2.5 2.5 2 3.5-3 .5V37c0 1.5-1 2.5-2.5 2.5h-81C6 39.5 5 38.5 5 37z"/>' + WIN + wheels(24, 75);
  var BURST = '<g transform="translate(64 -3) scale(1.3)"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="m14 3 1.6 6.4 5-4.2-1.2 6.4 6.2-.6-4.8 4.4 4.6 3.4-6.4.4 1.6 5.6-4.8-3.4-1.6 4.4"/><path stroke="currentColor" stroke-width="1.9" stroke-linecap="round" d="m6.5 10.5 2.5 3M3.5 16l3.5 1.2"/></g>';
  var CAR = '<symbol id="rds-car" viewBox="0 0 100 50">' + SEDAN.replace(/var\(--rds-tile\)/g, T) + '</symbol>';
  window.RD_SUB_IC = {
    uno: '<svg viewBox="0 0 100 50" aria-hidden="true">' + SEDAN + '</svg>',
    choque: '<svg viewBox="0 0 100 50" aria-hidden="true">' + CRASH + BURST + '</svg>',
    lote: '<svg viewBox="0 0 100 80" aria-hidden="true"><defs>' + CAR + '</defs>' +
      '<g stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M38 31 96 62M4 47l52 28"/><path d="M90 4v34"/></g><path fill="currentColor" d="M83 3.6c0-1.4 1.1-2.6 2.6-2.6h9c1.4 0 2.6 1.2 2.6 2.6V5H83z"/>' +
      [[30, 4], [54, 17], [2, 19], [26, 32], [50, 45]].map(function (p) { return '<use href="#rds-car" x="' + p[0] + '" y="' + p[1] + '" width="48" height="24"/>'; }).join('') + '</svg>'
  };
})();

/* rd-subastas.js · Ruedda
   1) "¿qué vas a subastar?": al elegir subasta en vender sale esta hoja con tres formatos
      (un vehículo, lote, chocado). El formato sigue en el paso a paso (assets/rd-publicar.js).
   2) Al entrar a subastas desde el market: pestaña "Subastar vehículos es gratis · de por vida",
      del amarillo Ruedda al naranja de Outpace Studios (#fe3c01), tapa la barra de abajo.
   3) Lotes en el market: la tarjeta dice "lote · N vehículos".
   4) Al publicar: guarda formato, unidades del lote y datos del chocado en auctions. */
(function () {
  if (window.RDSUB) return;
  var D = document, IC = window.RD_SUB_IC;
  var Y = '#E6F03B', O = '#fe3c01';
  var EZ = 'cubic-bezier(.16,1,.3,1)', EZC = 'cubic-bezier(.32,.72,0,1)';
  function haptic(k) { try { window._rdHapticNow && window._rdHapticNow(k || 'LIGHT'); } catch (e) {} }
  function guestNow() { try { return typeof isGuest === 'function' ? isGuest() : false; } catch (e) { return false; } }
  function fee() { try { var L = window.RDPL && RDPL.local; return L ? L.fee.toLocaleString('es-VE') + ' ' + L.m : '$60'; } catch (e) { return '$60'; } }

  var css = D.createElement('style');
  css.textContent = [
    // hoja de formatos
    '.rds-bk{position:fixed;inset:0;z-index:9600;background:rgba(0,0,0,.52);opacity:0;transition:opacity .32s ease}',
    '.rds-bk.on{opacity:1}',
    '.rds{--rds-tile:#171717;position:fixed;left:0;right:0;bottom:0;z-index:9601;background:#0e0e0e;color:#fff;border-radius:32px 32px 0 0;padding:10px 18px calc(22px + env(safe-area-inset-bottom));transform:translate3d(0,105%,0);transition:transform .56s ' + EZ + ';box-shadow:0 -10px 40px rgba(0,0,0,.35);max-width:560px;margin:0 auto;font-family:var(--font,inherit)}',
    '.rds.on{transform:none}.rds.out{transition:transform .34s ' + EZC + '}',
    '.rds-gr{width:38px;height:5px;border-radius:3px;background:rgba(255,255,255,.18);margin:0 auto 16px}',
    '.rds h3{margin:0 6px;font-size:24px;line-height:1.1;font-weight:700;letter-spacing:-.7px}',
    '.rds-s{margin:6px 6px 18px;font-size:14px;line-height:1.4;color:rgba(255,255,255,.55)}',
    '.rds-o{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:12px 14px 12px 12px;margin-top:10px;border:1px solid rgba(255,255,255,.07);border-radius:22px;background:#171717;color:inherit;cursor:pointer;transition:transform .22s ' + EZ + ',background .2s;-webkit-tap-highlight-color:transparent}',
    '.rds-o:active{transform:scale(.975);background:#1d1d1d;--rds-tile:#1d1d1d}',
    '.rds-t{flex:none;width:66px;height:66px;background:none;color:#fff;display:grid;place-items:center}',
    '.rds-t svg{width:52px;height:auto;display:block}','.rds-o[data-m="lote"] .rds-t svg{width:58px}',
    '.rds-x{flex:1;min-width:0}.rds-x b{display:block;font-size:17px;font-weight:700;letter-spacing:-.3px}',
    '.rds-x span{display:block;margin-top:3px;font-size:13px;line-height:17px;color:rgba(255,255,255,.58)}',
    '.rds-x em{display:inline-block;margin-top:7px;font-style:normal;font-size:11.5px;font-weight:600;letter-spacing:.1px;color:rgba(255,255,255,.82);background:rgba(255,255,255,.08);border-radius:100px;padding:3px 9px}',
    '.rds-a{flex:none;width:32px;height:32px;border-radius:50%;background:#fff;color:#000;display:grid;place-items:center}',
    '.rds-a svg{width:15px;height:15px}',
    '.rds-n{margin:16px 6px 0;font-size:12px;line-height:1.5;color:rgba(255,255,255,.42);text-align:center}',
    'html[data-theme="light"] .rds{background:#fff;color:#0b0b0b}html[data-theme="light"] .rds-gr{background:rgba(0,0,0,.14)}',
    'html[data-theme="light"] .rds-s,html[data-theme="light"] .rds-x span{color:rgba(0,0,0,.55)}html[data-theme="light"] .rds-n{color:rgba(0,0,0,.42)}',
    'html[data-theme="light"] .rds-o{background:#f4f4ef;border-color:rgba(0,0,0,.05)}html[data-theme="light"] .rds-o:active{background:#ecece6;--rds-tile:#ecece6}',
    'html[data-theme="light"] .rds{--rds-tile:#f4f4ef}html[data-theme="light"] .rds-t{color:#0b0b0b}html[data-theme="light"] .rds-x em{background:rgba(0,0,0,.06);color:rgba(0,0,0,.75)}',
    'html[data-theme="light"] .rds-a{background:#0b0b0b;color:#fff}',
    // pestaña "subastar es gratis"
    '.rdg2{position:fixed;left:0;right:0;bottom:0;z-index:9500;overflow:hidden;border-radius:30px 30px 0 0;padding:40px 24px calc(22px + env(safe-area-inset-bottom));text-align:left;color:#fff;transform:translate3d(0,110%,0);transition:transform .62s ' + EZ + ';box-shadow:none;touch-action:none;font-family:var(--font,inherit)}',
    '.rdg2.on{transform:none}.rdg2.out{transition:transform .42s ' + EZC + '}',
    '.rdg2 i.b{position:absolute;inset:0;background:radial-gradient(120% 140% at 0% 0%,#ff6a2b 0%,' + O + ' 55%,#e63500 100%)}',
    '.rdg2 i.y{position:absolute;inset:0;background:' + Y + ';transition:opacity 1.1s cubic-bezier(.4,0,.2,1)}',
    '.rdg2.c i.y{opacity:0}',
    '.rdg2 .tx{position:relative;z-index:2;opacity:0;transform:translate3d(0,8px,0);transition:opacity .5s ease,transform .6s ' + EZ + '}',
    '.rdg2.c .tx{opacity:1;transform:none;transition-delay:.25s}',
    '.rdg2 h4{margin:0;white-space:nowrap;font-size:19px;line-height:1.15;font-weight:700;letter-spacing:-.4px}',
    '.rdg2 p{margin:3px 0 0;font-size:14px;line-height:1.3;font-weight:500;color:rgba(255,255,255,.86)}',
    '.rdg2 button{position:absolute;top:10px;right:10px;width:34px;height:34px;border:0;background:none;color:#fff;display:grid;place-items:center;cursor:pointer;opacity:0;transition:opacity .4s ease .5s,transform .2s;-webkit-tap-highlight-color:transparent}',
    '.rdg2.c button{opacity:1}.rdg2 button:active{transform:scale(.88)}.rdg2 button svg{width:16px;height:16px}','.rdg2 .fl{display:block;width:17px;height:auto;margin:14px 0 0;opacity:.95}','.rdg2 small{display:block;width:51%;margin:8px 0 0;font-size:9.5px;line-height:1.28;font-weight:500;letter-spacing:.05px;color:rgba(255,255,255,.7)}','.rdg2 .car{position:absolute;z-index:1;right:-14px;bottom:calc(6px + env(safe-area-inset-bottom));width:min(50%,260px);height:auto;pointer-events:none;filter:drop-shadow(0 14px 14px rgba(90,20,0,.35));opacity:0;transform:translate3d(28px,0,0);transition:opacity .6s ease,transform .9s ' + EZ + '}','.rdg2.c .car{opacity:1;transform:none;transition-delay:.35s}',
    '@media (min-width:900px){.rdg2{padding-bottom:30px}.rds{bottom:20px;border-radius:32px;left:20px;right:20px}}',
    '@media (prefers-reduced-motion:reduce){.rds,.rdg2,.rdg2 i.y,.rdg2 .tx{transition-duration:.01s!important}}',
    // lote en las tarjetas
    '.badge-sinreserva.rd-lote{background:rgba(0,0,0,.82)}'
  ].join('\n');
  D.head.appendChild(css);

  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var XI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var OPC = [
    ['normal', 'un vehículo', 'Uno solo, con su historia, sus fotos y un precio base.', 'con o sin reserva', IC.uno],
    ['lote', 'lote', 'Varios vehículos en una sola subasta: flotas, inventario o herencias.', 'desde 2 vehículos', IC.lote],
    ['chocado', 'chocado', 'Se subasta tal como está. Para rescate o para repuestos.', 'daño, llaves y papeles', IC.choque]
  ];

  // ── 1) hoja "¿qué vas a subastar?" ──
  var abierta = null;
  function cerrarHoja(cb) {
    var A = abierta; if (!A) { if (cb) cb(); return; }
    abierta = null;
    A.s.classList.add('out'); A.s.classList.remove('on'); A.b.classList.remove('on');
    setTimeout(function () { A.s.remove(); A.b.remove(); if (cb) cb(); }, 300);
  }
  function hoja(seguir) {
    if (abierta) return;
    var b = D.createElement('div'); b.className = 'rds-bk';
    var s = D.createElement('div'); s.className = 'rds'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', '¿Qué vas a subastar?');
    s.innerHTML = '<div class="rds-gr"></div><h3>¿qué vas a subastar?</h3><p class="rds-s">Elige el formato. Subastar es gratis para quien vende.</p>' +
      OPC.map(function (o) {
        return '<button type="button" class="rds-o" data-m="' + o[0] + '"><span class="rds-t">' + o[4] + '</span><span class="rds-x"><b>' + o[1] + '</b><span>' + o[2] + '</span><em>' + o[3] + '</em></span><span class="rds-a">' + ARROW + '</span></button>';
      }).join('') + '<p class="rds-n">Quien gana la subasta paga ' + fee() + ' + 2% del precio final.</p>';
    D.body.appendChild(b); D.body.appendChild(s);
    abierta = { s: s, b: b };
    requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add('on'); s.classList.add('on'); }); });
    haptic('LIGHT');
    b.addEventListener('click', function () { cerrarHoja(); });
    s.addEventListener('click', function (e) {
      var o = e.target.closest && e.target.closest('.rds-o'); if (!o) return;
      haptic('MEDIUM');
      window._rdSubModo = o.getAttribute('data-m');
      cerrarHoja(seguir);
    });
    arrastre(s, function () { cerrarHoja(); });
  }
  // bajar con el dedo para cerrar
  function arrastre(el, cerrar) {
    var y0 = null, dy = 0;
    el.addEventListener('touchstart', function (e) { if (el.scrollTop > 0) return; y0 = e.touches[0].clientY; dy = 0; el.style.transition = 'none'; }, { passive: true });
    el.addEventListener('touchmove', function (e) { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); el.style.transform = 'translate3d(0,' + dy + 'px,0)'; }, { passive: true });
    el.addEventListener('touchend', function () {
      if (y0 == null) return; y0 = null; el.style.transition = ''; el.style.transform = '';
      if (dy > 70) cerrar();
    });
  }

  // ── 2) pestaña "Subastar vehículos es gratis" al entrar a subastas desde el market ──
  var KEY = 'rd_sub_gratis';
  var tab = null;
  function cerrarTab() {
    var t = tab; if (!t) return; tab = null;
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    t.classList.add('out'); t.classList.remove('on');
    haptic('LIGHT');
    setTimeout(function () { t.remove(); }, 440);
  }
  function mostrarTab() {
    if (tab) return;
    var t = D.createElement('div'); t.className = 'rdg2'; t.setAttribute('role', 'status');
    t.innerHTML = '<i class="b"></i><i class="y"></i><div class="tx"><h4>subastar vehículos es gratis</h4><p>de por vida</p><img class="fl" src="/assets/ruedda-iso-blanco.png" alt="" width="17" height="18"><small>Publicar una subasta en Ruedda no tiene costo para quien vende, hoy ni nunca: sin cuotas mensuales ni cargos por publicar. Solo se aplica una comisión del 2% sobre el precio final de cada subasta adjudicada. Sujeto a los términos y condiciones de Ruedda.</small></div><img class="car" src="/assets/rd-sub-4runner.webp" alt="" width="600" height="349"><button type="button" aria-label="Cerrar">' + XI + '</button>';
    D.body.appendChild(t); tab = t;
    requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('on'); }); });
    setTimeout(function () { t.classList.add('c'); }, 520);
    setTimeout(function () { haptic('LIGHT'); }, 160);
    t.querySelector('button').addEventListener('click', function (e) { e.stopPropagation(); cerrarTab(); });
    arrastre(t, cerrarTab);
  }

  // ── 4) al publicar: formato, lote y chocado ──
  function guardar(fn) {
    return async function (tabla, payload) {
      var err = await fn.apply(this, arguments);
      if (err || tabla !== 'auctions' || !payload || !payload.id) return err;
      var sb = typeof _supaWrite !== 'undefined' && _supaWrite ? _supaWrite : _supa;
      try {
        if (window._rdSubTitulo) sb.from('auctions').update({ titulo: window._rdSubTitulo }).eq('id', payload.id).then(function () {}, function () {});
        if (window._rdSubasta) sb.from('auctions').update(window._rdSubasta).eq('id', payload.id).then(function () {}, function () {});
      } catch (e) {}
      window._rdSubTitulo = null; window._rdSubasta = null;
      return err;
    };
  }

  function init() {
    var sel = window.selectVenderType;
    if (typeof sel === 'function') {
      window.selectVenderType = function (type) {
        var self = this, args = arguments;
        if (type === 'subasta' && !guestNow() && !window._rdSubModo) {
          try { closeVenderModal(); } catch (e) {}
          setTimeout(function () { hoja(function () { sel.apply(self, args); setTimeout(function () { window._rdSubModo = null; }, 2500); }); }, 60);
          return;
        }
        return sel.apply(this, arguments);
      };
    }
    var ss = window.selectSection;
    if (typeof ss === 'function') {
      window.selectSection = function (s) {
        var antes = typeof currentSection !== 'undefined' ? currentSection : '';
        var r = ss.apply(this, arguments);
        if (s === 'subastas' && antes !== 'subastas') setTimeout(mostrarTab, 380);
        else if (s !== 'subastas') cerrarTab();
        return r;
      };
    }
    var sv = window.showView;
    if (typeof sv === 'function') window.showView = function (v) { if (tab && v !== 'home') cerrarTab(); return sv.apply(this, arguments); };
    if (typeof window._rdInsertarSeguro === 'function') window._rdInsertarSeguro = guardar(window._rdInsertarSeguro);
  }
  window.RDSUB = { hoja: hoja, gratis: mostrarTab, cerrar: cerrarTab, ic: IC };
  init();
})();
