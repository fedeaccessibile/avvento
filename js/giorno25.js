const FRASE = "Veniva nel mondo la luce vera, quella che illumina ogni uomo.";
const LETTERE_NASCOSTE = 10;
const SIMBOLI = [
  "🎄", "⭐", "❄️", "🎁", "🔔", "🕯️", "🦌", "⛄", "🎅", "👼", "🍪", "🧦", "🎀",
  "🛷", "🍬", "🧤", "🏠", "🌙", "🎶", "💡", "🍊", "🐑", "🐫", "🍭", "🎈", "🐻",
];
const TASTIERA = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

const NUM_FIOCCHI = 50;
const SOGLIA_SCOSSA = 25;
const SOGLIA_MOUSE = 30;
const PAUSA_SCOSSE_MS = 1500;

const info = document.getElementById("info-cifra");
const legendaEl = document.getElementById("legenda-cifra");
const fraseEl = document.getElementById("frase-cifra");
const tastieraEl = document.getElementById("tastiera-cifra");
const globo = document.getElementById("globo");
const neve = document.getElementById("neve-globo");
const scuotiBtn = document.getElementById("scuoti-globo");
const auguri = document.getElementById("auguri-globo");

const testo = FRASE.normalize("NFC").trim();
const lettere = [...new Set([...testo].map(base).filter((c) => /^[A-Z]$/.test(c)))].sort();

if (lettere.length > SIMBOLI.length) {
  console.warn("La frase usa " + lettere.length + " lettere diverse, ma i simboli sono solo " + SIMBOLI.length);
}
if (LETTERE_NASCOSTE >= lettere.length) {
  console.warn("Le lettere nascoste devono essere meno delle lettere diverse della frase (" + lettere.length + ")");
}

const simboloDi = {};
mescola([...SIMBOLI]).slice(0, lettere.length).forEach((simbolo, i) => {
  simboloDi[lettere[i]] = simbolo;
});

const nascoste = new Set(mescola([...lettere]).slice(0, LETTERE_NASCOSTE));
const risposte = {};
let selezionata = null;
let inGioco = true;

lettere.forEach((lettera) => {
  const voce = document.createElement(nascoste.has(lettera) ? "button" : "span");
  voce.className = "voce-legenda";
  voce.dataset.lettera = lettera;

  const simbolo = document.createElement("span");
  simbolo.textContent = simboloDi[lettera];
  const valore = document.createElement("span");
  valore.className = "valore-legenda";
  valore.textContent = nascoste.has(lettera) ? "?" : lettera;

  voce.append(simbolo, " = ", valore);

  if (nascoste.has(lettera)) {
    voce.type = "button";
    voce.classList.add("nascosta");
    voce.addEventListener("click", () => seleziona(lettera));
  }
  legendaEl.appendChild(voce);
});

testo.split(/\s+/).forEach((parola) => {
  const gruppo = document.createElement("span");
  gruppo.className = "parola-cifra";

  for (const carattere of parola) {
    const lettera = base(carattere);

    if (!/^[A-Z]$/.test(lettera)) {
      const segno = document.createElement("span");
      segno.className = "segno-cifra";
      segno.textContent = carattere;
      gruppo.appendChild(segno);
      continue;
    }

    const tessera = document.createElement(nascoste.has(lettera) ? "button" : "span");
    tessera.className = "tessera-cifra";
    tessera.dataset.lettera = lettera;

    const simbolo = document.createElement("span");
    simbolo.className = "simbolo-cifra";
    simbolo.textContent = simboloDi[lettera];

    const sotto = document.createElement("span");
    sotto.className = "lettera-cifra";
    sotto.dataset.originale = carattere.toUpperCase();
    if (!nascoste.has(lettera)) sotto.textContent = carattere.toUpperCase();

    tessera.append(simbolo, sotto);

    if (nascoste.has(lettera)) {
      tessera.type = "button";
      tessera.classList.add("da-trovare");
      tessera.addEventListener("click", () => seleziona(lettera));
    }
    gruppo.appendChild(tessera);
  }
  fraseEl.appendChild(gruppo);
});


TASTIERA.forEach((riga, indiceRiga) => {
  const rigaEl = document.createElement("div");
  rigaEl.className = "riga-tastiera";
  for (const lettera of riga) {
    const tasto = document.createElement("button");
    tasto.type = "button";
    tasto.className = "tasto";
    tasto.textContent = lettera;
    tasto.addEventListener("click", () => assegna(lettera));
    rigaEl.appendChild(tasto);
  }
  if (indiceRiga === TASTIERA.length - 1) {
    const canc = document.createElement("button");
    canc.type = "button";
    canc.className = "tasto";
    canc.textContent = "⌫";
    canc.setAttribute("aria-label", "Cancella");
    canc.addEventListener("click", () => assegna(null));
    rigaEl.appendChild(canc);
  }
  tastieraEl.appendChild(rigaEl);
});

document.addEventListener("keydown", (evento) => {
  if (!inGioco || evento.ctrlKey || evento.metaKey || evento.altKey) return;
  if (evento.key === "Backspace") {
    assegna(null);
    return;
  }
  const lettera = base(evento.key);
  if (/^[A-Z]$/.test(lettera)) assegna(lettera);
});


