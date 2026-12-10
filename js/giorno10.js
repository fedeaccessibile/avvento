const SEGRETE = ["Barba", "Palla", "Renna", "Pacco", "Babbo", "Abete", "Rosso", "Verde", "Calza"];
const AGGIUNTE = ["email", "smart"];
const LUNGHEZZA = 5;
const TENTATIVI = 6;
const TASTIERA = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const RITARDO_MS = 250;
const DURATA_MS = 500;


const VALIDE = new Set([
  ...PAROLE_5.toUpperCase().split(" "),
  ...AGGIUNTE.map(base),
  ...SEGRETE.map(base),
]);

SEGRETE.forEach((parola) => {
  if (!/^[A-Z]+$/.test(base(parola)) || base(parola).length !== LUNGHEZZA) {
    console.warn("\"" + parola + "\" non è una parola di " + LUNGHEZZA + " lettere");
  }
});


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
    const lettera = base(evento.key);
    if (/^[A-Z]$/.test(lettera)) aggiungi(lettera);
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


function aggiornaRiga() {
  caselle[rigaAttuale].forEach((casella, c) => {
    casella.textContent = parolaAttuale[c] ?? "";
    casella.classList.toggle("piena", c < parolaAttuale.length);
  });
}

function aggiungi(lettera) {
  if (!inGioco || bloccato || parolaAttuale.length >= LUNGHEZZA) return;
  parolaAttuale += lettera;
  info.textContent = "";
  aggiornaRiga();
}

function cancella() {
  if (!inGioco || bloccato) return;
  parolaAttuale = parolaAttuale.slice(0, -1);
  aggiornaRiga();
}

function errore(messaggio) {
  info.textContent = messaggio;
  righe[rigaAttuale].classList.add("scuoti");
}

async function invia() {
  if (!inGioco || bloccato) return;

  if (parolaAttuale.length < LUNGHEZZA) {
    errore("Mancano delle lettere");
    return;
  }
  if (!VALIDE.has(parolaAttuale)) {
    errore("Questa parola non è nell'elenco");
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
    fine(false, "La parola era: " + segreto);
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
  segreto = base(SEGRETE[Math.floor(Math.random() * SEGRETE.length)]);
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