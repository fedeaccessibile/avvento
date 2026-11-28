const DIMENSIONE = 6;
const TENTATIVI = 10;
const MOSTRA_DISTANZA = false;
const SIMBOLO_TESORO = "🎁";

const griglia = document.getElementById("griglia-tesoro");
const info = document.getElementById("info-tesoro");
const pulsante = document.getElementById("avvia-tesoro");

const DISTANZA_MAX = (DIMENSIONE - 1) * 2;

let tesoroRiga = 0;
let tesoroColonna = 0;
let tentativiRimasti = 0;
let inGioco = false;

griglia.style.setProperty("--colonne", DIMENSIONE);

function aggiornaInfo() {
  info.textContent = "Tentativi rimasti: " + tentativiRimasti;
}

function avvia() {
  tesoroRiga = Math.floor(Math.random() * DIMENSIONE);
  tesoroColonna = Math.floor(Math.random() * DIMENSIONE);
  tentativiRimasti = TENTATIVI;
  inGioco = true;
  pulsante.hidden = true;
  aggiornaInfo();

  griglia.replaceChildren();

  for (let riga = 0; riga < DIMENSIONE; riga++) {
    for (let colonna = 0; colonna < DIMENSIONE; colonna++) {
      const cella = document.createElement("button");
      cella.type = "button";
      cella.className = "cella-tesoro";
      cella.addEventListener("click", () => scava(riga, colonna, cella));
      griglia.appendChild(cella);
    }
  }
}

function scava(riga, colonna, cella) {
  if (!inGioco) return;
  cella.disabled = true;

  const distanza =
    Math.abs(riga - tesoroRiga) + Math.abs(colonna - tesoroColonna);

  if (distanza === 0) {
    cella.textContent = SIMBOLO_TESORO;
    cella.classList.add("tesoro");
    fine(true, "Hai trovato il tesoro!");
    return;
  }

  cella.style.setProperty("--distanza-rel", distanza / DISTANZA_MAX);
  cella.classList.add("scavata");

  if (MOSTRA_DISTANZA) {
    cella.textContent = distanza;
  }

  tentativiRimasti--;
  if (tentativiRimasti === 0) {
    fine(false, "Tentativi finiti!");
  } else {
    aggiornaInfo();
  }
}

function fine(vinto, messaggio) {
  inGioco = false;
  info.textContent = messaggio;

  griglia.querySelectorAll(".cella-tesoro").forEach((c) => {
    c.disabled = true;
  });

  if (vinto) {
    mostraFinale();
  } else {
    const indice = tesoroRiga * DIMENSIONE + tesoroColonna;
    const cellaTesoro = griglia.children[indice];
    cellaTesoro.textContent = SIMBOLO_TESORO;
    cellaTesoro.classList.add("rivelata");
    pulsante.hidden = false;
  }
}

pulsante.addEventListener("click", avvia);

avvia();