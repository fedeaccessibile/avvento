const DIMENSIONE = 5;
const NUM_REGALI = 3;
const NUM_ALBERI = 5;
const MIN_OTTIMO = 6;
const MARGINE_MOSSE = 3;
const PASSO_MS = 450;
const IMMAGINE_ELFO = "../imgs/elfo.png";
const REGALO = "🎁";
const ALBERO = "🎄";

const DIREZIONI = {
  su: [-1, 0],
  giu: [1, 0],
  sinistra: [0, -1],
  destra: [0, 1],
};
const FRECCE = { su: "⬆️", giu: "⬇️", sinistra: "⬅️", destra: "➡️" };
const TASTI = { ArrowUp: "su", ArrowDown: "giu", ArrowLeft: "sinistra", ArrowRight: "destra" };


const tavola = document.getElementById("tavola-sentiero");
const programmaEl = document.getElementById("programma-sentiero");
const info = document.getElementById("info-sentiero");
const viaBtn = document.getElementById("via-sentiero");
const cancellaBtn = document.getElementById("cancella-sentiero");
const svuotaBtn = document.getElementById("svuota-sentiero");
const nuovoBtn = document.getElementById("nuovo-sentiero");
const comandiBtn = document.querySelectorAll("[data-comando]");

const TOTALE = DIMENSIONE * DIMENSIONE;
const PARTENZA = 0;

let alberi = new Set();
let regali = new Set();
let raccolti = new Set();
let programma = [];
let celle = [];
let elfo = null;
let pos = PARTENZA;
let ottimo = 0;
let maxMosse = 0;
let inEsecuzione = false;
let vinto = false;

tavola.style.setProperty("--dim", DIMENSIONE);
tavola.style.setProperty("--passo", PASSO_MS * 0.8 + "ms");


function riga(i) { return Math.floor(i / DIMENSIONE); }
function colonna(i) { return i % DIMENSIONE; }

function vicini(i) {
  const risultato = [];
  if (riga(i) > 0) risultato.push(i - DIMENSIONE);
  if (riga(i) < DIMENSIONE - 1) risultato.push(i + DIMENSIONE);
  if (colonna(i) > 0) risultato.push(i - 1);
  if (colonna(i) < DIMENSIONE - 1) risultato.push(i + 1);
  return risultato;
}


function distanzeDa(origine) {
  const distanze = new Array(TOTALE).fill(Infinity);
  distanze[origine] = 0;
  const coda = [origine];

  while (coda.length > 0) {
    const attuale = coda.shift();
    for (const v of vicini(attuale)) {
      if (!alberi.has(v) && distanze[v] === Infinity) {
        distanze[v] = distanze[attuale] + 1;
        coda.push(v);
      }
    }
  }
  return distanze;
}

function permutazioni(elenco) {
  if (elenco.length <= 1) return [elenco];
  return elenco.flatMap((primo, i) => {
    const resto = [...elenco.slice(0, i), ...elenco.slice(i + 1)];
    return permutazioni(resto).map((p) => [primo, ...p]);
  });
}


function calcolaOttimo() {
  let migliore = Infinity;
  for (const ordine of permutazioni([...regali])) {
    let totale = 0;
    let da = PARTENZA;
    for (const regalo of ordine) {
      totale += distanzeDa(da)[regalo];
      da = regalo;
    }
    migliore = Math.min(migliore, totale);
  }
  return migliore;
}


function generaLivello() {
  let tentativi = 0;
  do {
    const caselle = mescola([...Array(TOTALE).keys()].filter((i) => i !== PARTENZA));
    regali = new Set(caselle.slice(0, NUM_REGALI));
    alberi = new Set(caselle.slice(NUM_REGALI, NUM_REGALI + NUM_ALBERI));
    ottimo = calcolaOttimo();
    tentativi++;
  } while ((ottimo === Infinity || ottimo < MIN_OTTIMO) && tentativi < 500);

  maxMosse = ottimo + MARGINE_MOSSE;
}


function creaTavola() {
  tavola.replaceChildren();
  celle = [];

  for (let i = 0; i < TOTALE; i++) {
    const cella = document.createElement("div");
    cella.className = "cella-sentiero";
    if (alberi.has(i)) cella.textContent = ALBERO;
    if (regali.has(i)) {
      cella.textContent = REGALO;
      cella.classList.add("regalo");
    }
    tavola.appendChild(cella);
    celle.push(cella);
  }

  elfo = document.createElement("img");
  elfo.className = "elfo-sentiero";
  elfo.src = IMMAGINE_ELFO;
  elfo.alt = "Elfo";
  elfo.draggable = false;
  tavola.appendChild(elfo);
  posizionaElfo();
}

function posizionaElfo() {
  elfo.style.setProperty("--riga", riga(pos));
  elfo.style.setProperty("--colonna", colonna(pos));
}

