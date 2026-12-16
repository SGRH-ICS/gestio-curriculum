/* ===== Peu de pàgina de la demo: indica on es desen les dades ===== */
document.addEventListener('DOMContentLoaded', () => {
  const m = document.getElementById('bdmode'), e = document.getElementById('bdesb');
  if (m) m.textContent = SB ? 'dades desades al núvol: hi pots entrar des de qualsevol dispositiu' : 'les dades es desen només en aquest navegador';
  if (e && SB) e.style.display = 'none';
});
