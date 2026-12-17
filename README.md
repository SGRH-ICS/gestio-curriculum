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

## Carrera professional
Des de l'inici (Desenvolupament → Carrera professional), amb el menú **Professional**:
- **Expedient**: dades administratives actuals i històric de vinculacions (dades d'exemple; al sistema real les carrega RRHH).
- **Sol·licitud → Alta sol·licitud**: campanya, grup i categoria, nivells (indica si es compleixen els requisits), correu i alliberats sindicals. En registrar-la s'hi aboquen els mèrits del currículum i es genera un justificant imprimible.
- **Sol·licitud → Històric sol·licituds**: sol·licituds fetes, justificant, renúncia i *Simular resolució* (només al prototip).
- **Mèrits**: enllaç a la gestió de currículum.
- **Càlcul serveis prestats**: temps treballat sense comptar dues vegades els solapaments i progrés cap a cada nivell.
- **Nivells resolts**: últim nivell assolit i resolucions.

La lògica és a `public/carrera-core.js` i la fan servir tant el servidor com la demo.

## Selecció temporal (borsa de treball)

S'hi entra des d'Inici › Selecció temporal i obre per defecte **Dades sol·licitud**. Té quatre pestanyes:

- **Dades personals**: domicili, contacte i discapacitat (nom, document i data de naixement venen del perfil).
- **Dades sol·licitud**: gerències i centres, categories (amb cercador, requisits i comprovació amb el currículum) i activar/desactivar la sol·licitud, que genera un número de registre.
- **Les meves preferències**: centres de treball concrets i disponibilitat (període, dies, torn i dedicació).
- **Consultes**: puntuació orientativa per categoria (currículum + serveis prestats) i posició en un llistat fictici per gerència.

Els centres i els altres candidats són inventats; només serveixen per veure el funcionament.

## Calculadora de formació continuada

A Gestió de currículum hi ha dos botons:

- **Descarregar currículum complet**: genera al navegador un PDF amb tot el currículum, en el format que llegeix la [calculadora de formació continuada](https://calculadora-fc.github.io/calculadora-fc/).
- **Calculadora de formació continuada**: obre la calculadora en una pestanya nova per pujar-hi el PDF.

Perquè la calculadora valori bé cada curs, a Formació continuada s'han d'informar el tipus d'organisme, l'acreditació (i el número de resolució si és CCFCPS o SNS), la modalitat, les hores i el certificat d'aprofitament.

## Dades al núvol (Supabase)

Sense configurar res, la web de GitHub Pages desa les dades només al navegador. Amb Supabase les dades es guarden al núvol: et dones d'alta un sol cop i entres amb el DNI i la clau des de qualsevol ordinador o mòbil.

1. Crea un projecte gratuït a [supabase.com](https://supabase.com).
2. A **SQL Editor › New query**, enganxa tot [`supabase/esquema.sql`](supabase/esquema.sql) i prem **Run**.
3. A **Project Settings › API**, copia la *Project URL* i la clau *anon public* (o *publishable*) a `demo/supabase-config.js`. No hi posis mai la clau *service_role* / *secret*.
4. Executa `python3 demo/build.py` i puja els canvis.

Seguretat: les taules no són accessibles des del navegador; tot passa per funcions que comproven la sessió. Les claus i les respostes de seguretat es guarden xifrades amb bcrypt, hi ha bloqueig després de 5 intents fallits i cada persona només pot llegir les seves dades. Tot i així, és un prototip: no hi posis dades reals.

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

## Clau temporal per correu (Canvi de clau)

A **Canvi de clau**, l'enllaç «No recordes la clau actual?» genera una clau temporal
aleatòria (vàlida 30 minuts) i l'envia al correu de *Dades personals*. Amb aquesta clau
escrita a «Clau actual» es pot posar una clau nova. Màxim un enviament cada 2 minuts i 5 al dia.

- **Mode núvol (Supabase):** el correu s'envia des de la base de dades amb
  [Resend](https://resend.com) (pla gratuït). Cal:
  1. Tornar a executar `supabase/esquema.sql` al SQL Editor (activa `pg_net`).
  2. Crear una API key a Resend i guardar-la al Vault de Supabase, al SQL Editor:
     `select vault.create_secret('LA_TEVA_CLAU_DE_RESEND', 'resend_api_key');`
     La clau queda només a Supabase: no la posis mai al repositori.
  Sense domini verificat, Resend només envia al correu amb què t'has registrat a Resend.
- **Mode local i versió de proves sense servidor:** no s'envia cap correu; la clau es
  mostra en un «correu simulat» a la pantalla.

## Convocatòries de selecció

Des de l'Inici › *Selecció i provisió* › **Convocatòries de selecció** s'obre la pantalla
«Què vols fer?» amb dos blocs:

- **Inscripcions:** Fer inscripció (torn d'accés, fins a 3 gerències per ordre de preferència,
  exempció de taxa i declaració de requisits; dona un número d'inscripció), Elecció de gerència
  territorial (mentre el termini és obert), Modificar dades de contacte i Renunciar inscripció.
- **Consultes:** La meva fitxa d'aspirant, Les meves inscripcions i Les meves renúncies.

Les convocatòries són inventades i els terminis es calculen a partir de la data d'avui, perquè
sempre n'hi hagi d'obertes, de properes i de tancades. La lògica és a `public/conv-core.js`.

## Formació

Inici › *Desenvolupament* › **Formació** obre l'«Oferta d'activitats formatives»: un cercador de
cursos interns amb filtres (tipus d'activitat, modalitat, línia, any, període, temàtica, ubicació
i categoria professional), resultats en targetes (places lliures, crèdits, termini d'inscripció) i
inscripció amb vistiplau del comandament. A «Les meves inscripcions» es poden anul·lar fins al dia
abans de l'inici. Les activitats són inventades (`public/form-core.js`) i les dates es calculen a
partir d'avui.

## Trasllat obert i permanent

Inici › *Selecció i provisió* › **Trasllat obert i permanent**: pantalla «Què vols fer?» amb
Inscripcions (fer, modificar i renunciar) i Consultes (inscripcions i renúncies), i les properes
dates de tall trimestrals. La inscripció demana la categoria de la plaça en propietat, fins a 5
destins per ordre de preferència (gerència i, opcionalment, centre), jornada i torn. Centres
d'exemple a `public/tras-core.js`.
