const ROUND = 5;
const PER_VINCERE = 3;

const MAZZO = [
  {
    domanda: "Quale Vangelo ha più capitoli?",
    vince: "piu",
    unita: " capitoli",
    a: { testo: "Vangelo di Matteo", valore: 28 },
    b: { testo: "Vangelo di Luca", valore: 24 },
    spiegazione: "Matteo ha 28 capitoli, Luca 24. Sono gli unici due Vangeli che raccontano la nascita di Gesù: Luca racconta l'annuncio ai pastori, Matteo la visita dei Magi.",
  },
  {
    domanda: "Quale Vangelo ha più capitoli?",
    vince: "piu",
    unita: " capitoli",
    a: { testo: "Vangelo di Marco", valore: 16 },
    b: { testo: "Vangelo di Giovanni", valore: 21 },
    spiegazione: "Giovanni ha 21 capitoli, Marco solo 16: è il Vangelo più breve e non racconta la nascita di Gesù. Giovanni invece si apre con il Prologo («il Verbo si fece carne»), che si legge nella Messa del giorno di Natale.",
  },
  {
    domanda: "Quale libro ha più capitoli?",
    vince: "piu",
    unita: " capitoli",
    a: { testo: "Vangelo di Luca", valore: 24 },
    b: { testo: "Atti degli Apostoli", valore: 28 },
    spiegazione: "Gli Atti degli Apostoli hanno 28 capitoli, il Vangelo di Luca 24. Li ha scritti lo stesso autore, Luca: sono come due volumi di un'unica opera, dedicata entrambe le volte a un certo Teòfilo.",
  },
  {
    domanda: "Quale libro della Bibbia ha più capitoli?",
    vince: "piu",
    unita: " capitoli",
    a: { testo: "Libro dei Salmi", valore: 150 },
    b: { testo: "Libro di Isaia", valore: 66 },
    spiegazione: "I Salmi sono 150, il libro più lungo della Bibbia. Isaia ne ha 66 ed è il profeta dell'Avvento: sua è la profezia «Ecco, la vergine concepirà e darà alla luce un figlio» (Is 7,14).",
  },
  {
    domanda: "Quale libro ha più capitoli?",
    vince: "piu",
    unita: " capitoli",
    a: { testo: "Genesi", valore: 50 },
    b: { testo: "Esodo", valore: 40 },
    spiegazione: "La Genesi ha 50 capitoli, l'Esodo 40. Sono i primi due libri della Bibbia: la Genesi racconta la creazione e i patriarchi, l'Esodo la liberazione dall'Egitto guidata da Mosè.",
  },
  {
    domanda: "Quale libro ha più capitoli?",
    vince: "piu",
    unita: " capitoli",
    a: { testo: "Apocalisse", valore: 22 },
    b: { testo: "Vangelo di Giovanni", valore: 21 },
    spiegazione: "Vince l'Apocalisse per un solo capitolo: 22 contro 21. La tradizione attribuisce entrambi i libri all'apostolo Giovanni. L'Apocalisse è l'ultimo libro della Bibbia.",
  },
  {
    domanda: "Quale parte della Bibbia ha più libri?",
    vince: "piu",
    unita: " libri",
    a: { testo: "Antico Testamento", valore: 46 },
    b: { testo: "Nuovo Testamento", valore: 27 },
    spiegazione: "Nella Bibbia cattolica l'Antico Testamento ha 46 libri e il Nuovo Testamento 27: in tutto 73 libri.",
  },
  {
    domanda: "Quale capitolo è più lungo?",
    vince: "piu",
    unita: " versetti",
    a: { testo: "Luca, capitolo 2", valore: 52 },
    b: { testo: "Matteo, capitolo 2", valore: 23 },
    spiegazione: "Luca 2 ha 52 versetti: la nascita a Betlemme, i pastori, la presentazione al Tempio e Gesù dodicenne tra i dottori. Matteo 2 ne ha 23: i Magi, la fuga in Egitto e il ritorno a Nazaret.",
  },
  {
    domanda: "Quale capitolo è più lungo?",
    vince: "piu",
    unita: " versetti",
    a: { testo: "Luca, capitolo 1", valore: 80 },
    b: { testo: "Matteo, capitolo 1", valore: 25 },
    spiegazione: "Luca 1 ha 80 versetti: gli annunci a Zaccaria e a Maria, la visita a Elisabetta e la nascita di Giovanni Battista. Matteo 1 ne ha 25: la genealogia di Gesù e l'annuncio a Giuseppe in sogno.",
  },
  {
    domanda: "Quale cantico del Vangelo di Luca è più lungo?",
    vince: "piu",
    unita: " versetti",
    a: { testo: "Magnificat (il cantico di Maria)", valore: 10 },
    b: { testo: "Benedictus (il cantico di Zaccaria)", valore: 12 },
    spiegazione: "Il Benedictus ha 12 versetti (Lc 1,68-79), il Magnificat 10 (Lc 1,46-55). Zaccaria lo canta alla nascita di suo figlio Giovanni Battista; Maria canta il Magnificat durante la visita a Elisabetta.",
  },

  {
    domanda: "Sono di più...",
    vince: "piu",
    a: { testo: "le Ave Maria nelle cinque decine di un Rosario", valore: 50 },
    b: { testo: "i «prega per noi» delle Litanie lauretane", valore: 54 },
    spiegazione: "Nelle cinque decine del Rosario le Ave Maria sono 50. Nelle Litanie lauretane si risponde «prega per noi» 54 volte: nel 2020 papa Francesco ha aggiunto tre invocazioni (Madre della misericordia, Madre della speranza, Conforto dei migranti).",
  },
  {
    domanda: "Sono di più...",
    vince: "piu",
    a: { testo: "le antifone «O» dell'Avvento", valore: 7 },
    b: { testo: "le candele della corona d'Avvento", valore: 4 },
    spiegazione: "Le antifone «O» sono 7, una al giorno dal 17 al 23 dicembre: «O Sapienza», «O Signore», «O Radice di Iesse»… Le candele della corona sono 4, una per ogni domenica di Avvento.",
  },
  {
    domanda: "Dura di più...",
    vince: "piu",
    unita: " giorni",
    a: { testo: "la Novena di Natale", valore: 9 },
    b: { testo: "l'Ottava di Natale", valore: 8 },
    spiegazione: "La Novena dura 9 giorni, dal 16 al 24 dicembre, per prepararsi al Natale. L'Ottava dura 8 giorni, dal 25 dicembre al 1° gennaio: la Chiesa festeggia il Natale per otto giorni come fosse un unico grande giorno.",
  },
  {
    domanda: "Sono di più...",
    vince: "piu",
    a: { testo: "le virtù teologali", valore: 3 },
    b: { testo: "le virtù cardinali", valore: 4 },
    spiegazione: "Le virtù cardinali sono 4: prudenza, giustizia, fortezza e temperanza. Le teologali sono 3: fede, speranza e carità.",
  },
  {
    domanda: "Sono di più...",
    vince: "piu",
    a: { testo: "i Comandamenti", valore: 10 },
    b: { testo: "le opere di misericordia", valore: 14 },
    spiegazione: "Le opere di misericordia sono 14: 7 corporali (come dar da mangiare agli affamati) e 7 spirituali (come consolare gli afflitti). I Comandamenti sono 10.",
  },
  {
    domanda: "Sono di più...",
    vince: "piu",
    a: { testo: "i Vangeli", valore: 4 },
    b: { testo: "gli arcangeli chiamati per nome nella Bibbia", valore: 3 },
    spiegazione: "I Vangeli sono 4. Gli arcangeli con un nome nella Bibbia sono 3: Michele, Raffaele e Gabriele, che annuncia a Maria la nascita di Gesù.",
  },
  {
    domanda: "Ci sono stati più papi di nome...",
    vince: "piu",
    unita: " papi",
    a: { testo: "Pio", valore: 12 },
    b: { testo: "Leone", valore: 14 },
    spiegazione: "I papi di nome Leone sono 14: l'ultimo è Leone XIV, eletto nel 2025. I papi di nome Pio sono 12: l'ultimo è stato Pio XII.",
  },

  {
    domanda: "Cosa è successo prima?",
    vince: "meno",
    anno: true,
    a: { testo: "Il Concilio di Nicea", valore: 325 },
    b: { testo: "La prima testimonianza del Natale festeggiato il 25 dicembre a Roma", valore: 336 },
    spiegazione: "Il Concilio di Nicea, quello del Credo, è del 325. La più antica testimonianza del Natale celebrato il 25 dicembre a Roma risale al 336: la riporta un calendario romano chiamato Cronografo del 354.",
  },
  {
    domanda: "Cosa è successo prima?",
    vince: "meno",
    anno: true,
    a: { testo: "Il primo presepe, a Greccio", valore: 1223 },
    b: { testo: "L'arrivo delle reliquie di San Nicola a Bari", valore: 1087 },
    spiegazione: "Le reliquie di San Nicola arrivarono a Bari nel 1087, più di un secolo prima del presepe di Greccio, voluto da San Francesco nel 1223. Proprio da San Nicola deriva la figura di Santa Claus, cioè Babbo Natale.",
  },
  {
    domanda: "Cosa è successo prima?",
    vince: "meno",
    anno: true,
    a: { testo: "Il primo Giubileo della storia", valore: 1300 },
    b: { testo: "Il primo presepe, a Greccio", valore: 1223 },
    spiegazione: "Il presepe di Greccio è del 1223. Il primo Giubileo fu indetto da papa Bonifacio VIII nel 1300.",
  },
  {
    domanda: "Cosa è successo prima?",
    vince: "meno",
    anno: true,
    a: { testo: "L'introduzione del calendario gregoriano", valore: 1582 },
    b: { testo: "L'apertura del Concilio di Trento", valore: 1545 },
    spiegazione: "Il Concilio di Trento si aprì il 13 dicembre 1545, festa di Santa Lucia, in pieno Avvento. Il calendario gregoriano, quello che usiamo ancora oggi, fu introdotto da papa Gregorio XIII nel 1582.",
  },
  {
    domanda: "Cosa è successo prima?",
    vince: "meno",
    anno: true,
    a: { testo: "Il martirio di Santa Lucia", valore: 304 },
    b: { testo: "Il Concilio di Nicea", valore: 325 },
    spiegazione: "Secondo la tradizione Santa Lucia morì martire a Siracusa nel 304. Il Concilio di Nicea è del 325. La sua festa, il 13 dicembre, cade in Avvento.",
  },
  {
    domanda: "Cosa è successo prima?",
    vince: "meno",
    anno: true,
    a: { testo: "La prima testimonianza del Natale festeggiato il 25 dicembre a Roma", valore: 336 },
    b: { testo: "Dionigi il Piccolo inizia a contare gli anni dalla nascita di Gesù", valore: 525 },
    spiegazione: "Il Natale a Roma è attestato nel 336. Il monaco Dionigi il Piccolo, nel 525, propose di contare gli anni a partire dalla nascita di Gesù: è il sistema che usiamo ancora oggi, anche se probabilmente il suo calcolo era sbagliato di qualche anno.",
  },
  {
    domanda: "Cosa è stato composto prima?",
    vince: "meno",
    anno: true,
    a: { testo: "Tu scendi dalle stelle", valore: 1754 },
    b: { testo: "Astro del ciel (Stille Nacht)", valore: 1818 },
    spiegazione: "«Tu scendi dalle stelle» fu scritta da Sant'Alfonso Maria de' Liguori intorno al 1754. «Astro del ciel» nacque in Austria la notte di Natale del 1818.",
  },
  /*
  {
    domanda: "Cosa è successo prima?",
    vince: "meno",
    anno: true,
    a: { testo: "L'apertura del Concilio Vaticano II", valore: 1962 },
    b: { testo: "L'elezione di papa Paolo VI", valore: 1963 },
    spiegazione: "Il Concilio Vaticano II fu aperto nel 1962 da papa Giovanni XXIII. Morto Giovanni XXIII, nel 1963 fu eletto Paolo VI, che portò a termine il Concilio.",
  },
  */
  {
    domanda: "Chi è stato eletto papa prima?",
    vince: "meno",
    anno: true,
    a: { testo: "Giovanni XXIII", valore: 1958 },
    b: { testo: "Paolo VI", valore: 1963 },
    spiegazione: "Giovanni XXIII fu eletto nel 1958, Paolo VI nel 1963.",
  },
  {
    domanda: "Chi è nato prima?",
    vince: "meno",
    anno: true,
    a: { testo: "Papa Giovanni XXIII", valore: 1881 },
    b: { testo: "San Pio da Pietrelcina (Padre Pio)", valore: 1887 },
    spiegazione: "Giovanni XXIII nacque nel 1881, Padre Pio nel 1887. Padre Pio visse per oltre cinquant'anni a San Giovanni Rotondo, in provincia di Foggia.",
  },
  {
    domanda: "Chi è nato prima?",
    vince: "meno",
    anno: true,
    a: { testo: "Papa Francesco", valore: 1936 },
    b: { testo: "Papa Benedetto XVI", valore: 1927 },
    spiegazione: "Benedetto XVI nacque nel 1927, papa Francesco nel 1936. Francesco era nato il 17 dicembre: il suo compleanno cadeva in Avvento.",
  },
  {
    domanda: "Cosa è successo prima?",
    vince: "meno",
    anno: true,
    a: { testo: "Il primo albero di Natale in Piazza San Pietro", valore: 1982 },
    b: { testo: "La canzone «Bianco Natale» nel film «La taverna dell'allegria»", valore: 1942 },
    spiegazione: "«Bianco Natale» (White Christmas) è del 1942. Il primo albero di Natale in Piazza San Pietro fu voluto da Giovanni Paolo II nel 1982.",
  },

  {
    domanda: "Cosa è uscito prima?",
    vince: "meno",
    anno: true,
    a: { testo: "Il racconto «Canto di Natale» di Dickens", valore: 1843 },
    b: { testo: "La canzone «Jingle Bells»", valore: 1857 },
    spiegazione: "«Canto di Natale», la storia di Scrooge, uscì nel 1843. «Jingle Bells» fu pubblicata nel 1857, con un altro titolo: «One Horse Open Sleigh».",
  },
  {
    domanda: "Cosa è nato prima?",
    vince: "meno",
    anno: true,
    a: { testo: "La poesia americana con le 8 renne di Babbo Natale", valore: 1823 },
    b: { testo: "Astro del ciel (Stille Nacht)", valore: 1818 },
    spiegazione: "«Astro del ciel» è del 1818. La poesia «A Visit from St. Nicholas», che diede i nomi alle renne di Babbo Natale, fu pubblicata nel 1823.",
  },
  {
    domanda: "Cosa è nato prima?",
    vince: "meno",
    anno: true,
    a: { testo: "Le prime luci elettriche su un albero di Natale", valore: 1882 },
    b: { testo: "Il balletto «Lo Schiaccianoci» di Čajkovskij", valore: 1892 },
    spiegazione: "Nel 1882 Edward Johnson, collaboratore di Edison, accese le prime luci elettriche su un albero di Natale, a New York. «Lo Schiaccianoci» debuttò nel 1892.",
  },
  {
    domanda: "Cosa è nato prima?",
    vince: "meno",
    anno: true,
    a: { testo: "La renna Rudolph dal naso rosso", valore: 1939 },
    b: { testo: "Il Babbo Natale delle pubblicità della Coca-Cola", valore: 1931 },
    spiegazione: "Il Babbo Natale disegnato per la Coca-Cola è del 1931; non l'ha inventato la Coca-Cola, ma l'ha reso famosissimo. Rudolph nacque nel 1939 in un libretto regalato ai clienti di un grande magazzino americano.",
  },
  {
    domanda: "Cosa è uscito prima?",
    vince: "meno",
    anno: true,
    a: { testo: "Il libro «Il Grinch»", valore: 1957 },
    b: { testo: "Il film «Mamma ho perso l'aereo»", valore: 1990 },
    spiegazione: "Il libro del Grinch, del Dr. Seuss, è del 1957. «Mamma ho perso l'aereo» è uscito nel 1990.",
  },
  {
    domanda: "Sono di più...",
    vince: "piu",
    a: { testo: "le renne di Babbo Natale nella poesia del 1823", valore: 8 },
    b: { testo: "i giorni della Novena di Natale", valore: 9 },
    spiegazione: "I giorni della Novena sono 9. Le renne della poesia sono 8: Rudolph, la nona, arrivò solo nel 1939.",
  },

  {
    domanda: "Quale distanza in linea d'aria è più lunga?",
    vince: "piu",
    unita: " km",
    a: { testo: "Da Nazaret a Betlemme", valore: 111 },
    b: { testo: "Da Bari a Lecce", valore: 139 },
    spiegazione: "In linea d'aria Bari–Lecce è circa 139 km, Nazaret–Betlemme circa 111 km. A piedi, però, Maria e Giuseppe dovevano seguire le strade tra le colline: il viaggio richiedeva diversi giorni di cammino.",
  },
  {
    domanda: "Quale distanza in linea d'aria è più lunga?",
    vince: "piu",
    unita: " km",
    a: { testo: "Da Nazaret a Gerusalemme", valore: 104 },
    b: { testo: "Da Bari a Napoli", valore: 221 },
    spiegazione: "Bari–Napoli è circa 221 km in linea d'aria, più del doppio di Nazaret–Gerusalemme (circa 104 km). Ogni anno la famiglia di Gesù faceva questo viaggio per la Pasqua (Lc 2,41).",
  },
  {
    domanda: "Quale distanza in linea d'aria è più breve?",
    vince: "meno",
    unita: " km",
    a: { testo: "Da Gerusalemme a Betlemme", valore: 7 },
    b: { testo: "Da Lecce a Brindisi", valore: 37 },
    spiegazione: "Betlemme è vicinissima a Gerusalemme: tra i due centri ci sono circa 7 km in linea d'aria. Tra Lecce e Brindisi circa 37 km.",
  },
  {
    domanda: "Quale distanza in linea d'aria è più lunga?",
    vince: "piu",
    unita: " km",
    a: { testo: "Da Nazaret a Gerusalemme", valore: 104 },
    b: { testo: "Da Bari a Taranto", valore: 79 },
    spiegazione: "Nazaret–Gerusalemme è circa 104 km in linea d'aria, Bari–Taranto circa 79 km. È il viaggio che Gesù fece a dodici anni, quando i genitori lo ritrovarono nel Tempio (Lc 2,41-52).",
  },
  {
    domanda: "Quale distanza in linea d'aria è più breve?",
    vince: "meno",
    unita: " km",
    a: { testo: "Da Nazaret a Betlemme", valore: 111 },
    b: { testo: "Da Foggia a Campobasso", valore: 74 },
    spiegazione: "Foggia–Campobasso è circa 74 km in linea d'aria, Nazaret–Betlemme circa 111 km.",
  },


  /*
  {
    domanda: "Chi ha più abitanti?",
    vince: "piu",
    unita: " abitanti",
    a: { testo: "Gerusalemme", valore: 1046300 },
    b: { testo: "Bari", valore: 316212 },
    spiegazione: "Gerusalemme ha più di un milione di abitanti (dati dell'Ufficio statistico israeliano), più del triplo di Bari, che ne ha circa 316.000 (dati Istat).",
  },
  */
  {
    domanda: "Chi ha più abitanti?",
    vince: "piu",
    unita: " abitanti",
    a: { testo: "Betlemme", valore: 28591 },
    b: { testo: "Lecce", valore: 94434 },
    spiegazione: "Betlemme è una città piccola: circa 28.600 abitanti al censimento palestinese del 2017. Lecce ne ha circa 94.400. Al tempo di Gesù, secondo le stime, Betlemme era un villaggio di poche centinaia di persone.",
  },
  {
    domanda: "Chi ha meno abitanti?",
    vince: "meno",
    unita: " abitanti",
    a: { testo: "Nazaret", valore: 78007 },
    b: { testo: "Taranto", valore: 186798 },
    spiegazione: "Taranto ha circa 187.000 abitanti, Nazaret circa 78.000.",
  },
];

