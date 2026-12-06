const MOSTRA_SECONDI = 8;
const TENTATIVI = 3;
const MOSTRA_ERRORI = true;

const DISEGNI = [
  {
    nome: "uno smile🙂",
    livello: "facile",
    secondi: 8,
    colori: { G: "#f4c430", N: "#000000", R:"#C50000" },
    righe: [
      ".GGG.",
      "GNGNG",
      "GGGGG",
      "GRGRG",
      ".GRG."
    ],
  },

  {
    nome: "un cappello di Babbo Natale🎅",
    livello: "difficile",
    secondi: 8,
    colori: { B: "#ffffff", R: "#c50000", V: "#4ccd59" },
    righe: [
      "..RRR...",
      ".RRRRR..",
      "RRRRRRR.",
      "RRRRR.R.",
      "RRRRR.BB",
      "RRRRR.BB",
      "BBBBBB..",
      "BBBBBB.."
    ],
  },

  {
    nome: "una stella✨",
    livello: "facile",
    secondi: 8,
    colori: { G: "#ffdd00", },
    righe: [
      "..G..",
      ".GGG.",
      "GGGGG",
      ".GGG.",
      "..G..",
    ],
  },
  {
    nome: "un albero di Natale🎄",
    livello: "difficile",
    secondi: 8,
    colori: { V: "#00852c", G: "#f2ff00", M: "#32170f", R: "#c50000"},
    righe: [
      "...G...",
      "...V...",
      "..RVV..",
      "..VVR..",
      ".VVRVV.",
      "VRVVVVR",
      "..MMM..",
    ],
  },

  {
    nome: "un fiocco di neve❄️",
    livello: "medio",
    secondi: 8,
    colori: { B: "#ffffff", A: "#4c9ccd" },
    righe: [
      "ABABA",
      "BAAAB",
      "AAAAA",
      "BAAAB",
      "ABABA",
    ],
  },

  {
    nome: "un pupazzo di neve⛄",
    livello: "medio",
    secondi: 8,
    colori: { B: "#ffffff", A: "#e97900", C: "#4c9ccd", N:"#000000" },
    righe: [
      "CNNNC",
      "CBNBC",
      "CBABC",
      "BBNBB",
      "BBNBB",
    ],
  },

];

function controllaDisegni() {
  DISEGNI.forEach((d) => {
    const larghezza = d.righe[0].length;

    if (larghezza < 6 || d.righe.length < 6) {
      console.warn(d.nome + ": la griglia è più piccola di 6x6");
    }
    if (Object.keys(d.colori).length > 3) {
      console.warn(d.nome + ": ci sono più di 3 colori");
    }

    d.righe.forEach((riga, r) => {
      if (riga.length !== larghezza) {
        console.warn(d.nome + ": la riga " + (r + 1) + " ha " + riga.length +
          " caselle invece di " + larghezza);
      }
      for (const lettera of riga) {
        if (lettera !== "." && !(lettera in d.colori)) {
          console.warn(d.nome + ": lettera '" + lettera + "' senza colore nella riga " + (r + 1));
        }
      }
    });
  });
}

controllaDisegni();

const info = document.getElementById("info-pr");
const griglia = document.getElementById("griglia-pr");
const tavolozza = document.getElementById("tavolozza-pr");
const controllaBtn = document.getElementById("controlla-pr");
const riprova = document.getElementById("riprova-pr");

let disegno = null;
let soluzione = [];
let risposta = [];
let celle = [];
let coloreScelto = ".";
let tentativiRimasti = 0;

function cambiaStato(nuovo) {
  griglia.dataset.stato = nuovo;
}

function colora(i, lettera) {
  const cella = celle[i];
  cella.classList.remove("errore");
  if (lettera === ".") {
    cella.classList.remove("piena");
    cella.style.removeProperty("--colore");
  } else {
    cella.classList.add("piena");
    cella.style.setProperty("--colore", disegno.colori[lettera]);
  }
}

function aggiornaInfo() {
  info.textContent = "Ridisegnalo! Tentativi: " + tentativiRimasti;
}

