// ============================================================
// TURBOZORRA · arte (todo debuxado a man en canvas)
// ============================================================
const ESTILO = {
  nome: "ilustración nocturna vectorial",
  luz: "lúa arriba-dereita (luz fría de bordo) + fiestras cálidas",
  contorno: { cor: "rgba(18,14,46,.28)", grosor: "1px translúcido; o volume vén dos degradados e da luz de bordo" },
  sombreado: "2 tons + brillo; sombras cara a violeta, luces cara a crema",
  paleta: {
    tinta: "#16122e",
    ceo0: "#0b0c2a", ceo1: "#1d2463", ceo2: "#3a3a86", horizonte: "#6b5aa6",
    lua: "#fff3d1", luaHalo: "rgba(255,236,190,.22)",
    lonxe: "#2b3275", medio: "#1d2155", preto: "#121433",
    tella: "#6a2c45", tellaSombra: "#43203f", neve: "#eef2ff", neveSombra: "#a9b2e8",
    fiestra: "#ffc65a", fiestraQuente: "#ff9440",
    vermello: "#d8323c", vermelloSombra: "#931e3c", vermelloLuz: "#ff6b5e",
    pel: "#f3b48d", pelSombra: "#d98a72", meixela: "#ef7b7b",
    branco: "#f6f2ea", brancoSombra: "#b9bfe0",
    ouro: "#f2c14e", ouroSombra: "#c0842f",
    reno: "#8c5a3c", renoSombra: "#5b382f", renoLuz: "#b98458", cornos: "#ead3a4",
    gaivotaAs: "#9aa3c7", bico: "#f5b638",
    maxia: "#9ff3ff", maxia2: "#ffe28a",
  }
};
const P = ESTILO.paleta;
const ARTE = { xesto: "picaro", mel: {} }; // mel = melloras escollidas (cambian o aspecto)
const NOXO_T = "#1A1016";
const TAU = Math.PI * 2;

// ---------- utilidades ----------
function grad(cx, x0, y0, x1, y1, stops) { const g = cx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rgrad(cx, x, y, r0, r1, stops) { const g = cx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function contorno(cx, w = 2) { cx.lineWidth = Math.min(1.2, w * .5); cx.strokeStyle = "rgba(18,14,46,.28)"; cx.lineJoin = "round"; cx.lineCap = "round"; cx.stroke(); }
function elipse(cx, x, y, rx, ry, rot = 0) { cx.beginPath(); cx.ellipse(x, y, rx, ry, rot, 0, TAU); }
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ============================================================
// CEO
// ============================================================
function ceo(cx, W, H, t, mundo) {
  const m = mundo || MUNDOS[0];
  cx.fillStyle = grad(cx, 0, 0, 0, H, [[0, m.ceo[0]], [.55, m.ceo[1]], [.85, m.ceo[2]], [1, m.ceo[3]]]);
  cx.fillRect(0, 0, W, H);
  // estrelas (fixas, escintilan)
  const r = rnd(7);
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = r() * H * .6, s = r() * 1.4 + .3, f = r() * TAU;
    cx.globalAlpha = .35 + .5 * (.5 + .5 * Math.sin(t * 2 + f)) * (1 - y / (H * .7));
    cx.fillStyle = "#fff"; cx.fillRect(x, y, s, s);
  }
  cx.globalAlpha = 1;
}
function lua(cx, x, y, R) {
  cx.fillStyle = rgrad(cx, x, y, R * .8, R * 4, [[0, "rgba(255,236,190,.35)"], [.35, "rgba(255,236,190,.10)"], [1, "rgba(255,236,190,0)"]]);
  cx.fillRect(x - R * 4, y - R * 4, R * 8, R * 8);
  cx.fillStyle = grad(cx, x - R, y - R, x + R, y + R, [[0, "#fffbe8"], [1, "#f4dfae"]]);
  elipse(cx, x, y, R, R); cx.fill();
  cx.fillStyle = "rgba(196,170,130,.35)";
  [[-.3, -.2, .22], [.25, .15, .16], [-.1, .4, .12], [.35, -.35, .09]].forEach(([a, b, c]) => { elipse(cx, x + a * R, y + b * R, c * R, c * R); cx.fill(); });
}

// ============================================================
// CIDADE: tres planos con paralaxe (tellados galegos, galerías, faro)
// ============================================================
// Cada plano é unha tira que se repite; xérase unha vez con semente.
function xeraTira(seed, ancho, opc) {
  const r = rnd(seed), casas = []; let x = 0;
  while (x < ancho) {
    const w = opc.wMin + r() * (opc.wMax - opc.wMin), h = opc.hMin + r() * (opc.hMax - opc.hMin);
    casas.push({ x, w, h, tipo: r() < opc.galeria ? "galeria" : (r() < .5 ? "dúas" : "unha"), cheminea: r() < .7, chX: .2 + r() * .5, pisos: 1 + Math.floor(r() * 3), luces: Array.from({ length: 12 }, () => r() < .45), faro: false });
    x += w + (r() < .25 ? 2 + r() * 8 : 0);
  }
  return { casas, ancho: x };
}
const TIRAS = {
  lonxe: xeraTira(11, 1600, { wMin: 40, wMax: 90, hMin: 60, hMax: 140, galeria: 0 }),
  medio: xeraTira(23, 1800, { wMin: 70, wMax: 120, hMin: 90, hMax: 170, galeria: .5 }),
  preto: xeraTira(37, 2000, { wMin: 110, wMax: 170, hMin: 70, hMax: 120, galeria: .35 }),
};

function planoLonxe(cx, W, H, off, m) {
  const tira = TIRAS.lonxe, base = H * .78, esc = H / 760;
  cx.fillStyle = m.lonxe;
  let o = (off % tira.ancho);
  for (let k = -1; k < 2; k++) for (const c of tira.casas) {
    const x = (c.x + k * tira.ancho - o) * esc; if (x > W || x + c.w * esc < 0) continue;
    const h = c.h * esc, w = c.w * esc;
    cx.beginPath(); cx.moveTo(x, base); cx.lineTo(x, base - h); cx.lineTo(x + w * .5, base - h - w * .22); cx.lineTo(x + w, base - h); cx.lineTo(x + w, base); cx.fill();
  }
  // faro (Torre) no plano lonxano, aparece de cando en vez
  const fx = ((900 - o) % tira.ancho + tira.ancho) % tira.ancho * esc;
  if (m.torre && fx < W + 40) torre(cx, fx, base, esc, m);
}
function torre(cx, x, base, esc, m) {
  const w = 34 * esc, h = 210 * esc;
  cx.fillStyle = m.lonxe;
  cx.beginPath(); cx.moveTo(x - w * .6, base); cx.lineTo(x - w * .5, base - h); cx.lineTo(x + w * .5, base - h); cx.lineTo(x + w * .6, base); cx.fill();
  cx.fillRect(x - w * .35, base - h - 16 * esc, w * .7, 16 * esc);
  cx.beginPath(); cx.arc(x, base - h - 16 * esc, w * .35, Math.PI, 0); cx.fill();
  // luz que xira
  const a = (performance.now() / 1000) % TAU;
  cx.save(); cx.globalCompositeOperation = "lighter";
  cx.fillStyle = rgrad(cx, x, base - h - 8 * esc, 0, 40 * esc, [[0, "rgba(255,240,180,.9)"], [1, "rgba(255,240,180,0)"]]);
  cx.fillRect(x - 40 * esc, base - h - 48 * esc, 80 * esc, 80 * esc);
  cx.restore();
}

function planoMedio(cx, W, H, off, m) {
  const tira = TIRAS.medio, base = H * .86, esc = H / 760;
  const o = off % tira.ancho;
  for (let k = -1; k < 2; k++) for (const c of tira.casas) {
    const x = (c.x + k * tira.ancho - o) * esc, w = c.w * esc, h = c.h * esc;
    if (x > W || x + w < 0) continue;
    const top = base - h;
    cx.fillStyle = m.medio; cx.fillRect(x, top, w, h + 200);
    // tellado a dúas augas, neve no cumio
    cx.beginPath(); cx.moveTo(x - 4 * esc, top); cx.lineTo(x + w * .5, top - w * .28); cx.lineTo(x + w + 4 * esc, top); cx.closePath();
    cx.fillStyle = m.tellaMedio; cx.fill();
    cx.beginPath(); cx.moveTo(x - 4 * esc, top); cx.lineTo(x + w * .5, top - w * .28); cx.lineTo(x + w + 4 * esc, top); cx.lineTo(x + w * .5, top - w * .2); cx.closePath();
    cx.fillStyle = m.neveMedio; cx.fill();
    // galerías: grella de cristais con luz cálida
    const cols = Math.max(2, Math.round(w / (16 * esc))), cw = w / cols;
    for (let p = 0; p < c.pisos; p++) {
      const fy = top + 14 * esc + p * 30 * esc; if (fy > base - 10) break;
      for (let i = 0; i < cols; i++) {
        const on = c.luces[(i + p * 3) % 12];
        if (c.tipo === "galeria") {
          cx.fillStyle = on ? m.fiestraMedio : "rgba(160,170,255,.10)";
          cx.fillRect(x + i * cw + 1.5 * esc, fy, cw - 3 * esc, 20 * esc);
        } else if (i % 2 === 1 && i < cols) {
          cx.fillStyle = on ? m.fiestraMedio : "rgba(160,170,255,.08)";
          cx.fillRect(x + i * cw - cw * .3, fy + 2 * esc, cw * .6, 16 * esc);
        }
      }
      if (c.tipo === "galeria") { cx.fillStyle = m.medio; cx.fillRect(x, fy + 20 * esc, w, 3 * esc); }
    }
    if (c.cheminea) { cx.fillStyle = m.medio; cx.fillRect(x + w * c.chX, top - w * .28 * (1 - Math.abs(c.chX - .5) * 2) - 14 * esc, 9 * esc, 18 * esc); }
  }
}

function planoPreto(cx, W, H, off, m, t) {
  const tira = TIRAS.preto, base = H, esc = H / 760;
  const o = off % tira.ancho;
  for (let k = -1; k < 2; k++) for (const c of tira.casas) {
    const x = (c.x + k * tira.ancho - o) * esc, w = c.w * esc, h = c.h * esc;
    if (x > W + 20 || x + w < -20) continue;
    const top = base - h, cumio = top - w * .3;
    // fachada
    cx.fillStyle = m.preto; cx.fillRect(x, top, w, h);
    // fiestra cálida (bufarda)
    if (c.luces[0]) {
      const fx = x + w * .62, fy = top + 18 * esc;
      cx.fillStyle = rgrad(cx, fx + 9 * esc, fy + 12 * esc, 2, 40 * esc, [[0, "rgba(255,170,70,.35)"], [1, "rgba(255,170,70,0)"]]);
      cx.fillRect(fx - 30 * esc, fy - 30 * esc, 80 * esc, 80 * esc);
      cx.fillStyle = m.fiestra; cx.fillRect(fx, fy, 18 * esc, 24 * esc);
      cx.fillStyle = m.preto; cx.fillRect(fx + 8 * esc, fy, 2 * esc, 24 * esc); cx.fillRect(fx, fy + 11 * esc, 18 * esc, 2 * esc);
    }
    // tellado de tella con fileiras
    cx.save();
    cx.beginPath(); cx.moveTo(x - 6 * esc, top + 2 * esc); cx.lineTo(x + w * .5, cumio); cx.lineTo(x + w + 6 * esc, top + 2 * esc); cx.closePath();
    cx.fillStyle = grad(cx, 0, cumio, 0, top, [[0, m.tella], [1, m.tellaSombra]]); cx.fill();
    cx.clip();
    cx.strokeStyle = "rgba(0,0,0,.18)"; cx.lineWidth = 1.5 * esc;
    for (let yy = cumio + 8 * esc; yy < top; yy += 7 * esc) { cx.beginPath(); cx.moveTo(x - 10, yy); cx.lineTo(x + w + 10, yy); cx.stroke(); }
    // neve acumulada no cumio, con borde ondulado
    cx.fillStyle = m.neve;
    cx.beginPath(); cx.moveTo(x - 10, top - 100); cx.lineTo(x + w + 10, top - 100);
    for (let i = 10; i >= 0; i--) { const px = x - 6 * esc + (w + 12 * esc) * i / 10; const py = cumio + (Math.abs(i - 5) / 5) * (top - cumio) * .55 + Math.sin(i * 1.7 + c.x) * 3 * esc + 6 * esc; cx.lineTo(px, py); }
    cx.closePath(); cx.fill();
    cx.restore();
    // bordo frío de lúa no lado dereito do tellado
    cx.strokeStyle = "rgba(190,210,255,.55)"; cx.lineWidth = 2 * esc;
    cx.beginPath(); cx.moveTo(x + w * .5, cumio); cx.lineTo(x + w + 6 * esc, top + 2 * esc); cx.stroke();
    // cheminea con fume
    if (c.cheminea) {
      const chx = x + w * (c.chX < .5 ? .22 : .7), chy = top - (top - cumio) * (1 - Math.abs((chx - x) / w - .5) * 2) - 2 * esc;
      cx.fillStyle = m.pedra; cx.fillRect(chx, chy - 26 * esc, 16 * esc, 30 * esc);
      cx.fillStyle = m.neve; cx.fillRect(chx - 3 * esc, chy - 30 * esc, 22 * esc, 6 * esc);
      for (let i = 0; i < 4; i++) {
        const fase = (t * .5 + i * .25 + c.x * .01) % 1;
        cx.globalAlpha = .28 * (1 - fase);
        cx.fillStyle = "#c9cdf0";
        elipse(cx, chx + 8 * esc - fase * 30 * esc, chy - 34 * esc - fase * 50 * esc, (5 + fase * 14) * esc, (4 + fase * 10) * esc); cx.fill();
      }
      cx.globalAlpha = 1;
    }
  }
}

// ============================================================
// NEVE que cae (partículas en dúas capas)
// ============================================================
const FLOCOS = Array.from({ length: 80 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: Math.random(), f: Math.random() * TAU }));
function neve(cx, W, H, t, vel) {
  for (const n of FLOCOS) {
    const x = ((n.x - t * (.02 + n.z * .06) * vel) % 1 + 1) % 1 * W + Math.sin(t + n.f) * 8;
    const y = ((n.y + t * (.03 + n.z * .05)) % 1) * H;
    cx.globalAlpha = .35 + n.z * .55; cx.fillStyle = "#fff";
    elipse(cx, x, y, .8 + n.z * 2.2, .8 + n.z * 2.2); cx.fill();
  }
  cx.globalAlpha = 1;
}

