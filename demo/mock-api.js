/* ===== Versió de demostració: "servidor" simulat dins del navegador =====
   Fa el mateix que server.js però desa les dades al navegador (localStorage).
   Si el navegador no deixa desar, les dades es mantenen mentre la pàgina és oberta. */
const DEMO_KEY = 'gestio-curriculum-demo-v1';
const MEM = {};
const store = {
  get() { try { return JSON.parse(localStorage.getItem(DEMO_KEY)) || null; } catch { return MEM.db || null; } },
  set(v) { MEM.db = v; try { localStorage.setItem(DEMO_KEY, JSON.stringify(v)); } catch { } },
};

/* ===== Mode núvol (Supabase) =====
   Si supabase-config.js té url i clau, les dades es desen a Supabase i es poden
   consultar des de qualsevol navegador. Si no, tot funciona en mode local. */
const SB = (typeof SUPABASE !== 'undefined' && SUPABASE.url && SUPABASE.key) ? SUPABASE : null;
const SB_TOKEN = 'gestio-curriculum-sessio';
const sbToken = () => { try { return localStorage.getItem(SB_TOKEN) || ''; } catch { return MEM.token || ''; } };
const sbSetToken = t => { MEM.token = t; try { t ? localStorage.setItem(SB_TOKEN, t) : localStorage.removeItem(SB_TOKEN); } catch { } };
async function rpc(fn, args) {
  const h = { 'Content-Type': 'application/json', apikey: SB.key };
  if (SB.key.startsWith('eyJ')) h.Authorization = 'Bearer ' + SB.key;
  let r;
  try { r = await fetch(SB.url.replace(/\/+$/, '') + '/rest/v1/rpc/' + fn, { method: 'POST', headers: h, body: JSON.stringify(args || {}) }); }
  catch { fail('No es pot connectar amb la base de dades. Revisa la connexió a internet.', 503); }
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { }
  if (!r.ok) {
    if (r.status === 404 || (j && j.code === 'PGRST202')) fail("La base de dades encara no està preparada: cal executar supabase/esquema.sql a Supabase.", 500);
    const m = (j && j.message) || 'Error de la base de dades.';
    fail(m, m === 'Sessió no iniciada.' ? 401 : 400);
  }
  return j;
}
async function sbApi(path, opts) {
  const b = opts.body || {}, method = opts.method || 'GET', url = new URL(path, 'http://demo'), p = url.pathname;
  if (p === '/api/valida-dni') {
    const dni = validaDoc(b.dni); if (!dni) return { valid: false, missatge: 'Format o lletra incorrectes.' };
    const ex = await rpc('rrhh_dni_existeix', { p_dni: dni });
    return { valid: !ex, dni, missatge: ex ? 'Aquest DNI/NIE ja està registrat.' : "Número d'identificació correcte." };
  }
  if (p === '/api/registre') {
    const dni = validaDoc(b.dni); if (!dni) fail('El DNI/NIE no és vàlid.');
    clauOk(b.clau); if (b.clau !== b.clau2) fail('Les claus no coincideixen.');
    if (!String(b.pregunta || '').trim() || normR(b.resposta).length < 2) fail('La pregunta i la resposta de seguretat són obligatòries.');
    const d = dadesU(b);
    sbSetToken(await rpc('rrhh_registre', { p_dni: dni, p_clau: b.clau, p_pregunta: String(b.pregunta).trim(), p_resposta: normR(b.resposta), p_perfil: d }));
    return { ok: true, dni };
  }
  if (p === '/api/login') {
    const dni = validaDoc(b.dni); if (!dni) fail("Nom d'usuari o clau incorrectes.", 401);
    const r = await rpc('rrhh_login', { p_dni: dni, p_clau: b.clau || '' });
    if (r.error) fail(r.error, 401);
    sbSetToken(r.token); return { ok: true };
  }
  if (p === '/api/logout') { await rpc('rrhh_logout', { p_token: sbToken() }).catch(() => { }); sbSetToken(''); return { ok: true }; }
  if (p === '/api/recuperar/pregunta') { const dni = validaDoc(b.dni); if (!dni) fail('No hi ha cap usuari registrat amb aquest DNI/NIE.', 404); return { pregunta: await rpc('rrhh_pregunta', { p_dni: dni }) }; }
  if (p === '/api/recuperar') {
    const dni = validaDoc(b.dni); if (!dni) fail('Usuari no trobat.', 404);
    clauOk(b.clau); if (b.clau !== b.clau2) fail('Les claus no coincideixen.');
    const e = await rpc('rrhh_recupera', { p_dni: dni, p_resposta: normR(b.resposta), p_clau: b.clau }); if (e) fail(e, 401);
    return { ok: true };
  }
  if (!sbToken()) fail('Sessió no iniciada.', 401);
  if (p === '/api/canvi-clau') {
    clauOk(b.clau); if (b.clau !== b.clau2) fail('Les claus noves no coincideixen.');
    await rpc('rrhh_canvi_clau', { p_token: sbToken(), p_actual: b.actual || '', p_nova: b.clau }); return { ok: true };
  }
  if (p === '/api/clau-temporal') return { email: await rpc('rrhh_clau_temporal', { p_token: sbToken() }) };
  const db = await sbCarrega(), u = db.usuaris[0];
  let canvi = false;
  const res = await rutes(db, u, p, url, b, method, () => { canvi = true; });
  if (canvi) await sbDesa(db);
  return res;
}
async function sbCarrega() {
  const r = await rpc('rrhh_llegeix', { p_token: sbToken() }), d = r.dades || {};
  return { usuaris: [{ ...r.perfil, id: 1, dni: r.dni }], merits: (d.merits || []).map(m => ({ ...m, usuari: 1 })), seq: d.seq || 6500000, sessio: r.dni,
    carrera: d.carrera ? { 1: d.carrera } : {}, borsa: d.borsa ? { 1: d.borsa } : {}, conv: d.conv ? { 1: d.conv } : {}, formacio: d.formacio ? { 1: d.formacio } : {}, trasllat: d.trasllat ? { 1: d.trasllat } : {}, cites: d.cites ? { 1: d.cites } : {} };
}
async function sbDesa(db) {
  const tok = sbToken();
  for (const m of db.merits) if (m.doc_dades) { await rpc('rrhh_doc_desa', { p_token: tok, p_codi: m.codi, p_nom: m.doc_nom, p_dades: m.doc_dades }); m.doc_dades = null; }
  const { id, dni, ...perfil } = db.usuaris[0];
  await rpc('rrhh_desa', { p_token: tok, p_perfil: perfil, p_dades: { merits: db.merits.map(({ usuari, doc_dades, ...m }) => m), seq: db.seq, carrera: db.carrera[1] || null, borsa: db.borsa[1] || null, conv: db.conv[1] || null, formacio: db.formacio[1] || null, trasllat: db.trasllat[1] || null, cites: (db.cites || {})[1] || null } });
}

