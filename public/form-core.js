/* Lògica compartida de Formació (oferta d'activitats formatives internes).
   La fa servir el servidor (require) i la versió de demostració (inclosa a la pàgina).
   Totes les activitats són inventades: és un prototip no oficial. */
(function (root) {
  'use strict';

  const TIPUS = ['Curs', 'Taller', 'Jornada', 'Sessió formativa', 'Autoformatiu'];
  const MODALITATS = ['Presencial', 'On-line', 'Semipresencial', 'Videoconferència'];
  const LINIES = ['Atenció assistencial', 'Seguretat del pacient', 'Gestió i organització', "Tecnologies de la informació", 'Idiomes', 'Prevenció de riscos laborals', 'Habilitats i comunicació', 'Docència i recerca'];
  const PERIODES = ['1r trimestre (gener-març)', '2n trimestre (abril-juny)', '3r trimestre (juliol-setembre)', '4t trimestre (octubre-desembre)'];
  const GRUPS = ['Medicina', 'Infermeria', "Tècnics/ques en cures auxiliars d'infermeria", 'Tècnics/ques sanitaris', 'Fisioteràpia i rehabilitació', 'Gestió i serveis'];
  const TOTS = GRUPS;
  const CENTRES = {
    'Barcelona': ['Hospital de Barcelona (exemple)', 'SAP Barcelona Nord (exemple)'],
    'Girona': ['Hospital de Girona (exemple)', 'SAP Girona (exemple)'],
    'Lleida': ['Hospital de Lleida (exemple)', 'SAP Lleida (exemple)'],
    'Tarragona': ['Hospital de Tarragona (exemple)', 'SAP Tarragona (exemple)'],
    'Metropolitana Nord': ['Hospital Metropolità Nord (exemple)', 'SAP Vallès (exemple)'],
    'Metropolitana Sud': ['Hospital Metropolità Sud (exemple)', 'SAP Baix Llobregat (exemple)'],
    'Catalunya Central': ['SAP Bages (exemple)'],
    "Terres de l'Ebre": ["Hospital de Terres de l'Ebre (exemple)"],
    'Formació virtual': ['Campus virtual (exemple)'],
  };
  const GERENCIES = Object.keys(CENTRES);

  // [títol, tipus, modalitat, línia, temàtica, hores, crèdits (0 = no acreditada), adreçat a, places, descripció]
  const PLANTILLES = [
    ['Suport vital bàsic i DEA', 'Curs', 'Presencial', 'Atenció assistencial', 'Suport vital i reanimació cardiopulmonar', 8, 1.4, TOTS, 16, "Reconeixement de l'aturada cardiorespiratòria, maniobres de reanimació i ús del desfibril·lador extern automàtic."],
    ['Suport vital immediat', 'Curs', 'Semipresencial', 'Atenció assistencial', 'Suport vital i reanimació cardiopulmonar', 12, 2.1, ['Medicina', 'Infermeria'], 14, "Algoritmes de suport vital avançat inicial i treball en equip en situacions d'emergència."],
    ['Higiene de mans i precaucions estàndard', 'Autoformatiu', 'On-line', 'Seguretat del pacient', 'Control de la infecció', 4, 0.6, TOTS, 500, 'Els cinc moments de la higiene de mans, ús correcte dels guants i precaucions per evitar infeccions.'],
    ['Notificació i anàlisi d\'incidents de seguretat', 'Curs', 'On-line', 'Seguretat del pacient', 'Seguretat del pacient', 10, 1.7, TOTS, 200, "Com notificar incidents i esdeveniments adversos i aprendre'n per millorar."],
    ['Ús segur del medicament', 'Taller', 'Presencial', 'Seguretat del pacient', 'Farmacologia i ús del medicament', 6, 1, ['Medicina', 'Infermeria'], 20, 'Prevenció d\'errors de medicació, conciliació i medicaments d\'alt risc.'],
    ['Cures de ferides cròniques', 'Curs', 'Semipresencial', 'Atenció assistencial', "Cures d'infermeria", 15, 2.6, ['Infermeria', "Tècnics/ques en cures auxiliars d'infermeria"], 25, 'Valoració i tractament de lesions per pressió, úlceres vasculars i peu diabètic.'],
    ['Mobilització segura de pacients', 'Taller', 'Presencial', 'Prevenció de riscos laborals', 'Prevenció de riscos laborals', 5, 0, ["Tècnics/ques en cures auxiliars d'infermeria", 'Infermeria', 'Gestió i serveis'], 18, 'Tècniques i ajudes tècniques per mobilitzar pacients sense lesionar-se.'],
    ['Prevenció de riscos laborals: nivell bàsic', 'Autoformatiu', 'On-line', 'Prevenció de riscos laborals', 'Prevenció de riscos laborals', 30, 0, TOTS, 1000, "Conceptes bàsics de seguretat i salut a la feina i riscos del sector sanitari."],
    ['Full de càlcul: nivell intermedi', 'Curs', 'On-line', "Tecnologies de la informació", 'Ofimàtica', 20, 0, TOTS, 60, 'Fórmules, taules dinàmiques i gràfics per a la gestió diària.'],
    ['Estació clínica i història compartida', 'Sessió formativa', 'Videoconferència', "Tecnologies de la informació", "Sistemes d'informació", 3, 0, TOTS, 100, "Consulta i registre a la història clínica i bones pràctiques de registre."],
    ['Protecció de dades en l\'àmbit sanitari', 'Curs', 'On-line', 'Gestió i organització', 'Protecció de dades i normativa', 10, 0, TOTS, 300, 'Confidencialitat, drets dels pacients i tractament segur de les dades de salut.'],
    ['Atenció a la ciutadania i gestió de conflictes', 'Taller', 'Presencial', 'Habilitats i comunicació', 'Comunicació', 8, 0, ['Gestió i serveis', 'Infermeria'], 20, "Comunicació assertiva, gestió d'emocions i resolució de situacions difícils al taulell."],
    ['Comunicació de males notícies', 'Taller', 'Presencial', 'Habilitats i comunicació', 'Comunicació', 6, 1, ['Medicina', 'Infermeria'], 16, 'Protocols i habilitats per comunicar notícies difícils a pacients i famílies.'],
    ['Anglès per a professionals de la salut (B1)', 'Curs', 'Semipresencial', 'Idiomes', 'Idiomes', 40, 0, TOTS, 25, 'Comunicació oral i escrita en anglès en situacions assistencials.'],
    ['Lideratge i treball en equip', 'Curs', 'Presencial', 'Gestió i organització', 'Habilitats personals i lideratge', 16, 0, TOTS, 20, 'Eines per liderar equips, delegar i fer reunions eficaces.'],
    ['Metodologia de la recerca bàsica', 'Curs', 'On-line', 'Docència i recerca', 'Docència i recerca', 25, 3.2, ['Medicina', 'Infermeria', 'Fisioteràpia i rehabilitació', 'Tècnics/ques sanitaris'], 80, 'Pregunta de recerca, cerca bibliogràfica i lectura crítica d\'articles.'],
    ['Jornada d\'actualització en atenció primària', 'Jornada', 'Presencial', 'Atenció assistencial', 'Atenció primària i comunitària', 6, 0.8, TOTS, 150, "Novetats en l'abordatge de la cronicitat i l'atenció comunitària."],
    ['Radioprotecció per a professionals', 'Curs', 'Semipresencial', 'Prevenció de riscos laborals', 'Diagnòstic per la imatge', 12, 1.9, ['Tècnics/ques sanitaris', 'Medicina', 'Infermeria'], 30, 'Fonaments de protecció radiològica i normativa.'],
    ['Igualtat i prevenció de l\'assetjament', 'Autoformatiu', 'On-line', 'Gestió i organització', 'Igualtat', 6, 0, TOTS, 1000, "Perspectiva de gènere, llenguatge inclusiu i protocol de prevenció de l'assetjament."],
    ['Exercici terapèutic en pacients crònics', 'Taller', 'Presencial', 'Atenció assistencial', 'Rehabilitació', 10, 1.5, ['Fisioteràpia i rehabilitació'], 15, 'Programes d\'exercici adaptats a persones amb malalties cròniques.'],
  ];

  const iso = d => d.toISOString().slice(0, 10);
  const mes = (avui, n) => { const d = new Date(avui + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };

  /* Catàleg: 2 edicions per activitat, amb dates calculades a partir d'avui
     perquè sempre n'hi hagi d'obertes, de tancades i de properes. */
  function cataleg(avui) {
    avui = avui || iso(new Date());
    const out = [];
    PLANTILLES.forEach((t, i) => {
      for (let e = 1; e <= 2; e++) {
        const n = i * 2 + e;
        const online = t[2] === 'On-line' || t[1] === 'Autoformatiu';
        const ger = online ? 'Formació virtual' : GERENCIES[(n * 3) % (GERENCIES.length - 1)];
        const centre = CENTRES[ger][n % CENTRES[ger].length];
        const off = ((n * 17) % 90) - 25 + (e - 1) * 45;            // de -25 a +110 dies
        const inici = mes(avui, off), dur = t[5] <= 8 ? 0 : Math.min(Math.ceil(t[5] / 4), 40);
        const ocupades = n % 11 === 0 ? t[8] : Math.min(t[8] - 1, Math.round(t[8] * (((n * 37) % 100) / 100)));
        out.push({
          codi: `F${String(26000 + i * 7).slice(-5)}`, edicio: e, id: `F${String(26000 + i * 7).slice(-5)}-${e}`,
          titol: t[0], tipus: t[1], modalitat: t[2], linia: t[3], tematica: t[4], hores: t[5], credits: t[6], adrecat: t[7],
          places: t[8], ocupades, descripcio: t[9], gerencia: ger, centre,
          inici, fi: mes(inici, dur), limit: mes(inici, -7),
          horari: online ? 'Accés lliure a la plataforma, a qualsevol hora' : t[1] === 'Jornada' ? 'De 9 a 15 h' : (n % 2 ? 'De 9 a 13 h' : 'De 15 a 19 h'),
        });
      }
    });
    return out.sort((a, b) => a.inici.localeCompare(b.inici));
  }

  const estat = (a, avui) => a.limit < avui ? 'Inscripció tancada' : a.ocupades >= a.places ? 'Places exhaurides' : 'Inscripció oberta';

  function seed() { return { inscripcions: [] }; }

  const err = m => { const e = new Error(m); e.status = 400; return e; };

  function aplica(st, accio, d, avui) {
    avui = avui || iso(new Date()); d = d || {};
    const a = cataleg(avui).find(x => x.id === d.id); if (!a) throw err('Activitat no trobada.');
    const meva = st.inscripcions.find(i => i.id === a.id && i.estat !== 'Anul·lada');
    if (accio === 'inscriu') {
      if (meva) throw err('Ja estàs inscrit/a en aquesta edició.');
      const e = estat(a, avui); if (e !== 'Inscripció oberta') throw err(e === 'Places exhaurides' ? "No queden places en aquesta edició." : "El termini d'inscripció ja s'ha acabat.");
      if (!d.accepta) throw err("Has de confirmar que tens el vistiplau del teu comandament.");
      st.inscripcions.push({ id: a.id, codi: a.codi, edicio: a.edicio, titol: a.titol, centre: a.centre, inici: a.inici, fi: a.fi, hores: a.hores, credits: a.credits,
        modalitat: a.modalitat, data: avui, estat: 'Sol·licitada', motiu: String(d.motiu || '').trim().slice(0, 300) });
      return a.id;
    }
    if (accio === 'anula') {
      if (!meva) throw err('No tens cap inscripció activa en aquesta edició.');
      if (a.inici <= avui) throw err("L'activitat ja ha començat: no es pot anul·lar la inscripció.");
      meva.estat = 'Anul·lada'; meva.anulada = avui;
      return a.id;
    }
    throw err('Acció no vàlida.');
  }

  const api = { TIPUS, MODALITATS, LINIES, PERIODES, GRUPS, CENTRES, GERENCIES, cataleg, estat, seed, aplica };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FORMA = api;
})(typeof self !== 'undefined' ? self : this);
