const DIMENSIONE = 4;
const NUMERO_IMMAGINI = 3;
const CARTELLA = "../imgs/puzzle/";
const MOSSE_MESCOLA = 100;
const ULTIMO_PEZZO = true;
const DURATA_MS = 150;


const tavola = document.getElementById("tavola-15");
const info = document.getElementById("info-15");
const nuova = document.getElementById("nuova-15");

const TOTALE = DIMENSIONE * DIMENSIONE;
const VUOTA = 0;

let griglia = [];
let tessere = [];
let mosse = 0;
let inGioco = false;
let immagineAttuale = 1;

tavola.style.setProperty("--durata", DURATA_MS + "ms");


function dueCifre(numero) {
  return String(numero).padStart(2, "0");
}

function vicini(i) {
  const riga = Math.floor(i / DIMENSIONE);
  const colonna = i % DIMENSIONE;
  const risultato = [];
  if (riga > 0) risultato.push(i - DIMENSIONE);
  if (riga < DIMENSIONE - 1) risultato.push(i + DIMENSIONE);
  if (colonna > 0) risultato.push(i - 1);
  if (colonna < DIMENSIONE - 1) risultato.push(i + 1);
  return risultato;
}

function posiziona(elemento, cella) {
  elemento.style.setProperty("--riga", Math.floor(cella / DIMENSIONE));
  elemento.style.setProperty("--colonna", cella % DIMENSIONE);
}

function risolto() {
  return griglia.every((valore, cella) =>
    valore === (cella === TOTALE - 1 ? VUOTA : cella + 1)
  );
}


function mescolaGriglia() {
  do {
    griglia = [];
    for (let n = 1; n < TOTALE; n++) griglia.push(n);
    griglia.push(VUOTA);

    let precedente = -1;
    for (let m = 0; m < MOSSE_MESCOLA; m++) {
      const vuota = griglia.indexOf(VUOTA);
      const candidati = vicini(vuota).filter((c) => c !== precedente);
      const scelta = candidati[Math.floor(Math.random() * candidati.length)];
      [griglia[vuota], griglia[scelta]] = [griglia[scelta], griglia[vuota]];
      precedente = vuota;
    }
  } while (risolto());
}


function percorso(immagine, pezzo) {
  return 'url("' + CARTELLA + immagine + "/" + dueCifre(pezzo) + '.png")';
}

function creaTessere(immagine) {
  tavola.replaceChildren();
  tessere = [];

  for (let n = 1; n < TOTALE; n++) {
    const tessera = document.createElement("button");
    tessera.type = "button";
    tessera.className = "tessera";
    tessera.setAttribute("aria-label", "Tessera " + n);
    tessera.style.backgroundImage = percorso(immagine, n);
    posiziona(tessera, griglia.indexOf(n));

    const numero = document.createElement("span");
    numero.className = "numero-tessera";
    numero.textContent = n;
    tessera.appendChild(numero);

    tessera.addEventListener("click", () => muovi(n));
    tavola.appendChild(tessera);
    tessere[n] = tessera;
  }
}


function disegna() {
  griglia.forEach((valore, cella) => {
    if (valore !== VUOTA) posiziona(tessere[valore], cella);
  });
  info.textContent = "Mosse: " + mosse;
}

function muovi(n) {
  if (!inGioco) return;

  const cella = griglia.indexOf(n);
  const vuota = griglia.indexOf(VUOTA);
  if (!vicini(cella).includes(vuota)) return;

  [griglia[cella], griglia[vuota]] = [griglia[vuota], griglia[cella]];
  mosse++;
  disegna();

  if (risolto()) vittoria();
}

async function vittoria() {
  inGioco = false;
  await attendi(DURATA_MS);
  tavola.dataset.stato = "risolto";
  info.textContent = "Completato in " + mosse + (mosse === 1 ? " mossa!" : " mosse!");

  if (ULTIMO_PEZZO) {
    const ultimo = document.createElement("div");
    ultimo.className = "tessera ultima";
    ultimo.style.backgroundImage = percorso(immagineAttuale, TOTALE);
    posiziona(ultimo, TOTALE - 1);
    tavola.appendChild(ultimo);
  }

  await attendi(500);
  mostraFinale();
}

function avvia() {
  immagineAttuale = Math.floor(Math.random() * NUMERO_IMMAGINI) + 1;
  mescolaGriglia();
  creaTessere(immagineAttuale);
  mosse = 0;
  inGioco = true;
  tavola.dataset.stato = "gioco";
  info.textContent = "Mosse: 0";
}

nuova.addEventListener("click", avvia);

avvia();