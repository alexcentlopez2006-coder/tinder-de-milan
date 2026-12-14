// Robot de avisos del Tinder de Milán (lo ejecuta GitHub Actions cada 15 min).
// Lee el calendario de index.html, mira qué avisos tocan y los manda por Web Push
// a los móviles guardados en Firestore (avisos/<jugador>).
//
// Avisos:
//   conv    · cuando se abre la convocatoria (miércoles 9:00 antes del partido)
//   vispera · el día antes del partido a las 21:00
//   mvp     · al acabar el partido (inicio + 60 min): se abre la votación MVP
//   fin     · al acabar el partido, SOLO a los editores: poner resultado y goleadores
//   res     · cuando se suben los resultados de toda una jornada (al hacer push de index.html)
//
// MODO=horario (por defecto): conv, vispera, mvp y fin, a su hora exacta.
// MODO=resultados (push de index.html): solo 'res', sin esperar.
//
// Variables: VAPID_PUBLIC, VAPID_PRIVATE (secreto), TZ=Europe/Madrid,
//            ESTADO (archivo json con lo ya enviado), AHORA (solo pruebas), SECO=1 (no envía)
import fs from 'node:fs';
import vm from 'node:vm';
import webpush from 'web-push';

const PROJECT = 'tinder-de-milan';
const APP_URL = 'https://alexcentlopez2006-coder.github.io/tinder-de-milan/';
const MARGEN_H = 6;               // si el robot llega tarde, aún manda el aviso hasta 6 h después
const ESTADO = process.env.ESTADO || 'estado.json';
const now = process.env.AHORA ? new Date(process.env.AHORA) : new Date();

// ---------- calendario desde index.html ----------
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const grab = (start, end) => { const a = html.indexOf(start); const b = html.indexOf(end, a); if (a < 0 || b < 0) throw new Error('No encuentro ' + start); return html.slice(a, b + end.length); };
const code = [
  grab("const US = ", ";"), grab("const VENUE = ", ";"),
  grab("const T = {", "};"), grab("const CALENDAR = {", "\n};"), grab("const MAX_CONV = ", ";"),
  grab("const EDITORES = ", ";"),
  "this.out = {US, VENUE, T, CALENDAR, MAX_CONV, EDITORES};"
].join('\n');
const ctx = {}; vm.runInNewContext(code, ctx);
const { US, VENUE, T, CALENDAR, MAX_CONV, EDITORES } = ctx.out;
const MODO = process.env.MODO || 'horario';

const pad = n => String(n).padStart(2, '0');
const partidos = Object.entries(CALENDAR).map(([j, [date, games]]) => {
  const k = games.findIndex(([pair]) => pair.split('-').some(x => T[x] === US));
  if (k < 0) return null;
  const [h, a] = games[k][0].split('-');
  return { j: +j, when: new Date(`${date}T${pad(9 + k)}:00:00`), home: T[h], away: T[a] };
}).filter(Boolean);

function openingTime(when) {             // igual que en la app
  const d = new Date(when);
  const back = (d.getDay() - 3 + 7) % 7 || 7;
  d.setDate(d.getDate() - back); d.setHours(9, 0, 0, 0);
  return d;
}
const dia = d => d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' });
const hora = d => d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' });

const eventos = [];
for (const p of partidos) {
  const rival = p.home === US ? p.away : p.home, lugar = p.home === US ? 'en casa' : 'fuera';
  const vispera = new Date(p.when); vispera.setDate(vispera.getDate() - 1); vispera.setHours(21, 0, 0, 0);
  eventos.push(
    { id: `conv-J${p.j}`, at: openingTime(p.when), title: '📋 Convocatoria abierta',
      body: `J${p.j} vs ${rival}, ${dia(p.when)} a las ${hora(p.when)}. ¡Apúntate! Máximo ${MAX_CONV}.` },
    { id: `vispera-J${p.j}`, at: vispera, title: '⚽ Mañana hay partido',
      body: `vs ${rival} (${lugar}) a las ${hora(p.when)} · ${VENUE}. ¿Te has apuntado?` },
    { id: `mvp-J${p.j}`, at: new Date(p.when.getTime() + 60 * 60000), title: '👑 Votación MVP abierta',
      body: `¿Quién ha sido el mejor contra ${rival}? Tienes 24 horas para votar.` },
    { id: `fin-J${p.j}`, at: new Date(p.when.getTime() + 60 * 60000), para: EDITORES, title: '⏱ Partido terminado',
      body: `J${p.j} vs ${rival}: pon el resultado y los goleadores en la app (Partidos → J${p.j}).` },
  );
}

