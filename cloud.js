'use strict';
/* Bewaart de stand en de antwoorden in Firestore (Firebase), via de REST-API en zonder extra pakketten.
   Staat aan zodra firebase-key.json (serviceaccount) in de projectmap staat; anders werkt alles gewoon lokaal.
   kerstquiz/<jaar>               titel, bijgewerkt, spelers [{naam, sleutel, punten, plaats}]
   kerstquiz/<jaar>/backup/state  volledige toestand van de quiz (json) */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const KEY_FILE = process.env.FIREBASE_KEY_FILE || path.join(__dirname, 'firebase-key.json');
const EMULATOR = process.env.FIRESTORE_EMULATOR_HOST;
let key = null;
if (!process.env.QUESTIONS_FILE && fs.existsSync(KEY_FILE)) {
  try {
    key = JSON.parse(fs.readFileSync(KEY_FILE, 'utf8'));
    if (!key.project_id || !key.private_key || !key.client_email) throw new Error('dit is geen serviceaccount-sleutel');
  } catch (e) { key = null; console.error('[firebase] firebase-key.json is onbruikbaar:', e.message); }
}

const base = () => `${EMULATOR ? `http://${EMULATOR}` : 'https://firestore.googleapis.com'}/v1/projects/${key.project_id}/databases/(default)/documents`;
const b64 = (x) => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
let token = null, tokenUntil = 0;
async function auth() {
  if (EMULATOR) return 'owner';
  if (token && Date.now() < tokenUntil) return token;
  const now = Math.floor(Date.now() / 1000);
  const body = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
  const jwt = `${body}.${crypto.sign('RSA-SHA256', Buffer.from(body), key.private_key).toString('base64url')}`;
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', signal: AbortSignal.timeout(8000), body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
  const j = await r.json();
  if (!r.ok) throw new Error(`aanmelden geweigerd: ${j.error_description || j.error || r.status}`);
  token = j.access_token; tokenUntil = Date.now() + (j.expires_in - 120) * 1000;
  return token;
}
async function call(method, doc, body) {
  const r = await fetch(base() + doc, { method, signal: AbortSignal.timeout(8000), headers: { Authorization: `Bearer ${await auth()}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  if (r.status === 404 && method === 'GET') {
    const t = await r.text();
    if (/database/i.test(t) && /does not exist/i.test(t)) throw new Error('er is nog geen Firestore-database in dit project');
    return null;
  }
  const j = await r.json();
  if (!r.ok) throw new Error((j.error && j.error.message) || `fout ${r.status}`);
  return j;
}

const enc = (v) => v === null || v === undefined ? { nullValue: null } : typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? { doubleValue: v } : typeof v === 'string' ? { stringValue: v }
  : Array.isArray(v) ? { arrayValue: { values: v.map(enc) } } : { mapValue: { fields: encF(v) } };
const encF = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
const dec = (v) => 'mapValue' in v ? decF(v.mapValue.fields) : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : 'integerValue' in v ? Number(v.integerValue) : 'doubleValue' in v ? Number(v.doubleValue) : 'nullValue' in v ? null : Object.values(v)[0];
const decF = (f) => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, dec(v)]));

/* Bij het starten: wat lokaal ontbreekt (nieuwe of leeggemaakte pc) uit Firestore halen. Lokale bestanden worden nooit overschreven. */
async function restore({ year, dataDir, stateFile }) {
  if (!key) return;
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    if (year && !fs.existsSync(stateFile)) {
      const d = await call('GET', `/kerstquiz/${year}/backup/state`);
      if (d) { fs.writeFileSync(stateFile, decF(d.fields).json); console.log(`[firebase] quiz ${year} teruggehaald`); }
    }
    const l = await call('GET', '/kerstquiz?pageSize=100');
    for (const d of (l && l.documents) || []) {
      const y = d.name.split('/').pop();
      const f = path.join(dataDir, `standings-${y}.json`);
      if (!/^\d{4}$/.test(y) || fs.existsSync(f)) continue;
      const x = decF(d.fields);
      fs.writeFileSync(f, JSON.stringify({ year: Number(y), title: x.titel, updated: x.bijgewerkt, players: (x.spelers || []).map((p) => ({ name: p.naam, key: p.sleutel || undefined, total: p.punten, rank: p.plaats })) }, null, 2));
      console.log(`[firebase] eindstand ${y} teruggehaald`);
    }
    console.log(`[firebase] verbonden met ${key.project_id}`);
  } catch (e) { console.error('[firebase] ophalen mislukt, de quiz werkt gewoon lokaal:', e.message); }
}

let last = '', timer = null, busy = null;
/* data = { year, title, players: [{name,total,rank}], state } of null als er niets te bewaren valt */
async function push(getData) {
  if (!key) return;
  const d = getData();
  // geen lege of gewiste quiz over een echte stand heen schrijven
  if (!d || !d.year || !d.players.length || !d.players.some((p) => p.total > 0)) return;
  const json = JSON.stringify(Object.assign({}, d.state, { adminTokens: [] }));
  const spelers = d.players.map((p) => ({ naam: p.name, sleutel: p.key, punten: p.total, plaats: p.rank }));
  const sig = json + JSON.stringify(spelers);
  if (sig === last) return;
  try {
    const nu = new Date().toISOString();
    await call('PATCH', `/kerstquiz/${d.year}/backup/state`, { fields: encF({ json, bijgewerkt: nu }) });
    await call('PATCH', `/kerstquiz/${d.year}`, { fields: encF({ jaar: d.year, titel: d.title, bijgewerkt: nu, spelers }) });
    if (!last) console.log(`[firebase] stand ${d.year} bewaard (${spelers.length} spelers)`);
    last = sig;
  } catch (e) { console.error('[firebase] bewaren mislukt (lokaal is wel bewaard):', e.message); }
}
function pushSoon(getData) {
  if (!key || timer) return;
  timer = setTimeout(() => { timer = null; busy = push(getData); }, 5000);
}
async function flush(getData) {
  if (!key) return;
  clearTimeout(timer); timer = null;
  await busy; await push(getData);
}
module.exports = { restore, pushSoon, flush, enabled: () => !!key };
