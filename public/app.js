'use strict';
/* =================== Utilitats =================== */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtD = d => d ? new Date(d.slice(0, 10) + 'T00:00').toLocaleDateString('ca-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
const fmtDT = d => d ? new Date(d.replace(' ', 'T') + 'Z').toLocaleString('ca-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

const I = { // icones SVG (traç)
  home: '<path d="M3.5 10.2a2 2 0 0 1 .72-1.54l6.5-5.4a2 2 0 0 1 2.56 0l6.5 5.4a2 2 0 0 1 .72 1.54V19a2 2 0 0 1-2 2h-3.5v-5.5a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1V21H5.5a2 2 0 0 1-2-2z"/>',
  book: '<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  out: '<path d="M15 4h4a1 1 0 011 1v14a1 1 0 01-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  zoom: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5M11 8v6M8 11h6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
  pdf: '<path d="M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  print: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 13h18"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',
  bell: '<path d="M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4"/>',
  map: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  xcircle: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
  idcard: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.5 16c.7-1.6 2-2.4 3.5-2.4s2.8.8 3.5 2.4M15 10h3.5M15 13.5h3.5"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9M10 13h4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.3-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.8a3.5 3.5 0 010 6.4M18 14.8c1.7.7 2.9 2.4 3.4 5.2"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
};
const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;

async function api(path, opts = {}) {
  const r = await fetch(path, { method: opts.method || 'GET', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'app' }, body: opts.body ? JSON.stringify(opts.body) : undefined, credentials: 'same-origin' });
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && !path.startsWith('/api/login') && !path.startsWith('/api/recuperar') && !path.startsWith('/api/canvi-clau')) { ME = null; if (!location.hash.match(/^#\/(login|alta|recuperar)/)) location.hash = '#/login'; }
  if (!r.ok) throw new Error(data.error || 'Error de connexió');
  return data;
}
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2800); }
function openModal(html) { $('#modal').className = 'modal'; $('#modal').innerHTML = html; $('#overlay').classList.add('on'); const f = $('#modal').querySelector('input:not([readonly]):not([type=hidden]),select,textarea'); f && f.focus(); }
function closeModal() { $('#overlay').classList.remove('on'); }
$('#overlay').addEventListener('mousedown', e => { if (e.target.id === 'overlay') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
function showErr(form, msg) { let a = form.querySelector('.alert'); if (!a) { a = document.createElement('div'); form.prepend(a); } a.className = 'alert err'; a.textContent = msg; a.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
async function busy(btn, fn) { const h = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>'; try { await fn(); } finally { btn.disabled = false; btn.innerHTML = h; } }
/* Finestra de confirmació pròpia (en lloc del confirm() del navegador). Torna una promesa amb true/false. */
function confirma({ t = 'Confirmar', m = '', ok = 'Acceptar', perill = false, icona } = {}) {
  return new Promise(res => {
    const el = document.createElement('div'); el.className = 'cfov';
    el.innerHTML = `<div class="cfbox ${perill ? 'perill' : ''}" role="alertdialog" aria-modal="true" aria-labelledby="cft"><span class="cfic">${ic(icona || (perill ? 'trash' : 'info'))}</span>
      <h3 id="cft">${t}</h3><p>${m}</p><div class="cfbt"><button class="btn" data-r="0">Cancel·lar</button><button class="btn ${perill ? 'danger' : 'orange'}" data-r="1">${ok}</button></div></div>`;
    const tanca = r => { document.removeEventListener('keydown', tecla, true); el.classList.remove('on'); setTimeout(() => el.remove(), 150); res(r); };
    const tecla = e => { if (e.key === 'Escape') { e.stopPropagation(); tanca(false); } };
    el.onclick = e => { if (e.target === el) tanca(false); const b = e.target.closest('[data-r]'); if (b) tanca(b.dataset.r === '1'); };
    document.addEventListener('keydown', tecla, true); document.body.append(el);
    requestAnimationFrame(() => el.classList.add('on')); el.querySelector('[data-r="1"]').focus();
  });
}
const formData = f => Object.fromEntries(new FormData(f).entries());

/* Validació de DNI/NIE al client (també es valida al servidor) */
const LL = 'TRWAGMYFPDXBNJZSQVHLCKE';
function validaDoc(raw) {
  const v = String(raw || '').toUpperCase().replace(/[\s-]/g, '');
  let m = v.match(/^(\d{1,9})([A-Z])$/);
  if (m) return LL[parseInt(m[1], 10) % 23] === m[2] ? m[1].padStart(9, '0') + m[2] : null;
  m = v.match(/^([XYZ])(\d{1,7})([A-Z])$/);
  if (m) return LL[parseInt('XYZ'.indexOf(m[1]) + m[2].padStart(7, '0'), 10) % 23] === m[3] ? m[1] + m[2].padStart(7, '0') + m[3] : null;
  return null;
}
function forcaClau(c) { let s = 0; if (c.length >= 8) s++; if (c.length >= 12) s++; if (/[a-z]/.test(c) && /[A-Z]/.test(c)) s++; if (/\d/.test(c)) s++; if (/[^\w]/.test(c)) s++; return s; }
function bindMeter(input) {
  const bar = input.closest('.field').querySelector('.meter i'); if (!bar) return;
  input.addEventListener('input', () => { const s = forcaClau(input.value); bar.style.width = s * 20 + '%'; bar.style.background = ['#c4320a', '#c4320a', '#f7931e', '#f7931e', '#14804a', '#14804a'][s]; });
}
function pwField(name, label, opts = '') {
  return `<div class="field"><label class="l">${label} <span class="req">*</span></label><div class="pw"><input class="in" type="password" name="${name}" ${opts}><button type="button" onclick="const i=this.previousElementSibling;i.type=i.type==='password'?'text':'password';this.textContent=i.type==='password'?'Mostra':'Amaga'">Mostra</button></div>${name === 'clau' ? '<div class="meter"><i></i></div><div class="hint">Mínim 8 caràcters, amb lletres i números.</div>' : ''}</div>`;
}

/* =================== Capçalera =================== */
let ME = null, CAT = null;
/* Desplegable de la dreta per canviar d'aplicació (el mateix que hi ha a l'Inici) */
const APP_COLOR = { conv: '#0d9488', borsa: '#16a34a', trasllat: '#b4233c', carrera: '#2563eb', formacio: '#db2777', curriculum: '#ea7a0c' };
const APPS = [
  ['curriculum', 'edit', 'Gestió de currículum', '#/curriculum/fc', 'Mèrits, formació i certificats'],
  ['carrera', 'award', 'Carrera professional', '#/carrera', 'Expedient, sol·licituds i nivells'],
  ['formacio', 'book', 'Formació', '#/formacio', 'Oferta de cursos interns'],
  ['conv', 'clip', 'Convocatòries de selecció', '#/conv', 'Inscripcions a processos selectius'],
  ['borsa', 'briefcase', 'Selecció temporal', '#/borsa', 'Borsa de treball'],
  ['trasllat', 'map', 'Trasllat obert i permanent', '#/trasllat', 'Canvi de destí'],
];
const COMPTE = [['dades', 'user', 'Dades personals', '#/dades'], ['clau', 'check', 'Canvi de clau', '#/clau']];
function appsMenu() {
  const pg = location.hash.split('/')[1] || 'inici';
  return `<div class="dd apps"><button type="button" class="appbtn" onclick="this.parentNode.classList.toggle('open')" aria-haspopup="true">
      <svg class="gicon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="2.2" fill="currentColor"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="3.75" fill="var(--orange)"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2" fill="currentColor"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2.2" fill="currentColor"/></svg><span>Aplicacions</span><b class="car">▾</b></button>
    <div class="appm"><div class="apph">Canvia d'aplicació</div>
      <div class="appg">${APPS.map(a => `<a href="${a[3]}" class="${a[0] === pg ? 'on' : ''}" style="--c:${APP_COLOR[a[0]]}"><span class="aic">${ic(a[1])}</span><span><b>${a[2]}</b><small>${a[0] === pg ? 'Ets aquí' : a[4]}</small></span></a>`).join('')}</div>
      <div class="apph">El meu compte</div>
      <div class="appc"><a href="#/inici" class="${pg === 'inici' ? 'on' : ''}">${ic('home')} Inici</a>${COMPTE.map(a => `<a href="${a[3]}" class="${a[0] === pg ? 'on' : ''}">${ic(a[1])} ${a[2]}</a>`).join('')}<a href="javascript:logout()" class="out">${ic('out')} Tancar la sessió</a></div>
    </div></div>`;
}
/* Ruta clicable: Inici › aplicació › pàgina */
function rutaHTML(crumb) {
  const pg = location.hash.split('/')[1] || 'inici', app = APPS.find(a => a[0] === pg) || COMPTE.find(a => a[0] === pg);
  const parts = String(crumb || '').split(' › ').map(t => t.trim()).filter(t => t && !['Inici', 'Professional', 'Candidats', 'Alumne', 'Què vols fer?'].includes(t) && (!app || t !== app[2]));
  if (pg === 'inici') return `<span class="rt">${ic('home')} Inici</span>`;
  return `<a href="#/inici" class="rt">${ic('home')} Inici</a>${app ? `<i>›</i><a href="${app[3]}" class="rapp">${app[2]}</a>` : ''}${parts.map(t => `<i>›</i><span>${esc(t)}</span>`).join('')}`;
}
function header(title, menu, crumb) {
  const logged = !!ME;
  $('#header').innerHTML = `
  <div class="hd1">
    <a class="brand" href="${logged ? '#/inici' : '#/login'}" title="Inici"><span class="mark">RH</span><span class="bt">Portal RRHH</span></a>
    <h1 class="sr">${title}</h1>
    <nav class="crumb" aria-label="Ruta">${logged ? rutaHTML(crumb) : ''}</nav>
    <div class="hd1r">${logged ? `${appsMenu()}
      <div class="hicons">
        <button title="Ajuda" onclick="ajuda()">${ic('book')}</button>
        <button title="Comunicar una incidència" onclick="incidencia()">${ic('mail')}</button>
        <button title="Tancar la sessió" onclick="logout()">${ic('out')}</button></div>
      <span class="who" title="${esc(ME.nom + ' ' + ME.cognom1)}"><span class="av">${esc(ME.nom[0] + ME.cognom1[0])}</span><span class="wn">${esc(ME.nom + ' ' + ME.cognom1)}</span></span>`
      : `<span class="who off">${ic('user', '').replace('<svg', '<svg width="16" height="16"')} Desconnectat · <a href="#/login">Iniciar sessió</a></span>`}</div>
  </div>`;
}
/* Element de menú: [text, enllaç, actiu, submenú]. Submenú: {t, h} | {t, sub:[...]} | {t, dis:true} */
function menuItem([t, h, on, sub]) {
  if (!sub) return h ? `<a href="${h}" class="${on ? 'on' : ''}">${t}</a>` : `<span class="mdis" title="No disponible en aquest prototip">${t} ▾</span>`;
  const items = l => l.map(x => x.sub ? `<div class="dd2"><span class="ddi">${x.t} <b>›</b></span><div class="ddm">${items(x.sub)}</div></div>`
    : x.dis ? `<span class="ddi dis">${x.t}</span>` : `<a class="ddi" href="${x.h}">${x.t}</a>`).join('');
  return `<div class="dd"><button type="button" class="${on ? 'on' : ''}" onclick="this.parentNode.classList.toggle('open')">${t} ▾</button><div class="ddm">${items(sub)}</div></div>`;
}
document.addEventListener('click', e => { if (!e.target.closest('.dd')) document.querySelectorAll('.dd.open').forEach(d => d.classList.remove('open')); });
const mainMenu = active => [['Inici', '#/inici', active === 'inici'], ['Canvi de clau', '#/clau', active === 'clau'], ['Dades personals', '#/dades', active === 'dades']];
async function logout() { await api('/api/logout', { method: 'POST' }).catch(() => {}); ME = null; location.hash = '#/login'; toast('Sessió tancada'); }
function ajuda() {
  const pg = location.hash.split('/')[1];
  if (pg === 'conv') return ajudaConv();
  if (pg === 'borsa') return ajudaBorsa();
  openModal(`<div class="mh"><h3>Ajuda</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div><div class="mb">
  <p><b>Com informar el currículum</b></p><ol style="padding-left:18px;margin:0 0 12px">
  <li>Entra a <b>Gestió de currículum</b> i tria la pestanya de l'apartat (formació continuada, docència…).</li>
  <li>Prem <b>Afegir noves dades</b>, omple els camps i adjunta el certificat en PDF o imatge.</li>
  <li>La dada queda <b>pendent de validar i classificar (PVA/PCL)</b>. Si no adjuntes document, queda com a <b>AII</b>.</li>
  <li>Quan es valida (estat <b>C</b>) ja no es pot modificar.</li></ol>
  <p class="hint">Pots consultar el detall (lupa), l'historial (i) i el document (PDF) de cada registre.</p></div>
  <div class="mf"><button class="btn primary" onclick="closeModal()">Entesos</button></div>`);
}
function incidencia() {
  openModal(`<div class="mh"><h3>Comunicar una incidència</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div>
  <form class="mb" onsubmit="event.preventDefault();closeModal();toast('Incidència registrada (simulació)')">
  <div class="field"><label class="l">Descripció de la incidència <span class="req">*</span></label><textarea class="in" rows="5" required></textarea></div>
  <div class="actions"><button type="button" class="btn" onclick="closeModal()">Cancel·lar</button><button class="btn primary">Enviar</button></div></form>`);
}

/* =================== Login =================== */
function vLogin() {
  header('Sistema de gestió de recursos humans', [], '');
  $('#app').innerHTML = `
  <div class="auth">
    <div class="card">
      <h2 class="sec">Connexió per a usuaris registrats</h2>
      <p class="page-sub" style="margin-bottom:18px">Si ja t'has registrat abans, identifica't per iniciar la sessió.</p>
      <form id="f" novalidate>
        <div class="field"><label class="l">Nom d'usuari (DNI o NIE)</label><input class="in" name="dni" autocomplete="username" placeholder="000000000T" required></div>
        ${pwField('clau_login', 'Clau', 'autocomplete="current-password" required').replace(' <span class="req">*</span>', '')}
        <button class="btn primary block" style="margin-top:6px">Inici de sessió</button>
        <div style="text-align:center;margin-top:12px"><a href="#/recuperar">Has oblidat la teva clau?</a></div>
      </form>
    </div>
    <div class="card new">
      <h2 class="sec">Alta per a nous usuaris</h2>
      <p class="page-sub">Si no estàs registrat com a usuari, cal que et donis d'alta abans d'accedir a l'aplicació.</p>
      <a class="btn orange block" href="#/alta">${ic('plus')} Alta de nou usuari</a>
      <div class="divider">requeriments</div>
      <div class="note">${ic('info')}<ul><li>Funciona amb qualsevol navegador actual (Chrome, Edge, Firefox, Safari) i al mòbil.</li><li>Per adjuntar certificats, tingues-los en PDF, JPG o PNG (màx. 5 MB).</li></ul></div>
    </div>
  </div>`;
  const f = $('#f');
  f.onsubmit = e => { e.preventDefault(); const d = formData(f);
    if (!d.dni || !d.clau_login) return showErr(f, "Introdueix el nom d'usuari i la clau.");
    busy(f.querySelector('button.primary'), async () => {
      try { await api('/api/login', { method: 'POST', body: { dni: d.dni, clau: d.clau_login } }); ME = await api('/api/jo'); location.hash = '#/inici'; toast('Benvingut/da, ' + ME.nom); }
      catch (er) { showErr(f, er.message); }
    });
  };
}

/* =================== Alta de nou usuari =================== */
const MUNICIPIS = ['Barcelona', "L'Hospitalet de Llobregat", 'Badalona', 'Terrassa', 'Sabadell', 'Lleida', 'Tarragona', 'Mataró', 'Santa Coloma de Gramenet', 'Reus', 'Girona', 'Sant Cugat del Vallès', 'Cornellà de Llobregat', 'Sant Boi de Llobregat', 'Rubí', 'Manresa', 'Vilanova i la Geltrú', 'Viladecans', 'Castelldefels', 'Granollers', 'Vic', 'Tortosa', 'Figueres', 'Igualada', 'Blanes', 'Lloret de Mar', 'Olot', 'Amposta', 'Valls', 'Vilafranca del Penedès'];
function vAlta() {
  header("Alta d'usuari", [], '<a href="#/login">← Tornar a l\'inici de sessió</a>');
  $('#app').innerHTML = `
  <h1 class="page-title">Alta d'usuari extern</h1>
  <p class="page-sub">Primer valida el número d'identificació; després podràs omplir la resta de dades.</p>
  <form id="f" novalidate>
    <div class="field"><label class="l">DNI o NIE <span class="req">*</span></label>
      <div class="dni-row"><input class="in" name="dni" id="dni" placeholder="000000000T" maxlength="12"><button type="button" class="btn primary" id="vdni">${ic('user')} Validar número d'identificació</button></div>
      <div class="hint" id="dniMsg"></div></div>
    <div class="note" style="margin-bottom:22px">${ic('info')}<ul>
      <li>El número de <b>DNI</b> ha d'estar en el format NNNNNNNNNA, afegint tants zeros a l'esquerra com calgui perquè siguin 9 dígits.</li>
      <li>El número de <b>NIE</b> ha d'estar en el format ANNNNNNNA, afegint tants zeros a l'esquerra com calgui perquè siguin 7 dígits.</li>
      <li>Si escrius el número sense zeros, s'afegeixen automàticament.</li></ul></div>
    <div id="rest" class="lock">
      <div class="grid2">
        <div class="field"><label class="l">Nom d'usuari</label><input class="in" id="usuari" readonly placeholder="S'omple amb el DNI/NIE"></div><div></div>
        ${pwField('clau', 'Clau', 'autocomplete="new-password"')}
        ${pwField('clau2', 'Repetir clau', 'autocomplete="new-password"')}
      </div>
      <div class="grid2">
        <div>
          <div class="field"><label class="l">Pregunta <span class="req">*</span></label><input class="in" name="pregunta" maxlength="150" placeholder="Ex.: Nom de la meva primera mascota"></div>
          <div class="field"><label class="l">Resposta <span class="req">*</span></label><input class="in" name="resposta" maxlength="100" autocomplete="off"></div>
        </div>
        <div class="note" style="align-self:start;margin-top:26px">${ic('info')}<div>Els camps <b>Pregunta</b> i <b>Resposta</b> serveixen per recuperar la clau en cas d'oblit. Escriu una pregunta i una resposta que només tu sàpigues.</div></div>
      </div>
      <div class="grid3">
        <div class="field"><label class="l">Nom <span class="req">*</span></label><input class="in" name="nom" maxlength="60" autocomplete="given-name"></div>
        <div class="field"><label class="l">Primer cognom <span class="req">*</span></label><input class="in" name="cognom1" maxlength="60" autocomplete="family-name"></div>
        <div class="field"><label class="l">Segon cognom</label><input class="in" name="cognom2" maxlength="60"></div>
        <div class="field"><label class="l">Data de naixement <span class="req">*</span></label><input class="in" type="date" name="data_naixement" max="${new Date().toISOString().slice(0, 10)}"></div>
        <div class="field"><label class="l">Telèfon</label><input class="in" type="tel" name="telefon" maxlength="20" autocomplete="tel"></div>
        <div class="field"><label class="l">Sexe <span class="req">*</span></label><div class="radio"><label><input type="radio" name="sexe" value="Home"> Home</label><label><input type="radio" name="sexe" value="Dona"> Dona</label></div></div>
      </div>
      <div class="grid2">
        <div class="field"><label class="l">Correu electrònic</label><input class="in" type="email" name="email" maxlength="120" autocomplete="email">
          <div class="hint">No és obligatori, però et recomanem posar-lo perquè et puguem contactar més fàcilment.</div></div>
        <div class="field"><label class="l">Municipi</label><input class="in" name="municipi" list="munis" maxlength="80"><datalist id="munis">${MUNICIPIS.map(m => `<option>${esc(m)}</option>`).join('')}</datalist></div>
        <div class="field"><label class="l">Adreça</label><input class="in" name="adreca" maxlength="160" autocomplete="street-address"></div>
        <div class="field"><label class="l">Codi postal</label><input class="in" name="codi_postal" maxlength="5" inputmode="numeric" autocomplete="postal-code"></div>
      </div>
      <div class="actions"><a class="btn" href="#/login">${ic('x')} Cancel·lar</a><button class="btn orange">${ic('check')} Acceptar</button></div>
    </div>
  </form>`;
  const f = $('#f'), dni = $('#dni'), msg = $('#dniMsg'), rest = $('#rest');
  bindMeter(f.clau);
  let validat = null;
  const lock = () => { validat = null; rest.classList.add('lock'); $('#usuari').value = ''; };
  dni.addEventListener('input', () => { if (validat) lock(); msg.textContent = ''; dni.classList.remove('bad'); });
  dni.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#vdni').click(); } });
  $('#vdni').onclick = () => busy($('#vdni'), async () => {
    const local = validaDoc(dni.value);
    if (!local) { dni.classList.add('bad'); msg.innerHTML = '<span style="color:var(--bad)">El format o la lletra del DNI/NIE no són correctes.</span>'; return; }
    try {
      const r = await api('/api/valida-dni', { method: 'POST', body: { dni: dni.value } });
      if (!r.valid) { dni.classList.add('bad'); msg.innerHTML = `<span style="color:var(--bad)">${esc(r.missatge)}</span> ${r.dni ? '<a href="#/login">Inicia la sessió</a>' : ''}`; return; }
      validat = r.dni; dni.value = r.dni; $('#usuari').value = r.dni; rest.classList.remove('lock');
      msg.innerHTML = `<span style="color:var(--ok);font-weight:600">✓ ${esc(r.missatge)}</span>`; f.clau.focus();
    } catch (er) { msg.textContent = er.message; }
  });
  f.onsubmit = e => { e.preventDefault();
    if (!validat) return showErr(f, "Primer has de validar el número d'identificació.");
    const d = { ...formData(f), dni: validat };
    const falten = [['clau', 'la clau'], ['clau2', 'la repetició de la clau'], ['pregunta', 'la pregunta'], ['resposta', 'la resposta'], ['nom', 'el nom'], ['cognom1', 'el primer cognom'], ['data_naixement', 'la data de naixement'], ['sexe', 'el sexe']].filter(([k]) => !d[k]).map(x => x[1]);
    if (falten.length) return showErr(f, 'Falta omplir: ' + falten.join(', ') + '.');
    if (d.clau !== d.clau2) return showErr(f, 'Les claus no coincideixen.');
    busy(f.querySelector('button.orange'), async () => {
      try { await api('/api/registre', { method: 'POST', body: d }); ME = await api('/api/jo'); location.hash = '#/inici'; toast("T'has registrat correctament"); }
      catch (er) { showErr(f, er.message); }
    });
  };
}

/* =================== Recuperar clau =================== */
function vRecuperar() {
  header('Recuperar la clau', [], '<a href="#/login">← Tornar a l\'inici de sessió</a>');
  $('#app').innerHTML = `<div style="max-width:520px">
    <h1 class="page-title">Has oblidat la clau?</h1><p class="page-sub">Respon la pregunta de seguretat que vas triar en donar-te d'alta.</p>
    <form id="f1"><div class="field"><label class="l">DNI o NIE</label><div class="dni-row"><input class="in" name="dni" required><button class="btn primary">Continuar</button></div></div></form>
    <form id="f2" class="lock" style="margin-top:10px">
      <div class="field"><label class="l">Pregunta</label><input class="in" id="preg" readonly></div>
      <div class="field"><label class="l">Resposta <span class="req">*</span></label><input class="in" name="resposta" autocomplete="off" required></div>
      ${pwField('clau', 'Nova clau', 'autocomplete="new-password" required')}${pwField('clau2', 'Repetir nova clau', 'autocomplete="new-password" required')}
      <div class="actions"><a class="btn" href="#/login">Cancel·lar</a><button class="btn orange">Canviar la clau</button></div>
    </form></div>`;
  let dni = null; const f1 = $('#f1'), f2 = $('#f2'); bindMeter(f2.clau);
  f1.onsubmit = e => { e.preventDefault(); busy(f1.querySelector('button'), async () => {
    try { const r = await api('/api/recuperar/pregunta', { method: 'POST', body: { dni: f1.dni.value } }); dni = f1.dni.value; $('#preg').value = r.pregunta; f2.classList.remove('lock'); f1.querySelector('.alert')?.remove(); f2.resposta.focus(); }
    catch (er) { showErr(f1, er.message); } }); };
  f2.onsubmit = e => { e.preventDefault(); busy(f2.querySelector('button.orange'), async () => {
    try { await api('/api/recuperar', { method: 'POST', body: { dni, ...formData(f2) } }); toast('Clau canviada. Ja pots iniciar la sessió.'); location.hash = '#/login'; }
    catch (er) { showErr(f2, er.message); } }); };
}

/* =================== Inici (menús) =================== */
function vInici() {
  header('Sistema de gestió de recursos humans', mainMenu('inici'), 'Inici');
  const dis = t => `<span class="dis"><span class="lic">${ic('clock')}</span><span class="ltx"><b>${t}</b><small>Properament</small></span></span>`;
  const lk = (h, icon, t, d, c) => `<a href="${h}" class="lnk" style="--c:${c}"><span class="lic">${ic(icon)}</span><span class="ltx"><b>${t}</b><small>${d}</small><span class="lrow"><span class="lst sk" data-st="${h.split('/')[1]}"></span><span class="tob" data-tob="${h.split('/')[1]}" hidden title="Termini obert"><i></i>Termini obert</span></span></span><span class="lgo">${ic('arrow')}</span></a>`;
  const card = (icon, t, items, wide) => `<section class="mcard ${wide ? 'wide' : ''}"><h3><span class="ic">${ic(icon)}</span>${t}</h3><div class="lnks">${items.join('')}</div></section>`;
  $('#app').innerHTML = `
  <h1 class="page-title">Hola, ${esc(ME.nom)}</h1><p class="page-sub">Què vols fer avui?</p>
  <div class="menus">
    ${card('briefcase', 'Selecció i provisió', [lk('#/conv', 'clip', 'Convocatòries de selecció', 'Inscriu-te als processos selectius oberts', '#0d9488'), lk('#/borsa', 'briefcase', 'Selecció temporal', 'Borsa de treball: sol·licitud i preferències', '#16a34a'), lk('#/trasllat', 'map', 'Trasllat obert i permanent', 'Demana canvi de destí fins a 5 centres', '#b4233c')])}
    ${card('award', 'Desenvolupament', [lk('#/carrera', 'award', 'Carrera professional', 'Expedient, sol·licituds i nivells', '#2563eb'), lk('#/formacio', 'book', 'Formació', "Oferta d'activitats formatives internes", '#db2777')])}
    ${card('edit', 'Gestió curricular', [lk('#/curriculum/fc', 'edit', 'Gestió de currículum', 'Mèrits, formació, docència i certificats', '#ea7a0c')])}
  </div>
  <div class="prox"><span class="ph">${ic('clock')} Properament</span>${["Qüestionaris d'avaluació", 'Descàrrega de certificats de formació (autoformatius)', 'Detall puntuació valoració definitiva de mèrits fase 1'].map(t => `<span class="pi" title="Encara no disponible en aquest prototip">${t}</span>`).join('')}
  </div>
  <div class="note" style="margin-top:18px">${ic('info')}<div>Si en algun moment es produeix un error en aquesta aplicació, envia una descripció de la incidència fent servir el <a href="javascript:incidencia()">formulari d'incidències</a>.</div></div>`;
  estatsInici();
}

/* Estat de cada mòdul a l'inici: què tens pendent */
async function estatsInici() {
  const g = u => api(u).catch(() => null), avui = new Date().toISOString().slice(0, 10);
  const [mr, bs, cv, fm, tr, cp] = await Promise.all([g('/api/merits'), g('/api/borsa'), g('/api/conv'), g('/api/formacio'), g('/api/trasllat'), g('/api/carrera')]);
  const merits = mr?.merits || [], pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const st = {};
  if (mr) { const sd = merits.filter(m => m.estat === 'AII').length; st.curriculum = sd ? ['warn', pl(sd, 'dada sense document', 'dades sense document')] : merits.length ? ['ok', pl(merits.length, 'dada', 'dades')] : ['info', 'Encara buit']; }
  if (bs) { const p = bs.personals || {}; const falten = [merits.some(m => m.apartat === 'acad' && m.estat !== 'DUP'), p.via && p.cp && p.tel1 && p.poblacio, bs.gerencies.length, bs.categories.length, bs.activa].filter(x => !x).length;
    st.borsa = bs.activa ? ['ok', 'Sol·licitud activa'] : ['warn', `Et ${falten === 1 ? 'falta 1 pas' : `falten ${falten} passos`}`]; }
  if (cv) { const act = cv.inscripcions.filter(i => i.estat !== 'Renunciada').length, ob = cv.convocatories.filter(c => c.estat === 'Termini obert').length;
    st.conv = act ? ['ok', pl(act, 'inscripció activa', 'inscripcions actives')] : ob ? ['info', pl(ob, 'convocatòria oberta', 'convocatòries obertes')] : ['muted', 'Cap convocatòria oberta']; }
  if (fm) { const ob = (fm.cataleg || []).filter(a => FORMA.estat(a, avui) === 'Inscripció oberta').length, meves = fm.inscripcions.filter(i => i.estat !== 'Anul·lada').length;
    st.formacio = meves ? ['ok', pl(meves, 'inscripció', 'inscripcions')] : ['info', pl(ob, 'curs obert', 'cursos oberts')]; }
  if (tr) { const a = tr.inscripcions.filter(i => i.estat === 'Activa').length; st.trasllat = a ? ['ok', pl(a, 'inscripció activa', 'inscripcions actives')] : ['muted', 'Sense inscripció']; }
  if (cp) { const camp = (cp.campanyes || []).find(c => c.oberta), tramit = (cp.sollicituds || []).find(x => x.estat === 'REG' || x.estat === 'PROV'), feta = camp && (cp.sollicituds || []).some(x => x.campanya === camp.id && x.estat !== 'REN');
    st.carrera = camp && !feta ? ['warn', 'Inscripcions obertes'] : tramit ? ['info', tramit.estat === 'PROV' ? 'Resolució provisional' : 'Sol·licitud pendent'] : camp ? ['ok', 'Sol·licitud presentada'] : (cp.sollicituds || []).some(x => x.estat === 'RES' && x.dataResolucio >= new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10)) ? ['ok', 'Resolució definitiva'] : ['muted', 'Inscripcions tancades']; }
  const obert = { carrera: !!(cp?.campanyes || []).find(c => c.oberta) };
  document.querySelectorAll('.tob[data-tob]').forEach(el => { el.hidden = !obert[el.dataset.tob]; });
  document.querySelectorAll('.lst[data-st]').forEach(el => { const v = st[el.dataset.st]; el.className = 'lst' + (v ? ' ' + v[0] : ''); el.textContent = v ? v[1] : ''; });
}

/* =================== Canvi de clau / Dades personals =================== */
function vClau() {
  header('Sistema de gestió de recursos humans', mainMenu('clau'), 'Inici › Canvi de clau');
  $('#app').innerHTML = `<div style="max-width:520px"><h1 class="page-title">Canvi de clau</h1><p class="page-sub">Per seguretat, primer escriu la clau actual.</p>
  <form id="f">${pwField('actual', 'Clau actual', 'autocomplete="current-password" required')}
  <div class="oblit"><button type="button" class="linkbtn" id="temp">No recordes la clau actual? Envia'm una clau temporal al correu</button><div id="tempInfo"></div></div>
  ${pwField('clau', 'Nova clau', 'autocomplete="new-password" required')}${pwField('clau2', 'Repetir nova clau', 'autocomplete="new-password" required')}
  <div class="actions"><button class="btn orange">Desar la nova clau</button></div></form></div>`;
  const f = $('#f'); bindMeter(f.clau);
  $('#temp').onclick = () => busy($('#temp'), async () => {
    try {
      const r = await api('/api/clau-temporal', { method: 'POST' });
      f.querySelector('.alert')?.remove();
      $('#tempInfo').innerHTML = `<div class="note ok">${ic('check')}<div>T'hem enviat una <b>clau temporal</b> a <b>${esc(r.email)}</b>. És vàlida durant <b>30 minuts</b>: escriu-la a «Clau actual» i tria una clau nova. Si no la trobes, mira el correu brossa.</div></div>`;
      if (r.simulat) openModal(`<div class="mh"><h3>Correu simulat</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div><div class="mb">
        <p class="hint">En aquesta versió de proves sense servidor de correu no s'envia cap correu real. Aquest és el missatge que rebries a <b>${esc(r.email)}</b>:</p>
        <div class="mailsim"><p><b>Assumpte:</b> Clau temporal per canviar la clau</p><p>Clau temporal: <code>${esc(r.clau)}</code></p><p>És vàlida durant 30 minuts.</p></div></div>
        <div class="mf"><button class="btn primary" onclick="closeModal()">Entesos</button></div>`);
      f.actual.value = ''; f.actual.focus();
    } catch (er) { showErr(f, er.message); toast(er.message); }
  });
  f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.orange'), async () => {
    try { await api('/api/canvi-clau', { method: 'POST', body: formData(f) }); f.reset(); f.querySelector('.alert')?.remove(); $('#tempInfo').innerHTML = ''; toast('Clau canviada correctament'); }
    catch (er) { showErr(f, er.message); } }); };
}
function vDades() {
  header('Sistema de gestió de recursos humans', mainMenu('dades'), 'Inici › Dades personals');
  const u = ME, v = k => esc(u[k]);
  $('#app').innerHTML = `<h1 class="page-title">Dades personals</h1><p class="page-sub">DNI/NIE: <b>${v('dni')}</b> (no es pot modificar)</p>
  <form id="f" style="max-width:900px"><div class="grid3">
    <div class="field"><label class="l">Nom <span class="req">*</span></label><input class="in" name="nom" value="${v('nom')}" required></div>
    <div class="field"><label class="l">Primer cognom <span class="req">*</span></label><input class="in" name="cognom1" value="${v('cognom1')}" required></div>
    <div class="field"><label class="l">Segon cognom</label><input class="in" name="cognom2" value="${v('cognom2')}"></div>
    <div class="field"><label class="l">Data de naixement <span class="req">*</span></label><input class="in" type="date" name="data_naixement" value="${v('data_naixement')}" required></div>
    <div class="field"><label class="l">Telèfon</label><input class="in" name="telefon" value="${v('telefon')}"></div>
    <div class="field"><label class="l">Sexe <span class="req">*</span></label><div class="radio"><label><input type="radio" name="sexe" value="Home" ${u.sexe === 'Home' ? 'checked' : ''}> Home</label><label><input type="radio" name="sexe" value="Dona" ${u.sexe === 'Dona' ? 'checked' : ''}> Dona</label></div></div>
  </div><div class="grid2">
    <div class="field"><label class="l">Correu electrònic</label><input class="in" type="email" name="email" value="${v('email')}"></div>
    <div class="field"><label class="l">Municipi</label><input class="in" name="municipi" list="munis" value="${v('municipi')}"><datalist id="munis">${MUNICIPIS.map(m => `<option>${esc(m)}</option>`).join('')}</datalist></div>
    <div class="field"><label class="l">Adreça</label><input class="in" name="adreca" value="${v('adreca')}"></div>
    <div class="field"><label class="l">Codi postal</label><input class="in" name="codi_postal" value="${v('codi_postal')}" maxlength="5"></div>
  </div><div class="actions"><button type="reset" class="btn">Desfer</button><button class="btn orange">Desar canvis</button></div></form>`;
  const f = $('#f');
  f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.orange'), async () => {
    try { ME = await api('/api/jo', { method: 'PUT', body: formData(f) }); f.querySelector('.alert')?.remove(); toast('Dades desades'); vDades(); }
    catch (er) { showErr(f, er.message); } }); };
}

