const DURATA_S = 30;
const PUNTI_PER_VINCERE = 15;
const VISIBILE_MS = 900;
const VISIBILE_MIN_MS = 550;
const ATTESA_MS = 800;
const ATTESA_MIN_MS = 450;
const IMMAGINE = "../imgs/elfo.png";

const campo = document.getElementById("campo-elfi");
const puntiEl = document.getElementById("punti-elfi");
const tempoEl = document.getElementById("tempo-elfi");
const info = document.getElementById("info-elfi");
const avviaBtn = document.getElementById("avvia-elfi");

const BUCHE = 9;
const buche = [];
const fuori = new Array(BUCHE).fill(false);
const timerBuche = new Array(BUCHE).fill(null);

let punti = 0;
let apparsi = 0;
let secondiRimasti = DURATA_S;
let inizio = 0;
let ultima = -1;
let cronometro = null;
let prossimo = null;
let inGioco = false;

for (let i = 0; i < BUCHE; i++) {
  const buca = document.createElement("button");
  buca.type = "button";
  buca.className = "buca";
  buca.setAttribute("aria-label", "Buca " + (i + 1));

  const tana = document.createElement("span");
  tana.className = "tana";

  const elfo = document.createElement("img");
  elfo.className = "elfo";
  elfo.src = IMMAGINE;
  elfo.alt = "";
  elfo.draggable = false;

  tana.appendChild(elfo);
  buca.appendChild(tana);
  buca.addEventListener("pointerdown", () => colpisci(i));
  campo.appendChild(buca);
  buche.push(buca);
}

function aggiornaBarra() {
  puntiEl.textContent = "🎯 " + punti;
  tempoEl.textContent = "⏱ " + secondiRimasti;
}

function progresso() {
  return Math.min((performance.now() - inizio) / (DURATA_S * 1000), 1);
}

function tra(da, a, t) {
  return da + (a - da) * t;
}

function nascondi(i) {
  clearTimeout(timerBuche[i]);
  fuori[i] = false;
  buche[i].classList.remove("su");
}

function faiUscire() {
  if (!inGioco) return;

  let i;
  do {
    i = Math.floor(Math.random() * BUCHE);
  } while (i === ultima || fuori[i]);

  ultima = i;
  fuori[i] = true;
  apparsi++;
  buche[i].classList.add("su");

  const t = progresso();
  timerBuche[i] = setTimeout(() => nascondi(i), tra(VISIBILE_MS, VISIBILE_MIN_MS, t));
  prossimo = setTimeout(faiUscire, tra(ATTESA_MS, ATTESA_MIN_MS, t));
}

function colpisci(i) {
  if (!inGioco || !fuori[i]) return;

  nascondi(i);
  punti++;
  aggiornaBarra();

  const piuUno = document.createElement("span");
  piuUno.className = "piu-uno";
  piuUno.textContent = "+1";
  buche[i].appendChild(piuUno);
  setTimeout(() => piuUno.remove(), 600);
}

function fine() {
  inGioco = false;
  clearInterval(cronometro);
  clearTimeout(prossimo);
  for (let i = 0; i < BUCHE; i++) nascondi(i);

  info.textContent = "Hai preso " + punti + " elfi su " + apparsi + "!";
  avviaBtn.hidden = false;

  if (punti >= PUNTI_PER_VINCERE) {
    mostraFinale();
  } else {
    info.textContent += " Ne servono " + PUNTI_PER_VINCERE + ": riprova!";
  }
}

function avvia() {
  punti = 0;
  apparsi = 0;
  ultima = -1;
  secondiRimasti = DURATA_S;
  inGioco = true;
  avviaBtn.hidden = true;
  info.textContent = "Prendi almeno " + PUNTI_PER_VINCERE + " elfi!";
  aggiornaBarra();

  inizio = performance.now();
  cronometro = setInterval(() => {
    secondiRimasti--;
    aggiornaBarra();
    if (secondiRimasti === 0) fine();
  }, 1000);

  prossimo = setTimeout(faiUscire, 600);
}

aggiornaBarra();
avviaBtn.addEventListener("click", avvia);