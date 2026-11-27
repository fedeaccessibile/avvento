const SOGLIA_MS = 500;

const area = document.getElementById("area-riflessi");
const testo = document.getElementById("testo-riflessi");

let stato = "inizio";
let timer = null;
let inizio = 0;

function cambiaStato(nuovo, messaggio) {
  stato = nuovo;
  area.dataset.stato = nuovo;
  testo.textContent = messaggio;
}

function avvia() {
  cambiaStato("attesa", "Pronti...(aspetta il verde)");
  const ritardo = 1500 + Math.random() * 2500;
  timer = setTimeout(() => {
    cambiaStato("via", "VIA!🏎️💨");
    inizio = performance.now();
  }, ritardo);
}

area.addEventListener("pointerdown", () => {
  if (stato === "inizio" || stato === "fine") {
    avvia();
  } else if (stato === "attesa") {
    clearTimeout(timer);
    cambiaStato("fine", "Partenza falsa, era ancora rosso!\nTocca per riprovare.");
  } else if (stato === "via") {
    const tempo = Math.round(performance.now() - inizio);
    if (tempo <= SOGLIA_MS) {
      cambiaStato("fine", "Vittoria! 🏁\ntempo impiegato: " + tempo + " ms");
      mostraFinale();
    } else {
      cambiaStato("fine", "I riflessi chiedili per Natale, la situa è tragica💀.\nTempo impiegato: " + tempo + " ms.\nTocca per riprovare.");
    }
  }
});
