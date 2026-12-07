const FRASI = [
  { testo: "Oggi è l'Immacolata Concezione di Maria", indizio: "La festa di oggi" },
  { testo: "Anche a te e famiglia", indizio: "La frase più  ripetuta durante le feste" },
  { testo: "Voce di uno che grida nel deserto", indizio: "Giovanni" },
  { testo: "Pittule", indizio: "La vigilia dell'Immacolata" },
  { testo: "Gaudete", indizio: "La 3a domenica di Avvento" },
];
const TASTIERA = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

const indizioEl = document.getElementById("indizio-imp");
const fraseEl = document.getElementById("frase-imp");
const info = document.getElementById("info-imp");
const tastiera = document.getElementById("tastiera-imp");
const riprova = document.getElementById("riprova-imp");
const parti = document.querySelectorAll("#disegno-imp .parte");
const ERRORI_MAX = parti.length;

let caselle = [];
let provate = new Set();
let errori = 0;
let inGioco = false;

function base(carattere) {
  return carattere
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
}

function eLettera(carattere) {
  return /^[A-Z]$/.test(base(carattere));
}

const LETTERE_TASTIERA = TASTIERA.join("");
FRASI.forEach((f) => {
  for (const c of f.testo.normalize("NFC")) {
    if (eLettera(c) && !LETTERE_TASTIERA.includes(base(c))) {
      console.warn("\"" + f.testo + "\": la lettera " + base(c) + " non è sulla tastiera");
    }
  }
});

TASTIERA.forEach((riga) => {
  const rigaEl = document.createElement("div");
  rigaEl.className = "riga-tastiera";
  for (const lettera of riga) {
    const tasto = document.createElement("button");
    tasto.type = "button";
    tasto.className = "tasto";
    tasto.dataset.lettera = lettera;
    tasto.textContent = lettera;
    tasto.addEventListener("click", () => prova(lettera));
    rigaEl.appendChild(tasto);
  }
  tastiera.appendChild(rigaEl);
});

document.addEventListener("keydown", (evento) => {
  if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
  const lettera = base(evento.key);
  if (/^[A-Z]$/.test(lettera)) {
    prova(lettera);
  }
});

function preparaFrase(testo) {
  fraseEl.replaceChildren();
  caselle = [];

  const parole = testo.normalize("NFC").trim().split(/\s+/);
  parole.forEach((parola) => {
    const gruppo = document.createElement("span");
    gruppo.className = "parola";

    for (const c of parola) {
      const casella = document.createElement("span");
      casella.className = "lettera-imp";

      if (eLettera(c)) {
        caselle.push({ base: base(c), originale: c, el: casella, scoperta: false });
      } else {
        casella.textContent = c;
        casella.classList.add("simbolo");
      }
      gruppo.appendChild(casella);
    }
    fraseEl.appendChild(gruppo);
  });
}

function aggiornaInfo() {
  info.textContent = "Errori: " + errori + " / " + ERRORI_MAX;
}

function avvia() {
  const scelta = FRASI[Math.floor(Math.random() * FRASI.length)];

  provate.clear();
  errori = 0;
  inGioco = true;
  riprova.hidden = true;

  parti.forEach((p) => p.classList.remove("attiva"));
  tastiera.querySelectorAll(".tasto").forEach((t) => {
    t.disabled = false;
    t.classList.remove("giusta", "sbagliata");
  });

  indizioEl.textContent = scelta.indizio ?? "";
  indizioEl.hidden = !scelta.indizio;

  preparaFrase(scelta.testo);
  aggiornaInfo();
}


function prova(lettera) {
  if (!inGioco || provate.has(lettera)) return;
  provate.add(lettera);

  const tasto = tastiera.querySelector('[data-lettera="' + lettera + '"]');
  tasto.disabled = true;

  let trovata = false;
  caselle.forEach((c) => {
    if (c.base === lettera) {
      c.el.textContent = c.originale;
      c.scoperta = true;
      trovata = true;
    }
  });

  if (trovata) {
    tasto.classList.add("giusta");
    if (caselle.every((c) => c.scoperta)) {
      fine(true);
    }
  } else {
    tasto.classList.add("sbagliata");
    parti[errori].classList.add("attiva");
    errori++;
    aggiornaInfo();
    if (errori === ERRORI_MAX) {
      fine(false);
    }
  }
}

function fine(vinto) {
  inGioco = false;
  tastiera.querySelectorAll(".tasto").forEach((t) => {
    t.disabled = true;
  });

  if (vinto) {
    info.textContent = "Hai indovinato!";
    mostraFinale();
  } else {
    info.textContent = "Peccato! Ecco la soluzione:";
    caselle.forEach((c) => {
      if (!c.scoperta) {
        c.el.textContent = c.originale;
        c.el.classList.add("rivelata");
      }
    });
    riprova.hidden = false;
  }
}

riprova.addEventListener("click", avvia);

avvia();