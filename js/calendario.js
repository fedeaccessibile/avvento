const SOLUZIONI = {
    3: "b133a0c0e9bee3be20163d2ad31d6248db292aa6dcb1ee087a2aa50e0fc75ae2",
};

const calendario = document.getElementById("calendario");
const finestra = document.getElementById("finestra-password");
const form = document.getElementById("form-password");
const titolo = document.getElementById("titolo-finestra");
const input = document.getElementById("input-password");
const errore = document.getElementById("messaggio-errore");
const annulla = document.getElementById("annulla");

let giornoSelezionato = null;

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
