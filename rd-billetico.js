/* ─────────────────────────────────────────────────────────────
   RUEDDA × BILLETICO · "hazlo tu meta"
   En favoritos, cada carro a la venta lleva el sello de Billetico. Al tocarlo,
   una hoja calcula cuánto apartar al mes (en $ y en Bs a tasa BCV) y abre
   Billetico con el carro: allá queda como meta con foto, fecha y cuota, y
   Billetico revisa el precio en Ruedda (si baja o si se vende, avisa).
   No toca renderFavoritos: decora las tarjetas después de que se pintan.
   ───────────────────────────────────────────────────────────── */
(function(){
  'use strict';
  if (window.__rdBilletico) return; window.__rdBilletico = true;

  var BILLETICO = 'https://billetico-finanzas.vercel.app/';
  var PLAZOS = [[6,'6 meses'],[12,'1 año'],[18,'18 meses'],[24,'2 años'],[36,'3 años']];
  var rate = 0;

  var css = [
    '.rd-bm-chip{position:absolute;left:8px;bottom:8px;z-index:3;display:flex;align-items:center;gap:6px;height:28px;padding:0 11px 0 4px;border-radius:14px;',
    'background:rgba(255,255,255,.94);color:#0b0b0b;font:600 11.5px/1 OpenSauceOne,-apple-system,sans-serif;letter-spacing:-.01em;border:0;cursor:pointer;',
    'box-shadow:0 6px 16px -6px rgba(0,0,0,.45);-webkit-tap-highlight-color:transparent;transition:transform .15s}',
    '.rd-bm-chip:active{transform:scale(.95)}',
    '.rd-bm-chip img{width:20px;height:20px;display:block}',
    '.rd-bm-ov{position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .25s}',
    '.rd-bm-ov.on{opacity:1}',
    '.rd-bm{width:100%;max-width:480px;max-height:92vh;overflow:auto;background:var(--card,#161616);color:var(--white,#fff);border-radius:26px 26px 0 0;',
    'padding:10px 20px calc(22px + env(safe-area-inset-bottom));transform:translateY(40px);transition:transform .35s cubic-bezier(.2,.8,.2,1);font-family:OpenSauceOne,-apple-system,sans-serif}',
    '.rd-bm-ov.on .rd-bm{transform:none}',
    '@media(min-width:760px){.rd-bm-ov{align-items:center}.rd-bm{border-radius:26px;padding-bottom:24px}}',
    '.rd-bm-grab{width:38px;height:4px;border-radius:2px;background:var(--muted2,#333);margin:0 auto 14px}',
    '.rd-bm-lock{display:flex;align-items:center;gap:9px;font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:var(--muted,#888)}',
    '.rd-bm-lock .f{height:15px;width:auto}.rd-bm-lock .b{height:19px;width:19px}.rd-bm-lock i{font-style:normal;letter-spacing:0;font-size:13px}',
    'html[data-theme="light"] .rd-bm-lock .f{filter:invert(1)}',
    '.rd-bm-ph{margin-top:14px;height:180px;border-radius:18px;overflow:hidden;background:var(--card2,#1e1e1e);position:relative}',
    '.rd-bm-ph img{width:100%;height:100%;object-fit:cover;display:block}',
    '.rd-bm h3{margin:14px 0 0;font-size:21px;font-weight:500;letter-spacing:-.03em;line-height:1.15}',
    '.rd-bm .pr{margin-top:4px;font-size:14px;color:var(--muted,#888)}.rd-bm .pr b{color:var(--white,#fff);font-weight:600}',
    '.rd-bm .q{margin:20px 0 9px;font-size:13px;font-weight:600}',
    '.rd-bm-pl{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;margin:0 -20px;padding:0 20px}.rd-bm-pl::-webkit-scrollbar{display:none}',
    '.rd-bm-pl button{flex-shrink:0;height:36px;padding:0 15px;border-radius:18px;border:1px solid var(--border,#2a2a2a);background:transparent;color:var(--white,#fff);font:500 13px OpenSauceOne,sans-serif;cursor:pointer}',
    '.rd-bm-pl button.on{background:var(--white,#fff);color:var(--bg,#000);border-color:var(--white,#fff)}',
    '.rd-bm-res{margin-top:14px;border:1px solid var(--border,#2a2a2a);border-radius:18px;padding:16px 18px}',
    '.rd-bm-res small{display:block;font-size:12px;color:var(--muted,#888)}',
    '.rd-bm-res .m{margin-top:4px;font-size:34px;font-weight:300;letter-spacing:-.045em;line-height:1}',
    '.rd-bm-res .s{margin-top:6px;font-size:12.5px;color:var(--muted,#888)}',
    '.rd-bm-road{position:relative;height:30px;margin-top:14px}',
    '.rd-bm-road:before{content:"";position:absolute;left:0;right:0;top:50%;height:2px;margin-top:-1px;background:repeating-linear-gradient(90deg,var(--muted2,#333) 0 8px,transparent 8px 15px)}',
    '.rd-bm-road .c{position:absolute;left:0;top:50%;width:28px;height:28px;margin-top:-14px;border-radius:50%;background:#03E3AB;display:grid;place-items:center;animation:rdBmGo 2.4s cubic-bezier(.45,0,.2,1) .3s both}',
    '.rd-bm-road .c svg{width:16px;height:16px}',
    '.rd-bm-road .f{position:absolute;right:0;top:50%;height:20px;margin-top:-10px}',
    'html[data-theme="light"] .rd-bm-road .f{filter:invert(1)}',
    '@keyframes rdBmGo{0%{left:0}100%{left:calc(100% - 64px)}}',
    '.rd-bm-go{margin-top:18px;width:100%;height:52px;border-radius:26px;border:0;background:#03E3AB;color:#02251c;font:600 15px OpenSauceOne,sans-serif;display:flex;align-items:center;justify-content:center;gap:9px;cursor:pointer}',
    '.rd-bm-go img{width:22px;height:22px}',
    '.rd-bm-nt{margin:12px 4px 0;text-align:center;font-size:11.5px;line-height:1.5;color:var(--muted,#888)}',
    '.rd-bm-pop{display:flex;align-items:center;gap:10px;width:100%;margin-top:10px;padding:10px 12px;border-radius:6px;border:1px solid #e3e3e0;background:#f6f6f4;color:#0b0b0b;font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.rd-bm-pop img{width:30px;height:30px;flex:0 0 30px}',
    '.rd-bm-pop b{display:block;font-size:14px;font-weight:800;letter-spacing:-.01em}',
    '.rd-bm-pop small{display:block;margin-top:2px;font-size:12px;color:#666}',
    '.rd-bm-pop i{margin-left:auto;font-style:normal;font-size:18px;color:#999}',
    '.rd-bm-pill{position:fixed;left:50%;bottom:calc(92px + env(safe-area-inset-bottom));z-index:99980;transform:translate(-50%,20px);opacity:0;transition:opacity .25s,transform .3s cubic-bezier(.2,.8,.2,1);',
    'display:flex;align-items:center;gap:9px;height:46px;padding:0 18px 0 8px;border-radius:23px;border:0;background:#fff;color:#0b0b0b;font:700 13.5px OpenSauceOne,-apple-system,sans-serif;white-space:nowrap;box-shadow:0 14px 36px -10px rgba(0,0,0,.5);cursor:pointer}',
    '.rd-bm-pill.on{opacity:1;transform:translate(-50%,0)}',
    '.rd-bm-pill img{width:30px;height:30px}',
    '.rd-bm-x{display:block;margin:6px auto 0;background:none;border:0;color:var(--muted,#888);font:500 13px OpenSauceOne,sans-serif;padding:8px;cursor:pointer}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function money(n){ return '$' + Math.round(n).toLocaleString('es-VE'); }
  function bs(n){ return 'Bs ' + Math.round(n).toLocaleString('es-VE'); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
  function getRate(){
    try { if (typeof bcvRate !== 'undefined' && bcvRate > 0) { rate = bcvRate; return Promise.resolve(rate); } } catch (e) {}
    if (rate) return Promise.resolve(rate);
    return fetch('https://ve.dolarapi.com/v1/dolares/oficial').then(function(r){ return r.json(); })
      .then(function(d){ rate = Number(d && d.promedio) || 0; return rate; }).catch(function(){ return 0; });
  }
  function listing(id){
    try { return (typeof MARKET_LISTINGS !== 'undefined' ? MARKET_LISTINGS : []).find(function(x){ return String(x.id) === String(id); }) || null; } catch (e) { return null; }
  }
  function abrirExterno(url){
    try { var B = window._rdCapPlugin && window._rdCapPlugin('Browser'); if (B && B.open) { B.open({ url: url }); return; } } catch (e) {}
    var w = window.open(url, '_blank', 'noopener'); if (!w) location.href = url;
  }

  var CAR = '<svg viewBox="0 0 24 24" fill="none" stroke="#02251c" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16V12l1.8-4.6A2 2 0 0 1 8.7 6h6.6a2 2 0 0 1 1.9 1.4L19 12v4M5 16h14M5 16v2.5M19 16v2.5M4 12h16"/></svg>';

  function hoja(l){
    var titulo = ((l.year || '') + ' ' + (l.marca || '') + ' ' + (l.modelo || '')).trim() || l.title || 'Vehículo';
    var precio = Number(l.precio_usd || l.price || 0);
    var foto = (l.photoUrls && l.photoUrls[0]) || '';
    var ciudad = l.ciudad || l.location || '';
    var meses = 12;
    var ov = document.createElement('div'); ov.className = 'rd-bm-ov';
    ov.innerHTML = '<div class="rd-bm" role="dialog" aria-label="Hazlo tu meta en Billetico"><div class="rd-bm-grab"></div>' +
      '<div class="rd-bm-lock"><img class="f" src="/assets/ruedda-iso-blanco.png" alt="ruedda"><i>×</i><img class="b" src="/assets/billetico-mark.png" alt="billetico">meta</div>' +
      (foto ? '<div class="rd-bm-ph"><img src="' + esc(foto) + '" alt=""></div>' : '') +
      '<h3>' + esc(titulo) + '</h3><div class="pr"><b>' + money(precio) + '</b>' + (ciudad ? ' · ' + esc(String(ciudad).toLowerCase()) : '') + '</div>' +
      '<div class="q">¿Para cuándo lo quieres?</div><div class="rd-bm-pl">' +
        PLAZOS.map(function(p){ return '<button type="button" data-m="' + p[0] + '"' + (p[0] === meses ? ' class="on"' : '') + '>' + p[1] + '</button>'; }).join('') + '</div>' +
      '<div class="rd-bm-res"><small>Aparta cada mes</small><div class="m" id="rdBmM"></div><div class="s" id="rdBmS"></div>' +
        '<div class="rd-bm-road"><span class="c">' + CAR + '</span><img class="f" src="/assets/ruedda-iso-blanco.png" alt=""></div></div>' +
      '<button type="button" class="rd-bm-go" id="rdBmGo"><img src="/assets/billetico-mark.png" alt="">Guardar como meta en Billetico</button>' +
      '<p class="rd-bm-nt">Billetico te dice cuánto apartar y te avisa si este carro baja de precio o se vende. Tus finanzas se quedan en tu teléfono.</p>' +
      '<button type="button" class="rd-bm-x" data-x>Ahora no</button></div>';
    document.body.appendChild(ov);
    requestAnimationFrame(function(){ ov.classList.add('on'); });
    function pintar(){
      var m = precio / meses;
      ov.querySelector('#rdBmM').textContent = money(m);
      ov.querySelector('#rdBmS').textContent = (rate ? '≈ ' + bs(m * rate) + ' a tasa BCV · ' : '') + money(precio / (meses * 4.345)) + ' por semana';
    }
    function cerrar(){ ov.classList.remove('on'); setTimeout(function(){ ov.remove(); }, 260); }
    pintar(); getRate().then(pintar);
    ov.addEventListener('click', function(e){
      if (e.target === ov || e.target.closest('[data-x]')) return cerrar();
      var b = e.target.closest('[data-m]');
      if (b) { meses = Number(b.dataset.m); ov.querySelectorAll('[data-m]').forEach(function(x){ x.classList.toggle('on', x === b); }); pintar(); return; }
      if (e.target.closest('#rdBmGo')) {
        var q = new URLSearchParams({ ruedda: String(l.id), m: String(meses), t: titulo, p: String(precio) });
        if (foto) q.set('f', foto); if (ciudad) q.set('c', ciudad);
        try { if (typeof _rdTrack === 'function') _rdTrack('billetico_meta', { id: l.id, meses: meses }); } catch (er) {}
        abrirExterno(BILLETICO + '#' + q.toString());
        cerrar();
      }
    });
  }
  window.rdBilleticoMeta = function(id){ var l = listing(id); if (l) hoja(l); };

  /* sello en cada carro a la venta dentro de favoritos */
  function decorar(){
    var box = document.getElementById('favoritos-content'); if (!box) return;
    box.querySelectorAll('.fav-thumb-card[onclick*="openMarketDetail"]').forEach(function(card){
      if (card.querySelector('.rd-bm-chip')) return;
      var m = /openMarketDetail\('([^']+)'/.exec(card.getAttribute('onclick') || ''); if (!m) return;
      var l = listing(m[1]); if (!l || !(Number(l.precio_usd || l.price) > 0)) return;
      var img = card.querySelector('.fav-thumb-img'); if (!img) return;
      var chip = document.createElement('button'); chip.type = 'button'; chip.className = 'rd-bm-chip';
      chip.setAttribute('aria-label', 'Hazlo tu meta en Billetico');
      chip.innerHTML = '<img src="/assets/billetico-mark.png" alt="">hazlo tu meta';
      chip.addEventListener('click', function(e){ e.stopPropagation(); e.preventDefault(); hoja(l); });
      img.appendChild(chip);
    });
  }
  function enganchar(){
    var box = document.getElementById('favoritos-content');
    if (!box) return setTimeout(enganchar, 600);
    new MutationObserver(decorar).observe(box, { childList: true, subtree: true });
    decorar();
  }

  /* al tocar el corazón de un carro: la opción de Billetico aparece en el aviso de "guardado" */
  function ofrecer(id){
    var l = listing(id); if (!l || !(Number(l.precio_usd || l.price) > 0)) return;
    var pops = document.querySelectorAll('.rdp:not(.out)'), pop = null;
    for (var i = pops.length - 1; i >= 0; i--) if (/guardado/i.test(pops[i].textContent) && pops[i].querySelector('.rdp-btn[data-a="fav"]')) { pop = pops[i]; break; }
    var m = precio12(l);
    if (pop && !pop.querySelector('.rd-bm-pop')) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'rd-bm-pop';
      b.innerHTML = '<img src="/assets/billetico-mark.png" alt=""><span><b>Hazlo tu meta en Billetico</b><small>' + money(m) + ' al mes y lo tienes en 1 año</small></span><i>›</i>';
      b.addEventListener('click', function(e){ e.stopPropagation(); var x = pop.querySelector('.rdp-x'); if (x) x.click(); hoja(l); });
      pop.querySelector('.rdp-btn[data-a="fav"]').insertAdjacentElement('afterend', b);
      return;
    }
    var old = document.querySelector('.rd-bm-pill'); if (old) old.remove();
    var p = document.createElement('button'); p.type = 'button'; p.className = 'rd-bm-pill';
    p.innerHTML = '<img src="/assets/billetico-mark.png" alt="">Hazlo tu meta · ' + money(m) + '/mes';
    document.body.appendChild(p);
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ p.classList.add('on'); }); });
    var t = setTimeout(quitar, 6000);
    function quitar(){ clearTimeout(t); p.classList.remove('on'); setTimeout(function(){ p.remove(); }, 300); }
    p.addEventListener('click', function(){ quitar(); hoja(l); });
  }
  function precio12(l){ return Number(l.precio_usd || l.price || 0) / 12; }
  function envolver(){
    if (typeof window._persistFav !== 'function') return setTimeout(envolver, 500);
    if (window._persistFav.__bm) return;
    var orig = window._persistFav;
    var w = function(key, add){
      var r = orig.apply(this, arguments);
      try { if (add && /^mkt-/.test(String(key))) { var id = String(key).slice(4); setTimeout(function(){ ofrecer(id); }, 120); } } catch (e) {}
      return r;
    };
    w.__bm = true; window._persistFav = w;
  }
  envolver();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enganchar); else enganchar();
})();
