'use strict';
/* =================== Utilitats =================== */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtD = d => d ? new Date(d.slice(0, 10) + 'T00:00').toLocaleDateString('ca-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
const fmtDT = d => d ? new Date(d.replace(' ', 'T') + 'Z').toLocaleString('ca-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

const I = { // icones SVG (traç)
  home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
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
function openModal(html) { $('#modal').innerHTML = html; $('#overlay').classList.add('on'); const f = $('#modal').querySelector('input:not([readonly]):not([type=hidden]),select,textarea'); f && f.focus(); }
function closeModal() { $('#overlay').classList.remove('on'); }
$('#overlay').addEventListener('mousedown', e => { if (e.target.id === 'overlay') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
function showErr(form, msg) { let a = form.querySelector('.alert'); if (!a) { a = document.createElement('div'); form.prepend(a); } a.className = 'alert err'; a.textContent = msg; a.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
async function busy(btn, fn) { const h = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>'; try { await fn(); } finally { btn.disabled = false; btn.innerHTML = h; } }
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
function header(title, menu, crumb) {
  const logged = !!ME;
  $('#header').innerHTML = `
  <div class="hbar">
    <div class="brand"><div class="mark">RH</div><span>Portal RRHH</span></div>
    <h1>${title}</h1>
    <div class="hicons">${logged ? `
      <button title="Inici" onclick="location.hash='#/inici'">${ic('home')}</button>
      <button title="Ajuda" onclick="ajuda()">${ic('book')}</button>
      <button title="Comunicar una incidència" onclick="incidencia()">${ic('mail')}</button>
      <button title="Tancar la sessió" onclick="logout()">${ic('out')}</button>` : ''}</div>
  </div>
  <nav class="menu">${menu.map(([t, h, on]) => `<a href="${h}" class="${on ? 'on' : ''}">${t}</a>`).join('')}</nav>
  <div class="userbar"><span class="crumb">${crumb || ''}</span>
    ${logged ? `<span class="tag">Carrera professional</span><span class="who"><span class="av">${esc(ME.nom[0] + ME.cognom1[0])}</span>${esc((ME.cognom1 + ' ' + ME.cognom2).trim().toUpperCase() + ', ' + ME.nom.toUpperCase())}</span>`
             : `<span class="who" style="font-weight:500;color:var(--muted)">${ic('user', '').replace('<svg', '<svg width="16" height="16"')} Desconnectat: <a href="#/login">Iniciar sessió</a></span>`}
  </div>`;
}
const mainMenu = active => [['Inici', '#/inici', active === 'inici'], ['Canvi de clau', '#/clau', active === 'clau'], ['Dades personals', '#/dades', active === 'dades']];
async function logout() { await api('/api/logout', { method: 'POST' }).catch(() => {}); ME = null; location.hash = '#/login'; toast('Sessió tancada'); }
function ajuda() {
  openModal(`<div class="mh"><h3>Ajuda</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div><div class="mb">
  <p><b>Com informar el currículum</b></p><ol style="padding-left:18px;margin:0 0 12px">
  <li>Entra a <b>Gestió de currículum</b> i tria la pestanya de l'apartat (formació continuada, docència…).</li>
  <li>Prem <b>Afegir noves dades</b>, omple els camps i adjunta el certificat en PDF o imatge.</li>
  <li>La dada queda <b>pendent de validar (PVA)</b>. Si no adjuntes document, queda com a <b>AII</b>.</li>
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
  const dis = t => `<span class="dis">● ${t} <small>No disponible</small></span>`;
  const card = (icon, t, items, wide) => `<section class="mcard ${wide ? 'wide' : ''}"><h3><span class="ic">${ic(icon)}</span>${t}</h3>${items.join('')}</section>`;
  $('#app').innerHTML = `
  <h1 class="page-title">Hola, ${esc(ME.nom)}</h1><p class="page-sub">Què vols fer avui?</p>
  <div class="menus">
    ${card('briefcase', 'Selecció i provisió', [dis('Convocatòries de selecció'), dis('Selecció temporal – Borsa de treball'), dis('Trasllat obert i permanent')])}
    ${card('clip', "Gestió de l'acompliment", [dis("Qüestionaris d'avaluació")])}
    ${card('award', 'Desenvolupament', [dis('Carrera professional'), dis('Formació')])}
    ${card('edit', 'Gestió curricular', [`<a href="#/curriculum/fc">Gestió de currículum <span>→</span></a>`])}
    ${card('bell', 'Notificacions personals', [dis('Descàrrega de certificats de formació (autoformatius)'), dis('Detall puntuació valoració definitiva de mèrits fase 1')], true)}
  </div>
  <div class="note" style="margin-top:18px">${ic('info')}<div>Si en algun moment es produeix un error en aquesta aplicació, envia una descripció de la incidència fent servir el <a href="javascript:incidencia()">formulari d'incidències</a>.</div></div>`;
}

/* =================== Canvi de clau / Dades personals =================== */
function vClau() {
  header('Sistema de gestió de recursos humans', mainMenu('clau'), 'Inici › Canvi de clau');
  $('#app').innerHTML = `<div style="max-width:520px"><h1 class="page-title">Canvi de clau</h1><p class="page-sub">Per seguretat, primer escriu la clau actual.</p>
  <form id="f">${pwField('actual', 'Clau actual', 'autocomplete="current-password" required')}${pwField('clau', 'Nova clau', 'autocomplete="new-password" required')}${pwField('clau2', 'Repetir nova clau', 'autocomplete="new-password" required')}
  <div class="actions"><button class="btn orange">Desar la nova clau</button></div></form></div>`;
  const f = $('#f'); bindMeter(f.clau);
  f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.orange'), async () => {
    try { await api('/api/canvi-clau', { method: 'POST', body: formData(f) }); f.reset(); f.querySelector('.alert')?.remove(); toast('Clau canviada correctament'); }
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
  fc:   { t: 'Formació continuada', camps: ['entitat', 'data_inici', 'data_fi', 'hores', 'credits', 'modalitat'], ajuda: "Cursos, tallers, jornades i congressos. Indica les hores i, si és acreditat, els crèdits. Adjunta el certificat d'assistència o aprofitament." },
  doc:  { t: 'Docència', camps: ['entitat', 'data_inici', 'data_fi', 'hores'], ajuda: "Activitat docent i tutories. Adjunta el certificat de l'entitat organitzadora." },
  rec:  { t: 'Recerca', camps: ['entitat', 'data_inici'], ajuda: "Publicacions, comunicacions, pòsters i projectes. A «Observacions» indica l'autoria i la referència." },
  alt:  { t: 'Altres coneixements', camps: ['entitat', 'data_inici', 'hores'], ajuda: 'Coneixements no inclosos en els altres apartats (informàtica, idiomes no oficials…).' },
  cert: { t: 'Altres certificacions', camps: ['entitat', 'data_inici', 'data_fi'], ajuda: 'Acreditacions professionals, premis, participació en comissions…' },
};
const CAMPS = { entitat: ['Entitat / centre', 'text', true], data_inici: ["Data d'inici", 'date', true], data_fi: ['Data de finalització', 'date'], hores: ['Hores', 'number'], credits: ['Crèdits', 'number'], modalitat: ['Modalitat', 'select', false, ['Presencial', 'En línia', 'Semipresencial']] };
const ESTAT_LLARG = { C: 'Correcte. Validat i classificat.', PCL: "Pendent de classificar. Encara no s'ha validat la classificació temàtica.", PVA: 'Pendent de validar. La documentació presentada està pendent de validar.', AII: 'Acreditació documental incompleta o incorrecta. La documentació acreditativa que es va presentar és incorrecta o insuficient.', DUP: "Duplicat. S'ha detectat un altre element igual." };
const estatPill = e => `<span class="pill e-${e}" title="${esc(ESTAT_LLARG[e])}"><i></i>${e}</span>`;
const chk = v => `<span class="chk ${v ? 'on' : ''}">${v ? ic('check') : ''}</span>`;

let CV = { ap: 'fc', merits: [], comptes: {}, q: '', adv: false, f: { tipus: '', estat: '', des: '', fins: '' }, sort: { k: 'data_inici', d: -1 }, pag: 1 };
const PER_PAG = 10;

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
  <nav class="tabs">${Object.entries(SECC).map(([k, v]) => `<a href="#/curriculum/${k}" class="${k === ap ? 'on' : ''}">${v.t}<span class="c">${CV.comptes[k] || 0}</span></a>`).join('')}</nav>
  <div class="sechead"><h2>${s.t}</h2><a href="javascript:ajudaApartat()">Ajuda sobre com informar ${s.t.toLowerCase()}</a></div>
  <div class="toolbar">
    <button class="btn orange" onclick="formMerit()">${ic('plus')} Afegir noves dades</button>
    <button class="btn" onclick="CV.q='';CV.adv=false;CV.f={tipus:'',estat:'',des:'',fins:''};CV.pag=1;vCurriculum(CV.ap)">${ic('list')} Mostrar dades introduïdes</button>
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
  ${page.map(m => `<tr>
    <td class="acts" style="white-space:nowrap"><button class="ibtn" title="Veure el detall" onclick="detall(${m.codi})">${ic('zoom')}</button><button class="ibtn" title="Historial d'estats" onclick="detall(${m.codi},true)">${ic('info')}</button>${m.doc_nom ? `<a class="ibtn pdf" title="Obrir el document: ${esc(m.doc_nom)}" href="/api/merits/${m.codi}/document" target="_blank" rel="noopener">${ic('pdf')}</a>` : ''}</td>
    <td class="code">${m.codi}</td><td>${esc(m.tipus)}</td><td>${esc(m.subtipus)}</td>
    <td><b style="font-weight:600">${esc(m.nom)}</b>${m.entitat ? `<div class="sub">${esc(m.entitat)}</div>` : ''}</td>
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

async function detall(codi, nomesHist) {
  const m = await api('/api/merits/' + codi);
  const s = SECC[m.apartat];
  const kv = [['Codi', m.codi], ['Apartat', s.t], ['Tipus', m.tipus], ['Subtipus', m.subtipus], ['Nom descriptiu', m.nom],
    ...s.camps.map(c => [CAMPS[c][0], CAMPS[c][1] === 'date' ? fmtD(m[c]) : (m[c] ?? '—')]), ['Observacions', m.observacions || '—'],
    ['Estat', `${estatPill(m.estat)} <span class="hint">${esc(ESTAT_LLARG[m.estat])}</span>`], ['Validació CC / AU', `${chk(m.cc)} CC &nbsp; ${chk(m.au)} AU`],
    ['Document', m.doc_nom ? `<a href="/api/merits/${m.codi}/document" target="_blank" rel="noopener">${esc(m.doc_nom)}</a>` : '<span style="color:var(--bad)">Sense document</span>']];
  const hist = `<ul class="timeline">${m.historial.map(h => `<li><time>${fmtDT(h.data)}</time>${esc(h.text)}</li>`).join('')}</ul>`;
  const editable = m.estat !== 'C';
  openModal(`<div class="mh"><h3>${nomesHist ? 'Historial' : 'Detall'} · ${m.codi}</h3>${estatPill(m.estat)}<button class="ibtn" onclick="closeModal()">${ic('x')}</button></div>
  <div class="mb">${nomesHist ? `<p style="margin-top:0"><b>${esc(m.nom)}</b></p>${hist}` : `<dl class="kv">${kv.map(([k, v]) => `<dt>${k}</dt><dd>${k === 'Estat' || k === 'Validació CC / AU' || k === 'Document' ? v : esc(v)}</dd>`).join('')}</dl><h2 class="sec" style="font-size:15px;margin-top:22px">Historial</h2>${hist}`}</div>
  <div class="mf">${editable ? `<button class="btn" style="color:var(--bad);margin-right:auto" onclick="esborra(${m.codi})">${ic('trash')} Eliminar</button><button class="btn" onclick="formMerit(${m.codi})">${ic('edit')} Modificar</button>` : '<span class="hint" style="margin-right:auto">Les dades validades no es poden modificar.</span>'}<button class="btn primary" onclick="closeModal()">Tancar</button></div>`);
}
async function esborra(codi) {
  if (!confirm('Vols eliminar aquesta dada? Aquesta acció no es pot desfer.')) return;
  try { await api('/api/merits/' + codi, { method: 'DELETE' }); closeModal(); toast('Dada eliminada'); vCurriculum(CV.ap); } catch (er) { toast(er.message); }
}

async function formMerit(codi) {
  const ap = CV.ap, s = SECC[ap], tipusCat = CAT.apartats[ap];
  const m = codi ? await api('/api/merits/' + codi) : { tipus: Object.keys(tipusCat)[0], subtipus: '' };
  const camp = c => { const [l, t, req, opts] = CAMPS[c]; const v = esc(m[c] ?? '');
    if (t === 'select') return `<div class="field"><label class="l">${l}</label><select class="in" name="${c}"><option value="">—</option>${opts.map(o => `<option ${o === m[c] ? 'selected' : ''}>${o}</option>`).join('')}</select></div>`;
    return `<div class="field"><label class="l">${l}${req ? ' <span class="req">*</span>' : ''}</label><input class="in" type="${t}" name="${c}" value="${v}" ${t === 'number' ? 'min="0" step="0.1"' : ''} ${t === 'date' ? `max="${new Date().toISOString().slice(0, 10)}"` : ''}></div>`; };
  openModal(`<div class="mh"><h3>${codi ? 'Modificar dada ' + codi : 'Afegir noves dades'} · ${s.t}</h3><button class="ibtn" onclick="closeModal()">${ic('x')}</button></div>
  <form id="fm" class="mb" novalidate>
    <div class="grid2">
      <div class="field"><label class="l">Tipus <span class="req">*</span></label><select class="in" name="tipus">${Object.keys(tipusCat).map(t => `<option ${t === m.tipus ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
      <div class="field"><label class="l">Subtipus <span class="req">*</span></label><select class="in" name="subtipus"></select></div>
      <div class="field span2"><label class="l">Nom descriptiu <span class="req">*</span></label><input class="in" name="nom" maxlength="250" value="${esc(m.nom || '')}" placeholder="Ex.: Suport vital bàsic i DEA"></div>
      ${s.camps.map(camp).join('')}
      <div class="field span2"><label class="l">Observacions</label><textarea class="in" name="observacions" rows="2" maxlength="1000">${esc(m.observacions || '')}</textarea></div>
    </div>
    <div class="field"><label class="l">Document acreditatiu</label>
      <label class="drop" id="drop">${ic('upload').replace('<svg', '<svg width="22" height="22"')}<div id="dropTxt">${m.doc_nom ? `Document actual: <b>${esc(m.doc_nom)}</b><br>Arrossega'n un de nou o fes clic per substituir-lo` : '<b>Arrossega aquí el certificat</b> o fes clic per triar-lo'}</div><div class="hint">PDF, JPG o PNG · màxim 5 MB</div>
      <input type="file" id="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" hidden></label></div>
    <div class="note">${ic('info')}<div>En desar, la dada queda <b>pendent de validar (PVA)</b>. Si no hi ha document, queda com a <b>acreditació incompleta (AII)</b>.</div></div>
  </form>
  <div class="mf"><button class="btn" onclick="closeModal()">Cancel·lar</button><button class="btn orange" id="desa">${ic('check')} Desar</button></div>`);
  const f = $('#fm'), sub = f.subtipus;
  const omple = () => { sub.innerHTML = tipusCat[f.tipus.value].map(x => `<option ${x === m.subtipus ? 'selected' : ''}>${esc(x)}</option>`).join(''); };
  f.tipus.onchange = omple; omple();
  let fitxer = null; const drop = $('#drop'), inp = $('#file');
  const tria = file => {
    if (!file) return;
    if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) return toast('Només PDF, JPG o PNG');
    if (file.size > 5 * 1024 * 1024) return toast('El document supera els 5 MB');
    fitxer = file; $('#dropTxt').innerHTML = `<b>${esc(file.name)}</b> (${(file.size / 1024).toFixed(0)} KB) · fes clic per canviar-lo`;
  };
  inp.onchange = () => tria(inp.files[0]);
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); tria(e.dataTransfer.files[0]); };
  $('#desa').onclick = () => busy($('#desa'), async () => {
    const d = { ...formData(f), apartat: ap };
    if (!d.nom.trim()) return showErr(f, 'El nom descriptiu és obligatori.');
    if (!d.entitat?.trim()) return showErr(f, "L'entitat és obligatòria.");
    if (!d.data_inici) return showErr(f, "La data d'inici és obligatòria.");
    if (d.data_fi && d.data_fi < d.data_inici) return showErr(f, "La data de finalització no pot ser anterior a la d'inici.");
    if (fitxer) d.document = { nom: fitxer.name, dades: await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = ko; r.readAsDataURL(fitxer); }) };
    try {
      const r = await api('/api/merits' + (codi ? '/' + codi : ''), { method: codi ? 'PUT' : 'POST', body: d });
      closeModal(); toast({ PVA: 'Desat · pendent de validar', AII: 'Desat · falta el document acreditatiu', DUP: 'Atenció: ja existeix una dada igual (duplicat)' }[r.estat] || 'Desat');
      vCurriculum(ap);
    } catch (er) { showErr(f, er.message); }
  });
}
function exportCSV() {
  const rows = filtrats(), cols = ['codi', 'tipus', 'subtipus', 'nom', 'entitat', 'data_inici', 'data_fi', 'hores', 'credits', 'estat', 'cc', 'au'];
  const csv = '﻿' + ['Codi;Tipus;Subtipus;Nom descriptiu;Entitat;Inici;Fi;Hores;Crèdits;Estat;CC;AU', ...rows.map(m => cols.map(c => '"' + String(c === 'cc' || c === 'au' ? (m[c] ? 'Sí' : 'No') : m[c] ?? '').replace(/"/g, '""') + '"').join(';'))].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = `curriculum_${CV.ap}.csv`; a.click();
  toast('Exportat (s\'obre amb Excel)');
}

/* =================== Router =================== */
async function route() {
  closeModal();
  const h = location.hash || '#/login', [, page, arg] = h.split('/');
  const publiques = { login: vLogin, alta: vAlta, recuperar: vRecuperar };
  if (!ME) { try { ME = await api('/api/jo'); } catch { ME = null; } }
  if (publiques[page]) { if (ME && page === 'login') return location.hash = '#/inici'; return publiques[page](); }
  if (!ME) return location.hash = '#/login';
  try {
    await ({ inici: vInici, clau: vClau, dades: vDades, curriculum: () => vCurriculum(arg) }[page] || vInici)();
  } catch (er) { toast(er.message); }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
