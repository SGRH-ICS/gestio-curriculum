/* Lògica compartida de la cita prèvia de la borsa de treball (selecció temporal).
   La fa servir el servidor (require) i la versió de demostració (inclosa a la pàgina).
   Oficines i horaris d'exemple: és un prototip no oficial. */
(function (root) {
  'use strict';

  const MOTIUS = {
    validar: { t: 'Aportar documents per validar', d: 'Títol, experiència o formació del currículum pendents de validar (PVA/PCL) o sense document (AII)', ic: 'upload' },
    presentar: { t: 'Presentar documentació', d: 'Justificants de renúncia o de no disponibilitat, al·legacions a la puntuació o altres escrits', ic: 'clip' },
    consulta: { t: 'Consulta sobre la borsa', d: 'Dubtes sobre requisits, puntuació, ofertes o la teva sol·licitud', ic: 'info' },
  };
  const AMBITS = ['Al·legació a la puntuació', 'Justificant de renúncia o no disponibilitat', 'Requisits de la categoria', 'Ofertes i crides', 'Dades de la sol·licitud', 'Altres'];
  const OFICINES = [
    { id: 'rrhh', nom: 'Unitat de selecció i borsa de treball', lloc: 'Hospital Universitari (exemple) · Edifici administratiu, planta 1' },
    { id: 'registre', nom: 'Oficina de registre', lloc: 'Hospital Universitari (exemple) · Vestíbul principal' },
  ];
  const MODALITATS = { Presencial: "Vine a l'oficina amb els originals", 'Telefònica': 'Et truquem al telèfon que indiquis' };
  const FESTIUS = ['01-01', '01-06', '05-01', '06-24', '08-15', '09-11', '10-12', '11-01', '12-06', '12-08', '12-25', '12-26'];
  const DIES = 30, MAX_ACTIVES = 3;

  const iso = d => d.toISOString().slice(0, 10);
  const avuiISO = () => iso(new Date());
  const suma = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return iso(x); };
  const laborable = d => { const w = new Date(d + 'T12:00:00Z').getUTCDay(); return w > 0 && w < 6 && !FESTIUS.includes(d.slice(5)); };
  // Hores d'atenció: matins de 9:00 a 13:45 i dimarts i dijous també de 15:30 a 17:15, cada 15 minuts
  function hores(d) {
    const l = [], w = new Date(d + 'T12:00:00Z').getUTCDay(), afegeix = (h0, h1) => { for (let m = h0; m <= h1; m += 15) l.push(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')); };
    afegeix(9 * 60, 13 * 60 + 45); if (w === 2 || w === 4) afegeix(15 * 60 + 30, 17 * 60 + 15);
    return l;
  }
  // Ocupació simulada (sempre la mateixa per a cada oficina, dia i hora)
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
  const ocupada = (of, d, h) => hash(of + d + h) < 0.45;

  /* Dies amb hores lliures des de l'endemà i durant els propers 30 dies. */
  function agenda(oficina, avui, propies = []) {
    avui = avui || avuiISO(); const meves = new Set(propies.filter(c => c.estat === 'Confirmada').map(c => c.data + ' ' + c.hora));
    const out = [];
    for (let i = 1; i <= DIES; i++) {
      const d = suma(avui, i); if (!laborable(d)) continue;
      const lliures = hores(d).filter(h => !ocupada(oficina, d, h) && !meves.has(d + ' ' + h));
      out.push({ data: d, lliures });
    }
    return out;
  }

  const err = (msg, status = 400) => Object.assign(new Error(msg), { status });
  const estatDe = (c, avui) => c.estat === 'Confirmada' && c.data < (avui || avuiISO()) ? 'Realitzada' : c.estat;
  function seed() { return { cites: [], seq: 0 }; }

  /* accio: 'demana' | 'anula'. meritsUsuari: codis dels mèrits de l'usuari (per validar-los). */
  function aplica(state, accio, dades, meritsUsuari, avui) {
    avui = avui || avuiISO(); dades = dades || {}; state.cites = state.cites || [];
    if (accio === 'demana') {
      const motiu = String(dades.motiu || ''), of = OFICINES.find(o => o.id === dades.oficina), mod = String(dades.modalitat || '');
      if (!MOTIUS[motiu]) throw err('Tria el motiu de la cita.');
      if (!of) throw err("Tria l'oficina.");
      if (!MODALITATS[mod]) throw err('Tria la modalitat.');
      const ambit = String(dades.ambit || '');
      if (motiu !== 'validar' && !AMBITS.includes(ambit)) throw err("Tria de què és la cita.");
      let merits = [];
      if (motiu === 'validar') {
        const valids = new Set((meritsUsuari || []).map(Number));
        merits = [...new Set((dades.merits || []).map(Number))].filter(c => valids.has(c));
        if (!merits.length) throw err('Tria almenys un mèrit dels que portaràs el document.');
        if (merits.length > 30) throw err('Com a màxim 30 mèrits per cita.');
      }
      const tel = String(dades.telefon || '').replace(/\s/g, '');
      if (mod === 'Telefònica' && !/^[6-9]\d{8}$/.test(tel)) throw err('Escriu un telèfon de contacte vàlid (9 xifres).');
      const dia = agenda(of.id, avui, state.cites).find(x => x.data === dades.data);
      if (!dia) throw err('Tria un dia disponible.');
      if (!dia.lliures.includes(dades.hora)) throw err("Aquesta hora ja no està disponible. Tria'n una altra.");
      if (state.cites.filter(c => estatDe(c, avui) === 'Confirmada').length >= MAX_ACTIVES) throw err(`Com a màxim pots tenir ${MAX_ACTIVES} cites pendents. Anul·la'n alguna abans.`);
      state.seq = (state.seq || 0) + 1;
      const c = { id: `CP-${avui.slice(0, 4)}-${String(state.seq).padStart(4, '0')}`, motiu, ambit: motiu === 'validar' ? 'Validació de documents' : ambit, merits, oficina: of.id, modalitat: mod,
        telefon: mod === 'Telefònica' ? tel : '', data: dades.data, hora: dades.hora, observacions: String(dades.observacions || '').slice(0, 500), estat: 'Confirmada', creada: new Date().toISOString() };
      state.cites.unshift(c);
      return c;
    }
    if (accio === 'anula') {
      const c = state.cites.find(x => x.id === dades.id);
      if (!c) throw err('No hem trobat la cita.', 404);
      if (estatDe(c, avui) !== 'Confirmada') throw err('Aquesta cita ja no es pot anul·lar.');
      c.estat = 'Anul·lada'; c.anulada = new Date().toISOString();
      return c;
    }
    throw err('Acció no vàlida.');
  }

  const api = { MOTIUS, AMBITS, OFICINES, MODALITATS, MAX_ACTIVES, agenda, hores, laborable, aplica, seed, estatDe };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CITA = api;
})(typeof window !== 'undefined' ? window : globalThis);
