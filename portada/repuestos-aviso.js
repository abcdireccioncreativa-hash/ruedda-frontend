/* Karrera · tarjeta deslizante de Karrera Repuestos en la portada (computadora y teléfono).
   Entra desde la derecha con las piezas pasando una tras otra. La × la esconde 7 días.
   Para apagarla: ACTIVA = false. Imagen: repuestos-piezas.avif (.webp de respaldo), 6 piezas de 320 px. */
(function () {
  var ACTIVA = true, KEY = 'kr_rep_x', d = document, N = 6;
  try {
    if (!ACTIVA || window.top !== window || !window.__RD_KARRERA) return;
    if (window.Capacitor && (!window.Capacitor.isNativePlatform || window.Capacitor.isNativePlatform())) return;
    if (Date.now() - (+localStorage.getItem(KEY) || 0) < 7 * 864e5) return;
  } catch (e) {}
  var movil = d.querySelector('.hero-c'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

  function css() {
    var paso = '';
    for (var i = 0; i < N; i++) paso += (i * 100 / N).toFixed(2) + '%,' + ((i + .58) * 100 / N).toFixed(2) + '%{transform:translate3d(calc(var(--p)*-' + i + '),0,0)}';
    return '.kra{--c:184px;--p:250px;position:fixed;right:24px;bottom:24px;z-index:255;width:348px;font-family:inherit;letter-spacing:-.02em;-webkit-font-smoothing:antialiased;transition:bottom .7s cubic-bezier(.16,1,.3,1),right .7s cubic-bezier(.16,1,.3,1)}' +
      '.kra *{box-sizing:border-box;margin:0}' +
      '.kra-c{position:relative;background:#fff;color:#000;border-radius:16px;padding:8px;box-shadow:0 1px 2px rgba(0,0,0,.12),0 28px 70px -12px rgba(0,0,0,.5);transform:translate3d(calc(100% + var(--f,80px)),0,0);transition:transform .95s cubic-bezier(.16,1,.3,1);touch-action:pan-y}' +
      '.kra.in .kra-c{transform:none}.kra.out .kra-c{transform:translate3d(calc(100% + var(--f,80px)),0,0);transition:transform .45s cubic-bezier(.7,0,.84,0)}' +
      '.kra-v{position:relative;height:136px;border-radius:10px;background:#37A4FE}' +
      '.kra-w{position:absolute;left:0;right:0;bottom:0;height:calc(var(--c) + 6px);overflow:hidden;-webkit-mask:linear-gradient(90deg,transparent 0,#000 20%,#000 80%,transparent);mask:linear-gradient(90deg,transparent 0,#000 20%,#000 80%,transparent)}' +
      '.kra-w div{position:absolute;bottom:6px;left:calc(50% - var(--p)*' + (N - .5) + ');display:flex;will-change:transform}.kra-w i{flex:0 0 var(--p);height:var(--c);background:var(--t) 0 0/calc(var(--c)*' + N + ') var(--c) no-repeat;background-origin:content-box;background-clip:content-box;padding:0 calc((var(--p) - var(--c))/2)}' +
      '.kra.in .kra-w div{animation:kra-e 1.7s cubic-bezier(.1,.75,.15,1) both,kra-p ' + N * 1.7 + 's 2.4s cubic-bezier(.75,0,.15,1) infinite}' +
      '@keyframes kra-e{from{transform:translate3d(calc(var(--p)*' + (N - 1) + '),0,0)}to{transform:none}}' +
      '@keyframes kra-p{' + paso + '100%{transform:translate3d(calc(var(--p)*-' + N + '),0,0)}}' +
      '.kra-b{padding:16px 10px 8px}.kra-k{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:500;color:#6b6c69}.kra-k b{font-weight:700;color:#000;background:#e3f2ff;border-radius:6px;padding:4px 8px;font-size:12px;line-height:1}' +
      '.kra h2{margin:11px 0 0;font-size:27px;line-height:1;font-weight:700;letter-spacing:-.055em}.kra p{margin:7px 0 0;font-size:14.5px;line-height:1.4;color:#6b6c69}' +
      '.kra-a{display:flex;align-items:center;justify-content:center;gap:8px;height:48px;margin-top:15px;border-radius:9px;background:#000;color:#fff;font-size:15.5px;font-weight:700;text-decoration:none}.kra-a::after{content:"";position:absolute;inset:0;border-radius:16px}.kra-a span{transition:transform .25s cubic-bezier(.16,1,.3,1)}' +
      '.kra-a:focus-visible::after,.kra-x:focus-visible{outline:3px solid #37A4FE;outline-offset:2px}' +
      '.kra-x{position:absolute;right:14px;top:14px;z-index:2;width:30px;height:30px;display:grid;place-items:center;border:0;padding:0;border-radius:50%;background:rgba(0,0,0,.22);color:#fff;cursor:pointer}.kra-x::before{content:"";position:absolute;inset:-7px}.kra-x svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round}' +
      '@media (hover:hover){.kra-c:hover .kra-a span{transform:translateX(4px)}.kra-x:hover{background:rgba(0,0,0,.45)}}' +
      /* teléfono: horizontal, sobre el título, dentro de la foto (nada fijo: Safari no tiñe la barra) */
      '.kra.m{--c:114px;--p:150px;position:relative;right:auto;bottom:auto;width:100%;max-width:440px;margin-bottom:26px}.kra.m .kra-c{display:grid;grid-template-columns:118px 1fr;border-radius:15px}.kra.m .kra-v{height:auto;min-height:104px}.kra.m .kra-w{-webkit-mask:linear-gradient(90deg,transparent 0,#000 5%,#000 95%,transparent);mask:linear-gradient(90deg,transparent 0,#000 5%,#000 95%,transparent)}' +
      '.kra.m .kra-b{padding:5px 4px 4px 14px}.kra.m .kra-k{font-size:12px;padding-right:32px;white-space:nowrap}.kra.m .kra-k b{font-size:11.5px;padding:3px 7px}.kra.m h2{font-size:22px;margin-top:8px}.kra.m p{display:none}.kra.m .kra-a{height:auto;margin-top:11px;background:none;color:#000;justify-content:flex-start;font-size:14.5px}.kra.m .kra-x{right:9px;top:9px;width:26px;height:26px;background:#f0f0ec;color:#000}' +
      '@media (max-width:359px){.kra.m .kra-k b{display:none}.kra.m h2{font-size:21px}}' +
      '@media (prefers-reduced-motion:reduce){.kra,.kra-c,.kra.out .kra-c{transition:none}.kra.in .kra-w div{animation:none}}';
  }

  function monta(img) {
    if (movil && innerHeight < 560) return;
    var piezas = ''; for (var i = 1 - N; i <= N; i++) piezas += '<i style="background-position-x:calc(var(--c)*-' + (i + N) % N + ')"></i>';
    var st = d.createElement('style'), el = d.createElement('aside'), reloj; st.textContent = css(); d.head.appendChild(st);
    el.className = 'kra' + (movil ? ' m' : ''); el.setAttribute('aria-label', 'Karrera Repuestos'); el.style.setProperty('--t', 'url(' + img + ')');
    el.innerHTML = '<div class="kra-c"><div class="kra-v" aria-hidden="true"><div class="kra-w"><div>' + piezas + '</div></div></div><div class="kra-b"><div class="kra-k"><b>Nuevo</b>Karrera Repuestos</div>' +
      '<h2>¿necesitas repuestos?</h2><p>Búscalos por pieza, marca o número de parte.</p><a class="kra-a" href="/repuestos/">Buscar mi pieza <span aria-hidden="true">→</span></a></div>' +
      '<button class="kra-x" type="button" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div>';
    var c = el.firstChild, cuenta = false, mio = false;
    function cierra() {
      try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
      if (mio) { window._rdNoSignup = false; setTimeout(function () { if (!cuenta && window._rdPopupsNow && scrollY < innerHeight * .3) window._rdPopupsNow(); }, 4000); }
      clearInterval(reloj); removeEventListener('scroll', baja); c.style.transform = c.style.transition = ''; el.classList.remove('in'); el.classList.add('out');
      setTimeout(function () { el.remove(); st.remove(); }, quieto ? 0 : 480);
    }
    el.querySelector('.kra-x').onclick = cierra;
    /* con el dedo: se desliza a la derecha y se va */
    var x0 = null, dx = 0;
    c.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; dx = 0; }, { passive: true });
    c.addEventListener('touchmove', function (e) { if (x0 === null) return; dx = Math.max(0, e.touches[0].clientX - x0); if (dx > 6) { c.style.transition = 'none'; c.style.transform = 'translate3d(' + dx + 'px,0,0)'; } }, { passive: true });
    c.addEventListener('touchend', function () { x0 = null; if (dx > 90) { void c.offsetWidth; cierra(); } else c.style.transform = c.style.transition = ''; });
    function baja() { el.classList.toggle('in', scrollY < innerHeight * .3); }
    /* computadora: si hay otro aviso en esa esquina (cookies, crear cuenta, subasta en vivo) se apoya encima;
       si no cabe, se pone a su izquierda; si tampoco, espera a que lo cierren */
    function lugar() {
      var arriba = 24, lado = 24, hay = false, w = d.documentElement.clientWidth;
      [].forEach.call(d.querySelectorAll('.rdp.in,#lh-badge:not([hidden])'), function (o) {
        if (/^crear|cuenta|rdp-qr/i.test((o.getAttribute('aria-label') || '') + o.className)) cuenta = true;
        var r = o.getBoundingClientRect(); if (!r.height) return;
        hay = true; arriba = Math.max(arriba, innerHeight - r.top - (o.id === 'lh-badge' ? scrollY : 0) + 62); lado = Math.max(lado, w - r.left + 16);
      });
      var a = hay && innerHeight - arriba - el.offsetHeight > 110;
      el.style.setProperty('--f', (hay && !a ? lado : 24) + 40 + 'px');
      el.style.bottom = (a ? arriba : 24) + 'px'; el.style.right = (hay && !a ? lado : 24) + 'px';
      return !hay || a || w - lado - el.offsetWidth > 570;
    }
    if (movil) movil.insertBefore(el, movil.firstChild); else d.body.appendChild(el);
    if (movil) { void c.offsetWidth; el.classList.add('in'); return; }
    var dentro = false;
    (function tic() {
      var cabe = lugar();
      if (cabe && !dentro) { dentro = true; if (!window._rdNoSignup) mio = window._rdNoSignup = true; /* crear cuenta y el QR esperan a que cierren esta */ void c.offsetWidth; baja(); addEventListener('scroll', baja, { passive: true }); }
      else if (!cabe && dentro) { dentro = false; removeEventListener('scroll', baja); el.classList.remove('in'); }
      if (!reloj) reloj = setInterval(tic, 400);
    })();
  }
  function carga(ext) {
    var i = new Image(); i.src = '/portada/repuestos-piezas.' + ext + '?v=1';
    (i.decode ? i.decode() : new Promise(function (ok, no) { i.onload = ok; i.onerror = no; })).then(function () { monta(i.src); }, function () { if (ext === 'avif') carga('webp'); });
  }
  function listo() { setTimeout(function () { carga('avif'); }, movil ? 1500 : 2300); }
  if (d.readyState === 'complete') listo(); else addEventListener('load', listo);
})();
