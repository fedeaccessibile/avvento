const DIMENSIONE = 4;
const LUNGHEZZA_MIN = 8;


const N = 1;
const E = 2;
const S = 4;
const O = 8;
const SPOSTA = { [N]: [-1, 0], [E]: [0, 1], [S]: [1, 0], [O]: [0, -1] };
const OPPOSTO = { [N]: S, [E]: O, [S]: N, [O]: E };


const BASE = { dritto: N | S, curva: N | E };
const DISEGNI = {
  dritto: "M50 0 V100",
  curva: "M50 0 A50 50 0 0 0 100 50",
};

function ruota(aperture, volte) {
  for (let k = 0; k < volte % 4; k++) {
    aperture = ((aperture << 1) | (aperture >> 3)) & 15;
  }
  return aperture;
}


const tavola = document.getElementById("tavola-tubi");
const griglia = document.getElementById("griglia-tubi");
const partenza = document.getElementById("partenza-tubi");
const arrivo = document.getElementById("arrivo-tubi");
const info = document.getElementById("info-tubi");
const nuova = document.getElementById("nuova-tubi");

const TOTALE = DIMENSIONE * DIMENSIONE;
tavola.style.setProperty("--dim", DIMENSIONE);
griglia.style.setProperty("--colonne", DIMENSIONE);

let pezzi = [];
let elementi = [];
let rigaInizio = 0;
let rigaFine = 0;
let rotazioni = 0;
let inGioco = false;


function trovaPercorso(inizio, fine) {
  const visitate = new Set();
  const percorso = [];

  function cerca(r, c) {
    if (r < 0 || r >= DIMENSIONE || c < 0 || c >= DIMENSIONE) return false;
    const i = r * DIMENSIONE + c;
    if (visitate.has(i)) return false;

    visitate.add(i);
    percorso.push(i);
    if (r === fine && c === DIMENSIONE - 1) return true;

    for (const dir of mescola([N, E, S, O])) {
      const [dr, dc] = SPOSTA[dir];
      if (cerca(r + dr, c + dc)) return true;
    }

    visitate.delete(i);
    percorso.pop();
    return false;
  }

  cerca(inizio, 0);
  return percorso;
}

function direzione(da, a) {
  const diff = a - da;
  if (diff === -DIMENSIONE) return N;
  if (diff === DIMENSIONE) return S;
  if (diff === 1) return E;
  return O;
}

function generaLivello() {
  let percorso;
  let tentativi = 0;
  do {
    rigaInizio = Math.floor(Math.random() * DIMENSIONE);
    rigaFine = Math.floor(Math.random() * DIMENSIONE);
    percorso = trovaPercorso(rigaInizio, rigaFine);
    tentativi++;
  } while (percorso.length < LUNGHEZZA_MIN && tentativi < 200);

  pezzi = [];
  for (let i = 0; i < TOTALE; i++) {
    const tipo = Math.random() < 0.5 ? "dritto" : "curva";
    pezzi.push({ tipo, giri: 0 });
  }

  percorso.forEach((cella, k) => {
    const entrata = k === 0 ? O : OPPOSTO[direzione(percorso[k - 1], cella)];
    const uscita = k === percorso.length - 1 ? E : direzione(cella, percorso[k + 1]);
    const aperture = entrata | uscita;
    pezzi[cella].tipo = aperture === (N | S) || aperture === (E | O) ? "dritto" : "curva";
  });

  do {
    pezzi.forEach((pezzo) => {
      pezzo.giri = Math.floor(Math.random() * 4);
    });
  } while (traccia().risolto);
}


function apertureDi(i) {
  return ruota(BASE[pezzi[i].tipo], pezzi[i].giri);
}

function traccia() {
  const collegate = [];
  let r = rigaInizio;
  let c = 0;
  let entrata = O;

  while (r >= 0 && r < DIMENSIONE && c >= 0 && c < DIMENSIONE) {
    const i = r * DIMENSIONE + c;
    const aperture = apertureDi(i);
    if (!(aperture & entrata) || collegate.includes(i)) break;

    collegate.push(i);
    const uscita = aperture & ~entrata;

    if (r === rigaFine && c === DIMENSIONE - 1 && uscita === E) {
      return { collegate, risolto: true };
    }

    const [dr, dc] = SPOSTA[uscita];
    r += dr;
    c += dc;
    entrata = OPPOSTO[uscita];
  }

  return { collegate, risolto: false };
}



function creaElementi() {
  griglia.replaceChildren();
  elementi = [];

  pezzi.forEach((pezzo, i) => {
    const cella = document.createElement("button");
    cella.type = "button";
    cella.className = "cella-tubi";
    cella.setAttribute("aria-label",
      "Ruota il pezzo: riga " + (Math.floor(i / DIMENSIONE) + 1) + ", colonna " + ((i % DIMENSIONE) + 1));

    const d = DISEGNI[pezzo.tipo];
    /*cella.innerHTML =
      `<svg class="pezzo" viewBox="0 0 100 100" aria-hidden="true">
         <path class="tubo-esterno" d="${d}" />
         <path class="tubo-interno" d="${d}" />
       </svg>`;*/
    cella.innerHTML = `<img class="pezzo" src="../imgs/tubi/${pezzo.tipo}.png" alt="">`;
    cella.style.setProperty("--angolo", pezzo.giri * 90 + "deg");

    cella.addEventListener("click", () => gira(i));
    griglia.appendChild(cella);
    elementi.push(cella);
  });

  partenza.style.setProperty("--riga", rigaInizio);
  arrivo.style.setProperty("--riga", rigaFine);
}

function aggiornaCollegamenti() {
  const { collegate, risolto } = traccia();
  elementi.forEach((el, i) => {
    el.classList.toggle("collegata", collegate.includes(i));
  });
  info.textContent = "Rotazioni: " + rotazioni;
  return risolto;
}


async function gira(i) {
  if (!inGioco) return;

  pezzi[i].giri++;
  elementi[i].style.setProperty("--angolo", pezzi[i].giri * 90 + "deg");
  rotazioni++;

  if (aggiornaCollegamenti()) {
    inGioco = false;
    tavola.dataset.stato = "risolto";
    info.textContent = "Babbo Natale è arrivato in " + rotazioni + " rotazioni!";
    await attendi(800);
    mostraFinale();
  }
}

function avvia() {
  generaLivello();
  creaElementi();
  rotazioni = 0;
  inGioco = true;
  tavola.dataset.stato = "gioco";
  aggiornaCollegamenti();
}

nuova.addEventListener("click", avvia);

avvia();