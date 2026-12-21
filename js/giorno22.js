const CELLE = 7;
const RICORDA_VISTE = false;
const SOGLIA_SWIPE = 30;
const GIOCATORE = "🎅";
const USCITA = "🎄";

const DIREZIONI = {
  su: [-1, 0],
  giu: [1, 0],
  sinistra: [0, -1],
  destra: [0, 1],
};
const TASTI = {
  ArrowUp: "su", w: "su", W: "su",
  ArrowDown: "giu", s: "giu", S: "giu",
  ArrowLeft: "sinistra", a: "sinistra", A: "sinistra",
  ArrowRight: "destra", d: "destra", D: "destra",
};

const tavola = document.getElementById("tavola-lab");
const info = document.getElementById("info-lab");
const nuovoBtn = document.getElementById("nuovo-lab");


const LATO = 2 * CELLE + 1;
const TOTALE = LATO * LATO;
const PARTENZA = 1 * LATO + 1;
const ARRIVO = (LATO - 2) * LATO + (LATO - 2);

let muri = [];
let tessere = [];
let viste = new Set();
let pos = PARTENZA;
let passi = 0;
let inGioco = false;

tavola.style.setProperty("--lato", LATO);


function generaLabirinto() {
  muri = new Array(TOTALE).fill(true);

  function indice(r, c) {
    return r * LATO + c;
  }

  function scava(r, c) {
    muri[indice(2 * r + 1, 2 * c + 1)] = false;

    for (const [dr, dc] of mescola([[-1, 0], [1, 0], [0, -1], [0, 1]])) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= CELLE || nc < 0 || nc >= CELLE) continue;
      if (!muri[indice(2 * nr + 1, 2 * nc + 1)]) continue;

      muri[indice(2 * r + 1 + dr, 2 * c + 1 + dc)] = false;
      scava(nr, nc);
    }
  }

  scava(0, 0);
}


function creaTessere() {
  tavola.replaceChildren();
  tessere = [];
  for (let i = 0; i < TOTALE; i++) {
    const t = document.createElement("div");
    t.className = "tessera-lab";
    tavola.appendChild(t);
    tessere.push(t);
  }
}

function visibili() {
  return [pos, pos - LATO, pos + LATO, pos - 1, pos + 1];
}

function disegna() {
  const vicine = visibili();
  if (RICORDA_VISTE) vicine.forEach((i) => viste.add(i));

  tessere.forEach((t, i) => {
    const visibile = vicine.includes(i) || tavola.dataset.stato === "rivelato";
    t.className = "tessera-lab";
    if (visibile) {
      t.classList.add("visibile");
    } else if (viste.has(i)) {
      t.classList.add("vista");
    }
    if (visibile || viste.has(i)) {
      t.classList.add(muri[i] ? "muro" : "corridoio");
    }
    t.textContent = i === pos ? GIOCATORE : i === ARRIVO && visibile ? USCITA : "";
  });

  info.textContent = "Passi: " + passi;
}


function muovi(direzione) {
  if (!inGioco) return;
  const [dr, dc] = DIREZIONI[direzione];
  const destinazione = pos + dr * LATO + dc;

  if (muri[destinazione]) {
    const t = tessere[pos];
    t.classList.remove("sbatte");
    void t.offsetWidth;
    t.classList.add("sbatte");
    return;
  }

  pos = destinazione;
  passi++;
  disegna();

  if (pos === ARRIVO) vittoria();
}

function vittoria() {
  inGioco = false;
  tavola.dataset.stato = "rivelato";
  disegna();
  info.textContent = "Hai trovato l'albero in " + passi + " passi!";
  mostraFinale();
}


document.addEventListener("keydown", (evento) => {
  const direzione = TASTI[evento.key];
  if (!direzione || !inGioco) return;
  evento.preventDefault();
  muovi(direzione);
});


document.querySelectorAll("[data-direzione]").forEach((pulsante) => {
  pulsante.addEventListener("click", () => muovi(pulsante.dataset.direzione));
});


let inizioTocco = null;

tavola.addEventListener("pointerdown", (evento) => {
  inizioTocco = { x: evento.clientX, y: evento.clientY };
});

tavola.addEventListener("pointercancel", () => {
  inizioTocco = null;
});

tavola.addEventListener("pointerup", (evento) => {
  if (!inizioTocco) return;
  const dx = evento.clientX - inizioTocco.x;
  const dy = evento.clientY - inizioTocco.y;
  inizioTocco = null;

  if (Math.max(Math.abs(dx), Math.abs(dy)) < SOGLIA_SWIPE) return;

  if (Math.abs(dx) > Math.abs(dy)) {
    muovi(dx > 0 ? "destra" : "sinistra");
  } else {
    muovi(dy > 0 ? "giu" : "su");
  }
});


function avvia() {
  generaLabirinto();
  creaTessere();
  viste = new Set();
  pos = PARTENZA;
  passi = 0;
  inGioco = true;
  tavola.dataset.stato = "gioco";
  disegna();
}

nuovoBtn.addEventListener("click", avvia);

avvia();