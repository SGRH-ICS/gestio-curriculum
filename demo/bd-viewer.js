/* ===== Visor de la base de dades (només a la demo) ===== */
async function veureBD() {
  let db;
  if (SB) { try { db = await sbCarrega(); } catch { return toast('Inicia la sessió per veure les teves dades.'); } }
  else db = demoDB();
  const mostra = (v) => v == null || v === '' ? '<span class="hint">—</span>' : esc(v);
  const curt = h => h ? esc(h.split(':')[1].slice(0, 16)) + '…' : '';
  const taulaU = db.usuaris.length ? `<div class="tablewrap"><table><thead><tr><th>Id</th><th>DNI/NIE</th><th>Nom</th><th>Cognoms</th><th>Naixement</th><th>Sexe</th><th>Telèfon</th><th>Correu</th><th>Municipi</th><th>CP</th><th>Adreça</th><th>Pregunta</th><th>Clau (xifrada)</th><th>Resposta (xifrada)</th></tr></thead><tbody>
    ${db.usuaris.map(u => `<tr><td>${u.id}</td><td><b>${esc(u.dni)}</b>${db.sessio === u.dni ? ' <span class="pill e-C"><i></i>sessió</span>' : ''}</td><td>${mostra(u.nom)}</td><td>${mostra((u.cognom1 + ' ' + (u.cognom2 || '')).trim())}</td><td>${mostra(u.data_naixement)}</td><td>${mostra(u.sexe)}</td><td>${mostra(u.telefon)}</td><td>${mostra(u.email)}</td><td>${mostra(u.municipi)}</td><td>${mostra(u.codi_postal)}</td><td>${mostra(u.adreca)}</td><td>${mostra(u.pregunta)}</td><td class="code">${curt(u.clau_hash)}</td><td class="code">${curt(u.resposta_hash)}</td></tr>`).join('')}
    </tbody></table></div>` : '<div class="empty"><b>Encara no hi ha cap usuari</b>Fes una alta de nou usuari i torna-ho a mirar.</div>';
  const nomU = id => { const u = db.usuaris.find(x => x.id === id); return u ? u.dni : id; };
  const taulaM = db.merits.length ? `<div class="tablewrap"><table><thead><tr><th>Codi</th><th>Usuari</th><th>Apartat</th><th>Tipus</th><th>Subtipus</th><th>Nom descriptiu</th><th>Entitat</th><th>Inici</th><th>Fi</th><th>Hores</th><th>Crèdits</th><th>Estat</th><th>Document</th><th>Alta</th></tr></thead><tbody>
    ${db.merits.map(m => `<tr><td class="code">${m.codi}</td><td>${esc(nomU(m.usuari))}</td><td>${esc(m.apartat)}</td><td>${esc(m.tipus)}</td><td>${esc(m.subtipus)}</td><td>${esc(m.nom)}</td><td>${mostra(m.entitat)}</td><td>${mostra(m.data_inici)}</td><td>${mostra(m.data_fi)}</td><td>${mostra(m.hores)}</td><td>${mostra(m.credits)}</td><td>${estatPill(m.estat)}</td><td>${m.doc_nom ? `<a href="javascript:obreDoc(${m.codi})">${esc(m.doc_nom)}</a>` : mostra('')}</td><td class="code">${esc(m.creat)}</td></tr>`).join('')}
    </tbody></table></div>` : '<div class="empty"><b>Encara no hi ha cap mèrit</b></div>';
  openModal(`<div class="mh"><h3>${SB ? 'Les meves dades al núvol' : 'Base de dades de la demostració'}</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div>
  <div class="mb">
    <div class="note" style="margin-bottom:18px">${ic('info')}<div>${SB ? 'Aquestes són <b>les teves</b> dades desades al núvol (Supabase). Per seguretat, cada persona només pot veure les seves.' : 'Aquestes són les dades desades en aquest navegador.'} Les claus i les respostes de seguretat es guarden <b>xifrades</b> (només se'n mostra el principi): ni l'administrador les pot llegir.</div></div>
    <h2 class="sec">Taula <code>usuaris</code> <span class="hint">(${db.usuaris.length} registres)</span></h2>${taulaU}
    <h2 class="sec" style="margin-top:24px">Taula <code>merits</code> <span class="hint">(${db.merits.length} registres)</span></h2>${taulaM}
  </div>
  <div class="mf"><button class="btn" onclick="exportBD()">${ic('dl')} Descarregar (JSON)</button><button class="btn primary" onclick="closeModal()">Tancar</button></div>`);
  document.getElementById('modal').style.width = 'min(1300px,100%)';
}
async function exportBD() {
  const db = SB ? await sbCarrega() : demoDB(); const net = { ...db, merits: db.merits.map(({ doc_dades, ...m }) => m) };
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(net, null, 2)], { type: 'application/json' })); a.download = 'base-de-dades-demo.json'; a.click();
}
document.getElementById('overlay').addEventListener('mousedown', () => {}, true);
const _close = closeModal; closeModal = function () { document.getElementById('modal').style.width = ''; _close(); };

document.addEventListener('DOMContentLoaded', () => {
  const m = document.getElementById('bdmode'), e = document.getElementById('bdesb');
  if (m) m.textContent = SB ? 'dades desades al núvol: hi pots entrar des de qualsevol dispositiu' : 'les dades es desen només en aquest navegador';
  if (e && SB) e.style.display = 'none';
});
