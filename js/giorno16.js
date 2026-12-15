const ITALIANO = ["Natale", "Renna", "Pastori", "Gesù", "Nascita", "Albero", "Slitta", "Campana"];
const ENGLISH = ["Christmas", "Reindeer", "Shepherds", "Jesus", "Birth", "Tree", "Sleigh", "Bell"];
const COLONNE = 4;
const ATTESA_MS = 1000;

if (ITALIANO.length !== ENGLISH.length) {
  console.warn("ITALIANO ha " + ITALIANO.length + " parole, ENGLISH ne ha " + ENGLISH.length);
}

const griglia = document.getElementById("griglia-trad");
const info = document.getElementById("info-trad");
const riprova = document.getElementById("riprova-trad");

let primaCarta = null;
let secondaCarta = null;
let bloccato = false;
let mosse = 0;
let coppieTrovate = 0;

griglia.style.setProperty("--colonne", COLONNE);


function creaCarta(contenuto, coppia) {
  const carta = document.createElement("button");
  carta.type = "button";
  carta.className = "carta";
  carta.dataset.coppia = coppia;
  carta.setAttribute("aria-label", "Carta coperta");

  const interno = document.createElement("span");
  interno.className = "carta-interno";

  const dorso = document.createElement("span");
  dorso.className = "faccia dorso";

  const fronte = document.createElement("span");
  fronte.className = "faccia fronte";
  fronte.textContent = contenuto;

  interno.append(dorso, fronte);
  carta.appendChild(interno);

  carta.addEventListener("click", () => gira(carta, contenuto));
  return carta;
}

function aggiornaInfo() {
  info.textContent =
    "Mosse: " + mosse + " · Coppie: " + coppieTrovate + "/" + ITALIANO.length;
}

function copri(carta) {
  carta.classList.remove("girata");
  carta.setAttribute("aria-label", "Carta coperta");
}

function gira(carta, contenuto) {
  if (bloccato) return;
  if (carta === primaCarta) return;
  if (carta.classList.contains("trovata")) return;

  carta.classList.add("girata");
  carta.setAttribute("aria-label", "Carta: " + contenuto);

  if (primaCarta === null) {
    primaCarta = carta;
    return;
  }

  secondaCarta = carta;
  mosse++;

  if (primaCarta.dataset.coppia === secondaCarta.dataset.coppia) {
    primaCarta.classList.add("trovata");
    secondaCarta.classList.add("trovata");
    coppieTrovate++;
    primaCarta = null;
    secondaCarta = null;
    aggiornaInfo();

    if (coppieTrovate === ITALIANO.length) {
      info.textContent = "Tutte le coppie in " + mosse + " mosse!";
      riprova.hidden = false;
      mostraFinale();
    }
  } else {
    bloccato = true;
    aggiornaInfo();
    setTimeout(() => {
      copri(primaCarta);
      copri(secondaCarta);
      primaCarta = null;
      secondaCarta = null;
      bloccato = false;
    }, ATTESA_MS);
  }
}

function avvia() {
  primaCarta = null;
  secondaCarta = null;
  bloccato = false;
  mosse = 0;
  coppieTrovate = 0;
  riprova.hidden = true;

  const carte = [];
  ITALIANO.forEach((simbolo, indice) => {
    carte.push(creaCarta(simbolo, indice));
  });
  ENGLISH.forEach((simbolo, indice) => {
    carte.push(creaCarta(simbolo, indice));
  });

  mescola(carte);
  griglia.replaceChildren(...carte);
  aggiornaInfo();
}

riprova.addEventListener("click", avvia);

avvia();