// ---------- resultados de jornada (para MODO=resultados) ----------
// Una jornada "llega" cuando todos sus partidos tienen resultado en el calendario. Solo se avisa
// de jornadas recientes (jugadas en los últimos 7 días), y una sola vez.
function clasificacion(hastaJ) {
  const t = {}; Object.values(T).forEach(n => t[n] = { n, pj: 0, pts: 0, gf: 0, gc: 0 });
  for (const [j, [, games]] of Object.entries(CALENDAR)) {
    if (+j > hastaJ) continue;
    for (const [pair, res] of games) {
      if (!res) continue;
      const [h, a] = pair.split('-').map(x => T[x]), [hg, ag] = res.split('-').map(Number);
      t[h].pj++; t[a].pj++; t[h].gf += hg; t[h].gc += ag; t[a].gf += ag; t[a].gc += hg;
      if (hg > ag) t[h].pts += 3; else if (hg < ag) t[a].pts += 3; else { t[h].pts++; t[a].pts++; }
    }
  }
  return Object.values(t).sort((x, y) => y.pts - x.pts || (y.gf - y.gc) - (x.gf - x.gc) || y.gf - x.gf || x.n.localeCompare(y.n));
}
const resultadosJornada = [];
for (const [j, [date, games]] of Object.entries(CALENDAR)) {
  const dia0 = new Date(`${date}T00:00:00`);
  if (!games.every(g => g[1]) || dia0 > now || now - dia0 > 7 * 864e5) continue;
  const nuestro = games.find(([pair]) => pair.split('-').some(x => T[x] === US));
  const tabla = clasificacion(+j), pos = tabla.findIndex(r => r.n === US) + 1, yo = tabla[pos - 1];
  let linea = '';
  if (nuestro) {
    const [h, a] = nuestro[0].split('-').map(x => T[x]), [hg, ag] = nuestro[1].split('-').map(Number);
    const mio = h === US ? hg : ag, suyo = h === US ? ag : hg;
    linea = `${mio > suyo ? '✅ Victoria' : mio < suyo ? '❌ Derrota' : '🤝 Empate'}: ${h} ${hg}-${ag} ${a}. `;
  }
  resultadosJornada.push({ id: `res-J${j}`, at: now, title: `📊 Resultados de la J${j}`,
    body: `${linea}Ya están todos los resultados y la clasificación: vais ${pos}º con ${yo.pts} puntos.` });
}

