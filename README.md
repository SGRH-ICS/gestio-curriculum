# Gestió de currículum (prototip)

Aplicació web amb **inici de sessió**, **alta de nou usuari**, **recuperació de clau**, **pàgina d'inici amb els menús** i **gestió de currículum** amb les 7 pestanyes (Dades acadèmiques, Exp. laboral, Formació continuada, Docència, Recerca, Altres coneixements i Altres certificacions).

Totes les dades es desen en una base de dades **SQLite** (`data/curriculum.db`) i els documents adjunts a `data/documents/`.

## Web publicada (GitHub Pages)
La versió de demostració (`index.html` a l'arrel, i una còpia a `docs/index.html`) funciona sense servidor.
Web: https://victorargiless.github.io/gestio-curriculum/
Per publicar-la: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` o `/docs` → Save**.
Cada vegada que es puja un canvi a `main`, la web s'actualitza sola en 1-2 minuts.

Després de canviar `public/` o `demo/`, regenera la demo amb `python3 demo/build.py`.

## Requisits
- **Node.js 22.5 o superior** (https://nodejs.org → versió LTS). No cal instal·lar cap altra dependència.

## Posar-la en marxa
```bash
cd gestio-curriculum
npm start
```
Obre **http://localhost:3000** al navegador (qualsevol: Chrome, Edge, Firefox, Safari).

Per canviar el port: `PORT=8080 npm start` (a Windows PowerShell: `$env:PORT=8080; npm start`).

## Què fa
- **Alta**: valida el DNI/NIE (format i lletra; afegeix els zeros a l'esquerra), clau amb indicador de seguretat, pregunta i resposta per recuperar la clau, dades personals.
- **Inici de sessió**: sessió amb galeta segura (8 h), bloqueig de 15 min després de 5 intents fallits.
- **Recuperar la clau**: amb la pregunta i la resposta de seguretat.
- **Canvi de clau** i **dades personals** editables.
- **Gestió de currículum**: afegir, modificar i eliminar dades; adjuntar certificat (PDF/JPG/PNG, màx. 5 MB, arrossegant-lo); veure detall, historial i document; cerca ràpida i avançada; ordenar per columnes; paginació; exportar a Excel (CSV) i imprimir/PDF.
- **Estats** automàtics en desar: `PVA` si hi ha document, `AII` si no n'hi ha, `DUP` si ja existeix una dada igual. Les dades en estat `C` (validades) no es poden modificar.

## Seguretat
- Les claus i les respostes de seguretat es desen xifrades amb *scrypt* i *salt* (mai en text pla).
- Galetes `HttpOnly` i `SameSite=Strict`, protecció bàsica CSRF i validació de tots els camps al servidor.
- Els documents només els pot descarregar el seu propietari.
- Per publicar-la a internet, cal posar-la darrere d'HTTPS (p. ex. un proxy invers).

## Estructura
```
server.js          servidor HTTP + API + base de dades
public/index.html  pàgina
public/style.css   estils (tipografia Inter)
public/app.js      lògica de les pantalles
data/              base de dades i documents (es crea sola)
```

> Prototip no oficial, no vinculat a cap institució.
