// Servidor de Gestió de Currículum (prototip)
// Sense dependències externes: Node.js >= 22.5 (http + node:sqlite + crypto).
// Arrencada: node --experimental-sqlite server.js   (o: npm start)

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const CARRERA = require('./public/carrera-core.js');
const BORSA = require('./public/borsa-core.js');
const CONV = require('./public/conv-core.js');
const FORMA = require('./public/form-core.js');
const TRAS = require('./public/tras-core.js');
const CITA = require('./public/cita-core.js');

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS = path.join(DATA_DIR, 'documents');
const PUBLIC = path.join(__dirname, 'public');
fs.mkdirSync(UPLOADS, { recursive: true });

/* ---------------- Base de dades ---------------- */
const db = new DatabaseSync(path.join(DATA_DIR, 'curriculum.db'));
db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS usuaris (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dni TEXT NOT NULL UNIQUE,
  clau_hash TEXT NOT NULL,
  pregunta TEXT NOT NULL,
  resposta_hash TEXT NOT NULL,
  nom TEXT NOT NULL,
  cognom1 TEXT NOT NULL,
  cognom2 TEXT,
  data_naixement TEXT NOT NULL,
  telefon TEXT,
  email TEXT,
  sexe TEXT NOT NULL,
  municipi TEXT,
  codi_postal TEXT,
  adreca TEXT,
  intents_fallits INTEGER NOT NULL DEFAULT 0,
  bloquejat_fins INTEGER NOT NULL DEFAULT 0,
  creat TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  usuari_id INTEGER NOT NULL REFERENCES usuaris(id) ON DELETE CASCADE,
  caduca INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS merits (
  codi INTEGER PRIMARY KEY AUTOINCREMENT,
  usuari_id INTEGER NOT NULL REFERENCES usuaris(id) ON DELETE CASCADE,
  apartat TEXT NOT NULL,
  tipus TEXT NOT NULL,
  subtipus TEXT NOT NULL,
  nom TEXT NOT NULL,
  entitat TEXT,
  data_inici TEXT,
  data_fi TEXT,
  hores REAL,
  credits REAL,
  modalitat TEXT,
  observacions TEXT,
  estat TEXT NOT NULL DEFAULT 'PVA/PCL',
  cc INTEGER NOT NULL DEFAULT 0,
  au INTEGER NOT NULL DEFAULT 0,
  doc_nom TEXT,
  doc_fitxer TEXT,
  creat TEXT NOT NULL DEFAULT (datetime('now')),
  modificat TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS carrera (
  usuari_id INTEGER PRIMARY KEY REFERENCES usuaris(id) ON DELETE CASCADE,
  dades TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS borsa (
  usuari_id INTEGER PRIMARY KEY REFERENCES usuaris(id) ON DELETE CASCADE,
  dades TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS trasllat (
  usuari_id INTEGER PRIMARY KEY REFERENCES usuaris(id) ON DELETE CASCADE,
  dades TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS formacio (
  usuari_id INTEGER PRIMARY KEY REFERENCES usuaris(id) ON DELETE CASCADE,
  dades TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cites (
  usuari_id INTEGER PRIMARY KEY REFERENCES usuaris(id) ON DELETE CASCADE,
  dades TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS conv (
  usuari_id INTEGER PRIMARY KEY REFERENCES usuaris(id) ON DELETE CASCADE,
  dades TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS historial (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  merit_codi INTEGER NOT NULL REFERENCES merits(codi) ON DELETE CASCADE,
  data TEXT NOT NULL DEFAULT (datetime('now')),
  text TEXT NOT NULL
);
`);
// Migració: clau temporal (canvi de clau quan no recordes l'actual)
{ const cols = db.prepare('PRAGMA table_info(usuaris)').all().map(c => c.name);
  for (const [c, t] of [['clau_temp_hash', 'TEXT'], ['clau_temp_caduca', 'INTEGER']]) if (!cols.includes(c)) db.exec(`ALTER TABLE usuaris ADD COLUMN ${c} ${t}`); }
// Migració: camps de formació continuada que llegeix la calculadora
{ const cols = db.prepare('PRAGMA table_info(merits)').all().map(c => c.name);
  for (const [c, t] of [['organisme', 'TEXT'], ['acreditacio', 'TEXT'], ['resolucio', 'TEXT'], ['aprofitament', 'TEXT'], ['hores_pres', 'REAL'], ['tematica', 'TEXT'], ['rol', 'TEXT'], ['durada', 'REAL'], ['durada_unitat', 'TEXT'], ['nivell', 'TEXT']])
    if (!cols.includes(c)) db.exec(`ALTER TABLE merits ADD COLUMN ${c} ${t}`); }

// Els codis dels mèrits comencen en un número de 7 xifres
if (!db.prepare("SELECT 1 FROM sqlite_sequence WHERE name='merits'").get()) {
  db.prepare("INSERT INTO sqlite_sequence(name, seq) VALUES ('merits', 6500000)").run();
}
db.prepare('DELETE FROM sessions WHERE caduca < ?').run(Date.now());

/* ---------------- Catàleg d'apartats ---------------- */
const NIVELLS_ACAD = {
  'Títol acadèmic oficial': ["Certificat d'escolaritat o equivalent", 'Educació primària o equivalent', 'E.S.O. o equivalent', 'Batxillerat o equivalent', 'Títol de Tècnic Especialista de Grau Mig o equivalent', 'Títol de Tècnic Especialista de Grau Superior o equivalent', 'Diplomatura', 'Primer cicle Llicenciatura o equivalent', 'Llicenciatura', 'Examen de grau de final de Llicenciatura (anterior a Bolonya)', "Grau de l'Espai Europeu d'Educació Superior", "Màster universitari de l'Espai Europeu d'Educació Superior", 'Especialitat Ciències de la salut'],
  'Homologació de títol oficial': ['Educació primària o equivalent', 'E.S.O. o equivalent', 'Batxillerat o equivalent', 'Títol de Tècnic Especialista de Grau Mig o equivalent', 'Títol de Tècnic Especialista de Grau Superior o equivalent', 'Diplomatura', 'Primer cicle Llicenciatura o equivalent', 'Llicenciatura', 'Examen de grau de final de Llicenciatura (anterior a Bolonya)', "Grau de l'Espai Europeu d'Educació Superior", 'Especialitat Diplomatura', 'Especialitat Llicenciatura (només de Ciències de la Salut)'],
  "Curs d'anivellació de ATS a DUI": ['Diplomatura'],
  'Estudis de Doctorat': ['Doctorat', 'Cursos de Doctorat'],
};
const APARTATS = {
  acad: { 'Formació reglada': ['Títol acadèmic oficial', 'Homologació de títol oficial', "Curs d'anivellació de ATS a DUI", 'Estudis de Doctorat'] },
  exp:  { 'Serveis prestats': ['Institució sanitària pública', 'Institució sanitària concertada', 'Sector privat', 'Estranger / UE'] },
  fc:   { 'Formació continuada': ['Curs', 'Taller', 'Sessió clínica', 'Congrés/Meeting', 'Conferència', 'Estada formativa / formació Inter centres', 'Jornada', 'Seminari', 'Xerrada/Col·loqui/Taula rodona'],
          'Formació certificats habilitants': ["Prova ACOE / ECOE (prova d'avaluació de competències objectiva i estructurada)", 'Certificat ACTIC (Competències en tecnologies de la comunicació i la informació)', 'Habilitació com a Logopeda del SNS', 'Habilitació com a metge de família del SNS (RD853/1993 i altra normativa aplicable)', "Diploma de Metge d'Empresa", "Diploma d'assistència obstètrica (Matrona), segons decret de 18/01/1957, modificat pel RD 2287/1980", 'Capacitació en Medicina del Treball per a ATS/DUI', "Diploma d'ATS d'empresa", 'Formació de tècnic de prevenció de nivell bàsic (RD 39/1997)', 'Formació de tècnic de prevenció de nivell intermedi (RD 39/1997)', 'Formació de tècnic de prevenció de nivell superior (RD 39/1997)', 'Especialitats de prevenció de riscos laborals (RD 39/1997)', "Director/supervisor d'instal·lacions de Radiodiagnòstic", "Operador d'instal·lacions de Radiodiagnòstic", "Supervisor d'instal·lacions Radiactives", "Operador d'instal·lacions Radiactives", 'C.A.P. (Certificat Aptitud Pedagògica)', 'Altres habilitacions i certificats de professionalitat'],
          'Diploma de Sanitat': ['Diploma de Sanitat'],
          "Carnet professional (personal d'ofici)": ["Carnet d'electricista", 'Carnet de calefactor', 'Carnet de llauner', 'Carnet de gas', "Carnet de manipulador d'aliments"],
          "Títols oficials d'idiomes": ['Català', 'Espanyol', 'Anglès', 'Francès', 'Alemany'],
          "Formació per a l'obtenció d'un títol oficial d'idiomes": ["Formació per a l'obtenció d'un títol oficial d'idiomes"],
          'Mestratges i postgraus de títols propis': ['Postgrau', 'Mestratge'] },
  doc:  { 'Docència': ['Tutoria de pràctiques', 'Docent en activitat acreditada', 'Professor/a associat/da', 'Tutor/a de residents'] },
  rec:  { 'Recerca': ['Article en revista', 'Comunicació oral', 'Pòster', 'Projecte de recerca', 'Tesi doctoral', 'Capítol de llibre'] },
  alt:  { 'Altres coneixements': ['Informàtica', 'Idiomes (no oficial)', 'Gestió', 'Altres'] },
  cert: { 'Altres certificacions': ['Acreditació professional', 'Premi o reconeixement', 'Comissions i grups de treball', 'Altres'] },
};

/* ---------------- Utilitats ---------------- */
const LLETRES = 'TRWAGMYFPDXBNJZSQVHLCKE';
function normalitzaDoc(v) {
  return String(v || '').toUpperCase().replace(/[\s-]/g, '');
}
// DNI: NNNNNNNNNA (9 xifres amb zeros a l'esquerra + lletra). NIE: X/Y/Z + 7 xifres + lletra.
function validaDoc(raw) {
  const v = normalitzaDoc(raw);
  let m = v.match(/^(\d{1,9})([A-Z])$/);
  if (m) {
    const n = parseInt(m[1], 10);
    if (LLETRES[n % 23] !== m[2]) return null;
    return m[1].padStart(9, '0') + m[2];
  }
  m = v.match(/^([XYZ])(\d{1,7})([A-Z])$/);
  if (m) {
    const n = parseInt('XYZ'.indexOf(m[1]) + m[2].padStart(7, '0'), 10);
    if (LLETRES[n % 23] !== m[3]) return null;
    return m[1] + m[2].padStart(7, '0') + m[3];
  }
  return null;
}
function hash(text) {
  const salt = crypto.randomBytes(16);
  const h = crypto.scryptSync(text, salt, 64);
  return salt.toString('hex') + ':' + h.toString('hex');
}
function verifica(text, stored) {
  const [s, h] = stored.split(':');
  const calc = crypto.scryptSync(text, Buffer.from(s, 'hex'), 64);
  return crypto.timingSafeEqual(calc, Buffer.from(h, 'hex'));
}
const normResposta = r => String(r || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const txt = (v, max = 200) => (v == null ? '' : String(v).trim().slice(0, max));
const dataOk = v => !v || /^\d{4}-\d{2}-\d{2}$/.test(v);
function validaClau(c) {
  if (typeof c !== 'string' || c.length < 8) return 'La clau ha de tenir com a mínim 8 caràcters.';
  if (!/[A-Za-z]/.test(c) || !/\d/.test(c)) return 'La clau ha de contenir lletres i números.';
  return null;
}

function send(res, status, body, headers = {}) {
  const data = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(data);
}
const err = (res, status, missatge) => send(res, status, { error: missatge });

function llegeixBody(req, limit = 8 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('massa gran')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { reject(new Error('JSON')); } });
    req.on('error', reject);
  });
}
function cookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').map(c => c.trim().split('=')).filter(p => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
}
const SESSIO_MS = 8 * 3600 * 1000;
function usuariSessio(req) {
  const t = cookies(req).sessio;
  if (!t) return null;
  const s = db.prepare('SELECT usuari_id, caduca FROM sessions WHERE token = ?').get(t);
  if (!s || s.caduca < Date.now()) return null;
  db.prepare('UPDATE sessions SET caduca = ? WHERE token = ?').run(Date.now() + SESSIO_MS, t);
  return db.prepare('SELECT * FROM usuaris WHERE id = ?').get(s.usuari_id);
}
function creaSessio(res, usuariId) {
  const token = crypto.randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions(token, usuari_id, caduca) VALUES (?,?,?)').run(token, usuariId, Date.now() + SESSIO_MS);
  return `sessio=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSIO_MS / 1000}`;
}
const perfil = u => ({ dni: u.dni, nom: u.nom, cognom1: u.cognom1, cognom2: u.cognom2 || '', data_naixement: u.data_naixement, telefon: u.telefon || '', email: u.email || '', sexe: u.sexe, municipi: u.municipi || '', codi_postal: u.codi_postal || '', adreca: u.adreca || '' });

function dadesUsuari(b, res) {
  const d = {
    nom: txt(b.nom, 60), cognom1: txt(b.cognom1, 60), cognom2: txt(b.cognom2, 60),
    data_naixement: txt(b.data_naixement, 10), telefon: txt(b.telefon, 20), email: txt(b.email, 120),
    sexe: txt(b.sexe, 10), municipi: txt(b.municipi, 80), codi_postal: txt(b.codi_postal, 5), adreca: txt(b.adreca, 160),
  };
  if (!d.nom || !d.cognom1) return err(res, 400, 'El nom i el primer cognom són obligatoris.'), null;
  if (!d.data_naixement || !dataOk(d.data_naixement) || d.data_naixement > new Date().toISOString().slice(0, 10)) return err(res, 400, 'La data de naixement no és vàlida.'), null;
  if (!['Home', 'Dona'].includes(d.sexe)) return err(res, 400, 'Cal indicar el sexe.'), null;
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return err(res, 400, "L'adreça de correu no és vàlida."), null;
  if (d.codi_postal && !/^\d{5}$/.test(d.codi_postal)) return err(res, 400, 'El codi postal ha de tenir 5 xifres.'), null;
  if (d.telefon && !/^[\d +]{9,20}$/.test(d.telefon)) return err(res, 400, 'El telèfon no és vàlid.'), null;
  return d;
}

/* ---------------- Mèrits ---------------- */
function desaDocument(doc) {
  if (!doc || !doc.dades) return null;
  const buf = Buffer.from(String(doc.dades), 'base64');
  if (buf.length > 5 * 1024 * 1024) throw new Error('El document supera els 5 MB.');
  const esPdf = buf.subarray(0, 4).toString() === '%PDF';
  const esImg = buf[0] === 0xFF && buf[1] === 0xD8 || buf.subarray(1, 4).toString() === 'PNG';
  if (!esPdf && !esImg) throw new Error('Només s\'accepten documents PDF, JPG o PNG.');
  const fitxer = crypto.randomBytes(16).toString('hex');
  fs.writeFileSync(path.join(UPLOADS, fitxer), buf);
  return { nom: txt(doc.nom, 120).replace(/[^\w.\- ()àèéíòóúïüçÀÈÉÍÒÓÚÏÜÇ·]/g, '_') || 'document', fitxer };
}
function dadesMerit(b, res) {
  const apartat = txt(b.apartat, 10);
  if (!APARTATS[apartat]) return err(res, 400, 'Apartat no vàlid.'), null;
  const tipus = txt(b.tipus), subtipus = txt(b.subtipus);
  if (!APARTATS[apartat][tipus] || !APARTATS[apartat][tipus].includes(subtipus)) return err(res, 400, 'Tipus o subtipus no vàlid.'), null;
  const d = { apartat, tipus, subtipus, nom: txt(b.nom, 250), entitat: txt(b.entitat, 200), data_inici: txt(b.data_inici, 10), data_fi: txt(b.data_fi, 10),
    hores: b.hores === '' || b.hores == null ? null : Number(b.hores), credits: b.credits === '' || b.credits == null ? null : Number(b.credits),
    modalitat: txt(b.modalitat, 30), observacions: txt(b.observacions, 1000),
    organisme: txt(b.organisme, 100), acreditacio: txt(b.acreditacio, 100), resolucio: txt(b.resolucio, 60), aprofitament: txt(b.aprofitament, 3),
    hores_pres: b.hores_pres === '' || b.hores_pres == null ? null : Number(b.hores_pres), tematica: txt(b.tematica, 150),
    rol: txt(b.rol, 40), durada: b.durada === '' || b.durada == null ? null : Number(b.durada), durada_unitat: txt(b.durada_unitat, 10), nivell: apartat === 'acad' || apartat === 'fc' ? txt(b.nivell, 120) : '',
    estat_manual: ESTATS[b.estat_manual] ? b.estat_manual : '' };
  if (apartat === 'fc' && tipus === 'Formació continuada') {
    const falta = [['modalitat', 'la modalitat'], ['rol', 'el paper del subjecte'], ['organisme', "el tipus d'organisme"], ['acreditacio', "qui acredita l'activitat"], ['tematica', 'la temàtica']].filter(([k]) => !d[k]).map(([, t]) => t);
    if (falta.length) return err(res, 400, 'Falta indicar ' + falta.join(', ') + '.'), null;
  }
  if (apartat === 'acad' && !d.data_inici) d.data_inici = d.data_fi;
  if (apartat === 'acad' && !(NIVELLS_ACAD[subtipus] || []).includes(d.nivell)) return err(res, 400, 'Cal indicar el nivell del títol.'), null;
  if (!d.nom) return err(res, 400, 'El nom descriptiu és obligatori.'), null;
  if (!d.entitat) return err(res, 400, "L'entitat és obligatòria."), null;
  if (!d.data_inici || !dataOk(d.data_inici) || !dataOk(d.data_fi)) return err(res, 400, "La data d'inici és obligatòria."), null;
  if (d.data_fi && d.data_fi < d.data_inici) return err(res, 400, "La data de finalització no pot ser anterior a la d'inici."), null;
  for (const k of ['hores', 'credits', 'hores_pres', 'durada']) if (d[k] != null && (!isFinite(d[k]) || d[k] < 0 || d[k] > 100000)) return err(res, 400, `El valor de ${k} no és vàlid.`), null;
  return d;
}
const ESTATS = { C: 'Correcte', 'PVA/PCL': 'Pendent de validar i classificar', PCL: 'Pendent de classificar', PVA: 'Pendent de validar', AII: 'Acreditació documental incompleta o incorrecta', DUP: 'Duplicat' };
function calculaEstat(usuariId, d, docPresent, excloure = 0) {
  const dup = db.prepare('SELECT codi FROM merits WHERE usuari_id=? AND apartat=? AND lower(nom)=lower(?) AND data_inici=? AND codi<>?').get(usuariId, d.apartat, d.nom, d.data_inici, excloure);
  if (dup) return 'DUP';
  return docPresent ? 'PVA/PCL' : 'AII';
}
const llistaCamps = 'codi, apartat, tipus, subtipus, nom, entitat, data_inici, data_fi, hores, credits, modalitat, observacions, organisme, acreditacio, resolucio, aprofitament, hores_pres, tematica, rol, durada, durada_unitat, nivell, estat, cc, au, doc_nom, creat, modificat';

/* ---------------- Rutes API ---------------- */
async function api(req, res, url) {
  const p = url.pathname, m = req.method;

  // --- Autenticació ---
  if (p === '/api/registre' && m === 'POST') {
    const b = await llegeixBody(req);
    const dni = validaDoc(b.dni);
    if (!dni) return err(res, 400, 'El DNI/NIE no és vàlid. Revisa el format i la lletra.');
    if (db.prepare('SELECT 1 FROM usuaris WHERE dni=?').get(dni)) return err(res, 409, 'Aquest DNI/NIE ja està registrat. Inicia la sessió o recupera la clau.');
    const e = validaClau(b.clau); if (e) return err(res, 400, e);
    if (b.clau !== b.clau2) return err(res, 400, 'Les claus no coincideixen.');
    const pregunta = txt(b.pregunta, 150), resposta = normResposta(b.resposta);
    if (!pregunta || resposta.length < 2) return err(res, 400, 'La pregunta i la resposta de seguretat són obligatòries.');
    const d = dadesUsuari(b, res); if (!d) return;
    const r = db.prepare(`INSERT INTO usuaris(dni, clau_hash, pregunta, resposta_hash, nom, cognom1, cognom2, data_naixement, telefon, email, sexe, municipi, codi_postal, adreca)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(dni, hash(b.clau), pregunta, hash(resposta), d.nom, d.cognom1, d.cognom2, d.data_naixement, d.telefon, d.email, d.sexe, d.municipi, d.codi_postal, d.adreca);
    return send(res, 201, { ok: true, dni }, { 'Set-Cookie': creaSessio(res, Number(r.lastInsertRowid)) });
  }
  if (p === '/api/valida-dni' && m === 'POST') {
    const b = await llegeixBody(req);
    const dni = validaDoc(b.dni);
    if (!dni) return send(res, 200, { valid: false, missatge: 'Format o lletra incorrectes.' });
    const existeix = !!db.prepare('SELECT 1 FROM usuaris WHERE dni=?').get(dni);
    return send(res, 200, { valid: !existeix, dni, missatge: existeix ? 'Aquest DNI/NIE ja està registrat.' : 'Número d\'identificació correcte.' });
  }
  if (p === '/api/login' && m === 'POST') {
    const b = await llegeixBody(req);
    const dni = validaDoc(b.dni);
    const u = dni && db.prepare('SELECT * FROM usuaris WHERE dni=?').get(dni);
    if (u && u.bloquejat_fins > Date.now()) return err(res, 429, `Massa intents fallits. Torna-ho a provar d'aquí a ${Math.ceil((u.bloquejat_fins - Date.now()) / 60000)} minuts.`);
    if (!u || typeof b.clau !== 'string' || !verifica(b.clau, u.clau_hash)) {
      if (u) {
        const n = u.intents_fallits + 1;
        db.prepare('UPDATE usuaris SET intents_fallits=?, bloquejat_fins=? WHERE id=?').run(n >= 5 ? 0 : n, n >= 5 ? Date.now() + 15 * 60000 : 0, u.id);
      }
      return err(res, 401, "Nom d'usuari o clau incorrectes.");
    }
    db.prepare('UPDATE usuaris SET intents_fallits=0, bloquejat_fins=0 WHERE id=?').run(u.id);
    return send(res, 200, { ok: true }, { 'Set-Cookie': creaSessio(res, u.id) });
  }
  if (p === '/api/logout' && m === 'POST') {
    const t = cookies(req).sessio; if (t) db.prepare('DELETE FROM sessions WHERE token=?').run(t);
    return send(res, 200, { ok: true }, { 'Set-Cookie': 'sessio=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
  }
  if (p === '/api/recuperar/pregunta' && m === 'POST') {
    const b = await llegeixBody(req);
    const dni = validaDoc(b.dni), u = dni && db.prepare('SELECT pregunta FROM usuaris WHERE dni=?').get(dni);
    if (!u) return err(res, 404, 'No hi ha cap usuari registrat amb aquest DNI/NIE.');
    return send(res, 200, { pregunta: u.pregunta });
  }
  if (p === '/api/recuperar' && m === 'POST') {
    const b = await llegeixBody(req);
    const dni = validaDoc(b.dni), u = dni && db.prepare('SELECT * FROM usuaris WHERE dni=?').get(dni);
    if (!u) return err(res, 404, 'Usuari no trobat.');
    if (u.bloquejat_fins > Date.now()) return err(res, 429, 'Massa intents fallits. Torna-ho a provar més tard.');
    if (!verifica(normResposta(b.resposta), u.resposta_hash)) {
      const n = u.intents_fallits + 1;
      db.prepare('UPDATE usuaris SET intents_fallits=?, bloquejat_fins=? WHERE id=?').run(n >= 5 ? 0 : n, n >= 5 ? Date.now() + 15 * 60000 : 0, u.id);
      return err(res, 401, 'La resposta no és correcta.');
    }
    const e = validaClau(b.clau); if (e) return err(res, 400, e);
    if (b.clau !== b.clau2) return err(res, 400, 'Les claus no coincideixen.');
    db.prepare('UPDATE usuaris SET clau_hash=?, intents_fallits=0, bloquejat_fins=0 WHERE id=?').run(hash(b.clau), u.id);
    db.prepare('DELETE FROM sessions WHERE usuari_id=?').run(u.id);
    return send(res, 200, { ok: true });
  }

  // --- A partir d'aquí cal sessió ---
  const u = usuariSessio(req);
  if (!u) return err(res, 401, 'Sessió no iniciada o caducada.');

  if (p === '/api/jo' && m === 'GET') return send(res, 200, perfil(u));
  if (p === '/api/jo' && m === 'PUT') {
    const d = dadesUsuari(await llegeixBody(req), res); if (!d) return;
    db.prepare('UPDATE usuaris SET nom=?, cognom1=?, cognom2=?, data_naixement=?, telefon=?, email=?, sexe=?, municipi=?, codi_postal=?, adreca=? WHERE id=?')
      .run(d.nom, d.cognom1, d.cognom2, d.data_naixement, d.telefon, d.email, d.sexe, d.municipi, d.codi_postal, d.adreca, u.id);
    return send(res, 200, perfil(db.prepare('SELECT * FROM usuaris WHERE id=?').get(u.id)));
  }
  if (p === '/api/canvi-clau' && m === 'POST') {
    const b = await llegeixBody(req);
    const temp = typeof b.actual === 'string' && u.clau_temp_hash && u.clau_temp_caduca > Date.now() && verifica(b.actual, u.clau_temp_hash);
    if (!temp && (typeof b.actual !== 'string' || !verifica(b.actual, u.clau_hash))) return err(res, 401, 'La clau actual no és correcta.');
    const e = validaClau(b.clau); if (e) return err(res, 400, e);
    if (b.clau !== b.clau2) return err(res, 400, 'Les claus noves no coincideixen.');
    db.prepare('UPDATE usuaris SET clau_hash=?, clau_temp_hash=NULL, clau_temp_caduca=NULL WHERE id=?').run(hash(b.clau), u.id);
    return send(res, 200, { ok: true });
  }
  if (p === '/api/clau-temporal' && m === 'POST') {
    // En local no hi ha servei de correu: es retorna la clau per mostrar-la en un correu simulat
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(u.email || '')) return err(res, 400, 'No tens cap correu electrònic vàlid a Dades personals.');
    const L = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ', N = '23456789';
    const c = Array.from({ length: 10 }, (_, i) => i < 7 ? L[crypto.randomInt(L.length)] : N[crypto.randomInt(N.length)]);
    for (let i = c.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [c[i], c[j]] = [c[j], c[i]]; }
    const clau = c.join('');
    db.prepare('UPDATE usuaris SET clau_temp_hash=?, clau_temp_caduca=? WHERE id=?').run(hash(clau), Date.now() + 30 * 60000, u.id);
    const [a, d] = u.email.split('@');
    return send(res, 200, { email: a.slice(0, 2) + '***@' + d, simulat: true, clau });
  }


  // --- Selecció temporal (borsa de treball) ---
  if (p.startsWith('/api/borsa')) {
    const fila = db.prepare('SELECT dades FROM borsa WHERE usuari_id=?').get(u.id);
    const state = fila ? JSON.parse(fila.dades) : BORSA.seed(u);
    const desa = () => db.prepare('INSERT INTO borsa(usuari_id, dades) VALUES (?,?) ON CONFLICT(usuari_id) DO UPDATE SET dades=excluded.dades').run(u.id, JSON.stringify(state));
    if (!fila) desa();
    try {
      if (p === '/api/borsa' && m === 'GET') return send(res, 200, state);
      if (p === '/api/borsa' && m === 'PUT') { const b = await llegeixBody(req); BORSA.aplica(state, b.seccio, b.dades); desa(); return send(res, 200, state); }
      if (p === '/api/borsa/estat' && m === 'POST') { const b = await llegeixBody(req); BORSA.canviaEstat(state, b.accio); desa(); return send(res, 200, state); }
    } catch (e) { if (e.status) return err(res, e.status, e.message); throw e; }
  }
  // --- Trasllat obert i permanent ---
  // --- Cita prèvia amb recursos humans ---
  if (p === '/api/cites') {
    const fila = db.prepare('SELECT dades FROM cites WHERE usuari_id=?').get(u.id);
    const state = fila ? JSON.parse(fila.dades) : CITA.seed();
    try {
      if (m === 'GET') return send(res, 200, state);
      if (m === 'POST') {
        const b = await llegeixBody(req), codis = db.prepare('SELECT codi FROM merits WHERE usuari_id=?').all(u.id).map(r => r.codi);
        const resultat = CITA.aplica(state, b.accio, b.dades, codis);
        db.prepare('INSERT INTO cites(usuari_id, dades) VALUES (?,?) ON CONFLICT(usuari_id) DO UPDATE SET dades=excluded.dades').run(u.id, JSON.stringify(state));
        return send(res, 200, { ...state, resultat });
      }
    } catch (e) { if (e.status) return err(res, e.status, e.message); throw e; }
  }
  if (p === '/api/trasllat') {
    const fila = db.prepare('SELECT dades FROM trasllat WHERE usuari_id=?').get(u.id);
    const state = fila ? JSON.parse(fila.dades) : TRAS.seed();
    try {
      if (m === 'GET') return send(res, 200, { ...state, resolucions: TRAS.resolucions() });
      if (m === 'POST') {
        const b = await llegeixBody(req); const resultat = TRAS.aplica(state, b.accio, b.dades);
        db.prepare('INSERT INTO trasllat(usuari_id, dades) VALUES (?,?) ON CONFLICT(usuari_id) DO UPDATE SET dades=excluded.dades').run(u.id, JSON.stringify(state));
        return send(res, 200, { ...state, resolucions: TRAS.resolucions(), resultat });
      }
    } catch (e) { if (e.status) return err(res, e.status, e.message); throw e; }
  }
  // --- Formació (oferta d'activitats formatives) ---
  if (p === '/api/formacio') {
    const fila = db.prepare('SELECT dades FROM formacio WHERE usuari_id=?').get(u.id);
    const state = fila ? JSON.parse(fila.dades) : FORMA.seed();
    try {
      if (m === 'GET') return send(res, 200, { ...state, cataleg: FORMA.cataleg() });
      if (m === 'POST') {
        const b = await llegeixBody(req); const resultat = FORMA.aplica(state, b.accio, b.dades);
        db.prepare('INSERT INTO formacio(usuari_id, dades) VALUES (?,?) ON CONFLICT(usuari_id) DO UPDATE SET dades=excluded.dades').run(u.id, JSON.stringify(state));
        return send(res, 200, { ...state, cataleg: FORMA.cataleg(), resultat });
      }
    } catch (e) { if (e.status) return err(res, e.status, e.message); throw e; }
  }
  // --- Convocatòries de selecció ---
  if (p === '/api/conv') {
    const fila = db.prepare('SELECT dades FROM conv WHERE usuari_id=?').get(u.id);
    const state = fila ? JSON.parse(fila.dades) : CONV.seed(perfil(u));
    try {
      if (m === 'GET') return send(res, 200, { ...state, convocatories: CONV.convocatories() });
      if (m === 'POST') {
        const b = await llegeixBody(req); const resultat = CONV.aplica(state, b.accio, b.dades);
        db.prepare('INSERT INTO conv(usuari_id, dades) VALUES (?,?) ON CONFLICT(usuari_id) DO UPDATE SET dades=excluded.dades').run(u.id, JSON.stringify(state));
        return send(res, 200, { ...state, convocatories: CONV.convocatories(), resultat });
      }
    } catch (e) { if (e.status) return err(res, e.status, e.message); throw e; }
  }
  // --- Carrera professional ---
  if (p.startsWith('/api/carrera')) {
    const fila = db.prepare('SELECT dades FROM carrera WHERE usuari_id=?').get(u.id);
    const state = fila ? JSON.parse(fila.dades) : CARRERA.seed(u);
    const desa = () => db.prepare('INSERT INTO carrera(usuari_id, dades) VALUES (?,?) ON CONFLICT(usuari_id) DO UPDATE SET dades=excluded.dades').run(u.id, JSON.stringify(state));
    const meritsCV = () => db.prepare('SELECT codi, apartat, tipus, subtipus, nom, hores, credits, estat, modalitat, rol, organisme, acreditacio, resolucio, aprofitament, hores_pres, tematica FROM merits WHERE usuari_id=?').all(u.id);
    if (CARRERA.actualitzaFases(state, null, meritsCV())) desa();
    if (!fila) desa();
    const resposta = () => ({ ...state, campanyes: CARRERA.campanyes(), grups: CARRERA.GRUPS, nivellsReq: CARRERA.NIVELLS });
    try {
      if (p === '/api/carrera' && m === 'GET') return send(res, 200, resposta());
      if (p === '/api/carrera/sollicituds' && m === 'POST') {
        const merits = db.prepare('SELECT codi, apartat, tipus, subtipus, nom, hores, credits, estat, modalitat, rol, organisme, acreditacio, resolucio, aprofitament, hores_pres, tematica FROM merits WHERE usuari_id=?').all(u.id);
        const sol = CARRERA.novaSollicitud(state, await llegeixBody(req), u, merits);
        desa(); return send(res, 201, sol);
      }
      const mn = p.match(/^\/api\/carrera\/nivells\/(\d+)$/);
      if (mn && m === 'DELETE') { const r = CARRERA.eliminaNivell(state, Number(mn[1])); desa(); return send(res, 200, r); }
      const md = p.match(/^\/api\/carrera\/sollicituds\/([\w-]+)$/);
      if (md && m === 'DELETE') { const r = CARRERA.elimina(state, md[1]); desa(); return send(res, 200, r); }
      const ms = p.match(/^\/api\/carrera\/sollicituds\/([\w-]+)\/(renuncia|resoldre)$/);
      if (ms && m === 'POST') {
        const sol = ms[2] === 'renuncia' ? CARRERA.renuncia(state, ms[1]) : CARRERA.simulaResolucio(state, ms[1], null, meritsCV());
        desa(); return send(res, 200, sol);
      }
    } catch (e) { if (e.status) return err(res, e.status, e.message); throw e; }
  }
  if (p === '/api/cataleg' && m === 'GET') return send(res, 200, { apartats: APARTATS, estats: ESTATS, nivells: NIVELLS_ACAD });

  if (p === '/api/merits' && m === 'GET') {
    const ap = url.searchParams.get('apartat');
    const rows = ap ? db.prepare(`SELECT ${llistaCamps} FROM merits WHERE usuari_id=? AND apartat=? ORDER BY data_inici DESC, codi DESC`).all(u.id, ap)
                    : db.prepare(`SELECT ${llistaCamps} FROM merits WHERE usuari_id=? ORDER BY apartat, data_inici DESC`).all(u.id);
    const comptes = Object.fromEntries(db.prepare('SELECT apartat, count(*) n FROM merits WHERE usuari_id=? GROUP BY apartat').all(u.id).map(r => [r.apartat, r.n]));
    return send(res, 200, { merits: rows, comptes });
  }
  if (p === '/api/merits' && m === 'POST') {
    const b = await llegeixBody(req);
    const d = dadesMerit(b, res); if (!d) return;
    let doc; try { doc = desaDocument(b.document); } catch (e) { return err(res, 400, e.message); }
    const estat = d.estat_manual || calculaEstat(u.id, d, !!doc);
    const r = db.prepare(`INSERT INTO merits(usuari_id, apartat, tipus, subtipus, nom, entitat, data_inici, data_fi, hores, credits, modalitat, observacions, estat, doc_nom, doc_fitxer, organisme, acreditacio, resolucio, aprofitament, hores_pres, tematica, rol, durada, durada_unitat, nivell)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(u.id, d.apartat, d.tipus, d.subtipus, d.nom, d.entitat, d.data_inici, d.data_fi || null, d.hores, d.credits, d.modalitat, d.observacions, estat, doc?.nom || null, doc?.fitxer || null, d.organisme, d.acreditacio, d.resolucio, d.aprofitament, d.hores_pres, d.tematica, d.rol, d.durada, d.durada_unitat, d.nivell);
    const codi = Number(r.lastInsertRowid);
    db.prepare('INSERT INTO historial(merit_codi, text) VALUES (?,?)').run(codi, 'Alta de la dada per part del professional');
    db.prepare('INSERT INTO historial(merit_codi, text) VALUES (?,?)').run(codi, `Estat: ${estat} – ${ESTATS[estat]}${d.estat_manual ? ' (triat manualment per fer proves)' : ''}`);
    return send(res, 201, { codi, estat });
  }
  const mm = p.match(/^\/api\/merits\/(\d+)(\/document)?$/);
  if (mm) {
    const codi = Number(mm[1]);
    const merit = db.prepare('SELECT * FROM merits WHERE codi=? AND usuari_id=?').get(codi, u.id);
    if (!merit) return err(res, 404, 'Dada no trobada.');
    if (mm[2] && m === 'GET') {
      if (!merit.doc_fitxer) return err(res, 404, 'Sense document.');
      const buf = fs.readFileSync(path.join(UPLOADS, merit.doc_fitxer));
      const tipus = buf.subarray(0, 4).toString() === '%PDF' ? 'application/pdf' : buf[0] === 0xFF ? 'image/jpeg' : 'image/png';
      return send(res, 200, buf, { 'Content-Type': tipus, 'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(merit.doc_nom)}`, 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'" });
    }
    if (m === 'GET') {
      const { doc_fitxer, usuari_id, ...pub } = merit;
      return send(res, 200, { ...pub, historial: db.prepare('SELECT data, text FROM historial WHERE merit_codi=? ORDER BY id').all(codi) });
    }
    // Prototip: es poden modificar les dades en qualsevol estat per fer proves
    if (m === 'PUT') {
      const b = await llegeixBody(req);
      const d = dadesMerit({ ...b, apartat: merit.apartat }, res); if (!d) return;
      let doc; try { doc = desaDocument(b.document); } catch (e) { return err(res, 400, e.message); }
      const treu = !doc && b.treu_document === true;
      if ((doc || treu) && merit.doc_fitxer) fs.rmSync(path.join(UPLOADS, merit.doc_fitxer), { force: true });
      if (treu) { merit.doc_nom = null; merit.doc_fitxer = null; }
      const estat = d.estat_manual || calculaEstat(u.id, d, !!(doc || merit.doc_fitxer), codi);
      db.prepare(`UPDATE merits SET tipus=?, subtipus=?, nom=?, entitat=?, data_inici=?, data_fi=?, hores=?, credits=?, modalitat=?, observacions=?, estat=?, doc_nom=?, doc_fitxer=?, organisme=?, acreditacio=?, resolucio=?, aprofitament=?, hores_pres=?, tematica=?, rol=?, durada=?, durada_unitat=?, nivell=?, modificat=datetime('now') WHERE codi=?`)
        .run(d.tipus, d.subtipus, d.nom, d.entitat, d.data_inici, d.data_fi || null, d.hores, d.credits, d.modalitat, d.observacions, estat, doc ? doc.nom : merit.doc_nom, doc ? doc.fitxer : merit.doc_fitxer, d.organisme, d.acreditacio, d.resolucio, d.aprofitament, d.hores_pres, d.tematica, d.rol, d.durada, d.durada_unitat, d.nivell, codi);
      db.prepare('INSERT INTO historial(merit_codi, text) VALUES (?,?)').run(codi, 'Modificació per part del professional' + (doc ? ' (nou document)' : ''));
      if (estat !== merit.estat) db.prepare('INSERT INTO historial(merit_codi, text) VALUES (?,?)').run(codi, `Estat: ${estat} – ${ESTATS[estat]}`);
      return send(res, 200, { codi, estat });
    }
    if (m === 'DELETE') {
      if (merit.doc_fitxer) fs.rmSync(path.join(UPLOADS, merit.doc_fitxer), { force: true });
      db.prepare('DELETE FROM merits WHERE codi=?').run(codi);
      return send(res, 200, { ok: true });
    }
  }
  return err(res, 404, 'Ruta no trobada.');
}

/* ---------------- Fitxers estàtics ---------------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
function estatic(req, res, url) {
  let f = path.normalize(path.join(PUBLIC, decodeURIComponent(url.pathname)));
  if (!f.startsWith(PUBLIC)) return err(res, 403, 'Prohibit');
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(PUBLIC, 'index.html');
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Cache-Control': 'no-cache' });
  fs.createReadStream(f).pipe(res);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname.startsWith('/api/')) {
      // Protecció bàsica CSRF: les peticions que modifiquen dades han de venir de la mateixa pàgina
      if (req.method !== 'GET' && req.headers['x-requested-with'] !== 'app') return err(res, 403, 'Petició no permesa.');
      await api(req, res, url);
    } else estatic(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) err(res, e.message === 'massa gran' ? 413 : 400, e.message === 'massa gran' ? 'La petició és massa gran.' : 'Petició incorrecta.');
  }
}).listen(PORT, () => console.log(`Gestió de currículum en marxa: http://localhost:${PORT}`));