// ---------- estado (lo ya enviado) ----------
// ---------- aviso de prueba (lanzado a mano desde GitHub → Actions) ----------
if (process.env.PRUEBA) {
  if (!process.env.VAPID_PRIVATE) { console.error('Falta el secreto VAPID_PRIVATE en GitHub (Settings → Secrets and variables → Actions).'); process.exit(1); }
  webpush.setVapidDetails('https://github.com/alexcentlopez2006-coder/tinder-de-milan', process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
  const quien = process.env.PRUEBA.trim().toLowerCase();
  const todas = process.env.SUBS_JSON ? JSON.parse(process.env.SUBS_JSON) : await suscripciones();
  const lista = quien === 'todos' ? todas : todas.filter(s => s.jugador === quien);
  console.log(`Aviso de prueba para "${quien}": ${lista.length} móvil(es). Jugadores con avisos: ${[...new Set(todas.map(s => s.jugador))].join(', ') || 'ninguno'}`);
  let ok = 0;
  for (const { sub } of lista) {
    const msg = (process.env.MENSAJE || '').trim();
    const aviso = msg ? { title: 'Tinder de Milán', body: msg, tag: 'mensaje-' + Date.now(), url: APP_URL }
                      : { title: '🔔 Aviso de prueba', body: '¡Los avisos del Tinder de Milán funcionan!', tag: 'prueba', url: APP_URL };
    try { await webpush.sendNotification(sub, JSON.stringify(aviso), { TTL: 3600 }); ok++; }
    catch (err) { console.log(`  fallo ${err.statusCode || err.message}`); }
  }
  console.log(`Enviados: ${ok} de ${lista.length}`);
  process.exit(lista.length && ok === lista.length ? 0 : 1);
}

// ---------- suscripciones desde Firestore (lectura pública) ----------
async function suscripciones() {
  const out = [];
  let url = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/avisos?pageSize=300`;
  const r = await fetch(url); if (!r.ok) throw new Error('Firestore ' + r.status);
  const j = await r.json();
  for (const d of j.documents || []) {
    const subs = d.fields?.subs?.mapValue?.fields || {};
    for (const v of Object.values(subs)) {
      const s = v.stringValue; if (!s) continue;
      try { out.push({ jugador: d.name.split('/').pop(), sub: JSON.parse(s) }); } catch {}
    }
  }
  return out;
}

// ---------- lo que toca: ya pasado (hasta MARGEN_H tarde) y lo que viene en las próximas ESPERA_MAX_MIN ----------
// GitHub no es puntual con los cron (a veces pasa cada 1-2 h). Por eso el robot, si ve que en las próximas
// horas toca un aviso, se queda ESPERANDO y lo manda justo a su hora.
const ESPERA_MAX_MIN = +(process.env.ESPERA_MAX_MIN || 170);
let estado = { enviados: {} };
try { estado = JSON.parse(fs.readFileSync(ESTADO, 'utf8')); } catch {}
const pendiente = e => !estado.enviados[e.id];
const atrasados = MODO === 'resultados' ? resultadosJornada.filter(pendiente)
  : eventos.filter(e => pendiente(e) && e.at <= now && now - e.at < MARGEN_H * 3600e3);
const proximos  = MODO === 'resultados' ? []
  : eventos.filter(e => pendiente(e) && e.at > now && e.at - now <= ESPERA_MAX_MIN * 60e3).sort((a, b) => a.at - b.at);
console.log(`Modo: ${MODO}`);
console.log(`Ahora: ${now.toISOString()} · ya tocan: ${atrasados.map(e => e.id).join(', ') || 'ninguno'} · en espera: ${proximos.map(e => `${e.id} (${hora(e.at)})`).join(', ') || 'ninguno'}`);
if (!atrasados.length && !proximos.length) process.exit(0);

if (!process.env.SECO && !process.env.VAPID_PRIVATE) { console.error('Falta el secreto VAPID_PRIVATE en GitHub (Settings → Secrets and variables → Actions).'); process.exit(1); }
webpush.setVapidDetails('https://github.com/alexcentlopez2006-coder/tinder-de-milan', process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE || 'x'.repeat(43));

// reloj: real, o simulado en las pruebas (AHORA) sin esperar de verdad (SIN_ESPERA=1)
const t0 = Date.now();
const ahora = () => new Date(now.getTime() + (Date.now() - t0));
let saltoSimulado = 0;
const reloj = () => new Date(ahora().getTime() + saltoSimulado);
async function esperarHasta(at) {
  const ms = at - reloj();
  if (ms <= 0) return;
  console.log(`  esperando ${Math.round(ms / 60000)} min hasta las ${hora(at)}…`);
  if (process.env.SIN_ESPERA) { saltoSimulado += ms; return; }
  await new Promise(r => setTimeout(r, ms));
}

async function mandar(e) {
  let subs = process.env.SUBS_JSON ? JSON.parse(process.env.SUBS_JSON) : await suscripciones();   // se leen justo antes, por si alguien los activó mientras
  if (e.para) subs = subs.filter(s => e.para.includes(s.jugador));
  const payload = JSON.stringify({ title: e.title, body: e.body, tag: e.id, url: APP_URL });
  let ok = 0, ko = 0;
  if (!process.env.SECO) {
    await Promise.all(subs.map(async ({ sub }) => {
      try { await webpush.sendNotification(sub, payload, { TTL: 6 * 3600, urgency: 'high' }); ok++; }
      catch (err) { ko++; console.log(`  fallo ${err.statusCode || ''} (${(sub.endpoint || '').slice(0, 40)}…)`); }
    }));
  }
  const t = reloj();
  console.log(`${e.id}${e.para ? ' [' + e.para.join(', ') + ']' : ''} a las ${hora(t)}: "${e.title} — ${e.body}" → ${ok} enviados, ${ko} fallidos (${subs.length} móviles)`);
  estado.enviados[e.id] = t.toISOString();
  fs.writeFileSync(ESTADO, JSON.stringify(estado, null, 2));   // se guarda tras cada aviso
}

for (const e of atrasados) await mandar(e);
for (const e of proximos) { await esperarHasta(e.at); await mandar(e); }