function demoDB() { return store.get() || { usuaris: [], merits: [], seq: 6500000, sessio: null }; }
const NIVELLS_DEMO = {
  'Títol acadèmic oficial': ["Certificat d'escolaritat o equivalent", 'Educació primària o equivalent', 'E.S.O. o equivalent', 'Batxillerat o equivalent', 'Títol de Tècnic Especialista de Grau Mig o equivalent', 'Títol de Tècnic Especialista de Grau Superior o equivalent', 'Diplomatura', 'Primer cicle Llicenciatura o equivalent', 'Llicenciatura', 'Examen de grau de final de Llicenciatura (anterior a Bolonya)', "Grau de l'Espai Europeu d'Educació Superior", "Màster universitari de l'Espai Europeu d'Educació Superior", 'Especialitat Ciències de la salut'],
  'Homologació de títol oficial': ['Educació primària o equivalent', 'E.S.O. o equivalent', 'Batxillerat o equivalent', 'Títol de Tècnic Especialista de Grau Mig o equivalent', 'Títol de Tècnic Especialista de Grau Superior o equivalent', 'Diplomatura', 'Primer cicle Llicenciatura o equivalent', 'Llicenciatura', 'Examen de grau de final de Llicenciatura (anterior a Bolonya)', "Grau de l'Espai Europeu d'Educació Superior", 'Especialitat Diplomatura', 'Especialitat Llicenciatura (només de Ciències de la Salut)'],
  "Curs d'anivellació de ATS a DUI": ['Diplomatura'],
  'Estudis de Doctorat': ['Doctorat', 'Cursos de Doctorat'],
};
const APARTATS_DEMO = {
  acad: { 'Formació reglada': ['Títol acadèmic oficial', 'Homologació de títol oficial', "Curs d'anivellació de ATS a DUI", 'Estudis de Doctorat'] },
  exp: { 'Serveis prestats': ['Institució sanitària pública', 'Institució sanitària concertada', 'Sector privat', 'Estranger / UE'] },
  fc: { 'Formació continuada': ['Curs', 'Taller', 'Sessió clínica', 'Congrés/Meeting', 'Conferència', 'Estada formativa / formació Inter centres', 'Jornada', 'Seminari', 'Xerrada/Col·loqui/Taula rodona'],
          'Formació certificats habilitants': ["Prova ACOE / ECOE (prova d'avaluació de competències objectiva i estructurada)", 'Certificat ACTIC (Competències en tecnologies de la comunicació i la informació)', 'Habilitació com a Logopeda del SNS', 'Habilitació com a metge de família del SNS (RD853/1993 i altra normativa aplicable)', "Diploma de Metge d'Empresa", "Diploma d'assistència obstètrica (Matrona), segons decret de 18/01/1957, modificat pel RD 2287/1980", 'Capacitació en Medicina del Treball per a ATS/DUI', "Diploma d'ATS d'empresa", 'Formació de tècnic de prevenció de nivell bàsic (RD 39/1997)', 'Formació de tècnic de prevenció de nivell intermedi (RD 39/1997)', 'Formació de tècnic de prevenció de nivell superior (RD 39/1997)', 'Especialitats de prevenció de riscos laborals (RD 39/1997)', "Director/supervisor d'instal·lacions de Radiodiagnòstic", "Operador d'instal·lacions de Radiodiagnòstic", "Supervisor d'instal·lacions Radiactives", "Operador d'instal·lacions Radiactives", 'C.A.P. (Certificat Aptitud Pedagògica)', 'Altres habilitacions i certificats de professionalitat'],
          'Diploma de Sanitat': ['Diploma de Sanitat'],
          "Carnet professional (personal d'ofici)": ["Carnet d'electricista", 'Carnet de calefactor', 'Carnet de llauner', 'Carnet de gas', "Carnet de manipulador d'aliments"],
          "Títols oficials d'idiomes": ['Català', 'Espanyol', 'Anglès', 'Francès', 'Alemany'],
          "Formació per a l'obtenció d'un títol oficial d'idiomes": ["Formació per a l'obtenció d'un títol oficial d'idiomes"],
          'Mestratges i postgraus de títols propis': ['Postgrau', 'Mestratge'] },
  doc: { 'Docència': ['Tutoria de pràctiques', 'Docent en activitat acreditada', 'Professor/a associat/da', 'Tutor/a de residents'] },
  rec: { 'Recerca': ['Article en revista', 'Comunicació oral', 'Pòster', 'Projecte de recerca', 'Tesi doctoral', 'Capítol de llibre'] },
  alt: { 'Altres coneixements': ['Informàtica', 'Idiomes (no oficial)', 'Gestió', 'Altres'] },
  cert: { 'Altres certificacions': ['Acreditació professional', 'Premi o reconeixement', 'Comissions i grups de treball', 'Altres'] },
};
const ESTATS_DEMO = { C: 'Correcte', 'PVA/PCL': 'Pendent de validar i classificar', PCL: 'Pendent de classificar', PVA: 'Pendent de validar', AII: 'Acreditació documental incompleta o incorrecta', DUP: 'Duplicat' };
async function hashDemo(text, salt) {
  salt = salt || Math.random().toString(36).slice(2, 12);
  let h;
  try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + text)); h = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  catch { h = [...(salt + text)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7).toString(16); }
  return salt + ':' + h;
}
const verifDemo = async (t, s) => (await hashDemo(t, s.split(':')[0])) === s;
const normR = r => String(r || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const fail = (m, status = 400) => { const e = new Error(m); e.status = status; throw e; };
const avui = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
function clauAleatoria() {
  const L = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ', N = '23456789', r = new Uint32Array(10); crypto.getRandomValues(r);
  const c = [...r].map((x, i) => i < 7 ? L[x % L.length] : N[x % N.length]);
  for (let i = c.length - 1; i > 0; i--) { const j = r[i] % (i + 1); [c[i], c[j]] = [c[j], c[i]]; }
  return c.join('');
}
const emmascara = e => e.split('@')[0].slice(0, 2) + '***@' + e.split('@')[1];
function clauOk(c) { if (typeof c !== 'string' || c.length < 8) fail('La clau ha de tenir com a mínim 8 caràcters.'); if (!/[A-Za-z]/.test(c) || !/\d/.test(c)) fail('La clau ha de contenir lletres i números.'); }
function perfilDemo(u) { const { clau_hash, resposta_hash, pregunta, intents, bloq, clau_temp, clau_temp_caduca, ...p } = u; return p; }
function dadesU(b) {
  const t = (v, n) => String(v ?? '').trim().slice(0, n);
  const d = { nom: t(b.nom, 60), cognom1: t(b.cognom1, 60), cognom2: t(b.cognom2, 60), data_naixement: t(b.data_naixement, 10), telefon: t(b.telefon, 20), email: t(b.email, 120), sexe: t(b.sexe, 10), municipi: t(b.municipi, 80), codi_postal: t(b.codi_postal, 5), adreca: t(b.adreca, 160) };
  if (!d.nom || !d.cognom1) fail('El nom i el primer cognom són obligatoris.');
  if (!d.data_naixement || d.data_naixement > new Date().toISOString().slice(0, 10)) fail('La data de naixement no és vàlida.');
  if (!['Home', 'Dona'].includes(d.sexe)) fail('Cal indicar el sexe.');
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) fail("L'adreça de correu no és vàlida.");
  if (d.codi_postal && !/^\d{5}$/.test(d.codi_postal)) fail('El codi postal ha de tenir 5 xifres.');
  return d;
}
function dadesM(b) {
  const t = (v, n = 250) => String(v ?? '').trim().slice(0, n);
  if (!APARTATS_DEMO[b.apartat]) fail('Apartat no vàlid.');
  if (!(APARTATS_DEMO[b.apartat][b.tipus] || []).includes(b.subtipus)) fail('Tipus o subtipus no vàlid.');
  const d = { apartat: b.apartat, tipus: b.tipus, subtipus: b.subtipus, nom: t(b.nom), entitat: t(b.entitat, 200), data_inici: t(b.data_inici, 10), data_fi: t(b.data_fi, 10) || null,
    hores: b.hores === '' || b.hores == null ? null : Number(b.hores), credits: b.credits === '' || b.credits == null ? null : Number(b.credits), modalitat: t(b.modalitat, 30), observacions: t(b.observacions, 1000),
    organisme: t(b.organisme, 100), acreditacio: t(b.acreditacio, 100), resolucio: t(b.resolucio, 60), aprofitament: t(b.aprofitament, 3),
    hores_pres: b.hores_pres === '' || b.hores_pres == null ? null : Number(b.hores_pres), tematica: t(b.tematica, 150),
    rol: t(b.rol, 40), durada: b.durada === '' || b.durada == null ? null : Number(b.durada), durada_unitat: t(b.durada_unitat, 10), nivell: b.apartat === 'acad' || b.apartat === 'fc' ? t(b.nivell, 120) : '' };
  if (d.apartat === 'fc' && d.tipus === 'Formació continuada') {
    const falta = [['modalitat', 'la modalitat'], ['rol', 'el paper del subjecte'], ['organisme', "el tipus d'organisme"], ['acreditacio', "qui acredita l'activitat"], ['tematica', 'la temàtica']].filter(([k]) => !d[k]).map(([, x]) => x);
    if (falta.length) fail('Falta indicar ' + falta.join(', ') + '.');
  }
  if (d.apartat === 'acad' && !d.data_inici) d.data_inici = d.data_fi || '';
  if (d.apartat === 'acad' && !(NIVELLS_DEMO[d.subtipus] || []).includes(d.nivell)) fail('Cal indicar el nivell del títol.');
  if (!d.nom) fail('El nom descriptiu és obligatori.');
  if (!d.entitat) fail("L'entitat és obligatòria.");
  if (!d.data_inici) fail("La data d'inici és obligatòria.");
  if (d.data_fi && d.data_fi < d.data_inici) fail("La data de finalització no pot ser anterior a la d'inici.");
  return d;
}
const estatDe = (db, uid, d, teDoc, excl = 0) => db.merits.some(m => m.usuari === uid && m.codi !== excl && m.apartat === d.apartat && m.nom.toLowerCase() === d.nom.toLowerCase() && m.data_inici === d.data_inici) ? 'DUP' : teDoc ? 'PVA/PCL' : 'AII';
function publicM(m) { const { usuari, doc_dades, ...p } = m; return p; }

