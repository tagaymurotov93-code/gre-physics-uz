/* Connection to window.GRE, topic names, raw-to-scaled score table. */

const G = window.GRE;
if (!G) return;
const $ = (s, r = document) => r.querySelector(s);
const esc = G.esc;
const R = (s) => G.rich(s, "en");
const LET = "ABCDE";
const VIEWS = ["tests", "ptest"];
const TOPORD = ["CM", "EM", "QM", "TS", "AT", "SP", "OW", "SR", "LAB"];
const TOPN = {
  CM: "Classical Mechanics",
  EM: "Electromagnetism",
  QM: "Quantum Mechanics",
  TS: "Thermodynamics & Statistical Mechanics",
  AT: "Atomic Physics",
  SP: "Specialized Topics",
  OW: "Optics & Wave Phenomena",
  SR: "Special Relativity",
  LAB: "Laboratory Methods",
};

// raw score (0…70) → approximate scaled score; same table as the course practice tests (B4)
const CONV = [
  280, 300, 310, 320, 330, 340, 350, 360, 370, 380, 390, 400, 410, 420, 430, 440, 450, 460, 470, 480, 490, 500, 510,
  520, 530, 540, 550, 560, 570, 580, 590, 600, 610, 620, 630, 640, 650, 660, 680, 690, 700, 710, 720, 740, 750, 760,
  780, 790, 800, 820, 830, 840, 860, 870, 880, 900, 910, 930, 940, 950, 970, 980, 990, 990, 990, 990, 990, 990, 990,
  990, 990,
];
const scaled = (ok, n) => CONV[Math.max(0, Math.min(70, Math.round((ok * 70) / (n || 70))))];