function disegnaProgramma(corrente = -1) {
  programmaEl.replaceChildren();

  for (let k = 0; k < maxMosse; k++) {
    const voce = document.createElement("li");
    if (k < programma.length) {
      voce.textContent = FRECCE[programma[k]];
      voce.className = "mossa";
      if (k === corrente) voce.classList.add("corrente");
      if (k < corrente) voce.classList.add("eseguita");
      voce.addEventListener("click", () => togli(k));
    } else {
      voce.className = "mossa vuota";
    }
    programmaEl.appendChild(voce);
  }

  aggiornaPulsanti();
}

function aggiornaPulsanti() {
  const bloccato = inEsecuzione || vinto;
  comandiBtn.forEach((b) => {
    b.disabled = bloccato || programma.length >= maxMosse;
  });
  cancellaBtn.disabled = bloccato || programma.length === 0;
  svuotaBtn.disabled = bloccato || programma.length === 0;
  viaBtn.disabled = bloccato || programma.length === 0;
}


function aggiungi(comando) {
  if (inEsecuzione || vinto || programma.length >= maxMosse) return;
  programma.push(comando);
  disegnaProgramma();
}

function togli(k) {
  if (inEsecuzione || vinto) return;
  programma.splice(k, 1);
  disegnaProgramma();
}


function ripristina() {
  pos = PARTENZA;
  raccolti.clear();
  celle.forEach((c) => c.classList.remove("raccolto"));

  elfo.classList.add("senza-transizione");
  posizionaElfo();
  void elfo.offsetWidth;
  elfo.classList.remove("senza-transizione");
}

function sbatti(dr, dc) {
  elfo.style.setProperty("--dr", dr);
  elfo.style.setProperty("--dc", dc);
  elfo.classList.remove("sbatte");
  void elfo.offsetWidth;
  elfo.classList.add("sbatte");
}

function fermati(messaggio) {
  inEsecuzione = false;
  info.textContent = messaggio;
  disegnaProgramma();
}

async function esegui() {
  if (inEsecuzione || vinto || programma.length === 0) return;
  inEsecuzione = true;
  ripristina();
  disegnaProgramma();
  await attendi(300);

  for (let k = 0; k < programma.length; k++) {
    disegnaProgramma(k);
    const [dr, dc] = DIREZIONI[programma[k]];
    const r = riga(pos) + dr;
    const c = colonna(pos) + dc;
    const destinazione = r * DIMENSIONE + c;

    if (r < 0 || r >= DIMENSIONE || c < 0 || c >= DIMENSIONE) {
      sbatti(dr, dc);
      fermati("Ops! L'elfo è finito contro il bordo alla mossa " + (k + 1) + ".");
      return;
    }
    if (alberi.has(destinazione)) {
      sbatti(dr, dc);
      fermati("Ops! L'elfo ha sbattuto contro un albero alla mossa " + (k + 1) + ".");
      return;
    }

    pos = destinazione;
    posizionaElfo();
    await attendi(PASSO_MS);

    if (regali.has(pos) && !raccolti.has(pos)) {
      raccolti.add(pos);
      celle[pos].classList.add("raccolto");
    }

    if (raccolti.size === regali.size) {
      vittoria(k + 1);
      return;
    }
  }

  const mancano = regali.size - raccolti.size;
  fermati((mancano === 1 ? "Manca 1 regalo" : "Mancano " + mancano + " regali") +
    ": modifica il programma e riprova!");
}

function vittoria(mosseUsate) {
  inEsecuzione = false;
  vinto = true;
  disegnaProgramma(mosseUsate);
  info.textContent = "Tutti i regali raccolti in " + mosseUsate + " mosse!" +
    (mosseUsate === ottimo ? " Il percorso più breve possibile!" : "");
  mostraFinale();
}


comandiBtn.forEach((b) => {
  b.addEventListener("click", () => aggiungi(b.dataset.comando));
});
cancellaBtn.addEventListener("click", () => togli(programma.length - 1));
svuotaBtn.addEventListener("click", () => {
  if (inEsecuzione || vinto) return;
  programma = [];
  disegnaProgramma();
  ripristina();
});
viaBtn.addEventListener("click", esegui);
nuovoBtn.addEventListener("click", avvia);

document.addEventListener("keydown", (evento) => {
  if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
  if (TASTI[evento.key]) {
    evento.preventDefault();
    aggiungi(TASTI[evento.key]);
  } else if (evento.key === "Backspace" && programma.length > 0) {
    togli(programma.length - 1);
  } else if (evento.key === "Enter") {
    esegui();
  }
});


function avvia() {
  generaLivello();
  pos = PARTENZA;
  raccolti.clear();
  programma = [];
  inEsecuzione = false;
  vinto = false;
  creaTavola();
  disegnaProgramma();
  info.textContent = "Programma il percorso: hai al massimo " + maxMosse + " mosse.";
}

avvia();