// lib/pieza.js · "Pide la pieza" de somoskarrera.com/repuestos cuando ninguna tienda la tiene.
// Corre dentro de /api/admin-user (vercel.json enruta /api/pieza → /api/admin-user?pieza=1) por el límite
// de 12 funciones. Llega por correo (Resend) con responder-a del comprador, y se guarda en
// repuestos.import_requests para el panel. Basta con que una de las dos salga bien.
const { createClient } = require('@supabase/supabase-js');
const { sendEmail } = require('./email');
const AVISO = 'contactoruedda@gmail.com'; // el mismo buzón de las solicitudes de Cúbica
const esc = (v) => String(v || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clip = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);
const HITS = new Map(); // anti-spam liviano por IP e instancia: 8 por hora

async function guarda(row) {
  const URL = process.env.SUPABASE_URL, SK = process.env.SUPABASE_SERVICE_KEY;
  if (!URL || !SK) return false;
  try {
    const db = createClient(URL, SK, { auth: { autoRefreshToken: false, persistSession: false }, db: { schema: 'repuestos' } });
    const { error } = await db.from('import_requests').insert(row).abortSignal(AbortSignal.timeout(5000));
    if (error) console.error('[pieza]', error.message);
    return !error;
  } catch (e) { console.error('[pieza]', e.message); return false; }
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'method not allowed' }); return; }
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b) || {}; } catch (e) { b = {}; } }
  const pieza = clip(b.pieza, 120), carro = clip(b.carro, 80), correo = clip(b.correo, 160);
  if (pieza.length < 2) { res.status(400).json({ error: 'Escribe la pieza que buscas.' }); return; }
  if (!/^[^\s@<>",;]{1,64}@[^\s@<>",;]{1,90}\.[a-z]{2,12}$/i.test(correo)) { res.status(400).json({ error: 'Revisa el correo, ahí te llega la cotización.' }); return; }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x', now = Date.now();
  const hits = (HITS.get(ip) || []).filter((t) => now - t < 3600e3);
  if (hits.length >= 8) { res.status(429).json({ error: 'Ya pediste varias piezas. Intenta de nuevo en una hora.' }); return; }
  hits.push(now); HITS.set(ip, hits);

  const vence = new Date(now + 864e5).toLocaleString('es-VE', { timeZone: 'America/Caracas', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
  const fila = (k, v) => v ? `<tr><td style="padding:7px 18px 7px 0;color:#77797c;font-size:14px;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:7px 0;color:#000;font-size:16px">${esc(v)}</td></tr>` : '';
  const [guardada, enviada] = await Promise.all([
    guarda({ part_query: pieza, notes: 'Correo: ' + correo + (carro ? ' · Carro: ' + carro : '') }),
    sendEmail({
      to: AVISO,
      from: 'Karrera Repuestos <notificaciones@ruedda.app>',
      replyTo: correo,
      subject: `Cotizar: ${pieza}${carro ? ' · ' + carro : ''}`,
      html: `<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#fff">
        <h2 style="margin:0 0 20px;color:#000;font-size:30px;line-height:1.05;letter-spacing:-.04em">${esc(pieza)}.</h2>
        <table style="border-collapse:collapse">${fila('Carro', carro)}${fila('Correo', correo)}${fila('Responder antes de', vence)}</table>
        <p style="margin:24px 0 0;color:#000;font-size:15px;line-height:1.5">Responde este correo y la cotización le llega directo al comprador.</p></div>`,
    }),
  ]);
  if (!guardada && !enviada) { res.status(502).json({ error: 'No se pudo enviar. Intenta otra vez en un momento.' }); return; }
  res.status(200).json({ ok: true });
};
