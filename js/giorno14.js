const LUNGHEZZA = 8;
const TENTATIVI = 6;
const SEGNI = ["+", "-", "×", "÷"];
const TASTIERA = ["1234567890", "+-×÷"];
const ESCLUDI_BANALI = true;
const RITARDO_MS = 200;
const DURATA_MS = 450;

const POS_SEGNO = 2;
const POS_UGUALE = 5;


function calcola(a, segno, b) {
  switch (segno) {
    case "+": return a + b;
    case "-": return a - b;
    case "×": return a * b;
    case "÷": return b !== 0 && a % b === 0 ? a / b : null;
  }
  return null;
}

function dueCifre(numero) {
  return String(numero).padStart(2, "0");
}

function eBanale(a, segno, b, c) {
  if (a === 0 || b === 0 || c === 0) return true;
  if ((segno === "×" || segno === "÷") && b === 1) return true;
  if (segno === "×" && a === 1) return true;
  return false;
}

function generaEquazione() {
  const segno = SEGNI[Math.floor(Math.random() * SEGNI.length)];
  while (true) {
    const a = Math.floor(Math.random() * 100);
    const b = Math.floor(Math.random() * 100);
    const c = calcola(a, segno, b);
    if (c === null || c < 0 || c > 99) continue;
    if (ESCLUDI_BANALI && eBanale(a, segno, b, c)) continue;
    return dueCifre(a) + segno + dueCifre(b) + "=" + dueCifre(c);
  }
}

function eCorretta(equazione) {
  const a = Number(equazione.slice(0, 2));
  const segno = equazione[POS_SEGNO];
  const b = Number(equazione.slice(3, 5));
  const c = Number(equazione.slice(6, 8));
  return calcola(a, segno, b) === c;
}

// ===== ELEMENTI =====
const info = document.getElementById("info-w");
const tabellone = document.getElementById("tabellone-w");
const tastiera = document.getElementById("tastiera-w");
const riprova = document.getElementById("riprova-w");

const righe = [];
const caselle = [];
let segreto = "";
let rigaAttuale = 0;
let parolaAttuale = "";
let inGioco = false;
let bloccato = false;

tabellone.style.setProperty("--ritardo", RITARDO_MS + "ms");
tabellone.style.setProperty("--durata", DURATA_MS + "ms");
tabellone.style.setProperty("--lunghezza", LUNGHEZZA);


for (let r = 0; r < TENTATIVI; r++) {
  const riga = document.createElement("div");
  riga.className = "riga-w";
  riga.addEventListener("animationend", () => riga.classList.remove("scuoti"));

  const caselleRiga = [];
  for (let c = 0; c < LUNGHEZZA; c++) {
    const casella = document.createElement("div");
    casella.className = "casella-w";
    casella.style.setProperty("--indice", c);
    riga.appendChild(casella);
    caselleRiga.push(casella);
  }

  tabellone.appendChild(riga);
  righe.push(riga);
  caselle.push(caselleRiga);
}


function creaTasto(testo, azione, etichetta) {
  const tasto = document.createElement("button");
  tasto.type = "button";
  tasto.className = "tasto-w";
  tasto.textContent = testo;
  if (etichetta) tasto.setAttribute("aria-label", etichetta);
  tasto.addEventListener("click", azione);
  return tasto;
}

TASTIERA.forEach((riga, indiceRiga) => {
  const rigaEl = document.createElement("div");
  rigaEl.className = "riga-tastiera-w";

  for (const lettera of riga) {
    const tasto = creaTasto(lettera, () => aggiungi(lettera));
    tasto.dataset.lettera = lettera;
    rigaEl.appendChild(tasto);
  }

  if (indiceRiga === TASTIERA.length - 1) {
    const invio = creaTasto("INVIO", invia);
    const canc = creaTasto("⌫", cancella, "Cancella");
    invio.classList.add("tasto-largo");
    canc.classList.add("tasto-largo");
    rigaEl.prepend(invio);
    rigaEl.append(canc);
  }

  tastiera.appendChild(rigaEl);
});

document.addEventListener("keydown", (evento) => {
  if (evento.ctrlKey || evento.metaKey || evento.altKey) return;

  if (evento.key === "Enter") {
    invia();
  } else if (evento.key === "Backspace") {
    cancella();
  } else {
    const CONVERTI = { "*": "×", x: "×", X: "×", "/": "÷", ":": "÷" };
    const carattere = CONVERTI[evento.key] ?? evento.key;
    if (/^[0-9]$/.test(carattere) || SEGNI.includes(carattere)) aggiungi(carattere);
  }
});