if (MAZZO.length < ROUND) {
  console.warn("Il mazzo ha " + MAZZO.length + " situazioni: ne servono almeno " + ROUND);
}
MAZZO.forEach((s, n) => {
  const nome = "Situazione " + (n + 1) + " (" + s.domanda + ")";
  if (typeof s.a?.valore !== "number" || typeof s.b?.valore !== "number") {
    console.warn(nome + ": manca un valore numerico");
  } else if (s.a.valore === s.b.valore) {
    console.warn(nome + ": i due valori sono uguali");
  }
  if (s.vince !== "piu" && s.vince !== "meno") {
    console.warn(nome + ": 'vince' deve essere \"piu\" o \"meno\"");
  }
});

const introEl = document.getElementById("intro-hl");
const giocoEl = document.getElementById("gioco-hl");
const fineEl = document.getElementById("fine-hl");
const tempoEl = document.getElementById("tempo-hl");
const palliniEl = document.getElementById("pallini-hl");
const roundEl = document.getElementById("round-hl");
const domandaEl = document.getElementById("domanda-hl");
const carteEl = document.getElementById("carte-hl");
const esitoEl = document.getElementById("esito-hl");
const titoloEsitoEl = document.getElementById("titolo-esito-hl");
const spiegazioneEl = document.getElementById("spiegazione-hl");
const imgEsitoEl = document.getElementById("img-esito-hl");
const prossimaBtn = document.getElementById("prossima-hl");
const risultatoEl = document.getElementById("risultato-hl");
const iniziaBtn = document.getElementById("inizia-hl");
const riprovaBtn = document.getElementById("riprova-hl");

