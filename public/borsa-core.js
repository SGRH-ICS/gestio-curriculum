/* Lògica compartida de Selecció temporal (borsa de treball).
   La fa servir el servidor (require) i la versió de demostració (inclosa a la pàgina). */
(function (root) {
  'use strict';

  const GERENCIES = ['Alt Pirineu-Aran', 'Barcelona', 'Catalunya Central', 'Centre Corporatiu', 'Girona', 'Lleida', 'Metropolitana Nord', 'Metropolitana Sud', 'Penedès', 'Tarragona', "Terres de l'Ebre"];
  const GERENCIES_PREF = [...GERENCIES, 'Centres penitenciaris'];
  function ambits(g) {
    if (g === 'Centre Corporatiu') return ['Serveis centrals (exemple)'];
    if (g === 'Centres penitenciaris') return ['Centres penitenciaris (exemple)'];
    if (g === 'Penedès' || g === 'Alt Pirineu-Aran') return [`SAP ${g} (exemple)`];
    return [`Hospital de ${g} (exemple)`, `SAP ${g} (exemple)`];
  }
  const unitats = a => /^Hospital/.test(a) ? ['Tots', 'Urgències', 'Hospitalització', 'Consultes externes', 'Administració'] : /^SAP/.test(a) ? ['Tots', 'EAP Nord', 'EAP Sud', 'Administració'] : ['Tots'];
  const centresTreball = a => /^Hospital/.test(a) ? ['Edifici general', 'Edifici maternoinfantil', 'Edifici de traumatologia'] : /^SAP/.test(a) ? ['CAP Centre (exemple)', 'CAP Est (exemple)', 'CUAP (exemple)'] : ['Seu principal'];

  const CATEGORIES = {
    'Àrea funcional sanitària': [
      { nom: 'Infermer/a', esp: ['Infermeria pediàtrica', 'Infermeria obstetricoginecològica', 'Infermeria familiar i comunitària', 'Infermeria de salut mental'], req: 'Grau o diplomatura en Infermeria' },
      { nom: "Tècnic/a en cures auxiliars d'infermeria", req: "Títol de tècnic/a en cures auxiliars d'infermeria o equivalent" },
      { nom: 'Fisioterapeuta', req: 'Grau o diplomatura en Fisioteràpia' },
      { nom: 'Tècnic/a superior en imatge per al diagnòstic', req: 'Títol de tècnic/a superior en imatge per al diagnòstic' },
      { nom: 'Tècnic/a superior de laboratori', req: 'Títol de tècnic/a superior en laboratori clínic i biomèdic' },
      { nom: 'Metge/essa', esp: ['Medicina familiar i comunitària', 'Pediatria', 'Medicina interna', 'Anestesiologia'], req: 'Grau o llicenciatura en Medicina i títol d\'especialista' },
    ],
    'Àrea funcional de gestió i serveis': [
      { nom: 'Auxiliar administratiu/iva', req: "Graduat en educació secundària obligatòria o equivalent" },
      { nom: 'Administratiu/iva', req: 'Batxillerat, tècnic/a superior o equivalent' },
      { nom: 'Zelador/a', req: "Certificat d'escolaritat o equivalent" },
      { nom: 'Telefonista', req: 'Graduat en educació secundària obligatòria o equivalent' },
      { nom: 'Cuiner/a', req: 'Títol de tècnic/a en cuina i gastronomia o equivalent' },
      { nom: 'Tècnic/a de manteniment', req: 'Títol de tècnic/a en instal·lacions o equivalent' },
    ],
  };
  const totesCategories = () => Object.entries(CATEGORIES).flatMap(([area, l]) => l.map(c => ({ ...c, area })));
  const PROVINCIES = ['Barcelona', 'Girona', 'Lleida', 'Tarragona', 'Altres'];
  const VIES = ['Carrer', 'Avinguda', 'Plaça', 'Passeig', 'Ronda', 'Travessera', 'Camí', 'Carretera', 'Altres'];
  const DISP = {
    periode: ['Tot l\'any', 'Preferentment només períodes de vacances'], vacances: ['Setmana Santa', 'Estiu', 'Nadal'],
    dies: ['Qualsevol dia', 'Preferentment només caps de setmana i festius'],
    torn: ['Qualsevol torn', 'Preferentment només tarda', 'Preferentment només nit', 'Preferentment només tarda/nit'],
    dedicacio: ['Temps complet', 'Preferentment temps parcial'],
  };

  const avui = () => new Date().toISOString().slice(0, 10);
  const err = m => { const e = new Error(m); e.status = 400; return e; };
  const t = (v, n = 120) => String(v ?? '').trim().slice(0, n);

  function seed(user) {
    return {
      personals: { nacionalitat: 'Espanya', nss: '', tipusVia: 'Carrer', via: user.adreca || '', numero: '', bloc: '', escala: '', pis: '', porta: '', provincia: 'Barcelona', poblacio: user.municipi || '', cp: user.codi_postal || '', tel1: user.telefon || '', tel2: '', email: user.email || '', discapacitat: false, grau: '', adaptacio: false, descripcio: '' },
      gerencies: [], categories: [],
      preferencies: { centres: [], disponibilitat: { periode: DISP.periode[0], vacances: [], dies: DISP.dies[0], torn: DISP.torn[0], dedicacio: DISP.dedicacio[0] } },
      registre: null, activa: false, historial: [],
    };
  }

  /* Desa una secció. Torna l'estat actualitzat o llança un error amb el missatge. */
  function aplica(state, seccio, d) {
    d = d || {};
    if (seccio === 'personals') {
      const p = {
        nacionalitat: t(d.nacionalitat, 40), nss: t(d.nss, 12).replace(/\D/g, ''), tipusVia: VIES.includes(d.tipusVia) ? d.tipusVia : 'Carrer', via: t(d.via, 120),
        numero: t(d.numero, 8), bloc: t(d.bloc, 8), escala: t(d.escala, 8), pis: t(d.pis, 8), porta: t(d.porta, 8),
        provincia: PROVINCIES.includes(d.provincia) ? d.provincia : '', poblacio: t(d.poblacio, 80), cp: t(d.cp, 5),
        tel1: t(d.tel1, 20), tel2: t(d.tel2, 20), email: t(d.email, 120),
        discapacitat: !!d.discapacitat, grau: d.discapacitat ? t(d.grau, 3) : '', adaptacio: !!d.discapacitat && !!d.adaptacio, descripcio: d.discapacitat && d.adaptacio ? t(d.descripcio, 500) : '',
      };
      const falten = [['via', 'adreça'], ['provincia', 'província'], ['poblacio', 'població'], ['cp', 'codi postal'], ['tel1', 'telèfon de contacte']].filter(([k]) => !p[k]).map(x => x[1]);
      if (falten.length) throw err('Falten camps obligatoris: ' + falten.join(', ') + '.');
      if (!/^\d{5}$/.test(p.cp)) throw err('El codi postal ha de tenir 5 xifres.');
      if (!/^[\d +]{9,20}$/.test(p.tel1)) throw err('El telèfon de contacte no és vàlid.');
      if (p.tel2 && !/^[\d +]{9,20}$/.test(p.tel2)) throw err('El telèfon 2 no és vàlid.');
      if (p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) throw err("L'adreça de correu no és vàlida.");
      if (p.nss && p.nss.length !== 12) throw err('El número de la Seguretat Social ha de tenir 12 xifres.');
      if (p.discapacitat && !(Number(p.grau) >= 33 && Number(p.grau) <= 100)) throw err('Si al·legues discapacitat, el grau ha de ser entre 33 % i 100 %.');
      state.personals = p;
    } else if (seccio === 'gerencies') {
      const l = (Array.isArray(d) ? d : []).filter(x => GERENCIES.includes(x.gerencia) && ambits(x.gerencia).includes(x.ambit));
      const vist = new Set();
      state.gerencies = l.filter(x => { const k = x.gerencia + '|' + x.ambit; if (vist.has(k)) return false; vist.add(k); return true; })
        .map(x => ({ gerencia: x.gerencia, ambit: x.ambit, unitat: 'Tots', data: x.data || avui() }));
    } else if (seccio === 'categories') {
      const tot = totesCategories(), vist = new Set();
      state.categories = (Array.isArray(d) ? d : []).filter(x => { const c = tot.find(c => c.nom === x.categoria); if (!c) return false; if (x.especialitat && !(c.esp || []).includes(x.especialitat)) return false; const k = x.categoria + '|' + (x.especialitat || ''); if (vist.has(k)) return false; vist.add(k); return true; })
        .map(x => ({ categoria: x.categoria, especialitat: x.especialitat || '', data: x.data || avui() }));
    } else if (seccio === 'preferencies') {
      const vist = new Set();
      const centres = (Array.isArray(d.centres) ? d.centres : []).filter(x => GERENCIES_PREF.includes(x.gerencia) && ambits(x.gerencia).includes(x.ambit) && unitats(x.ambit).includes(x.unitat) && (x.centre === 'Tots' || centresTreball(x.ambit).includes(x.centre)))
        .filter(x => { const k = [x.gerencia, x.ambit, x.unitat, x.centre].join('|'); if (vist.has(k)) return false; vist.add(k); return true; })
        .map(x => ({ gerencia: x.gerencia, ambit: x.ambit, unitat: x.unitat, centre: x.centre }));
      const ds = d.disponibilitat || {}, pick = (k, v) => DISP[k].includes(v) ? v : DISP[k][0];
      const periode = pick('periode', ds.periode);
      state.preferencies = { centres, disponibilitat: { periode, vacances: periode === DISP.periode[1] ? (ds.vacances || []).filter(v => DISP.vacances.includes(v)) : [], dies: pick('dies', ds.dies), torn: pick('torn', ds.torn), dedicacio: pick('dedicacio', ds.dedicacio) } };
      if (periode === DISP.periode[1] && !state.preferencies.disponibilitat.vacances.length) throw err('Si tries «períodes de vacances», marca almenys un període.');
    } else throw err('Secció no vàlida.');
    return state;
  }

  function canviaEstat(state, accio) {
    const ara = new Date().toISOString().slice(0, 19).replace('T', ' ');
    if (accio === 'activar') {
      const p = state.personals;
      if (!p.via || !p.cp || !p.tel1 || !p.poblacio) throw err('Abans d\'activar la sol·licitud has de completar i desar les dades personals obligatòries.');
      if (!state.gerencies.length) throw err('Selecciona almenys una gerència territorial i desa-la.');
      if (!state.categories.length) throw err('Selecciona almenys una categoria i desa-la.');
      if (!state.registre) state.registre = { numero: `RT/${String(Math.floor(Math.random() * 9e6) + 1e6).slice(0, 7)}/${ara.slice(0, 4)}`, data: ara };
      state.activa = true; state.historial.unshift({ data: ara, text: 'Sol·licitud activada' });
    } else if (accio === 'desactivar') {
      if (!state.activa) throw err('La sol·licitud ja està desactivada.');
      state.activa = false; state.historial.unshift({ data: ara, text: 'Sol·licitud desactivada pel candidat/a' });
    } else throw err('Acció no vàlida.');
    return state;
  }

  /* Puntuació orientativa a partir del currículum i dels serveis prestats. */
  function puntuacio(merits, diesServei) {
    const ok = (merits || []).filter(m => m.estat !== 'AII' && m.estat !== 'DUP');
    const exp = Math.min(40, Math.round((diesServei || 0) / 30 * 0.1 * 100) / 100);
    const fc = Math.min(20, Math.round(ok.filter(m => m.apartat === 'fc').reduce((a, m) => a + (Number(m.hores) || 0), 0) * 0.05 * 100) / 100);
    const acad = Math.min(10, ok.filter(m => m.apartat === 'acad').length * 2);
    const dr = Math.min(5, ok.filter(m => m.apartat === 'doc' || m.apartat === 'rec').length * 0.5);
    return { parts: [['Experiència professional (0,1 per mes)', exp], ['Formació continuada (0,05 per hora)', fc], ['Formació acadèmica (2 per titulació)', acad], ['Docència i recerca (0,5 per mèrit)', dr]], total: Math.round((exp + fc + acad + dr) * 100) / 100 };
  }
  /* Llistat fictici de la borsa per a una categoria i gerència, amb la posició del candidat. */
  function llistat(categoria, gerencia, meuNom, mevaPunt) {
    let s = [...(categoria + gerencia)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const rnd = () => (s = (s * 1103515245 + 12345) >>> 0) / 2 ** 32;
    const L = 'ABCDEFGHIJLMNOPRSTV';
    const l = Array.from({ length: 24 }, () => ({ nom: `${L[Math.floor(rnd() * L.length)]}. ${L[Math.floor(rnd() * L.length)]}. ${L[Math.floor(rnd() * L.length)]}.`, punts: Math.round(rnd() * 60 * 100) / 100, jo: false }));
    l.push({ nom: meuNom, punts: mevaPunt, jo: true });
    return l;
  }

  const api = { GERENCIES, GERENCIES_PREF, ambits, unitats, centresTreball, CATEGORIES, totesCategories, PROVINCIES, VIES, DISP, seed, aplica, canviaEstat, puntuacio, llistat };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BORSA = api;
})(typeof window !== 'undefined' ? window : globalThis);
