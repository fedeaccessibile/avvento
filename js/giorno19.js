const PARTITE = [
  [
    { tema: "Colori natalizi", parole: ["Rosso", "Verde", "Bianco", "Oro"] },
    { tema: "Epifania", parole: ["Magi", "Cometa", "Adorazione", "Angeli"] },
    { tema: "Parole di 'A Natale puoi'", parole: ["Amare", "Fare", "Blu", "Anima"] },
    { tema: "Materiale per il presepe", parole: ["Cielo stellato", "Paglia", "Personaggi", "Luci"] },
  ],
  [
    { tema: "Nel presepe", parole: ["Capanna", "Asino", "Pastori", "Mangiatoia"] },
    { tema: "Annunciazione", parole: ["Angelo", "Sogno", "Maria", "Apparizione"] },
    { tema: "Decorazioni natalizie", parole: ["Luci", "Albero", "Candele", "Fiocchi"] },
    { tema: "Elementi naturali collegati al Natale", parole: ["Stella di Natale", "Abete", "Pigna", "Vischio"] },
  ],
  [
    { tema: "Personaggi natalizi", parole: ["Babbo Natale", "Renne", "Elfo", "Pupazzo di neve"] },
    { tema: "Meteo invernale", parole: ["Freddo", "Neve", "Ghiaccio", "Pioggia"] },
    { tema: "Dolci natalizi", parole: ["Pandoro", "Panettone", "Purciddrhuzzi", "Pan di zenzero"] },
    { tema: "In Chiesa nel periodo natalizio", parole: ["Messa", "Veglia", "Novena", "Rosario"] },
  ]
];
const ERRORI_MAX = 4;

PARTITE.forEach((gruppi, n) => {
  const tutte = gruppi.flatMap((g) => g.parole);
  if (gruppi.length !== 4 || gruppi.some((g) => g.parole.length !== 4)) {
    console.warn("Partita " + (n + 1) + ": servono 4 gruppi da 4 parole");
  }
  if (new Set(tutte.map((p) => p.toLowerCase())).size !== tutte.length) {
    console.warn("Partita " + (n + 1) + ": c'è una parola ripetuta");
  }
});

const info = document.getElementById("info-conn");
const risoltiEl = document.getElementById("risolti-conn");
const griglia = document.getElementById("griglia-conn");
const erroriEl = document.getElementById("errori-conn");
const inviaBtn = document.getElementById("invia-conn");
const deselezionaBtn = document.getElementById("deseleziona-conn");
const mescolaBtn = document.getElementById("mescola-conn");
const nuovaBtn = document.getElementById("nuova-conn");

let gruppi = [];
let rimaste = [];
let selezionate = new Set();
let provati = new Set();
let livelliTrovati = new Set();
let errori = 0;
let inGioco = false;
let bloccato = false;


function disegna() {
  griglia.replaceChildren();

  rimaste.forEach((voce, indice) => {
    const tessera = document.createElement("button");
    tessera.type = "button";
    tessera.className = "parola-conn";
    tessera.textContent = voce.parola;
    tessera.dataset.parola = voce.parola;
    tessera.style.setProperty("--indice", indice % 4);
    tessera.setAttribute("aria-pressed", selezionate.has(voce.parola));
    tessera.addEventListener("click", () => seleziona(voce.parola));
    griglia.appendChild(tessera);
  });

  inviaBtn.disabled = !inGioco || selezionate.size !== 4;
  deselezionaBtn.disabled = !inGioco || selezionate.size === 0;
  mescolaBtn.disabled = !inGioco;
  erroriEl.textContent = "Errori rimasti: " + "●".repeat(ERRORI_MAX - errori) +
    "○".repeat(errori);
}

function aggiungiFascia(livello) {
  const gruppo = gruppi[livello];
  const fascia = document.createElement("div");
  fascia.className = "fascia-conn";
  fascia.dataset.livello = livello;

  const tema = document.createElement("strong");
  tema.textContent = gruppo.tema;
  const parole = document.createElement("span");
  parole.textContent = gruppo.parole.join(", ");

  fascia.append(tema, parole);
  risoltiEl.appendChild(fascia);
}

function tessereSelezionate() {
  return [...griglia.querySelectorAll('.parola-conn[aria-pressed="true"]')];
}


function seleziona(parola) {
  if (!inGioco || bloccato) return;

  if (selezionate.has(parola)) {
    selezionate.delete(parola);
  } else if (selezionate.size < 4) {
    selezionate.add(parola);
  }
  info.textContent = "";
  disegna();
}

async function invia() {
  if (!inGioco || bloccato || selezionate.size !== 4) return;

  const scelte = rimaste.filter((voce) => selezionate.has(voce.parola));
  const chiave = scelte.map((voce) => voce.parola).sort().join("|");

  if (provati.has(chiave)) {
    info.textContent = "Hai già provato questa combinazione";
    return;
  }
  provati.add(chiave);

  const conteggio = {};
  scelte.forEach((voce) => {
    conteggio[voce.livello] = (conteggio[voce.livello] ?? 0) + 1;
  });
  const massimo = Math.max(...Object.values(conteggio));

  bloccato = true;

  if (massimo === 4) {
    tessereSelezionate().forEach((t) => t.classList.add("salta"));
    await attendi(600);
    trovaGruppo(scelte[0].livello);
  } else {
    errori++;
    info.textContent = massimo === 3 ? "Ne manca solo una!" : "Non è un gruppo";
    tessereSelezionate().forEach((t) => t.classList.add("scuoti"));
    await attendi(400);
    disegna();
    if (errori === ERRORI_MAX) sconfitta();
  }

  bloccato = false;
}

function trovaGruppo(livello) {
  livelliTrovati.add(livello);
  rimaste = rimaste.filter((voce) => voce.livello !== livello);
  selezionate.clear();
  aggiungiFascia(livello);
  disegna();

  if (livelliTrovati.size === gruppi.length) {
    inGioco = false;
    info.textContent = "Hai trovato tutti i gruppi!";
    disegna();
    nuovaBtn.hidden = false;
    mostraFinale();
  }
}

function sconfitta() {
  inGioco = false;
  info.textContent = "Errori finiti! Ecco i gruppi:";
  gruppi.forEach((gruppo, livello) => {
    if (!livelliTrovati.has(livello)) aggiungiFascia(livello);
  });
  rimaste = [];
  selezionate.clear();
  disegna();
  nuovaBtn.hidden = false;
}


function avvia() {
  gruppi = PARTITE[Math.floor(Math.random() * PARTITE.length)];
  rimaste = mescola(
    gruppi.flatMap((gruppo, livello) =>
      gruppo.parole.map((parola) => ({ parola, livello }))
    )
  );
  selezionate.clear();
  provati.clear();
  livelliTrovati.clear();
  errori = 0;
  inGioco = true;
  bloccato = false;
  risoltiEl.replaceChildren();
  info.textContent = "";
  nuovaBtn.hidden = true;
  disegna();
}

inviaBtn.addEventListener("click", invia);
deselezionaBtn.addEventListener("click", () => {
  selezionate.clear();
  disegna();
});
mescolaBtn.addEventListener("click", () => {
  mescola(rimaste);
  disegna();
});
nuovaBtn.addEventListener("click", avvia);

avvia();