let partita = [];
let round = 0;
let corrette = 0;
let risposto = false;

let tempoAccumulato = 0;
let inizioTratto = null;
let intervallo = null;

function tempoTotale() {
  const trattoInCorso = inizioTratto === null ? 0 : performance.now() - inizioTratto;
  return tempoAccumulato + trattoInCorso;
}

function formattaTempo(ms) {
  const secondi = Math.floor(ms / 1000);
  return Math.floor(secondi / 60) + ":" + String(secondi % 60).padStart(2, "0");
}

function mostraTempo() {
  tempoEl.textContent = "⏱ " + formattaTempo(tempoTotale());
}

function avviaTimer() {
  inizioTratto = performance.now();
  intervallo = setInterval(mostraTempo, 200);
}

function fermaTimer() {
  if (inizioTratto === null) return;
  tempoAccumulato += performance.now() - inizioTratto;
  inizioTratto = null;
  clearInterval(intervallo);
  mostraTempo();
}


function scriviValore(situazione, valore) {
  if (situazione.anno) {
    return valore < 0 ? Math.abs(valore) + " a.C." : String(valore);
  }
  return valore.toLocaleString("it-IT") + (situazione.unita ?? "");
}

function creaPallini() {
  palliniEl.replaceChildren();
  for (let i = 0; i < ROUND; i++) {
    const pallino = document.createElement("span");
    pallino.className = "pallino-hl";
    palliniEl.appendChild(pallino);
  }
}

