/* Lògica compartida de Carrera professional.
   La fa servir el servidor (require) i la versió de demostració (inclosa a la pàgina). */
(function (root) {
  'use strict';

  /* Campanyes: la campanya ordinària de l'any Y+1 té les inscripcions obertes de l'1 al 31 de desembre de l'any Y.
     La resta de l'any les inscripcions estan tancades. */
  function campanyes(data) {
    const d = data || avui(), y = d.getUTCFullYear(), des = d.getUTCMonth() === 11;
    const ord = (any, ob) => ({ id: 'CO' + any, nom: `Campanya Ordinària ${any} Nivells 1, 2, 3 i 4`, info: `Campanya Ordinària de Carrera Professional per tots els grups professionals Nivells 1, 2, 3 i 4. Inscripcions de l'1 al 31 de desembre de ${any - 1}.`,
      oberta: ob, ini: `${any - 1}-12-01`, fi: `${any - 1}-12-31` });
    return [ord(y + 1, des), ord(y, false),
      { id: 'CE' + y, nom: `Campanya Extraordinària ${y} Nivell 1`, info: 'Campanya Extraordinària per a professionals de nou accés. Només Nivell 1', oberta: false, ini: '', fi: '' }];
  }
  /* Calendari de la resolució: la provisional es publica a l'octubre i la definitiva al novembre de l'any de la campanya.
     Fins aleshores la sol·licitud està pendent. */
  function calendari(s) {
    /* Les inscripcions són al desembre: la resolució arriba l'octubre i el novembre de l'any següent al registre. */
    const any = Number(String(s.data).slice(0, 4)) + 1 || Number(String(s.campanya).slice(2));
    return { provisional: `${any}-10-01`, definitiva: `${any}-11-01` };
  }
  /* Resultat de cada nivell: Atorgat, Denegat o Exclòs. */
  const RESULTATS = ['Atorgat', 'Denegat', 'Exclòs'];
  /* credits: crèdits de formació continuada valorats (si no s'indiquen, no es comprova el mínim). */
  function resultatNivell(state, n, credits) {
    const niv = NIVELLS.find(x => x.n === n), sp = serveisPrestats(state.vinculacions);
    /* Exclòs: només si no arriba als anys de serveis del nivell. Denegat: només per crèdits. Ho pot demanar qualsevol professional. */
    if (sp.anysDecimals < niv.anys) return { estat: 'Exclòs', motiu: `No arriba als ${niv.anys} anys de serveis prestats que demana el nivell ${n} (en té ${sp.anys}).` };
    if (credits != null && credits < 7) return { estat: 'Denegat', motiu: `No arriba al mínim de 7 crèdits de formació continuada (en té ${String(Math.round(credits * 100) / 100).replace('.', ',')}).` };
    return { estat: 'Atorgat', motiu: '' };
  }
  const atorgat = e => e === 'Atorgat' || e === 'Favorable';
  const GRUPS = {
    'Administratius': ['Auxiliar administratiu/va', 'Administratiu/va', 'Gestor/a de la funció administrativa'],
    'Infermeria': ['Infermer/a', 'Infermer/a especialista'],
    'Tècnics sanitaris': ["Tècnic/a en cures auxiliars d'infermeria", 'Tècnic/a superior sanitari/ària'],
    'Serveis generals': ['Zelador/a', 'Telefonista', 'Personal de bugaderia'],
    'Facultatius': ['Metge/essa', 'Farmacèutic/a', 'Psicòleg/òloga clínic/a'],
  };
  const NIVELLS = [
    { n: 1, anys: 5, text: "5 anys, o més, de serveis prestats amb vinculació de propietat o temporal." },
    { n: 2, anys: 11, text: "11 anys, o més, de serveis prestats amb vinculació de propietat o temporal." },
    { n: 3, anys: 18, text: "18 anys, o més, de serveis prestats amb vinculació de propietat o temporal." },
    { n: 4, anys: 25, text: "25 anys, o més, de serveis prestats amb vinculació de propietat o temporal." },
  ];
  const ESTATS_SOL = { REG: 'Pendent de resolució', PROV: 'Resolució provisional', RES: 'Resolució definitiva', REN: 'Renunciada' };

  const iso = d => d.toISOString().slice(0, 10);
  const addDays = (d, n) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x; };
  const avui = () => { const d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); };

  /* Expedient d'exemple (fictici): al sistema real el carrega RRHH. */
  function seed(user) {
    const t = avui(), y = t.getUTCFullYear();
    const D = (yy, mm, dd) => iso(new Date(Date.UTC(yy, mm - 1, dd)));
    const cat = 'Auxiliar administratiu/va', grup = 'D';
    const v = [
      ['Estatutari fix', 'Nomenament estatutari fix', D(y - 1, 3, 1), ''],
      ['Interí', 'Nomenament per a plaça vacant', D(y - 4, 2, 1), D(y - 1, 2, 28)],
      ['Substitució', 'Nomenament de substitució', D(y - 5, 9, 15), D(y - 5, 12, 31)],
      ['Eventual', "Nomenament eventual per acumulació de tasques", D(y - 6, 6, 1), D(y - 6, 9, 30)],
      ['Substitució', 'Nomenament de substitució', D(y - 6, 1, 8), D(y - 6, 5, 20)],
      ['Eventual', 'Nomenament eventual de programa', D(y - 7, 10, 1), D(y - 7, 12, 31)],
      ['Eventual', 'Nomenament eventual de programa', D(y - 7, 6, 15), D(y - 7, 9, 15)],
      ['Substitució', 'Nomenament de substitució', D(y - 8, 11, 2), D(y - 7, 3, 31)],
      ['Eventual', "Nomenament eventual per acumulació de tasques", D(y - 8, 7, 1), D(y - 8, 8, 31)],
    ].map(([vinculacio, tipus, ini, fi], i) => ({ id: i + 1, vinculacio, tipus, categoria: cat, grup, ini, fi, centre: 'Hospital Universitari (exemple)', jornada: 100 }));
    return {
      generat: iso(t),
      info: { grupProfessional: 'Administratius', categoria: cat, vinculacio: 'Estatutari fix', situacio: 'Servei actiu', divisio: 'Hospitalària', gerencia: 'Barcelona', ambit: 'Hospital Universitari (exemple)', sap: 'Hospital Universitari (exemple)', up: "Unitat d'atenció a l'usuari" },
      actual: {
        vinculacio: 'Estatutari fix', especificacio: 'Àrea funcional de gestió i serveis', tipus: 'Nomenament estatutari fix', iniciVincle: v[0].ini, fiVincle: '',
        administracio: 'Generalitat de Catalunya', categoria: cat, grup,
        situacio: 'Servei actiu', iniciSituacio: v[0].ini, fiSituacio: '',
        lloc: 'Lloc d\'auxiliar administratiu/va', titulacio: 'Batxillerat o equivalent', forma: 'Plaça en propietat', iniciOcupacio: v[0].ini, fiOcupacio: '',
      },
      vinculacions: v,
      sollicituds: [],
      nivells: [],
      seq: 100,
    };
  }

  /* Serveis prestats: suma de dies sense comptar dues vegades els solapaments. */
  function serveisPrestats(vinculacions, finsA) {
    const lim = finsA ? new Date(finsA + 'T00:00:00Z') : avui();
    const trams = vinculacions.map(v => [new Date(v.ini + 'T00:00:00Z'), v.fi ? new Date(v.fi + 'T00:00:00Z') : lim])
      .map(([a, b]) => [a, b > lim ? lim : b]).filter(([a, b]) => b >= a).sort((x, y) => x[0] - y[0]);
    let dies = 0, cur = null;
    for (const [a, b] of trams) {
      if (!cur || a > addDays(cur[1], 1)) { if (cur) dies += Math.round((cur[1] - cur[0]) / 864e5) + 1; cur = [a, b]; }
      else if (b > cur[1]) cur[1] = b;
    }
    if (cur) dies += Math.round((cur[1] - cur[0]) / 864e5) + 1;
    return { dies, anys: Math.floor(dies / 365), mesos: Math.floor((dies % 365) / 30), diesResta: (dies % 365) % 30, anysDecimals: dies / 365 };
  }
  const diesTram = (v, lim) => { const a = new Date(v.ini + 'T00:00:00Z'), b = v.fi ? new Date(v.fi + 'T00:00:00Z') : (lim || avui()); return Math.max(0, Math.round((b - a) / 864e5) + 1); };

  function compleix(state, n) {
    const niv = NIVELLS.find(x => x.n === n), sp = serveisPrestats(state.vinculacions);
    const motius = [];
    if (sp.anysDecimals < niv.anys) motius.push(`cal ${niv.anys} anys de serveis (en tens ${sp.anys})`);
    return { ok: !motius.length, motius };
  }

  function err(m) { const e = new Error(m); e.status = 400; return e; }

  /* Crea una sol·licitud. merits: llista de mèrits del currículum (s'hi "aboquen"). */
  function novaSollicitud(state, b, user, merits) {
    const camp = campanyes().find(c => c.id === b.campanya);
    if (!camp) throw err('Cal triar una campanya.');
    if (!camp.oberta) throw err("Les inscripcions d'aquesta campanya estan tancades. S'obren de l'1 al 31 de desembre.");
    if (state.sollicituds.some(s => s.campanya === camp.id && s.estat !== 'REN')) throw err('Ja tens una sol·licitud registrada en aquesta campanya. La pots consultar a l\'històric.');
    if (!GRUPS[b.grup] || !GRUPS[b.grup].includes(b.categoria)) throw err('El grup o la categoria professional no són vàlids.');
    const nivells = [...new Set((b.nivells || []).map(Number))].filter(n => NIVELLS.some(x => x.n === n)).sort();
    if (!nivells.length) throw err('Cal marcar almenys un nivell.');
    const email = String(b.email || '').trim().slice(0, 120);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw err("Cal indicar una adreça de correu electrònic vàlida.");
    if (b.alliberat4 && b.alliberatParcial) throw err('Només pots marcar una de les opcions d\'alliberat sindical.');
    state.seq++;
    const sp = serveisPrestats(state.vinculacions);
    const s = {
      id: camp.id + '-' + String(state.seq).padStart(6, '0'), campanya: camp.id, campanyaNom: camp.nom,
      grup: b.grup, categoria: b.categoria, nivells, promocioInterna: !!b.promocioInterna, email,
      alliberat4: !!b.alliberat4, alliberatParcial: !!b.alliberatParcial,
      data: new Date().toISOString().slice(0, 19).replace('T', ' '), estat: 'REG', fases: [{ estat: 'REG', data: new Date().toISOString().slice(0, 10) }],
      serveis: { dies: sp.dies, anys: sp.anys, mesos: sp.mesos, diesResta: sp.diesResta },
      merits: foto(merits),
      info: { ...state.info },
    };
    state.sollicituds.unshift(s);
    return s;
  }
  function renuncia(state, id) {
    const s = state.sollicituds.find(x => x.id === id);
    if (!s) throw err('Sol·licitud no trobada.');
    if (s.estat !== 'REG' && s.estat !== 'PROV') throw err('Només es pot renunciar a una sol·licitud que encara no té la resolució definitiva.');
    s.estat = 'REN'; s.dataRenuncia = new Date().toISOString().slice(0, 19).replace('T', ' ');
    (s.fases = s.fases || []).push({ estat: 'REN', data: s.dataRenuncia.slice(0, 10) });
    return s;
  }
  /* Només per al prototip: fa avançar la sol·licitud a la fase següent, com ho faria RRHH.
     Pendent → Resolució provisional (amb el resultat de cada nivell) → Resolució definitiva (els nivells passen a «Nivells resolts»). */
  /* ---- Valoració de la formació continuada: mateixos criteris que la calculadora de FC ----
     Només compta el que està validat (C); 0,08 crèdits/h presencial o videoconferència, 0,06 online amb aprofitament;
     combinacions organisme + acreditació vàlides; mínim d'hores; topalls: 10 de transversal i 20 en total (mínim exigit: 7). */
  const FC_MIN = 7, FC_TCAP = 10, FC_MAX = 20;
  const nrm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`´·.]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const sp = x => x.split(' '), TOTES = sp('AP AFEDAP AIS FORCEM NOSAN UNIV MATEIX EUR SNS CCFC');
  const COMBO = {
    curs: { ICS: TOTES, ADMP: TOTES, UNI: sp('AP AIS MATEIX EUR NOSAN SNS CCFC'), ALT: sp('AP AFEDAP FORCEM NOSAN UNIV SNS CCFC'), ESS: sp('AP AFEDAP FORCEM NOSAN UNIV SNS CCFC'), ESC: sp('AP AFEDAP FORCEM NOSAN UNIV SNS CCFC'), SIND: sp('AP AFEDAP AIS FORCEM NOSAN UNIV SNS CCFC'), COL: sp('AP AFEDAP AIS FORCEM NOSAN UNIV SNS CCFC'), LOC: sp('AP AIS MATEIX EUR NOSAN UNIV SNS CCFC'), CDO: sp('AP MATEIX EUR NOSAN UNIV SNS CCFC'), AGPUB: sp('AP AFEDAP MATEIX EUR FORCEM NOSAN UNIV SNS CCFC'), AGPRIV: sp('AP AFEDAP FORCEM NOSAN UNIV SNS CCFC') },
    jornada: {}, sessio: { ICS: sp('CCFC SNS'), INST: sp('CCFC SNS'), ESS: sp('CCFC SNS') },
    post: { UNI: sp('AP MATEIX NOSAN CCFC SNS'), FUNDU: sp('AP MATEIX NOSAN CCFC SNS UNIV'), ADMP: sp('UNIV AP SNS CCFC NOSAN MATEIX'), AGPUB: sp('UNIV AP SNS CCFC NOSAN MATEIX'), AGPRIV: sp('UNIV AP SNS CCFC NOSAN'), ALT: sp('UNIV AP SNS CCFC NOSAN'), ESC: sp('UNIV AP SNS CCFC NOSAN FORCEM AFEDAP') } };
  for (const o of sp('ICS UNI ADMP LOC AGPUB AGPRIV ALT CDO COL ESS ESC SIND')) COMBO.jornada[o] = sp('CCFC SNS');
  const MODS = { curs: ['pres', 'video', 'semi', 'online'], jornada: ['pres', 'video'], sessio: ['pres', 'video'] };
  const NOM_T = { curs: 'curs o taller', jornada: 'jornada', sessio: 'sessió clínica' };
  const tipusDe = t => { t = nrm(t); return /sessi/.test(t) ? 'sessio' : /jornad/.test(t) ? 'jornada' : /curs|taller/.test(t) ? 'curs' : /congr/.test(t) ? 'congres' : ''; };
  const modDe = t => { t = nrm(t); return /semi/.test(t) ? 'semi' : /video/.test(t) ? 'video' : /on-?line|distanc|virtual/.test(t) ? 'online' : /presencial/.test(t) ? 'pres' : ''; };
  function orgDe(t) { t = nrm(t);
    if (/serveis.*departament|departaments? de centres sanitaris/.test(t)) return 'DEPT';
    if (/fundaci.*conveni.*universitat/.test(t)) return 'FUNDU'; if (/^(agenci|fundaci)/.test(t)) return /privad/.test(t) ? 'AGPRIV' : 'AGPUB';
    if (/\bics\b|institut catala de la salut/.test(t)) return 'ICS'; if (/universitat|universidad/.test(t)) return 'UNI';
    if (/local/.test(t)) return 'LOC'; if (/(agenci|fundaci).*privad/.test(t)) return 'AGPRIV'; if (/(agenci|fundaci)/.test(t)) return 'AGPUB'; if (/centres? docents?/.test(t)) return 'CDO';
    if (/colegi|col legi|collegi/.test(t)) return 'COL'; if (/sindica/.test(t)) return 'SIND'; if (/escol.*negoci/.test(t)) return 'ESC'; if (/sector sanitari/.test(t)) return 'ESS';
    if (/instituci.*sanitari/.test(t)) return 'INST'; if (/administraci/.test(t)) return 'ADMP'; if (/altres/.test(t)) return 'ALT'; return ''; }
  function acrDe(t) { t = nrm(t);
    if (/mateix/.test(t)) return 'MATEIX'; if (/consell catala|ccfcps/.test(t)) return 'CCFC'; if (/sistema nacional|\bsns\b/.test(t)) return 'SNS'; if (/no sanitari/.test(t)) return 'NOSAN';
    if (/afedap|afcap/.test(t)) return 'AFEDAP'; if (/forcem|fundae|\bfse\b/.test(t)) return 'FORCEM'; if (/europe|internacional/.test(t)) return 'EUR'; if (/interes sanitari|autoritzad/.test(t)) return 'AIS';
    if (/universitat/.test(t)) return 'UNIV'; if (/administraci/.test(t)) return 'AP'; return ''; }
  const TRANS = /sistemes d?informaci|tecnologies de la informaci|prevenci|risc|salut laboral|ofimat|idiom|angles|catala|normativ|organitzaci.*sistema|gesti|administraci|comunicaci|qualitat|desenvolupament|habilitats|millora personal|lideratge|igualtat|web 2|digital|emergenc|maltractament|salut ambiental|reanimaci|suport vital/;
  const esAdmin = t => /administrati|administrativ|gestio|telefonist|secretari/.test(nrm(t));
  const esSanit = t => /metge|facultatiu|infermer|diplomat|llevador|fisioterap|tecnic(a)? especialista|tecnic(a)? superior sanitari|auxiliar d?e? ?infermeria|tcai|tcae|farmac|odontol|psicol/.test(nrm(t));
  function transversal(tema, cat) { const t = nrm(tema); if (!t || !TRANS.test(t)) return false;
    if (esAdmin(cat) && !esSanit(cat) && /ofimat|normativ|comunicaci|metodologia i tecniques de qualitat|recursos humans|dret|suport administratiu|administraci|gesti/.test(t)) return false;
    if (esSanit(cat) && /maltractament|salut ambiental|reanimaci|suport vital|control (de la |d)?infecci/.test(t)) return false;
    return true; }
  const r2 = n => Math.round(n * 100) / 100, fh = h => String(r2(h)).replace('.', ',');
  /* Valora un mèrit: { cr, ok, motiu, calc, trans }. */
  function valora(m, cat) {
    const no = motiu => ({ cr: 0, ok: false, motiu, calc: 'No suma', trans: false });
    const master = m.apartat === 'fc' && /^Mestratges i postgraus/.test(m.tipus || '');
    if (m.apartat !== 'fc' || (m.tipus !== 'Formació continuada' && !master)) return no('No és formació continuada: no compta per a aquest apartat.');
    if (m.estat !== 'C') return no({ AII: 'Estat AII: la documentació és incompleta o incorrecta.', DUP: 'Estat DUP: és un duplicat.', 'PVA/PCL': 'Estat PVA/PCL: encara no està validat ni classificat. Quan passi a C, comptarà.', PVA: 'Estat PVA: encara no està validat. Quan passi a C, comptarà.', PCL: 'Estat PCL: encara no està classificat. Quan passi a C, comptarà.' }[m.estat] || `Estat ${m.estat}: només compta el que està validat (C).`);
    if (master) { // Postgraus i mestratges de títols propis: 0,08 cr/h, màxim 4 (postgrau) o 6 (mestratge)
      const h = Number(m.hores) || 0, mest = /mestratge|master/.test(nrm(m.subtipus)), cap = mest ? 6 : 4, trans = transversal(m.tematica, cat), org = orgDe(m.organisme), acr = acrDe(m.acreditacio);
      if (m.rol && !/alumn|assist|discent|participant/.test(nrm(m.rol))) return no(`Paper «${m.rol}»: no compta com a formació rebuda.`);
      if (org === 'DEPT') return no('No es valoren les activitats organitzades per serveis o departaments de centres sanitaris.');
      if (!org) return no(`Organisme «${m.organisme || '—'}»: no és valorable.`);
      if (!acr) return no(`Acreditació «${m.acreditacio || '—'}»: no és valorable.`);
      if (!(COMBO.post[org] || []).includes(acr)) return no(`La combinació organisme «${m.organisme}» + acreditació «${m.acreditacio}» no és valorable per a ${mest ? 'un mestratge' : 'un postgrau'}.`);
      if ((acr === 'CCFC' || acr === 'SNS') && !String(m.resolucio || '').trim()) return no("És una activitat acreditada i no consta el número de resolució de l'acreditació.");
      if (h <= 0) return no('No consta la durada en hores.');
      const brut = h * .08, cr = Math.min(brut, cap);
      return { cr: r2(cr), ok: true, motiu: '', calc: `${fh(h)} h × 0,08${brut > cap ? ` = ${fh(brut)} → màxim ${cap} (${mest ? 'mestratge' : 'postgrau'})` : ''} · ${trans ? 'transversal' : 'específica'}`, trans };
    }
    if (m.rol && !/alumn|assist|discent|participant/.test(nrm(m.rol))) return no(`Paper «${m.rol}»: no compta com a formació rebuda.`);
    const tipus = tipusDe(m.subtipus || m.nom), mod = modDe(m.modalitat), org = orgDe(m.organisme), acr = acrDe(m.acreditacio), h = Number(m.hores) || 0;
    if (tipus === 'congres') return no('No es valora l\'assistència a congressos.');
    if (!tipus) return no(`Tipus «${m.subtipus}»: no es valora.`);
    if (org === 'DEPT') return no('No es valoren les activitats organitzades per serveis o departaments de centres sanitaris.');
    if (!org) return no(`Organisme «${m.organisme || '—'}»: no és valorable.`);
    if (!acr) return no(`Acreditació «${m.acreditacio || '—'}»: no és valorable.`);
    if ((tipus === 'jornada' || tipus === 'sessio') && acr !== 'CCFC' && acr !== 'SNS') return no(`Les ${tipus === 'jornada' ? 'jornades' : 'sessions clíniques'} només es valoren si estan acreditades pel CCFCPS o el SNS.`);
    if (!(COMBO[tipus][org] || []).includes(acr)) return no(`La combinació organisme «${m.organisme}» + acreditació «${m.acreditacio}» no és valorable per a ${NOM_T[tipus]}.`);
    if ((acr === 'CCFC' || acr === 'SNS') && !String(m.resolucio || '').trim()) return no("És una activitat acreditada i no consta el número de resolució de l'acreditació.");
    if (!mod) return no(`Modalitat «${m.modalitat || '—'}»: no és valorable.`);
    if (!MODS[tipus].includes(mod)) return no(`Modalitat «${m.modalitat}» no valorable per a ${NOM_T[tipus]}.`);
    const min = tipus === 'jornada' ? 4 : org === 'ICS' ? 1 : 4;
    if (h <= 0) return no('No consta la durada en hores.');
    if (h < min) return no(`Dura ${fh(h)} h i el mínim per a aquest organisme és ${min} h.`);
    if (/\b(nivell|nivel)\s*(a|b|c|d|a1|a2|b1|b2|c1|c2)\b|preparaci.*(titol|examen|certificat)/.test(nrm(m.nom))) return no("Sembla un curs per obtenir un títol d'idiomes: no puntua (sí que puntua el títol).");
    const aprof = /^s[ií]/i.test(String(m.aprofitament || '')); let cr, calc;
    if (mod === 'online') { if (!aprof) return no('Online sense certificat d\'aprofitament.'); cr = h * .06; calc = `${fh(h)} h × 0,06 (online)`; }
    else if (mod === 'semi') { const hp = Math.min(Number(m.hores_pres) || 0, h), hd = h - hp;
      if (!aprof && hd > 0) { if (!hp) return no('Semipresencial sense certificat d\'aprofitament.'); cr = hp * .08; calc = `${fh(hp)} h × 0,08 (només la part presencial)`; }
      else { cr = hp * .08 + hd * .06; calc = (hp ? `${fh(hp)} h × 0,08 + ` : '') + `${fh(hd)} h × 0,06`; } }
    else { cr = h * .08; calc = `${fh(h)} h × 0,08 (${mod === 'video' ? 'videoconferència' : 'presencial'})`; }
    const trans = transversal(m.tematica, cat);
    return { cr: r2(cr), ok: true, motiu: '', calc: calc + (trans ? ' · transversal' : ' · específica'), trans };
  }
  /* Total amb topalls: transversal fins a 10, total fins a 20. */
  function puntua(ms, cat) {
    let esp = 0, tr = 0;
    for (const m of ms || []) { const v = valora(m, cat); if (v.ok) v.trans ? tr += v.cr : esp += v.cr; }
    const total = r2(Math.min(esp + Math.min(tr, FC_TCAP), FC_MAX));
    return { total, esp: r2(esp), tr: r2(tr), minim: FC_MIN, arribaMinim: total >= FC_MIN };
  }
  const puntsMerit = (m, cat) => valora(m, cat).cr;
  const puntsDe = (ms, cat) => puntua(ms, cat).total;
  const foto = ms => (ms || []).filter(m => m.estat !== 'DUP').map(m => ({ codi: m.codi, apartat: m.apartat, tipus: m.tipus, subtipus: m.subtipus, nom: m.nom, hores: m.hores, credits: m.credits, estat: m.estat,
    modalitat: m.modalitat, rol: m.rol, organisme: m.organisme, acreditacio: m.acreditacio, resolucio: m.resolucio, aprofitament: m.aprofitament, hores_pres: m.hores_pres, tematica: m.tematica }));
  /* Diferències entre els mèrits de la provisional i els actuals (al·legacions). */
  function canvisMerits(abans, ara, cat) {
    ara = foto(ara);
    const l = ara.map(m => { const a = abans.find(x => x.codi === m.codi); const dif = Math.round((puntsMerit(m, cat) - (a ? puntsMerit(a, cat) : 0)) * 100) / 100;
      return (!a || a.estat !== m.estat || dif) ? { codi: m.codi, nom: m.nom, apartat: m.apartat, abans: a ? a.estat : null, ara: m.estat, punts: dif } : null; }).filter(Boolean);
    for (const a of abans) if (!ara.some(m => m.codi === a.codi)) l.push({ codi: a.codi, nom: a.nom, apartat: a.apartat, abans: a.estat, ara: null, punts: -puntsMerit(a, cat) });
    return l;
  }
  /* merits: el currículum actual. A la provisional es valoren els mèrits tal com estan en aquell moment;
     a la definitiva es tornen a valorar (com si fossin al·legacions) i es guarden els canvis. */
  function simulaResolucio(state, id, dataFixa, merits) {
    const s = state.sollicituds.find(x => x.id === id);
    if (!s) throw err('Sol·licitud no trobada.');
    const data = dataFixa || new Date().toISOString().slice(0, 10);
    s.fases = s.fases || [{ estat: 'REG', data: String(s.data).slice(0, 10) }];
    if (s.estat === 'REG') {
      if (merits) s.merits = foto(merits);
      s.meritsProv = s.merits;
      const punts = puntsDe(s.merits, s.categoria);
      s.provisional = s.nivells.map(n => ({ nivell: n, ...resultatNivell(state, n, punts), puntuacio: punts }));
      s.estat = 'PROV'; s.dataProvisional = data; s.fases.push({ estat: 'PROV', data });
    } else if (s.estat === 'PROV') {
      const abans = s.meritsProv || s.merits;
      if (merits) s.merits = foto(merits);
      const punts = puntsDe(s.merits, s.categoria), pAbans = puntsDe(abans, s.categoria);
      s.alegacions = canvisMerits(abans, s.merits, s.categoria);
      s.puntsProv = pAbans; s.puntsDef = punts;
      /* La definitiva es torna a resoldre amb els mèrits actuals: unes al·legacions poden fer passar un nivell de denegat a atorgat. */
      for (const r of s.provisional || []) { const d = resultatNivell(state, r.nivell, punts);
        state.nivells.unshift({ campanya: s.campanyaNom, sollicitud: s.id, grup: s.grup, nivell: r.nivell, estat: d.estat, motiu: d.motiu, data, homologacio: 'No', puntuacio: punts, puntuacioProv: r.puntuacio, estatProv: r.estat }); }
      s.estat = 'RES'; s.dataResolucio = data; s.fases.push({ estat: 'RES', data });
    } else throw err('Aquesta sol·licitud ja no té cap fase pendent.');
    return s;
  }
  /* Només per al prototip: esborra la sol·licitud i els nivells que se'n deriven, per poder tornar a fer tot el procés. */
  function elimina(state, id) {
    const i = state.sollicituds.findIndex(x => x.id === id);
    if (i < 0) throw err('Sol·licitud no trobada.');
    state.sollicituds.splice(i, 1);
    state.nivells = state.nivells.filter(n => n.sollicitud !== id);
    return { ok: true };
  }
  /* Només per al prototip: esborra un nivell resolt (per posició a la llista). */
  function eliminaNivell(state, i) {
    if (!state.nivells[i]) throw err('Nivell no trobat.');
    state.nivells.splice(i, 1);
    return { ok: true };
  }
  /* Fa avançar soles les sol·licituds segons el calendari: provisional a l'octubre, definitiva al novembre. */
  function actualitzaFases(state, data, merits) {
    const d = iso(data || avui()); let canvi = false;
    for (const s of state.sollicituds) {
      const cal = calendari(s);
      if (s.estat === 'REG' && d >= cal.provisional) { simulaResolucio(state, s.id, cal.provisional, merits); canvi = true; }
      if (s.estat === 'PROV' && d >= cal.definitiva) { simulaResolucio(state, s.id, cal.definitiva, merits); canvi = true; }
    }
    return canvi;
  }
  const ultimNivell = state => state.nivells.filter(n => atorgat(n.estat)).sort((a, b) => b.nivell - a.nivell)[0] || null;

  const CAMPANYES = campanyes();
  const api = { CAMPANYES, campanyes, calendari, RESULTATS, resultatNivell, actualitzaFases, atorgat, GRUPS, NIVELLS, ESTATS_SOL, seed, serveisPrestats, diesTram, compleix, novaSollicitud, renuncia, simulaResolucio, elimina, eliminaNivell, puntsDe, puntsMerit, canvisMerits, valora, puntua, ultimNivell };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CARRERA = api;
})(typeof window !== 'undefined' ? window : globalThis);
