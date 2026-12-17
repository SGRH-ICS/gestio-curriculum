/* Lògica compartida de Trasllat obert i permanent.
   La fa servir el servidor (require) i la versió de demostració (inclosa a la pàgina).
   Centres i categories d'exemple: és un prototip no oficial. */
(function (root) {
  'use strict';

  const CATEGORIES = ['Infermer/a', "Tècnic/a en cures auxiliars d'infermeria", 'Metge/essa de família', 'Pediatre/a', 'Fisioterapeuta', 'Tècnic/a superior en imatge per al diagnòstic',
    'Tècnic/a superior de laboratori', 'Auxiliar administratiu/iva', 'Administratiu/iva', 'Zelador/a'];
  const CENTRES = {
    'Alt Pirineu-Aran': ['SAP Alt Pirineu (exemple)'],
    'Barcelona': ['Hospital de Barcelona (exemple)', 'SAP Barcelona Nord (exemple)', 'SAP Barcelona Sud (exemple)'],
    'Catalunya Central': ['SAP Bages (exemple)', 'SAP Osona (exemple)'],
    'Girona': ['Hospital de Girona (exemple)', 'SAP Girona Nord (exemple)', 'SAP Girona Sud (exemple)'],
    'Lleida': ['Hospital de Lleida (exemple)', 'SAP Lleida (exemple)'],
    'Metropolitana Nord': ['Hospital Metropolità Nord (exemple)', 'SAP Vallès (exemple)', 'SAP Maresme (exemple)'],
    'Metropolitana Sud': ['Hospital Metropolità Sud (exemple)', 'SAP Baix Llobregat (exemple)'],
    'Penedès': ['SAP Penedès (exemple)'],
    'Tarragona': ['Hospital de Tarragona (exemple)', 'SAP Tarragona (exemple)'],
    "Terres de l'Ebre": ["Hospital de Terres de l'Ebre (exemple)", "SAP Terres de l'Ebre (exemple)"],
  };
  const GERENCIES = Object.keys(CENTRES);
  const JORNADES = ['Completa', 'Parcial', 'Indiferent'];
  const TORNS = ['Matí', 'Tarda', 'Nit', 'Rotatori', 'Indiferent'];
  const MOTIUS = ['Ja no m\'interessa el trasllat', 'He obtingut un altre destí', 'Motius personals o familiars', 'Altres'];
  const MAX_DESTINS = 5;

  const iso = d => d.toISOString().slice(0, 10);
  /* Les inscripcions es resolen per trimestres: la data de tall és l'últim dia de cada trimestre. */
  function resolucions(avui, n = 3) {
    avui = avui || iso(new Date());
    const out = []; let y = Number(avui.slice(0, 4)), q = Math.floor((Number(avui.slice(5, 7)) - 1) / 3);
    while (out.length < n) {
      const tall = iso(new Date(Date.UTC(y, q * 3 + 3, 0)));
      if (tall >= avui) out.push({ tall, trimestre: `${['1r', '2n', '3r', '4t'][q]} trimestre ${y}`,
        publicacio: iso(new Date(Date.UTC(y, q * 3 + 4, 15))) });
      q++; if (q > 3) { q = 0; y++; }
    }
    return out;
  }

  function seed() { return { inscripcions: [], seq: 0 }; }

  const err = m => { const e = new Error(m); e.status = 400; return e; };
  const txt = (v, n = 200) => String(v ?? '').trim().slice(0, n);

  function destins(l) {
    const d = (Array.isArray(l) ? l : []).map(x => ({ gerencia: txt(x && x.gerencia, 60), centre: txt(x && x.centre, 80) })).filter(x => x.gerencia);
    if (!d.length) throw err('Tria com a mínim un destí.');
    if (d.length > MAX_DESTINS) throw err(`Pots triar com a màxim ${MAX_DESTINS} destins.`);
    for (const x of d) {
      if (!CENTRES[x.gerencia]) throw err('Gerència territorial no vàlida.');
      if (x.centre && !CENTRES[x.gerencia].includes(x.centre)) throw err('El centre no pertany a la gerència triada.');
    }
    const k = d.map(x => x.gerencia + '|' + x.centre);
    if (new Set(k).size !== k.length) throw err('Has repetit el mateix destí.');
    return d;
  }

  function aplica(st, accio, d, avui) {
    avui = avui || iso(new Date()); d = d || {};
    const troba = num => { const i = st.inscripcions.find(x => x.num === num); if (!i) throw err('Inscripció no trobada.'); if (i.estat === 'Renunciada') throw err('Aquesta inscripció ja està renunciada.'); return i; };
    const prefs = () => {
      if (!JORNADES.includes(d.jornada)) throw err('Tria la jornada.');
      if (!TORNS.includes(d.torn)) throw err('Tria el torn preferent.');
      return { jornada: d.jornada, torn: d.torn, destins: destins(d.destins), observacions: txt(d.observacions, 500) };
    };
    if (accio === 'inscriu') {
      if (!CATEGORIES.includes(d.categoria)) throw err('Tria la categoria de la teva plaça.');
      if (st.inscripcions.some(i => i.categoria === d.categoria && i.estat === 'Activa')) throw err('Ja tens una inscripció activa per a aquesta categoria. Pots modificar-la.');
      if (!d.propietat) throw err('Has de declarar que ocupes una plaça en propietat de la categoria.');
      const p = prefs();
      st.seq++;
      const num = `TOP-${avui.slice(0, 4)}-${String(st.seq).padStart(5, '0')}`;
      st.inscripcions.push({ num, categoria: d.categoria, ...p, data: avui, estat: 'Activa', historial: [{ data: avui, text: 'Alta de la inscripció' }] });
      return num;
    }
    if (accio === 'modifica') {
      const i = troba(d.num); Object.assign(i, prefs(), { modificada: avui });
      i.historial.push({ data: avui, text: 'Modificació de destins o preferències' });
      return i.num;
    }
    if (accio === 'renuncia') {
      const i = troba(d.num);
      if (!MOTIUS.includes(d.motiu)) throw err('Tria el motiu de la renúncia.');
      if (!d.confirma) throw err('Has de confirmar que vols renunciar.');
      i.estat = 'Renunciada'; i.renuncia = { data: avui, motiu: d.motiu, observacions: txt(d.obs_renuncia, 500) };
      i.historial.push({ data: avui, text: 'Renúncia: ' + d.motiu });
      return i.num;
    }
    throw err('Acció no vàlida.');
  }

  const api = { CATEGORIES, CENTRES, GERENCIES, JORNADES, TORNS, MOTIUS, MAX_DESTINS, resolucions, seed, aplica };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.TRAS = api;
})(typeof self !== 'undefined' ? self : this);
