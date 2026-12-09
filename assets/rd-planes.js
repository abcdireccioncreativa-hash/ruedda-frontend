/* ─────────────────────────────────────────────────────────────
   RUEDDA · PLANES v2.0 (08/12/2026)
   Fuente: "Cambios del día, precios, tiers y ajustes" v2.0.
   Un solo archivo para la app (index.html) y la web de escritorio (desktop.html):
     · niveles de publicación Gratis / RueddaFull / Ruedda+ / RueddaPro
     · subastas gratis para quien vende ($60 + 2% lo paga quien gana)
     · tarjetas blancas, íconos por beneficio y una "i" con la explicación de cada nivel
     · límite de fotos por nivel: si subiste más, eliges cuáles quitar o pasas a otro nivel
     · concesionarios: espacios de vitrina; al llenarse, liberar espacio o marcar vendido
   Los datos (PRICING_PLANS / PLAN_INFO) también alimentan la hoja nativa de precios.
   ───────────────────────────────────────────────────────────── */
(function () {
  if (window.RDPL) return;
  var D = document;

  // ── íconos de línea (trazo 1.8, sin fondo) ──
  var I = {
    cal: '<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
    cam: '<path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.8l1.4-2h6.6l1.4 2h2.8A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/><circle cx="12" cy="13" r="3.5"/>',
    boost: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    story: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 2.6"/><circle cx="12" cy="12" r="4.5"/>',
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    inf: '<path d="M18.2 8c5 0 5 8 0 8-5.1 0-7.2-8-12.7-8-4.6 0-4.6 8 0 8 5.5 0 7.6-8 12.7-8z"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    help: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M17 11.5l1.6 1.6 3.4-3.6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    gavel: '<path d="m14 13-7.5 7.5a2.1 2.1 0 0 1-3-3L11 10"/><path d="m16 16 6-6M8 8l6-6M9 7l8 8M21 11l-8-8"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2A3 3 0 0 0 12 8c-1.7 0-3 .9-3 2s1.3 1.8 3 2 3 .9 3 2-1.3 2-3 2a3 3 0 0 1-2.8-1.2M12 6.5v1.5M12 16v1.5"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
    store: '<path d="M3 9.5 4.5 4h15L21 9.5M3 9.5h18M3 9.5V20h18V9.5"/><path d="M9.5 20v-5.5h5V20"/>',
    i: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  function ic(k, cls) { return '<svg class="' + (cls || 'ic') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[k] + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ── niveles (sección 3 del documento) ──
  var FOTOS = { gratis: 10, full: 25, plus: 60, pro: 120 };
  var PRECIO = { full: 5, plus: 15, pro: 50 };
  // Colombia y Canadá: precios fijos del documento, en moneda local ("17.500 COP", "7 CAD")
  var ECO = !!window.RD_PAIS; // app de Colombia/Canadá (formulario clásico)
  var PAIS = (window.RD_PAIS && window.RD_PAIS.codigo) || window.RD_PAIS_CODIGO || 'VE';
  var LOCAL = { CO: { full: 17500, plus: 52400, pro: 174500, fee: 209400, m: 'COP' }, CA: { full: 7, plus: 21, pro: 71, fee: 85, m: 'CAD' } }[PAIS] || null;
  function miles(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function precioTxt(id) { var v = id === 'gratis' ? 0 : (LOCAL ? LOCAL[id] : PRECIO[id]); return LOCAL ? miles(v) + ' ' + LOCAL.m : '$' + v; }
  var FEE = LOCAL ? miles(LOCAL.fee) + ' ' + LOCAL.m : '$60';
  var NIVELES = [
    { id: 'gratis', name: 'Gratis', price: precioTxt('gratis'), desc: 'Publicada 40 días con 10 fotos en HD.',
      why: 'Publicas sin pagar. Tu vehículo queda en el market 40 días con hasta 10 fotos en HD, precio visible y chat directo con quien quiera comprarlo. Si a Ruedda le gustan tus fotos, te regalamos 10 días más.',
      perks: [['cal', 'Publicada 40 días'], ['cam', '10 fotos en HD'], ['boost', '10 días extra si a Ruedda le gustan tus fotos']] },
    { id: 'full', name: 'RueddaFull', price: precioTxt('full'), desc: '25 fotos y videos, destacada 1 semana, 2 meses publicada.',
      why: 'Para vender más rápido gastando poco. Subes hasta 25 fotos y videos en HD, tu publicación dura 2 meses, sale destacada 1 semana y tu vehículo aparece en las historias de Ruedda.',
      perks: [['cam', 'Hasta 25 fotos y videos en HD'], ['star', 'Destacada 1 semana'], ['cal', 'Publicada 2 meses'], ['story', 'Tu vehículo en las historias de Ruedda']] },
    { id: 'plus', name: 'Ruedda+', price: precioTxt('plus'), desc: '60 fotos y videos, destacada 2 meses, sin fecha de vencimiento.',
      why: 'Para publicar sin estar pendiente de fechas. Tu publicación no vence, subes hasta 60 fotos y videos en HD, sale destacada 2 meses y tu vehículo se publica en el Instagram de Ruedda.',
      perks: [['cam', 'Hasta 60 fotos y videos en HD'], ['star', 'Destacada 2 meses'], ['ig', 'Tu vehículo en el Instagram de Ruedda'], ['inf', 'Tiempo de publicación ilimitado']] },
    { id: 'pro', name: 'RueddaPro', price: precioTxt('pro'), desc: '120 fotos y videos, destacada hasta que se venda, asesoría.', top: true,
      why: 'El nivel más completo. Subes hasta 120 fotos y videos en HD, tu publicación queda destacada y activa hasta que se venda, sale en el Instagram y en las historias de Ruedda, y te asesoramos para armarla. El targeting dentro de la app llega pronto.',
      perks: [['cam', 'Hasta 120 fotos y videos en HD'], ['ig', 'En el Instagram y en las historias de Ruedda'], ['tag', 'Destacada y publicada hasta que se venda'], ['help', 'Asesoría para la publicación'], ['target', 'Targeting dentro de la app', 'pronto']] }
  ];
  var SUBASTA = [
    { id: 'gratis', name: 'Subasta gratis', price: precioTxt('gratis'), desc: 'Subastar tu vehículo no te cuesta nada.', free: true,
      why: 'Subastar en Ruedda es gratis para quien vende. Si la subasta se cierra, quien gana paga a Ruedda un cargo fijo de ' + FEE + ' más el 2% del precio de venta. Tú no pagas nada.',
      perks: [['gavel', 'Publicar la subasta es gratis'], ['coin', 'Quien gana paga ' + FEE + ' + 2% del precio de venta']] }
  ];
  var COMUN = 'Todos los niveles incluyen fotos reales, precio visible y chat directo.';

  // ── datos para el resto de la app (y la hoja nativa de "consultar precios") ──
  function sync() {
    try {
      PRICING_PLANS.particular = NIVELES.map(function (n) {
        return { id: n.id, name: n.name, price: n.price, desc: n.desc, free: n.id === 'gratis', tier: n.id !== 'gratis', popular: false, hasInfo: true, showArrow: n.id !== 'gratis' };
      });
      PRICING_PLANS.subasta = SUBASTA.map(function (n) { return { id: n.id, name: n.name, price: n.price, desc: n.desc, free: true, hasInfo: true, showArrow: false }; });
      var mk = function (n) { return { title: n.name, price: n.price, perks: n.perks.map(function (p) { return { icon: ic(p[0]), label: p[1] + (p[2] ? ' (' + p[2] + ')' : ''), detail: '' }; }) }; };
      PLAN_INFO.particular = {}; NIVELES.forEach(function (n) { PLAN_INFO.particular[n.id] = mk(n); });
      PLAN_INFO.subasta = {}; SUBASTA.forEach(function (n) { PLAN_INFO.subasta[n.id] = mk(n); });
    } catch (e) {}
  }

  // ── estilos (solo dentro de la hoja de planes y de las hojas nuevas) ──
  var css = D.createElement('style');
  css.id = 'rd-planes-css';
  css.textContent = [
    '#pricing-plans .rdpl{position:relative;background:#fff;color:#0b0b0b;border-radius:22px;padding:16px 16px 14px;border:1px solid rgba(0,0,0,.06);box-shadow:0 1px 0 rgba(255,255,255,.04),0 10px 30px -18px rgba(0,0,0,.5);cursor:pointer;transition:transform .18s cubic-bezier(.32,.72,0,1),box-shadow .2s,border-color .2s;-webkit-tap-highlight-color:transparent}',
    '#pricing-plans .rdpl:active{transform:scale(.985)}',
    '#pricing-plans .rdpl-why{margin:0 0 12px;font-size:12.5px;line-height:18px;color:var(--w50,rgba(255,255,255,.55))}',
    '#pricing-plans .plan-perk>svg{flex:none;width:16px;height:16px}',
    '#pricing-plans .rdpl.selected{border-color:#0b0b0b;box-shadow:0 0 0 1px #0b0b0b,0 10px 30px -18px rgba(0,0,0,.5)}',
    '#pricing-plans .rdpl.top{border-color:rgba(0,0,0,.55)}',
    '.rdpl-h{display:flex;align-items:center;gap:8px}',
    '.rdpl-n{font-size:17px;font-weight:700;letter-spacing:-.4px;line-height:1.15}',
    '.rdpl-i{flex:none;width:22px;height:22px;border-radius:50%;border:0;background:#f1f1ee;color:#3a3a38;display:grid;place-items:center;padding:0;cursor:pointer;transition:background .2s,color .2s,transform .15s}',
    '.rdpl-i svg{width:14px;height:14px}',
    '.rdpl-i:active{transform:scale(.9)}',
    '.rdpl.why .rdpl-i{background:#0b0b0b;color:#fff}',
    '.rdpl-p{margin-left:auto;font-size:17px;font-weight:700;letter-spacing:-.3px;font-variant-numeric:tabular-nums}',
    '.rdpl-p small{font-size:11.5px;font-weight:500;color:#76766f;margin-left:2px}',
    '.rdpl-d{margin-top:4px;font-size:12.5px;line-height:17px;color:#5c5c57;max-width:290px}',
    '.rdpl-w{display:grid;grid-template-rows:0fr;transition:grid-template-rows .38s cubic-bezier(.32,.72,0,1)}',
    '.rdpl-w>div{overflow:hidden;min-height:0}',
    '.rdpl.why .rdpl-w{grid-template-rows:1fr}',
    '.rdpl-w p{margin:10px 0 0;padding:12px 14px;border-radius:16px;background:#f5f5f2;font-size:12.5px;line-height:18px;color:#2b2b28}',
    '.rdpl-l{list-style:none;margin:12px 0 0;padding:12px 0 0;border-top:1px solid #efefeb;display:grid;gap:9px}',
    '.rdpl-l li{display:flex;align-items:center;gap:10px;font-size:13px;line-height:17px;color:#1b1b19}',
    '.rdpl-l .ic{flex:none;width:17px;height:17px;color:#0b0b0b}',
    '.rdpl-l em{font-style:normal;font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:100px;background:#f1f1ee;color:#5c5c57}',
    '.rdpl-c{display:none;align-items:center;justify-content:center;gap:8px;width:100%;height:46px;margin-top:14px;border:0;border-radius:100px;background:#0b0b0b;color:#fff;font:700 14.5px var(--font);letter-spacing:-.2px;cursor:pointer}',
    '.rdpl-c svg{width:15px;height:15px}',
    '.rdpl-c:active{transform:scale(.98);opacity:.88}',
    '.rdpl-m{display:none;margin-top:8px;font-size:12px;color:#5c5c57}',
    '.rdpl-note{margin:2px 6px 0;font-size:11.5px;line-height:16px;color:var(--w45,rgba(255,255,255,.45));text-align:center}',
    'html[data-theme="light"] .rdpl-note{color:rgba(17,17,17,.5)}',
    /* hojas nuevas: fotos de más y vitrina llena */
    '.rdg{position:fixed;inset:0;z-index:430;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,0);transition:background .32s cubic-bezier(.32,.72,0,1);font-family:var(--font);color:#0b0b0b}',
    '.rdg.on{background:rgba(0,0,0,.42)}',
    '.rdg-c{width:calc(100% - 16px);max-width:560px;margin:0 8px 8px;max-height:calc(100dvh - 24px - env(safe-area-inset-top));overflow-y:auto;overscroll-behavior:contain;background:#fff;border-radius:36px;padding:12px 20px calc(18px + env(safe-area-inset-bottom));transform:translateY(105%);transition:transform .42s cubic-bezier(.32,.72,0,1)}',
    '.rdg.on .rdg-c{transform:none}',
    '.rdg-grab{width:38px;height:5px;border-radius:3px;background:#dcdcd8;margin:0 auto 18px}',
    '.rdg h3{margin:0 2px;font-size:22px;line-height:26px;font-weight:700;letter-spacing:-.6px}',
    '.rdg-s{margin:6px 2px 14px;font-size:13px;line-height:18px;color:#5c5c57}',
    '.rdg-k{display:flex;align-items:baseline;gap:8px;margin:0 2px 10px;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}',
    '.rdg-k span{font-weight:500;color:#76766f}',
    '.rdg-k.ok{color:#0b0b0b}',
    '.rdg-g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}',
    '@media(min-width:520px){.rdg-g{grid-template-columns:repeat(5,1fr)}}',
    '.rdg-t{position:relative;aspect-ratio:1;border-radius:14px;overflow:hidden;background:#efefeb;border:0;padding:0;cursor:pointer}',
    '.rdg-t img{width:100%;height:100%;object-fit:cover;display:block;transition:opacity .2s,filter .2s}',
    '.rdg-t b{position:absolute;left:6px;top:6px;font-size:10px;font-weight:700;padding:2px 6px;border-radius:100px;background:rgba(255,255,255,.92);color:#0b0b0b}',
    '.rdg-t i{position:absolute;inset:0;display:none;place-items:center;background:rgba(11,11,11,.45)}',
    '.rdg-t i svg{width:22px;height:22px;color:#fff}',
    '.rdg-t.off img{opacity:.35;filter:grayscale(1)}',
    '.rdg-t.off i{display:grid}',
    '.rdg-b{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:50px;margin-top:14px;border:0;border-radius:100px;background:#0b0b0b;color:#fff;font:700 15px var(--font);letter-spacing:-.2px;cursor:pointer}',
    '.rdg-b[disabled]{background:#e6e6e1;color:#9a9a94;cursor:default}',
    '.rdg-b2{display:block;width:100%;margin-top:8px;height:42px;border:0;background:none;color:#0b0b0b;font:600 13.5px var(--font);cursor:pointer;text-decoration:underline;text-underline-offset:3px}',
    '.rdg-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #f0f0ec}',
    '.rdg-row img{flex:none;width:56px;height:56px;border-radius:12px;object-fit:cover;background:#efefeb}',
    '.rdg-row div{flex:1;min-width:0}',
    '.rdg-row b{display:block;font-size:13.5px;line-height:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.rdg-row small{display:block;font-size:12px;color:#76766f;margin-top:2px}',
    '.rdg-row button{flex:none;height:32px;padding:0 12px;border-radius:100px;border:1px solid #e3e3de;background:#fff;color:#0b0b0b;font:700 12px var(--font);cursor:pointer}',
    '.rdg-row button.dk{background:#0b0b0b;border-color:#0b0b0b;color:#fff}',
    '.rdg-bar{height:6px;border-radius:3px;background:#efefeb;overflow:hidden;margin:0 2px 14px}',
    '.rdg-bar i{display:block;height:100%;background:#0b0b0b;border-radius:3px;transition:width .4s cubic-bezier(.32,.72,0,1)}'
  ].join('\n');
  (D.head || D.documentElement).appendChild(css);

  // ── hoja de planes ──
  function tipo() { try { return pendingVenderType === 'subasta' ? 'subasta' : 'particular'; } catch (e) { return 'particular'; } }
  function lista(t) { return t === 'subasta' ? SUBASTA : NIVELES; }
  function card(n, t, demo) {
    var precio = n.id === 'gratis' ? '<span class="rdpl-p">' + n.price + '</span>' : '<span class="rdpl-p">' + n.price + '<small> una vez</small></span>';
    return '<div class="plan-card rdpl' + (n.top ? ' top' : '') + '" id="plan-card-' + n.id + '" data-id="' + n.id + '">' +
      '<div class="rdpl-h"><span class="rdpl-n">' + esc(n.name) + '</span>' +
      '<button type="button" class="rdpl-i" data-why aria-label="¿Qué incluye ' + esc(n.name) + '?">' + ic('i') + '</button>' + precio + '</div>' +
      '<div class="rdpl-d">' + esc(n.desc) + '</div>' +
      '<div class="rdpl-w"><div><p>' + esc(n.why) + '</p></div></div>' +
      '<ul class="rdpl-l">' + n.perks.map(function (p) { return '<li>' + ic(p[0]) + '<span>' + esc(p[1]) + '</span>' + (p[2] ? '<em>' + esc(p[2]) + '</em>' : '') + '</li>'; }).join('') + '</ul>' +
      '<div class="rdpl-m" id="plan-msg-' + n.id + '"></div>' +
      '<button type="button" class="plan-cta rdpl-c" id="plan-cta-' + n.id + '" data-go>' + (n.id === 'gratis' ? (t === 'subasta' ? 'Subastar gratis' : 'Publicar gratis') : 'Continuar con ' + esc(n.name)) + ic('arrow') + '</button>' +
      '</div>';
  }
  var webOpen = null;
  function abrirPlanes(demo) {
    sync();
    window._pricingDemoMode = !!demo;
    if (!window._rdRenovar) window._rdPlanElegido = null;
    var t = tipo(), box = D.getElementById('pricing-plans'), sub = D.getElementById('pricing-subtitle');
    try { selectedPlanId = null; } catch (e) {}
    if (sub) sub.textContent = window._rdRenovar ? 'Renueva tu publicación. Vuelve al market después de la revisión.' : t === 'subasta' ? 'Subastar es gratis para quien vende.' : 'Elige cómo quieres publicar tu vehículo.';
    if (!box) return;
    if (webOpen) {
      webOpen(demo);
      if (sub) sub.textContent = window._rdRenovar ? 'Renueva tu publicación. Vuelve al market después de la revisión.' : t === 'subasta' ? 'Subastar es gratis para quien vende.' : 'Elige cómo quieres publicar tu vehículo.';
      lista(t).forEach(function (n) {
        var c = D.getElementById('plan-card-' + n.id); if (!c) return;
        c.querySelectorAll('.plan-perk').forEach(function (k, i) {
          var g = k.querySelector('svg'), p = n.perks[i];
          if (g && p) { var w = D.createElement('span'); w.innerHTML = ic(p[0]); g.replaceWith(w.firstChild); }
        });
        var inn = c.querySelector('.plan-perks-in');
        if (inn && n.why) { var q = D.createElement('p'); q.className = 'rdpl-why'; q.textContent = n.why; inn.insertBefore(q, inn.firstChild); }
        var b = D.getElementById('plan-cta-' + n.id);
        if (b && n.id !== 'gratis' && t !== 'subasta') b.textContent = 'continuar con ' + n.name;
      });
    } else {
      box.innerHTML = lista(t).map(function (n) { return card(n, t, demo); }).join('') + (t === 'subasta' ? '' : '<p class="rdpl-note">' + COMUN + '</p>');
      var sh = D.getElementById('pricing-sheet');
      if (sh) sh.classList.add('open');
      try { _syncPagosUrl(); } catch (e) {}
      try { _loadPricingBanner(); } catch (e) {}
    }
    if (window._rdRenovar) marcarRenovar();
  }
  D.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('#pricing-plans .rdpl');
    if (!c) return;
    var id = c.getAttribute('data-id'), t = tipo();
    if (e.target.closest('[data-why]')) {
      e.stopPropagation();
      c.classList.toggle('why');
      try { window._rdHapticNow && window._rdHapticNow('LIGHT'); } catch (_) {}
      return;
    }
    if (e.target.closest('[data-go]')) { e.stopPropagation(); confirmar(id, t); return; }
    elegir(id, t);
  });
  function elegir(id, t) {
    try { selectedPlanId = id; } catch (e) {}
    D.querySelectorAll('#pricing-plans .rdpl').forEach(function (x) {
      var on = x.getAttribute('data-id') === id;
      x.classList.toggle('selected', on);
      var b = x.querySelector('.rdpl-c'); if (b) b.style.display = on ? 'flex' : 'none';
      var m = x.querySelector('.rdpl-m'); if (m) m.style.display = 'none';
    });
    try { window._rdHapticNow && window._rdHapticNow('LIGHT'); } catch (_) {}
  }

  // ── confirmar: primero las fotos, después publicar o pagar ──
  function nFotos() { try { return (photoItems && photoItems.length) || (window._venderPhotos || []).length; } catch (e) { return (window._venderPhotos || []).length; } }
  async function confirmar(id, t) {
    var R = window._rdRenovar;
    if (R) {
      if (R.fotos > FOTOS[id]) { toast(NIVELES.filter(function (x) { return x.id === id; })[0].name + ' permite ' + FOTOS[id] + ' fotos y tu publicación tiene ' + R.fotos + '.'); return; }
      window._rdPlanElegido = id;
      try { closePricingSheet(); } catch (e) {}
      if (id === 'gratis') { await renovarYa(); return; }
      window._rdPagando = true;
      try { PLAN_PRICE[pendingVenderType] = PRECIO[id]; } catch (e) {}
      openCheckout();
      return;
    }
    var max = t === 'subasta' ? 0 : FOTOS[id];
    if (max && nFotos() > max) { fotosDeMas(id, max); return; }
    window._rdPlanElegido = t === 'subasta' ? null : id;
    if (id === 'gratis') {
      try { PAID_TYPES[pendingVenderType] = true; } catch (e) {}
      try { closePricingSheet(); } catch (e) {}
      await publishListing({ skipSplash: true, despues: function () { showRevisionScreen('free'); } });
      return;
    }
    try { closePricingSheet(); } catch (e) {}
    try { PLAN_PRICE[pendingVenderType] = PRECIO[id]; } catch (e) {}
    window._rdPlanElegido = id;
    openCheckout();
  }

  // fotos de más: tocas las que quitas (la portada no se puede quitar) o vuelves a los niveles
  function fotosDeMas(id, max) {
    var items;
    try { items = photoItems && photoItems.length ? photoItems.slice() : null; } catch (e) { items = null; }
    if (!items) items = (window._venderPhotos || []).map(function (f) { return { file: f }; });
    var n = items.length, off = {}, urls = [];
    var nivel = NIVELES.filter(function (x) { return x.id === id; })[0];
    var mejor = NIVELES.filter(function (x) { return FOTOS[x.id] >= n; })[0];
    var src = function (it) {
      if (it.src) return it.src;
      if (it.file) { var u = URL.createObjectURL(it.file); urls.push(u); return u; }
      return '';
    };
    var g = D.createElement('div');
    g.className = 'rdg';
    g.innerHTML = '<div class="rdg-c" role="dialog" aria-label="Fotos de más"><div class="rdg-grab"></div>' +
      '<h3>' + esc(nivel.name) + ' incluye hasta ' + max + ' fotos.</h3>' +
      '<p class="rdg-s">Subiste ' + n + '. Toca las que quieres quitar' + (mejor ? ', o pasa a ' + esc(mejor.name) + ' para dejarlas todas.' : '.') + '</p>' +
      '<div class="rdg-k" id="rdg-k"></div>' +
      '<div class="rdg-g">' + items.map(function (it, i) {
        return '<button type="button" class="rdg-t" data-i="' + i + '"' + (i === 0 ? ' disabled' : '') + '><img alt="" src="' + esc(src(it)) + '">' + (i === 0 ? '<b>portada</b>' : '') + '<i>' + ic('x') + '</i></button>';
      }).join('') + '</div>' +
      '<button type="button" class="rdg-b" id="rdg-ok" disabled></button>' +
      '<button type="button" class="rdg-b2" id="rdg-auto">Quitar las últimas ' + (n - max) + '</button>' +
      (mejor ? '<button type="button" class="rdg-b2" id="rdg-up">Pasar a ' + esc(mejor.name) + ' (' + mejor.price + ')</button>' : '') +
      '</div>';
    D.body.appendChild(g);
    var cerrar = function () { g.classList.remove('on'); setTimeout(function () { g.remove(); urls.forEach(function (u) { URL.revokeObjectURL(u); }); }, 360); };
    var pinta = function () {
      var quedan = n - Object.keys(off).length, falta = quedan - max, k = D.getElementById('rdg-k'), ok = D.getElementById('rdg-ok');
      k.className = 'rdg-k' + (falta <= 0 ? ' ok' : '');
      k.innerHTML = quedan + ' / ' + max + ' <span>' + (falta > 0 ? 'quita ' + falta + ' más' : 'listo') + '</span>';
      ok.disabled = falta > 0;
      ok.textContent = falta > 0 ? 'Quita ' + falta + ' foto' + (falta === 1 ? '' : 's') : 'Seguir con ' + quedan + ' fotos';
      g.querySelectorAll('.rdg-t').forEach(function (b) { b.classList.toggle('off', !!off[b.getAttribute('data-i')]); });
    };
    g.addEventListener('click', function (e) {
      if (e.target === g) { cerrar(); return; }
      var t = e.target.closest('.rdg-t');
      if (t && !t.disabled) { var i = t.getAttribute('data-i'); if (off[i]) delete off[i]; else off[i] = 1; pinta(); try { window._rdHapticNow && window._rdHapticNow('LIGHT'); } catch (_) {} return; }
      if (e.target.closest('#rdg-auto')) { off = {}; for (var j = max; j < n; j++) off[j] = 1; pinta(); return; }
      if (e.target.closest('#rdg-up')) { cerrar(); elegir(mejor.id, 'particular'); var c = D.getElementById('plan-card-' + mejor.id); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
      if (e.target.closest('#rdg-ok')) {
        var keep = items.filter(function (_, i) { return !off[i]; });
        try { photoItems = keep; } catch (er) {}
        try { _rdSyncVenderPhotos(); } catch (er) { window._venderPhotos = keep.map(function (x) { return x.file; }).filter(Boolean); }
        try { if (typeof renderPhotoGrid === 'function') renderPhotoGrid(); } catch (er) {}
        cerrar();
        confirmar(id, 'particular');
      }
    });
    pinta();
    requestAnimationFrame(function () { requestAnimationFrame(function () { g.classList.add('on'); }); });
  }

  // ── concesionarios: espacios de vitrina (sección 5) ──
  var VITRINAS = [
    { e: 10, d: 5, p: 29 }, { e: 20, d: 10, p: 53 }, { e: 55, d: 25, p: 135 }, { e: 110, d: 50, p: 249 }, { e: 180, d: 80, p: 379, mas: true }
  ];
  async function espacios() {
    var cid = (window.USER_STATE || (typeof USER_STATE !== 'undefined' ? USER_STATE : {})).concesionarioId;
    var sb = typeof _supa !== 'undefined' ? _supa : null;
    if (!cid || !sb) return null;
    var tam = 10;
    try { var r = await sb.from('concesionarios').select('espacios').eq('id', cid).maybeSingle(); if (!r.error && r.data && r.data.espacios) tam = r.data.espacios; } catch (e) {}
    var q = await sb.from('listings').select('id,titulo,marca,modelo,year,precio_usd,estado,listing_photos(url,orden)')
      .eq('concesionario_id', cid).in('estado', ['activa', 'pendiente', 'revision']).or('vendido.is.null,vendido.eq.false')
      .order('created_at', { ascending: true }).limit(400);
    if (q.error) return null;
    return { tam: tam, usados: q.data.length, autos: q.data };
  }
  function esDealer() {
    try { return pendingVenderType === 'consesionario' && (USER_STATE.role === 'consesionario' || USER_STATE.role === 'concesionario') && !(typeof isSuperAdmin === 'function' && isSuperAdmin()); } catch (e) { return false; }
  }
  function vitrinaLlena(st, seguir) {
    var g = D.createElement('div'), timer = 0;
    g.className = 'rdg';
    var foto = function (a) { var p = (a.listing_photos || []).slice().sort(function (x, y) { return x.orden - y.orden; })[0]; try { return p ? _tImg(p.url, { width: 160, quality: 70 }) : ''; } catch (e) { return p ? p.url : ''; } };
    var pinta = function (s) {
      var libre = s.usados < s.tam;
      g.innerHTML = '<div class="rdg-c" role="dialog" aria-label="Vitrina llena"><div class="rdg-grab"></div>' +
        '<h3>' + (libre ? 'Ya tienes un espacio libre.' : 'Tu vitrina está llena.') + '</h3>' +
        '<p class="rdg-s">' + (libre ? 'Puedes publicar tu siguiente vehículo.' : 'Usas ' + s.usados + ' de ' + s.tam + ' espacios. Marca como vendido o libera un espacio para publicar otro vehículo.') + '</p>' +
        '<div class="rdg-bar"><i style="width:' + Math.min(100, Math.round(s.usados / s.tam * 100)) + '%"></i></div>' +
        (libre ? '<button type="button" class="rdg-b" data-a="go">Publicar vehículo' + ic('arrow') + '</button>' :
          s.autos.map(function (a) {
            return '<div class="rdg-row"><img alt="" src="' + esc(foto(a)) + '"><div><b>' + esc(a.titulo || [a.year, a.marca, a.modelo].filter(Boolean).join(' ')) + '</b><small>' + (a.precio_usd && !LOCAL ? '$' + Number(a.precio_usd).toLocaleString('es-VE') : '') + (a.estado !== 'activa' ? ' · en revisión' : '') + '</small></div>' +
              '<button type="button" class="dk" data-a="sold" data-id="' + a.id + '">Vendido</button><button type="button" data-a="free" data-id="' + a.id + '">Liberar</button></div>';
          }).join('')) +
        '<button type="button" class="rdg-b2" data-a="x">' + (libre ? 'Ahora no' : 'Cerrar') + '</button></div>';
    };
    var cerrar = function () { clearInterval(timer); g.classList.remove('on'); setTimeout(function () { g.remove(); }, 360); };
    var vigila = function () {
      clearInterval(timer);
      var n = 0;
      timer = setInterval(function () {
        if (++n > 40 || !g.isConnected) { clearInterval(timer); return; }
        if (D.getElementById('confirm-delete-overlay')) return;
        espacios().then(function (s) { if (s && s.usados !== st.usados) { st = s; pinta(s); g.classList.add('on'); if (s.usados < s.tam) clearInterval(timer); } });
      }, 1500);
    };
    g.addEventListener('click', function (e) {
      if (e.target === g) { cerrar(); return; }
      var b = e.target.closest('[data-a]'); if (!b) return;
      var a = b.getAttribute('data-a'), id = b.getAttribute('data-id');
      if (a === 'x') return cerrar();
      if (a === 'go') { cerrar(); seguir(); return; }
      if (a === 'sold') { try { _marcarVendido(id); } catch (er) {} vigila(); return; }
      if (a === 'free') { try { confirmDeleteListing(id); } catch (er) {} vigila(); return; }
    });
    pinta(st);
    D.body.appendChild(g);
    requestAnimationFrame(function () { requestAnimationFrame(function () { g.classList.add('on'); }); });
  }
  function conEspacio(fn) {
    return function () {
      var self = this, args = arguments;
      if (!esDealer()) return fn.apply(self, args);
      espacios().then(function (s) {
        if (!s || s.usados < s.tam) return fn.apply(self, args);
        vitrinaLlena(s, function () { fn.apply(self, args); });
      }, function () { fn.apply(self, args); });
    };
  }

  // ── renovar una publicación vencida ──
  function toast(m) { try { showToast(m); } catch (e) {} }
  async function renovar(id) {
    var sb = typeof _supa !== 'undefined' ? _supa : null; if (!sb) return;
    var n = 0;
    try { var r = await sb.from('listing_photos').select('id', { count: 'exact', head: true }).eq('listing_id', id); n = r.count || 0; } catch (e) {}
    window._rdRenovar = { id: id, fotos: n };
    try { pendingVenderType = 'particular'; } catch (e) {}
    abrirPlanes(false);
    var sh = D.getElementById('pricing-sheet');
    // si cierra la hoja sin elegir, se sale del modo renovar
    var obs = new MutationObserver(function () {
      if (sh && !sh.classList.contains('open')) {
        setTimeout(function () { if (!window._rdPagando) window._rdRenovar = null; }, 400); obs.disconnect();
      }
    });
    if (sh) obs.observe(sh, { attributes: true, attributeFilter: ['class'] });
  }
  function marcarRenovar() {
    var R = window._rdRenovar;
    NIVELES.forEach(function (n) {
      if (R.fotos <= FOTOS[n.id]) return;
      var m = D.getElementById('plan-msg-' + n.id), c = D.getElementById('plan-card-' + n.id);
      if (c) c.style.opacity = '.55';
      if (m) { m.textContent = 'Tu publicación tiene ' + R.fotos + ' fotos. Este nivel permite ' + FOTOS[n.id] + '.'; m.style.display = 'block'; }
    });
  }
  async function renovarYa() {
    var R = window._rdRenovar; window._rdRenovar = null; window._rdPagando = false;
    if (!R) return false;
    var sb = typeof _supaWrite !== 'undefined' && _supaWrite ? _supaWrite : _supa;
    var r = await sb.from('listings').update({ plan: window._rdPlanElegido || 'gratis', plan_desde: null, publicada_hasta: null, destacado_hasta: null, estado: 'revision' }).eq('id', R.id);
    if (r.error) { toast('No se pudo renovar. Intenta de nuevo.'); return false; }
    toast('Publicación renovada. Vuelve al market cuando Ruedda la apruebe.');
    try { _loadMyListings(); } catch (e) {}
    return true;
  }
  // el pago de una renovación no crea otra publicación: reactiva la vencida
  function pubWrap(fn) {
    return async function (opts) {
      if (ECO && !window._rdRenovar) {
        var eq = eqLista(), ta = D.getElementById('desc-textarea');
        if (eq.length) window._rdEquipo = eq;
        if (ta && eq.length && ta.value.indexOf('Equipamiento:') < 0) ta.value = ta.value.trim() + '\n\nEquipamiento: ' + eq.join(', ') + '.';
      }
      if (!window._rdRenovar) {
        var t0 = Date.now(), res = await fn.apply(this, arguments);
        if (!insHooked) guardarDespues(t0);
        return res;
      }
      var ok = await renovarYa();
      if (ok && opts && typeof opts.despues === 'function') { try { opts.despues(); } catch (e) {} }
    };
  }
  // nivel y equipamiento quedan guardados en la publicación (si la base aún no tiene esas columnas, no pasa nada)
  var insHooked = false;
  function insWrap(fn) {
    return async function (tabla, payload) {
      var err = await fn.apply(this, arguments);
      if (err || !payload || !payload.id) return err;
      var up = {};
      if (tabla === 'listings' && !payload.concesionario_id && window._rdPlanElegido) up.plan = window._rdPlanElegido;
      if ((tabla === 'listings' || tabla === 'auctions') && window._rdEquipo && window._rdEquipo.length) up.equipamiento = window._rdEquipo;
      if (Object.keys(up).length) {
        try { var sb = typeof _supaWrite !== 'undefined' && _supaWrite ? _supaWrite : _supa; sb.from(tabla).update(up).eq('id', payload.id).then(function () {}, function () {}); } catch (e) {}
      }
      return err;
    };
  }
  function errWrap(fn) {
    return function (err) {
      var m = String((err && err.message) || err || '');
      if (m.indexOf('vitrina_llena') > -1) {
        espacios().then(function (s) { if (s) vitrinaLlena(s, function () { try { handlePublicar(); } catch (e) {} }); });
        return new Error('Tu vitrina está llena. Marca un vehículo como vendido o libera un espacio para publicar este.');
      }
      return fn.apply(this, arguments);
    };
  }

  // ── formulario clásico (Colombia y Canadá): sección de equipamiento ──
  var EQ = { aire: '', gas: '', extra: [] };
  var EQ_AIRE = [['si', 'Sí, funciona'], ['falla', 'Sí, no enfría'], ['no', 'No tiene']];
  var EQ_GAS = [['no', 'No'], ['gnv', 'Sí, GNV']];
  var EQ_EXTRA = ['Vidrios eléctricos', 'Cierre centralizado', 'Alarma', 'Bluetooth', 'Pantalla / CarPlay', 'Cámara de retroceso', 'Sensores de estacionamiento', 'Asientos de cuero', 'Techo solar', 'Rines de aleación', 'Bolsas de aire', 'Frenos ABS', 'Control de crucero', 'Encendido por botón', 'Llave de repuesto'];
  function eqLista() {
    var a = [];
    if (EQ.aire === 'si') a.push('Aire acondicionado'); else if (EQ.aire === 'falla') a.push('Aire acondicionado (no enfría)'); else if (EQ.aire === 'no') a.push('Sin aire acondicionado');
    if (EQ.gas === 'gnv') a.push('Gas GNV');
    return a.concat(EQ.extra);
  }
  function equipoClasico() {
    var ta = D.getElementById('desc-textarea');
    if (!ECO || !ta || D.getElementById('rdeq')) return;
    var grp = ta.closest('.form-group'); if (!grp) return;
    var st = D.createElement('style');
    st.textContent = '#rdeq .rdeq-c{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}#rdeq button{height:36px;padding:0 14px;border-radius:18px;border:1px solid var(--border,rgba(255,255,255,.1));background:var(--card,#111);color:var(--w70,rgba(255,255,255,.7));font:500 13px var(--font);cursor:pointer}#rdeq button.on{background:var(--white,#fff);color:var(--bg,#000);border-color:var(--white,#fff)}#rdeq small{display:block;font-size:11px;color:var(--muted,rgba(255,255,255,.45));margin:4px 0 6px}';
    D.head.appendChild(st);
    var g = D.createElement('div'); g.className = 'form-group'; g.id = 'rdeq';
    var fila = function (k, ops, multi) { return '<div class="rdeq-c" data-k="' + k + '"' + (multi ? ' data-m="1"' : '') + '>' + ops.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<button type="button" data-v="' + esc(v) + '">' + esc(t) + '</button>'; }).join('') + '</div>'; };
    g.innerHTML = '<label class="form-label">Equipamiento.</label><small>Aire acondicionado</small>' + fila('aire', EQ_AIRE) + '<small>¿Tiene gas?</small>' + fila('gas', EQ_GAS) + '<small>Equipamiento · puedes marcar varios</small>' + fila('extra', EQ_EXTRA, 1);
    grp.parentNode.insertBefore(g, grp);
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var row = b.parentNode, k = row.getAttribute('data-k'), v = b.getAttribute('data-v');
      if (row.getAttribute('data-m')) { var i = EQ.extra.indexOf(v); if (i > -1) EQ.extra.splice(i, 1); else EQ.extra.push(v); b.classList.toggle('on', i < 0); }
      else { EQ[k] = EQ[k] === v ? '' : v; row.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-v') === EQ[k]); }); }
      try { window._rdHapticNow && window._rdHapticNow('LIGHT'); } catch (_) {}
    });
  }
  // sin _rdInsertarSeguro (Colombia y Canadá): nivel y equipamiento se guardan después de publicar
  async function guardarDespues(t0) {
    var up = {};
    if (window._rdPlanElegido) up.plan = window._rdPlanElegido;
    if (window._rdEquipo && window._rdEquipo.length) up.equipamiento = window._rdEquipo;
    var sb = typeof _supa !== 'undefined' ? _supa : null, uid = (typeof USER_STATE !== 'undefined' && USER_STATE.id) || null;
    if (!Object.keys(up).length || !sb || !uid) return;
    var tabla = (typeof pendingVenderType !== 'undefined' && (pendingVenderType === 'subasta' || pendingVenderType === 'chocado')) ? 'auctions' : 'listings';
    if (tabla === 'auctions') delete up.plan;
    if (!Object.keys(up).length) return;
    try {
      var r = await sb.from(tabla).select('id').eq('user_id', uid).gte('created_at', new Date(t0 - 5000).toISOString()).order('created_at', { ascending: false }).limit(1);
      if (r.data && r.data[0]) await sb.from(tabla).update(up).eq('id', r.data[0].id);
    } catch (e) {}
  }

  function init() {
    sync();
    if (typeof window.openPricingSheet === 'function') { webOpen = window.openPricingSheet; window.openPricingSheet = abrirPlanes; }
    if (typeof window.confirmPlan === 'function') window.confirmPlan = function (id, t, e) { if (e) e.stopPropagation(); return confirmar(id, t || tipo()); };
    if (typeof window.openVenderForm === 'function') { var ovf = conEspacio(window.openVenderForm); window.openVenderForm = function () { window._rdRenovar = null; window._rdPagando = false; return ovf.apply(this, arguments); }; }
    if (typeof window.handlePublicar === 'function') window.handlePublicar = conEspacio(window.handlePublicar);
    if (typeof window.publishListing === 'function') window.publishListing = pubWrap(window.publishListing);
    if (typeof window._rdInsertarSeguro === 'function') { window._rdInsertarSeguro = insWrap(window._rdInsertarSeguro); insHooked = true; }
    equipoClasico();
    if (typeof window._rdPubErrorAmigable === 'function') window._rdPubErrorAmigable = errWrap(window._rdPubErrorAmigable);
  }
  window.RDPL = { pais: PAIS, local: LOCAL, precioTxt: precioTxt, renovar: renovar, niveles: NIVELES, subasta: SUBASTA, fotos: FOTOS, precio: PRECIO, vitrinas: VITRINAS, espacios: espacios };
  init();
})();
