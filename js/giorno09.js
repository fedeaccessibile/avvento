const DIMENSIONE = 5;
const MOSSE_INIZIALI = 4;

const griglia = document.getElementById("griglia-lo");
const info = document.getElementById("info-lo");
const ricomincia = document.getElementById("ricomincia-lo");
const nuova = document.getElementById("nuova-lo");

const TOTALE = DIMENSIONE * DIMENSIONE;
let luci = [];
let iniziale = [];
let celle = [];
let mosse = 0;
let inGioco = false;

griglia.style.setProperty("--colonne", DIMENSIONE);

function vicini(i) {
  const riga = Math.floor(i / DIMENSIONE);
  const colonna = i % DIMENSIONE;
  const risultato = [i];

  if (riga > 0) risultato.push(i - DIMENSIONE);
  if (riga < DIMENSIONE - 1) risultato.push(i + DIMENSIONE);
  if (colonna > 0) risultato.push(i - 1);
  if (colonna < DIMENSIONE - 1) risultato.push(i + 1);

  return risultato;
}

function premi(stato, i) {
  vicini(i).forEach((j) => {
    stato[j] = !stato[j];
  });
}

function genera() {
  let stato;
  do {
    stato = new Array(TOTALE).fill(false);
    const indici = mescola([...Array(TOTALE).keys()]);
    indici.slice(0, MOSSE_INIZIALI).forEach((i) => premi(stato, i));
  } while (stato.every((l) => !l));
  return stato;
}

function disegna() {
  celle.forEach((cella, i) => {
    cella.classList.toggle("accesa", luci[i]);
    cella.setAttribute("aria-pressed", luci[i]);
  });
}

function aggiornaInfo() {
  const accese = luci.filter((l) => l).length;
  info.textContent = "Mosse: " + mosse + " · Luci accese: " + accese;
}


for (let i = 0; i < TOTALE; i++) {
  const cella = document.createElement("button");
  cella.type = "button";
  cella.className = "luce";
  cella.setAttribute("aria-label",
    "Riga " + (Math.floor(i / DIMENSIONE) + 1) + ", colonna " + ((i % DIMENSIONE) + 1));
  cella.addEventListener("click", () => clic(i));
  griglia.appendChild(cella);
  celle.push(cella);
}

// ===== IL GIOCO =====
function carica() {
  luci = [...iniziale];
  mosse = 0;
  inGioco = true;
  disegna();
  aggiornaInfo();
}

function nuovaPartita() {
  iniziale = genera();
  carica();
}

function clic(i) {
  if (!inGioco) return;

  premi(luci, i);
  mosse++;
  disegna();
  aggiornaInfo();

  if (luci.every((l) => !l)) {
    inGioco = false;
    info.textContent = "Tutte spente in " + mosse + " mosse!";
    mostraFinale();
  }
}

ricomincia.addEventListener("click", carica);
nuova.addEventListener("click", nuovaPartita);

nuovaPartita();