/* =================== Gestió de currículum =================== */
const SECC = {
  acad: { t: 'Dades acadèmiques', camps: ['entitat', 'data_inici', 'data_fi', 'credits'], ajuda: 'Títols universitaris, de formació professional i especialitats. Adjunta el títol o el resguard de pagament de les taxes.' },
  exp:  { t: 'Exp. laboral', camps: ['entitat', 'data_inici', 'data_fi'], ajuda: "Serveis prestats en altres institucions. Adjunta el certificat de serveis prestats o la vida laboral." },
  fc:   { t: 'Formació continuada', camps: ['rol', 'entitat', 'data_inici', 'data_fi', 'durada', 'hores', 'credits', 'modalitat', 'organisme', 'acreditacio', 'resolucio', 'aprofitament', 'hores_pres', 'tematica'], ajuda: "Cursos, tallers, jornades i congressos. Indica les hores i, si és acreditat, els crèdits. Adjunta el certificat d'assistència o aprofitament." },
  doc:  { t: 'Docència', camps: ['entitat', 'data_inici', 'data_fi', 'hores'], ajuda: "Activitat docent i tutories. Adjunta el certificat de l'entitat organitzadora." },
  rec:  { t: 'Recerca', camps: ['entitat', 'data_inici'], ajuda: "Publicacions, comunicacions, pòsters i projectes. A «Observacions» indica l'autoria i la referència." },
  alt:  { t: 'Altres coneixements', camps: ['entitat', 'data_inici', 'hores'], ajuda: 'Coneixements no inclosos en els altres apartats (informàtica, idiomes no oficials…).' },
  cert: { t: 'Altres certificacions', camps: ['entitat', 'data_inici', 'data_fi'], ajuda: 'Acreditacions professionals, premis, participació en comissions…' },
};
const CAMPS = { entitat: ['Entitat / centre', 'text', true], data_inici: ["Data d'inici", 'date', true], data_fi: ['Data de finalització', 'date'], hores: ['Hores', 'number'], credits: ['Crèdits', 'number'], modalitat: ['Modalitat', 'select', false, ['Presencial', 'On-line', 'Semipresencial', 'Videoconferència']],
  rol: ['Paper subjecte', 'text'],
  durada: ['Durada del curs', 'text'],
  organisme: ["Tipus d'organisme", 'select', false, ['Institut Català de la Salut (ICS)', 'Administració pública', 'Administració local', 'Universitats i escoles universitàries', 'Fundació vinculada per conveni a la universitat', 'Agències o fundacions públiques', 'Agències o fundacions privades', 'Centres docents', 'Col·legis professionals', 'Sindicats', 'Escoles de negocis', 'Empreses del sector sanitari', 'Institucions sanitàries', 'Altres']],
  acreditacio: ['Activitat acreditada per', 'select', false, ['Consell Català de Formació Continuada de les Professions Sanitàries (CCFCPS)', 'Sistema Nacional de Salut (SNS)', 'Administració pública', 'Universitat', 'El mateix organisme', "Activitat d'interès sanitari", 'Activitat no sanitària', 'AFEDAP', 'FORCEM / FUNDAE', 'Acreditació europea o internacional', 'Sense acreditació']],
  resolucio: ['Núm. resolució acreditació', 'text'], aprofitament: ["Certificat d'aprofitament", 'select', false, ['Sí', 'No']],
  hores_pres: ['Hores presencials (semipresencial)', 'number'], tematica: ['Temàtica', 'text'] };
const ROLS = ['Alumne o assistent', 'Docent', 'Ponent', 'Organitzador/a', 'Tutor/a'];
/* Tipologia de formació continuada (com al sistema original, però amb targetes i botons) */
const NIV_IDIOMA = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const MODS_FC = [['Presencial', '0,08 cr/h'], ['Semi-presencial', 'part i part'], ['On-line', "0,06 cr/h amb aprofitament"], ['On-line semi-presencial', 'part i part'], ['Distància', "0,06 cr/h amb aprofitament"]];
const FC_TIPUS = {
  'Formació continuada': { ic: 'book', d: 'Cursos, tallers, jornades, sessions clíniques…', top: 1, sub: 'Subtipus', mod: 1, curs: 1 },
  'Formació certificats habilitants': { ic: 'idcard', d: 'ACTIC, habilitacions, prevenció de riscos, radiodiagnòstic…', sub: 'Subtipus', llarg: 1 },
  'Diploma de Sanitat': { ic: 'award', d: 'Diploma de Sanitat', mod: 1 },
  "Carnet professional (personal d'ofici)": { ic: 'briefcase', d: "Electricista, calefactor, llauner, gas, manipulador d'aliments", sub: 'Carnet' },
  "Títols oficials d'idiomes": { ic: 'mail', d: 'Català, espanyol, anglès, francès, alemany', sub: 'Idioma', niv: NIV_IDIOMA },
  "Formació per a l'obtenció d'un títol oficial d'idiomes": { ic: 'edit', d: "Cursos per preparar un títol d'idiomes", mod: 1, niv: NIV_IDIOMA },
  'Mestratges i postgraus de títols propis': { ic: 'award', d: 'Postgrau o mestratge propi d\'una universitat', mod: 1, sub: 'Nivell', curs: 1 },
};
// Subtipus de formació continuada que no es valoren a carrera professional
const FC_NOVAL = /Congrés|Conferència|Estada|Seminari|Xerrada/;
const FC_ACRED = /Sessió clínica|Jornada/;
const ORGANISMES = ['Administració Local', 'Administració pública estatal o autonòmica', 'Agències i/o fundacions privades', "Agències i/o fundacions públiques (incloses les fundacions participades per l'ICS)", 'Altres entitats', 'Centres docents oficials',
  'Col·legis i associacions professionals', 'Serveis i/o departaments de centres sanitaris', 'Entitats del sector sanitari', 'Escoles de negocis', "Gerència ICS/Direcció IES (i equivalents de l'Estat Espanyol i la UE)", 'Organitzacions sindicals / Organitzacions empresarials', 'Universitats i escoles universitàries'];
const ACREDITACIONS = ['Administració pública estatal o autonòmica', "Autoritzada o declarada d'interès sanitari", 'Entitats europees o internacionals', 'Finançada per AFEDAP (FFC/AFCAP)', 'Finançat amb altres fons públics (FORCEM, FSE,....)',
  'Òrgans acreditadors de formació continuada no sanitària', 'Òrgans acreditadors del Consell Català de Formació de les Professions Sanitàries', 'Òrgans acreditadors del Sistema nacional de Salud', 'Universitat i escoles universitàries', 'El mateix organisme', 'No acreditada, avalada ni finançada'];
const TEMATIQUES = [
  ['Assistencial', ['Atenció al pacient crític i urgències', 'Suport vital i reanimació cardiopulmonar', "Cures d'infermeria", 'Farmacologia i ús del medicament', 'Seguretat del pacient', 'Control de la infecció', 'Salut mental', 'Pediatria', 'Geriatria i atenció a la cronicitat', 'Atenció primària i comunitària', 'Diagnòstic per la imatge', 'Laboratori clínic', 'Rehabilitació', 'Altres temes assistencials']],
  ['No assistencial', ['Dret', 'Gestió i administració', "Sistemes d'informació i tecnologies de la informació", 'Ofimàtica', 'Idiomes', 'Prevenció de riscos laborals', 'Qualitat', 'Comunicació', 'Habilitats personals i lideratge', 'Igualtat', 'Docència i recerca', 'Protecció de dades i normativa', 'Altres temes no assistencials']],
];
const ESTAT_LLARG = { C: 'Correcte. Validat i classificat.', 'PVA/PCL': 'Pendent de validar i de classificar. La documentació presentada està pendent de validar i de classificar.', PCL: "Pendent de classificar. Encara no s'ha validat la classificació temàtica.", PVA: 'Pendent de validar. La documentació presentada està pendent de validar.', AII: 'Acreditació documental incompleta o incorrecta. La documentació acreditativa que es va presentar és incorrecta o insuficient.', DUP: "Duplicat. S'ha detectat un altre element igual." };
const estatPill = e => `<span class="pill e-${String(e).replace('/', '')}" title="${esc(ESTAT_LLARG[e])}"><i></i>${e}</span>`;
const chk = v => `<span class="chk ${v ? 'on' : ''}">${v ? ic('check') : ''}</span>`;

let CV = { ap: 'fc', merits: [], comptes: {}, q: '', adv: false, f: { tipus: '', estat: '', des: '', fins: '' }, sort: { k: 'data_inici', d: -1 }, pag: 1 };
const PER_PAG = 10;


/* ---- Currículum complet en PDF (per a la calculadora de formació continuada) ---- */
const CALC_URL = 'https://calculadora-fc.github.io/calculadora-fc/';
async function descarregaCV(btn) {
  const b = btn || $('#cvpdf');
  await busy(b, async () => {
    try {
      const [{ merits }, cp] = await Promise.all([api('/api/merits'), api('/api/carrera').catch(() => null)]);
      const vinc = cp && cp.vinculacions ? (cp.vinculacions.find(v => !v.fi) || cp.vinculacions[0]) : null;
      const blob = CVPDF.curriculumPDF(ME, merits, vinc ? vinc.categoria : '');
      const nom = `curriculum-complet-${new Date().toISOString().slice(0, 10)}.pdf`, url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      toast('Currículum descarregat: ara puja\'l a la calculadora');
    } catch (e) { toast(e.message); }
  });
}