function creaCarta(situazione, opzione) {
  const carta = document.createElement("button");
  carta.type = "button";
  carta.className = "carta-hl";

  if (opzione.immagine) {
    const img = document.createElement("img");
    img.src = opzione.immagine;
    img.alt = "";
    carta.appendChild(img);
  }

  const testo = document.createElement("span");
  testo.className = "testo-carta-hl";
  testo.textContent = opzione.testo;

  const valore = document.createElement("span");
  valore.className = "valore-hl";
  valore.textContent = scriviValore(situazione, opzione.valore);
  valore.hidden = true;

  carta.append(testo, valore);
  carta.addEventListener("click", () => scegli(opzione, carta));
  return carta;
}


function mostraRound() {
  const situazione = partita[round];
  risposto = false;

  roundEl.textContent = round + 1 + "/" + ROUND;
  domandaEl.textContent = situazione.domanda;
  esitoEl.hidden = true;

  const opzioni = Math.random() < 0.5
    ? [situazione.a, situazione.b]
    : [situazione.b, situazione.a];

  carteEl.replaceChildren(...opzioni.map((o) => creaCarta(situazione, o)));
  avviaTimer();
}

function scegli(opzione, cartaScelta) {
  if (risposto) return;
  risposto = true;
  fermaTimer();

  const situazione = partita[round];
  const altra = opzione === situazione.a ? situazione.b : situazione.a;
  const giusta = situazione.vince === "meno"
    ? opzione.valore < altra.valore
    : opzione.valore > altra.valore;

  if (giusta) corrette++;

  carteEl.querySelectorAll(".carta-hl").forEach((carta) => {
    carta.disabled = true;
    carta.querySelector(".valore-hl").hidden = false;
  });
  const vincente = giusta ? cartaScelta : [...carteEl.children].find((c) => c !== cartaScelta);
  vincente.classList.add("giusta");
  if (!giusta) cartaScelta.classList.add("sbagliata");

  palliniEl.children[round].dataset.esito = giusta ? "giusto" : "sbagliato";

  titoloEsitoEl.textContent = giusta ? "Giusto!" : "Sbagliato!";
  esitoEl.dataset.esito = giusta ? "giusto" : "sbagliato";
  spiegazioneEl.textContent = situazione.spiegazione ?? "";

  if (situazione.immagine) {
    imgEsitoEl.src = situazione.immagine;
    imgEsitoEl.hidden = false;
  } else {
    imgEsitoEl.hidden = true;
  }

  prossimaBtn.textContent = round === ROUND - 1 ? "Vedi il risultato" : "Prossima domanda";
  esitoEl.hidden = false;
  esitoEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function prossima() {
  round++;
  if (round === ROUND) {
    fine();
  } else {
    mostraRound();
  }
}

function fine() {
  esitoEl.hidden = true;
  carteEl.replaceChildren();
  domandaEl.textContent = "";
  fineEl.hidden = false;

  const vinto = corrette >= PER_VINCERE;
  risultatoEl.textContent = "Hai indovinato " + corrette + " su " + ROUND +
    " in " + formattaTempo(tempoTotale()) + ".";

  if (vinto) {
    riprovaBtn.hidden = true;
    mostraFinale();
  } else {
    riprovaBtn.hidden = false;
  }
}

function avvia() {
  partita = mescola([...MAZZO]).slice(0, ROUND);
  round = 0;
  corrette = 0;
  tempoAccumulato = 0;
  inizioTratto = null;

  introEl.hidden = true;
  fineEl.hidden = true;
  giocoEl.hidden = false;
  creaPallini();
  mostraTempo();
  mostraRound();
}

iniziaBtn.addEventListener("click", avvia);
riprovaBtn.addEventListener("click", avvia);
prossimaBtn.addEventListener("click", prossima);