// ============================================================
// RENO (perfil, galope voador). s = altura unidade
// ============================================================
function reno(cx, x, y, s, t, fase = 0) {
  const g = Math.sin(t * 9 + fase), g2 = Math.cos(t * 9 + fase);
  cx.save(); cx.translate(x, y + g * s * .05);
  // perna en dous tramos (coxa + canela) con pezuña
  const perna = (px, py, a1, a2, cor) => {
    cx.save(); cx.translate(px, py); cx.rotate(a1);
    const L = s * .26;
    cx.beginPath(); cx.moveTo(-s * .085, 0); cx.lineTo(s * .085, 0); cx.lineTo(s * .05, L); cx.lineTo(-s * .05, L); cx.closePath();
    cx.fillStyle = cor; cx.fill(); contorno(cx, 1.6);
    cx.translate(0, L); cx.rotate(a2);
    cx.beginPath(); cx.moveTo(-s * .05, 0); cx.lineTo(s * .05, 0); cx.lineTo(s * .035, L * .95); cx.lineTo(-s * .035, L * .95); cx.closePath();
    cx.fillStyle = cor; cx.fill(); contorno(cx, 1.4);
    elipse(cx, 0, 0, s * .05, s * .05); cx.fillStyle = cor; cx.fill();
    cx.beginPath(); cx.roundRect(-s * .045, L * .9, s * .09, s * .07, 2); cx.fillStyle = "#2a1d22"; cx.fill();
    cx.restore();
  };
  // patas lonxanas (máis escuras)
  perna(s * .32, s * .08, -1.25 - g * .2, 1.5 + g2 * .3, P.renoSombra);
  perna(-s * .36, s * .06, 1.05 + g * .2, -.35 - g2 * .2, P.renoSombra);
  // rabo
  cx.fillStyle = P.branco; elipse(cx, -s * .56, -s * .14, s * .09, s * .055, -.6 + g * .25); cx.fill(); contorno(cx, 1.4);
  // pescozo (debaixo da cabeza, unido ao corpo)
  cx.beginPath(); cx.moveTo(s * .18, -s * .18); cx.quadraticCurveTo(s * .42, -s * .42, s * .58, -s * .62);
  cx.lineTo(s * .8, -s * .5); cx.quadraticCurveTo(s * .58, -s * .2, s * .48, s * .02); cx.closePath();
  cx.fillStyle = grad(cx, s * .2, -s * .6, s * .5, 0, [[0, P.renoLuz], [1, P.reno]]); cx.fill(); contorno(cx, 2);
  // corpo
  elipse(cx, 0, 0, s * .56, s * .25, -.06);
  cx.fillStyle = grad(cx, 0, -s * .25, 0, s * .25, [[0, P.renoLuz], [.45, P.reno], [1, P.renoSombra]]); cx.fill(); contorno(cx, 2);
  cx.save(); elipse(cx, 0, 0, s * .56, s * .25, -.06); cx.clip();
  cx.fillStyle = "rgba(240,220,190,.5)"; elipse(cx, s * .02, s * .22, s * .42, s * .1); cx.fill();
  cx.fillStyle = ARTE.mel.renoExtra ? P.ouro : P.vermello; cx.fillRect(s * .1, -s * .4, s * .09, s * .8);
  cx.fillStyle = "rgba(255,255,255,.18)"; elipse(cx, -s * .1, -s * .15, s * .3, s * .05, -.06); cx.fill();
  cx.restore();
  // colar do pescozo con cascabel
  cx.strokeStyle = P.vermello; cx.lineWidth = s * .07; cx.beginPath(); cx.moveTo(s * .4, -s * .38); cx.quadraticCurveTo(s * .55, -s * .26, s * .66, -s * .38); cx.stroke();
  cx.fillStyle = P.ouro; elipse(cx, s * .55, -s * .26, s * .055, s * .055); cx.fill(); contorno(cx, 1.2);
  if (ARTE.mel.cascabeis) { [[.42, -.2], [.66, -.32]].forEach(([a, b]) => { cx.fillStyle = grad(cx, s * a - s * .05, s * b - s * .05, s * a + s * .05, s * b + s * .05, [[0, "#fff0a0"], [1, "#c0842f"]]); elipse(cx, s * a, s * b, s * .05, s * .05); cx.fill(); }); }
  // patas próximas
  perna(s * .3, s * .1, -1.05 - g * .3, 1.7 + g2 * .3, P.reno);
  perna(-s * .32, s * .1, 1.2 + g * .3, -.25 - g2 * .25, P.reno);
  // cabeza
  cx.save(); cx.translate(s * .72, -s * .62); cx.rotate(.15);
  const corno = (sx, col, w) => { cx.strokeStyle = col; cx.lineWidth = w; cx.lineCap = "round";
    cx.beginPath(); cx.moveTo(sx, -s * .08); cx.quadraticCurveTo(sx - s * .2, -s * .3, sx - s * .06, -s * .46);
    cx.moveTo(sx - s * .1, -s * .26); cx.lineTo(sx + s * .06, -s * .33);
    cx.moveTo(sx - s * .1, -s * .38); cx.lineTo(sx - s * .26, -s * .44);
    cx.moveTo(sx - s * .08, -s * .43); cx.lineTo(sx + s * .02, -s * .54); cx.stroke(); };
  corno(-s * .1, "#8a7350", s * .05);
  // orella de atrás
  cx.fillStyle = P.renoSombra; elipse(cx, -s * .12, -s * .1, s * .11, s * .045, -.5); cx.fill(); contorno(cx, 1.4);
  // cara alongada
  cx.beginPath(); cx.moveTo(-s * .16, -s * .02);
  cx.quadraticCurveTo(-s * .14, -s * .18, s * .04, -s * .16);
  cx.quadraticCurveTo(s * .22, -s * .14, s * .34, -s * .02);
  cx.quadraticCurveTo(s * .37, s * .08, s * .24, s * .09);
  cx.quadraticCurveTo(s * .02, s * .14, -s * .16, -s * .02); cx.closePath();
  cx.fillStyle = grad(cx, 0, -s * .18, 0, s * .12, [[0, P.renoLuz], [1, P.reno]]); cx.fill(); contorno(cx, 2);
  cx.fillStyle = "rgba(240,220,190,.55)"; elipse(cx, s * .17, s * .06, s * .12, s * .035, -.1); cx.fill();
  cx.fillStyle = "#3a2422"; elipse(cx, s * .32, s * .0, s * .045, s * .04); cx.fill();
  corno(s * .0, P.cornos, s * .05);
  // orella de diante
  cx.fillStyle = P.reno; elipse(cx, -s * .06, -s * .14, s * .1, s * .04, -.9); cx.fill(); contorno(cx, 1.4);
  // ollo
  cx.fillStyle = P.tinta; elipse(cx, s * .06, -s * .06, s * .035, s * .042); cx.fill();
  cx.fillStyle = "#fff"; elipse(cx, s * .072, -s * .075, s * .014, s * .014); cx.fill(); elipse(cx, s * .05, -s * .04, s * .007, s * .007); cx.fill();
  cx.restore();
  cx.restore();
}

// ============================================================
// PERSONAXES (sentados no trineo, mirando á dereita)
// tipos: noel, mamanoel, apalpador, olentzero
// ============================================================
const PERSONAXES = {
  noel:      { abrigo: "#5a5a62", abrigoS: "#1c1c22", barba: "#e8e5da", barbaS: "#aaa696", gorro: "gorro", gorroCor: "#4c4c55", pelo: "#e8e5da", luva: "#5b2a86", nariz: ["#e2f29e", "#7f9e3c"], meixela: "#a9c25a", colmillos: true, pel: "#f6c9a4", pelS: "#d8a07c" },
  noelBo:    { abrigo: P.vermello, abrigoS: P.vermelloSombra, barba: P.branco, barbaS: P.brancoSombra, gorro: "gorro", gorroCor: P.vermello, pelo: P.branco },
  mamanoel:  { abrigo: "#c42a52", abrigoS: "#7e1c46", barba: null, gorro: "gorro", gorroCor: "#c42a52", pelo: "#e9e4ee", mono: true },
  apalpador: { abrigo: "#3d4a3a", abrigoS: "#262f2a", barba: "#c4572e", barbaS: "#8a3524", gorro: "carapucha", gorroCor: "#6b4a2e", pelo: "#c4572e", pipa: true },
  olentzero: { abrigo: "#2f4f7a", abrigoS: "#1f3355", barba: "#3a2c28", barbaS: "#1e1716", gorro: "txapela", gorroCor: "#1b1a2a", pelo: "#3a2c28", pipa: true, faixa: "#c9302c" },
};
function personaxe(cx, x, y, s, t, tipo = "noel", vento = 1) {
  const C = PERSONAXES[tipo];
  cx.save(); cx.translate(x, y);
  const resp = Math.sin(t * 3) * s * .015;
  // corpo (abrigo)
  cx.beginPath(); cx.moveTo(-s * .32, s * .2); cx.quadraticCurveTo(-s * .38, -s * .25, -s * .05, -s * .32 + resp); cx.quadraticCurveTo(s * .3, -s * .3, s * .3, s * .2); cx.closePath();
  cx.fillStyle = grad(cx, -s * .3, 0, s * .3, 0, [[0, C.abrigoS], [.55, C.abrigo], [1, C.abrigo]]); cx.fill(); contorno(cx, 2);
  // cinto
  if (tipo !== "mamanoel") {
    cx.fillStyle = C.faixa || "#1b1626"; cx.fillRect(-s * .34, s * .02, s * .64, s * .08);
    if (!C.faixa) { cx.fillStyle = P.ouro; cx.fillRect(s * .02, s * .015, s * .1, s * .09); cx.fillStyle = "#1b1626"; cx.fillRect(s * .045, s * .04, s * .05, s * .04); }
  }
  // brazo coas rendas
  cx.save(); cx.translate(s * .12, -s * .18 + resp); cx.rotate(-.25 + Math.sin(t * 2.2) * .05);
  cx.beginPath(); cx.moveTo(-s * .08, 0); cx.quadraticCurveTo(s * .2, -s * .02, s * .34, s * .06); cx.lineTo(s * .34, s * .17); cx.quadraticCurveTo(s * .15, s * .12, -s * .06, s * .14); cx.closePath();
  cx.fillStyle = C.abrigo; cx.fill(); contorno(cx, 2);
  if (!C.pipa || tipo === "noel" || tipo === "noelBo") { cx.fillStyle = P.branco; cx.fillRect(s * .28, s * .05, s * .07, s * .13); }
  cx.fillStyle = C.luva || (tipo === "noelBo" || tipo === "mamanoel" ? "#2a2236" : "#6b4a2e"); elipse(cx, s * .4, s * .11, s * .07, s * .065); cx.fill(); contorno(cx, 1.6);
  cx.restore();
  // pescozo de pel
  // cabeza
  const hx = s * .02, hy = -s * .52 + resp;
  cx.save(); cx.translate(hx, hy);
  // pelo de atrás / moño
  if (C.mono) { cx.fillStyle = C.pelo; elipse(cx, -s * .2, -s * .08, s * .1, s * .1); cx.fill(); contorno(cx, 1.6); }
  // pelo de atrás (por baixo do gorro)
  if (C.barba) { cx.fillStyle = C.barbaS; elipse(cx, -s * .17, -s * .02, s * .08, s * .1, .3); cx.fill(); cx.fillStyle = C.barba; elipse(cx, -s * .15, -s * .04, s * .07, s * .08, .3); cx.fill(); }
  // cara
  elipse(cx, 0, 0, s * .2, s * .21); cx.fillStyle = grad(cx, -s * .2, 0, s * .2, 0, [[0, C.pelS || P.pelSombra], [.5, C.pel || P.pel], [1, C.pel || P.pel]]); cx.fill(); contorno(cx, 2);
  const xs = ARTE.xesto, malo = xs !== "normal", enf = xs === "enfado";
  // barba ao vento (cara atrás), algo desfeita
  if (C.barba) {
    const ov = Math.sin(t * 6) * s * .02 * vento, v = vento * s * .07;
    cx.beginPath(); cx.moveTo(s * .19, s * .05);
    cx.quadraticCurveTo(s * .21, s * .24, s * .08 - v * .3, s * .34 + ov);
    cx.lineTo(s * .03 - v * .5, s * .42 + ov); cx.lineTo(-s * .02 - v * .7, s * .35 + ov);
    cx.lineTo(-s * .08 - v, s * .44 + ov); cx.lineTo(-s * .13 - v, s * .33 + ov);
    cx.quadraticCurveTo(-s * .24 - v * .6, s * .22, -s * .19, s * .02);
    cx.quadraticCurveTo(-s * .02, s * .1, s * .19, s * .05); cx.closePath();
    cx.fillStyle = grad(cx, 0, 0, 0, s * .42, [[0, C.barba], [1, C.barbaS]]); cx.fill(); contorno(cx, 2);
    if (C.colmillos) { cx.fillStyle = C.barba; for (let k = 0; k < 7; k++) { const a = .3 + k / 6 * 2.4; elipse(cx, -s * .02 - v * .5 + Math.cos(a) * s * .17, s * .2 + Math.sin(a) * s * .17 + ov * .5, s * .055, s * .05); cx.fill(); } }
    cx.strokeStyle = "rgba(120,130,180,.35)"; cx.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) { cx.beginPath(); cx.moveTo(-s * .08 + i * s * .08, s * .12); cx.quadraticCurveTo(-s * .06 + i * s * .07 - v * .5, s * .26, -s * .08 + i * s * .06 - v, s * .34); cx.stroke(); }
  } else {
    cx.strokeStyle = P.tinta; cx.lineWidth = 1.6; elipse(cx, s * .1, -s * .03, s * .06, s * .05); cx.stroke();
  }
  // boca: Papá Noxo ten morro torcido con dous cairos; os demais, sorriso malvado con dentes
  if (malo && C.colmillos) {
    cx.beginPath(); cx.moveTo(s * .05, s * .12); cx.quadraticCurveTo(s * .13, enf ? s * .085 : s * .095, s * .21, s * .1); cx.quadraticCurveTo(s * .13, s * .15, s * .05, s * .12); cx.closePath();
    cx.fillStyle = "#4a0d16"; cx.fill();
    cx.fillStyle = "#fffdf2"; cx.beginPath(); cx.moveTo(s * .085, s * .105); cx.lineTo(s * .098, s * .145); cx.lineTo(s * .112, s * .102); cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(s * .16, s * .1); cx.lineTo(s * .172, s * .14); cx.lineTo(s * .185, s * .1); cx.closePath(); cx.fill();
  } else if (malo) {
    cx.save();
    cx.beginPath(); cx.moveTo(s * .05, s * .1); cx.quadraticCurveTo(s * .13, enf ? s * .16 : s * .2, s * .21, s * .07); cx.quadraticCurveTo(s * .13, s * .12, s * .05, s * .1); cx.closePath();
    cx.fillStyle = "#3a1220"; cx.fill(); cx.clip();
    cx.fillStyle = "#fff8e8"; cx.fillRect(0, s * .085, s * .25, enf ? s * .05 : s * .035);
    cx.strokeStyle = "rgba(120,90,60,.5)"; cx.lineWidth = 1; for (let k = 1; k < 5; k++) { cx.beginPath(); cx.moveTo(s * (.05 + k * .035), s * .08); cx.lineTo(s * (.05 + k * .035), s * .13); cx.stroke(); }
    cx.restore();
  }
  // bigote de vilán, retorcido cara arriba
  if (C.barba) {
    cx.save(); cx.translate(0, s * .015); cx.fillStyle = "rgba(80,60,110,.35)"; cx.beginPath(); cx.moveTo(s * .2, s * .05); cx.quadraticCurveTo(s * .12, s * .02, s * .04, s * .07); cx.quadraticCurveTo(-s * .03, s * .1, -s * .06, s * .02); cx.quadraticCurveTo(-s * .04, s * .07, s * .02, s * .05); cx.quadraticCurveTo(s * .12, s * .0, s * .22, s * .02); cx.quadraticCurveTo(s * .29, s * .05, s * .3, -s * .03); cx.quadraticCurveTo(s * .33, s * .06, s * .2, s * .05); cx.fill(); cx.restore();
    cx.fillStyle = C.barba; cx.beginPath();
    cx.moveTo(s * .2, s * .05); cx.quadraticCurveTo(s * .12, s * .02, s * .04, s * .07);
    cx.quadraticCurveTo(-s * .03, s * .1, -s * .06, s * .02); cx.quadraticCurveTo(-s * .04, s * .07, s * .02, s * .05);
    cx.quadraticCurveTo(s * .12, s * .0, s * .22, s * .02); cx.quadraticCurveTo(s * .29, s * .05, s * .3, -s * .03);
    cx.quadraticCurveTo(s * .33, s * .06, s * .2, s * .05); cx.closePath(); cx.fill(); contorno(cx, 1.2);
  }
  // nariz gordo e vermello
  cx.fillStyle = C.meixela || P.meixela; cx.globalAlpha = C.meixela ? .6 : .55; elipse(cx, s * .03, s * .03, s * .07, s * .045); cx.fill(); cx.globalAlpha = 1;
  cx.fillStyle = grad(cx, s * .16, -s * .04, s * .26, s * .05, C.nariz ? [[0, C.nariz[0]], [1, C.nariz[1]]] : [[0, "#ff9a8a"], [1, "#d94a4a"]]); elipse(cx, s * .21, s * .005, s * .06, s * .055); cx.fill(); contorno(cx, 1.4);
  cx.fillStyle = "rgba(255,255,255,.5)"; elipse(cx, s * .2, -s * .02, s * .015, s * .01); cx.fill();
  // olleira
  cx.strokeStyle = "rgba(150,80,90,.45)"; cx.lineWidth = s * .012; cx.beginPath(); cx.arc(s * .09, -s * .015, s * .045, .3, 2.6); cx.stroke();
  // ollo entrecerrado
  const pest = (t % 3.5) < .12;
  if (C.colmillos && !pest) {
    cx.fillStyle = NOXO_T; elipse(cx, s * .095, -s * .03, s * .036, s * .05); cx.fill();
    cx.fillStyle = '#fff'; elipse(cx, s * .085, -s * .05, s * .014, s * .014); cx.fill(); cx.globalAlpha = .85; elipse(cx, s * .108, -s * .012, s * .007, s * .007); cx.fill(); cx.globalAlpha = 1;
  } else if (pest) { cx.strokeStyle = P.tinta; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(s * .05, -s * .05); cx.lineTo(s * .12, -s * .05); cx.stroke(); }
  else {
    cx.fillStyle = "#fffbe8"; elipse(cx, s * .09, -s * .035, s * .04, s * .04); cx.fill();
    cx.fillStyle = enf ? "#7a1020" : P.tinta; elipse(cx, s * .105, -s * .03, s * .021, s * .026); cx.fill();
    cx.fillStyle = enf ? "#ff4040" : "#fff"; elipse(cx, s * .11, -s * .04, s * .008, s * .008); cx.fill();
    if (malo) { cx.save(); elipse(cx, s * .09, -s * .035, s * .042, s * .042); cx.clip();
      cx.fillStyle = C.pelS || P.pelSombra; cx.beginPath(); cx.moveTo(s * .03, -s * .1); cx.lineTo(s * .16, -s * .1); cx.lineTo(s * .16, enf ? -s * .02 : -s * .035); cx.lineTo(s * .03, enf ? -s * .055 : -s * .05); cx.closePath(); cx.fill(); cx.restore(); }
  }
  // sombra do gorro sobre os ollos (dálle mala pinta)
  if (malo) { cx.save(); elipse(cx, 0, 0, s * .2, s * .21); cx.clip(); cx.fillStyle = grad(cx, 0, -s * .2, 0, -s * .02, [[0, "rgba(70,20,50,.5)"], [1, "rgba(70,20,50,0)"]]); cx.fillRect(-s * .3, -s * .25, s * .6, s * .25); cx.restore(); }
  // cella mesta en V
  cx.fillStyle = C.colmillos ? C.barba : C.barba ? "#dfe2f0" : C.pelo; cx.beginPath();
  if (malo) { cx.moveTo(-s * .01, enf ? -s * .15 : -s * .13); cx.quadraticCurveTo(s * .08, enf ? -s * .135 : -s * .125, s * .175, -s * .065); cx.lineTo(s * .16, -s * .04); cx.quadraticCurveTo(s * .07, -s * .09, -s * .01, -s * .085); }
  else { cx.moveTo(s * .02, -s * .12); cx.quadraticCurveTo(s * .09, -s * .16, s * .16, -s * .11); cx.lineTo(s * .15, -s * .095); cx.quadraticCurveTo(s * .09, -s * .13, s * .03, -s * .105); }
  cx.closePath(); cx.fill(); cx.strokeStyle = C.colmillos ? NOXO_T : "rgba(60,50,90,.55)"; cx.lineWidth = C.colmillos ? Math.max(1.5, s * .014) : 1.2; cx.stroke();
  // pipa (só Apalpador e Olentzero)
  if (C.pipa) { cx.strokeStyle = "#4a2f20"; cx.lineWidth = s * .03; cx.beginPath(); cx.moveTo(s * .14, s * .1); cx.lineTo(s * .3, s * .14); cx.stroke(); cx.fillStyle = "#4a2f20"; cx.fillRect(s * .28, s * .06, s * .06, s * .08);
    cx.globalAlpha = .4; cx.fillStyle = "#ddd"; elipse(cx, s * .3 - (t * 20 % 20), s * .0 - (t * 10 % 10), s * .03, s * .03); cx.fill(); cx.globalAlpha = 1; }
  // gorro: cobre toda a cabeza e baixa ata a cella (nada de calva)
  if (C.gorro === "gorro") {
    const vx = -s * .34 - vento * s * .16, vy = -s * .02 + Math.sin(t * 5) * s * .05;
    const gL = aclara(C.gorroCor, .3), gS = aclara(C.gorroCor, -.45);
    // rabo que colga cara atrás (triángulo cheo)
    cx.beginPath(); cx.moveTo(-s * .02, -s * .33); cx.quadraticCurveTo(-s * .2, -s * .34, vx, vy); cx.quadraticCurveTo(-s * .2, -s * .16, -s * .2, -s * .1); cx.closePath();
    cx.fillStyle = grad(cx, 0, -s * .34, 0, vy, [[0, C.gorroCor], [1, gS]]); cx.fill(); contorno(cx, 2);
    // cúpula que cobre toda a cabeza
    cx.beginPath(); cx.moveTo(-s * .25, -s * .04); cx.bezierCurveTo(-s * .26, -s * .36, s * .2, -s * .4, s * .25, -s * .16); cx.lineTo(s * .24, -s * .1); cx.quadraticCurveTo(-s * .02, -s * .16, -s * .25, -s * .04); cx.closePath();
    cx.fillStyle = grad(cx, 0, -s * .36, 0, -s * .05, [[0, gL], [.45, C.gorroCor], [1, gS]]); cx.fill(); contorno(cx, 2);
    cx.strokeStyle = "rgba(20,0,30,.3)"; cx.lineWidth = s * .015; cx.beginPath(); cx.moveTo(-s * .04, -s * .31); cx.quadraticCurveTo(-s * .12, -s * .24, -s * .19, -s * .17); cx.stroke();
    if (ARTE.mel.turbo) { cx.save(); cx.globalCompositeOperation = "lighter"; cx.fillStyle = rgrad(cx, vx, vy, 0, s * .2, [[0, "rgba(255,220,90,.9)"], [1, "rgba(255,220,90,0)"]]); cx.fillRect(vx - s * .2, vy - s * .2, s * .4, s * .4); cx.restore(); }
    cx.fillStyle = ARTE.mel.turbo ? "#ffe27a" : P.branco; elipse(cx, vx, vy, s * .07, s * .07); cx.fill(); contorno(cx, 1.6);
    // bordo de pel, baixo e inclinado sobre a fronte
    cx.beginPath(); cx.moveTo(-s * .26, -s * .05); cx.quadraticCurveTo(-s * .02, -s * .29, s * .25, -s * .22); cx.lineTo(s * .24, -s * .14); cx.quadraticCurveTo(-s * .02, -s * .2, -s * .25, s * .03); cx.closePath();
    cx.fillStyle = grad(cx, 0, -s * .2, 0, s * .04, [[0, C.barba || "#ffffff"], [1, C.barbaS || "#c9cbe0"]]); cx.fill(); contorno(cx, 1.8);
    if (C.colmillos) { cx.fillStyle = C.barba; for (let k = 0; k <= 6; k++) { const u = k / 6, bx = -s * .255 + u * s * .5, by = (1 - u) * (1 - u) * -s * .01 + 2 * (1 - u) * u * -s * .24 + u * u * -s * .18; elipse(cx, bx, by, s * .052, s * .045); cx.fill(); } }
  } else if (C.gorro === "txapela") {
    elipse(cx, -s * .01, -s * .17, s * .26, s * .09, -.08); cx.fillStyle = C.gorroCor; cx.fill(); contorno(cx, 2);
    cx.fillRect(-s * .02, -s * .3, s * .025, s * .06);
  } else { // carapucha de la do Apalpador
    cx.beginPath(); cx.moveTo(-s * .23, -s * .02); cx.quadraticCurveTo(-s * .2, -s * .32, s * .05, -s * .3); cx.quadraticCurveTo(s * .2, -s * .27, s * .2, -s * .1); cx.lineTo(-s * .05, -s * .14); cx.closePath();
    cx.fillStyle = C.gorroCor; cx.fill(); contorno(cx, 2);
    cx.strokeStyle = "rgba(0,0,0,.2)"; cx.lineWidth = 1; for (let i = 0; i < 4; i++) { cx.beginPath(); cx.moveTo(-s * .18 + i * s * .08, -s * .26); cx.lineTo(-s * .2 + i * s * .09, -s * .08); cx.stroke(); }
  }
  cx.restore();
  cx.restore();
}