async function vCurriculum(ap) {
  if (!SECC[ap]) ap = 'fc';
  if (ap !== CV.ap) { CV.ap = ap; CV.q = ''; CV.f = { tipus: '', estat: '', des: '', fins: '' }; CV.pag = 1; }
  header('Gestió de currículum', [['Inici', '#/inici'], ['Currículum propi', '#/curriculum/' + ap, true]], 'Currículum propi › ' + SECC[ap].t);
  if (!CAT) CAT = await api('/api/cataleg');
  const r = await api('/api/merits?apartat=' + ap); CV.merits = r.merits; CV.comptes = r.comptes;
  const s = SECC[ap];
  $('#app').innerHTML = `
  <h1 class="page-title">Currículum professional</h1>
  <h2 class="sec" style="font-weight:500;margin-top:18px">Informació del professional</h2>
  <dl class="prof"><dt>Cognoms i nom:</dt><dd>${esc((ME.cognom1 + ' ' + ME.cognom2).trim().toUpperCase() + ', ' + ME.nom.toUpperCase())}</dd><dt>DNI/NIE:</dt><dd>${esc(ME.dni)}</dd></dl>
  <div class="calcbar"><div class="ct">${ic('award')}<div><b>Calcula la teva formació continuada</b><span>Descarrega el currículum complet en PDF i puja'l a la calculadora per saber si arribes als crèdits per a la carrera professional.</span></div></div>
    <div class="cb"><button class="btn primary" id="cvpdf" onclick="descarregaCV()">${ic('dl')} Descarregar currículum complet</button>
    <a class="btn" href="${CALC_URL}" target="_blank" rel="noopener">${ic('list')} Calculadora de formació continuada ↗</a></div></div>
  <nav class="tabs cvtabs">${Object.entries(SECC).map(([k, v]) => `<a href="#/curriculum/${k}" class="${k === ap ? 'on' : ''}">${v.t}<span class="c">${CV.comptes[k] || 0}</span></a>`).join('')}</nav>
  <div class="sechead"><h2>${s.t}</h2><a href="javascript:ajudaApartat()">Ajuda sobre com informar ${s.t.toLowerCase()}</a></div>
  <div class="toolbar">
    <button class="btn orange" onclick="formMerit()">${ic('plus')} Afegir noves dades</button>
    <button class="btn ${CV.adv ? 'primary' : ''}" onclick="CV.adv=!CV.adv;vCurriculum(CV.ap)">${ic('filter')} Cerca avançada</button>
    <span class="sp"></span>
    <div class="search">${ic('search')}<input class="in" id="q" placeholder="Cercar per codi o nom…" value="${esc(CV.q)}"></div>
    <button class="btn ghost" style="padding:10px" title="Exportar a Excel (CSV)" onclick="exportCSV()">${ic('dl')}</button>
    <button class="btn ghost" style="padding:10px" title="Imprimir o desar com a PDF" onclick="window.print()">${ic('print')}</button>
  </div>
  ${CV.adv ? `<div class="filters">
    <div class="field"><label class="l">Tipus</label><select class="in" data-f="tipus"><option value="">Tots</option>${Object.keys(CAT.apartats[ap]).map(t => `<option ${t === CV.f.tipus ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
    <div class="field"><label class="l">Estat</label><select class="in" data-f="estat"><option value="">Tots</option>${Object.keys(ESTAT_LLARG).map(k => `<option value="${k}" ${k === CV.f.estat ? 'selected' : ''}>${k} – ${esc(CAT.estats[k])}</option>`).join('')}</select></div>
    <div class="field"><label class="l">Data d'inici des de</label><input class="in" type="date" data-f="des" value="${CV.f.des}"></div>
    <div class="field"><label class="l">Fins a</label><input class="in" type="date" data-f="fins" value="${CV.f.fins}"></div></div>` : ''}
  <div id="taula"></div>
  <dl class="legend note" style="display:grid">${Object.entries(ESTAT_LLARG).map(([k, v]) => `<dt>${estatPill(k)}</dt><dd>${esc(v)}</dd>`).join('')}
    <dt><b>CC</b></dt><dd>Mèrit validat pel centre corporatiu.</dd><dt><b>AU</b></dt><dd>Mèrit validat per l'administrador CC.</dd></dl>`;
  $('#q').addEventListener('input', e => { CV.q = e.target.value; CV.pag = 1; taula(); });
  document.querySelectorAll('[data-f]').forEach(el => el.addEventListener('change', () => { CV.f[el.dataset.f] = el.value; CV.pag = 1; taula(); }));
  taula();
}
function filtrats() {
  const q = CV.q.trim().toLowerCase(), f = CV.f;
  return CV.merits.filter(m => (!q || (m.codi + ' ' + m.nom + ' ' + (m.entitat || '') + ' ' + m.subtipus).toLowerCase().includes(q))
    && (!f.tipus || m.tipus === f.tipus) && (!f.estat || m.estat === f.estat) && (!f.des || (m.data_inici || '') >= f.des) && (!f.fins || (m.data_inici || '') <= f.fins))
    .sort((a, b) => { const x = a[CV.sort.k] ?? '', y = b[CV.sort.k] ?? ''; return (x > y ? 1 : x < y ? -1 : 0) * CV.sort.d; });
}
function taula() {
  const rows = filtrats(), total = rows.length, pags = Math.max(1, Math.ceil(total / PER_PAG));
  if (CV.pag > pags) CV.pag = pags;
  const page = rows.slice((CV.pag - 1) * PER_PAG, CV.pag * PER_PAG);
  const th = (k, l) => `<th class="sort" onclick="CV.sort={k:'${k}',d:CV.sort.k==='${k}'?-CV.sort.d:1};taula()">${l}${CV.sort.k === k ? (CV.sort.d > 0 ? ' ▲' : ' ▼') : ''}</th>`;
  const filtrant = CV.q || Object.values(CV.f).some(Boolean);
  $('#taula').innerHTML = !total ? `<div class="tablewrap"><div class="empty"><b>${filtrant ? 'Cap resultat' : 'Sense dades'}</b>${filtrant ? 'Prova amb uns altres criteris de cerca.' : 'Encara no has informat cap dada en aquest apartat.'}<br><br>${filtrant ? '' : `<button class="btn orange" onclick="formMerit()">${ic('plus')} Afegir noves dades</button>`}</div></div>` : `
  <div class="tablewrap"><table><thead><tr><th class="acts"></th>${th('codi', 'Codi')}${th('tipus', 'Tipus')}${th('subtipus', 'Subtipus')}${th('nom', 'Nom descriptiu')}${th('data_inici', 'Data')}${th('estat', 'Estat')}<th>CC</th><th>AU</th></tr></thead><tbody>
  ${page.map(m => `<tr class="obre" title="Doble clic per obrir el mèrit" ondblclick="obreFila(event, ${m.codi})">
    <td class="acts" style="white-space:nowrap"><button class="ibtn" title="Veure el detall" onclick="detall(${m.codi})">${ic('zoom')}</button><button class="ibtn" title="Historial d'estats" onclick="detall(${m.codi},true)">${ic('info')}</button>${m.doc_nom ? `<a class="ibtn pdf" title="Obrir el document: ${esc(m.doc_nom)}" href="/api/merits/${m.codi}/document" target="_blank" rel="noopener">${ic('pdf')}</a>` : ''}</td>
    <td class="code">${m.codi}</td><td>${esc(m.tipus)}</td><td>${esc(m.subtipus)}${m.nivell ? `<div class="sub">${esc(m.nivell)}</div>` : ''}</td>
    <td class="nomc"><b style="font-weight:600">${esc(m.nom)}</b>${m.entitat ? `<div class="sub">${esc(m.entitat)}</div>` : ''}</td>
    <td class="code" style="white-space:nowrap">${fmtD(m.data_inici)}</td><td>${estatPill(m.estat)}</td><td>${chk(m.cc)}</td><td>${chk(m.au)}</td></tr>`).join('')}
  </tbody></table></div>
  <div class="foot"><span>Mostrats: ${(CV.pag - 1) * PER_PAG + 1} - ${(CV.pag - 1) * PER_PAG + page.length} / Total reg.: ${total}</span><span class="sp"></span>
    ${pags > 1 ? `<button class="btn sm" ${CV.pag === 1 ? 'disabled' : ''} onclick="CV.pag--;taula()">← Anterior</button><span>${CV.pag} / ${pags}</span><button class="btn sm" ${CV.pag === pags ? 'disabled' : ''} onclick="CV.pag++;taula()">Següent →</button>` : ''}</div>`;
}
function ajudaApartat() {
  const s = SECC[CV.ap];
  openModal(`<div class="mh"><h3>Com informar: ${s.t}</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div><div class="mb">
  <p>${esc(s.ajuda)}</p><p><b>Tipus disponibles:</b></p><ul>${Object.entries(CAT.apartats[CV.ap]).map(([t, subs]) => `<li><b>${esc(t)}</b>: ${subs.map(esc).join(', ')}</li>`).join('')}</ul>
  <p class="hint">Sense document acreditatiu la dada queda en estat AII i no es pot validar.</p></div><div class="mf"><button class="btn primary" onclick="closeModal()">Entesos</button></div>`);
}

// Doble clic a qualsevol lloc de la fila (menys botons, enllaços i caselles) obre el mèrit
function obreFila(e, codi) { if (e.target.closest('button,a,input,label,select')) return; getSelection().removeAllRanges(); detall(codi); }
async function detall(codi, nomesHist) {
  const m = await api('/api/merits/' + codi);
  const s = SECC[m.apartat];
  const kv = [['Codi', m.codi], ['Apartat', s.t], ['Tipus', m.tipus], ['Subtipus', m.subtipus], ...(m.apartat === 'acad' ? [['Nivell', m.nivell || '—'], ['Paper subjecte', m.rol || 'Alumne']] : []), ['Nom descriptiu', m.nom],
    ...s.camps.filter(c => m[c] != null && m[c] !== '' || CAMPS[c][2]).map(c => [CAMPS[c][0], CAMPS[c][1] === 'date' ? fmtD(m[c]) : c === 'durada' ? `${m.durada} ${(m.durada_unitat || 'Hores').toLowerCase()}` : (m[c] ?? '—')]), ['Observacions', m.observacions || '—'],
    ['Estat', `${estatPill(m.estat)} <span class="hint">${esc(ESTAT_LLARG[m.estat])}</span>`], ['Validació CC / AU', `${chk(m.cc)} CC &nbsp; ${chk(m.au)} AU`],
    ['Document', m.doc_nom ? `<a href="/api/merits/${m.codi}/document" target="_blank" rel="noopener">${esc(m.doc_nom)}</a>` : '<span style="color:var(--bad)">Sense document</span>']];
  const hist = `<ul class="timeline">${m.historial.map(h => `<li><time>${fmtDT(h.data)}</time>${esc(h.text)}</li>`).join('')}</ul>`;
  const editable = true; // en proves es pot modificar qualsevol estat
  openModal(`<div class="mh"><h3>${nomesHist ? 'Historial' : 'Detall'} · ${m.codi}</h3>${estatPill(m.estat)}<button class="ibtn" onclick="closeModal()">${ic('x')}</button></div>
  <div class="mb">${nomesHist ? `<p style="margin-top:0"><b>${esc(m.nom)}</b></p>${hist}` : `<dl class="kv">${kv.map(([k, v]) => `<dt>${k}</dt><dd>${k === 'Estat' || k === 'Validació CC / AU' || k === 'Document' ? v : esc(v)}</dd>`).join('')}</dl><h2 class="sec" style="font-size:15px;margin-top:22px">Historial</h2>${hist}`}</div>
  <div class="mf">${editable ? `<button class="btn" style="color:var(--bad);margin-right:auto" onclick="esborra(${m.codi})">${ic('trash')} Eliminar</button><button class="btn" onclick="formMerit(${m.codi})">${ic('edit')} Modificar</button>` : '<span class="hint" style="margin-right:auto">Les dades validades no es poden modificar.</span>'}<button class="btn primary" onclick="closeModal()">Tancar</button></div>`);
}
async function esborra(codi) {
  if (!(await confirma({ t: 'Eliminar la dada', m: 'Vols eliminar aquesta dada del currículum? Aquesta acció no es pot desfer.', ok: 'Eliminar', perill: true }))) return;
  try { await api('/api/merits/' + codi, { method: 'DELETE' }); closeModal(); toast('Dada eliminada'); vCurriculum(CV.ap); } catch (er) { toast(er.message); }
}

async function formMerit(codi) {
  const ap = CV.ap, s = SECC[ap], tipusCat = CAT.apartats[ap];
  const m = codi ? await api('/api/merits/' + codi) : { tipus: Object.keys(tipusCat)[0], subtipus: '' };
  const fcForm = ap === 'fc';
  const sel = (name, opts, val, buit = true) => `<select class="in" name="${name}">${buit ? '<option value="">Selecciona…</option>' : ''}${opts.map(o => `<option ${o === val ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  const fila = (l, ctrl, req, x = '') => `<div class="frow"${x}><label class="l">${l}${req ? ' <span class="req">*</span>' : ''}</label><div>${ctrl}</div></div>`;
  const camp = c => { const [l, t, req, opts] = CAMPS[c]; const v = esc(m[c] ?? '');
    if (t === 'select') return `<div class="field"><label class="l">${l}</label>${sel(c, opts, m[c])}</div>`;
    return `<div class="field"><label class="l">${l}${req ? ' <span class="req">*</span>' : ''}</label><input class="in" type="${t}" name="${c}" value="${v}" ${t === 'number' ? 'min="0" step="0.1"' : ''} ${t === 'date' ? `max="${new Date().toISOString().slice(0, 10)}"` : ''}></div>`; };
  const avui = new Date().toISOString().slice(0, 10);
  const tems = TEMATIQUES.flatMap(([g, l]) => l.map(t => g + ' / ' + t));
  const temSel = `<select class="in" name="tematica"><option value="">Selecciona la temàtica…</option>${TEMATIQUES.map(([g, l]) => `<optgroup label="${g}">${l.map(t => `<option value="${esc(g + ' / ' + t)}" ${g + ' / ' + t === m.tematica ? 'selected' : ''}>${esc(t)}</option>`).join('')}</optgroup>`).join('')}${m.tematica && !tems.includes(m.tematica) ? `<option selected>${esc(m.tematica)}</option>` : ''}</select>`;
  const acadForm = ap === 'acad';
  const SUBS_ACAD = { 'Títol acadèmic oficial': ['award', 'ESO, batxillerat, FP, grau, màster, especialitat…'], 'Homologació de títol oficial': ['check', 'Títols estrangers homologats o equivalents'],
    "Curs d'anivellació de ATS a DUI": ['clip', "Adaptació d'ATS a diplomatura d'infermeria"], 'Estudis de Doctorat': ['book', 'Doctorat o cursos de doctorat'] };
  const tipAcad = Object.keys(tipusCat)[0], subsAcad = acadForm ? tipusCat[tipAcad] : [];
  const subIni = acadForm && subsAcad.includes(m.subtipus) ? m.subtipus : '';
  const cosAcad = acadForm ? `
    <div class="astep"><span class="an">1</span><div><h4>Tipologia de l'element</h4><p>Tria quin tipus de formació reglada vols afegir.</p></div></div>
    <div class="arow"><span class="al">Tipus d'element</span><span class="achip on">${ic('award')} ${esc(tipAcad)}</span><input type="hidden" name="tipus" value="${esc(tipAcad)}"></div>
    <div class="al" style="margin:14px 0 8px">Subtipus <span class="req">*</span></div>
    <div class="asubs" id="asubs">${subsAcad.map(x => { const [icn, d] = SUBS_ACAD[x] || ['award', '']; return `<label class="asub"><input type="radio" name="subtipus" value="${esc(x)}" ${x === subIni ? 'checked' : ''}><span class="aic">${ic(icn)}</span><span class="atx"><b>${esc(x)}</b><small>${esc(d)}</small></span><span class="ack">${ic('check')}</span></label>`; }).join('')}</div>
    <div id="aniv" class="aniv"></div>
    <div class="arow" style="margin-top:14px"><span class="al">Paper subjecte <span class="req">*</span></span><label class="achip on"><input type="radio" name="rol" value="Alumne" checked hidden>${ic('user')} Alumne</label></div>
    <div class="astep"><span class="an">2</span><div><h4>Dades del títol</h4><p>Escriu el nom tal com apareix al títol.</p></div></div>
    <div class="grid2">
      <div class="field span2"><label class="l">Nom del títol <span class="req">*</span></label><input class="in" name="nom" maxlength="250" value="${esc(m.nom || '')}" placeholder="Ex.: Grau en Infermeria"></div>
      <div class="field span2"><label class="l">Centre o universitat que l'expedeix <span class="req">*</span></label><input class="in" name="entitat" maxlength="200" value="${esc(m.entitat || '')}" placeholder="Ex.: Universitat de Girona"></div>
      <div class="field"><label class="l">Data de finalització <span class="req">*</span></label><input class="in" type="date" name="data_fi" max="${avui}" value="${esc(m.data_fi || m.data_inici || '')}"></div>
      <div class="field"><label class="l">Crèdits</label><input class="in" type="number" name="credits" min="0" step="0.1" value="${esc(m.credits ?? '')}" placeholder="Ex.: 240"></div>
      <div class="field span2"><label class="l">Observacions</label><textarea class="in" name="observacions" rows="2" maxlength="1000">${esc(m.observacions || '')}</textarea></div>
    </div>
    <div class="astep"><span class="an">3</span><div><h4>Document acreditatiu</h4><p>Adjunta el títol o el resguard de pagament de les taxes.</p></div></div>` : '';
  const cos = acadForm ? cosAcad : fcForm ? `
    <h4 class="fsec">Tipologia de l'element</h4>
    <div class="al fcl">Tipus d'element <span class="req">*</span></div>
    <div class="fctip" data-k="tipus">${Object.keys(tipusCat).sort((a, b) => (FC_TIPUS[b]?.top || 0) - (FC_TIPUS[a]?.top || 0)).map(t => { const x = FC_TIPUS[t] || { ic: 'book', d: '' };
      return `<label class="asub fct"><input type="radio" name="tipus" value="${esc(t)}" ${t === m.tipus ? 'checked' : ''}><span class="aic">${ic(x.ic)}</span><span class="atx"><b>${esc(t)}</b><small>${esc(x.d)}</small></span>${x.top ? '<span class="fctop">Més habitual</span>' : ''}<span class="ack">${ic('check')}</span></label>`; }).join('')}</div>
    <div id="fcdet" class="fcdet"></div>
    ${fila("Núm. resolució d'acreditació", `<input class="in" name="resolucio" maxlength="60" value="${esc(m.resolucio || '')}" placeholder="Ex.: 09/012345-MD/2024">`, 0, ' data-fc="resolucio"')}
    <div data-fc="tematica"><h4 class="fsec">Classificació temàtica</h4>${fila('Temàtica', temSel, 1)}</div>
    <h4 class="fsec">Dades</h4>
    ${fila('<span class="lnom">Nom de l\'activitat</span>', `<input class="in" name="nom" maxlength="250" value="${esc(m.nom || '')}" placeholder="Ex.: Suport vital bàsic i DEA">`, 1)}
    ${fila('Entitat organitzadora', `<input class="in" name="entitat" maxlength="200" value="${esc(m.entitat || '')}">`, 1)}
    ${fila('<span class="ldata">Data d\'impartició</span>', `<div class="dates2"><span>De</span><input class="in" type="date" name="data_inici" max="${avui}" value="${esc(m.data_inici || '')}"><span>a</span><input class="in" type="date" name="data_fi" max="${avui}" value="${esc(m.data_fi || '')}"></div>`, 1)}
    ${fila('Durada del curs', `<div class="dur"><input class="in" type="number" name="durada" min="0" step="0.1" value="${esc(m.durada ?? m.hores ?? '')}">${sel('durada_unitat', ['Hores', 'Minuts'], m.durada_unitat || 'Hores', false)}</div>`, 0, ' data-fc="durada"')}
    ${fila('Hores presencials', `<input class="in" type="number" name="hores_pres" min="0" step="0.1" value="${esc(m.hores_pres ?? '')}">`, 0, ' data-fc="hores_pres"')}
    ${fila('Nombre de crèdits', `<input class="in" type="number" name="credits" min="0" step="0.1" value="${esc(m.credits ?? '')}">`, 0, ' data-fc="credits"')}
    ${fila("Certificat d'aprofitament", `<label class="chkline"><input type="checkbox" name="aprofitament" value="Sí" ${m.aprofitament === 'Sí' ? 'checked' : ''}> Sí, tinc certificat d'aprofitament</label>`, 0, ' data-fc="aprofitament"')}
    ${fila('Observacions professional', `<textarea class="in" name="observacions" rows="2" maxlength="1000">${esc(m.observacions || '')}</textarea>`)}`
  : `<div class="grid2">
      <div class="field"><label class="l">Tipus <span class="req">*</span></label><select class="in" name="tipus">${Object.keys(tipusCat).map(t => `<option ${t === m.tipus ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
      <div class="field"><label class="l">Subtipus <span class="req">*</span></label><select class="in" name="subtipus"></select></div>
      <div class="field span2"><label class="l">Nom descriptiu <span class="req">*</span></label><input class="in" name="nom" maxlength="250" value="${esc(m.nom || '')}" placeholder="Ex.: Suport vital bàsic i DEA"></div>
      ${s.camps.map(camp).join('')}
      <div class="field span2"><label class="l">Observacions</label><textarea class="in" name="observacions" rows="2" maxlength="1000">${esc(m.observacions || '')}</textarea></div>
    </div>`;
  openModal(`<div class="mh"><h3>${codi ? 'Modificar dada ' + codi : 'Afegir noves dades'} · ${s.t}</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div>
  <form id="fm" class="mb" novalidate>
    ${codi ? fila('Codi', `<span class="codi">${codi}</span>`) : ''}
    ${cos}
    <div class="field" style="margin-top:12px">${acadForm ? '' : '<label class="l">Document acreditatiu</label>'}
      <label class="drop" id="drop">${ic('upload').replace('<svg', '<svg width="22" height="22"')}<div id="dropTxt"></div><div class="hint">PDF, JPG o PNG · màxim 5 MB</div>
      <input type="file" id="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" hidden></label></div>
    <div class="provaestat">
      ${fila('Estat <small>(per fer proves)</small>', `<select class="in" name="estat_manual"><option value="">Automàtic: PVA/PCL amb document, AII sense document</option>${Object.entries(ESTAT_LLARG).map(([k, v]) => `<option value="${k}" ${codi && m.estat === k ? 'selected' : ''}>${k} · ${esc(v.split('.')[0])}</option>`).join('')}</select>`)}
      <p class="hint" style="margin:6px 0 0">En el sistema real l'estat el posa el gestor quan valida la documentació. Aquí el pots triar per provar, per exemple, la calculadora de formació continuada (només compta l'estat C).</p>
    </div>
    <div class="note">${ic('info')}<div>Els camps marcats amb <span class="req">*</span> són obligatoris per poder crear la dada curricular.</div></div>
  </form>
  <div class="mf"><button class="btn" onclick="closeModal()">Cancel·lar</button><button class="btn orange" id="desa">${ic('check')} Desar</button></div>`);
  const f = $('#fm'), sub = f.subtipus;
  const NIV = (CAT && CAT.nivells) || {};
  const GRUPS_NIV = [['Estudis bàsics i secundaris', 'book', /escolaritat|primària|E\.S\.O|Batxillerat/], ['Formació professional', 'briefcase', /Tècnic Especialista/],
    ['Estudis universitaris', 'award', /^(Diplomatura|Primer cicle|Llicenciatura|Examen de grau|Grau de|Màster)/], ['Especialitats', 'plus', /^Especialitat/], ['Doctorat', 'edit', /Doctorat/]];
  const pintaNiv = () => {
    const sv = f.querySelector('[name=subtipus]:checked')?.value, el = $('#aniv');
    f.querySelectorAll('.asub').forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
    if (!sv) { el.innerHTML = '<p class="hint" style="margin:10px 0 0">Tria un subtipus per veure els nivells.</p>'; return; }
    const l = NIV[sv] || [], val = l.length === 1 ? l[0] : m.nivell;
    const grups = GRUPS_NIV.map(([g, icn, re]) => [g, icn, l.filter(x => re.test(x))]).filter(x => x[2].length);
    const opt = x => `<label class="apill"><input type="radio" name="nivell" value="${esc(x)}" ${x === val ? 'checked' : ''}><span class="ard"></span><span class="atxt">${esc(x)}</span></label>`;
    el.innerHTML = `<div class="al" style="margin:14px 0 10px">Nivell <span class="req">*</span></div><div class="anivs ${grups.length === 1 ? 'one' : ''}">${grups.map(([g, icn, xs]) => `<div class="agrp"><div class="agh">${ic(icn)} ${g}</div>${xs.map(opt).join('')}</div>`).join('')}</div>`;
    el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
  };
  if (acadForm) { f.querySelectorAll('[name=subtipus]').forEach(r => r.onchange = () => { m.nivell = ''; pintaNiv(); f.querySelector('#asubs').classList.remove('inerr'); }); pintaNiv(); }
  // Formació continuada: botons per a cada camp, segons el tipus d'element triat
  const radios = (k, opts, val, cls = 'fcch', tag = () => '') => { const l = val && !opts.some(o => (Array.isArray(o) ? o[0] : o) === val) ? [...opts, val] : opts;
    return `<div class="${cls}" data-k="${k}">${l.map(o => { const [v, h] = Array.isArray(o) ? o : [o, '']; return cls === 'fcch'
      ? `<label class="fcc"><input type="radio" name="${k}" value="${esc(v)}" ${v === val ? 'checked' : ''}><span>${esc(v)}${h ? `<small>${esc(h)}</small>` : ''}${tag(v)}</span></label>`
      : `<label class="apill"><input type="radio" name="${k}" value="${esc(v)}" ${v === val ? 'checked' : ''}><span class="ard"></span><span class="atxt">${esc(v)}</span></label>`; }).join('')}</div>`; };
  const bloc = (t, html, req = 1, x = '') => `<div class="fcb"${x}><div class="al fcl">${t}${req ? ' <span class="req">*</span>' : ''}</div>${html}</div>`;
  const llegeix = () => { if (!fcForm) return; ['subtipus', 'modalitat', 'rol', 'organisme', 'acreditacio', 'nivell'].forEach(k => { const el = f.querySelector(`[name="${k}"]:checked`); if (el) m[k] = el.value; }); };
  const pintaDet = () => {
    const t = f.tipus.value, x = FC_TIPUS[t] || {}, subs = tipusCat[t] || [], el = $('#fcdet');
    f.querySelectorAll('.fct').forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
    if (!t) { el.innerHTML = '<p class="hint">Tria el tipus d\'element per continuar.</p>'; return; }
    const tagFC = v => t !== 'Formació continuada' ? '' : FC_NOVAL.test(v) ? '<em class="fcno">No puntua a carrera</em>' : FC_ACRED.test(v) ? '<em class="fcac">Només acreditada</em>' : '';
    el.innerHTML = (x.sub ? bloc(x.sub, radios('subtipus', subs, subs.includes(m.subtipus) ? m.subtipus : subs.length === 1 ? subs[0] : '', x.llarg ? 'fcls' : 'fcch', tagFC))
        : `<input type="hidden" name="subtipus" value="${esc(subs[0] || t)}">`)
      + (x.niv ? bloc('Nivell', radios('nivell', x.niv, m.nivell)) : '')
      + (x.mod ? bloc('Modalitat', radios('modalitat', t === 'Formació continuada' ? MODS_FC : MODS_FC.map(o => o[0]), m.modalitat === 'En línia' ? 'On-line' : m.modalitat)) : '')
      + (x.curs ? bloc('Paper subjecte', radios('rol', ROLS, m.rol || 'Alumne o assistent'))
        + bloc('Tipus organisme', radios('organisme', ORGANISMES, m.organisme, 'fcls'))
        + bloc('Activitat acreditada, avalada i/o finançada per', radios('acreditacio', ACREDITACIONS, m.acreditacio, 'fcls'))
        + '<div class="fcval" id="fcval"></div>' : '');
    el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
  };
  // Previsió: si el validen (C), quants crèdits comptaria per a carrera professional
  const previsio = () => {
    const el = $('#fcval'); if (!el) return; llegeix();
    const d = formData(f), h = d.durada === '' ? 0 : d.durada_unitat === 'Minuts' ? d.durada / 60 : Number(d.durada);
    if (!d.subtipus || !d.modalitat || !d.organisme || !d.acreditacio) { el.className = 'fcval'; el.innerHTML = `${ic('info')}<span>Quan ho hagis triat tot, aquí veuràs si comptarà per a carrera professional.</span>`; return; }
    const r = CARRERA.valora({ ...d, apartat: 'fc', estat: 'C', hores: h, aprofitament: f.aprofitament.checked ? 'Sí' : 'No' }, (CP && CP.info && CP.info.categoria) || '');
    el.className = 'fcval ' + (r.ok ? 'ok' : 'ko');
    el.innerHTML = r.ok ? `${ic('check')}<span><b>Comptarà per a carrera:</b> ${String(r.cr.toFixed(2)).replace('.', ',')} crèdits${r.trans ? ' (temàtica transversal)' : ''} quan estigui validat (C). <small>${esc(r.calc)}</small></span>`
      : `${ic('x')}<span><b>No puntuarà per a carrera.</b> ${esc(r.motiu)}</span>`;
  };
  const omple = () => { if (acadForm) return; if (fcForm) { llegeix(); return pintaDet(); } sub.innerHTML = tipusCat[f.tipus.value].map(x => `<option ${x === m.subtipus ? 'selected' : ''}>${esc(x)}</option>`).join(''); };
  // Camps propis dels cursos de formació continuada (no dels idiomes ni dels certificats)
  const esCurs = () => fcForm && f.tipus.value === 'Formació continuada';
  const visFC = () => {
    if (!fcForm) return;
    const v = (n, on) => f.querySelectorAll(`[data-fc="${n}"]`).forEach(el => el.style.display = on ? '' : 'none');
    const t = f.tipus.value, x = FC_TIPUS[t] || {}, mod = f.querySelector('[name=modalitat]:checked')?.value || '', acr = f.querySelector('[name=acreditacio]:checked')?.value || '';
    v('tematica', esCurs() || /Mestratges/.test(t)); v('aprofitament', esCurs());
    v('durada', esCurs() || !!x.mod); v('credits', esCurs() || /Mestratges/.test(t));
    v('resolucio', (esCurs() || /Mestratges/.test(t)) && /Consell Català|Sistema nacional|CCFCPS|SNS/i.test(acr));
    v('hores_pres', esCurs() && /semi/i.test(mod));
    f.querySelector('.lnom').textContent = esCurs() ? "Nom de l'activitat" : f.tipus.value.startsWith('Títols') ? 'Nom del títol' : 'Nom descriptiu';
    f.querySelector('.ldata').textContent = esCurs() || x.mod ? "Data d'impartició" : "Data d'obtenció";
    previsio();
  };
  if (fcForm) { f.addEventListener('change', e => { if (e.target.name === 'tipus') omple(); visFC(); }); f.addEventListener('input', previsio); }
  else if (!acadForm) f.tipus.onchange = () => { omple(); visFC(); };
  omple(); visFC();
  let fitxer = null, treuDoc = false; const drop = $('#drop'), inp = $('#file');
  const pintaDoc = () => {
    const nom = fitxer ? fitxer.name : !treuDoc && m.doc_nom;
    $('#dropTxt').innerHTML = nom ? `<span class="dropf">${ic('clip')}<b>${esc(nom)}</b><button type="button" class="dropx" id="dropx" title="Treure el document" aria-label="Treure el document">${ic('x')}</button></span><br>Arrossega'n un altre o fes clic per substituir-lo`
      : '<b>Arrossega aquí el certificat</b> o fes clic per triar-lo';
    drop.classList.toggle('teDoc', !!nom);
    if (nom) $('#dropx').onclick = e => { e.preventDefault(); e.stopPropagation(); if (fitxer) { fitxer = null; inp.value = ''; } else treuDoc = true; pintaDoc(); };
  };
  const tria = file => {
    if (!file) return;
    const tipusOk = /^(application\/pdf|image\/jpe?g|image\/png)$/i.test(file.type || '') || /\.(pdf|jpe?g|png)$/i.test(file.name);
    if (!tipusOk) return toast(`«${file.name}» no és un PDF, JPG o PNG`);
    if (file.size > 5 * 1024 * 1024) return toast(`«${file.name}» fa ${(file.size / 1048576).toFixed(1)} MB: el màxim és 5 MB`);
    fitxer = file; pintaDoc();
  };
  pintaDoc();
  inp.onchange = () => tria(inp.files[0]);
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); tria(e.dataTransfer.files[0]); };
  // Avís clar: missatge a dalt, avís flotant i camps en vermell (el primer rep el focus)
  const avisa = (msg, camps = []) => {
    f.querySelectorAll('.inerr').forEach(el => el.classList.remove('inerr'));
    showErr(f, msg); toast(msg);
    const els = camps.map(c => c === 'subtipus' && acadForm ? f.querySelector('#asubs') : c === 'nivell' && acadForm ? f.querySelector('.anivs') : f.querySelector(`[data-k="${c}"]`) || f.querySelector(`[name="${c}"]`)).filter(Boolean);
    els.forEach(el => el.classList.add('inerr'));
    if (els[0]) { els[0].scrollIntoView({ block: 'center', behavior: 'smooth' }); els[0].focus({ preventScroll: true }); }
  };
  f.addEventListener('input', e => e.target.classList.remove('inerr'));
  f.addEventListener('change', e => { e.target.classList.remove('inerr'); e.target.closest('.inerr')?.classList.remove('inerr'); });
  $('#desa').onclick = () => busy($('#desa'), async () => { try {
    const d = { ...formData(f), apartat: ap };
    if (fcForm) {
      d.aprofitament = f.aprofitament.checked ? 'Sí' : 'No';
      d.hores = d.durada === '' ? '' : d.durada_unitat === 'Minuts' ? Math.round(d.durada / 60 * 100) / 100 : d.durada;
      // Buida els camps que no corresponen al tipus triat
      const ocult = n => [...f.querySelectorAll(`[data-fc="${n}"]`)].every(el => el.style.display === 'none');
      ['modalitat', 'rol', 'organisme', 'acreditacio', 'nivell'].forEach(k => { if (!f.querySelector(`[name="${k}"]`)) d[k] = ''; });
      ['resolucio', 'tematica', 'durada', 'hores_pres', 'credits', 'aprofitament'].forEach(k => { if (ocult(k)) d[k] = ''; });
      if (ocult('durada')) d.durada_unitat = d.hores = '';
    }
    const falta = [], X = FC_TIPUS[d.tipus] || {};
    if (fcForm) {
      if (!d.tipus) falta.push(['tipus', "el tipus d'element"]);
      if (X.sub && !d.subtipus) falta.push(['subtipus', X.sub === 'Subtipus' ? 'el subtipus' : X.sub === 'Idioma' ? "l'idioma" : X.sub === 'Carnet' ? 'el carnet' : 'el nivell']);
      if (X.niv && !d.nivell) falta.push(['nivell', 'el nivell']);
      if (X.mod && !d.modalitat) falta.push(['modalitat', 'la modalitat']);
    }
    if (esCurs() || X.curs) [['rol', 'el paper del subjecte'], ['organisme', "el tipus d'organisme"], ['acreditacio', "qui acredita l'activitat"], ['tematica', 'la temàtica']].forEach(([k, t]) => !d[k] && falta.push([k, t]));
    if (acadForm) { if (!d.subtipus) falta.push(['subtipus', 'el subtipus']); else if (!d.nivell) falta.push(['nivell', 'el nivell']); }
    if (!d.nom.trim()) falta.push(['nom', fcForm && esCurs() ? "el nom de l'activitat" : acadForm ? 'el nom del títol' : 'el nom']);
    if (!d.entitat?.trim()) falta.push(['entitat', "l'entitat"]);
    if (acadForm) { d.data_inici = d.data_fi || ''; if (!d.data_fi) falta.push(['data_fi', 'la data de finalització']); }
    else if (!d.data_inici) falta.push(['data_inici', fcForm ? 'la data (De)' : "la data d'inici"]);
    if (falta.length) return avisa('Falta omplir: ' + falta.map(x => x[1]).join(', ') + '.', falta.map(x => x[0]));
    if (d.data_fi && d.data_fi < d.data_inici) return avisa("La data final no pot ser anterior a la d'inici.", ['data_fi']);
    if (!fitxer && treuDoc) d.treu_document = true;
    if (fitxer) d.document = { nom: /\.(pdf|jpe?g|png)$/i.test(fitxer.name) ? fitxer.name : fitxer.name + ({ 'application/pdf': '.pdf', 'image/png': '.png' }[fitxer.type] || '.jpg'), dades: await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = () => ko(new Error("No s'ha pogut llegir el document.")); r.readAsDataURL(fitxer); }) };
    const r = await api('/api/merits' + (codi ? '/' + codi : ''), { method: codi ? 'PUT' : 'POST', body: d });
    closeModal(); toast({ C: 'Desat · estat C (correcte)', 'PVA/PCL': 'Desat · pendent de validar i classificar', PVA: 'Desat · pendent de validar', AII: 'Desat · falta el document acreditatiu', DUP: 'Atenció: ja existeix una dada igual (duplicat)' }[r.estat] || 'Desat');
    vCurriculum(ap);
  } catch (er) { avisa("No s'ha pogut desar: " + (er && er.message || er)); } });
}
function exportCSV() {
  const rows = filtrats(), cols = ['codi', 'tipus', 'subtipus', 'nom', 'entitat', 'data_inici', 'data_fi', 'hores', 'credits', 'estat', 'cc', 'au'];
  const csv = '﻿' + ['Codi;Tipus;Subtipus;Nom descriptiu;Entitat;Inici;Fi;Hores;Crèdits;Estat;CC;AU', ...rows.map(m => cols.map(c => '"' + String(c === 'cc' || c === 'au' ? (m[c] ? 'Sí' : 'No') : m[c] ?? '').replace(/"/g, '""') + '"').join(';'))].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = `curriculum_${CV.ap}.csv`; a.click();
  toast('Exportat (s\'obre amb Excel)');
}

/* =================== Carrera professional =================== */
let CP = null; // estat de carrera carregat del servidor
const CP_PAGES = {
  '': ['Carrera professional', 'Inici'],
  expedient: ['Consulta de dades administratives', 'Expedient'],
  alta: ['Manteniment de sol·licituds', 'Sol·licitud › Alta sol·licitud'],
  historic: ['Històric de sol·licituds', 'Sol·licitud › Històric sol·licituds'],
  estat: ['Estat de la meva sol·licitud', 'Sol·licitud › Estat de la sol·licitud'],
  serveis: ['Consulta de càlcul de serveis prestats', 'Càlcul serveis prestats'],
  nivells: ['Nivells resolts', 'Nivells resolts'],
  guia: ['Guia informativa', 'Documents relacionats › Guia informativa'],
};
const carreraMenu = () => [
  ['Inici', '#/inici'],
  ['Professional', '', true, [
    { t: 'Expedient', h: '#/carrera/expedient' },
    { t: 'Sol·licitud', sub: [{ t: 'Alta sol·licitud', h: '#/carrera/alta' }, { t: 'Històric sol·licituds', h: '#/carrera/historic' }] },
    { t: 'Mèrits', h: '#/curriculum/fc' },
    { t: 'Càlcul serveis prestats', h: '#/carrera/serveis' },
    { t: 'Nivells resolts', h: '#/carrera/nivells' },
  ]],
];
const dataAvui = () => new Date().toLocaleDateString('ca-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
const durada = s => `${s.anys} anys, ${s.mesos} mesos i ${s.diesResta} dies`;
const solEstat = e => `<span class="pill ${{ REG: 'e-PVA', PROV: 'e-PCL', REN: 'e-AII', RES: 'e-C' }[e]}"><i></i>${CARRERA.ESTATS_SOL[e]}</span>`;
const resPill = e => `<span class="pill ${CARRERA.atorgat(e) ? 'e-C' : e === 'Exclòs' ? 'e-DUP' : 'e-AII'}"><i></i>${e === 'Favorable' ? 'Atorgat' : e === 'Desfavorable' ? 'Denegat' : esc(e)}</span>`;
const MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
const mesAny = d => { const [y, m] = d.split('-'); return MESOS[+m - 1] + ' de ' + y; };
const perAl = d => { const t = mesAny(d); return (/^[aeiou]/.test(t) ? "per a l'" : 'per al ') + t; };
/* Campanya: oberta al desembre, tancada la resta de l'any */
function bannerCampanya() {
  const ob = CP.campanyes.find(c => c.oberta), prox = CP.campanyes[0];
  const feta = ob && CP.sollicituds.find(x => x.campanya === ob.id && x.estat !== 'REN');
  if (feta) return `<div class="cpban on">${ic('check')}<div><b>Ja has presentat la sol·licitud d'aquesta campanya</b><span>${esc(ob.nom)} · ${esc(feta.id)}</span></div><a class="btn sm" href="#/carrera/estat/${feta.id}">Veure el seguiment</a></div>`;
  return ob ? `<div class="cpban on">${ic('check')}<div><b>Inscripcions obertes</b><span>${esc(ob.nom)} · fins al 31 de desembre</span></div><a class="btn orange sm" href="#/carrera/alta">Fer la sol·licitud</a></div>`
    : `<div class="cpban">${ic('clock')}<div><b>Inscripcions tancades</b><span>La propera campanya s'obrirà de l'1 al 31 de desembre (${esc(prox.nom.replace(' Nivells 1, 2, 3 i 4', ''))}).</span></div></div>`;
}
/* Línia de temps de la sol·licitud: presentada → pendent → provisional → definitiva */
function solStepper(s, compacte) {
  const cal = CARRERA.calendari(s), f = k => (s.fases || []).find(x => x.estat === k)?.data;
  const ordre = { REG: 1, PROV: 2, RES: 3, REN: -1 }[s.estat], ren = s.estat === 'REN';
  const passos = [
    ['Sol·licitud presentada', fmtD(String(s.data).slice(0, 10)), 'Registrada i amb els mèrits abocats.'],
    ['Pendent de resolució', ordre === 1 ? 'Ara · fins a l\'octubre' : '', 'RRHH revisa els requisits i els mèrits. És la fase més llarga.'],
    ['Resolució provisional', f('PROV') ? fmtD(f('PROV')) : 'Prevista: ' + mesAny(cal.provisional), "Resultat provisional per nivell: atorgat, denegat o exclòs. Tens 10 dies per presentar al·legacions."],
    ['Resolució definitiva', f('RES') ? fmtD(f('RES')) : 'Prevista: ' + mesAny(cal.definitiva), "Resultat definitiu per nivell: atorgat, denegat o exclòs. Els nivells atorgats passen a «Nivells resolts»."]];
  const estatPas = i => ren ? (i === 0 ? 'done' : '') : i < ordre ? 'done' : i === ordre ? (ordre === 3 ? 'done' : 'cur') : '';
  return `<ol class="sstep ${compacte ? 'mini' : ''} ${ren ? 'ren' : ''}">${passos.map(([t, d, x], i) => `<li class="${estatPas(i)}"><span class="sb">${estatPas(i) === 'done' ? ic('check') : i + 1}</span><div><b>${t}</b><time>${d}</time>${compacte ? '' : `<small>${x}</small>`}</div></li>`).join('')}</ol>
  ${ren ? `<p class="sren">${ic('x')} Hi vas renunciar el ${fmtD(String(s.dataRenuncia).slice(0, 10))}.</p>` : ''}`;
}
/* Resultat de cada nivell (provisional o definitiu) en format compacte. */
function resumResultat(s) {
  const l = s.estat === 'PROV' ? s.provisional : s.estat === 'RES' ? CP.nivells.filter(n => n.sollicitud === s.id) : null;
  if (!l || !l.length) return '';
  return `<span class="kpres">${[...l].sort((a, b) => a.nivell - b.nivell).map(r => `<span>Nivell ${r.nivell} ${resPill(r.estat)}</span>`).join('')}</span>`;
}
const solActual = () => CP.sollicituds.find(s => s.estat === 'REG' || s.estat === 'PROV') || [...CP.sollicituds].sort((a, b) => String(b.data).localeCompare(String(a.data)))[0];
const sortir = () => `<div class="actions" style="justify-content:center"><a class="btn" href="#/carrera">← Sortir</a></div>`;

function infoProf(nota = true) {
  const i = CP.info;
  const c = [['NIF', ME.dni], ['Grup professional', i.grupProfessional], ['Categoria prof.', i.categoria], ['Vinculació', i.vinculacio], ['Sit. administrativa', i.situacio],
    ['Divisió', i.divisio], ['Gerència territorial', i.gerencia], ['Àmbit', i.ambit], ['SAP/UGE', i.sap], ['UP', i.up]];
  return `<h2 class="sec" style="font-weight:600">Informació del professional</h2>
  ${nota ? `<p class="hint" style="margin:-8px 0 12px;font-style:italic">La informació següent és vàlida a data de ${dataAvui()}</p>` : ''}
  <div class="infogrid">${c.map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div>`;
}

async function vCarrera(sub = '') {
  if (!CP_PAGES[sub]) sub = '';
  const [titol, crumb] = CP_PAGES[sub];
  header('Carrera professional', carreraMenu(), 'Professional › ' + crumb);
  CP = await api('/api/carrera');
  const app = $('#app');
  ({ '': cpInici, expedient: cpExpedient, alta: cpAlta, historic: cpHistoric, estat: cpEstat, serveis: cpServeis, nivells: cpNivells, guia: cpGuia })[sub](app, titol);
}

function cpInici(app) {
  const sp = CARRERA.serveisPrestats(CP.vinculacions), ult = CARRERA.ultimNivell(CP), ultSol = solActual();
  const card = (h, icn, t, d, extra = '') => `<a class="cpcard" href="${h}"><span class="ic">${ic(icn)}</span><span><b>${t}</b><small>${d}</small></span>${extra}</a>`;
  app.innerHTML = `<h1 class="page-title">Carrera professional</h1><p class="page-sub">Consulta el teu expedient, sol·licita un nivell i segueix-ne la resolució.</p>
  ${bannerCampanya()}
  <section class="cpguia" id="cpguia"><div class="cpgh"><h2>${ic('list')} Què has de fer?</h2><span class="lst sk"></span></div><ol class="cpgp"><li class="sk"></li><li class="sk"></li><li class="sk"></li><li class="sk"></li></ol></section>
  <div class="cpkpis">
    <div class="kpmain"><span>Temps treballat (serveis prestats)</span><b>${sp.anys} anys i ${sp.mesos} mesos</b></div>
    <div><span>Últim nivell assolit</span><b>${ult ? 'Nivell ' + ult.nivell : '0'}</b></div>
    <a class="kplink" href="#/carrera/estat"><span>Estat de la sol·licitud</span><b class="kpest">${ultSol ? CARRERA.ESTATS_SOL[ultSol.estat] : 'Sense sol·licitud'}</b>${ultSol ? resumResultat(ultSol) : ''}${ultSol ? `<small>${esc(ultSol.id)} · Veure el seguiment ›</small>` : ''}</a>
  </div>
  ${ultSol ? `<a class="cpseg" href="#/carrera/estat"><div class="cpsh"><b>${ic('clock')} Seguiment de la sol·licitud ${esc(ultSol.id)}</b><span>Veure el detall ›</span></div>${solStepper(ultSol, true)}</a>` : ''}
  <div class="cpcards">
    ${card('#/carrera/expedient', 'user', 'Expedient', 'Dades administratives i històric de vinculacions')}
    ${card('#/carrera/alta', 'plus', 'Alta sol·licitud', CP.campanyes.find(c => c.oberta) ? 'Inscripcions obertes fins al 31 de desembre' : "Inscripcions tancades fins a l'1 de desembre")}
    ${card('#/carrera/historic', 'list', 'Històric sol·licituds', CP.sollicituds.length + ' sol·licitud' + (CP.sollicituds.length === 1 ? '' : 's'))}
    ${card('#/curriculum/fc', 'edit', 'Mèrits', 'Consulta i afegeix mèrits al currículum')}
    ${card('#/carrera/serveis', 'clip', 'Càlcul serveis prestats', 'Temps treballat computable')}
    ${card('#/carrera/nivells', 'award', 'Nivells resolts', ult ? 'Últim: nivell ' + ult.nivell : 'Encara no en tens cap')}
  </div>
  <section class="cpdocs"><h2 class="sec">${ic('clip')} Documents relacionats</h2>
    <div class="cpdl">
      <button type="button" class="cpdoc" onclick="guiaVisual()"><span class="cpdi web">${ic('list')}</span><span class="cpdt"><b>Guia informativa de la carrera professional</b><small>Requisits, crèdits, calendari i què es valora · amb explicació visual</small></span><span class="cpdgo">${ic('zoom')} Veure</span></button>
      <button type="button" class="cpdoc" onclick="descarregaCV(this)"><span class="cpdi pdf">PDF</span><span class="cpdt"><b>El meu currículum complet</b><small>Tots els teus mèrits, a punt per revisar-los o pujar-los a la calculadora</small></span><span class="cpdgo">${ic('dl')} Descarregar</span></button>
      <a class="cpdoc" href="${CALC_URL}" target="_blank" rel="noopener"><span class="cpdi web">${ic('award')}</span><span class="cpdt"><b>Calculadora de formació continuada</b><small>Calcula els crèdits de FC a partir del currículum complet</small></span><span class="cpdgo">Obrir ↗</span></a>
    </div></section>
  <div class="note" style="margin-top:18px">${ic('info')}<div>Les dades de l'expedient són <b>d'exemple</b>: al sistema real les carrega la unitat de recursos humans.</div></div>`;
  pintaGuiaCarrera();
}

/* ---- Què has de fer? Els passos per demanar un nivell, amb el pas actual destacat ---- */
async function pintaGuiaCarrera() {
  let ms; try { ms = (await api('/api/merits')).merits; } catch { ms = []; }
  const el = $('#cpguia'); if (!el) return;
  const cat = CP.info.categoria, P = CARRERA.puntua(ms, cat), fc = ms.filter(m => m.apartat === 'fc' && m.tipus === 'Formació continuada');
  const nC = fc.filter(m => m.estat === 'C').length, nPend = fc.filter(m => /^(PVA|PCL|PVA\/PCL)$/.test(m.estat)).length, nAII = fc.filter(m => m.estat === 'AII').length;
  const camp = CP.campanyes.find(c => c.oberta), s = solActual(), sp = CARRERA.serveisPrestats(CP.vinculacions);
  const feta = s && s.estat !== 'REN' && (!camp || s.campanya === camp.id || s.estat !== 'RES');
  const nivMax = [...CP.nivellsReq].reverse().find(n => sp.anysDecimals >= n.anys);
  // Data límit per lliurar els documents pendents: 30 de juny de l'any de la campanya (CO2027 → 2027)
  const anyCamp = Number(String((camp || {}).id || (s || {}).campanya || '').replace(/\D/g, '')) || new Date().getFullYear() + 1;
  const kRev = `cpRevisat:${ME && ME.dni}:${(camp || {}).id || anyCamp}`, revisat = !!localStorage.getItem(kRev);
  const passos = [
    { t: 'Actualitza el currículum', d: "Revisa el teu currículum per si hi has d'afegir alguna cosa més: cursos, docència i recerca, cadascun amb el seu certificat en PDF.", ok: revisat || !!feta,
      st: (fc.length ? `${fc.length} ${fc.length === 1 ? 'activitat' : 'activitats'} de formació continuada` : 'Encara no hi tens cap curs') + (revisat ? ' · <b class="up">✓ Revisat</b>' : ''),
      b: ['#/curriculum/fc', 'Anar al currículum'], b2: `<button type="button" class="btn sm" onclick="marcaRevisat('${kRev}')">${ic('check')} Ja l'he revisat</button>` },
    { t: 'Fes la sol·licitud', d: `Del 1 al 31 de desembre. ${nivMax ? `Amb ${sp.anys} anys de serveis pots demanar fins al nivell ${nivMax.n}.` : `Amb ${sp.anys} anys encara no arribes als 5 anys del nivell 1.`}`, ok: !!feta,
      st: feta ? `Sol·licitud ${esc(s.id)} presentada` : camp ? '<b class="up">Inscripcions obertes fins al 31 de desembre</b>' : "S'obren l'1 de desembre",
      b: feta ? null : camp ? ['#/carrera/alta', 'Fer la sol·licitud'] : null },
    { t: 'Lliura la documentació pendent', d: `Lliura els documents pendents de validar (PVA/PCL) en format PDF, en qualsevol moment, fins al 30 de juny de ${anyCamp}.`, ok: !!feta && !nPend,
      st: nPend ? `<b class="down">${nPend} ${nPend === 1 ? 'document pendent' : 'documents pendents'} de validar</b>` : 'Cap document pendent de validar',
      b: nPend ? ['#/curriculum/fc', 'Veure els pendents'] : null },
    { t: 'Segueix la resolució', d: "Provisional a l'octubre, amb 10 dies per presentar al·legacions, i definitiva al novembre.", ok: !!(feta && s.estat === 'RES'),
      st: feta ? CARRERA.ESTATS_SOL[s.estat] : 'Quan hagis fet la sol·licitud', b: feta ? ['#/carrera/estat', 'Veure el seguiment'] : null }];
  const cur = passos.findIndex(x => !x.ok);
  el.innerHTML = `<div class="cpgh"><h2>${ic('list')} Què has de fer?</h2>${cur < 0 ? `<span class="lst ok">Procés completat</span>` : `<span class="cpgara">Ara et toca: <b>${cur + 1}. ${passos[cur].t}</b></span>`}
    <button type="button" class="linkbtn" onclick="guiaVisual()">${ic('info')} Com funciona?</button></div>
    <ol class="cpgp">${passos.map((x, i) => `<li class="${x.ok ? 'done' : i === cur ? 'cur' : ''}"><span class="cpgn">${x.ok ? ic('check') : i + 1}</span>
      <div><b>${x.t}</b><p>${x.d}</p><small>${x.st}</small>${(x.b || x.b2) && (i === cur || !x.ok) ? `<div class="cpgb">${x.b ? `<a class="btn sm ${i === cur ? 'orange' : ''}" href="${x.b[0]}">${x.b[1]} ›</a>` : ''}${x.b2 || ''}</div>` : ''}</div></li>`).join('')}</ol>`;
}

function marcaRevisat(k) { localStorage.setItem(k, '1'); toast('Currículum revisat'); pintaGuiaCarrera(); }

/* ---- Guia informativa: explicació visual ---- */
/* Taula de factors per grup professional (es ressalta la columna del grup de l'usuari) */
function taulaFactors() {
  const g = (CP && CP.info && CP.info.grupProfessional) || '', meu = g === 'Infermeria' ? 0 : g === 'Facultatius' ? 1 : g ? 2 : -1;
  const cols = [['Diplomats sanitaris', 'dip'], ['Titulats superiors sanitaris', 'tit'], ['Gestió i serveis · FP sanitària', 'ges']];
  const files = [
    ['Formació', '<ul><li>mínim 5 crèdits (2023)</li><li>mínim 6 crèdits (2024)</li><li>mínim 7 crèdits (2025)</li></ul>', ['20', '20', '20'], 'min'],
    ['Docència', '', ['10', '10', ['5', 2]]], ['Recerca', '', ['10', '20', null]],
    ['Activitat professional', '<b>DPO</b><ul><li>Qualitat assistencial</li></ul>', ['55', '55', '55']],
    ['Activitat professional', "<b>Qüestionari de competències</b><ul><li>Interrelació amb l'usuari</li><li>Treball en equip</li></ul>", ['20 (CIT)', '20 (CIT)', '20 (CIT-V)']],
    ["Compromís amb l'organització", '<b>Qüestionari de competències</b>', ['20 (CIT)', '20 (CIT)', '20 (CIT-V)']]];
  return `<div class="gvtw rv"><table class="gvt${meu >= 0 ? ' te' : ''}"><thead><tr><th>Factor</th><th></th>${cols.map(([t, c], k) => `<th class="c-${c}${k === meu ? ' meu' : ''}">${t}${k === meu ? '<span>El teu grup</span>' : ''}</th>`).join('')}</tr></thead>
    <tbody>${files.map(([f, d, v, x], r) => `<tr class="rv" style="--i:${r}"><th>${f}</th><td class="gvtd${x ? ' ' + x : ''}">${d}</td>${v.map((c, k) => c === null ? '' : `<td class="c-${cols[k][1]}${k === meu ? ' meu' : ''}"${Array.isArray(c) ? ` rowspan="${c[1]}"` : ''}><b>${Array.isArray(c) ? c[0] : c}</b></td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="hint">CIT: qüestionari de competències. CIT-V: la versió per al grup de gestió i serveis i FP sanitària. Docència i recerca sumen 5 en conjunt per a aquest grup.</p>`;
}
const guiaVisual = () => { location.hash = '#/carrera/guia'; };
/* Pàgina de la guia: explicació visual que es va revelant mentre l'usuari fa scroll */
function cpGuia(app) {
  const niv = [[1, 5, 35, 40, 40], [2, 11, 50, 55, 65], [3, 18, 60, 70, 90], [4, 25, 80, 90, 110]];
  const S = [
    ['pas', 'list', 'Com fer-ho, pas a pas', 'Quatre passos, en aquest ordre. A la portada de Carrera professional sempre veuràs en quin pas estàs.',
      `<ol class="gvpas">${[['edit', 'Actualitza el currículum', "Revisa'l per si hi has d'afegir alguna cosa: cursos, docència i recerca, amb el certificat en PDF."], ['plus', 'Fes la sol·licitud', 'Del 1 al 31 de desembre, tria els nivells per als quals tens els anys.'],
        ['clock', 'Lliura la documentació pendent', 'Els documents pendents de validar (PVA/PCL), en PDF, en qualsevol moment fins al 30 de juny. Només compta el que està validat (C).'], ['award', 'Resolució', "Provisional a l'octubre, amb 10 dies d'al·legacions, i definitiva al novembre."]]
        .map(([i, t, d], k) => `<li class="rv" style="--i:${k}"><span class="gvk">${k + 1}</span><span class="gvic">${ic(i)}</span><b>${t}</b><small>${d}</small></li>`).join('')}</ol>`],
    ['req', 'award', 'Requisits per nivell', "Per a cada nivell cal tenir <b>els anys de serveis</b> i arribar a la <b>puntuació mínima</b> del teu grup professional.",
      `<div class="gvniv">${niv.map(([n, a, g, d, t], k) => `<div class="rv" style="--i:${k}"><span class="gvn">Nivell ${n}</span><b>${a} anys</b><small>o més de serveis prestats</small>
        <div class="gvbar"><i style="--w:${a / 25 * 100}%"></i></div><dl><dt>Gestió i serveis / FP sanitària</dt><dd>${g}</dd><dt>Diplomats sanitaris</dt><dd>${d}</dd><dt>Titulats superiors sanitaris</dt><dd>${t}</dd></dl></div>`).join('')}</div>
      <div class="gvmin rv"><b class="gvcount" data-n="7">0</b><span>crèdits mínims de <b>formació continuada</b><br><small>És l'únic factor que té un mínim propi (6 a la campanya 2025)</small></span></div>`],
    ['fac', 'users', 'Què es valora', 'La puntuació global surt de quatre factors. El màxim de cada factor depèn una mica del teu grup professional:', taulaFactors()],
    ['fc', 'clip', 'Com es compten els crèdits de formació continuada', 'Només compten les activitats <b>validades (C)</b>. Cada hora val segons la modalitat:',
      `<div class="gvcr">${[['0.08', 'crèdits / hora', 'Presencial i videoconferència'], ['0.06', 'crèdits / hora', "Online, només amb certificat d'aprofitament"], ['10', 'crèdits màxim', 'Temàtica transversal'], ['20', 'crèdits màxim', 'Total de formació']]
        .map(([n, u, d], k) => `<div class="rv" style="--i:${k}"><b class="gvcount" data-n="${n}">0</b><span>${u}</span><small>${d}</small></div>`).join('')}</div>
      <div class="gvex rv"><span>Exemple</span><div><b>25 h presencials</b> × 0,08 = <b>2,00</b></div><div><b>50 h online</b> amb aprofitament × 0,06 = <b>3,00</b></div><div class="tot">Total: <b>5,00 crèdits</b> · et falten 2 per arribar al mínim de 7</div></div>
      <ul class="gvll rv"><li>Durada mínima: <b>1 h</b> si el curs és de la mateixa institució o de l'escola de salut pública, <b>4 h</b> la resta.</li>
        <li>Jornades i sessions clíniques: només <b>acreditades</b> (Consell Català de FC o SNS), amb número de resolució.</li>
        <li>Postgraus i mestratges propis: 0,08 cr/h, màxim <b>4</b> i <b>6</b> crèdits.</li>
        <li>Idiomes (transversal): català D <b>2</b> · anglès, francès o alemany B1-B2 <b>2</b>, C1-C2 <b>3</b>.</li></ul>
      <div class="gvno rv"><b>${ic('x')} No es valoren</b> congressos, conferències, seminaris, jornades no acreditades, estades formatives, cursos per preparar un títol d'idiomes i carnets professionals.</div>`],
    ['cal', 'clock', 'Calendari', 'El procés dura gairebé un any. Aquestes són les dates clau:',
      `<div class="gvcal">${[['Abans de sol·licitar', 'Actualitzar el currículum', 'Revisa que hi tens tots els mèrits', ''], ['Desembre', 'Sol·licitud', 'Del 1 al 31', 'hi'], ['Fins al 30 de juny', 'Lliurar documentació', 'Dels mèrits PVA/PCL, en PDF', ''], ['Octubre', 'Provisional', "+10 dies d'al·legacions", ''], ['Novembre', 'Definitiva', 'Nivells resolts', '']]
        .map(([m, t, d, c], k) => `<div class="rv ${c}" style="--i:${k}"><span>${m}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>`],
    ['res', 'check', 'El resultat de cada nivell', 'A la provisional i a la definitiva, cada nivell surt amb un d\'aquests tres resultats:',
      `<div class="gvres">${[['Atorgat', 'Té els anys de serveis i la puntuació.'], ['Denegat', 'No arriba al mínim de crèdits de formació continuada o a la puntuació global mínima del nivell.'], ['Exclòs', 'No té els anys de serveis que demana el nivell, o ja té el nivell que sol·licita.']]
        .map(([r, d], k) => `<div class="rv" style="--i:${k}">${resPill(r)}<small>${d}</small></div>`).join('')}</div>`]];
  app.innerHTML = `<div id="gvpage"><div class="gvprog"><i></i></div>
  <section class="gvhero"><div><span class="beye">Documents relacionats</span><h1>Guia informativa de la carrera professional</h1>
    <p>Tot el que has de saber per demanar un nivell, explicat de manera visual. Fes scroll per anar-ho descobrint.</p>
    <div class="gvhb"><a class="btn" href="#/carrera">← Tornar a Carrera professional</a></div></div>
    <div class="gvhi"><span class="gvhic">${ic('award')}</span><small>6 apartats · 2 minuts</small></div><a class="gvdown" href="#gv-pas" onclick="event.preventDefault();$('#gv-pas').scrollIntoView({behavior:'smooth'})">↓</a></section>
  <div class="gvwrap"><nav class="gvnav">${S.map(([id, i, t], k) => `<a href="#gv-${id}" data-s="${id}" onclick="event.preventDefault();$('#gv-${id}').scrollIntoView({behavior:'smooth',block:'start'})"><span>${k + 1}</span>${t}</a>`).join('')}</nav>
    <div class="gvsecs">${S.map(([id, i, t, intro, html], k) => `<section class="gvs" id="gv-${id}"><div class="gvsh rv"><span class="gvsi">${ic(i)}</span><span class="gvsn">${String(k + 1).padStart(2, '0')}</span><h2>${t}</h2></div><p class="rv">${intro}</p>${html}</section>`).join('')}
      <section class="gvfi rv"><h2>Ja ho tens clar?</h2><p>Comença pel primer pas. A la portada de Carrera professional sempre veuràs què et toca fer.</p>
        <div class="gvhb"><a class="btn orange" href="#/curriculum/fc">${ic('edit')} Anar al currículum</a><a class="btn" href="#/carrera">Veure què em toca</a></div>
        <p class="hint">Resum orientatiu de la guia informativa de carrera professional. Consulta sempre la guia oficial vigent.</p></section></div></div></div>`;
  const hd = document.querySelector('.header'); if (hd && getComputedStyle(hd).position === 'sticky') $('#gvpage').style.setProperty('--hh', hd.offsetHeight + 'px'); else $('#gvpage').style.setProperty('--hh', '0px');
  // Revelació en fer scroll, comptadors i índex actiu
  const conta = el => { const n = parseFloat(el.dataset.n), dec = String(el.dataset.n).includes('.') ? 2 : 0, t0 = performance.now();
    const pas = t => { const k = Math.min(1, (t - t0) / 900), v = n * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(dec).replace('.', ','); if (k < 1) requestAnimationFrame(pas); }; requestAnimationFrame(pas); };
  const mostra = el => { if (el.classList.contains('vist')) return; el.classList.add('vist'); el.querySelectorAll('.gvcount').forEach(conta); io.unobserve(el); };
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && mostra(e.target)), { threshold: .18 });
  app.querySelectorAll('.rv').forEach(el => io.observe(el));
  const secs = [...app.querySelectorAll('.gvs')], links = [...app.querySelectorAll('.gvnav a')];
  const onScroll = () => {
    if (!document.getElementById('gvpage')) return removeEventListener('scroll', onScroll);
    const h = document.documentElement, pc = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    app.querySelectorAll('.rv:not(.vist)').forEach(el => el.getBoundingClientRect().top < innerHeight * .85 && mostra(el)); // per si es fa un salt ràpid
    app.querySelector('.gvprog i').style.width = (pc * 100).toFixed(1) + '%';
    let act = secs[0].id; for (const x of secs) if (x.getBoundingClientRect().top < innerHeight * .4) act = x.id;
    links.forEach(a => a.classList.toggle('on', 'gv-' + a.dataset.s === act));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}

function cpExpedient(app, titol) {
  const a = CP.actual, f = (k, v) => `<div><span>${k}</span><b>${esc(v || '—')}</b></div>`, d = v => v ? fmtD(v) : '—';
  app.innerHTML = `<h1 class="page-title">${titol}</h1>
  <h2 class="sec" style="font-weight:600;margin-top:22px">Dades personals</h2>
  <div class="infogrid c3">${f('NIF', ME.dni)}${f('Nom complet', (ME.cognom1 + ' ' + ME.cognom2).trim().toUpperCase() + ', ' + ME.nom.toUpperCase())}</div>
  <h2 class="sec" style="font-weight:600;margin-top:22px">Dades administratives actuals</h2>
  <div class="infogrid c3">${f('Vinculació', a.vinculacio)}${f('Especificació del vincle', a.especificacio)}<div></div>
    ${f('Tipus vinculació', a.tipus)}${f("Data d'inici del vincle", d(a.iniciVincle))}${f("Data d'acabament del vincle", d(a.fiVincle))}
    ${f('Administració', a.administracio)}${f('Cos o escala/categoria', a.categoria)}${f('Grup', a.grup)}</div>
  <div class="infogrid c3 sep">${f('Darrera situació administrativa', a.situacio)}${f("Data d'inici", d(a.iniciSituacio))}${f("Data d'acabament", d(a.fiSituacio))}</div>
  <div class="infogrid c3 sep">${f('Lloc de treball', a.lloc)}${f('Titulació', a.titulacio)}${f("Forma d'ocupació", a.forma)}
    ${f("Data d'inici de l'ocupació", d(a.iniciOcupacio))}${f("Data d'acabament de l'ocupació", d(a.fiOcupacio))}</div>
  <h2 class="sec" style="font-weight:600;margin-top:26px">Històric de vinculacions</h2>
  <div class="note" style="margin-bottom:12px">${ic('info')}<div>Els serveis prestats en altres comunitats autònomes s'han d'informar perquè es comptabilitzin en el càlcul de serveis prestats.</div></div>
  <div class="tablewrap"><table><thead><tr><th>Vinculació</th><th>Categoria professional</th><th>Data inici</th><th>Data fi</th><th>Grup</th></tr></thead><tbody>
  ${CP.vinculacions.map(v => `<tr><td><a href="javascript:veureVinc(${v.id})">${esc(v.vinculacio)}</a></td><td>${esc(v.categoria)}</td><td class="code">${fmtD(v.ini)}</td><td class="code">${v.fi ? fmtD(v.fi) : '<span class="pill e-C"><i></i>Vigent</span>'}</td><td>${esc(v.grup)}</td></tr>`).join('')}
  </tbody></table></div>
  <div class="foot"><span>Mostrats: 1 - ${CP.vinculacions.length} / Total reg.: ${CP.vinculacions.length}</span></div>${sortir()}`;
}
function veureVinc(id) {
  const v = CP.vinculacions.find(x => x.id === id);
  openModal(`<div class="mh"><h3>${esc(v.vinculacio)}</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div><div class="mb"><dl class="kv">
  <dt>Tipus</dt><dd>${esc(v.tipus)}</dd><dt>Categoria</dt><dd>${esc(v.categoria)}</dd><dt>Grup</dt><dd>${esc(v.grup)}</dd><dt>Centre</dt><dd>${esc(v.centre)}</dd>
  <dt>Període</dt><dd>${fmtD(v.ini)} – ${v.fi ? fmtD(v.fi) : 'actualitat'}</dd><dt>Jornada</dt><dd>${v.jornada} %</dd><dt>Dies computats</dt><dd>${CARRERA.diesTram(v)}</dd></dl></div>
  <div class="mf"><button class="btn primary" onclick="closeModal()">Tancar</button></div>`);
}

function cpAlta(app, titol) {
  const oberta = CP.campanyes.find(c => c.oberta);
  const existent = oberta && CP.sollicituds.find(s => s.campanya === oberta.id && s.estat !== 'REN');
  const grupDef = CP.info.grupProfessional, catDef = CP.info.categoria;
  app.innerHTML = `<h1 class="page-title">${titol}</h1>${bannerCampanya()}<div style="margin-top:22px">${infoProf()}</div>
  <h2 class="sec" style="font-weight:600;margin-top:26px">Sol·licitud</h2>
  ${existent ? `<div class="alert ok" style="display:flex;gap:12px;align-items:center"><span style="flex:1">Ja tens registrada la sol·licitud <b>${existent.id}</b> a la ${esc(oberta.nom)} (${CARRERA.ESTATS_SOL[existent.estat].toLowerCase()}).</span><a class="btn sm" href="#/carrera/estat">Veure l'estat</a></div>` : ''}
  <form id="fs" ${existent || !oberta ? 'class="lock"' : ''} novalidate>
    <div class="field"><label class="l">El sistema assigna per defecte la campanya que et correspon</label>
      <select class="in" name="campanya">${CP.campanyes.map(c => `<option value="${c.id}" ${c.oberta ? 'selected' : ''} ${c.oberta ? '' : 'disabled'}>${esc(c.nom)}${c.oberta ? '' : ' (tancada)'}</option>`).join('')}</select></div>
    <div class="note" style="margin-bottom:16px">${ic('info')}<div>Si el sistema no t'assigna cap campanya és que no compleixes els requisits per participar en les campanyes actuals. Tot i que no et correspongui, pots consultar altres campanyes al desplegable.</div></div>
    <p class="hint" style="margin:0 0 4px">Informació de la campanya:</p><p style="margin:0 0 16px;font-style:italic;color:var(--navy)" id="campInfo">${esc(oberta ? oberta.info : '')}</p>
    <div class="grid2">
      <div class="field"><label class="l">Grup professional sol·licitat</label><select class="in" name="grup">${Object.keys(CP.grups).map(g => `<option ${g === grupDef ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></div>
      <div class="field"><label class="l">Categories professionals</label><select class="in" name="categoria"></select></div>
    </div>
    <label class="chkline"><input type="checkbox" name="promocioInterna"> Actualment estic desenvolupant funcions en promoció interna temporal i vull sol·licitar la carrera professional en la categoria en què desenvolupo aquestes funcions.</label>
    <label class="l" style="margin-top:18px">Nivells <span class="req">*</span></label>
    <div class="nivells">${CP.nivellsReq.map(n => { const c = CARRERA.compleix(CP, n.n); return `<label class="chkline"><input type="checkbox" name="nivell" value="${n.n}"><span><b>Nivell ${n.n}</b> · Requisits: ${esc(n.text)}<br><span class="pill ${c.ok ? 'e-C' : 'e-DUP'}" style="margin-top:4px"><i></i>${c.ok ? 'Compleixes els requisits' : 'No compleixes: ' + esc(c.motius.join('; '))}</span></span></label>`; }).join('')}</div>
    <h2 class="sec" style="font-weight:600;margin-top:24px">Correu electrònic</h2>
    <div class="field" style="max-width:420px"><label class="l">Adreça de correu electrònic <span class="req">*</span></label><input class="in" type="email" name="email" value="${esc(ME.email)}"></div>
    <h2 class="sec" style="font-weight:600;margin-top:24px">Només per als alliberats sindicals totals o amb 15 hores mensuals o més de crèdit sindical</h2>
    <label class="chkline"><input type="checkbox" name="alliberat4"> Alliberat sindical total durant quatre o més anys.</label>
    <label class="chkline"><input type="checkbox" name="alliberatParcial"> Alliberat sindical total durant menys de quatre anys o bé alliberat parcial amb un mínim de crèdit sindical de 15 hores mensuals.</label>
    <div class="note" style="margin-top:22px">${ic('info')}<div>Per finalitzar l'alta, prem <b>Registrar la sol·licitud i imprimir</b>. En registrar-la, s'hi <b>abocaran automàticament tots els mèrits</b> que tinguis al currículum. Si vols introduir o modificar algun mèrit, fes-ho <b>abans</b> de registrar la sol·licitud.</div></div>
    <div class="actions" style="justify-content:center;flex-wrap:wrap">
      <a class="btn" href="#/curriculum/fc">${ic('edit')} Consultar i/o afegir mèrits</a>
      <button class="btn orange" id="reg">${ic('print')} Registrar la sol·licitud i imprimir</button>
      <a class="btn" href="#/carrera">${ic('x')} Cancel·lar</a>
    </div>
  </form>`;
  const f = $('#fs'), cat = f.categoria;
  const ompleCat = () => { cat.innerHTML = CP.grups[f.grup.value].map(c => `<option ${c === catDef ? 'selected' : ''}>${esc(c)}</option>`).join(''); };
  f.grup.onchange = ompleCat; ompleCat();
  f.campanya.onchange = () => { $('#campInfo').textContent = CP.campanyes.find(c => c.id === f.campanya.value).info; };
  f.alliberat4.onchange = () => { if (f.alliberat4.checked) f.alliberatParcial.checked = false; };
  f.alliberatParcial.onchange = () => { if (f.alliberatParcial.checked) f.alliberat4.checked = false; };
  f.onsubmit = async e => {
    e.preventDefault();
    const nivells = [...f.querySelectorAll('input[name=nivell]:checked')].map(x => +x.value);
    if (!nivells.length) return showErr(f, 'Cal marcar almenys un nivell.');
    if (!f.email.value.trim()) return showErr(f, 'Cal indicar una adreça de correu electrònic.');
    if (!(await confirma({ t: 'Registrar la sol·licitud', m: `Vols registrar la sol·licitud dels nivells <b>${nivells.join(', ')}</b>? S'hi abocaran els mèrits que tens ara al currículum.`, ok: 'Registrar', icona: 'check' }))) return;
    busy($('#reg'), async () => {
      try {
        const s = await api('/api/carrera/sollicituds', { method: 'POST', body: { campanya: f.campanya.value, grup: f.grup.value, categoria: f.categoria.value, nivells, promocioInterna: f.promocioInterna.checked, email: f.email.value, alliberat4: f.alliberat4.checked, alliberatParcial: f.alliberatParcial.checked } });
        toast('Sol·licitud registrada: ' + s.id); location.hash = '#/carrera/estat';
      } catch (er) { showErr(f, er.message); }
    });
  };
}

async function justificant(id) {
  if (!CP) CP = await api('/api/carrera');
  const s = CP.sollicituds.find(x => x.id === id); if (!s) return;
  const am = s.merits.length;
  openModal(`<div class="mh"><h3>Justificant de sol·licitud · ${s.id}</h3>${solEstat(s.estat)}<button class="ibtn noprint" onclick="closeModal()">${ic('x')}</button></div>
  <div class="mb" id="just">
    <p class="hint" style="margin-top:0">Document d'exemple sense validesa · registrat el ${fmtDT(s.data)}</p>
    <dl class="kv">
      <dt>Sol·licitant</dt><dd>${esc((ME.cognom1 + ' ' + ME.cognom2).trim().toUpperCase() + ', ' + ME.nom.toUpperCase())} · NIF ${esc(ME.dni)}</dd>
      <dt>Campanya</dt><dd>${esc(s.campanyaNom)}</dd><dt>Grup professional</dt><dd>${esc(s.grup)}</dd><dt>Categoria</dt><dd>${esc(s.categoria)}</dd>
      <dt>Nivells sol·licitats</dt><dd>${s.nivells.map(n => 'Nivell ' + n).join(', ')}</dd>
      <dt>Promoció interna</dt><dd>${s.promocioInterna ? 'Sí' : 'No'}</dd>
      <dt>Alliberat sindical</dt><dd>${s.alliberat4 ? 'Total, 4 anys o més' : s.alliberatParcial ? 'Menys de 4 anys o parcial (≥15 h/mes)' : 'No'}</dd>
      <dt>Correu electrònic</dt><dd>${esc(s.email)}</dd>
      <dt>Serveis prestats</dt><dd>${durada(s.serveis)} (${s.serveis.dies} dies)</dd>
      <dt>Mèrits abocats</dt><dd>${am} mèrit${am === 1 ? '' : 's'} del currículum</dd>
      ${s.estat === 'REN' ? `<dt>Renúncia</dt><dd>${esc(s.dataRenuncia)}</dd>` : ''}${s.estat === 'PROV' ? `<dt>Resolució provisional</dt><dd>${fmtD(s.dataProvisional)}</dd>` : ''}${s.estat === 'RES' ? `<dt>Resolució definitiva</dt><dd>${fmtD(s.dataResolucio)} · consulta-la a Nivells resolts</dd>` : ''}
    </dl>
    ${am ? `<h2 class="sec" style="font-size:14px;margin-top:18px">Mèrits abocats</h2><table><tbody>${s.merits.map(m => `<tr><td class="code" style="width:90px">${m.codi}</td><td>${esc(m.nom)}</td><td>${m.hores ? m.hores + ' h' : ''}</td><td>${estatPill(m.estat)}</td></tr>`).join('')}</tbody></table>` : ''}
  </div>
  <div class="mf noprint"><button class="btn" onclick="closeModal()">Tancar</button><button class="btn primary" onclick="imprimeixModal()">${ic('print')} Imprimir</button></div>`);
}
function imprimeixModal() {
  const w = window.open('', '_blank');
  if (!w) return window.print();
  w.document.write(`<html><head><title>Justificant</title><style>body{font-family:Inter,system-ui,sans-serif;padding:30px;color:#1d2939}dl{display:grid;grid-template-columns:180px 1fr;gap:8px}dt{color:#5d6b7e}dd{margin:0}table{width:100%;border-collapse:collapse}td{border-top:1px solid #ddd;padding:6px}.pill{font-size:12px;font-weight:700}</style></head><body><h2>${$('#modal .mh h3').textContent}</h2>${$('#just').innerHTML}</body></html>`);
  w.document.close(); w.focus(); w.print();
}

function cpHistoric(app, titol) {
  const l = CP.sollicituds;
  app.innerHTML = `<h1 class="page-title">${titol}</h1><div style="margin-top:22px">${infoProf()}</div>
  <h2 class="sec" style="font-weight:600;margin-top:26px">Sol·licituds fetes</h2>
  ${l.length ? `<div class="tablewrap"><table><thead><tr><th>Identificador</th><th>Campanya</th><th>Grup professional</th><th>Nivells</th><th>Data registre</th><th>Estat</th><th></th></tr></thead><tbody>
  ${l.map(s => `<tr><td class="code"><a href="javascript:justificant('${s.id}')">${s.id}</a></td><td>${esc(s.campanyaNom)}</td><td>${esc(s.grup)}<div class="sub">${esc(s.categoria)}</div></td><td>${s.nivells.join(', ')}</td><td class="code">${fmtD(s.data.slice(0, 10))}</td><td>${solEstat(s.estat)}</td>
    <td style="white-space:nowrap;text-align:right"><button class="btn sm" onclick="justificant('${s.id}')">${ic('zoom')} Veure</button>
    <a class="btn sm" href="#/carrera/estat/${s.id}">${ic('clock')} Seguiment</a>
    <button class="btn sm" style="color:var(--bad)" title="Esborra la sol·licitud per tornar-la a fer" onclick="eliminaSol('${s.id}')">${ic('trash')} Eliminar</button></td></tr>`).join('')}
  </tbody></table></div><div class="foot"><span>Mostrats: 1 - ${l.length} / Total reg.: ${l.length}</span></div>`
  : `<div class="tablewrap"><div class="empty"><b>Sense dades</b>Encara no has fet cap sol·licitud.<br><br><a class="btn orange" href="#/carrera/alta">${ic('plus')} Alta sol·licitud</a></div></div>`}
  <div class="note" style="margin-top:18px">${ic('info')}<div><b>Llegenda:</b> ${solEstat('REG')} · ${solEstat('PROV')} · ${solEstat('RES')} (consulta-la a <a href="#/carrera/nivells">Nivells resolts</a>) · ${solEstat('REN')}</div></div>${sortir()}`;
}
async function eliminaNivell(i) {
  const n = CP.nivells[i]; if (!n) return;
  if (!(await confirma({ t: 'Eliminar el nivell resolt', m: `S'esborrarà el <b>nivell ${n.nivell}</b> (${esc(n.estat)}) de la ${esc(n.campanya)}.<br><small class="hint">Només existeix en aquest prototip, per fer proves.</small>`, ok: 'Eliminar', perill: true }))) return;
  try { await api(`/api/carrera/nivells/${i}`, { method: 'DELETE' }); toast('Nivell eliminat'); vCarrera('nivells'); } catch (er) { toast(er.message); }
}
async function eliminaSol(id) {
  if (!(await confirma({ t: 'Eliminar la sol·licitud', m: `S'esborrarà la sol·licitud <b>${id}</b> i els nivells que se'n deriven, i podràs tornar a fer tot el procés des del principi.<br><small class="hint">Només existeix en aquest prototip, per fer proves.</small>`, ok: 'Eliminar', perill: true }))) return;
  try { await api(`/api/carrera/sollicituds/${id}`, { method: 'DELETE' }); toast('Sol·licitud eliminada'); vCarrera('historic'); } catch (er) { toast(er.message); }
}
async function resoldre(id) {
  try { const s = await api(`/api/carrera/sollicituds/${id}/resoldre`, { method: 'POST' }); toast(s.estat === 'PROV' ? 'Simulat: resolució provisional publicada' : 'Simulat: resolució definitiva publicada'); vCarrera('estat'); } catch (er) { toast(er.message); }
}
async function renunciar(id) {
  if (!(await confirma({ t: 'Renunciar a la sol·licitud', m: `Vols renunciar a la sol·licitud <b>${id}</b>? No es pot desfer.`, ok: 'Renunciar', perill: true }))) return;
  try { await api(`/api/carrera/sollicituds/${id}/renuncia`, { method: 'POST' }); toast('Has renunciat a la sol·licitud'); vCarrera(location.hash.includes('/estat') ? 'estat' : 'historic'); } catch (er) { toast(er.message); }
}

/* ---- Mèrits valorats i al·legacions ---- */
const f2 = n => (Number(n) || 0).toFixed(2);
function blocMerits(s) {
  if (s.estat === 'PROV') {
    const ms = s.meritsProv || s.merits || [], cat = s.categoria, P = CARRERA.puntua(ms, cat), vs = ms.map(m => ({ m, v: CARRERA.valora(m, cat) }));
    const fc = vs.filter(x => x.m.apartat === 'fc' && x.m.tipus === 'Formació continuada'), ok = fc.filter(x => x.v.ok).length;
    return `<section class="alg"><div class="algh"><div><h3>${ic('clip')} Mèrits valorats a la provisional</h3>
      <p>S'han vinculat els mèrits del teu currículum tal com estaven el ${fmtD(s.dataProvisional)}. De <b>${fc.length}</b> ${fc.length === 1 ? 'activitat' : 'activitats'} de formació continuada, <b>${ok}</b> ${ok === 1 ? 'puntua' : 'puntuen'}. Només compten les validades (estat C), amb els mateixos criteris que la calculadora de formació continuada.</p>
      <div class="algk"><span>Específica <b>${f2(P.esp)}</b></span><span>Transversal <b>${f2(P.tr)}</b>${P.tr > 10 ? ' <small>(compten 10)</small>' : ''}</span><span class="${P.arribaMinim ? 'up' : 'down'}">${P.arribaMinim ? '✓ Arriba' : '✗ No arriba'} al mínim de ${P.minim}</span></div></div>
      <div class="algp"><span>Crèdits FC provisional</span><b>${f2(P.total)}</b></div></div>
      ${fc.length ? `<details class="algd"><summary>Veure el càlcul de cada activitat (${fc.length})</summary><ul class="algl">${fc.map(({ m, v }) => `<li><span class="algn">${esc(m.nom || 'Mèrit ' + m.codi)}<small class="${v.ok ? '' : 'down'}">${esc(v.ok ? v.calc : v.motiu)}</small></span><span class="alge">${estatPill(m.estat)}</span><b class="${v.ok ? 'up' : ''}">${v.ok ? f2(v.cr) : '<span class="hint">0.00</span>'}</b></li>`).join('')}</ul></details>` : ''}
      <div id="algviu"></div>
      <div class="algtip">${ic('info')}<span><b>Al·legacions:</b> si corregeixes una activitat al <a href="#/curriculum">currículum</a> (per exemple, passa a validada C o hi afegeixes les dades que falten) o n'hi afegeixes de noves, a la resolució definitiva es tornaran a valorar. Només puntuen les activitats en estat C.</span></div></section>`;
  }
  if (s.estat === 'RES' && s.puntsDef != null) {
    const dif = Math.round((s.puntsDef - s.puntsProv) * 100) / 100, al = s.alegacions || [];
    return `<section class="alg"><div class="algh"><div><h3>${ic('clip')} Al·legacions i puntuació definitiva</h3>
      <p>${al.length ? `Respecte a la provisional han canviat <b>${al.length}</b> ${al.length === 1 ? 'mèrit' : 'mèrits'}.` : 'No hi ha hagut canvis en els mèrits respecte a la provisional.'}</p></div>
      <div class="algp"><span>Crèdits FC: provisional → definitiva</span><b>${f2(s.puntsProv)} → ${f2(s.puntsDef)}</b>${dif ? `<em class="${dif > 0 ? 'up' : 'down'}">${dif > 0 ? '+' : ''}${f2(dif)} crèdits</em>` : ''}</div></div>
      ${al.length ? `<ul class="algl">${al.map(x => `<li><span class="algn">${esc(x.nom || 'Mèrit ' + x.codi)}</span>
        <span class="alge">${x.abans ? estatPill(x.abans) : '<span class="hint">nou</span>'} → ${x.ara ? estatPill(x.ara) : '<span class="hint">esborrat</span>'}</span>
        <b class="${x.punts > 0 ? 'up' : x.punts < 0 ? 'down' : ''}">${x.punts > 0 ? '+' : ''}${f2(x.punts)}</b></li>`).join('')}</ul>` : ''}</section>`;
  }
  return '';
}

/* Mentre és provisional: compara amb el currículum actual i mostra les al·legacions pendents. */
async function alegacionsViu(s) {
  const el = $('#algviu'); if (!el) return;
  let ms; try { ms = (await api('/api/merits')).merits; } catch { return; }
  const abans = s.meritsProv || s.merits || [], l = CARRERA.canvisMerits(abans, ms, s.categoria), p0 = CARRERA.puntsDe(abans, s.categoria), p1 = CARRERA.puntsDe(ms, s.categoria), dif = Math.round((p1 - p0) * 100) / 100;
  if (!$('#algviu')) return;
  el.innerHTML = l.length ? `<div class="algviu"><div class="algh"><div><h4>${ic('edit')} Al·legacions pendents</h4><p>Has modificat <b>${l.length}</b> ${l.length === 1 ? 'mèrit' : 'mèrits'} des de la provisional. Es tindran en compte a la resolució definitiva.</p>
    ${p0 < 7 && p1 >= 7 ? `<p class="up" style="font-weight:700;margin-top:6px">✓ Amb aquests canvis arribaries al mínim de 7 crèdits.</p>` : p0 >= 7 && p1 < 7 ? `<p class="down" style="font-weight:700;margin-top:6px">✗ Amb aquests canvis deixaries d'arribar al mínim de 7 crèdits.</p>` : ''}</div>
    <div class="algp"><span>Crèdits FC previstos</span><b>${f2(p0)} → ${f2(p1)}</b>${dif ? `<em class="${dif > 0 ? 'up' : 'down'}">${dif > 0 ? '+' : ''}${f2(dif)} crèdits</em>` : '<em>sense canvi de crèdits</em>'}</div></div>
    <ul class="algl">${l.map(x => `<li><span class="algn">${esc(x.nom || 'Mèrit ' + x.codi)}</span><span class="alge">${x.abans ? estatPill(x.abans) : '<span class="hint">nou</span>'} → ${x.ara ? estatPill(x.ara) : '<span class="hint">esborrat</span>'}</span><b class="${x.punts > 0 ? 'up' : x.punts < 0 ? 'down' : ''}">${x.punts > 0 ? '+' : ''}${f2(x.punts)}</b></li>`).join('')}</ul></div>` : '';
}

/* ---- Estat i seguiment de la sol·licitud ---- */
function cpEstat(app, titol) {
  const id = location.hash.split('/')[3], s = (id && CP.sollicituds.find(x => x.id === id)) || solActual();
  if (!s) { app.innerHTML = `<h1 class="page-title">${titol}</h1>${bannerCampanya()}<div class="tablewrap" style="margin-top:18px"><div class="empty"><b>Encara no has fet cap sol·licitud</b>Quan la facis, aquí podràs seguir-ne l'estat fins a la resolució definitiva.</div></div>${sortir()}`; return; }
  const cal = CARRERA.calendari(s), ini = new Date(String(s.data).slice(0, 10)), fi = new Date(cal.definitiva), ara = new Date();
  const pct = s.estat === 'RES' ? 100 : s.estat === 'REN' ? 0 : Math.max(4, Math.min(96, Math.round((ara - ini) / (fi - ini) * 100)));
  const dies = Math.max(0, Math.round((fi - ara) / 864e5));
  const res = (s.estat === 'PROV' ? s.provisional : s.estat === 'RES' ? CP.nivells.filter(n => n.sollicitud === s.id) : null)?.slice().sort((a, b) => a.nivell - b.nivell);
  const titolEstat = { REG: 'La teva sol·licitud està pendent de resolució', PROV: 'Ja tens la resolució provisional', RES: 'La teva sol·licitud està resolta', REN: 'Has renunciat a aquesta sol·licitud' }[s.estat];
  const textEstat = { REG: `RRHH està revisant els requisits i els mèrits. La resolució provisional es preveu ${perAl(cal.provisional)} i la definitiva ${perAl(cal.definitiva)}.`,
    PROV: `Consulta el resultat provisional. Si no hi estàs d'acord, tens 10 dies per presentar al·legacions. La definitiva es preveu ${perAl(cal.definitiva)}.`,
    RES: 'El resultat és definitiu i ja consta a «Nivells resolts».', REN: 'Aquesta sol·licitud ja no es tramitarà.' }[s.estat];
  app.innerHTML = `<h1 class="page-title">${titol}</h1>
  ${CP.sollicituds.length > 1 ? `<div class="solsel">${CP.sollicituds.map(x => `<a href="#/carrera/estat/${x.id}" class="${x.id === s.id ? 'on' : ''}">${esc(x.id)} ${solEstat(x.estat)}</a>`).join('')}</div>` : ''}
  <section class="sthero e-${s.estat}"><div class="sthl"><span class="beye">${esc(s.campanyaNom)}</span><h2>${titolEstat}</h2><p>${textEstat}</p>
    ${s.estat === 'REG' || s.estat === 'PROV' ? `<div class="bprog"><div class="bbar2"><i style="width:${pct}%"></i></div><span>Falten uns <b>${dies} dies</b> per a la definitiva</span></div>` : ''}</div>
    <div class="sthr">${solEstat(s.estat)}<dl><dt>Sol·licitud</dt><dd>${esc(s.id)}</dd><dt>Nivells</dt><dd>${s.nivells.map(n => 'Nivell ' + n).join(', ')}</dd><dt>Categoria</dt><dd>${esc(s.categoria)}</dd></dl></div></section>
  <h2 class="sec" style="margin-top:22px">Fases de la tramitació</h2>
  ${solStepper(s)}
  ${res ? `<h2 class="sec" style="margin-top:22px">${s.estat === 'PROV' ? 'Resultat provisional' : 'Resultat: provisional i definitiu'}</h2>
    ${s.estat === 'RES' ? `<div class="stres dual">${res.map(r => { const pv = (s.provisional || []).find(x => x.nivell === r.nivell) || { estat: r.estatProv, puntuacio: r.puntuacioProv }, canvi = pv.estat && pv.estat !== r.estat;
      const col = (t, x, d) => `<div class="stcol"><span class="stlab">${t}${d ? ` · ${fmtD(d)}` : ''}</span>${x.estat ? resPill(x.estat) : '<span class="hint">—</span>'}${x.motiu ? `<small>${esc(x.motiu)}</small>` : ''}${x.puntuacio != null ? `<small>Crèdits FC: <b>${Number(x.puntuacio).toFixed(2)}</b></small>` : ''}</div>`;
      return `<div class="${CARRERA.atorgat(r.estat) ? 'ok' : r.estat === 'Exclòs' ? 'ex' : 'ko'}"><b>Nivell ${r.nivell}</b>
        <div class="stcols">${col('Provisional', pv, s.dataProvisional)}<span class="starr">${ic('arrow')}</span>${col('Definitiva', r, s.dataResolucio)}</div>
        ${canvi ? `<small class="algcv">Ha canviat per les al·legacions.</small>` : ''}</div>`; }).join('')}</div>`
    : `<div class="stres">${res.map(r => `<div class="${CARRERA.atorgat(r.estat) ? 'ok' : r.estat === 'Exclòs' ? 'ex' : 'ko'}"><b>Nivell ${r.nivell}</b>${resPill(r.estat)}${r.motiu ? `<small>${esc(r.motiu)}</small>` : ''}<small>Crèdits FC: ${Number(r.puntuacio).toFixed(2)}</small></div>`).join('')}</div>`}` : ''}
  ${blocMerits(s)}
  <div class="actions" style="flex-wrap:wrap;margin-top:22px">
    <button class="btn" onclick="justificant('${s.id}')">${ic('zoom')} Veure el justificant</button>
    ${s.estat === 'REG' || s.estat === 'PROV' ? `<button class="btn" style="color:var(--bad)" onclick="renunciar('${s.id}')">${ic('x')} Renunciar</button>` : ''}
    <span style="flex:1"></span>
    ${s.estat === 'REG' || s.estat === 'PROV' ? `<button class="btn ghost" title="Només al prototip: fa avançar la sol·licitud com ho faria RRHH" onclick="resoldre('${s.id}')">⚙ Simular ${s.estat === 'REG' ? 'resolució provisional' : 'resolució definitiva'}</button>` : ''}
  </div>
  ${s.estat === 'REG' || s.estat === 'PROV' ? `<p class="hint" style="text-align:right;margin-top:6px">El botó «Simular» només existeix en aquest prototip: a la realitat la resolució triga gairebé un any.</p>` : ''}${sortir()}`;
  if (s.estat === 'PROV') alegacionsViu(s);
}

let SP_CALC = false;
function cpServeis(app, titol) {
  const sp = CARRERA.serveisPrestats(CP.vinculacions);
  const l = CP.sollicituds;
  app.innerHTML = `<h1 class="page-title">${titol}</h1><div style="margin-top:22px">${infoProf()}</div>
  <h2 class="sec" style="font-weight:600;margin-top:26px">Càlcul de serveis prestats per al teu grup professional a data d'avui</h2>
  <div class="note warn" style="margin-bottom:12px">${ic('info')}<div>Aquest càlcul es fa d'acord amb els paràmetres de l'acord vigent de carrera professional. És orientatiu.</div></div>
  <button class="btn primary" onclick="SP_CALC=!SP_CALC;vCarrera('serveis')">${ic('clip')} ${SP_CALC ? 'Amagar el càlcul' : 'Calcular total computat'}</button>
  ${SP_CALC ? `<div class="sptotal"><div><span>Total computat</span><b>${durada(sp)}</b><small>${sp.dies} dies · ${sp.anysDecimals.toFixed(2)} anys</small></div>
    <div class="spniv">${CP.nivellsReq.map(n => `<div class="${sp.anysDecimals >= n.anys ? 'ok' : ''}"><b>Nivell ${n.n}</b><span>${n.anys} anys</span><div class="bar"><i style="width:${Math.min(100, sp.anysDecimals / n.anys * 100)}%"></i></div></div>`).join('')}</div></div>
    <div class="tablewrap" style="margin-top:14px"><table><thead><tr><th>Vinculació</th><th>Categoria</th><th>Inici</th><th>Fi</th><th style="text-align:right">Dies</th></tr></thead><tbody>
    ${CP.vinculacions.map(v => `<tr><td>${esc(v.vinculacio)}</td><td>${esc(v.categoria)}</td><td class="code">${fmtD(v.ini)}</td><td class="code">${v.fi ? fmtD(v.fi) : 'actualitat'}</td><td class="code" style="text-align:right">${CARRERA.diesTram(v)}</td></tr>`).join('')}
    <tr><td colspan="4"><b>Total (sense comptar dues vegades els períodes que se solapen)</b></td><td style="text-align:right"><b>${sp.dies}</b></td></tr></tbody></table></div>` : ''}
  <h2 class="sec" style="font-weight:600;margin-top:28px">Càlcul de serveis prestats associats a sol·licituds</h2>
  <div class="tablewrap"><table><thead><tr><th>Identificador</th><th>Nom de la campanya</th><th>Grup professional</th><th>Nivells</th><th style="text-align:right">Serveis computats</th></tr></thead><tbody>
  ${l.length ? l.map(s => `<tr><td class="code">${s.estat === 'REN' ? '<span title="Sol·licitud renunciada per part del professional" style="color:var(--bad)">●</span> ' : ''}<a href="javascript:justificant('${s.id}')">${s.id}</a></td><td>${esc(s.campanyaNom)}</td><td>${esc(s.grup)}</td><td>${s.nivells.join(', ')}</td><td class="code" style="text-align:right">${durada(s.serveis)}</td></tr>`).join('')
    : '<tr><td colspan="5" class="empty" style="padding:18px">SENSE DADES</td></tr>'}
  </tbody></table></div>
  <div class="note" style="margin-top:14px">${ic('info')}<div><b>Llegenda:</b> <span style="color:var(--bad)">●</span> Sol·licitud renunciada per part del professional.</div></div>${sortir()}`;
}

function cpNivells(app, titol) {
  const ult = CARRERA.ultimNivell(CP), l = CP.nivells;
  app.innerHTML = `<h1 class="page-title">${titol}</h1><div style="margin-top:22px">${infoProf()}</div>
  <details open class="sect"><summary>Últim nivell assolit</summary>
    <div class="infogrid c3 boxes"><div><span>Últim nivell assolit</span><b>${ult ? ult.nivell : 0}</b></div><div><span>Campanya</span><b>${ult ? esc(ult.campanya) : '-'}</b></div><div><span>Grup professional</span><b>${ult ? esc(ult.grup) : '-'}</b></div></div></details>
  <details open class="sect"><summary>Nivells resolts</summary>
    <div class="tablewrap"><table><thead><tr><th>Campanya</th><th>Grup professional</th><th>Nivell</th><th>Estat resolució</th><th>Data resolució</th><th>Homologació</th><th style="text-align:right">Puntuació</th><th></th></tr></thead><tbody>
    ${l.length ? l.map((n, i) => `<tr><td>${esc(n.campanya)}<div class="sub">${esc(n.sollicitud)}</div></td><td>${esc(n.grup)}</td><td><b>${n.nivell}</b></td><td>${resPill(n.estat)}${n.motiu ? `<div class="sub">${esc(n.motiu)}</div>` : ''}</td><td class="code">${fmtD(n.data)}</td><td>${n.homologacio}</td><td class="code" style="text-align:right">${Number(n.puntuacio).toFixed(2)}</td>
      <td style="text-align:right"><button class="btn sm" style="color:var(--bad)" title="Esborra aquest nivell resolt" onclick="eliminaNivell(${i})">${ic('trash')} Eliminar</button></td></tr>`).join('')
      : '<tr><td colspan="8" class="empty" style="padding:18px">SENSE DADES</td></tr>'}
    </tbody></table></div></details>${sortir()}`;
}

/* =================== Selecció temporal (borsa de treball) =================== */
let BS = null, BT = { tab: 'sollicitud', sub: 'gerencia' }, BSEL = new Set();
const BTABS = { personals: 'Dades personals', sollicitud: 'Dades sol·licitud', preferencies: 'Les meves preferències', consultes: 'Consultes', cita: 'Cita prèvia' };
const BSUBS = { sollicitud: { gerencia: 'Gerència territorial', categoria: 'Categoria', estat: 'Activar/Desactivar sol·licitud' }, preferencies: { centres: 'Centre de treball', disponibilitat: 'Disponibilitat' }, cita: { meves: 'Les meves cites', nova: 'Demanar cita' } };
const borsaMenu = () => [['Inici', '#/inici'], ['Candidats', '', true, [{ t: 'La meva sol·licitud', h: '#/borsa/sollicitud' }]],
  ['Ajuda', '', false, [{ t: "Ajuda d'aquesta pantalla", h: 'javascript:ajudaBorsa()' }, { t: 'Requisits de les categories', h: 'javascript:requisitsCat()' }]]];
async function desaBorsa(seccio, dades, msg) {
  BS = await api('/api/borsa', { method: 'PUT', body: { seccio, dades } });
  if (msg) toast(msg);
  return BS;
}
const trash = fn => `<button class="ibtn" style="color:var(--bad)" title="Treure" onclick="${fn}">${ic('trash')}</button>`;
const taulaB = (caps, files, buit = "No s'ha trobat cap element") => `<div class="tablewrap"><table><thead><tr><th style="width:44px"></th>${caps.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>
  ${files.length ? files.join('') : `<tr><td colspan="${caps.length + 1}" class="empty" style="padding:18px">${buit}</td></tr>`}</tbody></table></div>
  <div class="foot"><span>Mostrats: ${files.length ? 1 : 0} - ${files.length} / Total reg.: ${files.length}</span></div>`;

async function vBorsa(tab, sub) {
  if (!BTABS[tab]) tab = 'sollicitud';
  if (BSUBS[tab] && !BSUBS[tab][sub]) sub = Object.keys(BSUBS[tab])[0];
  BT = { tab, sub };
  header('Selecció temporal', borsaMenu(), 'Candidats › La meva sol·licitud');
  const [bs, mr] = await Promise.all([api('/api/borsa'), api('/api/merits').catch(() => ({ merits: [] }))]);
  BS = bs;
  const subs = BSUBS[tab];
  $('#app').innerHTML = `${borsaGuia(mr.merits || [])}
  <div class="bgrow"><h2 class="bgest">${ic('edit')} Gestiona la teva sol·licitud</h2><span class="sp"></span><button class="btn sm ghost noprint" onclick="ajudaBorsa()">${ic('info')} Ajuda</button><button class="btn sm ghost noprint" onclick="imprimeixBorsa()">${ic('print')} Imprimir</button></div>
  <div class="btabs">${Object.entries(BTABS).map(([k, v]) => `<a href="#/borsa/${k}" class="${k === tab ? 'on' : ''}">${ic({ personals: 'user', sollicitud: 'clip', preferencies: 'map', consultes: 'search', cita: 'clock' }[k])}<span>${v}</span></a>`).join('')}</div>
  ${subs ? `<nav class="tabs" style="margin-bottom:18px">${Object.entries(subs).map(([k, v]) => `<a href="#/borsa/${tab}/${k}" class="${k === sub ? 'on' : ''}">${v}${k === 'estat' ? `<span class="c" style="${BS.activa ? 'background:var(--ok);border-color:var(--ok);color:#fff' : ''}">${BS.activa ? 'Activa' : 'Inactiva'}</span>` : ''}</a>`).join('')}</nav>` : ''}
  <div id="bbody"></div>
`;
  const fn = { personals: bPersonals, gerencia: bGerencia, categoria: bCategoria, estat: bEstat, centres: bCentres, disponibilitat: bDisp, consultes: bConsultes, meves: citaMeves, nova: citaNova }[subs ? sub : tab];
  await fn($('#bbody'));
}

/* ---- Guia d'alta a la borsa: passos i estat ---- */
function borsaGuia(merits) {
  const p = BS.personals || {}, h = location.hash;
  const acad = merits.filter(m => m.apartat === 'acad' && m.estat !== 'DUP'), titol = acad.length > 0, senseDoc = titol && acad.every(m => m.estat === 'AII');
  const passos = [
    ['acad', 'Afegeix el títol oficial', senseDoc ? '⚠️ Ja hi ha el títol, però <b>falta adjuntar el document</b> acreditatiu (ara està en estat AII).' : 'Ves a <b>Gestió de currículum › Dades acadèmiques</b> i introdueix la teva titulació oficial.', '#/curriculum/acad', titol, 'Anar al currículum'],
    ['user', 'Completa les dades personals', 'Domicili i telèfon de contacte, perquè et puguin trucar.', '#/borsa/personals', !!(p.via && p.cp && p.tel1 && p.poblacio), 'Completar dades'],
    ['map', 'Tria una gerència', 'Selecciona com a mínim <b>una gerència territorial</b> i el centre on vols treballar.', '#/borsa/sollicitud/gerencia', BS.gerencies.length > 0, 'Triar gerència'],
    ['briefcase', 'Tria una categoria', 'Afegeix com a mínim <b>una categoria</b> professional per a la qual compleixis els requisits.', '#/borsa/sollicitud/categoria', BS.categories.length > 0, 'Triar categoria'],
    ['check', 'Activa la sol·licitud', 'Registra-la i activa-la. A partir d\'aquí ja pots <b>rebre ofertes de feina</b>.', '#/borsa/sollicitud/estat', !!BS.activa, 'Activar ara']];
  const fets = passos.filter(x => x[4]).length, seg = passos.findIndex(x => !x[4]);
  const pct = Math.round(fets / passos.length * 100);
  const hero = BS.activa
    ? `<div class="bhero ok"><div class="bhl"><span class="beye">Selecció temporal · Borsa de treball</span><h1>Ja formes part de la borsa! 🎉</h1><p>La teva sol·licitud està <b>activa</b>: quan hi hagi una oferta que encaixi amb tu, et trucaran al telèfon de contacte.</p>${BS.registre ? `<p class="breg">${ic('idcard')} Registre <b>${esc(BS.registre.numero)}</b> · ${fmtD(BS.registre.data)}</p>` : ''}</div>
       <div class="bhr"><div class="bst on"><i></i>Sol·licitud activa</div><a class="btn" href="#/borsa/consultes">${ic('search')} Consultar la meva posició</a></div></div>`
    : `<div class="bhero"><div class="bhl"><span class="beye">Selecció temporal · Borsa de treball</span><h1>Vols treballar amb nosaltres?</h1><p>Inscriu-te a la borsa de treball en <b>5 passos senzills</b>. Quan la sol·licitud estigui activa, rebràs ofertes de feina temporal.</p>
         <div class="bprog"><div class="bbar2"><i style="width:${pct}%"></i></div><span><b>${fets} de ${passos.length}</b> passos fets</span></div></div>
       <div class="bhr"><div class="bst"><i></i>${BS.registre ? 'Sol·licitud desactivada' : 'Encara no inscrit/a'}</div>
         <div class="bnext"><small>Següent pas</small><b>${seg + 1}. ${passos[seg][1]}</b>${seg === 4 ? `<button class="btn orange" onclick="activaBorsa(this)">${ic('check')} Activar ara</button>` : `<a class="btn orange" href="${passos[seg][3]}">${passos[seg][5]} ${ic('arrow')}</a>`}</div></div></div>`;
  const pas = (x, i) => { let st = x[4] ? 'done' : i === seg ? 'next' : '', aqui = h === x[3] || (x[3] === '#/borsa/sollicitud/gerencia' && h === '#/borsa');
    if (i === 0 && senseDoc) st += ' warn';
    return `<li class="bpas ${st} ${aqui ? 'aqui' : ''}"><a href="${x[3]}"${i === 4 && i === seg ? ' onclick="event.preventDefault();activaBorsa(this)"' : ''}><span class="bnum">${x[4] ? ic('check') : i + 1}</span><span class="btx"><b>${x[1]}</b><small>${x[2]}</small></span>
      <span class="bgo">${x[4] ? 'Fet' : i === seg ? x[5] + ' →' : 'Anar-hi →'}</span></a></li>`; };
  return `${hero}${BS.activa ? `<details class="bguia"><summary>Veure els passos d'inscripció</summary><ol class="bpassos">${passos.map(pas).join('')}</ol></details>` : `<ol class="bpassos">${passos.map(pas).join('')}</ol>`}`;
}

async function activaBorsa(btn) {
  busy(btn, async () => {
    try { BS = await api('/api/borsa/estat', { method: 'POST', body: { accio: 'activar' } }); toast('Sol·licitud activada! Ja pots rebre ofertes'); vBorsa(BT.tab, BT.sub); scrollTo({ top: 0, behavior: 'smooth' }); }
    catch (er) { toast(er.message); }
  });
}
/* ---- Dades personals ---- */
function bPersonals(el) {
  const p = BS.personals, u = ME, v = k => esc(p[k] ?? '');
  const ro = (l, val, b) => `<div class="field"><label class="l" style="${b ? '' : 'font-weight:500'}">${l}</label><input class="in" readonly value="${esc(val)}"></div>`;
  const inp = (l, k, b, x = '') => `<div class="field"><label class="l" style="${b ? '' : 'font-weight:500'}">${l}${b ? ' <span class="req">*</span>' : ''}</label><input class="in" name="${k}" value="${v(k)}" ${x}></div>`;
  const sel = (l, k, opts, b) => `<div class="field"><label class="l">${l}${b ? ' <span class="req">*</span>' : ''}</label><select class="in" name="${k}">${opts.map(o => `<option ${o === p[k] ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;
  el.innerHTML = `<div class="note" style="margin-bottom:16px">${ic('info')}<div>Els camps marcats amb <span class="req">*</span> són obligatoris. El nom, els cognoms, el document, el sexe i la data de naixement es canvien a <a href="#/dades">Dades personals</a> del portal.</div></div>
  <form data-desa novalidate>
    <details open class="sect"><summary>Dades bàsiques</summary><div class="grid3">
      ${ro('Nom', u.nom, 1)}${ro('Cognom 1', u.cognom1, 1)}${ro('Cognom 2', u.cognom2 || '')}
      ${ro('Tipus de document', /^[XYZ]/.test(u.dni) ? 'NIE' : 'DNI (NIF)', 1)}${ro('DNI/NIE', u.dni, 1)}${ro('País emissor', 'Espanya')}
      ${ro('Sexe', u.sexe, 1)}${ro('Data de naixement', fmtD(u.data_naixement), 1)}<div></div>
      ${inp('Nacionalitat', 'nacionalitat')}${inp('Número de la Seguretat Social', 'nss', 0, 'maxlength="12" inputmode="numeric" placeholder="12 xifres"')}</div></details>
    <details open class="sect"><summary>Domicili</summary>
      <div class="grid3">${sel('Tipus de via', 'tipusVia', BORSA.VIES, 1)}<div class="field span2"><label class="l">Adreça <span class="req">*</span></label><input class="in" name="via" value="${v('via')}" placeholder="Nom del carrer"></div></div>
      <div class="grid5">${inp('Número', 'numero')}${inp('Bloc', 'bloc')}${inp('Escala', 'escala')}${inp('Pis', 'pis')}${inp('Porta', 'porta')}</div>
      <div class="grid3">${sel('Província', 'provincia', BORSA.PROVINCIES, 1)}${inp('Població', 'poblacio', 1, 'list="munis"')}${inp('CP', 'cp', 1, 'maxlength="5" inputmode="numeric"')}</div>
      <datalist id="munis">${MUNICIPIS.map(m => `<option>${esc(m)}</option>`).join('')}</datalist></details>
    <details open class="sect"><summary>Dades de contacte</summary><div class="grid3">${inp('Telèfon de contacte', 'tel1', 1, 'type="tel"')}${inp('Telèfon 2', 'tel2', 0, 'type="tel"')}${inp('Correu electrònic', 'email', 0, 'type="email"')}</div></details>
    <details open class="sect"><summary>Discapacitat</summary>
      <label class="chkline"><input type="checkbox" name="discapacitat" ${p.discapacitat ? 'checked' : ''}> Al·lego condició legal de discapacitat i capacitat per al lloc o llocs sol·licitats</label>
      <div class="grid3" id="disc" style="margin-top:8px">${inp('Grau de discapacitat (%)', 'grau', 0, 'type="number" min="33" max="100"')}
        <div class="field"><label class="l" style="font-weight:500">Requereix adaptació</label><label class="chkline"><input type="checkbox" name="adaptacio" ${p.adaptacio ? 'checked' : ''}> Sí</label></div>
        <div class="field"><label class="l" style="font-weight:500">Descripció de l'adaptació</label><textarea class="in" name="descripcio" rows="2">${v('descripcio')}</textarea></div></div></details>
    <div class="actions"><button class="btn orange" id="bdesa">${ic('check')} Desar les dades personals</button></div>
  </form>`;
  const f = el.querySelector('form');
  const sync = () => { const d = f.discapacitat.checked; f.grau.disabled = !d; f.adaptacio.disabled = !d; f.descripcio.disabled = !d || !f.adaptacio.checked; };
  f.discapacitat.onchange = sync; f.adaptacio.onchange = sync; sync();
  f.onsubmit = e => { e.preventDefault(); const d = formData(f); d.discapacitat = f.discapacitat.checked; d.adaptacio = f.adaptacio.checked;
    busy($('#bdesa'), async () => { try { await desaBorsa('personals', d, 'Dades personals desades'); f.querySelector('.alert')?.remove(); } catch (er) { showErr(f, er.message); } }); };
}

/* ---- Dades sol·licitud: Gerència territorial ---- */
function bGerencia(el) {
  const arbre = () => [...BSEL].length ? [...BSEL].map(g => `<details open class="tree"><summary>${ic('home')} ${esc(g)}</summary>${BORSA.ambits(g).map(a => `<label class="chkline tleaf"><input type="checkbox" data-g="${esc(g)}" value="${esc(a)}" checked> ${esc(a)}</label>`).join('')}</details>`).join('')
    : '<p class="hint" style="padding:6px 0">Marca una o més gerències a l\'esquerra.</p>';
  el.innerHTML = `<div class="note" style="margin-bottom:16px">${ic('info')}<div>Primer selecciona la gerència o gerències territorials i després l'hospital o el SAP on vulguis treballar. A continuació prem <b>Seleccionar centre</b> i apareixeran a la graella inferior.<br>Centres penitenciaris: les persones que hi vulguin treballar ho han d'indicar a la pestanya «Les meves preferències».</div></div>
  <div class="gsel">
    <div class="gbox"><div class="ghead"><b>Gerències territorials</b><button class="btn sm ghost" id="gall">Seleccionar/treure totes</button></div>
      ${BORSA.GERENCIES.map(g => `<label class="chkline"><input type="checkbox" class="gchk" value="${esc(g)}" ${BSEL.has(g) ? 'checked' : ''}> ${esc(g)}</label>`).join('')}</div>
    <div class="gbox"><div class="ghead"><b>Centre de treball</b><button class="btn sm ghost" id="aall">Seleccionar/treure tots</button></div><div id="arbre">${arbre()}</div></div>
  </div>
  <div class="actions" style="justify-content:center;margin:16px 0 22px"><button class="btn primary" id="selc">${ic('dl')} Seleccionar centre</button></div>
  <h2 class="sec">Centres seleccionats</h2>
  ${taulaB(['Gerència territorial', 'Àmbit/Hosp.', 'Unitat de gestió', 'Data selecció'], BS.gerencies.map((x, i) => `<tr><td>${trash(`treuGer(${i})`)}</td><td>${esc(x.gerencia)}</td><td>${esc(x.ambit)}</td><td>${esc(x.unitat)}</td><td class="code">${fmtD(x.data)}</td></tr>`))}`;
  const refresca = () => { $('#arbre').innerHTML = arbre(); };
  el.querySelectorAll('.gchk').forEach(c => c.onchange = () => { c.checked ? BSEL.add(c.value) : BSEL.delete(c.value); refresca(); });
  $('#gall').onclick = () => { const tot = BSEL.size < BORSA.GERENCIES.length; BSEL = new Set(tot ? BORSA.GERENCIES : []); el.querySelectorAll('.gchk').forEach(c => c.checked = tot); refresca(); };
  $('#aall').onclick = () => { const cs = el.querySelectorAll('#arbre input'); const tot = [...cs].some(c => !c.checked); cs.forEach(c => c.checked = tot); };
  $('#selc').onclick = () => busy($('#selc'), async () => {
    const nous = [...el.querySelectorAll('#arbre input:checked')].map(c => ({ gerencia: c.dataset.g, ambit: c.value }));
    if (!nous.length) return toast('Marca primer una gerència i un centre');
    const abans = BS.gerencies.length;
    try { await desaBorsa('gerencies', [...BS.gerencies, ...nous]); BSEL.clear(); toast(BS.gerencies.length > abans ? `${BS.gerencies.length - abans} centre(s) afegit(s)` : 'Aquests centres ja estaven seleccionats'); vBorsa('sollicitud', 'gerencia'); } catch (er) { toast(er.message); }
  });
}
async function treuGer(i) { if (!(await confirma({ t: 'Treure el centre', m: 'Vols treure aquest centre de la sol·licitud?', ok: 'Treure', perill: true }))) return; await desaBorsa('gerencies', BS.gerencies.filter((_, j) => j !== i), 'Centre tret'); vBorsa('sollicitud', 'gerencia'); }

/* ---- Dades sol·licitud: Categoria ---- */
function bCategoria(el) {
  const arbre = q => {
    const n = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); q = n(q || '');
    return Object.entries(BORSA.CATEGORIES).map(([area, l]) => {
      const vis = l.filter(c => !q || n(c.nom).includes(q) || (c.esp || []).some(e => n(e).includes(q)));
      if (!vis.length) return '';
      return `<details ${q ? 'open' : ''} class="tree"><summary>${ic('clip')} ${esc(area)}</summary>${vis.map(c => {
        const ja = e => BS.categories.some(x => x.categoria === c.nom && x.especialitat === (e || ''));
        const fulla = (e) => `<div class="tleaf trow"><span>${esc(e || c.nom)}</span>${ja(e) ? '<span class="pill e-C"><i></i>Seleccionada</span>' : `<button class="btn sm" onclick='afegeixCat(${JSON.stringify(c.nom)},${JSON.stringify(e || '')})'>${ic('plus')} Afegir</button>`}</div>`;
        return c.esp ? `<details class="tree sub" ${q ? 'open' : ''}><summary>${esc(c.nom)}</summary>${fulla('')}${c.esp.map(e => fulla(e)).join('')}</details>` : fulla('');
      }).join('')}</details>`;
    }).join('') || '<p class="hint">Cap categoria coincideix amb la cerca.</p>';
  };
  el.innerHTML = `<div class="catsearch"><label class="l" style="margin:0">Cercar categoria</label><div class="search" style="flex:1;max-width:360px">${ic('search')}<input class="in" id="cq" placeholder="Ex.: infermer, zelador…"></div></div>
  <div class="gbox" style="margin-bottom:8px"><div class="ghead"><b>Categoria</b></div><div id="carbre">${arbre('')}</div></div>
  <div style="text-align:right;margin-bottom:18px"><a href="javascript:requisitsCat()">Veure requisits per a cada categoria</a></div>
  <h2 class="sec">Categories seleccionades</h2>
  ${taulaB(['Categoria', 'Especialitat', 'Data selecció'], BS.categories.map((x, i) => `<tr><td>${trash(`treuCat(${i})`)}</td><td>${esc(x.categoria)}</td><td>${esc(x.especialitat || '')}</td><td class="code">${fmtD(x.data)}</td></tr>`))}
  <div class="actions"><button class="btn primary" onclick="comprovaReq()" ${BS.categories.length ? '' : 'disabled'}>${ic('check')} Comprovar requisits categories seleccionades</button></div>`;
  $('#cq').oninput = e => { $('#carbre').innerHTML = arbre(e.target.value); };
}
async function afegeixCat(cat, esp) { try { await desaBorsa('categories', [...BS.categories, { categoria: cat, especialitat: esp }], 'Categoria afegida'); vBorsa('sollicitud', 'categoria'); } catch (er) { toast(er.message); } }
async function treuCat(i) { if (!(await confirma({ t: 'Treure la categoria', m: 'Vols treure aquesta categoria de la sol·licitud?', ok: 'Treure', perill: true }))) return; await desaBorsa('categories', BS.categories.filter((_, j) => j !== i), 'Categoria treta'); vBorsa('sollicitud', 'categoria'); }
function requisitsCat() {
  openModal(`<div class="mh"><h3>Requisits per a cada categoria</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div><div class="mb">
  ${Object.entries(BORSA.CATEGORIES).map(([a, l]) => `<h2 class="sec" style="font-size:15px">${esc(a)}</h2><table style="margin-bottom:16px"><tbody>${l.map(c => `<tr><td style="width:40%"><b>${esc(c.nom)}</b>${c.esp ? `<div class="sub">${c.esp.map(esc).join(', ')}</div>` : ''}</td><td>${esc(c.req)}</td></tr>`).join('')}</tbody></table>`).join('')}
  <p class="hint">A totes les categories cal acreditar el coneixement de llengua catalana del nivell que correspongui. Requisits orientatius del prototip.</p></div>
  <div class="mf"><button class="btn primary" onclick="closeModal()">Tancar</button></div>`);
}
async function comprovaReq() {
  const { merits } = await api('/api/merits'), acad = merits.filter(m => m.apartat === 'acad' && m.estat !== 'DUP');
  const cat = merits.filter(m => m.apartat === 'fc' && m.tipus === "Títols oficials d'idiomes" && m.subtipus === 'Català');
  const tot = BORSA.totesCategories();
  openModal(`<div class="mh"><h3>Comprovació de requisits</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div><div class="mb">
  <p style="margin-top:0">Titulacions al teu currículum: ${acad.length ? acad.map(m => `<b>${esc(m.nom)}</b> ${estatPill(m.estat)}`).join(', ') : '<span style="color:var(--bad)">cap</span>'} · Català: ${cat.length ? cat.map(m => esc(m.nom)).join(', ') : '<span style="color:var(--bad)">no informat</span>'}</p>
  <table><thead><tr><th>Categoria</th><th>Requisit</th><th>Resultat</th></tr></thead><tbody>
  ${BS.categories.map(x => { const c = tot.find(t => t.nom === x.categoria); const ok = acad.some(m => m.estat === 'C' || m.estat === 'PVA/PCL' || m.estat === 'PVA' || m.estat === 'PCL') && cat.length;
    return `<tr><td>${esc(x.categoria)}${x.especialitat ? `<div class="sub">${esc(x.especialitat)}</div>` : ''}</td><td>${esc(c.req)}</td><td>${ok ? '<span class="pill e-C"><i></i>Documentació informada</span>' : '<span class="pill e-AII"><i></i>Falta documentació</span>'}</td></tr>`; }).join('')}
  </tbody></table><p class="hint">Comprovació orientativa: mira si tens la titulació i el català informats al currículum. La validació definitiva la fa RRHH.</p></div>
  <div class="mf"><a class="btn" href="#/curriculum/acad" onclick="closeModal()">Anar al currículum</a><button class="btn primary" onclick="closeModal()">Tancar</button></div>`);
}

/* ---- Dades sol·licitud: Activar/Desactivar ---- */
function bEstat(el) {
  const r = BS.registre;
  el.innerHTML = `<div class="estatbar ${BS.activa ? 'on' : ''}">${ic('info')}<b>${BS.activa ? 'Sol·licitud activada' : r ? 'Sol·licitud desactivada' : 'Sol·licitud no registrada'}</b><span class="sp"></span>
    <button class="btn ${BS.activa ? '' : 'orange'}" id="best">${BS.activa ? 'Desactivar sol·licitud' : r ? 'Activar sol·licitud' : 'Registrar i activar sol·licitud'}</button></div>
  ${r ? `<div class="registre"><div>Portal RRHH (prototip)</div><div>Selecció temporal</div><hr><div><span>Número:</span> <b>${esc(r.numero)}</b></div><div><span>Data:</span> <b>${fmtDT(r.data)}</b></div><hr><div>Registre d'entrada</div></div>`
       : `<div class="note" style="margin:18px 0">${ic('info')}<div>Per registrar la sol·licitud cal tenir desades les <b>dades personals</b> obligatòries, almenys una <b>gerència territorial</b> i almenys una <b>categoria</b>.<br>
          ${BS.gerencies.length ? '✓' : '✗'} Gerències: ${BS.gerencies.length} · ${BS.categories.length ? '✓' : '✗'} Categories: ${BS.categories.length} · ${BS.personals.tel1 && BS.personals.via && BS.personals.cp ? '✓ Dades personals completes' : '✗ Dades personals incompletes'}</div></div>`}
  ${BS.historial.length ? `<h2 class="sec" style="font-size:15px">Historial</h2><ul class="timeline">${BS.historial.map(h => `<li><time>${fmtDT(h.data)}</time>${esc(h.text)}</li>`).join('')}</ul>` : ''}`;
  $('#best').onclick = async () => {
    if (BS.activa && !(await confirma({ t: 'Desactivar la sol·licitud', m: 'Si la desactives <b>no rebràs ofertes de feina</b> fins que la tornis a activar. Vols continuar?', ok: 'Desactivar', perill: true }))) return;
    busy($('#best'), async () => { try { BS = await api('/api/borsa/estat', { method: 'POST', body: { accio: BS.activa ? 'desactivar' : 'activar' } }); toast(BS.activa ? 'Sol·licitud activada' : 'Sol·licitud desactivada'); vBorsa('sollicitud', 'estat'); } catch (er) { toast(er.message); } });
  };
}

/* ---- Les meves preferències ---- */
const notaPref = () => `<div class="note" style="margin-top:18px">${ic('info')}<div><b>Nota:</b> la manifestació de preferències és totalment voluntària. La seva finalitat és merament informativa per a nomenaments de fins a 1 mes de durada.</div></div>`;
function bCentres(el) {
  const c = BS.preferencies.centres;
  el.innerHTML = `<div class="gsel">
    <div class="gbox">
      <div class="field"><label class="l">Gerència territorial</label><select class="in" id="pg"><option value="">Selecciona…</option>${BORSA.GERENCIES_PREF.map(g => `<option>${esc(g)}</option>`).join('')}</select></div>
      <div class="field"><label class="l">Àmbit/Hosp.</label><select class="in" id="pa" disabled><option>Selecciona primer la gerència</option></select></div>
      <div class="field"><label class="l">Unitat de gestió</label><select class="in" id="pu" disabled><option>— Tots —</option></select></div></div>
    <div class="gbox"><div class="ghead"><b>Centre de treball</b><button class="btn sm ghost" id="pall">Seleccionar tots</button></div><div id="pc"><p class="hint">Tria una gerència i un àmbit.</p></div></div>
  </div>
  <div class="actions" style="justify-content:flex-start;margin:14px 0 20px"><button class="btn primary" id="psel">${ic('dl')} Seleccionar centre de treball</button></div>
  ${taulaB(['Gerència territorial', 'Àmbit/Hosp.', 'Unitat de gestió', 'Centre de treball'], c.map((x, i) => `<tr><td>${trash(`treuPref(${i})`)}</td><td>${esc(x.gerencia)}</td><td>${esc(x.ambit)}</td><td>${esc(x.unitat)}</td><td>${esc(x.centre)}</td></tr>`))}${notaPref()}`;
  const pg = $('#pg'), pa = $('#pa'), pu = $('#pu'), pc = $('#pc');
  const centres = () => { pc.innerHTML = pa.value ? ['Tots', ...BORSA.centresTreball(pa.value)].map(x => `<label class="chkline"><input type="checkbox" value="${esc(x)}"> ${esc(x)}</label>`).join('') : '<p class="hint">Tria una gerència i un àmbit.</p>'; };
  pg.onchange = () => { pa.disabled = !pg.value; pa.innerHTML = pg.value ? BORSA.ambits(pg.value).map(a => `<option>${esc(a)}</option>`).join('') : '<option>Selecciona primer la gerència</option>'; pa.onchange(); };
  pa.onchange = () => { pu.disabled = !pg.value; pu.innerHTML = pg.value ? BORSA.unitats(pa.value).map(u => `<option>${esc(u)}</option>`).join('') : '<option>— Tots —</option>'; centres(); };
  $('#pall').onclick = () => pc.querySelectorAll('input').forEach(i => i.checked = true);
  $('#psel').onclick = () => busy($('#psel'), async () => {
    const sel = [...pc.querySelectorAll('input:checked')].map(i => i.value);
    if (!pg.value || !sel.length) return toast('Tria una gerència, un àmbit i almenys un centre');
    const nous = (sel.includes('Tots') ? ['Tots'] : sel).map(centre => ({ gerencia: pg.value, ambit: pa.value, unitat: pu.value, centre }));
    try { await desaBorsa('preferencies', { ...BS.preferencies, centres: [...c, ...nous] }, 'Preferència afegida'); vBorsa('preferencies', 'centres'); } catch (er) { toast(er.message); }
  });
}
async function treuPref(i) { await desaBorsa('preferencies', { ...BS.preferencies, centres: BS.preferencies.centres.filter((_, j) => j !== i) }, 'Preferència treta'); vBorsa('preferencies', 'centres'); }
function bDisp(el) {
  const d = BS.preferencies.disponibilitat, D = BORSA.DISP;
  const radios = (k, l) => `<div class="dgrp"><label class="l">${l}</label>${D[k].map(o => `<label class="chkline"><input type="radio" name="${k}" value="${esc(o)}" ${d[k] === o ? 'checked' : ''}> ${esc(o)}</label>`).join('')}</div>`;
  el.innerHTML = `<form data-desa class="dispgrid">
    <div>${radios('periode', 'Període')}<div class="vac">${D.vacances.map(v => `<label class="chkline"><input type="checkbox" name="vacances" value="${v}" ${d.vacances.includes(v) ? 'checked' : ''}> ${v}</label>`).join('')}</div>${radios('torn', 'Torn')}</div>
    <div>${radios('dies', 'Dies de la setmana')}${radios('dedicacio', 'Dedicació')}</div>
  </form><p class="hint" style="margin-top:8px">${ic('check').replace('<svg', '<svg width="14" height="14" style="vertical-align:-2px"')} Els canvis de disponibilitat es desen automàticament.</p>${notaPref()}`;
  const f = el.querySelector('form');
  const sync = () => { const vac = f.periode.value === D.periode[1]; f.querySelectorAll('[name=vacances]').forEach(c => c.disabled = !vac); };
  const llegeix = () => ({ ...BS.preferencies, disponibilitat: { periode: f.periode.value, vacances: [...f.querySelectorAll('[name=vacances]:checked')].map(c => c.value), dies: f.dies.value, torn: f.torn.value, dedicacio: f.dedicacio.value } });
  f.onchange = e => { if (e.target.name === 'periode' && f.periode.value === D.periode[1] && !f.querySelector('[name=vacances]:checked')) f.querySelector('[name=vacances][value=Estiu]').checked = true; sync();
    desaBorsa('preferencies', llegeix(), 'Disponibilitat desada').catch(er => toast(er.message)); };
  f.onsubmit = e => { e.preventDefault(); desaBorsa('preferencies', llegeix(), 'Disponibilitat desada').catch(er => toast(er.message)); };
  sync();
}

/* ---- Consultes ---- */
let BPUNT = null;
async function bConsultes(el) {
  const [{ merits }, cp] = await Promise.all([api('/api/merits'), api('/api/carrera')]);
  BPUNT = BORSA.puntuacio(merits, CARRERA.serveisPrestats(cp.vinculacions).dies);
  const gers = [...new Set(BS.gerencies.map(g => g.gerencia))];
  el.innerHTML = `<nav class="tabs" style="margin-bottom:18px"><a class="on">Categoria/Puntuació</a></nav>
  ${taulaB(['Categoria', 'Especialitat', 'Gerència territorial', ''], BS.categories.map((x, i) => `<tr><td><button class="ibtn" title="Detall de la puntuació" onclick="detallPunt(${i})">${ic('zoom')}</button></td><td>${esc(x.categoria)}</td><td>${esc(x.especialitat)}</td>
    <td><select class="in" id="cg${i}" style="padding:6px 10px">${gers.length ? '' : '<option value="">Selecciona la gerència a llistar</option>'}${(gers.length ? gers : BORSA.GERENCIES).map(g => `<option>${esc(g)}</option>`).join('')}</select></td>
    <td style="white-space:nowrap"><button class="btn sm" title="Llistat per ordre alfabètic" onclick="llistaBorsa(${i},'az')">A-Z</button> <button class="btn sm" title="Llistat per puntuació" onclick="llistaBorsa(${i},'19')">1-9</button></td></tr>`), 'Encara no has seleccionat cap categoria a «Dades sol·licitud».')}
  <div class="note" style="margin-top:16px">${ic('info')}<div>Les categories que tinguin alguna exclusió o suspensió vigent es mostrarien en <span style="color:var(--bad);font-weight:600">text vermell</span>. Ara mateix no en tens cap.</div></div>`;
}
function detallPunt(i) {
  const x = BS.categories[i];
  openModal(`<div class="mh"><h3>Puntuació · ${esc(x.categoria)}</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div><div class="mb">
  <table><tbody>${BPUNT.parts.map(([k, v]) => `<tr><td>${k}</td><td style="text-align:right" class="code">${v.toFixed(2)}</td></tr>`).join('')}<tr><td><b>Total</b></td><td style="text-align:right"><b>${BPUNT.total.toFixed(2)}</b></td></tr></tbody></table>
  <p class="hint">Puntuació orientativa calculada amb el currículum (sense els mèrits AII o duplicats) i els serveis prestats de l'expedient.</p></div>
  <div class="mf"><a class="btn" href="#/curriculum/fc" onclick="closeModal()">Millorar el currículum</a><button class="btn primary" onclick="closeModal()">Tancar</button></div>`);
}
function llistaBorsa(i, ordre) {
  const x = BS.categories[i], g = $('#cg' + i).value;
  if (!g) return toast('Selecciona la gerència a llistar');
  const l = BORSA.llistat(x.categoria + x.especialitat, g, `${ME.cognom1.toUpperCase()} ${(ME.cognom2 || '').toUpperCase()}, ${ME.nom.toUpperCase()}`.replace('  ', ' '), BPUNT.total);
  const perPunts = [...l].sort((a, b) => b.punts - a.punts), pos = perPunts.findIndex(c => c.jo) + 1;
  const ord = ordre === 'az' ? [...l].sort((a, b) => a.nom.localeCompare(b.nom)) : perPunts;
  openModal(`<div class="mh"><h3>Borsa · ${esc(x.categoria)} · ${esc(g)}</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div><div class="mb">
  <div class="alert ok">La teva posició per puntuació: <b>${pos}</b> de ${l.length} · ${BPUNT.total.toFixed(2)} punts${BS.activa ? '' : ' · <b>la sol·licitud està desactivada</b>'}</div>
  <div class="tablewrap" style="max-height:52vh;overflow:auto"><table><thead><tr><th>#</th><th>Candidat/a</th><th style="text-align:right">Puntuació</th></tr></thead><tbody>
  ${ord.map((c, k) => `<tr style="${c.jo ? 'background:#fff1df;font-weight:700' : ''}"><td class="code">${ordre === 'az' ? '' : k + 1}</td><td>${esc(c.nom)}${c.jo ? ' (tu)' : ''}</td><td style="text-align:right" class="code">${c.punts.toFixed(2)}</td></tr>`).join('')}</tbody></table></div>
  <p class="hint">Llistat fictici del prototip: la resta de candidats són inventats i es mostren només amb inicials.</p></div>
  <div class="mf"><button class="btn primary" onclick="closeModal()">Tancar</button></div>`);
}


/* ---- Imprimir: resum complet de la sol·licitud ---- */
async function imprimeixBorsa() {
  BS = await api('/api/borsa');
  const p = BS.personals, u = ME, d = BS.preferencies.disponibilitat, r = BS.registre;
  const kv = l => `<dl class="pkv">${l.map(([k, v]) => `<dt>${k}</dt><dd>${v === '' || v == null ? '—' : esc(v)}</dd>`).join('')}</dl>`;
  const taula = (caps, files) => files.length ? `<table class="ptab"><thead><tr>${caps.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${files.map(f => `<tr>${f.map(c => `<td>${esc(c ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p class="pbuit">Cap element seleccionat.</p>';
  const adreca = [p.tipusVia, p.via, p.numero, p.bloc && 'bloc ' + p.bloc, p.escala && 'esc. ' + p.escala, p.pis && p.pis + 'è', p.porta && 'porta ' + p.porta].filter(Boolean).join(' ');
  let el = $('#bprint'); if (!el) { el = document.createElement('div'); el.id = 'bprint'; document.body.appendChild(el); }
  el.innerHTML = `<div class="phead"><div><b>Portal RRHH</b> · Selecció temporal</div><div>Imprès el ${fmtDT(new Date().toISOString().slice(0, 19))}</div></div>
  <h1>Sol·licitud d'inscripció a la borsa de treball</h1>
  <div class="pestat ${BS.activa ? 'on' : ''}">Estat: <b>${BS.activa ? 'Sol·licitud activada' : r ? 'Sol·licitud desactivada' : 'Sol·licitud no registrada'}</b>${r ? ` · Registre núm. <b>${esc(r.numero)}</b> de ${fmtDT(r.data)}` : ''}</div>
  <h2>1. Dades personals</h2>
  ${kv([['Nom i cognoms', `${u.nom} ${u.cognom1} ${u.cognom2 || ''}`.trim()], [/^[XYZ]/.test(u.dni) ? 'NIE' : 'DNI (NIF)', u.dni], ['Sexe', u.sexe], ['Data de naixement', fmtD(u.data_naixement)], ['Nacionalitat', p.nacionalitat], ['Núm. Seguretat Social', p.nss],
    ['Domicili', adreca], ['Població', [p.cp, p.poblacio, p.provincia && '(' + p.provincia + ')'].filter(Boolean).join(' ')], ['Telèfon de contacte', p.tel1], ['Telèfon 2', p.tel2], ['Correu electrònic', p.email],
    ['Discapacitat', p.discapacitat ? `Sí · grau ${p.grau || '—'}%${p.adaptacio ? ' · requereix adaptació' + (p.descripcio ? ': ' + p.descripcio : '') : ''}` : 'No']])}
  <h2>2. Categories sol·licitades</h2>
  ${taula(['Categoria', 'Especialitat', 'Data selecció'], BS.categories.map(x => [x.categoria, x.especialitat, fmtD(x.data)]))}
  <h2>3. Gerències territorials i centres escollits</h2>
  ${taula(['Gerència territorial', 'Àmbit/Hosp.', 'Unitat de gestió', 'Data selecció'], BS.gerencies.map(x => [x.gerencia, x.ambit, x.unitat, fmtD(x.data)]))}
  <h2>4. Les meves preferències</h2>
  <h3>Centres de treball preferits</h3>
  ${taula(['Gerència territorial', 'Àmbit/Hosp.', 'Unitat de gestió', 'Centre de treball'], BS.preferencies.centres.map(x => [x.gerencia, x.ambit, x.unitat, x.centre]))}
  <h3>Disponibilitat</h3>
  ${kv([['Període', d.periode + (d.vacances.length ? ' (' + d.vacances.join(', ') + ')' : '')], ['Dies de la setmana', d.dies], ['Torn', d.torn], ['Dedicació', d.dedicacio]])}
  <p class="pnota">La manifestació de preferències és voluntària i merament informativa per a nomenaments de fins a 1 mes de durada.</p>
  <div class="psig"><div>Signatura de la persona sol·licitant</div></div>
  <p class="pnota">Document generat per un prototip no oficial · sense validesa administrativa.</p>`;
  document.body.classList.add('pb');
  const fi = () => { document.body.classList.remove('pb'); window.removeEventListener('afterprint', fi); };
  window.addEventListener('afterprint', fi);
  window.print();
}

function ajudaBorsa() {
  const t = { personals: 'Revisa i completa el domicili i el telèfon de contacte, que són obligatoris. Prem «Desar» per guardar-ho.',
    sollicitud: "1) A «Gerència territorial» marca on vols treballar i prem «Seleccionar centre». 2) A «Categoria» afegeix les categories per a les quals t'inscrius. 3) A «Activar/Desactivar» registra i activa la sol·licitud. Mentre estigui desactivada no rebràs ofertes.",
    preferencies: "Opcional. Indica centres concrets i la teva disponibilitat (període, dies, torn i dedicació) per a nomenaments de fins a un mes. Els canvis de disponibilitat es desen sols.",
    consultes: 'Consulta la teva puntuació per categoria (lupa) i la posició a la borsa per gerència, per ordre alfabètic (A-Z) o per puntuació (1-9).',
    cita: "A «Demanar cita» tria el motiu (portar documents per validar, presentar documentació o fer una consulta), l'oficina, el dia i l'hora. A «Les meves cites» les pots afegir al calendari o anul·lar. Porta els documents originals." }[BT.tab];
  openModal(`<div class="mh"><h3>Ajuda · ${BTABS[BT.tab]}</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div><div class="mb"><p style="margin:0">${t}</p></div><div class="mf"><button class="btn primary" onclick="closeModal()">Entesos</button></div>`);
}


/* =================== Router =================== */
/* =================== Convocatòries de selecció =================== */
const CSUBS = {
  inscripcio: ['Fer inscripció', 'Inscripcions', 'plus', "Inscriu-te a una convocatòria amb el termini obert"],
  gerencia: ['Elecció de gerència territorial', 'Inscripcions', 'map', 'Tria on vols fer les proves i optar a plaça'],
  contacte: ['Modificar dades de contacte', 'Inscripcions', 'phone', 'Correu i mòbil on reps els avisos del procés'],
  renuncia: ['Renunciar inscripció', 'Inscripcions', 'xcircle', 'Deixa de participar en un procés selectiu'],
  fitxa: ["La meva fitxa d'aspirant", 'Consultes', 'idcard', 'Les teves dades personals i de contacte'],
  inscripcions: ['Les meves inscripcions', 'Consultes', 'list', 'Estat i gerències de cada inscripció'],
  renuncies: ['Les meves renúncies', 'Consultes', 'archive', 'Historial de renúncies fetes'],
};
let CS = null, CS_JUST = null;
const convMenu = () => [['Inici', '#/conv', !location.hash.split('/')[2]],
  ['Què vols fer?', null, !!location.hash.split('/')[2], [
    { t: 'Inscripcions', sub: Object.entries(CSUBS).filter(([, v]) => v[1] === 'Inscripcions').map(([k, v]) => ({ t: v[0], h: '#/conv/' + k })) },
    { t: 'Consultes', sub: Object.entries(CSUBS).filter(([, v]) => v[1] === 'Consultes').map(([k, v]) => ({ t: v[0], h: '#/conv/' + k })) }]],
  ['Ajuda', null, false, [{ t: 'Com funciona', h: 'javascript:ajudaConv()' }, { t: 'Portal RRHH (inici)', h: '#/inici' }]]];
const estatConv = e => `<span class="pill ${e === 'Termini obert' || e === 'Inscrit/a' ? 'e-C' : e === 'Propera' ? 'e-PCL' : e === 'Renunciada' ? 'e-AII' : 'e-DUP'}"><i></i>${esc(e)}</span>`;
const convDe = id => CS.convocatories.find(c => c.id === id) || {};
async function convPost(accio, dades) { CS = await api('/api/conv', { method: 'POST', body: { accio, dades } }); return CS.resultat; }

async function vConv(sub) {
  if (!CSUBS[sub]) sub = '';
  header('Convocatòries de selecció', convMenu(), sub ? `Què vols fer? › ${CSUBS[sub][1]} › ${CSUBS[sub][0]}` : 'Què vols fer?');
  CS = await api('/api/conv');
  if (!sub) {
    const actives = CS.inscripcions.filter(i => i.estat !== 'Renunciada').length, renun = CS.inscripcions.length - actives;
    const obertes = CS.convocatories.filter(c => c.estat === 'Termini obert');
    const comptes = { inscripcions: actives, renuncies: renun };
    const tiles = g => Object.entries(CSUBS).filter(([, v]) => v[1] === g).map(([k, v]) => `<a class="qtile" href="#/conv/${k}">
      <span class="qic">${ic(v[2])}</span><span class="qtx"><b>${v[0]}</b><small>${v[3]}</small></span>${comptes[k] ? `<span class="qbadge">${comptes[k]}</span>` : ''}<span class="qarr">›</span></a>`).join('');
    $('#app').innerHTML = `<div class="qvf">
      <div class="qhero"><div><p class="qkick">Processos selectius</p><h1>Què vols fer?</h1>
        <p>Inscriu-te a les convocatòries, tria les gerències i consulta l'estat de les teves inscripcions.</p></div>
        <div class="qstats"><div><b>${obertes.length}</b><span>convocatòries obertes</span></div><div><b>${actives}</b><span>inscripcions actives</span></div><div><b>${renun}</b><span>renúncies</span></div></div></div>
      <div class="qvf2"><section class="qpanel ins"><h2>${ic('clip')} Inscripcions</h2>${tiles('Inscripcions')}</section>
        <section class="qpanel con"><h2>${ic('search')} Consultes</h2>${tiles('Consultes')}</section></div>
      ${obertes.length ? `<div class="qsec"><h2>Convocatòries amb termini obert</h2><a href="#/conv/inscripcio">Veure-les totes ›</a></div><div class="cgrid">${obertes.map(convCard).join('')}</div>` : ''}
      <div class="note" style="margin-top:18px">${ic('info')}<div>Podeu utilitzar la barra del menú o fer clic sobre alguna de les opcions mostrades en aquesta pàgina inicial. Les convocatòries d'aquest prototip són inventades i no tenen cap validesa.</div></div></div>`;
    return;
  }
  $('#app').innerHTML = `<h1 class="page-title">${CSUBS[sub][0]}</h1><div id="cbody"></div>
    <p style="margin-top:22px"><a class="btn" href="#/conv">← Què vols fer?</a></p>`;
  ({ inscripcio: cInscripcio, gerencia: cGerencia, contacte: cContacte, renuncia: cRenuncia, fitxa: cFitxa, inscripcions: cInscripcions, renuncies: cRenuncies })[sub]($('#cbody'));
  if (CS_JUST && sub === 'inscripcions') { const n = CS_JUST; CS_JUST = null; setTimeout(() => justificant(n)); }
}
function ajudaConv() {
  openModal(`<div class="mh"><h3>Convocatòries de selecció</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div><div class="mb">
  <p><b>Fer inscripció:</b> tria una convocatòria amb el termini obert, el torn d'accés i fins a ${CONV.MAX_GER} gerències territorials per ordre de preferència. En acabar obtens un número d'inscripció.</p>
  <p><b>Elecció de gerència territorial:</b> mentre el termini és obert pots canviar les gerències triades.</p>
  <p><b>Modificar dades de contacte:</b> el correu i el mòbil on rebràs els avisos del procés.</p>
  <p><b>Renunciar inscripció:</b> deixes de participar en el procés. Es pot consultar a «Les meves renúncies».</p></div>
  <div class="mf"><button class="btn primary" onclick="closeModal()">Entesos</button></div>`);
}
const gerSelects = (sel = []) => `<div class="gersel">${Array.from({ length: CONV.MAX_GER }, (_, i) => `<div class="field"><label class="l">${i + 1}a preferència${i ? '' : ' <span class="req">*</span>'}</label>
  <select class="in" name="g${i}"><option value="">${i ? '(cap)' : 'Selecciona…'}</option>${CONV.GERENCIES.map(g => `<option ${g === sel[i] ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></div>`).join('')}</div>`;
const gerDe = f => Array.from({ length: CONV.MAX_GER }, (_, i) => f['g' + i].value).filter(Boolean);
function justificant(num) {
  const i = CS.inscripcions.find(x => x.num === num);
  openModal(`<div class="mh"><h3>Inscripció registrada</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div><div class="mb">
  <div class="note ok">${ic('check')}<div>La teva inscripció s'ha registrat correctament.</div></div>
  <dl class="kv" style="margin-top:14px"><dt>Número d'inscripció</dt><dd><b>${esc(i.num)}</b></dd><dt>Convocatòria</dt><dd>${esc(i.conv)} · ${esc(i.titol)}</dd>
  <dt>Torn d'accés</dt><dd>${esc(i.torn)}</dd><dt>Gerències</dt><dd>${i.gerencies.map((g, k) => `${k + 1}. ${esc(g)}`).join('<br>')}</dd><dt>Data</dt><dd>${fmtD(i.data)}</dd></dl></div>
  <div class="mf"><a class="btn" href="#/conv/inscripcions" onclick="closeModal()">Les meves inscripcions</a><button class="btn primary" onclick="closeModal()">Tancar</button></div>`);
}

function convCard(c) {
  const ja = CS.inscripcions.some(i => i.conv === c.id && i.estat !== 'Renunciada');
  const avui = new Date().toISOString().slice(0, 10), dia = d => new Date(d + 'T12:00:00');
  const tot = (dia(c.fi) - dia(c.inici)) / 864e5, fet = Math.min(Math.max((dia(avui) - dia(c.inici)) / 864e5, 0), tot), queden = Math.round((dia(c.fi) - dia(avui)) / 864e5);
  const cls = c.estat === 'Termini obert' ? 'obert' : c.estat === 'Propera' ? 'propera' : 'tancat';
  const peu = c.estat === 'Termini obert' ? `<span class="cdies ${queden <= 7 ? 'urg' : ''}">${ic('clock')} ${queden === 0 ? 'Tanca avui' : `Queden ${queden} dies`}</span>`
    : c.estat === 'Propera' ? `<span class="cdies">${ic('clock')} Obre el ${fmtD(c.inici)}</span>` : `<span class="cdies">Tancada el ${fmtD(c.fi)}</span>`;
  return `<article class="ccard ${cls}"><div class="ctop"><span class="ccodi">${c.id}</span>${estatConv(c.estat)}</div>
    <h3>${esc(c.categoria)}</h3><p class="ctipus">${esc(c.tipus)}</p>
    <div class="cmeta"><span>${ic('users')} <b>${c.places}</b> places</span><span>${ic('clip')} ${fmtD(c.inici)} – ${fmtD(c.fi)}</span></div>
    <p class="creq">${esc(c.requisit)}</p>
    ${cls === 'obert' ? `<div class="cbar"><i style="width:${Math.round(fet / tot * 100)}%"></i></div>` : ''}
    <div class="cfoot">${peu}${ja ? `<span class="cja">${ic('check')} Inscrit/a</span>` : cls === 'obert' ? `<button class="btn orange sm" onclick="formInscripcio('${c.id}')">Inscriure'm</button>` : ''}</div></article>`;
}
function cInscripcio(el) {
  const grup = (t, e) => { const l = CS.convocatories.filter(c => c.estat === e); return l.length ? `<h2 class="cgtitle">${t} <span>${l.length}</span></h2><div class="cgrid">${l.map(convCard).join('')}</div>` : ''; };
  el.innerHTML = `<div class="note" style="margin-bottom:6px">${ic('info')}<div>Tria una convocatòria amb el <b>termini obert</b>. Abans d'inscriure't revisa les teves <a href="#/conv/contacte">dades de contacte</a>.</div></div>
  ${grup('Termini obert', 'Termini obert')}${grup('Properament', 'Propera')}${grup('Termini tancat', 'Termini tancat')}`;
}
function formInscripcio(id) {
  const c = convDe(id), k = CS.contacte;
  openModal(`<div class="mh"><h3>Fer inscripció · ${c.id}</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div>
  <form id="fi" class="mb" novalidate>
    <p style="margin-top:0"><b>${esc(c.titol)}</b><br><span class="hint">${c.places} places · termini fins al ${fmtD(c.fi)} · taxa ${c.taxa.toFixed(2).replace('.', ',')} € (simulada, no es cobra)</span></p>
    <div class="field"><label class="l">Torn d'accés <span class="req">*</span></label><select class="in" name="torn"><option value="">Selecciona…</option>${CONV.TORNS.map(t => `<option>${t}</option>`).join('')}</select></div>
    <h4 class="fsec2">Gerències territorials on vols fer les proves i optar a plaça</h4>${gerSelects()}
    <div class="field"><label class="l">Exempció o bonificació de la taxa</label><select class="in" name="exempcio"><option value="">Cap</option><option>Persona en situació d'atur</option><option>Família nombrosa</option><option>Família monoparental</option><option>Discapacitat igual o superior al 33%</option></select></div>
    <div class="note" style="margin:10px 0">${ic('mail')}<div>Avisos a: <b>${esc(k.email || '— sense correu —')}</b>${k.mobil ? ' · mòbil ' + esc(k.mobil) : ''}. <a href="#/conv/contacte" onclick="closeModal()">Modificar</a></div></div>
    <label class="chkline"><input type="checkbox" name="requisits"> Declaro que compleixo els requisits de la convocatòria (${esc(c.requisit)}) i que les dades són certes.</label>
  </form><div class="mf"><button class="btn" onclick="closeModal()">Cancel·lar</button><button class="btn orange" id="fiok">${ic('check')} Inscriure'm</button></div>`);
  const f = $('#fi');
  $('#fiok').onclick = () => busy($('#fiok'), async () => {
    try { const num = await convPost('inscriu', { conv: id, torn: f.torn.value, gerencies: gerDe(f), exempcio: f.exempcio.value, requisits: f.requisits.checked }); CS_JUST = num; location.hash = '#/conv/inscripcions'; }
    catch (er) { showErr(f, er.message); toast(er.message); }
  });
}
function selInscripcio(filtre, buit) {
  const l = CS.inscripcions.filter(filtre);
  if (!l.length) return null;
  return `<div class="field"><label class="l">Inscripció <span class="req">*</span></label><select class="in" name="num">${l.map(i => `<option value="${i.num}">${i.num} · ${esc(i.conv)} ${esc(i.categoria)}</option>`).join('')}</select></div>`;
}
const sense = (t, link = true) => `<div class="empty"><p>${t}</p>${link ? `<a class="btn orange" href="#/conv/inscripcio">${ic('plus')} Fer inscripció</a>` : ''}</div>`;
function cGerencia(el) {
  const s = selInscripcio(i => i.estat !== 'Renunciada' && convDe(i.conv).estat === 'Termini obert');
  if (!s) return el.innerHTML = sense("No tens cap inscripció amb el termini obert on puguis canviar la gerència.");
  el.innerHTML = `<form id="fg" style="max-width:640px" novalidate>${s}<div id="gsel"></div>
    <div class="actions"><button class="btn orange">${ic('check')} Desar l'elecció</button></div></form>`;
  const f = $('#fg'), pinta = () => { $('#gsel').innerHTML = gerSelects(CS.inscripcions.find(i => i.num === f.num.value).gerencies); };
  f.num.onchange = pinta; pinta();
  f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.orange'), async () => {
    try { const num = f.num.value; await convPost('gerencia', { num, gerencies: gerDe(f) }); f.querySelector('.alert')?.remove(); toast('Gerències desades'); } catch (er) { showErr(f, er.message); } }); };
}
function cContacte(el) {
  const k = CS.contacte, v = n => esc(k[n] || '');
  el.innerHTML = `<form id="fc" style="max-width:760px" novalidate><div class="grid2">
    <div class="field"><label class="l">Correu electrònic <span class="req">*</span></label><input class="in" type="email" name="email" value="${v('email')}"></div>
    <div class="field"><label class="l">Mòbil</label><input class="in" name="mobil" inputmode="tel" maxlength="12" value="${v('mobil')}" placeholder="6XXXXXXXX"></div>
    <div class="field"><label class="l">Telèfon fix</label><input class="in" name="telefon" inputmode="tel" maxlength="12" value="${v('telefon')}"></div>
    <div class="field"><label class="l">Vull rebre els avisos per</label><select class="in" name="avisos">${['Correu electrònic', 'SMS', 'Correu electrònic i SMS'].map(o => `<option ${o === k.avisos ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
    <div class="field span2"><label class="l">Adreça</label><input class="in" name="adreca" value="${v('adreca')}"></div>
    <div class="field"><label class="l">Municipi</label><input class="in" name="municipi" value="${v('municipi')}"></div>
    <div class="field"><label class="l">Codi postal</label><input class="in" name="codi_postal" maxlength="5" inputmode="numeric" value="${v('codi_postal')}"></div>
  </div><div class="actions"><button class="btn orange">${ic('check')} Desar les dades de contacte</button></div></form>`;
  const f = $('#fc');
  f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.orange'), async () => {
    try { await convPost('contacte', formData(f)); f.querySelector('.alert')?.remove(); toast('Dades de contacte desades'); } catch (er) { showErr(f, er.message); } }); };
}
function cRenuncia(el) {
  const s = selInscripcio(i => i.estat !== 'Renunciada');
  if (!s) return el.innerHTML = sense('No tens cap inscripció activa.');
  el.innerHTML = `<form id="fr" style="max-width:640px" novalidate>${s}
    <div class="field"><label class="l">Motiu <span class="req">*</span></label><select class="in" name="motiu"><option value="">Selecciona…</option>${CONV.MOTIUS.map(m => `<option>${m}</option>`).join('')}</select></div>
    <div class="field"><label class="l">Observacions</label><textarea class="in" name="observacions" rows="2" maxlength="500"></textarea></div>
    <div class="note warn" style="margin:10px 0">${ic('info')}<div>La renúncia és <b>definitiva</b>: deixaràs de participar en el procés selectiu.</div></div>
    <label class="chkline"><input type="checkbox" name="confirma"> Confirmo que vull renunciar a aquesta inscripció.</label>
    <div class="actions"><button class="btn" style="color:var(--bad)">${ic('x')} Renunciar</button></div></form>`;
  const f = $('#fr');
  f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('.actions .btn'), async () => {
    try { await convPost('renuncia', { num: f.num.value, motiu: f.motiu.value, observacions: f.observacions.value, confirma: f.confirma.checked }); toast('Renúncia registrada'); location.hash = '#/conv/renuncies'; }
    catch (er) { showErr(f, er.message); } }); };
}
function cFitxa(el) {
  const u = ME, k = CS.contacte, act = CS.inscripcions.filter(i => i.estat !== 'Renunciada').length;
  const kv = l => `<dl class="kv">${l.map(([a, b]) => `<dt>${a}</dt><dd>${b ? esc(b) : '—'}</dd>`).join('')}</dl>`;
  el.innerHTML = `<div class="fitxa">
    <section class="card"><h3>Dades personals</h3>${kv([['Cognoms i nom', `${u.cognom1} ${u.cognom2 || ''}, ${u.nom}`], ['DNI/NIE', u.dni], ['Data de naixement', fmtD(u.data_naixement)], ['Sexe', u.sexe]])}
      <p class="hint">Es modifiquen a <a href="#/dades">Dades personals</a>.</p></section>
    <section class="card"><h3>Dades de contacte</h3>${kv([['Correu electrònic', k.email], ['Mòbil', k.mobil], ['Telèfon', k.telefon], ['Adreça', [k.adreca, k.codi_postal, k.municipi].filter(Boolean).join(', ')], ['Avisos per', k.avisos]])}
      <p class="hint"><a href="#/conv/contacte">Modificar dades de contacte</a></p></section>
    <section class="card"><h3>Resum</h3>${kv([['Inscripcions actives', String(act)], ['Renúncies', String(CS.inscripcions.length - act)]])}
      <p class="hint"><a href="#/conv/inscripcions">Veure les meves inscripcions</a></p></section></div>`;
}
function taulaInsc(l, ren) {
  return `<div class="tablewrap"><table><thead><tr><th>Núm. inscripció</th><th>Convocatòria</th>${ren ? '<th>Data renúncia</th><th>Motiu</th>' : "<th>Torn</th><th>Gerències</th><th>Data</th><th>Estat</th>"}</tr></thead><tbody>
  ${l.map(i => `<tr><td><b>${esc(i.num)}</b></td><td class="nomc">${esc(i.conv)} · ${esc(i.titol)}</td>${ren
    ? `<td>${fmtD(i.renuncia.data)}</td><td>${esc(i.renuncia.motiu)}${i.renuncia.observacions ? `<br><small class="hint">${esc(i.renuncia.observacions)}</small>` : ''}</td>`
    : `<td>${esc(i.torn)}</td><td>${i.gerencies.map((g, k) => `${k + 1}. ${esc(g)}`).join('<br>')}</td><td>${fmtD(i.data)}</td><td>${estatConv(i.estat)}</td>`}</tr>`).join('')}</tbody></table></div>`;
}
function cInscripcions(el) { el.innerHTML = CS.inscripcions.length ? taulaInsc([...CS.inscripcions].reverse()) : sense('Encara no tens cap inscripció.'); }
function cRenuncies(el) { const l = CS.inscripcions.filter(i => i.estat === 'Renunciada'); el.innerHTML = l.length ? taulaInsc(l.reverse(), true) : sense('No has renunciat a cap inscripció.', false); }

/* =================== Formació: oferta d'activitats formatives =================== */
let FD = null, FS = null;
const FS0 = () => ({ tipus: '', modalitat: '', linia: '', any: '', periode: '', tematica: '', gerencia: '', centre: '', grup: '', obertes: true, acreditades: false, ordre: 'inici' });
const FPAG = 12; let FMOSTRA = FPAG;
const formMenu = () => [['Inici', '#/inici', false],
  ['Professional', null, true, [{ t: 'Alumne', sub: [{ t: "Oferta d'activitats formatives", h: '#/formacio' }, { t: 'Les meves inscripcions', h: '#/formacio/inscripcions' }] }]],
  ['Utilitats', null, false, [{ t: 'Gestió de currículum', h: '#/curriculum/fc' }, { t: 'Calculadora de formació continuada', h: CALC_URL }]]];
const TCOL = { Curs: 'blau', Taller: 'taronja', Jornada: 'lila', 'Sessió formativa': 'verd', Autoformatiu: 'gris' };
const MIC = { Presencial: 'users', 'On-line': 'list', Semipresencial: 'clip', 'Videoconferència': 'phone' };
const avuiISO = () => new Date().toISOString().slice(0, 10);
const diesFins = d => Math.round((new Date(d + 'T12:00:00') - new Date(avuiISO() + 'T12:00:00')) / 864e5);
const numCa = n => String(n).replace('.', ',');
const fActiva = id => FD.inscripcions.find(i => i.id === id && i.estat !== 'Anul·lada');

async function vFormacio(sub) {
  header('Formació', formMenu(), sub === 'inscripcions' ? 'Professional › Alumne › Les meves inscripcions' : "Professional › Alumne › Oferta d'activitats formatives");
  FD = await api('/api/formacio'); FS = FS || FS0();
  if (sub === 'inscripcions') return fInscripcions();
  const any = [...new Set(FD.cataleg.map(a => a.inici.slice(0, 4)))].sort();
  const temes = [...new Set(FD.cataleg.map(a => a.tematica))].sort();
  const sel = (k, l, opts) => `<div class="field"><label class="l">${l}</label><select class="in" name="${k}"><option value="">Tots</option>${opts.map(o => `<option ${o === FS[k] ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;
  const nAct = FD.inscripcions.filter(i => i.estat !== 'Anul·lada').length;
  $('#app').innerHTML = `<div class="fhead"><div><h1 class="page-title" style="margin:0">Oferta d'activitats formatives</h1><p class="page-sub" style="margin:4px 0 0">Cerca els cursos, tallers i jornades que s'organitzen internament i inscriu-t'hi.</p></div>
    <a class="btn" href="#/formacio/inscripcions">${ic('list')} Les meves inscripcions${nAct ? ` <span class="qbadge">${nAct}</span>` : ''}</a></div>
  <form id="fcerca" class="fsearch" novalidate>
    <h2>${ic('search')} Camps de cerca</h2>
    <div class="fgrid">
      ${sel('tipus', 'Tipus activitat', FORMA.TIPUS)}${sel('modalitat', 'Modalitat', FORMA.MODALITATS)}${sel('linia', 'Línia', FORMA.LINIES)}
      ${sel('any', 'Any', any)}${sel('periode', 'Període', FORMA.PERIODES)}
      <div class="field fspan"><label class="l">Temàtica o paraula clau</label><div class="search">${ic('search')}<input class="in" name="tematica" list="ftemes" value="${esc(FS.tematica)}" placeholder="Ex.: reanimació, ofimàtica…"></div><datalist id="ftemes">${temes.map(t => `<option>${esc(t)}</option>`).join('')}</datalist></div>
    </div>
    <div class="fmore">
      <details ${FS.gerencia || FS.centre ? 'open' : ''}><summary>${ic('map')} Selecció d'ubicació</summary><div class="fgrid2">${sel('gerencia', 'Gerència territorial', FORMA.GERENCIES)}
        <div class="field"><label class="l">SAP / Centre</label><select class="in" name="centre"></select></div></div></details>
      <details ${FS.grup ? 'open' : ''}><summary>${ic('users')} Selecció de categoria</summary><div class="fgrid2">${sel('grup', 'Adreçat a', FORMA.GRUPS)}</div></details>
    </div>
    <div class="fbtns"><button type="button" class="btn" id="fnet">${ic('x')} Netejar</button><button class="btn orange">${ic('search')} Cercar</button></div>
  </form>
  <div class="fres"><h2>Resultat de la cerca <span id="fcount"></span></h2>
    <div class="fchips"><label class="chip"><input type="checkbox" id="fob" ${FS.obertes ? 'checked' : ''}> Només amb inscripció oberta</label><label class="chip"><input type="checkbox" id="fac" ${FS.acreditades ? 'checked' : ''}> Acreditades</label>
    <select class="in sm" id="ford"><option value="inici">Ordenar per data d'inici</option><option value="limit">Per data màxima d'inscripció</option><option value="titol">Per títol</option></select></div></div>
  <div id="flist" class="fgridres"></div>`;
  const f = $('#fcerca');
  const centres = () => { const l = f.gerencia.value ? FORMA.CENTRES[f.gerencia.value] : Object.values(FORMA.CENTRES).flat(); f.centre.innerHTML = `<option value="">Tots</option>${l.map(c => `<option ${c === FS.centre ? 'selected' : ''}>${esc(c)}</option>`).join('')}`; };
  f.gerencia.onchange = centres; centres();
  f.onsubmit = e => { e.preventDefault(); Object.assign(FS, formData(f)); pintaFormacio(); $('#fcount').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $('#fnet').onclick = () => { FS = FS0(); vFormacio(); };
  $('#fob').onchange = e => { FS.obertes = e.target.checked; pintaFormacio(); };
  $('#fac').onchange = e => { FS.acreditades = e.target.checked; pintaFormacio(); };
  $('#ford').value = FS.ordre; $('#ford').onchange = e => { FS.ordre = e.target.value; pintaFormacio(); };
  pintaFormacio();
}
function pintaFormacio(mes) {
  FMOSTRA = mes ? FMOSTRA + FPAG : FPAG;
  const avui = avuiISO(), q = FS.tematica.trim().toLowerCase();
  const trim = d => FORMA.PERIODES[Math.floor((Number(d.slice(5, 7)) - 1) / 3)];
  let l = FD.cataleg.filter(a => (!FS.tipus || a.tipus === FS.tipus) && (!FS.modalitat || a.modalitat === FS.modalitat) && (!FS.linia || a.linia === FS.linia)
    && (!FS.any || a.inici.startsWith(FS.any)) && (!FS.periode || trim(a.inici) === FS.periode) && (!FS.gerencia || a.gerencia === FS.gerencia) && (!FS.centre || a.centre === FS.centre)
    && (!FS.grup || a.adrecat.includes(FS.grup)) && (!q || (a.titol + ' ' + a.tematica + ' ' + a.linia + ' ' + a.codi).toLowerCase().includes(q))
    && (!FS.obertes || FORMA.estat(a, avui) === 'Inscripció oberta') && (!FS.acreditades || a.credits > 0));
  l = l.sort((a, b) => FS.ordre === 'titol' ? a.titol.localeCompare(b.titol) : a[FS.ordre].localeCompare(b[FS.ordre]));
  $('#fcount').textContent = `· ${l.length} ${l.length === 1 ? 'activitat' : 'activitats'}`;
  $('#flist').innerHTML = l.length ? l.slice(0, FMOSTRA).map(actCard).join('') + (l.length > FMOSTRA ? `<div class="fmes"><button class="btn" onclick="pintaFormacio(true)">Mostrar-ne més (${l.length - FMOSTRA} més)</button></div>` : '') : `<div class="empty" style="grid-column:1/-1">${ic('search').replace('<svg', '<svg width="34" height="34"')}<p>No hi ha cap activitat amb aquests criteris.<br>Prova de treure algun filtre.</p></div>`;
}
function actBoto(a) {
  const e = FORMA.estat(a, avuiISO());
  if (fActiva(a.id)) return `<span class="cja">${ic('check')} Sol·licitada</span>`;
  if (e === 'Inscripció oberta') return `<button class="btn orange sm" onclick="event.stopPropagation();detallAct('${a.id}',true)">Inscriure'm</button>`;
  return `<span class="fclosed">${e}</span>`;
}
function actCard(a) {
  const e = FORMA.estat(a, avuiISO()), d = diesFins(a.limit), lliures = a.places - a.ocupades, pc = Math.round(a.ocupades / a.places * 100);
  return `<article class="acard t-${TCOL[a.tipus]} ${e !== 'Inscripció oberta' ? 'off' : ''}" onclick="detallAct('${a.id}')" tabindex="0">
    <div class="atop"><span class="atip">${esc(a.tipus)}</span><span class="amod">${ic(MIC[a.modalitat])} ${esc(a.modalitat)}</span>${a.credits ? `<span class="acred">${ic('award')} ${numCa(a.credits)} crèdits</span>` : ''}</div>
    <h3>${esc(a.titol)}</h3><p class="acodi">${a.codi} · Edició ${a.edicio} · ${esc(a.linia)}</p>
    <ul class="ameta"><li>${ic('clip')} ${a.inici === a.fi ? fmtD(a.inici) : `${fmtD(a.inici)} – ${fmtD(a.fi)}`}</li><li>${ic('clock')} ${numCa(a.hores)} hores</li><li>${ic('map')} ${esc(a.centre)}</li></ul>
    <div class="aplaces"><div class="cbar"><i style="width:${pc}%;${pc >= 90 ? 'background:#f97316' : ''}"></i></div><span>${lliures > 0 ? `<b>${lliures}</b> ${lliures === 1 ? 'plaça lliure' : 'places lliures'} de ${a.places}` : 'Sense places lliures'}</span></div>
    <div class="cfoot"><span class="cdies ${e === 'Inscripció oberta' && d <= 7 ? 'urg' : ''}">${e === 'Inscripció oberta' ? `${ic('clock')} Inscripció fins al ${fmtD(a.limit).slice(0, 5)}` : ''}</span>${actBoto(a)}</div></article>`;
}
function detallAct(id, inscriu) {
  const a = FD.cataleg.find(x => x.id === id), e = FORMA.estat(a, avuiISO()), act = fActiva(id), pot = !act && e === 'Inscripció oberta';
  openModal(`<div class="mh"><h3>${esc(a.titol)}</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div>
  <div class="mb"><div class="atop" style="margin-bottom:12px"><span class="atip t-${TCOL[a.tipus]}">${esc(a.tipus)}</span><span class="amod">${ic(MIC[a.modalitat])} ${esc(a.modalitat)}</span>${a.credits ? `<span class="acred">${ic('award')} ${numCa(a.credits)} crèdits</span>` : '<span class="amod">No acreditada</span>'}</div>
    <p style="margin-top:0">${esc(a.descripcio)}</p>
    <dl class="kv"><dt>Codi / edició</dt><dd>${a.codi} · Edició ${a.edicio}</dd><dt>Línia</dt><dd>${esc(a.linia)}</dd><dt>Temàtica</dt><dd>${esc(a.tematica)}</dd>
      <dt>Dates</dt><dd>${a.inici === a.fi ? fmtD(a.inici) : `${fmtD(a.inici)} – ${fmtD(a.fi)}`}</dd><dt>Horari</dt><dd>${esc(a.horari)}</dd><dt>Durada</dt><dd>${numCa(a.hores)} hores</dd>
      <dt>Lloc</dt><dd>${esc(a.centre)}${a.gerencia !== 'Formació virtual' ? ` · ${esc(a.gerencia)}` : ''}</dd><dt>Adreçat a</dt><dd>${a.adrecat.map(esc).join(', ')}</dd>
      <dt>Places</dt><dd>${a.places - a.ocupades} lliures de ${a.places}</dd><dt>Inscripció fins al</dt><dd>${fmtD(a.limit)} · ${e}</dd></dl>
    ${pot ? `<form id="fins" novalidate style="margin-top:14px"><div class="field"><label class="l">Motiu o comentari (opcional)</label><textarea class="in" name="motiu" rows="2" maxlength="300" placeholder="Per què t'interessa aquesta activitat?"></textarea></div>
      <label class="chkline"><input type="checkbox" name="accepta"> Tinc el vistiplau del meu comandament per assistir-hi.</label></form>` : ''}
    ${act ? `<div class="note ok" style="margin-top:14px">${ic('check')}<div>Ja has sol·licitat aquesta activitat el ${fmtD(act.data)}. La pots consultar a <a href="#/formacio/inscripcions" onclick="closeModal()">Les meves inscripcions</a>.</div></div>` : ''}
  </div><div class="mf"><button class="btn" onclick="closeModal()">Tancar</button>${pot ? `<button class="btn orange" id="finsok">${ic('check')} Inscriure'm</button>` : ''}</div>`);
  if (pot) {
    const f = $('#fins'); if (inscriu) f.accepta.focus();
    $('#finsok').onclick = () => busy($('#finsok'), async () => {
      try { FD = await api('/api/formacio', { method: 'POST', body: { accio: 'inscriu', dades: { id, motiu: f.motiu.value, accepta: f.accepta.checked } } }); closeModal(); toast("Inscripció sol·licitada"); pintaFormacio(); }
      catch (er) { showErr(f, er.message); toast(er.message); }
    });
  }
}
function fInscripcions() {
  const l = [...FD.inscripcions].reverse(), act = l.filter(i => i.estat !== 'Anul·lada');
  const hores = act.reduce((s, i) => s + i.hores, 0), cred = act.reduce((s, i) => s + (i.credits || 0), 0);
  $('#app').innerHTML = `<div class="fhead"><div><h1 class="page-title" style="margin:0">Les meves inscripcions</h1><p class="page-sub" style="margin:4px 0 0">Activitats formatives que has sol·licitat.</p></div>
    <a class="btn orange" href="#/formacio">${ic('search')} Cercar activitats</a></div>
  <div class="fkpis"><div><b>${act.length}</b><span>sol·licituds actives</span></div><div><b>${numCa(hores)}</b><span>hores de formació</span></div><div><b>${numCa(Math.round(cred * 10) / 10)}</b><span>crèdits previstos</span></div></div>
  ${l.length ? `<div class="tablewrap"><table><thead><tr><th>Codi</th><th>Activitat</th><th>Dates</th><th>Modalitat</th><th>Sol·licitada</th><th>Estat</th><th></th></tr></thead><tbody>
  ${l.map(i => `<tr><td><b>${i.codi}</b><br><small class="hint">Edició ${i.edicio}</small></td><td class="nomc"><a href="javascript:detallAct('${i.id}')">${esc(i.titol)}</a><br><small class="hint">${esc(i.centre)}</small></td>
    <td>${fmtD(i.inici)}${i.fi !== i.inici ? ' – ' + fmtD(i.fi) : ''}</td><td>${esc(i.modalitat)}</td><td>${fmtD(i.data)}</td>
    <td><span class="pill ${i.estat === 'Anul·lada' ? 'e-AII' : 'e-PVA'}"><i></i>${i.estat}</span></td>
    <td class="acts">${i.estat !== 'Anul·lada' && i.inici > avuiISO() ? `<button class="btn sm" style="color:var(--bad)" onclick="anulaAct('${i.id}')">Anul·lar</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`
  : `<div class="empty">${ic('list').replace('<svg', '<svg width="34" height="34"')}<p>Encara no t'has inscrit a cap activitat.</p><a class="btn orange" href="#/formacio">Veure l'oferta formativa</a></div>`}
  <div class="note" style="margin-top:16px">${ic('info')}<div>Les sol·licituds queden pendents d'admissió per part de la unitat de formació. Pots anul·lar-les fins al dia abans de l'inici.</div></div>`;
}
async function anulaAct(id) {
  if (!(await confirma({ t: 'Anul·lar la inscripció', m: 'Vols anul·lar la inscripció a aquesta activitat formativa?', ok: 'Anul·lar', perill: true }))) return;
  try { FD = await api('/api/formacio', { method: 'POST', body: { accio: 'anula', dades: { id } } }); toast('Inscripció anul·lada'); fInscripcions(); } catch (er) { toast(er.message); }
}

/* =================== Trasllat obert i permanent =================== */
const TSUBS = {
  inscripcio: ['Fer inscripció', 'Inscripcions', 'plus', 'Demana el trasllat a altres centres de la teva categoria'],
  modifica: ['Modificar inscripció', 'Inscripcions', 'edit', 'Canvia els destins, la jornada o el torn'],
  renuncia: ['Renunciar inscripció', 'Inscripcions', 'xcircle', 'Retira la teva sol·licitud de trasllat'],
  inscripcions: ['Les meves inscripcions', 'Consultes', 'list', 'Destins sol·licitats i estat de cada inscripció'],
  renuncies: ['Les meves renúncies', 'Consultes', 'archive', 'Historial de renúncies fetes'],
};
let TD = null, TD_JUST = null;
const trasMenu = () => [['Inici', '#/trasllat', !location.hash.split('/')[2]],
  ['Què vols fer?', null, !!location.hash.split('/')[2], [
    { t: 'Inscripcions', sub: Object.entries(TSUBS).filter(([, v]) => v[1] === 'Inscripcions').map(([k, v]) => ({ t: v[0], h: '#/trasllat/' + k })) },
    { t: 'Consultes', sub: Object.entries(TSUBS).filter(([, v]) => v[1] === 'Consultes').map(([k, v]) => ({ t: v[0], h: '#/trasllat/' + k })) }]]];
const tActives = () => TD.inscripcions.filter(i => i.estat === 'Activa');

async function vTrasllat(sub) {
  if (!TSUBS[sub]) sub = '';
  header('Trasllat obert i permanent', trasMenu(), sub ? `Què vols fer? › ${TSUBS[sub][1]} › ${TSUBS[sub][0]}` : 'Què vols fer?');
  TD = await api('/api/trasllat');
  if (!sub) {
    const act = tActives(), nd = act.reduce((s, i) => s + i.destins.length, 0), r0 = TD.resolucions[0];
    const comptes = { inscripcions: act.length, renuncies: TD.inscripcions.length - act.length };
    const tiles = g => Object.entries(TSUBS).filter(([, v]) => v[1] === g).map(([k, v]) => `<a class="qtile" href="#/trasllat/${k}">
      <span class="qic">${ic(v[2])}</span><span class="qtx"><b>${v[0]}</b><small>${v[3]}</small></span>${comptes[k] ? `<span class="qbadge">${comptes[k]}</span>` : ''}<span class="qarr">›</span></a>`).join('');
    const pas = (n, t, d) => `<li><span>${n}</span><b>${t}</b><small>${d}</small></li>`;
    $('#app').innerHTML = `<div class="qvf tras">
      <div class="qhero thero"><div class="thero-ic">${ic('map')}</div><div><p class="qkick">Mobilitat del personal fix</p><h1>Trasllat obert i permanent</h1>
        <p>Demana canvi de destí en qualsevol moment de l'any. Les sol·licituds es resolen cada trimestre.</p></div>
        <div class="qstats"><div><b>${act.length}</b><span>inscripcions actives</span></div><div><b>${nd}</b><span>destins sol·licitats</span></div><div><b>${diesFins(r0.tall)}</b><span>dies per al proper tall</span></div></div></div>
      <h2 class="tqvf">Què vols fer?</h2>
      <div class="tacc">${Object.entries(TSUBS).map(([k, v]) => `<a class="tbtn ${v[1] === 'Consultes' ? 'cons' : ''}" href="#/trasllat/${k}"><span class="tbic">${ic(v[2])}</span>
        <span class="tbtag">${v[1] === 'Consultes' ? 'Consulta' : 'Inscripció'}</span><b>${v[0]}</b><small>${v[3]}</small>${comptes[k] ? `<span class="qbadge">${comptes[k]}</span>` : ''}</a>`).join('')}</div>
      <div class="qsec"><h2>Com funciona</h2></div>
      <ol class="tsteps">${pas(1, 'Inscriu-te', 'Indica la categoria de la teva plaça en propietat.')}${pas(2, 'Tria fins a 5 destins', 'Per ordre de preferència: gerència i, si vols, centre.')}${pas(3, 'Data de tall', "L'últim dia de cada trimestre es tanquen les sol·licituds.")}${pas(4, 'Resolució', 'Es publica unes setmanes després del tall.')}</ol>
      <div class="qsec"><h2>Properes resolucions</h2></div>
      <div class="tres">${TD.resolucions.map((r, k) => `<article class="tcard ${k ? '' : 'next'}"><span class="tq">${r.trimestre}</span>
        <div class="tdate"><b>${fmtD(r.tall).slice(0, 5)}</b><span>${r.tall.slice(0, 4)}</span></div>
        <p>Data de tall per a les inscripcions</p><small>${ic('clock')} Publicació prevista: ${fmtD(r.publicacio)}</small>${k ? '' : `<span class="tnext">Propera · queden ${diesFins(r.tall)} dies</span>`}</article>`).join('')}</div>
      <div class="note" style="margin-top:18px">${ic('info')}<div>Podeu utilitzar la barra del menú o fer clic sobre alguna de les opcions mostrades en aquesta pàgina inicial. Centres d'exemple: aquest prototip no té cap validesa.</div></div></div>`;
    return;
  }
  $('#app').innerHTML = `<h1 class="page-title">${TSUBS[sub][0]}</h1><div id="tbody"></div>
    <p style="margin-top:22px"><a class="btn" href="#/trasllat">← Què vols fer?</a></p>`;
  ({ inscripcio: tInscripcio, modifica: tModifica, renuncia: tRenuncia, inscripcions: tInscripcions, renuncies: tRenuncies })[sub]($('#tbody'));
  if (TD_JUST && sub === 'inscripcions') { const n = TD_JUST; TD_JUST = null; setTimeout(() => toast(`Inscripció ${n} registrada`)); }
}

/* Editor de destins per ordre de preferència */
function destinsEditor(el, inicial) {
  let l = inicial && inicial.length ? inicial.map(x => ({ ...x })) : [{ gerencia: '', centre: '' }];
  const pinta = () => {
    el.innerHTML = `<ol class="dlist">${l.map((x, i) => `<li><span class="dnum">${i + 1}</span>
      <select class="in" data-i="${i}" data-k="gerencia"><option value="">Gerència territorial…</option>${TRAS.GERENCIES.map(g => `<option ${g === x.gerencia ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select>
      <select class="in" data-i="${i}" data-k="centre" ${x.gerencia ? '' : 'disabled'}><option value="">Qualsevol centre de la gerència</option>${(TRAS.CENTRES[x.gerencia] || []).map(c => `<option ${c === x.centre ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <span class="dbtns"><button type="button" class="ibtn" data-up="${i}" title="Pujar" ${i ? '' : 'disabled'}>▲</button><button type="button" class="ibtn" data-down="${i}" title="Baixar" ${i < l.length - 1 ? '' : 'disabled'}>▼</button><button type="button" class="ibtn" data-del="${i}" title="Treure" ${l.length > 1 ? '' : 'disabled'}>${ic('x')}</button></span></li>`).join('')}</ol>
      ${l.length < TRAS.MAX_DESTINS ? `<button type="button" class="btn sm" id="dadd">${ic('plus')} Afegir un altre destí</button>` : `<p class="hint">Has arribat al màxim de ${TRAS.MAX_DESTINS} destins.</p>`}`;
    el.querySelectorAll('select').forEach(s => s.onchange = () => { const x = l[s.dataset.i]; x[s.dataset.k] = s.value; if (s.dataset.k === 'gerencia') x.centre = ''; pinta(); });
    el.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const i = +b.dataset.up; [l[i - 1], l[i]] = [l[i], l[i - 1]]; pinta(); });
    el.querySelectorAll('[data-down]').forEach(b => b.onclick = () => { const i = +b.dataset.down; [l[i + 1], l[i]] = [l[i], l[i + 1]]; pinta(); });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { l.splice(+b.dataset.del, 1); pinta(); });
    const add = el.querySelector('#dadd'); if (add) add.onclick = () => { l.push({ gerencia: '', centre: '' }); pinta(); };
  };
  pinta();
  return () => l.filter(x => x.gerencia);
}
const prefCamps = (i = {}) => `<div class="grid2">
  <div class="field"><label class="l">Jornada <span class="req">*</span></label><select class="in" name="jornada"><option value="">Selecciona…</option>${TRAS.JORNADES.map(o => `<option ${o === i.jornada ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
  <div class="field"><label class="l">Torn preferent <span class="req">*</span></label><select class="in" name="torn"><option value="">Selecciona…</option>${TRAS.TORNS.map(o => `<option ${o === i.torn ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
  <div class="field span2"><label class="l">Observacions</label><textarea class="in" name="observacions" rows="2" maxlength="500">${esc(i.observacions || '')}</textarea></div></div>`;

function tInscripcio(el) {
  el.innerHTML = `<form id="tf" class="tform" novalidate>
    <section><h3><span>1</span> La teva plaça</h3><div class="grid2"><div class="field"><label class="l">Categoria de la plaça en propietat <span class="req">*</span></label>
      <select class="in" name="categoria"><option value="">Selecciona…</option>${TRAS.CATEGORIES.map(c => `<option>${esc(c)}</option>`).join('')}</select></div></div>
      <label class="chkline"><input type="checkbox" name="propietat"> Declaro que ocupo una plaça en propietat d'aquesta categoria.</label></section>
    <section><h3><span>2</span> Destins per ordre de preferència <small>(fins a ${TRAS.MAX_DESTINS})</small></h3><div id="tdest"></div></section>
    <section><h3><span>3</span> Preferències</h3>${prefCamps()}</section>
    <div class="actions"><button class="btn orange">${ic('check')} Registrar la inscripció</button></div></form>`;
  const f = $('#tf'), destins = destinsEditor($('#tdest'));
  f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.orange'), async () => {
    try { TD = await api('/api/trasllat', { method: 'POST', body: { accio: 'inscriu', dades: { ...formData(f), propietat: f.propietat.checked, destins: destins() } } }); TD_JUST = TD.resultat; location.hash = '#/trasllat/inscripcions'; }
    catch (er) { showErr(f, er.message); toast(er.message); } }); };
}
function tSelect(l) { return `<div class="field"><label class="l">Inscripció <span class="req">*</span></label><select class="in" name="num">${l.map(i => `<option value="${i.num}">${i.num} · ${esc(i.categoria)}</option>`).join('')}</select></div>`; }
const tSense = t => `<div class="empty"><p>${t}</p><a class="btn orange" href="#/trasllat/inscripcio">${ic('plus')} Fer inscripció</a></div>`;
function tModifica(el, num) {
  const act = tActives(); if (!act.length) return el.innerHTML = tSense('No tens cap inscripció activa per modificar.');
  num = num || location.hash.split('/')[3] || act[0].num;
  el.innerHTML = `<form id="tf" class="tform" novalidate><section><div class="grid2">${tSelect(act)}</div></section>
    <section><h3><span>1</span> Destins per ordre de preferència <small>(fins a ${TRAS.MAX_DESTINS})</small></h3><div id="tdest"></div></section>
    <section><h3><span>2</span> Preferències</h3><div id="tpref"></div></section>
    <div class="actions"><button class="btn orange">${ic('check')} Desar els canvis</button></div></form>`;
  const f = $('#tf'); let destins;
  const carrega = () => { const i = act.find(x => x.num === f.num.value); destins = destinsEditor($('#tdest'), i.destins); $('#tpref').innerHTML = prefCamps(i); };
  f.num.value = act.some(i => i.num === num) ? num : act[0].num; f.num.onchange = carrega; carrega();
  f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.orange'), async () => {
    try { TD = await api('/api/trasllat', { method: 'POST', body: { accio: 'modifica', dades: { ...formData(f), destins: destins() } } }); f.querySelector('.alert')?.remove(); toast('Inscripció modificada'); }
    catch (er) { showErr(f, er.message); toast(er.message); } }); };
}
function tRenuncia(el) {
  const act = tActives(); if (!act.length) return el.innerHTML = tSense('No tens cap inscripció activa.');
  el.innerHTML = `<form id="tr" style="max-width:640px" novalidate>${tSelect(act)}
    <div class="field"><label class="l">Motiu <span class="req">*</span></label><select class="in" name="motiu"><option value="">Selecciona…</option>${TRAS.MOTIUS.map(m => `<option>${esc(m)}</option>`).join('')}</select></div>
    <div class="field"><label class="l">Observacions</label><textarea class="in" name="obs_renuncia" rows="2" maxlength="500"></textarea></div>
    <div class="note warn" style="margin:10px 0">${ic('info')}<div>Si renuncies, la inscripció no entrarà a cap resolució. Si més endavant vols tornar a demanar el trasllat, hauràs de fer una inscripció nova.</div></div>
    <label class="chkline"><input type="checkbox" name="confirma"> Confirmo que vull renunciar a aquesta inscripció.</label>
    <div class="actions"><button class="btn" style="color:var(--bad)">${ic('x')} Renunciar</button></div></form>`;
  const f = $('#tr'); const n = location.hash.split('/')[3]; if (n && act.some(i => i.num === n)) f.num.value = n;
  f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('.actions .btn'), async () => {
    try { TD = await api('/api/trasllat', { method: 'POST', body: { accio: 'renuncia', dades: { ...formData(f), confirma: f.confirma.checked } } }); toast('Renúncia registrada'); location.hash = '#/trasllat/renuncies'; }
    catch (er) { showErr(f, er.message); } }); };
}
function tInscripcions(el) {
  const l = [...TD.inscripcions].reverse();
  if (!l.length) return el.innerHTML = tSense('Encara no tens cap inscripció de trasllat.');
  el.innerHTML = `<div class="tlist">${l.map(i => `<article class="tins ${i.estat === 'Activa' ? '' : 'off'}">
    <div class="ttop"><div><span class="ccodi">${i.num}</span><h3>${esc(i.categoria)}</h3></div><span class="pill ${i.estat === 'Activa' ? 'e-C' : 'e-AII'}"><i></i>${i.estat}</span></div>
    <div class="tcols"><div><h4>Destins sol·licitats</h4><ol class="tdests">${i.destins.map(d => `<li><b>${esc(d.gerencia)}</b><span>${esc(d.centre || 'Qualsevol centre')}</span></li>`).join('')}</ol></div>
      <div><h4>Preferències</h4><dl class="kv"><dt>Jornada</dt><dd>${esc(i.jornada)}</dd><dt>Torn</dt><dd>${esc(i.torn)}</dd><dt>Data d'alta</dt><dd>${fmtD(i.data)}</dd>${i.modificada ? `<dt>Modificada</dt><dd>${fmtD(i.modificada)}</dd>` : ''}${i.renuncia ? `<dt>Renúncia</dt><dd>${fmtD(i.renuncia.data)} · ${esc(i.renuncia.motiu)}</dd>` : ''}</dl></div></div>
    ${i.estat === 'Activa' ? `<div class="tacts"><span class="hint">${ic('clock')} Entra a la resolució del ${TD.resolucions[0].trimestre} (tall ${fmtD(TD.resolucions[0].tall)})</span><span><a class="btn sm" href="#/trasllat/modifica/${i.num}">${ic('edit')} Modificar</a> <a class="btn sm" style="color:var(--bad)" href="#/trasllat/renuncia/${i.num}">Renunciar</a></span></div>` : ''}
  </article>`).join('')}</div>`;
}
function tRenuncies(el) {
  const l = TD.inscripcions.filter(i => i.estat === 'Renunciada').reverse();
  el.innerHTML = l.length ? `<div class="tablewrap"><table><thead><tr><th>Núm. inscripció</th><th>Categoria</th><th>Data renúncia</th><th>Motiu</th></tr></thead><tbody>
    ${l.map(i => `<tr><td><b>${i.num}</b></td><td class="nomc">${esc(i.categoria)}</td><td>${fmtD(i.renuncia.data)}</td><td>${esc(i.renuncia.motiu)}${i.renuncia.observacions ? `<br><small class="hint">${esc(i.renuncia.observacions)}</small>` : ''}</td></tr>`).join('')}</tbody></table></div>`
    : `<div class="empty"><p>No has renunciat a cap inscripció.</p></div>`;
}

/* =================== Cita prèvia amb recursos humans =================== */
let CT = null, CTN = null, CT_PRE = ''; // estat del servidor · esborrany de la cita nova · motiu preseleccionat
const PEND = /^(PVA\/PCL|PVA|PCL|AII)$/;
const DIES_SET = ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte'];
const dataLlarga = d => { const x = new Date(d + 'T12:00:00'); return `${DIES_SET[x.getDay()]} ${x.getDate()} de ${MESOS[x.getMonth()]}`.replace(/ de ([aeiou])/, " d'$1"); };
const ofiDe = id => CITA.OFICINES.find(o => o.id === id) || { nom: id, lloc: '' };

async function citaMeves(el) {
  CT = await api('/api/cites');
  const avui = avuiISO(), totes = CT.cites.map(c => ({ ...c, est: CITA.estatDe(c, avui) }));
  const prox = totes.filter(c => c.est === 'Confirmada').sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)), resta = totes.filter(c => c.est !== 'Confirmada');
  const mr = await api('/api/merits').catch(() => ({ merits: [] })), pend = mr.merits.filter(m => PEND.test(m.estat)); CT._merits = mr.merits;
  el.innerHTML = `<div class="ctwrap">
    <section class="cthero"><div class="cthic">${ic('clock')}</div><div><h3>Cita prèvia amb la unitat de selecció</h3>
      <p>Demana hora per portar els documents dels mèrits pendents de validar (títol, experiència, formació), presentar un justificant o una al·legació, o fer una consulta sobre la borsa.</p></div>
      <a class="btn orange" href="#/borsa/cita/nova">${ic('plus')} Demanar cita</a></section>
    ${pend.length ? `<a class="ctpend" href="#/borsa/cita/nova" onclick="CT_PRE='validar'">${ic('upload')}<span><b>Tens ${pend.length} ${pend.length === 1 ? 'mèrit pendent' : 'mèrits pendents'} de validar</b><small>Demana cita per portar-ne els certificats originals</small></span><span class="qarr">›</span></a>` : ''}
    <h3 class="cth3">Properes cites</h3>
    ${prox.length ? `<div class="ctlist">${prox.map(c => targetaCita(c, true)).join('')}</div>` : `<div class="empty"><b>No tens cap cita pendent</b>Quan en demanis una, la veuràs aquí.<br><br><a class="btn orange" href="#/borsa/cita/nova">${ic('plus')} Demanar cita</a></div>`}
    ${resta.length ? `<details class="cthist"><summary>Cites passades i anul·lades (${resta.length})</summary><div class="ctlist">${resta.map(c => targetaCita(c)).join('')}</div></details>` : ''}
    <div class="note" style="margin-top:18px">${ic('info')}<div>Oficines i horaris d'exemple: aquest prototip no envia cap cita real. Pots tenir fins a ${CITA.MAX_ACTIVES} cites pendents alhora.</div></div></div>`;
}
function targetaCita(c, activa) {
  const x = new Date(c.data + 'T12:00:00'), o = ofiDe(c.oficina), M = CITA.MOTIUS[c.motiu] || {}, dies = diesFins(c.data);
  const ms = (CT._merits || []).length ? c.merits.map(k => CT._merits.find(m => m.codi === k)).filter(Boolean) : [];
  return `<article class="ctc ${activa ? '' : 'old'}"><div class="ctd"><span>${MESOS[x.getMonth()].slice(0, 3)}</span><b>${x.getDate()}</b><small>${c.hora}</small></div>
    <div class="ctb"><div class="ctt"><b>${esc(M.t || c.motiu)}</b><span class="lst ${c.est === 'Confirmada' ? 'ok' : c.est === 'Realitzada' ? 'info' : 'muted'}">${c.est}</span>${activa ? `<span class="ctq">${dies === 1 ? 'Demà' : `D'aquí a ${dies} dies`}</span>` : ''}</div>
      <p>${ic(c.modalitat === 'Telefònica' ? 'phone' : 'map')} ${c.modalitat === 'Telefònica' ? `Et trucarem al ${esc(c.telefon)}` : `${esc(o.nom)} · ${esc(o.lloc)}`}</p>
      <p class="ctm">${esc(c.ambit)} · ${dataLlarga(c.data)} a les ${c.hora} · <span class="codi">${c.id}</span></p>
      ${c.merits.length ? `<details class="ctms"><summary>${c.merits.length} ${c.merits.length === 1 ? 'mèrit' : 'mèrits'} per validar</summary><ul>${(ms.length ? ms : c.merits.map(k => ({ codi: k, nom: '' }))).map(m => `<li><span class="codi">${m.codi}</span> ${esc(m.nom || '')}</li>`).join('')}</ul></details>` : ''}
      ${c.observacions ? `<p class="ctobs">«${esc(c.observacions)}»</p>` : ''}
      ${activa ? `<div class="ctacts"><button class="btn sm" onclick="citaICS('${c.id}')">${ic('dl')} Afegir al calendari</button><button class="btn sm" onclick="anulaCita('${c.id}')">${ic('x')} Anul·lar</button></div>` : ''}</div></article>`;
}
async function anulaCita(id) {
  if (!await confirma({ t: 'Anul·lar la cita', m: `Vols anul·lar la cita ${id}? L'hora quedarà lliure per a una altra persona.`, ok: 'Anul·lar', perill: true })) return;
  try { await api('/api/cites', { method: 'POST', body: { accio: 'anula', dades: { id } } }); toast('Cita anul·lada'); citaMeves($('#bbody')); } catch (er) { toast(er.message); }
}
function citaICS(id) {
  const c = CT.cites.find(x => x.id === id), o = ofiDe(c.oficina), t = (c.data + 'T' + c.hora).replace(/[-:]/g, '') + '00', [h, m] = c.hora.split(':').map(Number);
  const fi = c.data.replace(/-/g, '') + 'T' + String(h + Math.floor((m + 15) / 60)).padStart(2, '0') + String((m + 15) % 60).padStart(2, '0') + '00';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Portal RRHH prototip//CA', 'BEGIN:VEVENT', `UID:${c.id}@portal-rrhh`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART:${t}`, `DTEND:${fi}`, `SUMMARY:Cita RRHH: ${CITA.MOTIUS[c.motiu].t}`, `LOCATION:${c.modalitat === 'Telefònica' ? 'Telefònica' : o.nom + ' - ' + o.lloc}`,
    `DESCRIPTION:Codi ${c.id}${c.merits.length ? '\\nMèrits: ' + c.merits.join(', ') + '\\nPorta els originals.' : ''}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = c.id + '.ics'; a.click(); toast('Cita descarregada per al calendari');
}

async function citaNova(el) {
  const [mr, ct] = await Promise.all([api('/api/merits').catch(() => ({ merits: [] })), api('/api/cites')]), merits = mr.merits, pre = CT_PRE; CT = ct; CT_PRE = '';
  CTN = { motiu: CITA.MOTIUS[pre] ? pre : '', ambit: '', merits: new Set(merits.filter(m => /PVA/.test(m.estat)).map(m => m.codi)), oficina: 'rrhh', modalitat: 'Presencial', telefon: ME.telefon || '', data: '', hora: '', observacions: '', tots: false };
  const pinta = () => {
    const N = CTN, ag = CITA.agenda(N.oficina, avuiISO(), CT.cites), pend = merits.filter(m => PEND.test(m.estat)), llista = N.tots ? merits : pend;
    if (N.data && !ag.some(d => d.data === N.data && d.lliures.includes(N.hora))) N.hora = '';
    const pas = (n, t, p, html, ok) => `<section class="ctp ${ok ? 'ok' : ''}"><div class="astep"><span class="an">${ok ? ic('check') : n}</span><div><h4>${t}</h4><p>${p}</p></div></div>${html}</section>`;
    const pas2 = N.motiu === 'validar'
      ? pas(2, 'Quins mèrits portaràs?', 'Marca els mèrits dels quals portaràs el certificat original. Hem marcat els pendents de validar.',
        (merits.length ? `<div class="ctmt">${llista.length ? Object.entries(SECC).map(([ap, s]) => { const l = llista.filter(m => m.apartat === ap); return l.length ? `<div class="agrp"><div class="agh">${s.t}</div>${l.map(m => `<label class="ctmr"><input type="checkbox" data-codi="${m.codi}" ${N.merits.has(m.codi) ? 'checked' : ''}><span class="codi">${m.codi}</span><span class="ctmn">${esc(m.nom)}<small>${esc(m.subtipus || m.tipus)}</small></span>${estatPill(m.estat)}</label>`).join('')}</div>` : ''; }).join('') : '<p class="hint">No tens cap mèrit pendent de validar.</p>'}</div>
          <label class="chkline" style="margin-top:8px"><input type="checkbox" id="cttots" ${N.tots ? 'checked' : ''}> Mostrar també els mèrits ja validats</label>`
          : `<p class="hint">Encara no tens cap mèrit al currículum. <a href="#/curriculum/fc">Afegeix-los primer</a> i després demana cita.</p>`), N.merits.size > 0)
      : pas(2, 'De què és la cita?', 'Tria el tema i, si vols, explica breument què vols presentar o consultar.',
        `<div class="fcch" data-k="ambit">${CITA.AMBITS.map(a => `<label class="fcc"><input type="radio" name="ambit" value="${esc(a)}" ${a === N.ambit ? 'checked' : ''}><span>${esc(a)}</span></label>`).join('')}</div>
         <textarea class="in" id="ctobs" rows="2" maxlength="500" placeholder="Ex.: Vull presentar una al·legació a la resolució provisional" style="margin-top:10px">${esc(N.observacions)}</textarea>`, !!N.ambit);
    const mesos = []; ag.forEach(d => { const k = d.data.slice(0, 7); if (!mesos.includes(k)) mesos.push(k); });
    const cal = mesos.map(k => { const [y, mo] = k.split('-').map(Number), primer = new Date(y, mo - 1, 1), off = (primer.getDay() + 6) % 7, nd = new Date(y, mo, 0).getDate();
      const cel = []; for (let i = 0; i < off; i++) cel.push('<span></span>');
      for (let d = 1; d <= nd; d++) { const iso = `${k}-${String(d).padStart(2, '0')}`, a = ag.find(x => x.data === iso);
        cel.push(a && a.lliures.length ? `<button type="button" class="ctday ${iso === N.data ? 'on' : ''}" data-d="${iso}"><b>${d}</b><small>${a.lliures.length} h</small></button>` : `<span class="ctday off">${d}</span>`); }
      return `<div class="ctcal"><h5>${MESOS[mo - 1]} ${y}</h5><div class="ctgrid">${['dl', 'dt', 'dc', 'dj', 'dv', 'ds', 'dg'].map(x => `<i>${x}</i>`).join('')}${cel.join('')}</div></div>`; }).join('');
    const dia = ag.find(d => d.data === N.data), franja = (t, l) => l.length ? `<div class="cthf"><span>${t}</span><div class="fcch">${l.map(h => `<label class="fcc"><input type="radio" name="hora" value="${h}" ${h === N.hora ? 'checked' : ''}><span>${h}</span></label>`).join('')}</div></div>` : '';
    el.innerHTML = `<div class="ctwrap"><p class="page-sub" style="margin-top:0">Quatre passos i ja la tens. Pots anul·lar-la quan vulguis des de «Les meves cites».</p>
    <form id="ctf" novalidate>
      ${pas(1, 'Per què vols la cita?', 'Tria el motiu.', `<div class="ctmot">${Object.entries(CITA.MOTIUS).map(([k, m]) => `<label class="asub ${k === N.motiu ? 'on' : ''}"><input type="radio" name="motiu" value="${k}" ${k === N.motiu ? 'checked' : ''}><span class="aic">${ic(m.ic)}</span><span class="atx"><b>${m.t}</b><small>${m.d}</small></span><span class="ack">${ic('check')}</span></label>`).join('')}</div>`, !!N.motiu)}
      ${N.motiu ? pas2 : ''}
      ${N.motiu ? pas(3, 'On i com?', 'Tria l\'oficina i si vols atenció presencial o per telèfon.', `<div class="ctof">${CITA.OFICINES.map(o => `<label class="asub ${o.id === N.oficina ? 'on' : ''}"><input type="radio" name="oficina" value="${o.id}" ${o.id === N.oficina ? 'checked' : ''}><span class="aic">${ic('map')}</span><span class="atx"><b>${o.nom}</b><small>${o.lloc}</small></span><span class="ack">${ic('check')}</span></label>`).join('')}</div>
        <div class="fcch" style="margin-top:12px">${Object.entries(CITA.MODALITATS).map(([k, d]) => `<label class="fcc"><input type="radio" name="modalitat" value="${k}" ${k === N.modalitat ? 'checked' : ''}><span>${k}<small>${d}</small></span></label>`).join('')}</div>
        ${N.modalitat === 'Telefònica' ? `<div class="field" style="max-width:260px;margin-top:10px"><label class="l">Telèfon de contacte <span class="req">*</span></label><input class="in" id="cttel" inputmode="tel" maxlength="12" value="${esc(N.telefon)}" placeholder="600000000"></div>` : ''}
        ${N.motiu === 'validar' && N.modalitat === 'Telefònica' ? `<p class="hint">${ic('info')} Per validar documents cal portar els originals: et recomanem la cita presencial.</p>` : ''}`, true) : ''}
      ${N.motiu ? pas(4, 'Dia i hora', 'Els dies en blanc tenen hores lliures. Tria un dia i després l\'hora.', `<div class="ctcals">${cal}</div>
        ${dia ? `<div class="cthores"><b>${dataLlarga(dia.data)}</b>${franja('Matí', dia.lliures.filter(h => h < '14:00'))}${franja('Tarda', dia.lliures.filter(h => h >= '14:00'))}</div>` : ''}`, !!N.hora) : ''}
      ${N.motiu ? `<div class="ctres">${N.hora ? `${ic('clock')}<span><b>${CITA.MOTIUS[N.motiu].t}</b> · ${dataLlarga(N.data)} a les ${N.hora} · ${N.modalitat === 'Telefònica' ? 'per telèfon' : esc(ofiDe(N.oficina).nom)}</span>` : `${ic('info')}<span>Tria el dia i l'hora per confirmar la cita.</span>`}
        <button type="button" class="btn orange" id="ctok" ${N.hora ? '' : 'disabled'}>${ic('check')} Confirmar la cita</button></div>` : ''}
    </form></div>`;
    const f = $('#ctf');
    f.onchange = e => { const t = e.target;
      if (t.name === 'motiu') N.motiu = t.value; else if (t.name === 'ambit') N.ambit = t.value; else if (t.name === 'oficina') { N.oficina = t.value; N.hora = ''; }
      else if (t.name === 'modalitat') N.modalitat = t.value; else if (t.name === 'hora') N.hora = t.value; else if (t.id === 'cttots') N.tots = t.checked;
      else if (t.dataset.codi) { t.checked ? N.merits.add(+t.dataset.codi) : N.merits.delete(+t.dataset.codi); }
      if (t.id !== 'ctobs' && t.id !== 'cttel') { const y = scrollY; pinta(); scrollTo(0, y); if (t.name === 'hora' || t.dataset.d) $('#ctok')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
    f.oninput = e => { if (e.target.id === 'ctobs') N.observacions = e.target.value; if (e.target.id === 'cttel') N.telefon = e.target.value; };
    f.querySelectorAll('.ctday[data-d]').forEach(b => b.onclick = () => { N.data = b.dataset.d; N.hora = ''; const y = scrollY; pinta(); scrollTo(0, y); $('.cthores')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    const ok = $('#ctok'); if (ok) ok.onclick = () => busy(ok, async () => {
      try {
        const r = await api('/api/cites', { method: 'POST', body: { accio: 'demana', dades: { motiu: N.motiu, ambit: N.ambit, merits: [...N.merits], oficina: N.oficina, modalitat: N.modalitat, telefon: N.telefon, data: N.data, hora: N.hora, observacions: N.observacions } } });
        toast(`Cita confirmada: ${dataLlarga(r.resultat.data)} a les ${r.resultat.hora}`); location.hash = '#/borsa/cita/meves';
      } catch (er) { toast(er.message); }
    });
  };
  pinta();
}

async function route() {
  closeModal();
  document.querySelectorAll('.dd.open').forEach(d => d.classList.remove('open'));
  const h = location.hash || '#/login', [, page, arg] = h.split('/');
  document.body.dataset.mod = page || '';
  const publiques = { login: vLogin, alta: vAlta, recuperar: vRecuperar };
  if (!ME) { try { ME = await api('/api/jo'); } catch { ME = null; } }
  if (publiques[page]) { if (ME && page === 'login') return location.hash = '#/inici'; return publiques[page](); }
  if (!ME) return location.hash = '#/login';
  try {
    await ({ inici: vInici, clau: vClau, dades: vDades, curriculum: () => vCurriculum(arg), carrera: () => vCarrera(arg), borsa: () => vBorsa(arg, h.split('/')[3]), conv: () => vConv(arg), formacio: () => vFormacio(arg), trasllat: () => vTrasllat(arg) }[page] || vInici)();
  } catch (er) { toast(er.message); }
  window.scrollTo(0, 0);
}

/* ===== Mòbil: etiquetes per a les taules en format targeta i pestanyes lliscants ===== */
function adaptaMobil() {
  document.querySelectorAll('#app .tablewrap table').forEach(t => {
    const caps = [...t.querySelectorAll('thead th')].map(th => th.textContent.replace(/[▲▼]/g, '').trim());
    t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { if (!td.hasAttribute('data-label')) td.setAttribute('data-label', td.colSpan > 1 ? '' : caps[i] || ''); }));
  });
  document.querySelectorAll('#app .tabs').forEach(tb => {
    const on = tb.querySelector('a.on');
    if (on && tb.scrollWidth > tb.clientWidth && !tb.dataset.c) { tb.dataset.c = 1; tb.scrollLeft = on.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2; }
  });
}
new MutationObserver(adaptaMobil).observe(document.getElementById('app'), { childList: true, subtree: true });
window.addEventListener('hashchange', route);
route();
