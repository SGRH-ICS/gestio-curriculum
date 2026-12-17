/* ===== Currículum complet en PDF =====
   Genera el PDF directament al navegador, sense llibreries externes.
   El format segueix el del «currículum complet» que llegeix la calculadora de formació continuada:
   apartats en lletra més gran, etiquetes en negreta i valors en lletra normal, una fitxa per mèrit
   que comença per «Codi» i dates dd/mm/aaaa. */
(function (g) {
  const W = 595.28, H = 841.89, M = 50, VX = 215, BOTTOM = 60;
  const ANSI = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '™': 0x99 };
  // Text a bytes WinAnsi (els accents catalans i la ela geminada hi caben) i escapament de PDF
  function enc(t) {
    let o = '';
    for (const ch of String(t ?? '')) {
      let c = ANSI[ch] || ch.codePointAt(0);
      if (!ANSI[ch] && (c > 255 || (c >= 0x80 && c < 0xA0) || c < 32)) c = c === 10 || c === 9 ? 32 : 63;
      const b = String.fromCharCode(c);
      o += b === '\\' || b === '(' || b === ')' ? '\\' + b : b;
    }
    return o;
  }
  // Talla el text en línies segons una amplada aproximada (Helvetica ≈ 0,5 × mida per caràcter)
  function talla(t, mida, ample) {
    const max = Math.max(10, Math.floor(ample / (mida * 0.53))), out = [];
    for (const par of String(t ?? '').split(/\n/)) {
      let l = '';
      for (const w of par.split(/\s+/).filter(Boolean)) {
        if ((l + ' ' + w).trim().length > max && l) { out.push(l); l = w; } else l = (l + ' ' + w).trim();
        while (l.length > max) { out.push(l.slice(0, max)); l = l.slice(max); }
      }
      out.push(l);
    }
    return out.length ? out : [''];
  }
  const dmy = d => (d && /^\d{4}-\d{2}-\d{2}/.test(d)) ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : (d || '');
  const num = n => n == null || n === '' ? '' : String(+(+n).toFixed(2)).replace('.', ',');

  function crea() {
    const pags = []; let ops = [], y = H - M;
    const nova = () => { if (ops.length) pags.push(ops); ops = []; y = H - M; };
    const lloc = h => { if (y - h < BOTTOM) nova(); };
    const txt = (x, yy, font, mida, t, color) => ops.push(`BT ${color || '0.11 0.16 0.22'} rg /${font} ${mida} Tf 1 0 0 1 ${x.toFixed(2)} ${yy.toFixed(2)} Tm (${enc(t)}) Tj ET`);
    const linia = (yy, color = '0.85 0.88 0.92') => ops.push(`${color} RG 0.6 w ${M} ${yy.toFixed(2)} m ${(W - M).toFixed(2)} ${yy.toFixed(2)} l S`);
    return {
      titol(t, sub) { lloc(60); txt(M, y - 18, 'F2', 18, t, '0.05 0.37 0.53'); y -= 34; if (sub) { txt(M, y, 'F1', 8.5, sub, '0.36 0.42 0.49'); y -= 18; } },
      apartat(t) { lloc(60); y -= 12; txt(M, y - 13, 'F2', 14, t, '0.05 0.37 0.53'); y -= 20; linia(y + 2, '0.97 0.58 0.12'); y -= 12; },
      fitxa(camps) {
        const files = camps.filter(([, v]) => v !== '' && v != null).map(([l, v]) => [l, talla(v, 10, W - M - VX)]);
        const alt = files.reduce((a, [, ls]) => a + ls.length * 13, 0) + 12;
        lloc(Math.min(alt, H - 2 * M));
        for (const [l, ls] of files) {
          lloc(13);
          txt(M, y - 10, 'F2', 10, l);
          ls.forEach((v, i) => { if (i) lloc(13); txt(VX, y - 10, 'F1', 10, v); y -= 13; });
        }
        y -= 4; linia(y); y -= 10;
      },
      text(t) { for (const l of talla(t, 10, W - 2 * M)) { lloc(13); txt(M, y - 10, 'F1', 10, l, '0.36 0.42 0.49'); y -= 13; } y -= 4; },
      pdf() {
        nova();
        const n = pags.length, objs = [];
        objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
        objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
        objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
        const kids = [];
        pags.forEach((p, i) => {
          const peu = `BT 0.36 0.42 0.49 rg /F1 8 Tf 1 0 0 1 ${(W - M - 60).toFixed(2)} 30 Tm (${enc('Pàgina ' + (i + 1) + ' de ' + n)}) Tj ET`;
          const cont = p.concat(peu).join('\n'), o = 5 + i * 2;
          objs[o] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${o + 1} 0 R >>`;
          objs[o + 1] = `<< /Length ${cont.length} >>\nstream\n${cont}\nendstream`;
          kids.push(`${o} 0 R`);
        });
        objs[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${n} >>`;
        let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'; const off = [];
        for (let i = 1; i < objs.length; i++) { off[i] = out.length; out += `${i} 0 obj\n${objs[i]}\nendobj\n`; }
        const xref = out.length;
        out += `xref\n0 ${objs.length}\n0000000000 65535 f \n` + off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
        out += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
        const bytes = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
        return new Blob([bytes], { type: 'application/pdf' });
      },
    };
  }

  const MOD = { 'En línia': 'On-line' };
  const ORDRE = [['acad', 'Dades acadèmiques'], ['exp', 'Experiència laboral'], ['fc', 'Formació continuada'], ['doc', 'Docència'], ['rec', 'Recerca'], ['alt', 'Altres coneixements'], ['cert', 'Altres certificacions']];

  // jo: perfil · merits: tots els mèrits · categoria: categoria professional actual
  function curriculumPDF(jo, merits, categoria) {
    const d = crea(), avui = new Date();
    const per = ap => merits.filter(m => m.apartat === ap).sort((a, b) => String(b.data_inici).localeCompare(String(a.data_inici)));
    d.titol('Currículum professional', `Currículum complet · generat el ${dmy(avui.toISOString().slice(0, 10))} · Portal RRHH (prototip no oficial)`);
    d.apartat('Dades personals');
    d.fitxa([['Cognoms i nom', `${jo.cognom1} ${jo.cognom2 || ''}, ${jo.nom}`.replace(/\s+,/, ',').toUpperCase()], ['DNI/NIE', jo.dni], ['Categoria professional', categoria || ''], ['Correu electrònic', jo.email || '']]);
    const base = m => [['Codi', m.codi], ['Estat', m.estat]];
    for (const [ap, titol] of ORDRE) {
      const l = per(ap);
      if (ap !== 'fc') {
        d.apartat(titol);
        if (!l.length) { d.text('Sense dades.'); continue; }
        for (const m of l) d.fitxa([...base(m), ['Tipus', m.tipus], ['Subtipus', m.subtipus], ...(m.nivell ? [['Nivell', m.nivell], ['Paper subjecte', m.rol || 'Alumne']] : []), ['Nom descriptiu', m.nom], ['Entitat', m.entitat],
          ['Període', dmy(m.data_inici) + (m.data_fi ? ' - ' + dmy(m.data_fi) : '')], ['Hores', num(m.hores)], ['Crèdits', num(m.credits)], ['Observacions', m.observacions]]);
        continue;
      }
      // Formació continuada: cursos, idiomes i certificats habilitants per separat
      const cursos = l.filter(m => m.tipus === 'Formació continuada'), idiomes = l.filter(m => m.tipus === "Títols oficials d'idiomes"), certs = l.filter(m => m.tipus !== 'Formació continuada' && m.tipus !== "Títols oficials d'idiomes");
      d.apartat('Formació continuada');
      if (!cursos.length) d.text('Sense dades.');
      for (const m of cursos) d.fitxa([...base(m), ["Tipus d'activitat", m.subtipus], ["Nom de l'activitat", m.nom], ['Entitat organitzadora', m.entitat], ['Rol del subjecte', m.rol || 'Alumne o assistent'],
        ['Modalitat', MOD[m.modalitat] || m.modalitat], ["Tipus d'organisme", m.organisme], ['Activitat acreditada', m.acreditacio], ['Núm. resolució', m.resolucio], ['Temàtica', m.tematica],
        ['Data de finalització', dmy(m.data_fi || m.data_inici)], ["Nombre d'hores", num(m.hores)], ['Hores presencials', num(m.hores_pres)],
        ['Nombre de crèdits', num(m.credits)], ["Certificat d'aprofitament", m.aprofitament], ['Observacions', m.observacions]]);
      if (idiomes.length) {
        d.apartat("Títols oficials d'idiomes");
        for (const m of idiomes) d.fitxa([...base(m), ['Idioma', m.subtipus], ['Títol', m.nom], ['Entitat organitzadora', m.entitat], ["Data d'obtenció", dmy(m.data_fi || m.data_inici)], ['Observacions', m.observacions]]);
      }
      if (certs.length) {
        d.apartat('Formació certificats habilitants');
        for (const m of certs) d.fitxa([...base(m), ['Tipus', m.subtipus], ['Nom descriptiu', m.nom], ['Entitat', m.entitat], ["Data d'obtenció", dmy(m.data_fi || m.data_inici)], ['Observacions', m.observacions]]);
      }
    }
    return d.pdf();
  }
  /* Guia informativa de la carrera professional (resum). Basada en la guia informativa de carrera professional
     del personal estatutari; sense logotips ni dades de contacte. */
  function guiaCarreraPDF() {
    const d = crea();
    d.titol('Guia informativa de la carrera professional', 'Resum per al professional · Portal RRHH (prototip no oficial) · consulta sempre la guia oficial vigent');
    d.apartat('Com fer-ho, pas a pas');
    d.fitxa([['1. Actualitza el currículum', "Revisa el currículum per si hi has d'afegir alguna cosa més: cursos, docència i recerca, cadascun amb el seu certificat en PDF."],
      ['2. Fes la sol·licitud', "Del 1 al 31 de desembre. Tria els nivells per als quals compleixes els anys de serveis."],
      ['3. Lliura la documentació pendent', "Els documents pendents de validar (PVA/PCL) s'han de lliurar en format PDF, en qualsevol moment, fins al 30 de juny. Només compten els mèrits validats (estat C)."],
      ['4. Segueix la resolució', "Resolució provisional a l'octubre (10 dies per presentar al·legacions) i definitiva al novembre."]]);
    d.apartat('Requisits per nivell');
    d.text("Per a cada nivell cal tenir els anys de serveis prestats i arribar a la puntuació mínima del grup professional. La formació continuada és l'únic factor que exigeix un mínim propi: 7 crèdits a partir de la campanya 2026 (6 a la campanya 2025).");
    d.fitxa([['Nivell 1', '5 anys o més · Gestió i serveis i FP sanitària: 35 crèdits · Diplomats sanitaris: 40 · Titulats superiors sanitaris: 40'],
      ['Nivell 2', '11 anys o més · 50 · 55 · 65 crèdits'], ['Nivell 3', '18 anys o més · 60 · 70 · 90 crèdits'], ['Nivell 4', '25 anys o més · 80 · 90 · 110 crèdits']]);
    d.apartat('Factors que es valoren (puntuació màxima)');
    d.fitxa([['Formació', '20 crèdits (inclou la formació continuada)'], ['Docència i recerca', 'Segons el grup professional (de 5 a 40 crèdits)'],
      ['Activitat professional', 'DPO (qualitat assistencial) i qüestionari de competències'], ["Compromís amb l'organització", 'Qüestionari de competències: 20 crèdits']]);
    d.apartat('Formació continuada: com es compta');
    d.fitxa([['Presencial i videoconferència', '0,08 crèdits per hora'], ['Online o a distància', "0,06 crèdits per hora, només amb certificat d'aprofitament"],
      ['Semipresencial', "Part presencial a 0,08 i part a distància a 0,06 (si no consta el repartiment, tot com a distància)"],
      ['Durada mínima', "1 hora si l'imparteix la mateixa institució o l'escola de salut pública; 4 hores la resta d'organismes"],
      ['Jornades i sessions clíniques', 'Només si estan acreditades pel Consell Català de Formació Continuada o pel SNS, amb número de resolució'],
      ['Postgraus i mestratges (títols propis)', '0,08 crèdits per hora, amb un màxim de 4 (postgrau) o 6 (mestratge)'],
      ['Temàtica específica', 'Relacionada amb el lloc, la categoria o el grup: sense límit fins als 20 crèdits'],
      ['Temàtica transversal', "Prevenció de riscos, ofimàtica, idiomes, normativa, gestió, comunicació, qualitat i desenvolupament: màxim 10 crèdits"],
      ["Títols d'idiomes", 'Català nivell D: 2 · Anglès, francès o alemany B1-B2: 2, C1-C2: 3 (es valora el nivell més alt)']]);
    d.apartat('No es valoren');
    d.text("Congressos i meetings, conferències, seminaris, jornades no acreditades, xerrades i taules rodones; estades formatives; cursos per preparar un títol d'idiomes (sí que es valora el títol); carnets professionals; cursos organitzats i acreditats per departaments o serveis sanitaris.");
    d.apartat('Resultat de cada nivell');
    d.fitxa([['Atorgat', 'Compleix els anys de serveis i la puntuació.'], ['Denegat', 'No arriba al mínim de crèdits de formació continuada o a la puntuació global mínima del nivell.'], ['Exclòs', 'No arriba als anys de serveis que demana el nivell, o ja té el nivell que sol·licita.']]);
    return d.pdf();
  }
  const api = { curriculumPDF, guiaCarreraPDF };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.CVPDF = api;
})(typeof window !== 'undefined' ? window : globalThis);
