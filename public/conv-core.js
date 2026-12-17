/* Lògica compartida de Convocatòries de selecció (processos selectius).
   La fa servir el servidor (require) i la versió de demostració (inclosa a la pàgina).
   Totes les convocatòries són inventades: és un prototip no oficial. */
(function (root) {
  'use strict';

  const GERENCIES = ['Alt Pirineu-Aran', 'Barcelona', 'Catalunya Central', 'Girona', 'Lleida', 'Metropolitana Nord', 'Metropolitana Sud', 'Penedès', 'Tarragona', "Terres de l'Ebre"];
  const TORNS = ['Accés lliure', 'Promoció interna', 'Reserva per a persones amb discapacitat'];
  const MOTIUS = ['Motius personals', 'He obtingut una plaça en un altre procés', 'Incompatibilitat horària', 'Canvi de residència', 'Altres'];
  const MAX_GER = 3;

  const iso = d => d.toISOString().slice(0, 10);
  const mesDies = (avui, n) => { const d = new Date(avui + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };

  /* Convocatòries d'exemple. Els terminis es calculen a partir d'avui perquè
     sempre n'hi hagi d'obertes, de tancades i alguna de propera. */
  function convocatories(avui) {
    avui = avui || iso(new Date());
    const c = (id, categoria, tipus, places, ini, fi, req, taxa) => ({ id, categoria, tipus, places, inici: mesDies(avui, ini), fi: mesDies(avui, fi), requisit: req, taxa,
      titol: `${tipus} · ${categoria}` });
    return [
      c('CS-01', 'Infermer/a', 'Concurs oposició', 420, -20, 25, 'Grau o diplomatura en Infermeria', 30.1),
      c('CS-02', 'Auxiliar administratiu/iva', 'Concurs oposició', 180, -10, 35, "Graduat en educació secundària obligatòria o equivalent", 19.6),
      c('CS-03', "Tècnic/a en cures auxiliars d'infermeria", 'Concurs oposició', 300, -5, 40, "Títol de tècnic/a en cures auxiliars d'infermeria", 19.6),
      c('CS-04', 'Administratiu/iva', 'Concurs de mèrits', 60, -30, 15, 'Batxillerat, tècnic/a superior o equivalent', 24.5),
      c('CS-05', 'Fisioterapeuta', 'Concurs oposició', 45, 10, 50, 'Grau o diplomatura en Fisioteràpia', 30.1),
      c('CS-06', 'Zelador/a', 'Concurs oposició', 120, -120, -60, "Certificat d'escolaritat o equivalent", 13.5),
      c('CS-07', 'Metge/essa de família', 'Concurs de mèrits', 90, -200, -150, "Grau o llicenciatura en Medicina i títol d'especialista", 30.1),
    ].map(x => ({ ...x, estat: avui < x.inici ? 'Propera' : avui > x.fi ? 'Termini tancat' : 'Termini obert' }));
  }

  function seed(u) {
    return {
      contacte: { email: u.email || '', telefon: u.telefon || '', mobil: '', adreca: u.adreca || '', municipi: u.municipi || '', codi_postal: u.codi_postal || '', avisos: 'Correu electrònic' },
      inscripcions: [], seq: 0,
    };
  }

  const err = m => { const e = new Error(m); e.status = 400; return e; };
  const txt = (v, n = 200) => String(v ?? '').trim().slice(0, n);

  function aplica(st, accio, d, avui) {
    avui = avui || iso(new Date());
    d = d || {};
    const convs = convocatories(avui);
    const troba = num => { const i = st.inscripcions.find(x => x.num === num); if (!i) throw err('Inscripció no trobada.'); return i; };
    const gerencies = l => {
      const g = (Array.isArray(l) ? l : []).map(x => txt(x, 60)).filter(Boolean);
      if (!g.length) throw err('Tria com a mínim una gerència territorial.');
      if (g.length > MAX_GER) throw err(`Pots triar com a màxim ${MAX_GER} gerències.`);
      if (new Set(g).size !== g.length) throw err('No pots repetir la mateixa gerència.');
      if (g.some(x => !GERENCIES.includes(x))) throw err('Gerència territorial no vàlida.');
      return g;
    };
    if (accio === 'inscriu') {
      const c = convs.find(x => x.id === d.conv); if (!c) throw err('Tria una convocatòria.');
      if (c.estat !== 'Termini obert') throw err("Aquesta convocatòria no té el termini d'inscripció obert.");
      if (st.inscripcions.some(x => x.conv === c.id && x.estat !== 'Renunciada')) throw err('Ja estàs inscrit/a en aquesta convocatòria.');
      if (!TORNS.includes(d.torn)) throw err("Tria el torn d'accés.");
      if (!d.requisits) throw err('Has de declarar que compleixes els requisits de la convocatòria.');
      if (!st.contacte.email && !st.contacte.mobil && !st.contacte.telefon) throw err("Abans d'inscriure't, omple les dades de contacte.");
      st.seq++;
      const num = `INS-${avui.slice(0, 4)}-${String(st.seq).padStart(5, '0')}`;
      st.inscripcions.push({ num, conv: c.id, titol: c.titol, categoria: c.categoria, tipus: c.tipus, torn: d.torn, gerencies: gerencies(d.gerencies),
        exempcio: d.exempcio ? txt(d.exempcio, 80) : '', data: avui, estat: 'Inscrit/a', fi_termini: c.fi });
      return num;
    }
    if (accio === 'gerencia') {
      const i = troba(d.num);
      if (i.estat === 'Renunciada') throw err('No pots modificar una inscripció a la qual has renunciat.');
      const c = convs.find(x => x.id === i.conv);
      if (c && c.estat !== 'Termini obert') throw err("El termini d'elecció de gerència d'aquesta convocatòria ja està tancat.");
      i.gerencies = gerencies(d.gerencies); i.modificada = avui;
      return i.num;
    }
    if (accio === 'contacte') {
      const c = { email: txt(d.email, 120).toLowerCase(), telefon: txt(d.telefon, 15), mobil: txt(d.mobil, 15), adreca: txt(d.adreca, 150), municipi: txt(d.municipi, 80),
        codi_postal: txt(d.codi_postal, 5), avisos: ['Correu electrònic', 'SMS', 'Correu electrònic i SMS'].includes(d.avisos) ? d.avisos : 'Correu electrònic' };
      if (!c.email) throw err('El correu electrònic és obligatori.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)) throw err('El correu electrònic no és vàlid.');
      if (c.mobil && !/^[67]\d{8}$/.test(c.mobil.replace(/\s/g, ''))) throw err('El mòbil ha de tenir 9 xifres i començar per 6 o 7.');
      if (c.telefon && !/^\d{9}$/.test(c.telefon.replace(/\s/g, ''))) throw err('El telèfon ha de tenir 9 xifres.');
      if (/SMS/.test(c.avisos) && !c.mobil) throw err('Per rebre avisos per SMS cal un mòbil.');
      if (c.codi_postal && !/^\d{5}$/.test(c.codi_postal)) throw err('El codi postal ha de tenir 5 xifres.');
      st.contacte = c;
      return true;
    }
    if (accio === 'renuncia') {
      const i = troba(d.num);
      if (i.estat === 'Renunciada') throw err('Ja has renunciat a aquesta inscripció.');
      if (!MOTIUS.includes(d.motiu)) throw err('Tria el motiu de la renúncia.');
      if (!d.confirma) throw err('Has de confirmar que vols renunciar.');
      i.estat = 'Renunciada'; i.renuncia = { data: avui, motiu: d.motiu, observacions: txt(d.observacions, 500) };
      return i.num;
    }
    throw err('Acció no vàlida.');
  }

  const api = { GERENCIES, TORNS, MOTIUS, MAX_GER, convocatories, seed, aplica };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.CONV = api;
})(typeof self !== 'undefined' ? self : this);
