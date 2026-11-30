var LUNGHEZZA = 3;
const TENTATIVI = 10;
const RIPETIZIONI = false;
const COLORI = ["rosso", "verde", "blu", "giallo", "bianco", "viola"];

const info = document.getElementById("info-mm");
const storico = document.getElementById("storico-mm");
const rigaCorrente = document.getElementById("riga-corrente");
const tavolozza = document.getElementById("tavolozza");
const cancella = document.getElementById("cancella-mm");
const conferma = document.getElementById("conferma-mm");
const riprova = document.getElementById("riprova-mm");
const mostraEsempio = document.getElementById("mostra-esempio");
const difficolta = document.getElementById("difficolta");

let segreto = [];
let tentativo = [];
let tentativiUsati = 0;
let inGioco = false;

function creaPallino(colore) {
  const p = document.createElement("span");
  p.className = "pallino";
  if (colore === undefined) {
    p.classList.add("vuoto");
  } else {
    p.dataset.colore = colore;
    p.setAttribute("role", "img");
    p.setAttribute("aria-label", COLORI[colore]);
  }
  return p;
}

function creaSpia(tipo) {
  const s = document.createElement("span");
  s.className = "spia";
  if (tipo) {
    s.classList.add(tipo);
  }
  return s;
}

COLORI.forEach((nome, indice) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "pallino colore-tavolozza";
  b.dataset.colore = indice;
  b.setAttribute("aria-label", nome);
  b.addEventListener("click", () => aggiungi(indice));
  tavolozza.appendChild(b);
});


function generaSegreto() {
  const nuovo = [];
  while (nuovo.length < LUNGHEZZA) {
    const c = Math.floor(Math.random() * COLORI.length);
    if (RIPETIZIONI || !nuovo.includes(c)) {
      nuovo.push(c);
    }
  }
  return nuovo;
}

function valuta(prova, soluzione) {
  let giusti = 0;
  const restoSoluzione = [];
  const restoProva = [];

  for (let i = 0; i < LUNGHEZZA; i++) {
    if (prova[i] === soluzione[i]) {
      giusti++;
    } else {
      restoSoluzione.push(soluzione[i]);
      restoProva.push(prova[i]);
    }
  }

  let spostati = 0;
  for (const c of restoProva) {
    const pos = restoSoluzione.indexOf(c);
    if (pos !== -1) {
      spostati++;
      restoSoluzione.splice(pos, 1);
    }
  }

  return { giusti, spostati };
}


function aggiornaInfo() {
  info.textContent = "Tentativi rimasti: " + (TENTATIVI - tentativiUsati);
}

function disegnaRigaCorrente() {
  rigaCorrente.replaceChildren();
  for (let i = 0; i < LUNGHEZZA; i++) {
    rigaCorrente.appendChild(creaPallino(tentativo[i]));
  }
  conferma.disabled = tentativo.length < LUNGHEZZA;
  cancella.disabled = tentativo.length === 0;
}

function aggiungiAlloStorico(sequenza, giusti, spostati) {
  const riga = document.createElement("div");
  riga.className = "riga-mm";

  const pallini = document.createElement("div");
  pallini.className = "pallini";
  sequenza.forEach((c) => pallini.appendChild(creaPallino(c)));

  const spie = document.createElement("div");
  spie.className = "spie";
  spie.setAttribute("role", "img");
  spie.setAttribute("aria-label",
    giusti + " al posto giusto, " + spostati + " al posto sbagliato");

  for (let i = 0; i < giusti; i++) spie.appendChild(creaSpia("giusto"));
  for (let i = 0; i < spostati; i++) spie.appendChild(creaSpia("spostato"));
  for (let i = 0; i < LUNGHEZZA - giusti - spostati; i++) spie.appendChild(creaSpia());

  riga.append(pallini, spie);
  storico.appendChild(riga);
}


function aggiungi(colore) {
  if (!inGioco || tentativo.length >= LUNGHEZZA) return;
  tentativo.push(colore);
  disegnaRigaCorrente();
}

function togliUltimo() {
  if (!inGioco) return;
  tentativo.pop();
  disegnaRigaCorrente();
}

function confermaTentativo() {
  if (!inGioco || tentativo.length < LUNGHEZZA) return;

  const { giusti, spostati } = valuta(tentativo, segreto);
  aggiungiAlloStorico(tentativo, giusti, spostati);
  tentativiUsati++;

  if (giusti === LUNGHEZZA) {
    fine(true, "Sequenza indovinata in " + tentativiUsati + " tentativi!");
  } else if (tentativiUsati === TENTATIVI) {
    fine(false, "Tentativi finiti! La sequenza era questa:");
  } else {
    tentativo = [];
    disegnaRigaCorrente();
    aggiornaInfo();
  }
}

function attivaTavolozza(attiva) {
  tavolozza.querySelectorAll("button").forEach((b) => {
    b.disabled = !attiva;
  });
}

function fine(vinto, messaggio) {
  inGioco = false;
  info.textContent = messaggio;
  attivaTavolozza(false);
  conferma.disabled = true;
  cancella.disabled = true;

  if (vinto) {
    mostraFinale();
  } else {
    rigaCorrente.replaceChildren();
    for (const c of segreto) {
      rigaCorrente.appendChild(creaPallino(c));
    }
    riprova.hidden = false;
  }
}

function avvia() {
  segreto = generaSegreto();
  tentativo = [];
  tentativiUsati = 0;
  inGioco = true;
  storico.replaceChildren();
  riprova.hidden = true;
  attivaTavolozza(true);
  disegnaRigaCorrente();
  aggiornaInfo();
}

function esempio(){
  const esempio = document.getElementById("esempio");
  if(esempio.hidden == true){
    esempio.hidden = false;
    mostraEsempio.textContent = "Nascondi esempio";
  } else{
    esempio.hidden = true;
    mostraEsempio.textContent = "Mostra esempio";

  }
}

function cambiaDifficolta(){
  if(difficolta.textContent == "Difficoltà: FACILE") {
    difficolta.textContent = "Difficoltà: MEDIA";
    difficolta.style = "background-color: #e1c701"
    LUNGHEZZA = 4;
    avvia();
  } else if(difficolta.textContent == "Difficoltà: MEDIA") {
    difficolta.textContent = "Difficoltà: DIFFICILE";
    difficolta.style = "background-color: #e10101; color: var(--text)"
    LUNGHEZZA = 5;
    avvia();
  } else{
    difficolta.textContent = "Difficoltà: FACILE";
    difficolta.style = "background-color: var(--verde)"
    LUNGHEZZA = 3;
    avvia();
  }
}

cancella.addEventListener("click", togliUltimo);
conferma.addEventListener("click", confermaTentativo);
riprova.addEventListener("click", avvia);
mostraEsempio.addEventListener("click", esempio);
difficolta.addEventListener("click", cambiaDifficolta);

avvia();