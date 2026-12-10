const CHIAVE_STORAGE = "avvento2026-aperti";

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
    } catch (e) {}
  }
}

function controllaAccesso() {
  const giorno = Number(document.body.dataset.giorno);
  if (!giorno) return;
  if (!leggiAperti().includes(giorno)) {
    window.location.replace("../index.html");
  }
}

function mostraFinale() {
  const finale = document.getElementById("finale");
  finale.hidden = false;
  finale.scrollIntoView({ behavior: "smooth" });
}

controllaAccesso();

function attendi(ms) {
  return new Promise((risolvi) => setTimeout(risolvi, ms));
}

function mescola(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function base(carattere) {
  return carattere
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
}