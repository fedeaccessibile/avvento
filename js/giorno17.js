const DIMENSIONE = 10;
const MINE = 15;
const APERTE_MAX = 20;
const SIMBOLO_MINA = "🎁";
const SIMBOLO_BANDIERA = "🚩";

const griglia = document.getElementById("griglia-cm");
const info = document.getElementById("info-cm");
const contatore = document.getElementById("contatore-cm");
const tempoEl = document.getElementById("tempo-cm");
const modoBtn = document.getElementById("modo-cm");
const nuova = document.getElementById("nuova-cm");

const TOTALE = DIMENSIONE * DIMENSIONE;

if (MINE > TOTALE - 9) {
  console.warn("Troppi regali: al massimo " + (TOTALE - 9) + " per una griglia " +
    DIMENSIONE + "x" + DIMENSIONE);
}

let celle = [];
let elementi = [];
let primoClic = true;
let inGioco = false;
let modoBandiera = false;
let scoperte = 0;
let bandiere = 0;
let secondi = 0;
let timer = null;

griglia.style.setProperty("--colonne", DIMENSIONE);


function vicini(i) {
  const riga = Math.floor(i / DIMENSIONE);
  const colonna = i % DIMENSIONE;
  const risultato = [];

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = riga + dr;
      const c = colonna + dc;
      if (r >= 0 && r < DIMENSIONE && c >= 0 && c < DIMENSIONE) {
        risultato.push(r * DIMENSIONE + c);
      }
    }
  }
  return risultato;
}


function contaApertura(primo) {
  const aperte = new Set();

  function espandi(i) {
    if (aperte.has(i)) return;
    aperte.add(i);
    if (celle[i].numero === 0) {
      vicini(i).forEach((v) => espandi(v));
    }
  }

  espandi(primo);
  return aperte.size;
}

function piazzaMine(primo) {
  const vietate = new Set([primo, ...vicini(primo)]);
  const candidate = [];
  for (let i = 0; i < TOTALE; i++) {
    if (!vietate.has(i)) candidate.push(i);
  }

  let tentativi = 0;
  do {
    celle.forEach((cella) => {
      cella.mina = false;
    });
    mescola(candidate).slice(0, MINE).forEach((i) => {
      celle[i].mina = true;
    });
    celle.forEach((cella, i) => {
      cella.numero = vicini(i).filter((v) => celle[v].mina).length;
    });
    tentativi++;
  } while (contaApertura(primo) > APERTE_MAX && tentativi < 1000);
}


function formatta(totale) {
  return Math.floor(totale / 60) + ":" + String(totale % 60).padStart(2, "0");
}

function avviaTimer() {
  secondi = 0;
  timer = setInterval(() => {
    secondi++;
    tempoEl.textContent = "⏱ " + formatta(secondi);
  }, 1000);
}

function aggiornaContatore() {
  contatore.textContent = SIMBOLO_MINA + " " + (MINE - bandiere);
}


function disegnaCella(i) {
  const cella = celle[i];
  const el = elementi[i];

  el.classList.toggle("scoperta", cella.scoperta);
  el.classList.toggle("bandiera", cella.bandiera);

  if (cella.scoperta) {
    if (cella.mina) {
      el.textContent = SIMBOLO_MINA;
      el.setAttribute("aria-label", "Regalo");
    } else {
      el.textContent = cella.numero || "";
      el.dataset.numero = cella.numero;
      el.setAttribute("aria-label", cella.numero ? cella.numero + " regali vicini" : "Vuota");
    }
  } else {
    el.textContent = cella.bandiera ? SIMBOLO_BANDIERA : "";
    el.setAttribute("aria-label", cella.bandiera ? "Bandierina" : "Coperta");
  }
}


function scopri(i) {
  const cella = celle[i];
  if (cella.scoperta || cella.bandiera) return;

  cella.scoperta = true;
  disegnaCella(i);

  if (cella.mina) {
    esplodi(i);
    return;
  }

  scoperte++;
  if (cella.numero === 0) {
    vicini(i).forEach((v) => scopri(v));
  }
}


function bandiera(i) {
  const cella = celle[i];
  if (cella.scoperta) return;
  cella.bandiera = !cella.bandiera;
  bandiere += cella.bandiera ? 1 : -1;
  disegnaCella(i);
  aggiornaContatore();
}

function accordo(i) {
  const cella = celle[i];
  if (cella.numero === 0) return;

  vicini(i).forEach((v) => scopri(v));
}

function clic(i) {
  if (!inGioco) return;
  const cella = celle[i];

  if (cella.scoperta) {
    accordo(i);
  } else if (modoBandiera) {
    bandiera(i);
  } else {
    if (cella.bandiera) return;
    if (primoClic) {
      primoClic = false;
      piazzaMine(i);
      avviaTimer();
    }
    scopri(i);
  }

  controllaVittoria();
}


function controllaVittoria() {
  if (!inGioco || scoperte !== TOTALE - MINE) return;

  inGioco = false;
  clearInterval(timer);
  celle.forEach((cella, i) => {
    if (cella.mina && !cella.bandiera) {
      cella.bandiera = true;
      disegnaCella(i);
    }
  });
  bandiere = MINE;
  aggiornaContatore();
  info.textContent = "Hai trovato tutti i regali in " + formatta(secondi) + "!";
  mostraFinale();
}

async function esplodi(i) {
  if (!inGioco) return;
  inGioco = false;
  clearInterval(timer);

  elementi[i].classList.add("esplosa");
  griglia.classList.add("trema");
  info.textContent = "Hai aperto un regalo! Riprova";

  await attendi(500);

  const rigaE = Math.floor(i / DIMENSIONE);
  const colonnaE = i % DIMENSIONE;

  celle.forEach((cella, j) => {
    if (j === i) return;
    const el = elementi[j];

    if (cella.mina && !cella.bandiera) {
      const distanza = Math.max(
        Math.abs(Math.floor(j / DIMENSIONE) - rigaE),
        Math.abs((j % DIMENSIONE) - colonnaE)
      );
      el.style.setProperty("--ritardo", distanza * 70 + "ms");
      el.textContent = SIMBOLO_MINA;
      el.classList.add("rivelata");
    }
    if (!cella.mina && cella.bandiera) {
      el.classList.add("bandiera-sbagliata");
    }
  });
}


for (let i = 0; i < TOTALE; i++) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "cella-cm";
  el.addEventListener("click", () => clic(i));
  el.addEventListener("contextmenu", (evento) => {
    evento.preventDefault();
    if (inGioco) bandiera(i);
  });
  griglia.appendChild(el);
  elementi.push(el);
}

modoBtn.addEventListener("click", () => {
  modoBandiera = !modoBandiera;
  modoBtn.setAttribute("aria-pressed", modoBandiera);
});

function avvia() {
  clearInterval(timer);
  celle = [];
  for (let i = 0; i < TOTALE; i++) {
    celle.push({ mina: false, numero: 0, scoperta: false, bandiera: false });
  }

  elementi.forEach((el, i) => {
    el.className = "cella-cm";
    el.removeAttribute("data-numero");
    el.style.removeProperty("--ritardo");
    disegnaCella(i);
  });

  primoClic = true;
  inGioco = true;
  scoperte = 0;
  bandiere = 0;
  secondi = 0;
  griglia.classList.remove("trema");
  tempoEl.textContent = "⏱ 0:00";
  info.textContent = "";
  aggiornaContatore();
}

nuova.addEventListener("click", avvia);

avvia();