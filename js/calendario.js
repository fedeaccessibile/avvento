// ===== CONFIGURAZIONE =====
const CHIAVE_STORAGE = "avvento2026-aperti";

const SOLUZIONI = {
  1: "6258a5e0eb772911d4f92be5b5db0e14511edbe01d1d0ddd1d5a2cb9db9a56ba",
};

// ===== ELEMENTI DELLA PAGINA =====
const calendario = document.getElementById("calendario");
const finestra = document.getElementById("finestra-password");
const form = document.getElementById("form-password");
const titolo = document.getElementById("titolo-finestra");
const input = document.getElementById("input-password");
const errore = document.getElementById("messaggio-errore");
const annulla = document.getElementById("annulla");

let giornoSelezionato = null;

// ===== FUNZIONI =====
function normalizza(testo) {
  return testo
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "");
}

async function hashRisposta(testo) {
  const byte = new TextEncoder().encode(normalizza(testo));
  const buffer = await crypto.subtle.digest("SHA-256", byte);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function leggiAperti() {
  try {
    const salvato = localStorage.getItem(CHIAVE_STORAGE);
    return salvato ? JSON.parse(salvato) : [];
  } catch (e) {
    return [];
  }
}

function salvaAperto(giorno) {
  const aperti = leggiAperti();
  if (!aperti.includes(giorno)) {
    aperti.push(giorno);
    try {
      localStorage.setItem(CHIAVE_STORAGE, JSON.stringify(aperti));
    } catch (e) {
      // se il salvataggio non funziona, il gioco si apre lo stesso
    }
  }
}

function pagina(giorno) {
  return "giochi/giorno" + String(giorno).padStart(2, "0") + ".html";
}

function apriFinestra(giorno) {
  giornoSelezionato = giorno;
  titolo.textContent = "Giorno " + giorno;
  input.value = "";
  errore.textContent = "";
  finestra.showModal();
  input.focus();
}

// ===== EVENTI DELLA FINESTRA =====
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const hashAtteso = SOLUZIONI[giornoSelezionato];
  if (!hashAtteso) {
    errore.textContent = "Questa casella non è ancora disponibile.";
    return;
  }

  const hashInserito = await hashRisposta(input.value);
  if (hashInserito === hashAtteso) {
    salvaAperto(giornoSelezionato);
    window.location.href = pagina(giornoSelezionato);
  } else {
    errore.textContent = "Non è la risposta giusta, riprova!";
    input.select();
  }
});

annulla.addEventListener("click", () => finestra.close());

// ===== CREAZIONE DELLA GRIGLIA =====
const aperti = leggiAperti();

for (let giorno = 1; giorno <= 25; giorno++) {
  const casella = document.createElement("button");
  casella.type = "button";
  casella.className = "casella";
  casella.textContent = giorno;
  casella.dataset.giorno = giorno;

  if (giorno === 25) {
    casella.classList.add("speciale");
  }
  if (aperti.includes(giorno)) {
    casella.classList.add("aperta");
  }

  casella.addEventListener("click", () => {
    if (leggiAperti().includes(giorno)) {
      window.location.href = pagina(giorno);
    } else {
      apriFinestra(giorno);
    }
  });

  calendario.appendChild(casella);
}