function preparaGriglia() {
  const colonne = disegno.righe[0].length;
  soluzione = disegno.righe.join("").split("");
  risposta = new Array(soluzione.length).fill(".");

  griglia.style.setProperty("--colonne", colonne);
  griglia.replaceChildren();
  celle = [];

  for (let i = 0; i < soluzione.length; i++) {
    const cella = document.createElement("button");
    cella.type = "button";
    cella.className = "cella-pr";
    cella.setAttribute("aria-label",
      "Riga " + (Math.floor(i / colonne) + 1) + ", colonna " + ((i % colonne) + 1));
    cella.addEventListener("click", () => tocca(i));
    griglia.appendChild(cella);
    celle.push(cella);
  }
}

function scegliColore(lettera) {
  coloreScelto = lettera;
  tavolozza.querySelectorAll("button").forEach((b) => {
    b.setAttribute("aria-pressed", b.dataset.lettera === lettera);
  });
}

function preparaTavolozza() {
  tavolozza.replaceChildren();
  const lettere = Object.keys(disegno.colori);
  lettere.push(".");

  lettere.forEach((lettera) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "colore-pr";
    b.dataset.lettera = lettera;

    if (lettera === ".") {
      b.classList.add("gomma");
      b.textContent = "✕";
      b.setAttribute("aria-label", "Gomma");
    } else {
      b.style.setProperty("--colore", disegno.colori[lettera]);
      b.setAttribute("aria-label", "Colore " + lettera);
    }

    b.addEventListener("click", () => scegliColore(lettera));
    tavolozza.appendChild(b);
  });

  scegliColore(lettere[0]);
}

function tocca(i) {
  if (griglia.dataset.stato !== "disegna") return;
  const nuova = risposta[i] === coloreScelto ? "." : coloreScelto;
  risposta[i] = nuova;
  colora(i, nuova);
}

async function avvia() {
  disegno = DISEGNI[Math.floor(Math.random() * DISEGNI.length)];
  tentativiRimasti = TENTATIVI;

  preparaGriglia();
  preparaTavolozza();
  tavolozza.hidden = true;
  controllaBtn.hidden = true;
  riprova.hidden = true;

  cambiaStato("mostra");
  soluzione.forEach((lettera, i) => colora(i, lettera));

  const secondi = disegno.secondi ?? MOSTRA_SECONDI;
  for (let s = secondi; s > 0; s--) {
    info.textContent = "Livello " + disegno.livello + " · Memorizza! " + s;
    await attendi(1000);
  }

  soluzione.forEach((_, i) => colora(i, "."));
  cambiaStato("disegna");
  tavolozza.hidden = false;
  controllaBtn.hidden = false;
  aggiornaInfo();
}

function controlla() {
  if (griglia.dataset.stato !== "disegna") return;

  const errori = [];
  for (let i = 0; i < soluzione.length; i++) {
    celle[i].classList.remove("errore");
    if (risposta[i] !== soluzione[i]) {
      errori.push(i);
    }
  }

  if (errori.length === 0) {
    fine(true, "Perfetto! Era: " + disegno.nome);
    return;
  }

  tentativiRimasti--;
  if (tentativiRimasti === 0) {
    fine(false, "Tentativi finiti! Il disegno era: " + disegno.nome);
    return;
  }

  info.textContent = errori.length +
    (errori.length === 1 ? " casella sbagliata" : " caselle sbagliate") +
    " · Tentativi: " + tentativiRimasti;

  if (MOSTRA_ERRORI) {
    errori.forEach((i) => celle[i].classList.add("errore"));
  }
}

function fine(vinto, messaggio) {
  cambiaStato("fine");
  info.textContent = messaggio;
  tavolozza.hidden = true;
  controllaBtn.hidden = true;

  if (vinto) {
    mostraFinale();
  } else {
    soluzione.forEach((lettera, i) => colora(i, lettera));
    riprova.hidden = false;
  }
}

controllaBtn.addEventListener("click", controlla);
riprova.addEventListener("click", avvia);

avvia();