// ============================================================
// TRINEO (zorra) con agasallos. cor personalizable
// ============================================================
function aclara(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(r)},${f(g)},${f(b)})`; }
function zorra(cx, x, y, s, t, opc = {}) {
  const cor = opc.cor || P.vermello, tipo = opc.tipo || "noel";
  cx.save(); cx.translate(x, y); cx.rotate(opc.inclin || 0);
  // saco de agasallos detrás
  cx.save(); cx.translate(-s * .55, -s * .28);
  elipse(cx, 0, 0, s * .3, s * .26, -.3); cx.fillStyle = grad(cx, -s * .3, 0, s * .3, 0, [[0, "#6b4c2e"], [1, "#a77a48"]]); cx.fill(); contorno(cx, 2);
  [["#3fb46b", -s * .1, -s * .3], ["#4a8cf0", s * .1, -s * .28], [P.ouro, -s * .02, -s * .4]].forEach(([c, a, b]) => { cx.fillStyle = c; cx.fillRect(a - s * .08, b, s * .16, s * .14); cx.fillStyle = "#fff"; cx.fillRect(a - s * .015, b, s * .03, s * .14); });
  cx.restore();
  personaxe(cx, -s * .05, -s * .38, s * .9, t, tipo, 1);
  // corpo da zorra: curva clásica con voluta diante
  cx.beginPath();
  cx.moveTo(-s * .85, -s * .35);
  cx.quadraticCurveTo(-s * .95, s * .15, -s * .6, s * .22);
  cx.lineTo(s * .45, s * .22);
  cx.quadraticCurveTo(s * .75, s * .2, s * .78, -s * .1);
  cx.quadraticCurveTo(s * .8, -s * .32, s * .62, -s * .3);
  cx.quadraticCurveTo(s * .5, -s * .28, s * .55, -s * .16);
  cx.quadraticCurveTo(s * .4, -s * .08, s * .2, -s * .1);
  cx.lineTo(-s * .55, -s * .1);
  cx.quadraticCurveTo(-s * .62, -s * .32, -s * .85, -s * .35);
  cx.closePath();
  cx.fillStyle = grad(cx, 0, -s * .35, 0, s * .22, [[0, aclara(cor, .35)], [.35, cor], [1, aclara(cor, -.45)]]); cx.fill(); contorno(cx, 2.4);
  // remates dourados
  cx.strokeStyle = P.ouro; cx.lineWidth = s * .035;
  cx.beginPath(); cx.moveTo(-s * .7, s * .08); cx.lineTo(s * .45, s * .08); cx.stroke();
  cx.beginPath(); cx.arc(s * .63, -s * .18, s * .07, 0, TAU); cx.stroke();
  cx.fillStyle = P.ouro; [-.4, 0, .3].forEach(k => { elipse(cx, s * k, s * .0, s * .03, s * .03); cx.fill(); });
  // brillo de lúa no bordo superior
  cx.strokeStyle = "rgba(255,255,255,.45)"; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-s * .5, -s * .08); cx.lineTo(s * .2, -s * .08); cx.stroke();
  // patíns
  cx.strokeStyle = "rgba(90,60,20,.6)"; cx.lineWidth = s * .065;
  const patin = () => { cx.beginPath(); cx.moveTo(-s * .9, s * .4); cx.lineTo(s * .7, s * .4); cx.quadraticCurveTo(s * 1.0, s * .4, s * .95, s * .18); cx.quadraticCurveTo(s * .9, s * .06, s * .8, s * .14); cx.stroke(); cx.beginPath(); cx.moveTo(-s * .5, s * .22); cx.lineTo(-s * .5, s * .4); cx.moveTo(s * .3, s * .22); cx.lineTo(s * .3, s * .4); cx.stroke(); };
  patin(); cx.strokeStyle = ARTE.mel.patins ? "#fff0a0" : P.ouro; cx.lineWidth = s * .045; patin();
  if (ARTE.mel.patins) { cx.save(); cx.globalCompositeOperation = "lighter"; cx.strokeStyle = "rgba(255,210,90,.45)"; cx.lineWidth = s * .14; patin(); cx.restore(); for (let k = 0; k < 3; k++) { const f = (t * 2 + k / 3) % 1; cx.globalAlpha = 1 - f; cx.fillStyle = "#fff6c8"; elipse(cx, -s * .9 - f * s * .8, s * .4 + Math.sin(k * 5) * s * .05, s * .03, s * .03); cx.fill(); } cx.globalAlpha = 1; }
  // melloras que se ven
  if (ARTE.mel.escudo3) { elipse(cx, -s * .15, s * .05, s * .13, s * .13); cx.fillStyle = grad(cx, -s * .28, -s * .08, s * 0, s * .18, [[0, "#9ff3ff"], [1, "#2f7fd6"]]); cx.fill(); contorno(cx, 1.5); cx.fillStyle = "#fff"; cx.font = `${s * .14}px Lilita`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("3", -s * .15, s * .06); }
  if (ARTE.mel.canon) { cx.save(); cx.translate(s * .55, -s * .22); cx.rotate(-.12); cx.fillStyle = grad(cx, 0, -s * .08, 0, s * .08, [[0, "#6a6a80"], [1, "#24243a"]]); cx.beginPath(); cx.roundRect(-s * .05, -s * .07, s * .42, s * .14, s * .04); cx.fill(); cx.fillStyle = "#14141f"; elipse(cx, s * .37, 0, s * .03, s * .06); cx.fill(); cx.fillStyle = P.ouro; cx.fillRect(s * .08, -s * .075, s * .04, s * .15); cx.restore(); }
  if (ARTE.mel.iman) { cx.save(); cx.translate(-s * .85, -s * .55); cx.rotate(-.4); cx.lineWidth = s * .09; cx.strokeStyle = "#e0313d"; cx.beginPath(); cx.arc(0, 0, s * .12, Math.PI, 0, true); cx.stroke(); cx.fillStyle = "#e8ecf8"; cx.fillRect(-s * .165, -s * .04, s * .09, s * .07); cx.fillRect(s * .075, -s * .04, s * .09, s * .07); cx.restore(); }
  cx.restore();
}

// rendas + dous renos + estela máxica: o conxunto completo
function equipo(cx, x, y, s, t, opc = {}) {
  // estela: fita máxica + faíscas
  cx.save(); cx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 26; i++) {
    const k = i / 26, px = x - s * .85 - i * s * .2, py = y + s * .34 + Math.sin(t * 6 - i * .35) * s * .12 * k;
    cx.fillStyle = rgrad(cx, px, py, 0, s * .22 * (1 - k * .5), [[0, `rgba(170,245,255,${.55 * (1 - k)})`], [1, "rgba(170,245,255,0)"]]);
    cx.fillRect(px - s * .3, py - s * .3, s * .6, s * .6);
  }
  for (let i = 0; i < 10; i++) {
    const k = ((t * 1.3 + i * .1) % 1), px = x - s * .9 - k * s * 4, py = y + s * .34 + Math.sin(i * 9.1) * s * .35 * k;
    cx.globalAlpha = 1 - k; cx.fillStyle = i % 2 ? P.maxia2 : "#fff";
    cx.save(); cx.translate(px, py); cx.rotate(k * 3); const r = s * .07 * (1 - k * .5);
    cx.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, rr = j % 2 ? r * .3 : r; cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } cx.fill(); cx.restore();
  }
  cx.restore(); cx.globalAlpha = 1;
  const r1 = [x + s * 1.75, y - s * .35], r2 = [x + s * 2.95, y - s * .5];
  // rendas
  cx.strokeStyle = "#c79b5a"; cx.lineWidth = 1.6;
  cx.beginPath(); cx.moveTo(x + s * .45, y - s * .55); cx.quadraticCurveTo(x + s * 1.1, y - s * .35, r1[0] + s * .15, r1[1] - s * .05); cx.lineTo(r2[0] + s * .15, r2[1] - s * .05); cx.stroke();
  reno(cx, r2[0], r2[1], s * .9, t, 1.4);
  reno(cx, r1[0], r1[1], s * .9, t, 0);
  zorra(cx, x, y, s, t, opc);
}

// ============================================================
// OBSTÁCULOS
// ============================================================
function gaivota(cx, x, y, s, t) {
  const a = Math.sin(t * 10);
  cx.save(); cx.translate(x, y);
  // á de atrás
  cx.fillStyle = P.gaivotaAs; cx.beginPath(); cx.moveTo(s * .05, -s * .05); cx.quadraticCurveTo(s * .2, -s * .5 * a - s * .2, s * .55, -s * .6 * a); cx.quadraticCurveTo(s * .3, -s * .1, s * .2, s * .05); cx.closePath(); cx.fill(); contorno(cx, 1.6);
  // corpo
  elipse(cx, 0, 0, s * .42, s * .16, .05); cx.fillStyle = grad(cx, 0, -s * .16, 0, s * .16, [[0, "#fff"], [1, "#c6cdea"]]); cx.fill(); contorno(cx, 2);
  // rabo
  cx.fillStyle = "#e6e9f6"; cx.beginPath(); cx.moveTo(s * .35, -s * .05); cx.lineTo(s * .58, -s * .12); cx.lineTo(s * .55, s * .06); cx.closePath(); cx.fill(); contorno(cx, 1.5);
  // cabeza (mira á esquerda, cara ao xogador)
  elipse(cx, -s * .38, -s * .1, s * .14, s * .13); cx.fillStyle = "#fff"; cx.fill(); contorno(cx, 2);
  cx.fillStyle = P.bico; cx.beginPath(); cx.moveTo(-s * .48, -s * .1); cx.lineTo(-s * .68, -s * .06); cx.lineTo(-s * .48, -s * .03); cx.closePath(); cx.fill(); contorno(cx, 1.3);
  cx.fillStyle = "#e0413b"; elipse(cx, -s * .6, -s * .05, s * .015, s * .015); cx.fill();
  cx.fillStyle = P.tinta; elipse(cx, -s * .41, -s * .14, s * .028, s * .03); cx.fill();
  cx.strokeStyle = P.tinta; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(-s * .47, -s * .2); cx.lineTo(-s * .35, -s * .18); cx.stroke(); // cella de mala
  // á de diante
  cx.fillStyle = grad(cx, 0, -s * .5, 0, 0, [[0, "#7f88b3"], [1, P.gaivotaAs]]);
  cx.beginPath(); cx.moveTo(-s * .1, -s * .02); cx.quadraticCurveTo(s * .0, -s * .55 * a - s * .25, s * .4, -s * .7 * a - s * .05); cx.lineTo(s * .45, -s * .66 * a - s * .02); cx.quadraticCurveTo(s * .2, -s * .1, s * .12, s * .06); cx.closePath(); cx.fill(); contorno(cx, 1.8);
  cx.restore();
}
function foguete(cx, x, y, s, t) {
  cx.save(); cx.translate(x, y); cx.rotate(-.35);
  // chispas da cola
  cx.save(); cx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 10; i++) { const k = (t * 7 + i * .13) % 1; cx.globalAlpha = 1 - k; cx.fillStyle = i % 2 ? "#ffd65a" : "#ff7a3a"; elipse(cx, s * (.5 + k * 1.1), Math.sin(i * 7 + t * 30) * s * .15 * k, s * .06 * (1 - k), s * .06 * (1 - k)); cx.fill(); }
  cx.restore(); cx.globalAlpha = 1;
  // variña
  cx.strokeStyle = "#c79b5a"; cx.lineWidth = s * .05; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(s * .9, 0); cx.stroke();
  // tubo
  cx.beginPath(); cx.moveTo(-s * .25, -s * .14); cx.lineTo(s * .45, -s * .14); cx.lineTo(s * .45, s * .14); cx.lineTo(-s * .25, s * .14); cx.closePath();
  cx.fillStyle = grad(cx, 0, -s * .14, 0, s * .14, [[0, "#ff8a7e"], [.5, "#e0313d"], [1, "#8e1e3c"]]); cx.fill(); contorno(cx, 2);
  cx.fillStyle = P.ouro; cx.fillRect(s * .02, -s * .14, s * .07, s * .28); cx.fillRect(s * .22, -s * .14, s * .07, s * .28);
  // punta
  cx.beginPath(); cx.moveTo(-s * .25, -s * .16); cx.lineTo(-s * .52, 0); cx.lineTo(-s * .25, s * .16); cx.closePath(); cx.fillStyle = "#f6f2ea"; cx.fill(); contorno(cx, 2);
  cx.restore();
}
function dron(cx, x, y, s, t) {
  cx.save(); cx.translate(x, y + Math.sin(t * 3) * s * .05);
  // brazos
  cx.strokeStyle = "#2c2f45"; cx.lineWidth = s * .08; cx.beginPath(); cx.moveTo(-s * .55, -s * .12); cx.lineTo(s * .55, -s * .12); cx.stroke();
  cx.strokeStyle = "#3a3e5a"; cx.lineWidth = s * .08; cx.beginPath(); cx.moveTo(-s * .55, -s * .12); cx.lineTo(s * .55, -s * .12); cx.stroke();
  // hélices borrosas
  [-s * .55, s * .55].forEach(hx => { cx.fillStyle = "rgba(200,210,255,.35)"; elipse(cx, hx, -s * .22, s * .3, s * .05); cx.fill(); cx.strokeStyle = "rgba(255,255,255,.7)"; cx.lineWidth = 1.5; const k = Math.sin(t * 40) * s * .28; cx.beginPath(); cx.moveTo(hx - k, -s * .22); cx.lineTo(hx + k, -s * .22); cx.stroke(); cx.fillStyle = "#2c2f45"; cx.fillRect(hx - s * .03, -s * .24, s * .06, s * .12); });
  // corpo
  cx.beginPath(); cx.roundRect(-s * .28, -s * .2, s * .56, s * .3, s * .1);
  cx.fillStyle = grad(cx, 0, -s * .2, 0, s * .1, [[0, "#6c7194"], [1, "#2c2f45"]]); cx.fill(); contorno(cx, 2);
  // cámara-ollo
  elipse(cx, 0, s * .14, s * .1, s * .09); cx.fillStyle = "#14162a"; cx.fill(); contorno(cx, 1.5);
  cx.fillStyle = "#ff4b5c"; elipse(cx, -s * .02, s * .13, s * .035, s * .035); cx.fill();
  // luz que pestanexa
  if ((t * 2) % 1 < .5) { cx.save(); cx.globalCompositeOperation = "lighter"; cx.fillStyle = rgrad(cx, s * .18, -s * .12, 0, s * .2, [[0, "rgba(80,255,140,.9)"], [1, "rgba(80,255,140,0)"]]); cx.fillRect(-s * .1, -s * .4, s * .6, s * .6); cx.restore(); }
  cx.restore();
}
function globo(cx, x, y, s, t, cor = "#e0313d") {
  cx.save(); cx.translate(x, y + Math.sin(t * 1.5) * s * .06);
  // cordas
  cx.strokeStyle = "#5a4636"; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(-s * .2, s * .38); cx.lineTo(-s * .1, s * .62); cx.moveTo(s * .2, s * .38); cx.lineTo(s * .1, s * .62); cx.stroke();
  // cesta
  cx.beginPath(); cx.roundRect(-s * .13, s * .6, s * .26, s * .18, 3); cx.fillStyle = "#a0703f"; cx.fill(); contorno(cx, 1.8);
  cx.strokeStyle = "rgba(0,0,0,.25)"; cx.lineWidth = 1; for (let i = 1; i < 4; i++) { cx.beginPath(); cx.moveTo(-s * .13 + i * s * .065, s * .6); cx.lineTo(-s * .13 + i * s * .065, s * .78); cx.stroke(); }
  // envoltura con gallos
  cx.save();
  cx.beginPath(); cx.moveTo(0, -s * .55); cx.bezierCurveTo(s * .55, -s * .55, s * .5, s * .15, s * .2, s * .4); cx.lineTo(-s * .2, s * .4); cx.bezierCurveTo(-s * .5, s * .15, -s * .55, -s * .55, 0, -s * .55); cx.closePath();
  cx.fillStyle = cor; cx.fill(); cx.clip();
  cx.fillStyle = "#f6f2ea"; [-1, 1].forEach(k => { cx.beginPath(); cx.ellipse(k * s * .22, -s * .05, s * .09, s * .6, k * .1, 0, TAU); cx.fill(); });
  cx.fillStyle = "rgba(20,10,60,.35)"; cx.fillRect(-s * .6, -s * .6, s * .45, s * 1.2);
  cx.fillStyle = "rgba(255,255,255,.35)"; elipse(cx, s * .22, -s * .3, s * .08, s * .14, .3); cx.fill();
  cx.restore();
  cx.beginPath(); cx.moveTo(0, -s * .55); cx.bezierCurveTo(s * .55, -s * .55, s * .5, s * .15, s * .2, s * .4); cx.lineTo(-s * .2, s * .4); cx.bezierCurveTo(-s * .5, s * .15, -s * .55, -s * .55, 0, -s * .55); cx.closePath(); contorno(cx, 2);
  cx.restore();
}
function estrelaFugaz(cx, x, y, s, t) {
  cx.save(); cx.translate(x, y);
  cx.save(); cx.globalCompositeOperation = "lighter";
  cx.fillStyle = grad(cx, 0, 0, s * 1.6, 0, [[0, "rgba(255,230,140,.8)"], [1, "rgba(255,230,140,0)"]]);
  cx.beginPath(); cx.moveTo(0, -s * .15); cx.lineTo(s * 1.6, -s * .02); cx.lineTo(s * 1.6, s * .02); cx.lineTo(0, s * .15); cx.fill();
  cx.restore();
  cx.rotate(t * 4);
  cx.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? s * .16 : s * .34; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.closePath();
  cx.fillStyle = grad(cx, 0, -s * .3, 0, s * .3, [[0, "#fff6c8"], [1, P.ouro]]); cx.fill(); contorno(cx, 2);
  cx.restore();
}

// ============================================================
// PODERES (dentro dunha burbulla que latexa)
// ============================================================
function burbulla(cx, x, y, s, t, cor) {
  const p = 1 + Math.sin(t * 5) * .05;
  cx.save(); cx.globalCompositeOperation = "lighter";
  cx.fillStyle = rgrad(cx, x, y, s * .3, s * .9 * p, [[0, cor.replace("1)", ".45)")], [1, cor.replace("1)", "0)")]]);
  cx.fillRect(x - s, y - s, s * 2, s * 2); cx.restore();
  elipse(cx, x, y, s * .5 * p, s * .5 * p);
  cx.fillStyle = "rgba(255,255,255,.12)"; cx.fill(); cx.strokeStyle = "rgba(255,255,255,.75)"; cx.lineWidth = 2; cx.stroke();
  cx.fillStyle = "rgba(255,255,255,.6)"; elipse(cx, x - s * .2, y - s * .22, s * .08, s * .05, -.6); cx.fill();
}
function poder(cx, x, y, s, t, tipo) {
  const cores = { triplo: "rgba(255,220,120,1)", guiados: "rgba(255,120,80,1)", cascabel: "rgba(255,200,60,1)", vida: "rgba(255,90,110,1)", reno: "rgba(255,170,110,1)", escudo: "rgba(110,220,255,1)", bolas: "rgba(160,160,190,1)", turbo: "rgba(255,210,90,1)", lento: "rgba(190,140,255,1)" };
  burbulla(cx, x, y, s, t, cores[tipo]);
  cx.save(); cx.translate(x, y + Math.sin(t * 3) * s * .03);
  if (tipo === "vida") { // agasallo-corazón
    cx.beginPath(); cx.moveTo(0, s * .25); cx.bezierCurveTo(-s * .35, 0, -s * .3, -s * .3, 0, -s * .12); cx.bezierCurveTo(s * .3, -s * .3, s * .35, 0, 0, s * .25); cx.closePath();
    cx.fillStyle = grad(cx, 0, -s * .3, 0, s * .25, [[0, "#ff8c9a"], [1, "#c8203f"]]); cx.fill(); contorno(cx, 2);
    cx.fillStyle = "rgba(255,255,255,.6)"; elipse(cx, -s * .13, -s * .1, s * .05, s * .03, -.6); cx.fill();
  } else if (tipo === "escudo") {
    cx.beginPath(); cx.moveTo(0, -s * .3); cx.lineTo(s * .24, -s * .2); cx.quadraticCurveTo(s * .22, s * .15, 0, s * .3); cx.quadraticCurveTo(-s * .22, s * .15, -s * .24, -s * .2); cx.closePath();
    cx.fillStyle = grad(cx, -s * .2, 0, s * .2, 0, [[0, "#7fe3ff"], [1, "#2f7fd6"]]); cx.fill(); contorno(cx, 2);
    cx.fillStyle = "rgba(255,255,255,.8)"; for (let k = 0; k < 6; k++) { cx.save(); cx.rotate(k * Math.PI / 3); cx.fillRect(-1, -s * .14, 2, s * .14); cx.restore(); }
  } else if (tipo === "bolas") {
    [[-s * .12, s * .06, .17], [s * .12, s * .08, .14], [0, -s * .11, .15]].forEach(([a, b, r]) => carbon(cx, a, b, s * r * 1.1, a));
  } else if (tipo === "triplo") { // tres estrelas en abano
    [-.5, 0, .5].forEach((a, k) => { cx.save(); cx.rotate(a); cx.translate(s * .12, 0); cx.beginPath(); for (let j = 0; j < 10; j++) { const b = j * Math.PI / 5 - Math.PI / 2, r = j % 2 ? s * .05 : s * .11; cx.lineTo(Math.cos(b) * r, Math.sin(b) * r); } cx.closePath(); cx.fillStyle = ["#ffd34a", "#fff6c8", "#ffd34a"][k]; cx.fill(); contorno(cx, 1.5); cx.restore(); });
  } else if (tipo === "guiados") { // foguetiño que persegue
    foguete(cx, 0, 0, s * .45, t);
  } else if (tipo === "cascabel") { // cascabel dourado: escudo para os renos
    cx.beginPath(); cx.moveTo(-s * .2, s * .1); cx.quadraticCurveTo(-s * .22, -s * .22, 0, -s * .22); cx.quadraticCurveTo(s * .22, -s * .22, s * .2, s * .1); cx.quadraticCurveTo(0, s * .18, -s * .2, s * .1); cx.closePath();
    cx.fillStyle = grad(cx, -s * .2, -s * .2, s * .2, s * .2, [[0, "#fff0a0"], [.5, "#f2c14e"], [1, "#b0741e"]]); cx.fill(); contorno(cx, 2);
    cx.fillStyle = "#5a3a10"; elipse(cx, 0, s * .06, s * .07, s * .03); cx.fill(); cx.fillRect(-s * .015, s * .06, s * .03, s * .08);
    cx.fillStyle = "rgba(255,255,255,.7)"; elipse(cx, -s * .08, -s * .1, s * .04, s * .025, -.6); cx.fill();
  } else if (tipo === "reno") {
    cx.save(); cx.scale(.62, .62); cx.translate(-s * .1, s * .15); reno(cx, 0, 0, s * .7, t * .5, 0); cx.restore();
  } else if (tipo === "turbo") {
    cx.beginPath(); cx.moveTo(s * .06, -s * .3); cx.lineTo(-s * .16, s * .04); cx.lineTo(-s * .01, s * .04); cx.lineTo(-s * .07, s * .3); cx.lineTo(s * .17, -s * .06); cx.lineTo(s * .02, -s * .06); cx.closePath();
    cx.fillStyle = grad(cx, 0, -s * .3, 0, s * .3, [[0, "#fff6c8"], [1, "#ff9a2a"]]); cx.fill(); contorno(cx, 2);
  } else if (tipo === "lento") { // reloxo de area
    cx.beginPath(); cx.moveTo(-s * .16, -s * .26); cx.lineTo(s * .16, -s * .26); cx.lineTo(0, 0); cx.lineTo(s * .16, s * .26); cx.lineTo(-s * .16, s * .26); cx.lineTo(0, 0); cx.closePath();
    cx.fillStyle = "rgba(230,220,255,.8)"; cx.fill(); contorno(cx, 2);
    cx.fillStyle = P.ouro; cx.beginPath(); cx.moveTo(-s * .1, s * .22); cx.lineTo(s * .1, s * .22); cx.lineTo(0, s * .08); cx.closePath(); cx.fill();
    cx.fillStyle = "#6a3fb0"; cx.fillRect(-s * .2, -s * .3, s * .4, s * .06); cx.fillRect(-s * .2, s * .24, s * .4, s * .06);
  }
  cx.restore();
}
// escudo activo: burbulla de enerxía axustada á zorra, con celas hexagonais e fendas
function escudoActivo(cx, x, y, r, t, vida = 1) {
  cx.save();
  cx.beginPath(); cx.ellipse(x, y, r * 1.25, r, 0, 0, TAU); cx.clip();
  // celas hexagonais moi tenues
  cx.strokeStyle = "rgba(160,235,255,.22)"; cx.lineWidth = 1;
  const h = r * .32;
  for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) {
    const cxh = x + i * h * 1.5, cyh = y + j * h * 1.73 + (i % 2 ? h * .865 : 0);
    cx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; cx.lineTo(cxh + Math.cos(a) * h * .95, cyh + Math.sin(a) * h * .95); } cx.closePath(); cx.stroke();
  }
  // brillo do bordo
  cx.fillStyle = rgrad(cx, x, y, r * .65, r * 1.3, [[0, "rgba(120,220,255,0)"], [.8, "rgba(120,220,255,.12)"], [1, "rgba(180,245,255,.35)"]]);
  cx.fillRect(x - r * 1.4, y - r * 1.2, r * 2.8, r * 2.4);
  cx.restore();
  // arco de luz que xira
  cx.save(); cx.globalCompositeOperation = "lighter";
  cx.strokeStyle = "rgba(200,250,255,.75)"; cx.lineWidth = 2; cx.beginPath(); cx.ellipse(x, y, r * 1.25, r, 0, t * 3, t * 3 + 1.1); cx.stroke();
  cx.strokeStyle = "rgba(200,250,255,.35)"; cx.beginPath(); cx.ellipse(x, y, r * 1.25, r, 0, t * 3 + Math.PI, t * 3 + Math.PI + .6); cx.stroke();
  cx.restore();
  // fendas cando lle queda un golpe
  if (vida < 1) { cx.strokeStyle = "rgba(255,255,255,.75)"; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(x + r * .95, y - r * .45); cx.lineTo(x + r * .72, y - r * .12); cx.lineTo(x + r * .9, y + r * .15); cx.moveTo(x + r * .72, y - r * .12); cx.lineTo(x + r * .5, y - r * .2); cx.stroke(); }
}


// ============================================================
// CARBÓN, AGASALLO e CASAS (ricas e humildes)
// ============================================================
function carbon(cx, x, y, r, sd = 0) {
  const k = rnd(Math.floor(sd * 1000) + 3);
  cx.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, rr = r * (.75 + k() * .35); cx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } cx.closePath();
  cx.fillStyle = grad(cx, x - r, y - r, x + r, y + r, [[0, "#6a6a86"], [.35, "#2c2c3c"], [1, "#0e0e16"]]); cx.fill();
  cx.fillStyle = "rgba(200,210,255,.5)"; elipse(cx, x - r * .3, y - r * .35, r * .18, r * .1, -.5); cx.fill();
}
function agasallo(cx, x, y, s, cor = "#3fb46b", lazo = "#f2c14e", rot = 0) {
  cx.save(); cx.translate(x, y); cx.rotate(rot);
  cx.fillStyle = grad(cx, -s / 2, -s / 2, s / 2, s / 2, [[0, aclara(cor, .3)], [1, aclara(cor, -.35)]]); cx.beginPath(); cx.roundRect(-s / 2, -s * .4, s, s * .8, s * .08); cx.fill();
  cx.fillStyle = lazo; cx.fillRect(-s * .08, -s * .4, s * .16, s * .8); cx.fillRect(-s / 2, -s * .08, s, s * .16);
  elipse(cx, -s * .14, -s * .5, s * .16, s * .1, .5); cx.fill(); elipse(cx, s * .14, -s * .5, s * .16, s * .1, -.5); cx.fill();
  cx.restore();
}
function sacoCarbon(cx, x, y, s, rot = 0) {
  cx.save(); cx.translate(x, y); cx.rotate(rot);
  cx.beginPath(); cx.moveTo(-s * .4, s * .4); cx.quadraticCurveTo(-s * .55, -s * .1, -s * .15, -s * .35); cx.lineTo(s * .15, -s * .35); cx.quadraticCurveTo(s * .55, -s * .1, s * .4, s * .4); cx.closePath();
  cx.fillStyle = grad(cx, -s * .4, 0, s * .4, 0, [[0, "#4a3b2c"], [1, "#8b7354"]]); cx.fill();
  cx.strokeStyle = "#c9a86a"; cx.lineWidth = s * .06; cx.beginPath(); cx.moveTo(-s * .2, -s * .3); cx.lineTo(s * .2, -s * .3); cx.stroke();
  carbon(cx, -s * .08, -s * .42, s * .14, 1); carbon(cx, s * .1, -s * .45, s * .12, 2);
  cx.restore();
}
// casa do primeiro plano. c = {w,h,rico,chX,seed,entregada}
function casa(cx, c, x, base, esc, m, t) {
  const w = c.w * esc, h = c.h * esc, top = base - h, cumio = top - w * (c.rico ? .22 : .3);
  const r = rnd(c.seed);
  // fachada
  cx.fillStyle = grad(cx, x, 0, x + w, 0, [[0, aclara(c.rico ? m.ricoFach : m.preto, .06)], [1, c.rico ? m.ricoFach : m.preto]]);
  cx.fillRect(x, top, w, h + 40);
  // fiestras
  if (c.rico) {
    const n = Math.max(2, Math.floor(w / (34 * esc)));
    for (let p = 0; p < 2; p++) for (let i = 0; i < n; i++) {
      const fx = x + (i + .5) * w / n - 11 * esc, fy = top + 16 * esc + p * 40 * esc;
      cx.fillStyle = rgrad(cx, fx + 11 * esc, fy + 14 * esc, 2, 46 * esc, [[0, "rgba(255,200,90,.35)"], [1, "rgba(255,200,90,0)"]]); cx.fillRect(fx - 35 * esc, fy - 30 * esc, 92 * esc, 90 * esc);
      cx.fillStyle = grad(cx, 0, fy, 0, fy + 28 * esc, [[0, "#ffe6a0"], [1, "#ffb347"]]); cx.fillRect(fx, fy, 22 * esc, 28 * esc);
      // siluetas de agasallos amoreados na fiestra
      cx.fillStyle = "rgba(120,50,30,.55)"; cx.fillRect(fx + 2 * esc, fy + 18 * esc, 8 * esc, 10 * esc); cx.fillRect(fx + 11 * esc, fy + 14 * esc, 9 * esc, 14 * esc);
    }
  } else {
    const fx = x + w * (.3 + r() * .3), fy = top + 18 * esc;
    cx.fillStyle = c.entregada ? "#ffd27a" : "#5a6390"; cx.fillRect(fx, fy, 16 * esc, 20 * esc);
    if (c.entregada) { cx.fillStyle = rgrad(cx, fx + 8 * esc, fy + 10 * esc, 1, 34 * esc, [[0, "rgba(255,200,90,.45)"], [1, "rgba(255,200,90,0)"]]); cx.fillRect(fx - 26 * esc, fy - 24 * esc, 68 * esc, 68 * esc); }
    cx.fillStyle = aclara(m.preto, -.2); cx.fillRect(fx + 7 * esc, fy, 2 * esc, 20 * esc);
    // tendal
    if (r() < .5) { cx.strokeStyle = "rgba(220,220,255,.35)"; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x + 4, top + 50 * esc); cx.quadraticCurveTo(x + w / 2, top + 58 * esc, x + w - 4, top + 50 * esc); cx.stroke();
      ["#c94f5a", "#5a8fd0", "#e8e0c8"].forEach((col, i) => { cx.fillStyle = col; cx.globalAlpha = .7; cx.fillRect(x + w * (.25 + i * .2), top + 53 * esc, 9 * esc, 12 * esc); }); cx.globalAlpha = 1; }
  }
  // tellado
  cx.save();
  cx.beginPath(); cx.moveTo(x - 6 * esc, top + 2 * esc); cx.lineTo(x + w * .5, cumio); cx.lineTo(x + w + 6 * esc, top + 2 * esc); cx.closePath();
  cx.fillStyle = grad(cx, 0, cumio, 0, top, [[0, c.rico ? m.ricoTella : m.tella], [1, m.tellaSombra]]); cx.fill();
  cx.clip();
  cx.strokeStyle = "rgba(0,0,0,.16)"; cx.lineWidth = 1.5 * esc;
  for (let yy = cumio + 8 * esc; yy < top; yy += 7 * esc) { cx.beginPath(); cx.moveTo(x - 10, yy); cx.lineTo(x + w + 10, yy); cx.stroke(); }
  cx.fillStyle = m.neve;
  cx.beginPath(); cx.moveTo(x - 10, top - 200); cx.lineTo(x + w + 10, top - 200);
  for (let i = 10; i >= 0; i--) { const px = x - 6 * esc + (w + 12 * esc) * i / 10; const py = cumio + (Math.abs(i - 5) / 5) * (top - cumio) * .5 + Math.sin(i * 1.7 + c.seed) * 3 * esc + 5 * esc; cx.lineTo(px, py); }
  cx.closePath(); cx.fill();
  cx.restore();
  cx.strokeStyle = "rgba(190,210,255,.45)"; cx.lineWidth = 2 * esc; cx.beginPath(); cx.moveTo(x + w * .5, cumio); cx.lineTo(x + w + 6 * esc, top + 2 * esc); cx.stroke();
  // luces de cores no bordo do tellado das casas ricas
  if (c.rico) for (let i = 0; i <= 12; i++) {
    const k = i / 12, px = k < .5 ? x - 6 * esc + (w * .5 + 6 * esc) * k * 2 : x + w * .5 + (w * .5 + 6 * esc) * (k - .5) * 2;
    const py = k < .5 ? top + 2 * esc + (cumio - top) * k * 2 : cumio + (top - cumio) * (k - .5) * 2;
    const on = (Math.floor(t * 3) + i) % 3; cx.fillStyle = ["#ff5a6e", "#ffd34a", "#6ee7ff"][on];
    cx.globalAlpha = .9; elipse(cx, px, py + 4 * esc, 2.4 * esc, 2.4 * esc); cx.fill(); cx.globalAlpha = 1;
  }
  // cheminea
  const chx = x + w * c.chX, chy = cumio + (top - cumio) * Math.abs(c.chX - .5) * 2;
  cx.fillStyle = c.rico ? "#8a6a5a" : m.pedra; cx.fillRect(chx - 8 * esc, chy - 26 * esc, 16 * esc, 30 * esc);
  cx.fillStyle = m.neve; cx.fillRect(chx - 11 * esc, chy - 30 * esc, 22 * esc, 6 * esc);
  c.bocaX = chx; c.bocaY = chy - 30 * esc;
  for (let i = 0; i < 4; i++) {
    const fase = (t * .5 + i * .25 + c.seed * .13) % 1;
    cx.globalAlpha = .25 * (1 - fase); cx.fillStyle = c.fume || "#c9cdf0";
    elipse(cx, chx - fase * 30 * esc, chy - 34 * esc - fase * 50 * esc, (5 + fase * 14) * esc, (4 + fase * 10) * esc); cx.fill();
  }
  cx.globalAlpha = 1;
}

// ============================================================
// MUNDOS = barrios (cada ~2,5 min). rico = proporción de casas ricas
// ============================================================
function mundo(id, ceo, base) {
  const b = Object.assign({ lonxe: "#2b3275", medio: "#1d2155", tellaMedio: "#2a2457", neveMedio: "#7f88c8", fiestraMedio: "rgba(255,198,90,.85)", preto: "#151638", ricoFach: "#2b2350", tella: "#5d2c45", ricoTella: "#7a3a3a", tellaSombra: "#3a1d3a", neve: "#eef2ff", fiestra: "#ffc65a", pedra: "#3a3560", rico: .5, torre: false, raios: false, aurora: false, obs: { gaivota: 3, foguete: 2, dron: 2, globo: 1, estrela: 1 } }, base);
  b.id = id; b.ceo = ceo; return b;
}
const MUNDOS = [
  mundo("centro", ["#0b0c2a", "#1d2463", "#3a3a86", "#6b5aa6"], { rico: .5, arq: ["galega"], nenos: "bos", son: 0, obs: { gaivota: 3, foguete: 1, dron: 1, globo: 1, estrela: 1, papaventos: 1, bolaNeve: 1 } }),
  mundo("luxo", ["#0d0a24", "#2a1b55", "#5a3577", "#b06a8a"], { rico: .85, arq: ["chale"], nenos: "malos", son: 1, lonxe: "#3a2a6a", medio: "#26194d", tellaMedio: "#3a2457", preto: "#1d1438", ricoFach: "#342258", obs: { dron: 3, foguete: 3, globo: 2, avioneta: 1.5, estrela: 1 } }),
  mundo("obreiro", ["#090d1e", "#18284a", "#2c4466", "#4f6f8a"], { rico: .15, arq: ["bloque"], nenos: "bos", son: 3, lonxe: "#22365a", medio: "#182846", tellaMedio: "#223252", preto: "#111a30", tella: "#4a2e3a", obs: { gaivota: 2, bolsa: 2.5, bolaNeve: 1.2, papaventos: 1, foguete: 1 } }),
  mundo("porto", ["#05141e", "#0d3448", "#16566a", "#3d8a8f"], { rico: .4, arq: ["porto"], nenos: "malos", son: 3, torre: true, lonxe: "#123d52", medio: "#0e2e40", tellaMedio: "#163848", preto: "#0b1e2b", obs: { gaivota: 6, papaventos: 2, paraugas: 1, avioneta: 1 } }),
  mundo("colinas", ["#120a26", "#3a1f4d", "#7a3f5a", "#e08a6a"], { rico: .75, arq: ["chale", "galega"], nenos: "malos", son: 2, lonxe: "#4a2a5a", medio: "#331e47", tellaMedio: "#46284f", preto: "#1f1430", obs: { globo: 3, papaventos: 2, farol: 2, dron: 1, foguete: 1 } }),
  mundo("poligono", ["#0a0a12", "#1b1d2e", "#34364a", "#5a5466"], { rico: .2, arq: ["nave"], nenos: "bos", son: 4, lonxe: "#2a2c3e", medio: "#1d1f2e", tellaMedio: "#2a2c3a", preto: "#14151f", tella: "#3e3440", obs: { dron: 5, bolsa: 3, gaivota: 1, foguete: 1 } }),
  mundo("neve", ["#1a2346", "#3a4f86", "#7a90c8", "#c8d4f0"], { rico: .55, arq: ["alpina"], nenos: "bos", son: 2, lonxe: "#5a6aa0", medio: "#3e4c80", tellaMedio: "#56649a", neveMedio: "#e8eeff", preto: "#283462", obs: { bolaNeve: 2, gaivota: 2, farol: 1, estrela: 1, papaventos: 1 } }),
  mundo("treboada", ["#030306", "#111120", "#1e1e33", "#2b2b40"], { rico: .4, arq: ["galega", "bloque"], nenos: "malos", son: 5, raios: true, lonxe: "#1a1a2c", medio: "#121220", tellaMedio: "#1c1c2c", preto: "#0b0b14", obs: { morcego: 4, paraugas: 3, bolsa: 1, estrela: 1 } }),
  mundo("aurora", ["#020d14", "#06303a", "#0c4a44", "#1a6a54"], { rico: .5, arq: ["alpina", "porto"], nenos: "bos", son: 2, aurora: true, lonxe: "#0d3a3a", medio: "#09292c", tellaMedio: "#0f3236", preto: "#061a1e", obs: { ovni: 2, estrela: 3, farol: 2, morcego: 1 } }),
  mundo("magnates", ["#0c0614", "#2c0f2a", "#5a1a3a", "#a03a4a"], { rico: .95, arq: ["torre"], nenos: "malos", son: 1, lonxe: "#3a1a3a", medio: "#2a1028", tellaMedio: "#3a1a34", preto: "#1a0a18", ricoFach: "#3a1830", obs: { avioneta: 2, dron: 3, foguete: 3, globo: 1, ovni: 1 } }),
];
function aurora(cx, W, H, t) {
  cx.save(); cx.globalCompositeOperation = "lighter";
  for (let b = 0; b < 3; b++) {
    cx.beginPath();
    for (let i = 0; i <= 20; i++) { const x = i / 20 * W, y = H * (.18 + b * .06) + Math.sin(i * .6 + t * .4 + b) * H * .04; i ? cx.lineTo(x, y) : cx.moveTo(x, y); }
    cx.lineTo(W, H * .5); cx.lineTo(0, H * .5); cx.closePath();
    cx.fillStyle = grad(cx, 0, H * .15, 0, H * .5, [[0, ["rgba(80,255,170,.22)", "rgba(120,200,255,.16)", "rgba(200,120,255,.12)"][b]], [1, "rgba(0,0,0,0)"]]); cx.fill();
  }
  cx.restore();
}

// ============================================================
// HISTORIA: buzón de queixas, cartas
// ============================================================
function carta(cx, x, y, s, rot = 0, cor = "#f6f0e2") {
  cx.save(); cx.translate(x, y); cx.rotate(rot);
  cx.fillStyle = cor; cx.beginPath(); cx.roundRect(-s * .5, -s * .33, s, s * .66, s * .05); cx.fill();
  cx.strokeStyle = "rgba(120,100,80,.5)"; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(-s * .5, -s * .3); cx.lineTo(0, s * .05); cx.lineTo(s * .5, -s * .3); cx.stroke();
  cx.fillStyle = "#d8323c"; elipse(cx, 0, s * .05, s * .08, s * .08); cx.fill();
  cx.restore();
}
function buzon(cx, x, y, s, t, rotulo = "RECLAMACIÓNS") {
  // poste
  cx.fillStyle = grad(cx, x - s * .08, 0, x + s * .08, 0, [[0, "#4a3020"], [1, "#7a5236"]]); cx.fillRect(x - s * .08, y, s * .16, s * 1.6);
  // cartas que rebordan e caen
  for (let i = 0; i < 14; i++) { const k = (t * .35 + i * .071) % 1; carta(cx, x + Math.sin(i * 3.1) * s * (.3 + k * .9), y - s * .5 + k * s * 1.9, s * .34, Math.sin(i + t) * .8 + k * 2); }
  // caixa
  cx.beginPath(); cx.moveTo(x - s * .6, y); cx.lineTo(x - s * .6, y - s * .55); cx.quadraticCurveTo(x - s * .6, y - s * 1.05, x, y - s * 1.05); cx.quadraticCurveTo(x + s * .6, y - s * 1.05, x + s * .6, y - s * .55); cx.lineTo(x + s * .6, y); cx.closePath();
  cx.fillStyle = grad(cx, x - s * .6, 0, x + s * .6, 0, [[0, "#8e1e3c"], [.5, "#d8323c"], [1, "#a0263c"]]); cx.fill();
  cx.fillStyle = "rgba(255,255,255,.25)"; cx.beginPath(); cx.roundRect(x - s * .45, y - s * .85, s * .12, s * .6, s * .06); cx.fill();
  cx.fillStyle = "#1a0f1e"; cx.beginPath(); cx.roundRect(x - s * .35, y - s * .6, s * .7, s * .1, s * .05); cx.fill();
  for (let i = 0; i < 5; i++) carta(cx, x - s * .25 + i * s * .12, y - s * .62, s * .3, -.3 + i * .15);
  cx.fillStyle = P.ouro; cx.font = `${s * .16}px Lilita`; cx.textAlign = "center"; cx.fillText(rotulo, x, y - s * .22);
  // bandeira levantada
  cx.fillStyle = "#f2c14e"; cx.fillRect(x + s * .6, y - s * .9, s * .05, s * .5); cx.fillRect(x + s * .6, y - s * .9, s * .2, s * .14);
}

// ============================================================
// XOGUETES PARA LANZAR: terroríficos (nenos bos) e bos (nenos malos)
// ============================================================
function xoguete(cx, x, y, s, tipo, rot = 0, t = 0) {
  cx.save(); cx.translate(x, y); cx.rotate(rot);
  if (tipo === "payaso") { // cabeza de pallaso con sorriso inquietante
    cx.fillStyle = "#e0313d"; [[-.32, -.15], [.32, -.15], [-.25, -.35], [.25, -.35]].forEach(([a, b]) => { elipse(cx, s * a, s * b, s * .17, s * .17); cx.fill(); });
    elipse(cx, 0, 0, s * .36, s * .38); cx.fillStyle = grad(cx, 0, -s * .4, 0, s * .4, [[0, "#fff"], [1, "#d8d8e6"]]); cx.fill(); contorno(cx, 2);
    cx.fillStyle = "#1a1016"; elipse(cx, -s * .13, -s * .08, s * .06, s * .08); cx.fill(); elipse(cx, s * .13, -s * .08, s * .06, s * .08); cx.fill();
    cx.fillStyle = "#ff3a4a"; elipse(cx, -s * .13, -s * .08, s * .02, s * .02); cx.fill(); elipse(cx, s * .13, -s * .08, s * .02, s * .02); cx.fill();
    cx.fillStyle = "#e0313d"; elipse(cx, 0, s * .06, s * .08, s * .08); cx.fill();
    cx.strokeStyle = "#a0101e"; cx.lineWidth = s * .06; cx.beginPath(); cx.moveTo(-s * .22, s * .14); cx.quadraticCurveTo(0, s * .34, s * .22, s * .14); cx.stroke();
  } else if (tipo === "boneca") { // boneca de ollos de botón
    cx.fillStyle = "#6b3a1e"; elipse(cx, 0, -s * .1, s * .4, s * .38); cx.fill();
    elipse(cx, 0, 0, s * .3, s * .34); cx.fillStyle = "#f4e6d8"; cx.fill(); contorno(cx, 2);
    cx.fillStyle = "#1a1016"; [-1, 1].forEach(k => { elipse(cx, k * s * .11, -s * .04, s * .07, s * .07); cx.fill(); });
    cx.strokeStyle = "#f4e6d8"; cx.lineWidth = 1.4; [-1, 1].forEach(k => { cx.beginPath(); cx.moveTo(k * s * .11 - s * .03, -s * .07); cx.lineTo(k * s * .11 + s * .03, -s * .01); cx.moveTo(k * s * .11 + s * .03, -s * .07); cx.lineTo(k * s * .11 - s * .03, -s * .01); cx.stroke(); });
    cx.strokeStyle = "#7a1420"; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(-s * .1, s * .15); for (let k = 1; k <= 4; k++) cx.lineTo(-s * .1 + k * s * .05, s * .15 + (k % 2 ? s * .03 : 0)); cx.stroke();
    cx.strokeStyle = "rgba(60,20,20,.5)"; cx.beginPath(); cx.moveTo(s * .18, -s * .2); cx.lineTo(s * .08, s * .05); cx.stroke(); // fenda
  } else if (tipo === "arana") {
    cx.strokeStyle = "#1a1016"; cx.lineWidth = s * .06; cx.lineCap = "round";
    for (let k = 0; k < 4; k++) [-1, 1].forEach(d => { const a = -.9 + k * .55 + Math.sin(t * 12 + k) * .12; cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(d * s * .35, -s * .25 + k * s * .12, d * s * (.45 + Math.cos(a) * .1), s * .1 + k * s * .1); cx.stroke(); });
    elipse(cx, 0, 0, s * .22, s * .2); cx.fillStyle = grad(cx, 0, -s * .2, 0, s * .2, [[0, "#4a3a5a"], [1, "#120a18"]]); cx.fill();
    cx.fillStyle = "#ff3a4a"; [[-.07, -.05], [.07, -.05], [-.03, -.1], [.03, -.1]].forEach(([a, b]) => { elipse(cx, s * a, s * b, s * .025, s * .025); cx.fill(); });
  } else if (tipo === "caixa") { // caixa sorpresa con mola e caveira
    cx.fillStyle = grad(cx, -s * .3, 0, s * .3, 0, [[0, "#5b2a86"], [1, "#3a1660"]]); cx.fillRect(-s * .28, 0, s * .56, s * .4);
    cx.fillStyle = "#f2c14e"; cx.fillRect(-s * .28, s * .16, s * .56, s * .06);
    cx.strokeStyle = "#c9c9d6"; cx.lineWidth = s * .04; cx.beginPath(); for (let k = 0; k < 6; k++) cx.lineTo((k % 2 ? 1 : -1) * s * .1, -k * s * .07); cx.stroke();
    elipse(cx, 0, -s * .5, s * .2, s * .19); cx.fillStyle = "#f6f0e2"; cx.fill(); contorno(cx, 2);
    cx.fillStyle = "#1a1016"; elipse(cx, -s * .07, -s * .52, s * .05, s * .06); cx.fill(); elipse(cx, s * .07, -s * .52, s * .05, s * .06); cx.fill();
    cx.fillRect(-s * .06, -s * .4, s * .02, s * .05); cx.fillRect(-s * .01, -s * .4, s * .02, s * .05); cx.fillRect(s * .04, -s * .4, s * .02, s * .05);
  } else if (tipo === "rata") {
    cx.strokeStyle = "#c98a8a"; cx.lineWidth = s * .04; cx.beginPath(); cx.moveTo(-s * .28, s * .05); cx.quadraticCurveTo(-s * .5, s * .2, -s * .45, -s * .1); cx.stroke();
    elipse(cx, 0, s * .05, s * .3, s * .17); cx.fillStyle = grad(cx, 0, -s * .1, 0, s * .2, [[0, "#8a8a9a"], [1, "#4a4a5a"]]); cx.fill();
    elipse(cx, s * .3, -s * .02, s * .14, s * .1, -.3); cx.fill();
    cx.fillStyle = "#e0a0a8"; elipse(cx, s * .22, -s * .13, s * .07, s * .07); cx.fill(); elipse(cx, s * .43, -s * .02, s * .025, s * .025); cx.fill();
    cx.fillStyle = "#ff3a4a"; elipse(cx, s * .33, -s * .05, s * .022, s * .022); cx.fill();
    cx.fillStyle = "#fff"; cx.fillRect(s * .38, s * .04, s * .02, s * .04); cx.fillRect(s * .41, s * .04, s * .02, s * .04);
  } else if (tipo === "cucaracha") {
    cx.strokeStyle = "#3a1a0e"; cx.lineWidth = s * .03;
    for (let k = 0; k < 3; k++) [-1, 1].forEach(d => { cx.beginPath(); cx.moveTo(-s * .1 + k * s * .1, 0); cx.lineTo(-s * .15 + k * s * .12 + Math.sin(t * 20 + k) * s * .03, d * s * .25); cx.stroke(); });
    cx.beginPath(); cx.moveTo(s * .25, -s * .03); cx.quadraticCurveTo(s * .45, -s * .2, s * .55, -s * .3); cx.moveTo(s * .25, s * .03); cx.quadraticCurveTo(s * .45, s * .2, s * .55, s * .3); cx.stroke();
    elipse(cx, 0, 0, s * .28, s * .16); cx.fillStyle = grad(cx, 0, -s * .16, 0, s * .16, [[0, "#a0582a"], [1, "#4a200e"]]); cx.fill();
    cx.strokeStyle = "rgba(0,0,0,.4)"; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(-s * .28, 0); cx.lineTo(s * .2, 0); cx.stroke();
    cx.fillStyle = "rgba(255,255,255,.35)"; elipse(cx, -s * .05, -s * .08, s * .12, s * .03); cx.fill();
  } else if (tipo === "deberes") { // pila de libros e un exame suspenso
    [["#c42a3c", 0], ["#2f6fe0", -1], ["#2f9e6a", -2]].forEach(([c, k]) => { cx.fillStyle = c; cx.fillRect(-s * .32, s * .15 + k * s * .13, s * .64, s * .12); cx.fillStyle = "#f6f0e2"; cx.fillRect(s * .26, s * .17 + k * s * .13, s * .05, s * .08); });
    cx.save(); cx.rotate(-.15); cx.fillStyle = "#fffdf4"; cx.fillRect(-s * .25, -s * .5, s * .45, s * .36);
    cx.strokeStyle = "rgba(80,100,160,.4)"; cx.lineWidth = 1; for (let k = 0; k < 4; k++) { cx.beginPath(); cx.moveTo(-s * .2, -s * .42 + k * s * .07); cx.lineTo(s * .02, -s * .42 + k * s * .07); cx.stroke(); }
    cx.fillStyle = "#e0313d"; cx.font = `${s * .26}px Lilita`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("0", s * .11, -s * .32); cx.restore();
  } else if (tipo === "brocoli") {
    cx.fillStyle = "#8fb04a"; cx.fillRect(-s * .07, 0, s * .14, s * .35);
    [[-.18, -.1, .17], [.18, -.1, .17], [0, -.22, .2], [-.08, -.02, .14], [.1, -.02, .14]].forEach(([a, b, r]) => { elipse(cx, s * a, s * b, s * r, s * r); cx.fillStyle = grad(cx, s * a, s * (b - r), s * a, s * (b + r), [[0, "#5ac05a"], [1, "#2a7a3a"]]); cx.fill(); });
    cx.fillStyle = "rgba(255,255,255,.25)"; elipse(cx, -s * .05, -s * .3, s * .06, s * .04); cx.fill();
  } else if (tipo === "billetes") {
    [2, 1, 0].forEach(k => { cx.save(); cx.rotate((k - 1) * .25); cx.fillStyle = k ? "#5aa06a" : "#7cc08a"; cx.fillRect(-s * .38, -s * .18, s * .76, s * .36); cx.strokeStyle = "#2a6a3a"; cx.lineWidth = 1.5; cx.strokeRect(-s * .33, -s * .13, s * .66, s * .26); cx.restore(); });
    elipse(cx, 0, 0, s * .1, s * .1); cx.fillStyle = "#2a6a3a"; cx.fill(); cx.fillStyle = "#e8f8e0"; cx.font = `${s * .16}px Lilita`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("€", 0, s * .01);
  } else if (tipo === "viaxe") { // billete de avión con palmeira
    cx.fillStyle = "#fff6e0"; cx.beginPath(); cx.roundRect(-s * .4, -s * .2, s * .8, s * .4, s * .05); cx.fill();
    cx.fillStyle = "#2f7fd6"; cx.fillRect(-s * .4, -s * .2, s * .8, s * .1);
    cx.strokeStyle = "rgba(0,0,0,.2)"; cx.setLineDash([3, 3]); cx.beginPath(); cx.moveTo(s * .15, -s * .1); cx.lineTo(s * .15, s * .2); cx.stroke(); cx.setLineDash([]);
    cx.fillStyle = "#6a4a2a"; cx.fillRect(-s * .26, -s * .02, s * .03, s * .18); cx.fillStyle = "#3fb46b"; [-1, 0, 1].forEach(k => { elipse(cx, -s * .245 + k * s * .07, -s * .03, s * .07, s * .025, k * .5); cx.fill(); });
    cx.fillStyle = "#2f7fd6"; cx.beginPath(); cx.moveTo(s * .2, s * .05); cx.lineTo(s * .34, 0); cx.lineTo(s * .2, -s * .02); cx.lineTo(s * .24, s * .02); cx.fill();
  } else if (tipo === "movil") {
    cx.fillStyle = "#1a1a26"; cx.beginPath(); cx.roundRect(-s * .17, -s * .32, s * .34, s * .64, s * .06); cx.fill();
    cx.fillStyle = grad(cx, 0, -s * .28, 0, s * .28, [[0, "#b67bff"], [1, "#5ad0ff"]]); cx.beginPath(); cx.roundRect(-s * .14, -s * .28, s * .28, s * .56, s * .04); cx.fill();
    cx.fillStyle = "rgba(255,255,255,.35)"; cx.beginPath(); cx.moveTo(-s * .14, -s * .28); cx.lineTo(s * .05, -s * .28); cx.lineTo(-s * .14, s * .05); cx.fill();
  } else if (tipo === "oso") { // peluche
    cx.fillStyle = "#c98a4a"; [-1, 1].forEach(k => { elipse(cx, k * s * .22, -s * .28, s * .11, s * .11); cx.fill(); });
    elipse(cx, 0, s * .18, s * .26, s * .24); cx.fill(); elipse(cx, 0, -s * .1, s * .26, s * .24); cx.fillStyle = grad(cx, 0, -s * .3, 0, s * .1, [[0, "#e0a868"], [1, "#b07438"]]); cx.fill();
    cx.fillStyle = "#f2d8b0"; elipse(cx, 0, -s * .03, s * .11, s * .08); cx.fill();
    cx.fillStyle = "#2a1a10"; elipse(cx, -s * .09, -s * .14, s * .03, s * .035); cx.fill(); elipse(cx, s * .09, -s * .14, s * .03, s * .035); cx.fill(); elipse(cx, 0, -s * .06, s * .035, s * .025); cx.fill();
    cx.fillStyle = "#e0313d"; cx.beginPath(); cx.moveTo(-s * .12, s * .06); cx.lineTo(0, s * .12); cx.lineTo(s * .12, s * .06); cx.lineTo(0, s * .02); cx.fill();
  } else if (tipo === "balon") {
    elipse(cx, 0, 0, s * .3, s * .3); cx.fillStyle = grad(cx, -s * .2, -s * .2, s * .3, s * .3, [[0, "#fff"], [1, "#c9cbe0"]]); cx.fill(); contorno(cx, 2);
    cx.fillStyle = "#1a1016"; cx.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - Math.PI / 2; cx.lineTo(Math.cos(a) * s * .11, Math.sin(a) * s * .11); } cx.fill();
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - Math.PI / 2; cx.beginPath(); cx.arc(Math.cos(a) * s * .27, Math.sin(a) * s * .27, s * .07, 0, TAU); cx.fill(); }
  } else if (tipo === "consola") {
    cx.fillStyle = grad(cx, 0, -s * .2, 0, s * .2, [[0, "#5ad0ff"], [1, "#2a7fd6"]]); cx.beginPath(); cx.roundRect(-s * .38, -s * .2, s * .76, s * .4, s * .16); cx.fill();
    cx.fillStyle = "#14162a"; cx.fillRect(-s * .17, -s * .13, s * .34, s * .24);
    cx.fillStyle = "#9ff3ff"; cx.fillRect(-s * .14, -s * .1, s * .28, s * .18);
    cx.fillStyle = "#1a1016"; cx.fillRect(-s * .31, -s * .03, s * .1, s * .03); cx.fillRect(-s * .275, -s * .065, s * .03, s * .1);
    cx.fillStyle = "#ff5a6e"; elipse(cx, s * .27, -s * .04, s * .03, s * .03); cx.fill(); cx.fillStyle = "#ffd34a"; elipse(cx, s * .23, s * .03, s * .03, s * .03); cx.fill();
  } else { // foguete de xoguete
    cx.rotate(-.6);
    cx.fillStyle = grad(cx, -s * .1, 0, s * .1, 0, [[0, "#fff"], [1, "#b9c0dd"]]); cx.beginPath(); cx.moveTo(0, -s * .4); cx.quadraticCurveTo(s * .15, -s * .2, s * .12, s * .2); cx.lineTo(-s * .12, s * .2); cx.quadraticCurveTo(-s * .15, -s * .2, 0, -s * .4); cx.fill();
    cx.fillStyle = "#e0313d"; cx.beginPath(); cx.moveTo(-s * .12, s * .1); cx.lineTo(-s * .24, s * .3); cx.lineTo(-s * .1, s * .22); cx.fill(); cx.beginPath(); cx.moveTo(s * .12, s * .1); cx.lineTo(s * .24, s * .3); cx.lineTo(s * .1, s * .22); cx.fill();
    cx.fillStyle = "#5ad0ff"; elipse(cx, 0, -s * .12, s * .06, s * .06); cx.fill();
  }
  cx.restore();
}
const XOGUETES_CHUNGOS = ["arana", "rata", "cucaracha", "deberes", "brocoli"], XOGUETES_BOS = ["billetes", "viaxe", "consola", "oso", "movil"];

// ============================================================
// MÁIS OBSTÁCULOS
// ============================================================
function morcego(cx, x, y, s, t) {
  const a = Math.sin(t * 16);
  cx.save(); cx.translate(x, y);
  cx.fillStyle = "#2a1a3a";
  [-1, 1].forEach(d => { cx.beginPath(); cx.moveTo(d * s * .08, 0); cx.quadraticCurveTo(d * s * .3, -s * .35 * a - s * .1, d * s * .55, -s * .1 * a); cx.lineTo(d * s * .45, s * .05); cx.lineTo(d * s * .35, -s * .02); cx.lineTo(d * s * .25, s * .08); cx.lineTo(d * s * .15, s * .02); cx.closePath(); cx.fill(); });
  elipse(cx, 0, 0, s * .12, s * .15); cx.fillStyle = grad(cx, 0, -s * .15, 0, s * .15, [[0, "#5a3a6a"], [1, "#1a0e24"]]); cx.fill();
  cx.fillStyle = "#2a1a3a"; cx.beginPath(); cx.moveTo(-s * .1, -s * .1); cx.lineTo(-s * .07, -s * .24); cx.lineTo(-s * .02, -s * .12); cx.moveTo(s * .1, -s * .1); cx.lineTo(s * .07, -s * .24); cx.lineTo(s * .02, -s * .12); cx.fill();
  cx.fillStyle = "#ffd34a"; elipse(cx, -s * .045, -s * .04, s * .025, s * .02); cx.fill(); elipse(cx, s * .045, -s * .04, s * .025, s * .02); cx.fill();
  cx.restore();
}
function papaventos(cx, x, y, s, t, cor = "#e0313d") {
  cx.save(); cx.translate(x, y); cx.rotate(Math.sin(t * 2) * .25);
  cx.strokeStyle = "rgba(240,230,210,.6)"; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(0, s * .45); for (let k = 1; k < 8; k++) cx.lineTo(Math.sin(t * 4 + k) * s * .1, s * .45 + k * s * .14); cx.stroke();
  for (let k = 1; k < 5; k++) { cx.fillStyle = k % 2 ? "#ffd34a" : cor; cx.save(); cx.translate(Math.sin(t * 4 + k * 2) * s * .1, s * .45 + k * s * .26); cx.rotate(.6); cx.fillRect(-s * .05, -s * .02, s * .1, s * .04); cx.restore(); }
  cx.beginPath(); cx.moveTo(0, -s * .5); cx.lineTo(s * .35, 0); cx.lineTo(0, s * .45); cx.lineTo(-s * .35, 0); cx.closePath();
  cx.fillStyle = cor; cx.fill(); cx.save(); cx.clip(); cx.fillStyle = "rgba(255,255,255,.35)"; cx.fillRect(0, -s * .5, s * .4, s * .5); cx.fillRect(-s * .4, 0, s * .4, s * .5); cx.restore(); contorno(cx, 2);
  cx.strokeStyle = "rgba(60,30,20,.5)"; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(0, -s * .5); cx.lineTo(0, s * .45); cx.moveTo(-s * .35, 0); cx.lineTo(s * .35, 0); cx.stroke();
  cx.restore();
}
function paraugas(cx, x, y, s, t, cor = "#2f9e6a") {
  cx.save(); cx.translate(x, y); cx.rotate(t * 3);
  cx.beginPath(); cx.moveTo(-s * .45, 0); cx.quadraticCurveTo(-s * .4, -s * .4, 0, -s * .42); cx.quadraticCurveTo(s * .4, -s * .4, s * .45, 0);
  for (let k = 3; k >= 0; k--) cx.quadraticCurveTo(-s * .45 + (k + .5) * s * .225, -s * .1, -s * .45 + k * s * .225, 0);
  cx.closePath(); cx.fillStyle = grad(cx, 0, -s * .4, 0, 0, [[0, aclara(cor, .3)], [1, aclara(cor, -.3)]]); cx.fill(); contorno(cx, 2);
  cx.strokeStyle = "#4a3020"; cx.lineWidth = s * .05; cx.beginPath(); cx.moveTo(0, -s * .42); cx.lineTo(0, s * .3); cx.arc(-s * .08, s * .3, s * .08, 0, Math.PI); cx.stroke();
  cx.restore();
}
function avioneta(cx, x, y, s, t, texto = "") {
  cx.save(); cx.translate(x, y);
  // pancarta
  cx.strokeStyle = "rgba(220,210,190,.7)"; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(s * .5, 0); cx.lineTo(s * .9, 0); cx.stroke();
  cx.save(); cx.translate(s * .9, -s * .14); const lw = s * 2.4;
  cx.beginPath(); cx.moveTo(0, 0); for (let k = 0; k <= 10; k++) cx.lineTo(k / 10 * lw, Math.sin(t * 6 + k * .7) * s * .04); for (let k = 10; k >= 0; k--) cx.lineTo(k / 10 * lw, s * .28 + Math.sin(t * 6 + k * .7) * s * .04); cx.closePath();
  cx.fillStyle = "#fff6e0"; cx.fill(); cx.fillStyle = "#c42a3c"; cx.font = `${s * .2}px Lilita`; cx.textBaseline = "middle"; cx.fillText(texto, s * .1, s * .15); cx.restore();
  // avión
  cx.fillStyle = grad(cx, 0, -s * .15, 0, s * .15, [[0, "#ffe08a"], [1, "#e0a030"]]); cx.beginPath(); cx.moveTo(-s * .5, 0); cx.quadraticCurveTo(-s * .4, -s * .14, 0, -s * .13); cx.lineTo(s * .5, -s * .05); cx.lineTo(s * .5, s * .06); cx.lineTo(0, s * .12); cx.quadraticCurveTo(-s * .4, s * .12, -s * .5, 0); cx.fill(); contorno(cx, 2);
  cx.fillStyle = "#c42a3c"; cx.beginPath(); cx.moveTo(-s * .05, 0); cx.lineTo(s * .15, -s * .4); cx.lineTo(s * .28, -s * .4); cx.lineTo(s * .18, 0); cx.fill(); cx.beginPath(); cx.moveTo(s * .38, -s * .04); cx.lineTo(s * .48, -s * .26); cx.lineTo(s * .55, -s * .26); cx.lineTo(s * .5, -s * .02); cx.fill();
  cx.fillStyle = "#9ff3ff"; elipse(cx, -s * .22, -s * .06, s * .08, s * .05); cx.fill();
  cx.fillStyle = "rgba(200,210,255,.5)"; elipse(cx, -s * .52, 0, s * .03, s * .22 * Math.abs(Math.sin(t * 40))); cx.fill();
  cx.restore();
}
function farol(cx, x, y, s, t) {
  cx.save(); cx.translate(x, y);
  cx.save(); cx.globalCompositeOperation = "lighter"; cx.fillStyle = rgrad(cx, 0, 0, 0, s * .9, [[0, "rgba(255,170,70,.45)"], [1, "rgba(255,170,70,0)"]]); cx.fillRect(-s, -s, s * 2, s * 2); cx.restore();
  cx.beginPath(); cx.moveTo(-s * .22, -s * .32); cx.quadraticCurveTo(-s * .34, 0, -s * .2, s * .3); cx.lineTo(s * .2, s * .3); cx.quadraticCurveTo(s * .34, 0, s * .22, -s * .32); cx.closePath();
  cx.fillStyle = grad(cx, 0, -s * .3, 0, s * .3, [[0, "#ff9a3a"], [.6, "#ffcf6a"], [1, "#fff0b0"]]); cx.fill();
  cx.strokeStyle = "rgba(180,80,20,.35)"; cx.lineWidth = 1; for (let k = -1; k <= 1; k++) { cx.beginPath(); cx.moveTo(k * s * .1, -s * .32); cx.quadraticCurveTo(k * s * .15, 0, k * s * .1, s * .3); cx.stroke(); }
  cx.fillStyle = "#fff"; elipse(cx, 0, s * .24, s * .06 + Math.sin(t * 20) * s * .01, s * .04); cx.fill();
  cx.restore();
}
function bolsa(cx, x, y, s, t) {
  cx.save(); cx.translate(x, y); cx.rotate(Math.sin(t * 2.5) * .5);
  cx.beginPath(); cx.moveTo(-s * .3, -s * .2); cx.quadraticCurveTo(-s * .35 + Math.sin(t * 5) * s * .05, s * .3, 0, s * .32); cx.quadraticCurveTo(s * .35, s * .3, s * .3 + Math.sin(t * 4) * s * .05, -s * .2); cx.lineTo(s * .2, -s * .2); cx.quadraticCurveTo(s * .15, -s * .42, s * .08, -s * .2); cx.lineTo(-s * .08, -s * .2); cx.quadraticCurveTo(-s * .15, -s * .42, -s * .2, -s * .2); cx.closePath();
  cx.fillStyle = "rgba(235,240,255,.75)"; cx.fill(); contorno(cx, 1.5);
  cx.strokeStyle = "rgba(180,190,230,.6)"; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(-s * .15, -s * .1); cx.quadraticCurveTo(-s * .1, s * .1, -s * .18, s * .25); cx.moveTo(s * .1, -s * .1); cx.quadraticCurveTo(s * .15, s * .1, s * .1, s * .25); cx.stroke();
  cx.restore();
}
function ovni(cx, x, y, s, t) {
  cx.save(); cx.translate(x, y + Math.sin(t * 3) * s * .05);
  cx.save(); cx.globalCompositeOperation = "lighter"; cx.fillStyle = grad(cx, 0, 0, 0, s * .9, [[0, "rgba(140,255,170,.3)"], [1, "rgba(140,255,170,0)"]]); cx.beginPath(); cx.moveTo(-s * .2, s * .1); cx.lineTo(-s * .45, s * .9); cx.lineTo(s * .45, s * .9); cx.lineTo(s * .2, s * .1); cx.fill(); cx.restore();
  elipse(cx, 0, -s * .1, s * .2, s * .17); cx.fillStyle = "rgba(160,240,255,.6)"; cx.fill();
  elipse(cx, 0, 0, s * .55, s * .15); cx.fillStyle = grad(cx, 0, -s * .15, 0, s * .15, [[0, "#d8dcf0"], [1, "#6a7094"]]); cx.fill(); contorno(cx, 2);
  for (let k = 0; k < 5; k++) { cx.fillStyle = (Math.floor(t * 6) + k) % 2 ? "#ffd34a" : "#ff5a6e"; elipse(cx, -s * .36 + k * s * .18, s * .03, s * .035, s * .03); cx.fill(); }
  cx.restore();
}
function bolaNeve(cx, x, y, s, t) {
  elipse(cx, x, y, s * .22, s * .22); cx.fillStyle = grad(cx, x - s * .2, y - s * .2, x + s * .2, y + s * .2, [[0, "#ffffff"], [1, "#a9b6e8"]]); cx.fill(); contorno(cx, 1.5);
  cx.fillStyle = "rgba(255,255,255,.8)"; elipse(cx, x - s * .07, y - s * .08, s * .05, s * .035); cx.fill();
}

// ============================================================
// ARQUITECTURA DISTINTA SEGUNDO O LUGAR
// ============================================================
// devolve xeometría común (para debuxar e para saber onde está a boca da cheminea)
function xeoCasa(c, x, base, esc) {
  const w = c.w * esc, h = c.h * esc, top = base - h, a = c.arq || "galega";
  if (a === "chale" || a === "bloque" || a === "torre" || a === "nave") {
    const chx = x + w * c.chX, chy = top - (a === "nave" ? 10 * esc : 0);
    return { w, h, top, cumio: top, chx, chy, boca: chy - (a === "nave" ? 46 : a === "torre" ? 20 : 24) * esc };
  }
  const k = a === "alpina" ? .45 : a === "porto" ? .38 : c.rico ? .22 : .3, cumio = top - w * k;
  const chx = x + w * c.chX, chy = cumio + (top - cumio) * Math.abs(c.chX - .5) * 2;
  return { w, h, top, cumio, chx, chy, boca: chy - 30 * esc };
}
function casaArq(cx, c, x, base, esc, m, t) {
  const a = c.arq || "galega";
  if (a === "galega") { casa(cx, c, x, base, esc, m, t); return; }
  const g = xeoCasa(c, x, base, esc), { w, h, top } = g, r = rnd(c.seed);
  const fiestras = (cols, filas, x0, y0, fw, fh, gx, gy, prob) => { for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) { const on = r() < prob || (c.entregada && r() < .5); cx.fillStyle = on ? (c.rico ? "#ffd27a" : "#ffc65a") : "rgba(120,130,200,.25)"; cx.fillRect(x0 + i * gx, y0 + j * gy, fw, fh); } };
  if (a === "chale") { // moderno: tellado plano, cristaleiras, piscina iluminada
    cx.fillStyle = grad(cx, x, 0, x + w, 0, [[0, "#3a3456"], [1, "#2a2444"]]); cx.fillRect(x, top, w, h + 40);
    cx.fillStyle = "#ffd890"; cx.globalAlpha = .9; cx.fillRect(x + w * .08, top + h * .2, w * .55, h * .35); cx.globalAlpha = 1;
    cx.fillStyle = "rgba(40,30,60,.7)"; for (let k = 1; k < 4; k++) cx.fillRect(x + w * .08 + k * w * .55 / 4, top + h * .2, 2, h * .35);
    cx.fillStyle = "#1e1a34"; cx.fillRect(x - 6 * esc, top - 8 * esc, w * .75, 10 * esc); cx.fillRect(x + w * .5, top - 30 * esc, w * .5 + 6 * esc, 32 * esc);
    cx.fillStyle = m.neve; cx.fillRect(x - 6 * esc, top - 11 * esc, w * .75, 4 * esc); cx.fillRect(x + w * .5, top - 33 * esc, w * .5 + 6 * esc, 4 * esc);
    cx.fillStyle = rgrad(cx, x + w * .8, base - 8 * esc, 2, 50 * esc, [[0, "rgba(90,220,255,.55)"], [1, "rgba(90,220,255,0)"]]); cx.fillRect(x + w * .5, base - 50 * esc, w * .6, 50 * esc);
  } else if (a === "bloque") { // bloque de vivendas con balcóns e antenas
    cx.fillStyle = grad(cx, x, 0, x + w, 0, [[0, aclara(m.preto, .1)], [1, m.preto]]); cx.fillRect(x, top, w, h + 40);
    const cols = Math.max(3, Math.floor(w / (22 * esc))), gx = w / cols;
    fiestras(cols, Math.floor(h / (26 * esc)), x + gx * .25, top + 12 * esc, gx * .5, 13 * esc, gx, 26 * esc, .35);
    cx.fillStyle = "rgba(0,0,0,.25)"; for (let j = 0; j * 26 * esc < h; j++) cx.fillRect(x, top + 28 * esc + j * 26 * esc, w, 3 * esc);
    cx.fillStyle = m.neve; cx.fillRect(x - 3 * esc, top - 4 * esc, w + 6 * esc, 5 * esc);
    cx.strokeStyle = "#8a8aa8"; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(x + w * .2, top); cx.lineTo(x + w * .2, top - 22 * esc); cx.moveTo(x + w * .12, top - 16 * esc); cx.lineTo(x + w * .28, top - 16 * esc); cx.moveTo(x + w * .14, top - 10 * esc); cx.lineTo(x + w * .26, top - 10 * esc); cx.stroke();
  } else if (a === "torre") { // rañaceos de cristal
    cx.fillStyle = grad(cx, x, 0, x + w, 0, [[0, "#2a3c6a"], [.5, "#1a2850"], [1, "#101a38"]]); cx.fillRect(x, top, w, h + 40);
    const cols = Math.max(3, Math.floor(w / (14 * esc))), gx = w / cols;
    fiestras(cols, Math.floor(h / (12 * esc)), x + gx * .15, top + 8 * esc, gx * .7, 7 * esc, gx, 12 * esc, .28);
    cx.fillStyle = "rgba(255,255,255,.06)"; cx.beginPath(); cx.moveTo(x, top); cx.lineTo(x + w * .4, top); cx.lineTo(x, top + h * .6); cx.fill();
    cx.fillStyle = "#3a3a5a"; cx.fillRect(x + w * .45, top - 30 * esc, 3 * esc, 30 * esc);
    cx.fillStyle = Math.floor(t * 2) % 2 ? "#ff3a4a" : "#5a1a20"; elipse(cx, x + w * .45 + 1.5 * esc, top - 31 * esc, 3 * esc, 3 * esc); cx.fill();
  } else if (a === "nave") { // nave industrial con tellado en serra
    cx.fillStyle = grad(cx, x, 0, x + w, 0, [[0, "#3a3e52"], [1, "#2a2d3e"]]); cx.fillRect(x, top, w, h + 40);
    const n = Math.max(2, Math.floor(w / (40 * esc))), dw = w / n;
    cx.fillStyle = "#4a4e66"; for (let k = 0; k < n; k++) { cx.beginPath(); cx.moveTo(x + k * dw, top); cx.lineTo(x + k * dw, top - 22 * esc); cx.lineTo(x + (k + 1) * dw, top); cx.closePath(); cx.fill(); cx.fillStyle = "#ffcf6a"; cx.globalAlpha = .5; cx.fillRect(x + k * dw + 1, top - 20 * esc, 3 * esc, 18 * esc); cx.globalAlpha = 1; cx.fillStyle = "#4a4e66"; }
    cx.fillStyle = "#2a2d3e"; for (let k = 0; k < 3; k++) cx.fillRect(x + w * (.15 + k * .3), top + h * .45, w * .18, h * .55);
  } else if (a === "porto") { // casas mariñeiras estreitas e de cores
    const cores = ["#c94f5a", "#4a8cc0", "#e0b040", "#3fa070", "#e07a40"], cor = cores[Math.floor(r() * cores.length)];
    cx.fillStyle = grad(cx, x, 0, x + w, 0, [[0, aclara(cor, -.35)], [1, aclara(cor, -.55)]]); cx.fillRect(x, top, w, h + 40);
    fiestras(2, Math.floor(h / (30 * esc)), x + w * .18, top + 14 * esc, w * .22, 16 * esc, w * .42, 30 * esc, .45);
    cx.fillStyle = "rgba(255,255,255,.18)"; cx.fillRect(x, top + 34 * esc, w, 4 * esc);
    cx.beginPath(); cx.moveTo(x - 5 * esc, top + 2); cx.lineTo(x + w * .5, g.cumio); cx.lineTo(x + w + 5 * esc, top + 2); cx.closePath(); cx.fillStyle = m.tella; cx.fill();
    cx.beginPath(); cx.moveTo(x - 5 * esc, top + 2); cx.lineTo(x + w * .5, g.cumio); cx.lineTo(x + w + 5 * esc, top + 2); cx.lineTo(x + w * .5, g.cumio + 10 * esc); cx.closePath(); cx.fillStyle = m.neve; cx.fill();
  } else if (a === "alpina") { // chalé de madeira con moita neve
    cx.fillStyle = grad(cx, x, 0, x + w, 0, [[0, "#6a4026"], [1, "#4a2a18"]]); cx.fillRect(x, top, w, h + 40);
    cx.strokeStyle = "rgba(0,0,0,.25)"; cx.lineWidth = 1; for (let yy = top + 8 * esc; yy < base; yy += 8 * esc) { cx.beginPath(); cx.moveTo(x, yy); cx.lineTo(x + w, yy); cx.stroke(); }
    fiestras(2, 1, x + w * .2, top + 18 * esc, w * .2, 20 * esc, w * .4, 0, .7);
    cx.beginPath(); cx.moveTo(x - 10 * esc, top + 4); cx.lineTo(x + w * .5, g.cumio); cx.lineTo(x + w + 10 * esc, top + 4); cx.closePath(); cx.fillStyle = "#3a2418"; cx.fill();
    cx.beginPath(); cx.moveTo(x - 12 * esc, top + 4); cx.lineTo(x + w * .5, g.cumio - 6 * esc); cx.lineTo(x + w + 12 * esc, top + 4); cx.lineTo(x + w * .5, g.cumio + 16 * esc); cx.closePath(); cx.fillStyle = m.neve; cx.fill();
  }
  // cheminea / respiradoiro (sempre hai onde lanzar)
  cx.fillStyle = a === "nave" ? "#5a5e76" : c.rico ? "#8a6a5a" : m.pedra;
  const ch = a === "nave" ? 46 : a === "torre" ? 20 : 26;
  cx.fillRect(g.chx - 8 * esc, g.boca, 16 * esc, (g.chy - g.boca) + 4 * esc);
  cx.fillStyle = m.neve; cx.fillRect(g.chx - 11 * esc, g.boca - 3 * esc, 22 * esc, 5 * esc);
  c.bocaX = g.chx; c.bocaY = g.boca;
  for (let i = 0; i < 4; i++) { const fase = (t * .5 + i * .25 + c.seed * .13) % 1; cx.globalAlpha = .25 * (1 - fase); cx.fillStyle = c.fume || "#c9cdf0"; elipse(cx, g.chx - fase * 30 * esc, g.boca - 4 * esc - fase * 50 * esc, (5 + fase * 14) * esc, (4 + fase * 10) * esc); cx.fill(); }
  cx.globalAlpha = 1;
}

// ============================================================
// XEFES (cada uns minutos) e os seus proxectís
// ============================================================
function xefe(cx, x, y, s, t, tipo, dano = 0) {
  cx.save(); cx.translate(x, y);
  if (dano > 0) cx.translate((Math.random() - .5) * s * .1 * dano, (Math.random() - .5) * s * .1 * dano);
  if (tipo === "heli") { // helicóptero de reparto
    cx.fillStyle = "rgba(200,210,255,.3)"; elipse(cx, 0, -s * .72, s * 1.5, s * .08); cx.fill();
    cx.strokeStyle = "rgba(255,255,255,.7)"; cx.lineWidth = 2; const k = Math.sin(t * 50) * s * 1.4; cx.beginPath(); cx.moveTo(-k, -s * .72); cx.lineTo(k, -s * .72); cx.stroke();
    cx.fillStyle = "#3a3a52"; cx.fillRect(-s * .04, -s * .72, s * .08, s * .2);
    cx.fillStyle = grad(cx, 0, -s * .2, 0, s * .4, [[0, "#ffd34a"], [1, "#c0842f"]]); cx.beginPath(); cx.moveTo(s * .3, -s * .1); cx.lineTo(s * 1.5, -s * .02); cx.lineTo(s * 1.55, s * .1); cx.lineTo(s * .3, s * .18); cx.fill();
    cx.fillStyle = "#3a3a52"; cx.beginPath(); cx.moveTo(s * 1.4, -s * .02); cx.lineTo(s * 1.65, -s * .35); cx.lineTo(s * 1.72, -s * .3); cx.lineTo(s * 1.55, s * .08); cx.fill();
    elipse(cx, 0, 0, s * .65, s * .5); cx.fillStyle = grad(cx, 0, -s * .5, 0, s * .5, [[0, "#ffe08a"], [.5, "#f2b13a"], [1, "#b0741e"]]); cx.fill(); contorno(cx, 2);
    cx.beginPath(); cx.moveTo(-s * .6, -s * .05); cx.quadraticCurveTo(-s * .55, -s * .4, -s * .15, -s * .38); cx.lineTo(-s * .1, -s * .02); cx.closePath(); cx.fillStyle = "rgba(140,230,255,.75)"; cx.fill();
    cx.fillStyle = "#14141f"; elipse(cx, -s * .38, -s * .18, s * .07, s * .09); cx.fill(); cx.fillStyle = "#ff3a4a"; elipse(cx, -s * .4, -s * .2, s * .025, s * .025); cx.fill(); // piloto malo
    cx.fillStyle = "#c42a3c"; cx.font = `${s * .2}px Lilita`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("24H", s * .2, s * .1);
    cx.strokeStyle = "#3a3a52"; cx.lineWidth = s * .05; cx.beginPath(); cx.moveTo(-s * .4, s * .5); cx.lineTo(s * .5, s * .5); cx.moveTo(-s * .25, s * .4); cx.lineTo(-s * .25, s * .5); cx.moveTo(s * .3, s * .4); cx.lineTo(s * .3, s * .5); cx.stroke();
  } else if (tipo === "fabrica") { // fábrica de xoguetes voadora con cara de mala
    for (const d of [-1, 1]) { cx.fillStyle = "rgba(200,210,255,.3)"; elipse(cx, d * s * .9, -s * .95, s * .45, s * .06); cx.fill(); cx.fillStyle = "#3a3a52"; cx.fillRect(d * s * .9 - s * .03, -s * .95, s * .06, s * .3); }
    [[-.45, 1.2], [.1, 1.4], [.55, 1.0]].forEach(([a, h], k) => { cx.fillStyle = "#5a5a72"; cx.fillRect(s * a - s * .1, -s * .55 - s * (h - .9), s * .2, s * (h - .3)); for (let j = 0; j < 3; j++) { const f = (t * .7 + j / 3 + k * .2) % 1; cx.globalAlpha = .35 * (1 - f); cx.fillStyle = "#8a7a9a"; elipse(cx, s * a - f * s * .5, -s * (h + .1) - f * s * .8, s * (.1 + f * .25), s * (.08 + f * .2)); cx.fill(); } cx.globalAlpha = 1; });
    cx.fillStyle = grad(cx, -s, 0, s, 0, [[0, "#4a2a6a"], [1, "#2a1444"]]); cx.beginPath(); cx.roundRect(-s, -s * .6, s * 2, s * 1.2, s * .12); cx.fill(); contorno(cx, 2);
    cx.fillStyle = "#1a0e2a"; for (let k = 0; k < 6; k++) { cx.beginPath(); cx.moveTo(-s + k * s * .34, -s * .6); cx.lineTo(-s + k * s * .34 + s * .17, -s * .78); cx.lineTo(-s + (k + 1) * s * .34, -s * .6); cx.fill(); }
    // ollos-fiestra enfadados e boca-porta
    for (const d of [-1, 1]) { cx.fillStyle = "#ffd34a"; cx.beginPath(); cx.moveTo(d * s * .2, -s * .3); cx.lineTo(d * s * .62, -s * .38 + (d > 0 ? 0 : 0)); cx.lineTo(d * s * .62, -s * .1); cx.lineTo(d * s * .2, -s * .1); cx.closePath(); cx.fill(); cx.fillStyle = "#3a1408"; elipse(cx, d * s * .4, -s * .18, s * .06, s * .06); cx.fill(); }
    cx.fillStyle = "#14081e"; cx.beginPath(); cx.roundRect(-s * .4, s * .1, s * .8, s * .38, s * .08); cx.fill();
    cx.fillStyle = "#e8e0d0"; for (let k = 0; k < 6; k++) { cx.beginPath(); cx.moveTo(-s * .38 + k * s * .13, s * .1); cx.lineTo(-s * .32 + k * s * .13, s * .2); cx.lineTo(-s * .26 + k * s * .13, s * .1); cx.fill(); }
    cx.fillStyle = "#f2c14e"; cx.font = `${s * .16}px Lilita`; cx.textAlign = "center"; cx.fillText("NOXO S.A.", 0, s * .58);
  } else { // os tres Reis Magos en camelos voadores
    const camelo = (dx, dy, cor, f) => {
      cx.save(); cx.translate(dx, dy + Math.sin(t * 3 + f) * s * .08);
      const g = Math.sin(t * 7 + f);
      cx.strokeStyle = "#8a6a3a"; cx.lineWidth = s * .07; cx.lineCap = "round";
      [[-.25, 1], [.2, -1]].forEach(([a, d]) => { cx.beginPath(); cx.moveTo(s * a, s * .15); cx.lineTo(s * a + g * d * s * .12, s * .45); cx.stroke(); });
      cx.fillStyle = grad(cx, 0, -s * .3, 0, s * .2, [[0, "#d8a868"], [1, "#9a6a3a"]]);
      elipse(cx, 0, 0, s * .45, s * .22); cx.fill(); elipse(cx, -s * .1, -s * .2, s * .17, s * .14); cx.fill(); elipse(cx, s * .18, -s * .18, s * .14, s * .12); cx.fill();
      cx.beginPath(); cx.moveTo(-s * .35, -s * .05); cx.quadraticCurveTo(-s * .55, -s * .2, -s * .52, -s * .45); cx.lineTo(-s * .42, -s * .45); cx.quadraticCurveTo(-s * .45, -s * .2, -s * .28, -s * .1); cx.fill();
      elipse(cx, -s * .58, -s * .48, s * .13, s * .08); cx.fill(); cx.fillStyle = "#2a1a10"; elipse(cx, -s * .6, -s * .5, s * .02, s * .02); cx.fill();
      cx.fillStyle = cor; cx.beginPath(); cx.moveTo(-s * .2, -s * .3); cx.lineTo(s * .25, -s * .3); cx.lineTo(s * .15, -s * .75); cx.lineTo(-s * .1, -s * .75); cx.closePath(); cx.fill(); contorno(cx, 1.5); // manto
      elipse(cx, s * .02, -s * .85, s * .11, s * .12); cx.fillStyle = "#e8b890"; cx.fill();
      cx.fillStyle = "#f2c14e"; cx.beginPath(); cx.moveTo(-s * .1, -s * .93); for (let k = 0; k < 5; k++) cx.lineTo(-s * .1 + k * s * .05, -s * (k % 2 ? .98 : 1.08)); cx.lineTo(s * .13, -s * .93); cx.closePath(); cx.fill(); // coroa
      cx.fillStyle = "#1a1016"; elipse(cx, -s * .02, -s * .86, s * .015, s * .02); cx.fill();
      cx.restore();
    };
    camelo(-s * .9, s * .3, "#c42a3c", 0); camelo(0, -s * .3, "#2f9e6a", 1.5); camelo(s * .9, s * .35, "#2f6fe0", 3);
  }
  cx.restore();
}
function proxectil(cx, x, y, s, t, tipo) {
  if (tipo === "paquete") { cx.save(); cx.translate(x, y); cx.rotate(t * 3); cx.fillStyle = grad(cx, -s * .2, -s * .2, s * .2, s * .2, [[0, "#d8a868"], [1, "#9a6a3a"]]); cx.fillRect(-s * .2, -s * .16, s * .4, s * .32); cx.fillStyle = "#c9a040"; cx.fillRect(-s * .2, -s * .03, s * .4, s * .06); cx.restore(); }
  else if (tipo === "ouro") { elipse(cx, x, y, s * .16, s * .16); cx.fillStyle = grad(cx, x - s * .16, y - s * .16, x + s * .16, y + s * .16, [[0, "#fff0a0"], [1, "#c0842f"]]); cx.fill(); cx.fillStyle = "#a06a1e"; cx.font = `${s * .18}px Lilita`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("€", x, y + 1); }
  else xoguete(cx, x, y, s * .5, tipo, t * 4, t);
}
// iconas das melloras
function iconaMellora(cx, x, y, s, id, t = 0) {
  cx.save(); cx.translate(x, y);
  const m0 = ARTE.mel; ARTE.mel = { [id]: true };
  if (id === "renoExtra" || id === "cascabeis") reno(cx, 0, s * .1, s * .9, t, 0);
  else if (id === "turbo") { cx.fillStyle = rgrad(cx, 0, 0, 0, s * .5, [[0, "rgba(255,220,90,.9)"], [1, "rgba(255,220,90,0)"]]); cx.fillRect(-s * .5, -s * .5, s, s); cx.fillStyle = "#ffe27a"; elipse(cx, 0, 0, s * .22, s * .22); cx.fill(); }
  else zorra(cx, s * .05, s * .05, s * .62, t, { cor: "#2b1d3e", tipo: "noel" });
  ARTE.mel = m0; cx.restore();
}
