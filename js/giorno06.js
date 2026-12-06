const SCAMBI = 8;
const DURATA_SCAMBIO_MS = 400;
const PAUSA_MS = 100;
const MOSTRA_PALLINA_MS = 1200;

const tavolo = document.getElementById("tavolo-shell");
const info = document.getElementById("info-shell");
const pulsante = document.getElementById("avvia-shell");

const bicchieri = [];
let posizioni = [0, 1, 2];
let conPallina = 0;

function attendi(ms) {
  return new Promise((risolvi) => setTimeout(risolvi, ms));
}

function cambiaStato(nuovo) {
  tavolo.dataset.stato = nuovo;
}

function posiziona(i) {
  bicchieri[i].style.setProperty("--pos", posizioni[i]);
}

for (let i = 0; i < 3; i++) {
  const bicchiere = document.createElement("button");
  bicchiere.type = "button";
  bicchiere.className = "bicchiere";
  bicchiere.setAttribute("aria-label", "Bicchiere");

  const pallina = document.createElement("span");
  pallina.className = "pallina";
  pallina.hidden = true;

  const coppa = document.createElement("span");
  coppa.className = "coppa";

  bicchiere.append(pallina, coppa);
  bicchiere.addEventListener("click", () => scegli(i));
  tavolo.appendChild(bicchiere);
  bicchieri.push(bicchiere);
}

tavolo.style.setProperty("--durata", DURATA_SCAMBIO_MS + "ms");
cambiaStato("inizio");


async function gioca() {
  cambiaStato("mescola");
  pulsante.hidden = true;

  conPallina = Math.floor(Math.random() * 3);
  posizioni = [0, 1, 2];
  bicchieri.forEach((b, i) => {
    b.classList.remove("alzato");
    b.querySelector(".pallina").hidden = i !== conPallina;
    posiziona(i);
  });

  await attendi(DURATA_SCAMBIO_MS);

  info.textContent = "Guarda bene dov'è la pallina...";
  bicchieri[conPallina].classList.add("alzato");
  await attendi(MOSTRA_PALLINA_MS);
  bicchieri[conPallina].classList.remove("alzato");
  await attendi(500);

  info.textContent = "Mescolo...";
  for (let n = 0; n < SCAMBI; n++) {
    const a = Math.floor(Math.random() * 3);
    let b = Math.floor(Math.random() * 2);
    if (b >= a) b++;

    [posizioni[a], posizioni[b]] = [posizioni[b], posizioni[a]];
    posiziona(a);
    posiziona(b);

    await attendi(DURATA_SCAMBIO_MS + PAUSA_MS);
  }

  info.textContent = "Dov'è la pallina?";
  cambiaStato("scelta");
}

async function scegli(i) {
  if (tavolo.dataset.stato !== "scelta") return;
  cambiaStato("fine");

  bicchieri[i].classList.add("alzato");

  if (i === conPallina) {
    info.textContent = "Trovata!";
    pulsante.textContent = "Gioca ancora";
    pulsante.hidden = false;
    mostraFinale();
  } else {
    info.textContent = "Era sotto un altro bicchiere!";
    await attendi(600);
    bicchieri[conPallina].classList.add("alzato");
    pulsante.textContent = "Riprova";
    pulsante.hidden = false;
  }
}

pulsante.addEventListener("click", gioca);