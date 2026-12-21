const SOLUZIONI = {
  1: "a148d2425fe9f2c4cd315937d63d8945cc8b7504daf6888f1f73fa3904fed90f",
  2: "8ec3e99ade3055c2b616ee759de9a3ee9b672ad18959438137481b55bc69e8d0",
  3: "f20f4b86162324ee88ffbe32416add1311747b1924a01ae3a068624cb0c0824e",
  4: "9f9c1b96c25bff823adb9ab87eb469b500a311d28d0cbd3a11e44c2f57dfc69a",
  5: "8125351dd5e77860a6f1632e5351e0638868a9b260d29ce2359ac3f2cf80787e",
  6: "944dd67dca597574b398d122034f7b29ffe8d9ce9488efc0b212681d90a5d0f6",
  7: "c9ae5a10ae8824d79d22c3e571ef302f5368e51afa1f551b374f06cbbd682410",
  8: "94aec9fbed989ece189a7e172c9cf41669050495152bc4c1dbf2a38d7fd85627",
  9: "c19b84bc09b99623461af8bdd12fd3c28eaaee5a86beeee05aae768dbfcf2d2d",
  10: "b7b8eadd01f8f6adabeb945b0b385e890d7ed77812ffb61f813108425df95bde",
  11: "c6065b56cc56bc233a13861e1c9419537832309d7d28613aef997e51ad7793f4",
  12: "6a0da33e42e56de46a7f6a9e99c6ac4d6fbc9960a1941d10c17df8a6c61cc62f",
  13: "f0ea779db2e5c70a55bc3b11ad42230f121ecf27c14c2c8bfed8d85a007e2ff6",
  14: "3d3eb7dd21103610205ad36da7fbc89d182de80eccc75e0284414fad1b479f79",
  15: "c97055835ff11cb2e00fd2fcddf6a3abd33fd0f587094efcf1177f38688c8daa",
  16: "b6f2920002873556366ad9f9a44711e4f34b596a892bd175427071e4064a89cc",
  17: "570518f0605bb51acdb41e8509448d2c9b8692c9e4e7fa383d7c9c7fff08afa4",
  18: "1202aaed7a37ca8ceed898bc3344fb90530f255a4a94cde53a3d8392c4df4d78",
  19: "efa69733148968eec40fb697f6351d6e6b5df76b813b312d2bbecd2aede2fd03",
  20: "1ed29574104b4362b25e1d9e7501ea3486e87e404ee22891e024917127ec963e",
  21: "cdc0b7814946d407291790c23a885a8cd82f845b0cec9dcc24305a2c60147a09",
  22: "dab41234953ddef39b5b7959edf610eb3ecc5dee017fff3dfdc867d526d8fa7c",
  23: "5d57e716339d05c2defa3202d88d062330fc7bc0b8332a95ceafdd85f476373c",
  24: "d9340c9efd41741e8b3d8451e696ea44a9b01b8a24de79ebbbdb4d191c85430f",
  25: "433db32c65cc54dd5ecfd0fb4d74ef3cca01ed69d36b39f0f9ba19feb2a0c530"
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
