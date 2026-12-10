const LIVELLI = 8;
const ACCESO_MS = 500;
const ACCESO_MIN_MS = 250;
const ACCELERA_MS = 30;
const PAUSA_MS = 200;
const NOTA_ERRORE = 110;


const PULSANTI = [
  { nome: "verde", nota: 261.63 },
  { nome: "rosso", nota: 329.63 },
  { nome: "giallo", nota: 392.0 },
  { nome: "blu", nota: 523.25 },
];


const simon = document.getElementById("simon");
const info = document.getElementById("info-simon");
const avviaBtn = document.getElementById("avvia-simon");
const audioBtn = document.getElementById("audio-simon");

const pads = [];
let sequenza = [];
let indice = 0;
let audio = null;
let suonoAttivo = true;


PULSANTI.forEach((p, i) => {
  const pad = document.createElement("button");
  pad.type = "button";
  pad.className = "pad";
  pad.dataset.pad = i;
  pad.setAttribute("aria-label", p.nome);
  pad.addEventListener("click", () => premi(i));
  simon.appendChild(pad);
  pads.push(pad);
});

const centro = document.createElement("div");
centro.className = "centro-simon";
simon.appendChild(centro);

function cambiaStato(nuovo) {
  simon.dataset.stato = nuovo;
}

cambiaStato("inizio");


function avviaAudio() {
  if (!audio) {
    audio = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audio.state === "suspended") {
    audio.resume();
  }
}

function suona(frequenza, durataMs, forma = "triangle") {
  if (!audio || !suonoAttivo) return;

  const ora = audio.currentTime;
  const fine = ora + durataMs / 1000;

  const oscillatore = audio.createOscillator();
  const volume = audio.createGain();

  oscillatore.type = forma;
  oscillatore.frequency.value = frequenza;

  volume.gain.setValueAtTime(0, ora);
  volume.gain.linearRampToValueAtTime(0.3, ora + 0.02);
  volume.gain.linearRampToValueAtTime(0, fine);

  oscillatore.connect(volume).connect(audio.destination);
  oscillatore.start(ora);
  oscillatore.stop(fine + 0.05);
}

audioBtn.addEventListener("click", () => {
  suonoAttivo = !suonoAttivo;
  audioBtn.setAttribute("aria-pressed", suonoAttivo);
});


async function illumina(i, durata) {
  pads[i].classList.add("acceso");
  suona(PULSANTI[i].nota, durata);
  await attendi(durata);
  pads[i].classList.remove("acceso");
}

async function mostraSequenza() {
  cambiaStato("mostra");
  info.textContent = "Guarda e ascolta...";

  const durata = Math.max(ACCESO_MIN_MS, ACCESO_MS - (sequenza.length - 1) * ACCELERA_MS);

  await attendi(600);
  for (const i of sequenza) {
    await illumina(i, durata);
    await attendi(PAUSA_MS);
  }

  indice = 0;
  cambiaStato("ascolto");
  info.textContent = "Tocca a te!";
}

async function nuovoTurno() {
  sequenza.push(Math.floor(Math.random() * PULSANTI.length));
  centro.textContent = sequenza.length;
  await mostraSequenza();
}

async function premi(i) {
  if (simon.dataset.stato !== "ascolto") return;

  if (i !== sequenza[indice]) {
    sbagliato();
    return;
  }

  illumina(i, 250);
  indice++;

  if (indice === sequenza.length) {
    if (sequenza.length === LIVELLI) {
      cambiaStato("fine");
      info.textContent = "Hai completato tutti i livelli!";
      mostraFinale();
    } else {
      cambiaStato("attesa");
      info.textContent = "Giusto!";
      await attendi(800);
      nuovoTurno();
    }
  }
}

function sbagliato() {
  cambiaStato("fine");
  suona(NOTA_ERRORE, 600, "sawtooth");
  info.textContent = "Sbagliato! Livello raggiunto: " + sequenza.length;

  const giusto = sequenza[indice];
  pads[giusto].classList.add("acceso");
  setTimeout(() => pads[giusto].classList.remove("acceso"), 800);

  avviaBtn.textContent = "Riprova";
  avviaBtn.hidden = false;
}

function avvia() {
  avviaAudio();
  sequenza = [];
  avviaBtn.hidden = true;
  nuovoTurno();
}

avviaBtn.addEventListener("click", avvia);