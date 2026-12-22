/* Ruedda · EL BOTÓN ROJO (rebrand a Karrera).
   Control → "El botón rojo" escribe app_settings.brand_karrera = {"active":true|false}.
   Encendido: todo lo visible dice Karrera (textos, títulos, logos, wordmarks, splash) en la app,
   la web móvil, escritorio, Repuestos y Mini Rueddas, sin actualizar la app. No toca URLs,
   correos, @usuarios ni código: solo lo que la gente ve. Apagado: recarga y todo vuelve a Ruedda.
   Sin fila en app_settings = apagado. Prueba en una pestaña: ?brand=karrera / ?brand=ruedda
   (dura lo que dura la pestaña). En escritorio (desktop.html y la portada) Karrera va fijo: window.__RD_KARRERA_FIJO. El arranque sin parpadeo lo hace un snippet en el <head>
   de cada página (lee localStorage rd_brand_k antes del primer pintado). */
(function () {
  if (window.__rdKarreraJs) return;
  window.__rdKarreraJs = true;
  var KEY = 'brand_karrera', CACHE = 'rd_brand_k', FORCE = 'rd_brand_force';
  var SB = 'https://ltodsegzbbdcaublkgtp.supabase.co/rest/v1/app_settings?select=value&key=eq.' + KEY;
  var ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx0b2RzZWd6YmJkY2F1YmxrZ3RwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3MjIwOTgsImV4cCI6MjA5NTI5ODA5OH0.WXbnE5_XfNwwVUtDGSWa6Voetcflcl7m2vDOpEofs_w';
  var LOGO_W = '/assets/karrera/logo-blanco.png', LOGO_N = '/assets/karrera/wordmark-negro.png', LOGO_P = '/assets/karrera/logo.webp';
  var root = document.documentElement;

  var force = '';
  try {
    var q = /[?&]brand=(karrera|ruedda)\b/.exec(location.search);
    if (q) sessionStorage.setItem(FORCE, q[1]);
    force = sessionStorage.getItem(FORCE) || '';
  } catch (e) {}
  var cached = false;
  try { cached = localStorage.getItem(CACHE) === '1'; } catch (e) {}
  var on = false;
  /* escritorio (desktop.html y la portada): Karrera fijo, sin depender del botón rojo. ?brand=ruedda lo apaga en la pestaña */
  var fixed = !!window.__RD_KARRERA_FIJO;

  /* ── texto: "Ruedda" suelto → "Karrera" (no dentro de URLs, correos, @usuarios ni palabras) ── */
  var MAP = { ruedda: 'karrera', Ruedda: 'Karrera', RUEDDA: 'KARRERA' };
  var RX = /(ruedda|Ruedda|RUEDDA)(s?)/g, HAS = /uedda|UEDDA/;
  function rep(str) {
    if (!str || !HAS.test(str)) return str;
    return str.replace(RX, function (m, w, s, off, full) {
      var p = full.charAt(off - 1), n = full.charAt(off + m.length), n2 = full.charAt(off + m.length + 1);
      if (p && /[A-Za-z0-9_\/.\-@#=?&:]/.test(p)) return m;
      if (/^ MARKETPLACE C\.A/i.test(full.substr(off + m.length, 16))) return m; // razón social real: no se cambia
      var camel = !s && /[A-Z]/.test(n) && w !== 'RUEDDA'; // RueddaExtra, RueddaTrack…
      if (n && !camel && (/[A-Za-z0-9_\/\-@=]/.test(n) || (n === '.' && /[A-Za-z0-9]/.test(n2)))) return m;
      return MAP[w] + (s ? (w === 'RUEDDA' ? 'S' : 's') : '');
    });
  }
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, CODE: 1, PRE: 1, INPUT: 1, SELECT: 1, OPTION: 0 };
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'content', 'src', 'value', 'data-title'];
  var OLD_IMG = /\/assets\/ruedda-wordmark-negro\.png|\/portada\/logo\.webp|\/waitlist\/ruedda\.png|\/pausa\/logo-blanco\.png/;
  var oldLogo = '';
  // banners subidos desde Control que traen "ruedda" dibujado: se sirven en versión Karrera
  var BAN = { 'patrocinante-market_1786782286832': 'patrocinante-market.jpg', 'patrocinante-promo_grande_1791019674173_x51o2': 'promo-grande.jpg',
    'concesionarios_banner_1792068810149_1k58b': 'concesionarios.jpg', 'trending_banner_1792948436152_ficb0': 'trending.jpg' };
  var BAN_RE = /https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/(?:object|render\/image)\/public\/assets\/([A-Za-z0-9_-]+)\.(?:jpe?g|png|webp)(?:\?[^'")\s]*)?/g;
  function ban(v) { return v.replace(BAN_RE, function (u, k) { return BAN[k] ? '/assets/karrera/banners/' + BAN[k] : u; }); }
  function fixBan(el) {
    var a = ['src', 'data-src', 'style'];
    for (var i = 0; i < a.length; i++) { var v = el.getAttribute(a[i]); if (v && v.indexOf('supabase.co') > -1) { var r = ban(v); if (r !== v) el.setAttribute(a[i], r); } }
  }
  function fixEl(el) {
    if (el.nodeType !== 1) return;
    if (el.closest && el.closest('[data-rd-raw]')) return;
    fixBan(el);
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], v = el.getAttribute(a);
      if (v == null) continue;
      if (a === 'src') {
        if (el.tagName !== 'IMG') continue;
        var m = OLD_IMG.exec(v);
        if (m) el.setAttribute('src', m[0].indexOf('negro') > -1 ? LOGO_N : m[0].indexOf('portada') > -1 ? LOGO_P : LOGO_W);
        else if (oldLogo && v === oldLogo) el.setAttribute('src', LOGO_W);
        continue;
      }
      if (a === 'content' && el.tagName !== 'META') continue;
      if (a === 'value' && !(el.tagName === 'INPUT' && /^(button|submit)$/i.test(el.type))) continue;
      var r = rep(v); if (r !== v) el.setAttribute(a, r);
    }
  }
  function okText(t) {
    var p = t.parentNode;
    if (!p || p.nodeType !== 1) return true;
    if (SKIP[p.tagName]) return false;
    if (p.closest && p.closest('[data-rd-raw]')) return false;
    return !(p.isContentEditable);
  }
  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) { if (okText(node)) { var r = rep(node.data); if (r !== node.data) node.data = r; } return; }
    if (node.nodeType !== 1 && node.nodeType !== 11 && node.nodeType !== 9) return;
    if (node.nodeType === 1) { if (SKIP[node.tagName] && node.tagName !== 'INPUT') return; fixEl(node); }
    var tw = document.createTreeWalker(node, 5 /* elementos + texto */, null), n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === 3) { if (HAS.test(n.data) && okText(n)) { var t = rep(n.data); if (t !== n.data) n.data = t; } }
      else { fixEl(n); if (n.shadowRoot) watch(n.shadowRoot); }
    }
  }
  var observed = [];
  function onMut(ms) {
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i];
      if (m.type === 'characterData') { var t = m.target; if (okText(t)) { var r = rep(t.data); if (r !== t.data) t.data = r; } }
      else if (m.type === 'attributes') fixEl(m.target);
      else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
    }
  }
  function watch(r) {
    if (observed.indexOf(r) > -1) return;
    observed.push(r);
    walk(r);
    var mo = new MutationObserver(onMut);
    mo.observe(r, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(['data-src', 'style']) });
  }
  // hojas que viven en shadow DOM (publicar, etc.)
  try {
    var att = Element.prototype.attachShadow;
    Element.prototype.attachShadow = function () { var s = att.apply(this, arguments); if (on) setTimeout(function () { watch(s); }, 0); return s; };
  } catch (e) {}

  var CSS =
    'html.rd-karrera .rd-agx-mark,html.rd-karrera .rdb-mark{-webkit-mask-image:url(' + LOGO_N + ')!important;mask-image:url(' + LOGO_N + ')!important}';


  /* ── pestaña "Ruedda le da paso a Karrera" ──
     Escritorio: franja azul a todo el ancho que baja arriba de la página (en el flujo, empuja el contenido).
     Móvil: pestaña flotante bajo la hora, menos del 90 % del ancho (no tiñe la barra de Safari iOS 26);
     baja una vez por sesión y sube sola a los 8 s para no tapar el header.
     No sale en la app nativa, en Control, en /karrera ni dentro de iframes. La × la esconde 7 días. */
  var BAR_KEY = 'rd_kbar_x';
  function bar() {
    try {
      if (window.top !== window) return;
      if (/^\/(control|karrera)(\/|\.html|$)/.test(location.pathname)) return;
      if (window.Capacitor && (window.Capacitor.isNativePlatform ? window.Capacitor.isNativePlatform() : window.Capacitor.platform && window.Capacitor.platform !== 'web')) return;
      var x = +localStorage.getItem(BAR_KEY) || 0;
      if (x && Date.now() - x < 7 * 864e5) return;
    } catch (e) {}
    if (document.getElementById('rd-kbar')) return;
    var mob = matchMedia('(max-width: 899px)').matches;
    if (mob) { try { if (sessionStorage.getItem('rd_kbar_s')) return; sessionStorage.setItem('rd_kbar_s', '1'); } catch (e) {} }
    var css = document.createElement('style');
    css.textContent =
      '#rd-kbar{box-sizing:border-box;font-family:inherit;color:#fff;background:#37A4FE;-webkit-font-smoothing:antialiased;z-index:2147483000}' +
      '#rd-kbar *{box-sizing:border-box}' +
      '#rd-kbar a.k{color:#fff;text-decoration:none;font-weight:500;letter-spacing:-.01em}' +
      '#rd-kbar a.k u{text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1.5px}' +
      '#rd-kbar button{all:unset;cursor:pointer;color:#fff;opacity:.85;font:400 22px/1 system-ui,sans-serif;padding:6px 10px}' +
      '#rd-kbar button:hover{opacity:1}' +
      '#rd-kbar.d{position:relative;z-index:1;display:grid;grid-template-rows:0fr;transition:grid-template-rows .55s cubic-bezier(.2,.8,.2,1)}' +
      '#rd-kbar.d.on{grid-template-rows:1fr}' +
      '#rd-kbar.d>div{overflow:hidden;min-height:0}' +
      '#rd-kbar.d .in{display:flex;align-items:center;justify-content:center;gap:10px;height:44px;padding:0 56px;font-size:16px;text-align:center;position:relative}' +
      '#rd-kbar.d button{position:absolute;right:14px;top:50%;transform:translateY(-50%)}' +
      '#rd-kbar.m{position:fixed;left:5.5%;right:5.5%;top:calc(env(safe-area-inset-top,0px) + 10px);border-radius:14px;box-shadow:0 10px 30px rgba(8,40,90,.28);' +
        'transform:translateY(calc(-100% - 40px));transition:transform .6s cubic-bezier(.2,.8,.2,1)}' +
      '#rd-kbar.m.on{transform:none}' +
      '#rd-kbar.m .in{display:flex;align-items:center;gap:2px;padding:9px 2px 9px 14px;font-size:13px;line-height:1.3;white-space:nowrap}' +
      '#rd-kbar.m button{font-size:20px;padding:4px 8px}' +
      '#rd-kbar.m a.k{flex:1}' +
      '@media (prefers-reduced-motion:reduce){#rd-kbar.d,#rd-kbar.m{transition:none}}';
    var el = document.createElement('div');
    el.id = 'rd-kbar';
    el.className = mob ? 'm' : 'd';
    el.setAttribute('data-rd-raw', '');
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Aviso');
    el.innerHTML = '<div><div class="in"><a class="k" href="/karrera">Ruedda le da paso a Karrera. <u>Conoce más acá.</u></a>' +
      '<button type="button" aria-label="Cerrar">×</button></div></div>';
    el.querySelector('button').addEventListener('click', function () {
      try { localStorage.setItem(BAR_KEY, String(Date.now())); } catch (e) {}
      el.classList.remove('on');
      setTimeout(function () { el.remove(); css.remove(); }, 650);
    });
    document.head.appendChild(css);
    if (mob) document.body.appendChild(el); else document.body.insertBefore(el, document.body.firstChild);
    setTimeout(function () { requestAnimationFrame(function () { el.classList.add('on'); }); }, 700);
    if (mob) setTimeout(function () { el.classList.remove('on'); setTimeout(function () { el.remove(); }, 700); }, 8700);
  }

  function apply() {
    if (on) return;
    on = true;
    window.__RD_KARRERA = 1;
    root.classList.add('rd-karrera');
    var st = document.createElement('style'); st.id = 'rd-karrera-css'; st.textContent = CSS;
    (document.head || root).appendChild(st);
    try {
      if (window.RD_IMG) { if (window.RD_IMG.logo && window.RD_IMG.logo.indexOf('/assets/karrera/') < 0) oldLogo = window.RD_IMG.logo; window.RD_IMG.logo = LOGO_W; }
      root.style.setProperty('--logo-wordmark', 'url("' + LOGO_W + '")');
    } catch (e) {}
    if (document.title) document.title = rep(document.title); // con el <title> aún sin parsear no se toca (si no, crea uno vacío que tapa el real)
    var go = function () { if (document.title) document.title = rep(document.title); watch(document); setTimeout(bar, 300); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  }

  if (fixed ? force !== 'ruedda' : (force === 'karrera' || (!force && cached))) apply();

  function check() {
    if (force || fixed) return;
    fetch(SB, { headers: { apikey: ANON, Authorization: 'Bearer ' + ANON }, cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) {
        if (!rows) return;
        var v = false;
        if (rows[0] && rows[0].value != null) {
          var x = rows[0].value;
          try { if (typeof x === 'string') x = JSON.parse(x); } catch (e) {}
          v = x === true || !!(x && x.active === true);
        }
        try { localStorage.setItem(CACHE, v ? '1' : '0'); } catch (e) {}
        if (v && !on) apply();
        else if (!v && on) location.reload(); // apagar = volver a Ruedda limpio
      }).catch(function () {});
  }
  check();
  // al volver a la app se revisa otra vez: el botón rojo llega sin reiniciar
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); });
})();
