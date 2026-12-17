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
  function resultatNivell(state, n) {
    const niv = NIVELLS.find(x => x.n === n), sp = serveisPrestats(state.vinculacions);
    if (!/fix/i.test(state.actual.vinculacio)) return { estat: 'Exclòs', motiu: "No reuneix els requisits de participació: cal nomenament d'estatutari fix." };
    if (sp.anysDecimals < niv.anys) return { estat: 'Denegat', motiu: `No arriba als ${niv.anys} anys de serveis prestats que demana el nivell ${n} (en té ${sp.anys}).` };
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
    { n: 1, anys: 5, text: "Nomenament d'estatutari fix i 5 anys, o més, de serveis prestats amb vinculació de propietat o temporal." },
    { n: 2, anys: 11, text: "Nomenament d'estatutari fix i 11 anys, o més, de serveis prestats amb vinculació de propietat o temporal." },
    { n: 3, anys: 18, text: "Nomenament d'estatutari fix i 18 anys, o més, de serveis prestats amb vinculació de propietat o temporal." },
    { n: 4, anys: 25, text: "Nomenament d'estatutari fix i 25 anys, o més, de serveis prestats amb vinculació de propietat o temporal." },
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
    const fix = /fix/i.test(state.actual.vinculacio);
    const motius = [];
    if (!fix) motius.push("cal nomenament d'estatutari fix");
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
      merits: (merits || []).filter(m => m.estat !== 'DUP').map(m => ({ codi: m.codi, apartat: m.apartat, nom: m.nom, hores: m.hores, credits: m.credits, estat: m.estat })),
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
  /* Punts d'un mèrit (simplificat per al prototip): crèdits, o hores ÷ 10. Només compten els que no estan en AII ni DUP. */
  const compta = m => m.estat !== 'AII' && m.estat !== 'DUP';
  const puntsMerit = m => compta(m) ? Math.round((Number(m.credits) || (Number(m.hores) || 0) / 10) * 100) / 100 : 0;
  const puntsDe = ms => Math.round((ms || []).reduce((a, m) => a + puntsMerit(m), 0) * 100) / 100;
  const foto = ms => (ms || []).filter(m => m.estat !== 'DUP').map(m => ({ codi: m.codi, apartat: m.apartat, nom: m.nom, hores: m.hores, credits: m.credits, estat: m.estat }));
  /* Diferències entre els mèrits de la provisional i els actuals (al·legacions). */
  function canvisMerits(abans, ara) {
    ara = foto(ara);
    const l = ara.map(m => { const a = abans.find(x => x.codi === m.codi); const dif = Math.round((puntsMerit(m) - (a ? puntsMerit(a) : 0)) * 100) / 100;
      return (!a || a.estat !== m.estat || dif) ? { codi: m.codi, nom: m.nom, apartat: m.apartat, abans: a ? a.estat : null, ara: m.estat, punts: dif } : null; }).filter(Boolean);
    for (const a of abans) if (!ara.some(m => m.codi === a.codi)) l.push({ codi: a.codi, nom: a.nom, apartat: a.apartat, abans: a.estat, ara: null, punts: -puntsMerit(a) });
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
      const punts = puntsDe(s.merits);
      s.provisional = s.nivells.map(n => ({ nivell: n, ...resultatNivell(state, n), puntuacio: punts }));
      s.estat = 'PROV'; s.dataProvisional = data; s.fases.push({ estat: 'PROV', data });
    } else if (s.estat === 'PROV') {
      const abans = s.meritsProv || s.merits;
      if (merits) s.merits = foto(merits);
      const punts = puntsDe(s.merits), pAbans = puntsDe(abans);
      s.alegacions = canvisMerits(abans, s.merits);
      s.puntsProv = pAbans; s.puntsDef = punts;
      for (const r of s.provisional || []) state.nivells.unshift({ campanya: s.campanyaNom, sollicitud: s.id, grup: s.grup, nivell: r.nivell, estat: r.estat, motiu: r.motiu, data, homologacio: 'No', puntuacio: punts, puntuacioProv: r.puntuacio });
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
  const api = { CAMPANYES, campanyes, calendari, RESULTATS, resultatNivell, actualitzaFases, atorgat, GRUPS, NIVELLS, ESTATS_SOL, seed, serveisPrestats, diesTram, compleix, novaSollicitud, renuncia, simulaResolucio, elimina, eliminaNivell, puntsDe, puntsMerit, canvisMerits, ultimNivell };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CARRERA = api;
})(typeof window !== 'undefined' ? window : globalThis);