function valuta(prova, soluzione) {
  const risultato = new Array(LUNGHEZZA).fill("assente");
  const rimaste = {};

  for (let i = 0; i < LUNGHEZZA; i++) {
    if (prova[i] === soluzione[i]) {
      risultato[i] = "giusta";
    } else {
      rimaste[soluzione[i]] = (rimaste[soluzione[i]] ?? 0) + 1;
    }
  }

  for (let i = 0; i < LUNGHEZZA; i++) {
    if (risultato[i] === "giusta") continue;
    const lettera = prova[i];
    if (rimaste[lettera] > 0) {
      risultato[i] = "presente";
      rimaste[lettera]--;
    }
  }

  return risultato;
}

const PRIORITA = { assente: 1, presente: 2, giusta: 3 };

function coloraTasto(lettera, stato) {
  const tasto = tastiera.querySelector('[data-lettera="' + lettera + '"]');
  if (!tasto) return;
  const attuale = tasto.dataset.stato;
  if (!attuale || PRIORITA[stato] > PRIORITA[attuale]) {
    tasto.dataset.stato = stato;
  }
}

// ===== AZIONI DEL GIOCATORE =====
function aggiornaRiga() {
  caselle[rigaAttuale].forEach((casella, c) => {
    casella.textContent = parolaAttuale[c] ?? "";
    casella.classList.toggle("piena", c < parolaAttuale.length);
  });
}

function aggiungi(carattere) {
  if (!inGioco || bloccato || parolaAttuale.length >= LUNGHEZZA) return;

  const eSegno = SEGNI.includes(carattere);
  if (!eSegno && !/^[0-9]$/.test(carattere)) return;
  const posizione = parolaAttuale.length;

  if (posizione === POS_SEGNO && !eSegno) {
    info.textContent = "Qui va un segno: + - × ÷";
    return;
  }
  if (posizione !== POS_SEGNO && eSegno) {
    info.textContent = "Qui va una cifra";
    return;
  }

  parolaAttuale += carattere;
  if (parolaAttuale.length === POS_UGUALE) {
    parolaAttuale += "=";
  }
  info.textContent = "";
  aggiornaRiga();
}

function cancella() {
  if (!inGioco || bloccato) return;
  const daTogliere = parolaAttuale.endsWith("=") ? 2 : 1;
  parolaAttuale = parolaAttuale.slice(0, -daTogliere);
  aggiornaRiga();
}

function errore(messaggio) {
  info.textContent = messaggio;
  righe[rigaAttuale].classList.add("scuoti");
}

async function invia() {
  if (!inGioco || bloccato) return;

  if (parolaAttuale.length < LUNGHEZZA) {
    errore("Mancano delle cifre");
    return;
  }
  if (!eCorretta(parolaAttuale)) {
    errore("Il calcolo non torna!");
    return;
  }

  bloccato = true;
  const risultato = valuta(parolaAttuale, segreto);

  caselle[rigaAttuale].forEach((casella, c) => {
    casella.dataset.stato = risultato[c];
    casella.setAttribute("aria-label", parolaAttuale[c] + ", " + risultato[c]);
  });

  await attendi(RITARDO_MS * (LUNGHEZZA - 1) + DURATA_MS);

  for (let c = 0; c < LUNGHEZZA; c++) {
    coloraTasto(parolaAttuale[c], risultato[c]);
  }

  const indovinata = parolaAttuale === segreto;
  rigaAttuale++;
  parolaAttuale = "";
  bloccato = false;

  if (indovinata) {
    fine(true, "Indovinata in " + rigaAttuale + (rigaAttuale === 1 ? " tentativo!" : " tentativi!"));
  } else if (rigaAttuale === TENTATIVI) {
    fine(false, "L'operazione era: " + segreto);
  }
}

function fine(vinto, messaggio) {
  inGioco = false;
  info.textContent = messaggio;
  if (vinto) {
    mostraFinale();
  } else {
    riprova.hidden = false;
  }
}

function avvia() {
  segreto = generaEquazione();
  rigaAttuale = 0;
  parolaAttuale = "";
  inGioco = true;
  bloccato = false;
  riprova.hidden = true;
  info.textContent = "";

  caselle.flat().forEach((casella) => {
    casella.textContent = "";
    casella.classList.remove("piena");
    casella.removeAttribute("data-stato");
    casella.removeAttribute("aria-label");
  });
  tastiera.querySelectorAll("[data-stato]").forEach((t) => t.removeAttribute("data-stato"));
}

riprova.addEventListener("click", avvia);

avvia();