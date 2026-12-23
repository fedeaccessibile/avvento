const CAVI = ["blu", "rosso", "verde", "giallo"];
const INTERRUTTORI = ["A", "B", "C", "D", "E"];
const PASSI = 6;
const MEMORIZZA_S = 8;
const TEMPO_LIMITE_S = 0;
const DURATA_FULMINE_MS = 1000;

const ISTRUZIONI_PERSONALIZZATE = [];

const scena = document.getElementById("scena-luci");
const ciabatta = document.getElementById("ciabatta");
const contatore = document.getElementById("contatore");
const lista = document.getElementById("istruzioni-luci");
const info = document.getElementById("info-luci");
const tempoEl = document.getElementById("tempo-luci");
const riprova = document.getElementById("riprova-luci");

const AZIONI_VALIDE = [...CAVI, ...INTERRUTTORI];
ISTRUZIONI_PERSONALIZZATE.forEach((p, n) => {
  if (!AZIONI_VALIDE.includes(p.azione)) {
    console.warn("Istruzione " + (n + 1) + ": azione sconosciuta \"" + p.azione + "\"");
  }
});

let sequenza = [];
let passo = 0;
let inGioco = false;
let secondi = 0;
let timer = null;

scena.querySelectorAll(".luce").forEach((luce, i) => {
  luce.dataset.tinta = i % 4;
  luce.style.setProperty("--ritardo", (i % 3) * 0.4 + "s");
});

function cambiaStato(nuovo) {
  scena.dataset.stato = nuovo;
}

CAVI.forEach((colore) => {
  const cavo = document.createElement("button");
  cavo.type = "button";
  cavo.className = "presa-cavo";
  cavo.dataset.cavo = colore;
  cavo.setAttribute("aria-label", "Cavo " + colore);
  cavo.innerHTML = '<span class="filo"></span><span class="spina"></span><span class="presa"></span>';
  cavo.addEventListener("click", () => esegui(colore, cavo));
  ciabatta.appendChild(cavo);
});

INTERRUTTORI.forEach((lettera) => {
  const interruttore = document.createElement("button");
  interruttore.type = "button";
  interruttore.className = "interruttore";
  interruttore.setAttribute("aria-pressed", "false");
  interruttore.setAttribute("aria-label", "Interruttore " + lettera);
  interruttore.innerHTML = '<span class="sede"><span class="leva"></span></span><span class="lettera"></span>';
  interruttore.querySelector(".lettera").textContent = lettera;
  interruttore.addEventListener("click", () => esegui(lettera, interruttore));
  contatore.appendChild(interruttore);
});

function nomeAzione(azione) {
  return CAVI.includes(azione) ? "Cavo " + azione : "Interruttore " + azione;
}

function preparaSequenza() {
  if (ISTRUZIONI_PERSONALIZZATE.length > 0) {
    return ISTRUZIONI_PERSONALIZZATE.map((p) => ({ azione: p.azione, testo: p.testo }));
  }
  return mescola([...AZIONI_VALIDE])
    .slice(0, PASSI)
    .map((azione) => ({ azione, testo: nomeAzione(azione) }));
}

function scriviVoce(voce, p) {
  voce.textContent = p.testo;
  if (CAVI.includes(p.azione) && ISTRUZIONI_PERSONALIZZATE.length === 0) {
    voce.dataset.cavo = p.azione;
  }
}

function disegnaIstruzioni() {
  lista.replaceChildren();
  sequenza.forEach((p) => {
    const voce = document.createElement("li");
    scriviVoce(voce, p);
    lista.appendChild(voce);
  });
}

function nascondiIstruzioni() {
  [...lista.children].forEach((voce) => {
    voce.textContent = "";
    voce.removeAttribute("data-cavo");
    voce.classList.add("nascosta");
  });
}

function attivaComandi(attivi) {
  document.querySelectorAll(".presa-cavo, .interruttore").forEach((el) => {
    el.disabled = !attivi;
  });
}

function mostraTempo() {
  tempoEl.textContent = "⏱ " + secondi;
}

function avviaTimer() {
  if (TEMPO_LIMITE_S === 0) {
    tempoEl.hidden = true;
    return;
  }
  secondi = TEMPO_LIMITE_S;
  mostraTempo();
  timer = setInterval(() => {
    secondi--;
    mostraTempo();
    if (secondi === 0) guasto("Tempo scaduto! Le luci si sono fulminate.");
  }, 1000);
}

async function memorizza() {
  inGioco = false;
  attivaComandi(false);
  tempoEl.hidden = false;
  info.textContent = "Memorizza l'ordine!";

  for (let s = MEMORIZZA_S; s > 0; s--) {
    secondi = s;
    mostraTempo();
    tempoEl.classList.toggle("urgente", s <= 3);
    await attendi(1000);
  }

  tempoEl.classList.remove("urgente");
  nascondiIstruzioni();
  inGioco = true;
  attivaComandi(true);
  info.textContent = "Ora tocca a te!";
  avviaTimer();
}


function esegui(azione, elemento) {
  if (!inGioco || elemento.classList.contains("fatto")) return;

  if (azione !== sequenza[passo].azione) {
    guasto("Ordine sbagliato! Le luci si sono fulminate.");
    return;
  }

  elemento.classList.add("fatto");
  if (elemento.classList.contains("interruttore")) {
    elemento.setAttribute("aria-pressed", "true");
  }
  const voce = lista.children[passo];
  scriviVoce(voce, sequenza[passo]);
  voce.classList.remove("nascosta");
  voce.classList.add("fatto");
  passo++;

  if (passo === sequenza.length) vittoria();
}

async function guasto(messaggio) {
  inGioco = false;
  clearInterval(timer);
  attivaComandi(false);
  sequenza.forEach((p, k) => {
    const voce = lista.children[k];
    if (voce.classList.contains("fatto")) return;
    scriviVoce(voce, p);
    voce.classList.remove("nascosta");
    voce.classList.add(k === passo ? "errore" : "rivelata");
  });
  cambiaStato("fulminate");
  info.textContent = messaggio;
  await attendi(DURATA_FULMINE_MS);
  cambiaStato("bruciate");
  riprova.hidden = false;
}

async function vittoria() {
  inGioco = false;
  clearInterval(timer);
  tempoEl.hidden = true;
  cambiaStato("accese");
  info.textContent = "Luci accese! Buon Natale!";
  await attendi(1500);
  mostraFinale();
}

function avvia() {
  sequenza = preparaSequenza();
  passo = 0;
  clearInterval(timer);

  document.querySelectorAll(".presa-cavo, .interruttore").forEach((el) => {
    el.classList.remove("fatto");
  });
  contatore.querySelectorAll(".interruttore").forEach((el) => {
    el.setAttribute("aria-pressed", "false");
  });

  cambiaStato("spente");
  info.textContent = "";
  riprova.hidden = true;
  disegnaIstruzioni();
  memorizza();
}

riprova.addEventListener("click", avvia);

avvia();