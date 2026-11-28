const DIMENSIONE = 6;
const SECONDI = 5;
const ROUND_PER_VINCERE = 3;
const COPPIE = [
  ["🎄", "🌵"],
  ["⭐", "🌟"],
  ["🎁", "🟨"],
  ["☃️", "⛄"],
  ["⛷️", "🏃"]
];

const griglia = document.getElementById("griglia-intruso");
const info = document.getElementById("info-intruso");
const tempoTesto = document.getElementById("tempo-intruso");
const pulsante = document.getElementById("avvia-intruso");

let round = 0;
let inGioco = false;
let intervallo = null;
let scadenza = 0;
let cellaIntruso = null;

griglia.style.setProperty("--colonne", DIMENSIONE);

function nuovoRound() {
  round++;
  info.textContent = "Round " + round + " di " + ROUND_PER_VINCERE;

  const coppia = COPPIE[Math.floor(Math.random() * COPPIE.length)];
  const totale = DIMENSIONE * DIMENSIONE;
  const posizioneIntruso = Math.floor(Math.random() * totale);

  griglia.replaceChildren();

  for (let i = 0; i < totale; i++) {
    const cella = document.createElement("button");
    cella.type = "button";
    cella.className = "cella-intruso";

    const eIntruso = i === posizioneIntruso;
    cella.textContent = eIntruso ? coppia[1] : coppia[0];
    if (eIntruso) {
      cellaIntruso = cella;
    }

    cella.addEventListener("click", () => scegli(eIntruso, cella));
    griglia.appendChild(cella);
  }

  scadenza = performance.now() + SECONDI * 1000;
}

function aggiornaTempo() {
  const restante = scadenza - performance.now();
  if (restante <= 0) {
    fine(false, "Tempo scaduto!");
    return;
  }
  tempoTesto.textContent = (restante / 1000).toFixed(1) + " s";
}

function avvia() {
  round = 0;
  inGioco = true;
  pulsante.hidden = true;
  nuovoRound();
  aggiornaTempo();
  intervallo = setInterval(aggiornaTempo, 100);
}

function scegli(eIntruso, cella) {
  if (!inGioco) return;

  if (!eIntruso) {
    cella.classList.add("sbagliata");
    fine(false, "Direi proprio di no, è uguale agli altri😑");
    return;
  }
  cella.classList.add("rivelata");

  if (round >= ROUND_PER_VINCERE) {
    fine(true, "Vittoria!");
  } else {
    nuovoRound();
  }
}

function fine(vinto, messaggio) {
  inGioco = false;
  clearInterval(intervallo);
  info.textContent = messaggio;
  tempoTesto.textContent = "";

  griglia.querySelectorAll(".cella-intruso").forEach((c) => {
    c.disabled = true;
  });

  if (vinto) {
    mostraFinale();
  } else {
    cellaIntruso.classList.add("rivelata");
    pulsante.textContent = "Riprova";
    pulsante.hidden = false;
  }
}

pulsante.addEventListener("click", avvia);