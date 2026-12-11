const SIMBOLI_PER_CARTA = 8;
const CARTE_MAZZO = 10;
const CARTELLA_IMMAGINI = "../imgs/d/";
const NOMI = [];

const N = SIMBOLI_PER_CARTA - 1;
const TOTALE_SIMBOLI = N * N + N + 1;

function ePrimo(numero) {
  if (numero < 2) return false;
  for (let d = 2; d * d <= numero; d++) {
    if (numero % d === 0) return false;
  }
  return true;
}

if (!ePrimo(N)) {
  console.warn("SIMBOLI_PER_CARTA deve essere 3, 4, 6, 8 o 12 (un numero primo + 1)");
}
if (CARTE_MAZZO + 1 > TOTALE_SIMBOLI) {
  console.warn("Con " + SIMBOLI_PER_CARTA + " simboli per carta esistono solo " +
    TOTALE_SIMBOLI + " carte: CARTE_MAZZO deve essere al massimo " + (TOTALE_SIMBOLI - 1));
}

function generaCarte(n) {
  const carte = [];

  const prima = [];
  for (let i = 0; i <= n; i++) prima.push(i);
  carte.push(prima);

  for (let j = 0; j < n; j++) {
    const carta = [0];
    for (let k = 0; k < n; k++) carta.push(n + 1 + n * j + k);
    carte.push(carta);
  }

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const carta = [i + 1];
      for (let k = 0; k < n; k++) carta.push(n + 1 + n * k + ((i * k + j) % n));
      carte.push(carta);
    }
  }

  return carte;
}

const TUTTE_LE_CARTE = generaCarte(N);


const info = document.getElementById("info-dobble");
const cartaAltoEl = document.getElementById("carta-alto");
const cartaBassoEl = document.getElementById("carta-basso");
const contatore = document.getElementById("contatore-dobble");
const avviaBtn = document.getElementById("avvia-dobble");

const DIM = Math.min(30, 150 / SIMBOLI_PER_CARTA);
[cartaAltoEl, cartaBassoEl].forEach((el) => {
  el.style.setProperty("--dim", DIM + "%");
  el.style.setProperty("--distanza", ((48 - DIM * 0.6) / DIM) * 100 + "%");
});

let cartaAlto = [];
let mazzo = [];
let comune = -1;
let errori = 0;
let inizio = 0;
let inGioco = false;
let bloccato = false;


function preparaCarta(carta) {
  return mescola([...carta]).map((simbolo) => ({
    simbolo,
    rotazione: Math.floor(Math.random() * 360),
    scala: 0.8 + Math.random() * 0.4,
  }));
}

function disegnaCarta(elemento, carta) {
  elemento.replaceChildren();
  const giro = carta.length - 1;

  carta.forEach(({ simbolo, rotazione, scala }, posizione) => {
    const pulsante = document.createElement("button");
    pulsante.type = "button";
    pulsante.className = "simbolo";
    pulsante.dataset.simbolo = simbolo;

    if (posizione === 0) {
      pulsante.classList.add("centro");
    } else {
      pulsante.style.setProperty("--angolo", (360 / giro) * posizione + "deg");
    }
    pulsante.style.setProperty("--rotazione", rotazione + "deg");
    pulsante.style.setProperty("--scala", scala);

    const img = document.createElement("img");
    img.src = CARTELLA_IMMAGINI + (simbolo + 1) + ".png";
    img.alt = NOMI[simbolo] ?? "Simbolo " + (simbolo + 1);
    img.draggable = false;
    img.addEventListener("error", () => {
      console.warn("Immagine mancante: " + img.src);
    });

    pulsante.appendChild(img);
    pulsante.addEventListener("click", () => scegli(simbolo, pulsante));
    elemento.appendChild(pulsante);
  });
}

function simboloComune(cartaA, cartaB) {
  const simboliB = cartaB.map((s) => s.simbolo);
  return cartaA.find((s) => simboliB.includes(s.simbolo)).simbolo;
}

function mostraTurno() {
  disegnaCarta(cartaAltoEl, cartaAlto);
  disegnaCarta(cartaBassoEl, mazzo[0]);
  comune = simboloComune(cartaAlto, mazzo[0]);
  contatore.textContent = "Carte nel mazzo: " + mazzo.length;
}


async function volaInAlto() {
  if (!cartaBassoEl.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;

  const da = cartaBassoEl.getBoundingClientRect();
  const a = cartaAltoEl.getBoundingClientRect();
  const dx = a.left - da.left;
  const dy = a.top - da.top;

  const animazione = cartaBassoEl.animate(
    [
      { transform: "translate(0, 0)" },
      { transform: "translate(" + dx + "px, " + dy + "px)" },
    ],
    { duration: 400, easing: "ease-in-out", fill: "forwards" }
  );
  await animazione.finished;
  return animazione;
}


async function scegli(simbolo, pulsante) {
  if (!inGioco || bloccato) return;

  if (simbolo !== comune) {
    errori++;
    pulsante.classList.remove("sbagliato");
    void pulsante.offsetWidth;
    pulsante.classList.add("sbagliato");
    return;
  }

  bloccato = true;
  document.querySelectorAll('.simbolo[data-simbolo="' + simbolo + '"]').forEach((s) => {
    s.classList.add("giusto");
  });

  await attendi(250);
  const animazione = await volaInAlto();

  cartaAlto = mazzo.shift();

  if (mazzo.length === 0) {
    fine();
  } else {
    mostraTurno();
  }

  if (animazione) animazione.cancel();
  bloccato = false;
}

function fine() {
  inGioco = false;
  const secondi = ((performance.now() - inizio) / 1000).toFixed(1);
  disegnaCarta(cartaAltoEl, cartaAlto);
  cartaBassoEl.replaceChildren();
  cartaBassoEl.classList.add("vuota");
  contatore.textContent = "";
  info.textContent = "Mazzo finito in " + secondi + " secondi, errori: " + errori;
  avviaBtn.hidden = false;
  mostraFinale();
}

function avvia() {
  const scelte = mescola([...TUTTE_LE_CARTE]).slice(0, CARTE_MAZZO + 1).map(preparaCarta);
  cartaAlto = scelte[0];
  mazzo = scelte.slice(1);
  errori = 0;
  inGioco = true;
  bloccato = false;
  avviaBtn.hidden = true;
  cartaBassoEl.classList.remove("vuota");
  info.textContent = "Trova il simbolo in comune!";
  mostraTurno();
  inizio = performance.now();
}

avviaBtn.addEventListener("click", avvia);