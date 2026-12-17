/* Aviso "Ya volvemos" en el home del market (web móvil y escritorio), con foto. No va en la portada.
   Solo sale si la base de datos no responde: cuando Supabase vuelva, deja de salir solo.
   Para apagarlo a mano: ACTIVO = false. Para verlo siempre: ?volvemos=1 */
(function () {
  var ACTIVO = true;
  var prueba = /[?&]volvemos=1\b/.test(location.search);
  if (!ACTIVO && !prueba) return;
  if (window.top !== window || !window.HTMLDialogElement || document.getElementById('rd-volv')) return;
  var C = window.Capacitor;
  if (C && C.isNativePlatform && C.isNativePlatform()) return;
  // solo al entrar al home: ni fichas, ni subastas, ni otras secciones
  if (!/^\/(market\/?|index\.html|desktop\.html)?$/.test(location.pathname) || /[?&](market|auction|listing|perfil|u)=/.test(location.search)) return;
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx0b2RzZWd6YmJkY2F1YmxrZ3RwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3MjIwOTgsImV4cCI6MjA5NTI5ODA5OH0.WXbnE5_XfNwwVUtDGSWa6Voetcflcl7m2vDOpEofs_w';

  function caida() {
    if (prueba) return Promise.resolve(true);
    if (navigator.onLine === false) return Promise.resolve(false); // sin internet el problema es otro
    var ab = new AbortController(), t = setTimeout(function () { ab.abort(); }, 9000);
    return fetch('https://ltodsegzbbdcaublkgtp.supabase.co/auth/v1/health', { headers: { apikey: KEY }, signal: ab.signal, cache: 'no-store' })
      .then(function (r) { return r.status >= 500; }, function () { return navigator.onLine !== false; })
      .then(function (x) { clearTimeout(t); return x; });
  }

  var CSS =
    '#rd-volv{position:fixed;inset:0;margin:auto;width:min(400px,calc(100vw - 40px));height:fit-content;max-height:calc(100dvh - 48px);padding:0;border:0;border-radius:24px;overflow:hidden auto;overscroll-behavior:contain;background:#0b0b0c;color:#fff;font-family:OpenSauceOne,"Open Sauce One",-apple-system,system-ui,sans-serif;text-align:left;-webkit-font-smoothing:antialiased}' +
    '#rd-volv *{box-sizing:border-box;margin:0}' +
    '#rd-volv:focus{outline:none}' +
    '#rd-volv::backdrop{background:rgba(0,0,0,.6);animation:rdvF .25s both}' +
    '#rd-volv[open]{animation:rdvS .5s cubic-bezier(.16,1,.3,1) both}' +
    '#rd-volv .f{position:relative;aspect-ratio:940/603;overflow:hidden}' +
    '#rd-volv .f img{display:block;width:100%;height:100%;object-fit:cover;animation:rdvZ 2.4s cubic-bezier(.16,1,.3,1) both}' +
    '#rd-volv .f:after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:38%;background:linear-gradient(#0b0b0c00,#0b0b0c)}' +
    '#rd-volv .t{position:relative;padding:8px 26px 26px}' +
    '#rd-volv .l{display:block;width:auto;height:20px;margin-bottom:22px}' +
    '#rd-volv h2{font-size:34px;line-height:1.05;font-weight:500;letter-spacing:-.045em;color:#fff}' +
    '#rd-volv p{margin-top:12px;font-size:15px;line-height:1.5;color:rgba(255,255,255,.7)}' +
    '#rd-volv button{display:block;width:100%;height:50px;margin-top:24px;border:0;border-radius:999px;background:#fff;color:#000;font:500 15px/1 inherit;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#rd-volv button:active{opacity:.85}' +
    '#rd-volv button:focus-visible{outline:2px solid #fff;outline-offset:3px}' +
    '@keyframes rdvS{from{opacity:0;transform:translateY(40px)}}@keyframes rdvF{from{opacity:0}}@keyframes rdvZ{from{transform:scale(1.08)}}' +
    '@media (prefers-reduced-motion:reduce){#rd-volv[open]{animation:rdvF .25s both}#rd-volv .f img{animation:none}}';

  function abrir() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var d = document.createElement('dialog');
    d.id = 'rd-volv'; d.tabIndex = -1; d.setAttribute('aria-labelledby', 'rd-volv-t'); d.setAttribute('data-rd-raw', '');
    d.innerHTML = '<div class="f"><img alt="Tres carros al atardecer frente al Ávila" width="940" height="603" src="/assets/volvemos/avila.webp"></div>' +
      '<div class="t"><img class="l" alt="Karrera" src="/assets/karrera/logo.webp">' +
      '<h2 id="rd-volv-t">Ya volvemos.</h2>' +
      '<p>Estamos haciendo ajustes en Karrera. Por ahora es posible que no veas vehículos ni subastas.</p>' +
      '<button type="button">Entendido</button></div>';
    var foto = d.querySelector('.f img'), html = document.documentElement, antes = html.style.overflow;
    d.querySelector('button').addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () { html.style.overflow = antes; d.remove(); st.remove(); });
    document.body.appendChild(d);
    // espera la foto para que no entre vacío
    (foto.decode ? foto.decode() : Promise.resolve()).catch(function () {}).then(function () { html.style.overflow = 'hidden'; d.showModal(); d.focus(); });
  }

  // el splash y la bienvenida van primero
  function tapado(id) {
    var e = document.getElementById(id); if (!e) return false;
    var c = getComputedStyle(e);
    return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > .05;
  }
  function esperar() {
    if (document.readyState === 'loading' || tapado('boot-splash') || tapado('rd-intro')) return setTimeout(esperar, 250);
    setTimeout(abrir, 350);
  }
  caida().then(function (si) { if (si) esperar(); });
})();
