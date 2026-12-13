const SCENE = [
  {
    nome: "Scena 1",
    difficolta: "facile",
    originale: "../imgs/diff/1a.png",
    modificata: "../imgs/diff/1b.png",
    differenze: [
      { x: 52.4, y: 55.1, r: 8 },
      { x: 65.1, y: 29.0, r: 10 },
      { x: 86.0, y: 82.3, r: 13 },
      { x: 48.1, y: 83.5, r: 7 },
      { x: 65.9, y: 9.6, r: 2 },
    ],
  },
   {
    nome: "Scena 2",
    difficolta: "difficile",
    originale: "../imgs/diff/2a.png",
    modificata: "../imgs/diff/2b.png",
    differenze: [
      { x: 14.1, y: 14.9, r: 8 },
      { x: 91.6, y: 90.1, r: 4 },
      { x: 62.9, y: 85.8, r: 2 },
      { x: 37.9, y: 59.3, r: 3 },
      { x: 15.9, y: 52.3, r: 3 },
    ],
  },
  {
    nome: "Scena 3",
    difficolta: "media",
    originale: "../imgs/diff/3a.png",
    modificata: "../imgs/diff/3b.png",
    differenze: [
      { x: 96.5, y: 25.2, r: 4 },
      { x: 79.0, y: 57.7, r: 15 },
      { x: 9.3, y: 65.9, r: 15 },
      { x: 7.6, y: 95.4, r: 6 },
      { x: 47.4, y: 34.7, r: 5 },
    ],
  },
  {
    nome: "Scena 4",
    difficolta: "media",
    originale: "../imgs/diff/4a.png",
    modificata: "../imgs/diff/4b.png",
    differenze: [
      { x: 57.5, y: 53.0, r: 4 },
      { x: 53, y: 12, rx: 35, ry: 10, angolo: -5 },
      { x: 50, y: 30, rx: 42, ry: 6 },
      { x: 8.2, y: 45.4, r: 7 },
      { x: 18.9, y: 68.4, r: 5 },
    ],
  },
  {
    nome: "Scena 5",
    difficolta: "facile",
    originale: "../imgs/diff/5a.png",
    modificata: "../imgs/diff/5b.png",
    differenze: [
      { x: 27.2, y: 21.3, r: 17 },
      { x: 75.3, y: 23.8, rx: 35, ry: 10, angolo: 30 },
      { x: 31.8, y: 59.0, r: 20 },
      { x: 25.7, y: 79.3, r: 6 },
      { x: 81.4, y: 88.4, rx: 15, ry: 10, },
    ],
  },
];
const RAGGIO_MIN_PX = 22;
const TARATURA = false;

const info = document.getElementById("info-diff");
const imgOriginale = document.getElementById("img-originale");
const imgModificata = document.getElementById("img-modificata");
const riquadri = document.querySelectorAll(".riquadro-diff");
const riprova = document.getElementById("riprova-diff");

let scena = null;
let trovate = new Set();
let errori = 0;
let inGioco = false;
let puntoPrecedente = null;


function segna(differenza, classe) {
  (differenza.forme ?? [differenza]).forEach((forma) => {
    const rx = forma.rx ?? forma.r;
    const ry = forma.ry ?? forma.r;

    riquadri.forEach((riquadro) => {
      const segno = document.createElement("div");
      segno.className = "segno-diff " + classe;
      segno.style.left = forma.x + "%";
      segno.style.top = forma.y + "%";
      segno.style.width = rx * 2 + "%";
      segno.style.aspectRatio = rx + " / " + ry;
      segno.style.setProperty("--angolo", (forma.angolo ?? 0) + "deg");
      riquadro.appendChild(segno);
    });
  });
}

function segnaErrore(riquadro, xPerc, yPerc) {
  const segno = document.createElement("div");
  segno.className = "segno-diff sbagliato";
  segno.textContent = "✕";
  segno.style.left = xPerc + "%";
  segno.style.top = yPerc + "%";
  riquadro.appendChild(segno);
  setTimeout(() => segno.remove(), 700);
}

function aggiornaInfo() {
  info.textContent = "Difficoltà: " + scena.difficolta + " · Differenze trovate: " + trovate.size + " / " +
    scena.differenze.length + " · Errori: " + errori;
}


function dentro(forma, px, py, larghezza, altezza) {
  const dx = px - (forma.x / 100) * larghezza;
  const dy = py - (forma.y / 100) * altezza;
  const a = Math.max(((forma.rx ?? forma.r) / 100) * larghezza, RAGGIO_MIN_PX);
  const b = Math.max(((forma.ry ?? forma.r) / 100) * larghezza, RAGGIO_MIN_PX);
  const rad = ((forma.angolo ?? 0) * Math.PI) / 180;

  const u = dx * Math.cos(rad) + dy * Math.sin(rad);
  const v = -dx * Math.sin(rad) + dy * Math.cos(rad);

  return (u * u) / (a * a) + (v * v) / (b * b) <= 1;
}

function zonaToccata(px, py, larghezza, altezza) {
  return scena.differenze.findIndex((d) =>
    (d.forme ?? [d]).some((forma) => dentro(forma, px, py, larghezza, altezza))
  );
}

riquadri.forEach((riquadro) => {
  riquadro.addEventListener("click", (evento) => {
    const rett = riquadro.getBoundingClientRect();
    const px = evento.clientX - rett.left;
    const py = evento.clientY - rett.top;
    const xPerc = (px / rett.width) * 100;
    const yPerc = (py / rett.height) * 100;

        if (TARATURA) {
      console.log("Cerchio: { x: " + xPerc.toFixed(1) + ", y: " + yPerc.toFixed(1) + ", r: 4 },");

      if (puntoPrecedente) {
        const dxp = px - puntoPrecedente.px;
        const dyp = py - puntoPrecedente.py;
        const cx = (((px + puntoPrecedente.px) / 2) / rett.width) * 100;
        const cy = (((py + puntoPrecedente.py) / 2) / rett.height) * 100;
        const rx = (Math.hypot(dxp, dyp) / 2 / rett.width) * 100;
        const angolo = Math.round((Math.atan2(dyp, dxp) * 180) / Math.PI);
        console.log("Ellisse tra gli ultimi due clic: { x: " + cx.toFixed(1) +
          ", y: " + cy.toFixed(1) + ", rx: " + rx.toFixed(1) +
          ", ry: 3, angolo: " + angolo + " },");
      }

      puntoPrecedente = { px, py };
      return;
    }
    if (!inGioco) return;

    const indice = zonaToccata(px, py, rett.width, rett.height);

    if (indice === -1) {
      errori++;
      segnaErrore(riquadro, xPerc, yPerc);
      aggiornaInfo();
      return;
    }
    if (trovate.has(indice)) return;

    trovate.add(indice);
    segna(scena.differenze[indice], "trovata");
    aggiornaInfo();

    if (trovate.size === scena.differenze.length) {
      inGioco = false;
      info.textContent = "Le hai trovate tutte! Errori: " + errori;
      riprova.hidden = false;
      mostraFinale();
    }
  });
});


function avvia() {
  scena = SCENE[Math.floor(Math.random() * SCENE.length)];
  imgOriginale.src = scena.originale;
  imgModificata.src = scena.modificata;

  trovate.clear();
  errori = 0;
  inGioco = true;
  riprova.hidden = true;
  document.querySelectorAll(".segno-diff").forEach((s) => s.remove());
  aggiornaInfo();

  if (TARATURA) {
    scena.differenze.forEach((d) => segna(d, "taratura"));
  }
}

riprova.addEventListener("click", avvia);

avvia();