function disegna() {
  document.querySelectorAll("[data-lettera]").forEach((el) => {
    el.classList.toggle("selezionata", el.dataset.lettera === selezionata);
  });

  nascoste.forEach((lettera) => {
    const scelta = risposte[lettera] ?? "";
    document.querySelectorAll('.tessera-cifra[data-lettera="' + lettera + '"] .lettera-cifra')
      .forEach((sotto) => {
        sotto.textContent = scelta;
      });
    const voce = legendaEl.querySelector('[data-lettera="' + lettera + '"] .valore-legenda');
    voce.textContent = scelta || "?";
  });
}

function seleziona(lettera) {
  if (!inGioco) return;
  selezionata = lettera;
  disegna();
}

function prossimaDaTrovare() {
  return [...nascoste].find((l) => !risposte[l]) ?? null;
}

function assegna(lettera) {
  if (!inGioco || selezionata === null) return;

  if (lettera === null) {
    delete risposte[selezionata];
  } else {
    risposte[selezionata] = lettera;
  }
  document.querySelectorAll('[data-lettera="' + selezionata + '"]').forEach((el) => {
    el.classList.remove("sbagliata");
  });

  if (lettera !== null) {
    selezionata = prossimaDaTrovare() ?? selezionata;
  }
  disegna();

  if (prossimaDaTrovare() === null) verifica();
}

function verifica() {
  const sbagliate = [...nascoste].filter((l) => risposte[l] !== l);

  if (sbagliate.length === 0) {
    vittoria();
    return;
  }

  sbagliate.forEach((l) => {
    document.querySelectorAll('[data-lettera="' + l + '"]').forEach((el) => {
      el.classList.add("sbagliata");
    });
  });
  info.textContent = sbagliate.length === 1
    ? "Quasi! Una lettera non torna: è segnata in rosso."
    : "Quasi! " + sbagliate.length + " lettere non tornano: sono segnate in rosso.";
}

function vittoria() {
  inGioco = false;
  selezionata = null;
  disegna();
  document.querySelectorAll(".tessera-cifra .lettera-cifra").forEach((sotto) => {
    sotto.textContent = sotto.dataset.originale;
  });
  info.textContent = "Messaggio decifrato!";
  tastieraEl.hidden = true;
  document.querySelectorAll("button.tessera-cifra, button.voce-legenda").forEach((b) => {
    b.disabled = true;
  });
  mostraFinale();
  attivaGlobo();
}


document.querySelectorAll("#scena-luci .luce").forEach((luce, i) => {
  luce.dataset.tinta = i % 4;
  luce.style.setProperty("--ritardo", (i % 3) * 0.4 + "s");
});

let ultimaScossa = -Infinity;
let movimentoAttivo = false;
let globoAttivo = false;

function scuoti() {
  if (!globoAttivo) return;
  const ora = performance.now();
  if (ora - ultimaScossa < PAUSA_SCOSSE_MS) return;
  ultimaScossa = ora;

  globo.classList.remove("scossa");
  void globo.offsetWidth;
  globo.classList.add("scossa");

  neve.replaceChildren();
  for (let i = 0; i < NUM_FIOCCHI; i++) {
    const fiocco = document.createElement("span");
    fiocco.className = "fiocco";
    fiocco.style.left = Math.random() * 100 + "%";
    fiocco.style.setProperty("--dimensione", 3 + Math.random() * 5 + "px");
    fiocco.style.setProperty("--durata", 2.5 + Math.random() * 2.5 + "s");
    fiocco.style.setProperty("--ritardo", Math.random() * 0.8 + "s");
    fiocco.style.setProperty("--deriva", Math.random() * 40 - 20 + "px");
    neve.appendChild(fiocco);
  }

  auguri.hidden = false;
}

function ascoltaMovimento() {
  if (movimentoAttivo) return;
  movimentoAttivo = true;
  window.addEventListener("devicemotion", (evento) => {
    const a = evento.accelerationIncludingGravity;
    if (!a) return;
    const forza = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0);
    if (forza > SOGLIA_SCOSSA) scuoti();
  });
}

async function chiediMovimento() {
  if (movimentoAttivo || typeof DeviceMotionEvent === "undefined") return;
  if (typeof DeviceMotionEvent.requestPermission === "function") {
    try {
      const risposta = await DeviceMotionEvent.requestPermission();
      if (risposta !== "granted") return;
    } catch (e) {
      return;
    }
  }
  ascoltaMovimento();
}

function attivaGlobo() {
  globoAttivo = true;
  if (typeof DeviceMotionEvent !== "undefined" &&
      typeof DeviceMotionEvent.requestPermission !== "function") {
    ascoltaMovimento();
  }
}

scuotiBtn.addEventListener("click", () => {
  chiediMovimento();
  scuoti();
});

let ultimoMouse = null;
let energia = 0;

document.addEventListener("pointermove", (evento) => {
  if (!globoAttivo || evento.pointerType !== "mouse") return;
  const ora = performance.now();
  if (ultimoMouse) {
    const tempo = Math.max(ora - ultimoMouse.t, 1);
    const velocita = Math.hypot(evento.clientX - ultimoMouse.x, evento.clientY - ultimoMouse.y) / tempo;
    energia = energia * 0.9 + velocita;
    if (energia > SOGLIA_MOUSE) {
      energia = 0;
      scuoti();
    }
  }
  ultimoMouse = { x: evento.clientX, y: evento.clientY, t: ora };
});


selezionata = prossimaDaTrovare();
disegna();