async function api(path, opts = {}) {
  await new Promise(r => setTimeout(r, 120)); // petita espera, com un servidor real
  const db = demoDB(), b = opts.body || {}, method = opts.method || 'GET';
  const url = new URL(path, 'http://demo'), p = url.pathname;
  const desa = () => store.set(db);
  try {
    if (SB) return await sbApi(path, opts);
    if (p === '/api/valida-dni') { const dni = validaDoc(b.dni); if (!dni) return { valid: false, missatge: 'Format o lletra incorrectes.' }; const ex = db.usuaris.some(u => u.dni === dni); return { valid: !ex, dni, missatge: ex ? 'Aquest DNI/NIE ja està registrat.' : "Número d'identificació correcte." }; }
    if (p === '/api/registre') {
      const dni = validaDoc(b.dni); if (!dni) fail('El DNI/NIE no és vàlid.');
      if (db.usuaris.some(u => u.dni === dni)) fail('Aquest DNI/NIE ja està registrat.', 409);
      clauOk(b.clau); if (b.clau !== b.clau2) fail('Les claus no coincideixen.');
      if (!String(b.pregunta || '').trim() || normR(b.resposta).length < 2) fail('La pregunta i la resposta de seguretat són obligatòries.');
      const d = dadesU(b);
      db.usuaris.push({ id: db.usuaris.length + 1, dni, ...d, pregunta: String(b.pregunta).trim(), clau_hash: await hashDemo(b.clau), resposta_hash: await hashDemo(normR(b.resposta)), intents: 0, bloq: 0 });
      db.sessio = dni; desa(); return { ok: true, dni };
    }
    if (p === '/api/login') {
      const dni = validaDoc(b.dni), u = dni && db.usuaris.find(x => x.dni === dni);
      if (u && u.bloq > Date.now()) fail(`Massa intents fallits. Torna-ho a provar d'aquí a ${Math.ceil((u.bloq - Date.now()) / 60000)} minuts.`, 429);
      if (!u || !(await verifDemo(b.clau || '', u.clau_hash))) { if (u) { u.intents++; if (u.intents >= 5) { u.intents = 0; u.bloq = Date.now() + 15 * 60000; } desa(); } fail("Nom d'usuari o clau incorrectes.", 401); }
      u.intents = 0; u.bloq = 0; db.sessio = dni; desa(); return { ok: true };
    }
    if (p === '/api/logout') { db.sessio = null; desa(); return { ok: true }; }
    if (p === '/api/recuperar/pregunta') { const dni = validaDoc(b.dni), u = dni && db.usuaris.find(x => x.dni === dni); if (!u) fail('No hi ha cap usuari registrat amb aquest DNI/NIE.', 404); return { pregunta: u.pregunta }; }
    if (p === '/api/recuperar') {
      const dni = validaDoc(b.dni), u = dni && db.usuaris.find(x => x.dni === dni); if (!u) fail('Usuari no trobat.', 404);
      if (!(await verifDemo(normR(b.resposta), u.resposta_hash))) fail('La resposta no és correcta.', 401);
      clauOk(b.clau); if (b.clau !== b.clau2) fail('Les claus no coincideixen.');
      u.clau_hash = await hashDemo(b.clau); desa(); return { ok: true };
    }
    const u = db.usuaris.find(x => x.dni === db.sessio);
    if (!u) { const e = new Error('Sessió no iniciada.'); e.status = 401; throw e; }
    if (p === '/api/canvi-clau') {
      const temp = u.clau_temp && u.clau_temp_caduca > Date.now() && await verifDemo(b.actual || '', u.clau_temp);
      if (!temp && !(await verifDemo(b.actual || '', u.clau_hash))) fail('La clau actual no és correcta.', 401);
      clauOk(b.clau); if (b.clau !== b.clau2) fail('Les claus noves no coincideixen.');
      u.clau_hash = await hashDemo(b.clau); delete u.clau_temp; delete u.clau_temp_caduca; desa(); return { ok: true };
    }
    if (p === '/api/clau-temporal') {
      // Sense servidor no es pot enviar cap correu: es mostra la clau en un correu simulat
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(u.email || '')) fail('No tens cap correu electrònic vàlid a Dades personals.');
      const clau = clauAleatoria(); u.clau_temp = await hashDemo(clau); u.clau_temp_caduca = Date.now() + 30 * 60000; desa();
      return { email: emmascara(u.email), simulat: true, clau };
    }
    return await rutes(db, u, p, url, b, method, desa);
  } catch (e) {
    if (e.status === 401 && !path.startsWith('/api/login') && !path.startsWith('/api/recuperar') && !path.startsWith('/api/canvi-clau')) { ME = null; if (!location.hash.match(/^#\/(login|alta|recuperar)/)) location.hash = '#/login'; }
    throw e;
  }
}

/* Rutes amb sessió iniciada: les fan servir el mode local i el mode Supabase */
async function rutes(db, u, p, url, b, method, desa) {
  if (p === '/api/jo' && method === 'GET') return perfilDemo(u);
  if (p === '/api/jo' && method === 'PUT') { Object.assign(u, dadesU(b)); desa(); return perfilDemo(u); }
  if (p === '/api/cites') {
    db.cites = db.cites || {};
    const st = db.cites[u.id] || CITA.seed();
    if (method === 'GET') return st;
    const resultat = CITA.aplica(st, b.accio, b.dades, db.merits.filter(m => m.usuari === u.id).map(m => m.codi)); db.cites[u.id] = st; desa();
    return { ...st, resultat };
  }
  if (p === '/api/trasllat') {
    db.trasllat = db.trasllat || {};
    const st = db.trasllat[u.id] || TRAS.seed();
    if (method === 'GET') return { ...st, resolucions: TRAS.resolucions() };
    const resultat = TRAS.aplica(st, b.accio, b.dades); db.trasllat[u.id] = st; desa();
    return { ...st, resolucions: TRAS.resolucions(), resultat };
  }
  if (p === '/api/formacio') {
    db.formacio = db.formacio || {};
    const st = db.formacio[u.id] || FORMA.seed();
    if (method === 'GET') return { ...st, cataleg: FORMA.cataleg() };
    const resultat = FORMA.aplica(st, b.accio, b.dades); db.formacio[u.id] = st; desa();
    return { ...st, cataleg: FORMA.cataleg(), resultat };
  }
  if (p === '/api/conv') {
    db.conv = db.conv || {};
    const nou = !db.conv[u.id], st = db.conv[u.id] || CONV.seed(u);
    if (method === 'GET') return { ...st, convocatories: CONV.convocatories() };
    const resultat = CONV.aplica(st, b.accio, b.dades); db.conv[u.id] = st; desa();
    return { ...st, convocatories: CONV.convocatories(), resultat };
  }
  if (p.startsWith('/api/borsa')) {
    db.borsa = db.borsa || {};
    if (!db.borsa[u.id]) { db.borsa[u.id] = BORSA.seed(u); desa(); }
    const st = db.borsa[u.id];
    if (p === '/api/borsa' && method === 'GET') return st;
    if (p === '/api/borsa' && method === 'PUT') { BORSA.aplica(st, b.seccio, b.dades); desa(); return st; }
    if (p === '/api/borsa/estat') { BORSA.canviaEstat(st, b.accio); desa(); return st; }
  }
  if (p.startsWith('/api/carrera')) {
    db.carrera = db.carrera || {};
    if (!db.carrera[u.id]) { db.carrera[u.id] = CARRERA.seed(u); desa(); }
    const st = db.carrera[u.id];
    const meritsCV = () => db.merits.filter(m => m.usuari === u.id);
    if (CARRERA.actualitzaFases(st, null, meritsCV())) desa();
    const resp = () => ({ ...st, campanyes: CARRERA.campanyes(), grups: CARRERA.GRUPS, nivellsReq: CARRERA.NIVELLS });
    if (p === '/api/carrera' && method === 'GET') return resp();
    if (p === '/api/carrera/sollicituds' && method === 'POST') { const s = CARRERA.novaSollicitud(st, b, u, db.merits.filter(m => m.usuari === u.id)); desa(); return s; }
    const mn = p.match(/^\/api\/carrera\/nivells\/(\d+)$/);
    if (mn && method === 'DELETE') { const r = CARRERA.eliminaNivell(st, Number(mn[1])); desa(); return r; }
    const md = p.match(/^\/api\/carrera\/sollicituds\/([\w-]+)$/);
    if (md && method === 'DELETE') { const r = CARRERA.elimina(st, md[1]); desa(); return r; }
    const ms = p.match(/^\/api\/carrera\/sollicituds\/([\w-]+)\/(renuncia|resoldre)$/);
    if (ms) { const s = ms[2] === 'renuncia' ? CARRERA.renuncia(st, ms[1]) : CARRERA.simulaResolucio(st, ms[1], null, meritsCV()); desa(); return s; }
  }
  if (p === '/api/cataleg') return { apartats: APARTATS_DEMO, estats: ESTATS_DEMO, nivells: NIVELLS_DEMO };
  const mine = db.merits.filter(m => m.usuari === u.id);
  if (p === '/api/merits' && method === 'GET') {
    const ap = url.searchParams.get('apartat');
    const comptes = {}; mine.forEach(m => comptes[m.apartat] = (comptes[m.apartat] || 0) + 1);
    return { merits: mine.filter(m => !ap || m.apartat === ap).map(publicM), comptes };
  }
  if (p === '/api/merits' && method === 'POST') {
    const d = dadesM(b), doc = b.document;
    if (doc && doc.dades && doc.dades.length > 7 * 1024 * 1024) fail('El document supera els 5 MB.');
    const manual = ESTATS_DEMO[b.estat_manual] ? b.estat_manual : '';
    const estat = manual || estatDe(db, u.id, d, !!doc);
    const codi = ++db.seq;
    db.merits.push({ codi, usuari: u.id, ...d, estat, cc: 0, au: 0, doc_nom: doc ? doc.nom : null, doc_dades: doc ? doc.dades : null, creat: avui(), historial: [{ data: avui(), text: 'Alta de la dada per part del professional' }, { data: avui(), text: `Estat: ${estat} – ${ESTATS_DEMO[estat]}${manual ? ' (triat manualment per fer proves)' : ''}` }] });
    desa(); return { codi, estat };
  }
  const mm = p.match(/^\/api\/merits\/(\d+)$/);
  if (mm) {
    const m = mine.find(x => x.codi === Number(mm[1])); if (!m) fail('Dada no trobada.', 404);
    if (method === 'GET') return publicM(m);
    if (method === 'PUT') {
      const d = dadesM({ ...b, apartat: m.apartat }), doc = b.document;
      if (!doc && b.treu_document === true) { m.doc_nom = null; m.doc_dades = null; }
      const estat = (ESTATS_DEMO[b.estat_manual] ? b.estat_manual : '') || estatDe(db, u.id, d, !!(doc || m.doc_nom), m.codi);
      Object.assign(m, d); if (doc) { m.doc_nom = doc.nom; m.doc_dades = doc.dades; }
      m.historial.push({ data: avui(), text: 'Modificació per part del professional' + (doc ? ' (nou document)' : '') });
      if (estat !== m.estat) m.historial.push({ data: avui(), text: `Estat: ${estat} – ${ESTATS_DEMO[estat]}` });
      m.estat = estat; desa(); return { codi: m.codi, estat };
    }
    if (method === 'DELETE') { db.merits = db.merits.filter(x => x !== m); desa(); return { ok: true }; }
  }
  fail('Ruta no trobada.', 404);
}

async function obreDoc(codi) {
  let m = SB ? await rpc('rrhh_doc_llegeix', { p_token: sbToken(), p_codi: codi }).catch(e => (toast(e.message), null)) : demoDB().merits.find(x => x.codi === codi);
  if (m && SB) m = { doc_nom: m.nom, doc_dades: m.dades };
  if (!m || !m.doc_dades) return toast('Document no disponible');
  const bin = atob(m.doc_dades), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  const tipus = /\.pdf$/i.test(m.doc_nom) ? 'application/pdf' : /\.png$/i.test(m.doc_nom) ? 'image/png' : 'image/jpeg';
  const url = URL.createObjectURL(new Blob([arr], { type: tipus }));
  const w = window.open(url, '_blank'); if (!w) { const a = document.createElement('a'); a.href = url; a.download = m.doc_nom; a.click(); }
}
