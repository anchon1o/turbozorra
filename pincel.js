// ============================================================
// TURBOZORRA · pincel: motor de pintado con luz e texturas
// Cada peza píntase UNHA vez con todo o detalle nun lenzo aparte, ilumínase
// (bordo frío de lúa arriba-dereita, sombra violeta abaixo-esquerda, rebote cálido das fiestras)
// e gárdase. No xogo só se copian imaxes: máis detalle e máis fluidez.
// ============================================================
const DENS = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
const LUZ = { lua: "rgba(196,220,255,.85)", sombra: "rgba(16,8,44,.62)", calida: "rgba(255,160,84,.5)" };
function lenzo(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
const mestura = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
const alfa = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
const suave = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
function sorte(seed) { const r = rnd((seed * 2654435761) >>> 0); r(); r(); r(); return r; }

// ---------- ruído (nubes, lúa, gran) ----------
const RET = (() => { const r = sorte(91), a = new Float32Array(4096); for (let i = 0; i < 4096; i++) a[i] = r(); return a; })();
function ruido(x, y, per) { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, f = k => k * k * (3 - 2 * k), X = i => ((i % per) + per) % per, q = (i, j) => RET[((X(i) * 37 + (((j % 64) + 64) % 64) * 64) & 4095)], a = f(u), b = f(v);
  return (q(xi, yi) * (1 - a) + q(xi + 1, yi) * a) * (1 - b) + (q(xi, yi + 1) * (1 - a) + q(xi + 1, yi + 1) * a) * b; }
function fbm(x, y, per, oct = 5) { let s = 0, am = .5, t = 0; for (let i = 0; i < oct; i++) { s += ruido(x, y + i * 17, per) * am; t += am; am *= .5; x *= 2; y *= 2; per *= 2; } return s / t; }
const GRAN = (() => { const c = lenzo(128, 128), g = c.getContext("2d"), d = g.createImageData(128, 128), r = sorte(5); for (let i = 0; i < d.data.length; i += 4) { const v = r() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 13; } g.putImageData(d, 0, 0); return c; })();

// ---------- iluminación automática dun lenzo ----------
const TMP = [lenzo(1, 1), lenzo(1, 1)];
function bordo(c, dx, dy, cor, difuso = 1) {
  const w = c.width, h = c.height, t = TMP[0]; t.width = w; t.height = h; const g = t.getContext("2d");
  g.drawImage(c, 0, 0); g.globalCompositeOperation = "destination-out"; g.drawImage(c, dx, dy); g.globalCompositeOperation = "source-in"; g.fillStyle = cor; g.fillRect(0, 0, w, h);
  const cg = c.getContext("2d"); cg.save(); cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalAlpha = 1; cg.globalCompositeOperation = "source-atop";
  if (difuso > 1) { const p = TMP[1]; p.width = Math.max(1, w / difuso); p.height = Math.max(1, h / difuso); p.getContext("2d").drawImage(t, 0, 0, p.width, p.height); cg.imageSmoothingQuality = "high"; cg.drawImage(p, 0, 0, w, h); }
  else cg.drawImage(t, 0, 0);
  cg.restore();
}
function ilumina(c, e, o = {}) {
  bordo(c, e * 5, -e * 5, o.sombra || LUZ.sombra, Math.max(2, e * 2.2));     // sombra ampla abaixo-esquerda
  bordo(c, 0, -e * 2.4, o.calida || LUZ.calida, Math.max(2, e * 1.3));       // rebote cálido desde as rúas
  bordo(c, -e, e, o.lua || LUZ.lua, 1);                                        // fío de lúa
  const g = c.getContext("2d"); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = g.createPattern(GRAN, "repeat"); g.fillRect(0, 0, c.width, c.height); g.restore();
}
function noite(c, cor) { // tingue de noite sen saír da silueta
  const t = TMP[0]; t.width = c.width; t.height = c.height; t.getContext("2d").drawImage(c, 0, 0);
  const g = c.getContext("2d"); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; g.fillStyle = cor; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = "destination-in"; g.drawImage(t, 0, 0); g.restore();
}

// ---------- almacén de imaxes ----------
const SPR = new Map(); let sprPx = 0, sprU = 0;
function sprite(clave, w, h, ox, oy, pinta, luz) {
  let s = SPR.get(clave); if (s) { s.u = ++sprU; return s; }
  const c = lenzo(w * DENS, h * DENS), g = c.getContext("2d"); g.scale(DENS, DENS); g.translate(ox, oy); pinta(g, c); if (luz) ilumina(c, luz * DENS);
  s = { c, w, h, ox, oy, u: ++sprU }; SPR.set(clave, s); sprPx += c.width * c.height;
  if (sprPx > 20e6) for (const [k, v] of [...SPR].sort((a, b) => a[1].u - b[1].u)) { if (sprPx < 14e6 || v === s) break; sprPx -= v.c.width * v.c.height; v.c.width = 0; SPR.delete(k); }
  return s;
}
const pon = (cx, s, x, y) => cx.drawImage(s.c, x - s.ox, y - s.oy, s.w, s.h);
const marca = s => Math.round(s * 4) / 4;
// envolve un debuxo de arte.js: fotogramas gardados + luz. ext = [esq, dta, arriba, abaixo] en unidades s
function envolve(nome, vello, ext, periodo, N, fio = .03) {
  return (cx, x, y, s, t, ...a) => {
    const q = marca(s), i = N > 1 ? ((Math.floor(t / periodo * N) % N) + N) % N : 0;
    const sp = sprite(nome + "|" + q + "|" + i + "|" + a.join(","), (ext[0] + ext[1]) * q, (ext[2] + ext[3]) * q, ext[0] * q, ext[2] * q, g => vello(g, 0, 0, q, i / N * periodo, ...a), Math.max(.7, q * fio));
    pon(cx, sp, x, y);
  };
}
const BRILLO = {}; // halos suaves reutilizables
function brillo(cx, x, y, r, cor, a = 1) {
  let c = BRILLO[cor]; if (!c) { c = BRILLO[cor] = lenzo(96, 96); const g = c.getContext("2d"); g.fillStyle = rgrad(g, 48, 48, 0, 48, [[0, alfa(cor, 1)], [.25, alfa(cor, .55)], [.55, alfa(cor, .16)], [1, alfa(cor, 0)]]); g.fillRect(0, 0, 96, 96); }
  const o = cx.globalCompositeOperation, al = cx.globalAlpha; cx.globalCompositeOperation = "lighter"; cx.globalAlpha = al * a; cx.drawImage(c, x - r, y - r, r * 2, r * 2); cx.globalCompositeOperation = o; cx.globalAlpha = al;
}
// trazo que adelgaza (pernas, cornos, patíns)
function tramo(g, pts, w0, w1, cor) {
  const n = pts.length - 1, L = [], R = [];
  for (let i = 0; i <= n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / n) / 2; L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]); }
  g.fillStyle = cor; g.beginPath(); L.concat(R.reverse()).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
  elipse(g, pts[0][0], pts[0][1], w0 / 2, w0 / 2); g.fill(); elipse(g, pts[n][0], pts[n][1], w1 / 2, w1 / 2); g.fill();
}
const curva = (a, b, c, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });

// ============================================================
// RENO: galope con músculo, manta, xugo, cornos ramificados e pelo
// ============================================================
function renoPinta(g, ph, o) {
  const B = "#6d4e3a", D = "#3a2735", K = "#a47a55", C = "#d9c4a0", r = sorte(12);
  const pata = (x, y, segs, escuro) => { // segs = [ángulo, longo, w0, w1]
    let p = [x, y]; segs.forEach(([a, l, w0, w1], i) => { const q = [p[0] - Math.sin(a) * l, p[1] + Math.cos(a) * l]; tramo(g, [p, q], w0, w1, escuro ? (i ? "#2c1d2a" : D) : i === segs.length - 1 ? mestura(B, D, .45) : B); p = q; if (i === segs.length - 1) { g.save(); g.translate(q[0], q[1]); g.rotate(a); g.fillStyle = "#191019"; g.beginPath(); g.moveTo(-.035, -.01); g.lineTo(.035, -.01); g.lineTo(.055, .075); g.lineTo(-.04, .075); g.closePath(); g.fill(); if (!escuro) { g.fillStyle = C; g.globalAlpha = .7; g.fillRect(-.035, -.035, .07, .025); g.globalAlpha = 1; } g.restore(); } }); };
  const dian = (d, e) => { const s1 = Math.sin(ph + d), c1 = Math.cos(ph + d), a = -.75 - .62 * s1; pata(e ? .36 : .3, .06, [[a, .25, .17, .085], [a + 1.05 + .75 * c1, .25, .08, .055]], e); };
  const tras = (d, e) => { const s1 = Math.sin(ph + d), a = .35 + .6 * s1; pata(e ? -.34 : -.38, .02, [[a - .45, .2, .25, .13], [a + .75, .2, .12, .065], [a + .1 + .3 * s1, .19, .062, .05]], e); };
  dian(.7, true); tras(2.6, true);
  // rabo
  g.fillStyle = C; g.beginPath(); g.moveTo(-.48, -.16); g.quadraticCurveTo(-.66, -.32 - .04 * Math.sin(ph), -.68, -.16); g.quadraticCurveTo(-.62, -.08, -.48, -.08); g.fill();
  // cornos de detrás (na cabeza, máis escuros)
  const corno = (ox, oy, cor, k) => { const m = curva([ox, oy], [ox - .3 * k, oy - .2], [ox - .02, oy - .52 * k], 12); tramo(g, m, .05, .02, cor);
    [[2, .13, -.1], [5, .12, -.13], [8, -.15, -.07], [10, .1, -.1]].forEach(([i, dx, dy]) => tramo(g, curva(m[i], [m[i][0] + dx * .7, m[i][1]], [m[i][0] + dx, m[i][1] + dy], 6), .034, .012, cor)); };
  corno(.62, -.72, "#7d684c", .92);
  // corpo + pescozo nunha soa masa
  const corpo = () => { g.beginPath(); g.moveTo(-.52, -.06); g.bezierCurveTo(-.57, -.25, -.38, -.31, -.18, -.26); g.bezierCurveTo(0, -.22, .13, -.27, .27, -.33); g.bezierCurveTo(.42, -.4, .47, -.56, .55, -.72); g.lineTo(.77, -.55); g.bezierCurveTo(.69, -.36, .64, -.2, .55, -.02); g.bezierCurveTo(.5, .15, .34, .22, .18, .19); g.bezierCurveTo(.02, .17, -.14, .1, -.28, .12); g.bezierCurveTo(-.44, .17, -.52, .08, -.52, -.06); g.closePath(); };
  corpo(); g.fillStyle = grad(g, .1, -.4, -.05, .2, [[0, K], [.42, B], [1, D]]); g.fill();
  g.save(); corpo(); g.clip();
  g.fillStyle = rgrad(g, -.36, -.08, .02, .26, [[0, alfa(K, .75)], [1, alfa(K, 0)]]); g.fillRect(-.7, -.4, .7, .7); // anca
  g.fillStyle = rgrad(g, .32, -.06, .02, .24, [[0, alfa(K, .7)], [1, alfa(K, 0)]]); g.fillRect(0, -.4, .7, .7);   // ombro
  g.fillStyle = alfa(C, .5); elipse(g, .02, .2, .36, .07, .08); g.fill();
  g.lineCap = "round"; for (let i = 0; i < 150; i++) { const x = -.52 + r() * 1.2, y = -.68 + r() * .9; g.strokeStyle = r() < .5 ? alfa("#d2a878", .3) : alfa("#24141f", .32); g.lineWidth = .009; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - .03, y + .01, x - .055 - r() * .03, y + .035); g.stroke(); }
  g.restore();
  // xuba clara do peito, a mechas
  for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const u = i / 8, x = .745 - u * .2, y = -.5 + u * .5, l = .12 + .06 * Math.sin(i * 2.3) + (k ? 0 : .04); g.fillStyle = k ? mestura(C, "#ffffff", .15) : "#9c8468"; g.beginPath(); g.moveTo(x - .09, y - .03); g.quadraticCurveTo(x + .05, y + .02, x + .01 - .03 * Math.sin(ph + i), y + l); g.quadraticCurveTo(x - .06, y + .06, x - .1, y + .03); g.fill(); }
  // manta con floco dourado
  const cor = o.capa, manta = () => { g.beginPath(); g.moveTo(-.36, -.3); g.quadraticCurveTo(-.08, -.25, .19, -.31); g.quadraticCurveTo(.235, -.1, .2, .09); g.quadraticCurveTo(-.05, .03, -.31, .06); g.quadraticCurveTo(-.375, -.12, -.36, -.3); g.closePath(); };
  manta(); g.fillStyle = grad(g, 0, -.3, 0, .1, [[0, aclara(cor, .28)], [.5, cor], [1, aclara(cor, -.5)]]); g.fill();
  g.save(); manta(); g.clip(); g.strokeStyle = P.ouro; g.lineWidth = .03; manta(); g.stroke(); g.lineWidth = .009; g.globalAlpha = .75; for (let i = -4; i < 7; i++) { g.beginPath(); g.moveTo(-.4 + i * .09, -.32); g.lineTo(-.18 + i * .09, .1); g.moveTo(-.18 + i * .09, -.32); g.lineTo(-.4 + i * .09, .1); g.stroke(); } g.restore();
  for (let i = 0; i < 12; i++) { const u = i / 11; g.fillStyle = i % 2 ? P.ouro : "#a8742c"; g.fillRect(-.31 + u * .5, .055 + .03 * u - .03 * Math.sin(u * 3.14), .022, .055); }
  // correas e cascabeis
  g.strokeStyle = "#2a1520"; g.lineWidth = .05; g.beginPath(); g.moveTo(.24, -.34); g.quadraticCurveTo(.44, -.1, .4, .17); g.stroke(); g.beginPath(); g.moveTo(.42, -.46); g.quadraticCurveTo(.56, -.26, .71, -.36); g.stroke();
  g.strokeStyle = aclara(cor, .1); g.lineWidth = .028; g.beginPath(); g.moveTo(.24, -.34); g.quadraticCurveTo(.44, -.1, .4, .17); g.stroke(); g.beginPath(); g.moveTo(.42, -.46); g.quadraticCurveTo(.56, -.26, .71, -.36); g.stroke();
  const casc = (x, y, q) => { g.fillStyle = grad(g, x - q, y - q, x + q, y + q, [[0, "#fff3b8"], [.45, "#f2c14e"], [1, "#8a5518"]]); elipse(g, x, y, q, q); g.fill(); g.fillStyle = "#4a2c10"; g.fillRect(x - q * .6, y + q * .15, q * 1.2, q * .22); };
  casc(.35, -.16, .035); casc(.41, .0, .035); casc(.56, -.31, .045); if (o.cascabeis) { casc(.47, -.36, .05); casc(.66, -.34, .05); casc(.4, .12, .05); casc(-.05, .06, .045); }
  dian(0, false); tras(1.9, false);
  // cabeza
  g.save(); g.translate(.69, -.68); g.rotate(.2 + .05 * Math.sin(ph));
  g.fillStyle = D; g.beginPath(); g.moveTo(-.07, -.06); g.quadraticCurveTo(-.28, -.16, -.3, -.02); g.quadraticCurveTo(-.2, .05, -.07, .02); g.fill();
  const cab = () => { g.beginPath(); g.moveTo(-.13, -.03); g.bezierCurveTo(-.1, -.17, .06, -.18, .13, -.11); g.bezierCurveTo(.2, -.06, .27, -.05, .34, -.02); g.bezierCurveTo(.42, .02, .4, .1, .32, .11); g.bezierCurveTo(.22, .13, .14, .1, .04, .14); g.bezierCurveTo(-.09, .16, -.17, .07, -.13, -.03); g.closePath(); };
  cab(); g.fillStyle = grad(g, .05, -.17, .02, .15, [[0, K], [.5, B], [1, D]]); g.fill();
  g.save(); cab(); g.clip(); g.fillStyle = alfa(C, .75); elipse(g, .33, .07, .13, .055, .1); g.fill(); g.fillStyle = alfa(D, .55); g.beginPath(); g.moveTo(.0, -.2); g.quadraticCurveTo(.14, -.06, .32, -.03); g.lineTo(.3, -.08); g.lineTo(.1, -.2); g.fill(); g.restore();
  g.fillStyle = "#140c12"; elipse(g, .365, .015, .045, .038, .3); g.fill(); g.fillStyle = "rgba(255,255,255,.6)"; elipse(g, .365, -.002, .016, .008); g.fill();
  g.strokeStyle = "#1c1018"; g.lineWidth = .012; g.beginPath(); g.moveTo(.37, .065); g.quadraticCurveTo(.28, .095, .2, .065); g.stroke();
  // ollo de mala uva, aceso
  g.fillStyle = "#1b0f16"; g.beginPath(); g.moveTo(-.01, -.075); g.quadraticCurveTo(.07, -.11, .115, -.02); g.quadraticCurveTo(.05, .005, -.01, -.075); g.fill();
  g.fillStyle = o.ollo; g.beginPath(); g.moveTo(.015, -.062); g.lineTo(.1, -.026); g.quadraticCurveTo(.055, -.008, .015, -.062); g.fill(); g.fillStyle = "#fff"; elipse(g, .065, -.036, .01, .01); g.fill();
  // cabezada
  g.strokeStyle = aclara(cor, .15); g.lineWidth = .024; g.beginPath(); g.moveTo(.2, -.075); g.quadraticCurveTo(.23, .02, .2, .11); g.moveTo(.21, .02); g.lineTo(-.09, .03); g.stroke(); casc(.21, .02, .02);
  corno(.0, -.12, "#dcc79a", 1);
  g.fillStyle = K; g.beginPath(); g.moveTo(-.05, -.08); g.quadraticCurveTo(-.24, -.24, -.3, -.12); g.quadraticCurveTo(-.2, -.02, -.05, -.03); g.fill(); g.fillStyle = "#c98f80"; g.beginPath(); g.moveTo(-.09, -.08); g.quadraticCurveTo(-.2, -.17, -.25, -.12); g.quadraticCurveTo(-.17, -.06, -.09, -.06); g.fill();
  g.restore();
}
reno = function (cx, x, y, s, t, fase = 0) {
  const N = 16, ph = t * 9 + fase, i = ((Math.floor(ph / TAU * N) % N) + N) % N, q = marca(s), M = ARTE.mel;
  const sp = sprite(`reno|${q}|${i}|${+!!M.renoExtra}${+!!M.cascabeis}`, 2.15 * q, 2.35 * q, .85 * q, 1.5 * q, g => { g.scale(q, q); renoPinta(g, i / N * TAU, { capa: M.renoExtra ? "#b8862c" : "#4d2378", ollo: "#ffb52e", cascabeis: M.cascabeis }); }, Math.max(.7, q * .02));
  const yy = y + Math.sin(ph) * s * .05; pon(cx, sp, x, yy);
  brillo(cx, x + s * .76, yy - s * .7, s * .14, "#ffb52e", .5);
};

// ============================================================
// PERSONAXE a tres cuartos
// ============================================================
function nube(g, bolas, claro, escuro) { // masa de pelo: bolas escuras + bolas claras desprazadas cara á luz
  g.fillStyle = escuro; bolas.forEach(([x, y, r]) => { elipse(g, x, y, r, r); g.fill(); });
  bolas.forEach(([x, y, r]) => { g.fillStyle = rgrad(g, x + r * .28, y - r * .32, r * .05, r * .95, [[0, claro], [.55, claro], [1, alfa(mestura(claro, escuro, .8), 0)]]); elipse(g, x + r * .08, y - r * .08, r * .92, r * .92); g.fill(); });
}
function personaxePinta(g, f, tipo, xs, pest, vento) {
  const C = PERSONAXES[tipo], a = f * TAU, malo = xs !== "normal", enf = xs === "enfado", noxo = !!C.colmillos;
  const bc = C.barba && C.barba[0] === "#" ? C.barba : "#ffffff", bs = noxo ? "#8c8798" : C.barbaS || "#a8aed0", pele = noxo ? "#e8bb98" : C.pel || "#f3b48d", peleS = noxo ? "#a86f63" : "#c4705e";
  // bufanda rachada que ondea cara atrás
  const bc2 = noxo ? "#6a2f9e" : tipo === "olentzero" ? "#c9302c" : tipo === "apalpador" ? "#8a5a2a" : "#2f8a5a";
  for (let k = 0; k < 2; k++) { const y0 = -.27 + k * .05, P1 = [], P2 = []; for (let i = 0; i <= 8; i++) { const u = i / 8, x = -.05 - u * (.62 - k * .14) * (.5 + vento * .5), y = y0 + Math.sin(a - u * 4 + k) * .07 * u + u * .03; P1.push([x, y - .05 + u * .012]); P2.unshift([x, y + .05 - u * .012 + (i === 8 ? .02 : 0)]); }
    g.fillStyle = k ? aclara(bc2, -.1) : aclara(bc2, -.45); g.beginPath(); P1.concat(P2).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill();
    g.strokeStyle = alfa("#ffffff", .22); g.lineWidth = .012; g.beginPath(); P1.forEach((p, i) => i ? g.lineTo(p[0], p[1] + .025) : g.moveTo(p[0], p[1] + .025)); g.stroke(); }
  // abrigo con volume e dobras
  const ab = () => { g.beginPath(); g.moveTo(-.36, .24); g.bezierCurveTo(-.46, -.02, -.4, -.3, -.12, -.36); g.bezierCurveTo(.08, -.4, .27, -.32, .31, -.1); g.bezierCurveTo(.36, .04, .37, .14, .36, .24); g.closePath(); };
  ab(); g.fillStyle = grad(g, .25, -.35, -.35, .2, [[0, aclara(C.abrigo, .28)], [.4, C.abrigo], [1, C.abrigoS]]); g.fill();
  g.save(); ab(); g.clip(); g.fillStyle = rgrad(g, .1, -.08, .03, .3, [[0, alfa("#ffffff", .13)], [1, alfa("#ffffff", 0)]]); g.fillRect(-.5, -.5, 1, 1);
  g.strokeStyle = alfa("#000000", .32); g.lineWidth = .02; [[-.28, -.2, -.34, .1], [-.18, -.28, -.2, .0], [.24, -.12, .28, .1], [-.05, .1, -.12, .24], [.12, .1, .14, .24]].forEach(([x0, y0, x1, y1]) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + .04, (y0 + y1) / 2, x1, y1); g.stroke(); });
  if (C.barba !== null || tipo === "mamanoel") nube(g, Array.from({ length: 9 }, (_, i) => [.12 + Math.sin(i * 2) * .012, -.36 + i * .075, .05]), bc, bs); // pel dianteira
  g.fillStyle = C.faixa || "#17111f"; g.fillRect(-.5, .03, 1, .095); g.fillStyle = alfa("#ffffff", .14); g.fillRect(-.5, .035, 1, .015); g.restore();
  g.fillStyle = grad(g, .03, .0, .22, .16, [[0, "#fff0a8"], [.5, "#e0a838"], [1, "#7c4c14"]]); g.beginPath(); g.roundRect(.035, .008, .17, .14, .03); g.fill(); g.fillStyle = "#17111f"; g.beginPath(); g.roundRect(.075, .043, .09, .07, .015); g.fill(); g.fillStyle = "#f2c14e"; g.fillRect(.11, .068, .07, .018);
  // brazo, puño de pel e guante con dedos
  g.save(); g.translate(.06, -.2); g.rotate(-.12 + Math.sin(a) * .05);
  g.beginPath(); g.moveTo(-.12, -.06); g.bezierCurveTo(.02, -.13, .22, -.05, .37, .03); g.lineTo(.34, .18); g.bezierCurveTo(.18, .17, .0, .16, -.1, .1); g.closePath(); g.fillStyle = grad(g, .1, -.1, .05, .18, [[0, aclara(C.abrigo, .32)], [.5, C.abrigo], [1, C.abrigoS]]); g.fill();
  g.strokeStyle = alfa("#000000", .3); g.lineWidth = .016; [[.06, -.07], [.14, -.05], [.22, -.02]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - .03, y + .07, x + .01, y + .14); g.stroke(); });
  const lv = C.luva || (tipo === "noelBo" || tipo === "mamanoel" ? "#33283f" : "#7a5636");
  g.fillStyle = aclara(lv, -.25); g.beginPath(); g.roundRect(.37, .03, .17, .15, .06); g.fill(); for (let i = 0; i < 4; i++) { g.fillStyle = grad(g, .43, .03, .5, .18, [[0, aclara(lv, .4)], [1, lv]]); g.beginPath(); g.roundRect(.41, .03 + i * .037, .14, .04, .02); g.fill(); } g.fillStyle = aclara(lv, .3); elipse(g, .43, .035, .055, .028, -.3); g.fill();
  nube(g, [[.35, .02, .05], [.37, .08, .055], [.35, .15, .05], [.33, .19, .035]], bc, bs); g.restore();
  // ---------- cabeza ----------
  g.save(); g.translate(.03, -.56); g.scale(1.18, 1.18); g.rotate(-.03 + Math.sin(a) * .02);
  if (C.mono) nube(g, [[-.24, -.05, .11], [-.21, .08, .08]], "#f4eef6", "#a49cc0");
  else nube(g, [[-.18, -.03, .07], [-.2, .05, .075], [-.17, .12, .07]], bc, bs);
  elipse(g, .0, .0, .2, .205); g.fillStyle = rgrad(g, .08, -.05, .02, .27, [[0, aclara(pele, .22)], [.5, pele], [1, peleS]]); g.fill();
  g.save(); elipse(g, 0, 0, .2, .205); g.clip();
  g.fillStyle = grad(g, 0, -.2, 0, .0, [[0, "rgba(40,10,50,.65)"], [1, "rgba(40,10,50,0)"]]); g.fillRect(-.3, -.3, .6, .3); // sombra do gorro
  const mx = noxo ? "#93b045" : "#e8605a"; g.fillStyle = rgrad(g, .02, .06, .01, .08, [[0, alfa(mx, .75)], [1, alfa(mx, 0)]]); g.fillRect(-.2, -.1, .4, .3); g.fillStyle = rgrad(g, .18, .05, .01, .06, [[0, alfa(mx, .75)], [1, alfa(mx, 0)]]); g.fillRect(-.2, -.1, .5, .3); g.restore();
  // barba
  if (C.barba) {
    const o = Math.sin(a) * .02, v = vento * .06;
    nube(g, [[-.17, .1, .08], [-.12, .19, .1], [-.02, .24, .11], [.09, .22, .1], [.16, .13, .07], [-.14 - v, .29 + o, .09], [-.03 - v, .34 + o, .1], [.07 - v * .5, .31 + o, .085], [-.09 - v * 1.6, .41 + o * 1.5, .075], [-.16 - v * 2, .47 + o * 2, .045], [-.02 - v, .43 + o, .06]], bc, bs);
    g.strokeStyle = alfa(bs, .8); g.lineWidth = .013; g.lineCap = "round"; for (let i = 0; i < 6; i++) { const x = -.13 + i * .048; g.beginPath(); g.moveTo(x, .19 + (i % 2) * .03); g.quadraticCurveTo(x + .015, .28, x - .03 - v * .8, .36 + (i % 3) * .02 + o); g.stroke(); }
  }
  // boca
  g.fillStyle = "#3d0a18"; g.beginPath(); if (malo) { g.moveTo(-.03, .13); g.quadraticCurveTo(.08, enf ? .08 : .12, .19, .09); g.quadraticCurveTo(.2, .15, .1, .2); g.quadraticCurveTo(.01, .2, -.03, .13); } else { g.moveTo(.0, .13); g.quadraticCurveTo(.09, .16, .17, .12); g.quadraticCurveTo(.12, .2, .06, .19); g.quadraticCurveTo(.01, .17, 0, .13); } g.fill();
  if (malo) { g.fillStyle = "#fff6dc"; if (noxo) [[.02, .125, .05], [.15, .1, .05]].forEach(([x, y, l]) => { g.beginPath(); g.moveTo(x - .018, y); g.lineTo(x + .02, y - .004); g.lineTo(x + .004, y + l + .012); g.fill(); }); else { g.beginPath(); g.moveTo(-.01, .128); g.quadraticCurveTo(.08, .11, .175, .098); g.lineTo(.17, .128); g.quadraticCurveTo(.08, .15, .01, .155); g.fill(); g.strokeStyle = "rgba(90,50,40,.5)"; g.lineWidth = .006; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(-.01 + i * .031, .1); g.lineTo(-.01 + i * .031, .15); g.stroke(); } } }
  if (C.barba) nube(g, [[-.09, .1, .035], [-.04, .1, .045], [.02, .09, .052], [.08, .085, .05], [.15, .075, .045], [.2, .055, .034], [.235, .025, .022], [-.13, .075, .024]], mestura(bc, "#ffffff", .2), bs);
  // ollos
  const ol = (x, y, k) => { if (pest) { g.strokeStyle = "#1a1016"; g.lineWidth = .016; g.beginPath(); g.moveTo(x - .03 * k, y); g.quadraticCurveTo(x, y + .015, x + .03 * k, y); g.stroke(); return; }
    g.fillStyle = "rgba(60,20,50,.4)"; elipse(g, x, y + .008, .045 * k, .05); g.fill(); g.fillStyle = noxo ? "#fff3c0" : "#ffffff"; elipse(g, x, y, .036 * k, .042); g.fill();
    g.fillStyle = enf ? "#a01022" : noxo ? "#5c7a18" : "#3a5a8a"; elipse(g, x + .008 * k, y + .004, .026 * k, .032); g.fill(); g.fillStyle = "#100810"; elipse(g, x + .011 * k, y + .005, .015 * k, .022); g.fill(); g.fillStyle = "#fff"; elipse(g, x + .018 * k, y - .012, .009, .01); g.fill(); };
  ol(.035, -.035, 1); ol(.158, -.04, .8);
  if (malo) { g.fillStyle = peleS; [[-.012, .083, -.075, -.045], [.115, .2, -.05, -.082]].forEach(([x0, x1, y0, y1]) => { g.beginPath(); g.moveTo(x0, y0 - .03); g.lineTo(x1, y1 - .03); g.lineTo(x1, y1 + (enf ? .012 : .002)); g.lineTo(x0, y0 + (enf ? .02 : .006)); g.fill(); }); }
  if (tipo === "mamanoel") { g.strokeStyle = "#e0b050"; g.lineWidth = .013; elipse(g, .035, -.03, .056, .056); g.stroke(); elipse(g, .16, -.035, .046, .054); g.stroke(); g.beginPath(); g.moveTo(.09, -.035); g.lineTo(.115, -.037); g.moveTo(-.02, -.035); g.lineTo(-.17, -.05); g.stroke(); }
  // cellas
  const cc = C.barba ? bc : "#e9e4ee", ce = (p, w) => { tramo(g, p, w, w * .55, mestura(cc, bs, .75)); tramo(g, p.map(([x, y]) => [x + .003, y - .008]), w * .75, w * .4, cc); };
  if (malo) { const k = enf ? .02 : 0; ce(curva([-.045, -.125 - k], [.03, -.12 - k], [.088, -.07 + k * .5]), .042); ce(curva([.215, -.125 - k], [.16, -.115 - k], [.118, -.072 + k * .5]), .036); } else { ce(curva([-.03, -.1], [.03, -.14], [.08, -.1]), .034); ce(curva([.2, -.1], [.16, -.14], [.12, -.1]), .03); }
  // nariz
  const n1 = noxo ? ["#eaffa8", "#96b63e", "#4c661c"] : ["#ffd0c0", "#e8675c", "#8e2a34"]; g.fillStyle = rgrad(g, .125, .01, .004, .07, [[0, n1[0]], [.45, n1[1]], [1, n1[2]]]); elipse(g, .108, .03, .06, .052); g.fill(); g.fillStyle = "rgba(255,255,255,.75)"; elipse(g, .127, .008, .014, .009, -.4); g.fill(); if (noxo) { g.fillStyle = "#5c7a24"; elipse(g, .075, .045, .009, .009); g.fill(); }
  if (C.pipa) { tramo(g, curva([.17, .13], [.26, .18], [.32, .15]), .022, .026, "#3a2214"); g.fillStyle = grad(g, .29, .05, .38, .17, [[0, "#9a6238"], [1, "#4a2814"]]); g.beginPath(); g.roundRect(.29, .05, .085, .12, .025); g.fill(); g.fillStyle = "#ff8a30"; elipse(g, .332, .055, .032, .012); g.fill(); }
  // gorro
  if (C.gorro === "gorro") {
    const gc = noxo ? "#4a4458" : C.gorroCor, vx = -.33 - vento * .14, vy = .0 + Math.sin(a) * .05;
    g.beginPath(); g.moveTo(-.235, -.06); g.bezierCurveTo(-.25, -.33, .02, -.42, .13, -.3); g.bezierCurveTo(.21, -.25, .235, -.19, .235, -.13); g.quadraticCurveTo(0, -.22, -.235, -.06); g.closePath(); g.fillStyle = grad(g, .15, -.38, -.2, -.05, [[0, aclara(gc, .42)], [.4, gc], [1, aclara(gc, -.55)]]); g.fill();
    g.beginPath(); g.moveTo(.1, -.33); g.bezierCurveTo(-.06, -.46, -.3, -.36, vx - .02, vy - .03); g.lineTo(vx + .06, vy + .03); g.bezierCurveTo(-.27, -.16, -.2, -.2, -.1, -.2); g.closePath(); g.fillStyle = grad(g, 0, -.4, -.25, .0, [[0, aclara(gc, .38)], [.45, gc], [1, aclara(gc, -.5)]]); g.fill();
    g.strokeStyle = alfa("#0c0418", .4); g.lineWidth = .016; [[.02, -.36, -.12, -.22], [-.08, -.37, -.2, -.24], [-.2, -.32, -.27, -.18]].forEach(([x0, y0, x1, y1]) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 - .02, y1, x1, y1); g.stroke(); });
    if (noxo) { g.save(); g.translate(-.02, -.28); g.rotate(-.3); g.fillStyle = "#7a5a9e"; g.fillRect(-.045, -.035, .09, .07); g.strokeStyle = "#e8e0d0"; g.lineWidth = .009; g.setLineDash([.018, .013]); g.strokeRect(-.045, -.035, .09, .07); g.setLineDash([]); g.restore(); } // remendo
    const tb = ARTE.mel.turbo; nube(g, [[vx, vy, .066], [vx - .04, vy + .02, .042], [vx + .04, vy + .025, .042], [vx, vy + .05, .042], [vx - .02, vy - .04, .04]], tb ? "#ffe27a" : bc, tb ? "#c0842f" : bs);
    nube(g, Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [-.24 + u * .48, -.055 - Math.sin(u * 2.5) * .135 - u * .035, .052 + (i % 2) * .009]; }), bc, bs);
  } else if (C.gorro === "txapela") { g.fillStyle = grad(g, .1, -.32, -.1, -.1, [[0, "#4a4a66"], [1, "#0e0d18"]]); elipse(g, -.02, -.19, .29, .1, -.1); g.fill(); g.fillStyle = "#0e0d18"; elipse(g, .02, -.135, .19, .045, -.06); g.fill(); g.fillRect(-.03, -.31, .024, .05); }
  else { g.beginPath(); g.moveTo(-.235, .02); g.bezierCurveTo(-.27, -.3, -.02, -.4, .12, -.29); g.quadraticCurveTo(.22, -.22, .22, -.12); g.quadraticCurveTo(0, -.2, -.235, .02); g.fillStyle = grad(g, .1, -.35, -.2, 0, [[0, "#a47a50"], [1, "#4a3020"]]); g.fill(); g.strokeStyle = "rgba(40,20,10,.4)"; g.lineWidth = .013; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(.06 - i * .02, -.33 + i * .008); g.quadraticCurveTo(.12 - i * .05, -.24, .19 - i * .058, -.15 + i * .012); g.stroke(); } nube(g, Array.from({ length: 8 }, (_, i) => [-.23 + i * .064, .0 - Math.sin(i / 7 * 2.4) * .14, .04]), "#c9a070", "#6a4628"); }
  g.restore();
}
const pestana = t => (t % 3.7) < .13;
personaxe = function (cx, x, y, s, t, tipo = "noel", vento = 1) {
  const N = 14, i = ((Math.floor(t / 1.15 * N) % N) + N) % N, q = marca(s), b = pestana(t);
  const sp = sprite(`pers|${tipo}|${q}|${i}|${ARTE.xesto}|${+b}|${vento}`, 1.7 * q, 1.65 * q, 1 * q, 1.35 * q, g => { g.scale(q, q); personaxePinta(g, i / N, tipo, ARTE.xesto, b, vento); }, Math.max(.7, q * .014));
  pon(cx, sp, x, y);
};

// ============================================================
// ZORRA: trineo lacado con talla dourada, saco cheo, farol e dous propulsores
// ============================================================
function zorraPinta(g, f, cor, tipo, xs, pest, M) {
  const a = f * TAU, ou = grad(g, 0, -.5, 0, .5, [[0, "#fff2b0"], [.35, "#eab54a"], [.7, "#a86e22"], [1, "#6a3f14"]]), r = sorte(31);
  // propulsores
  [[-.86, -.02, .8], [-.84, .13, 1]].forEach(([x, y, k]) => { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = grad(g, 0, -.1, 0, .1, [[0, "#c8cce0"], [.3, "#7c8098"], [1, "#262438"]]); g.beginPath(); g.moveTo(.2, -.075); g.lineTo(-.05, -.08); g.lineTo(-.17, -.115); g.lineTo(-.17, .115); g.lineTo(-.05, .08); g.lineTo(.2, .075); g.fill(); g.fillStyle = "#1a0f22"; elipse(g, -.17, 0, .03, .11); g.fill(); g.fillStyle = "#ff9a3a"; elipse(g, -.175, 0, .017, .075); g.fill(); g.fillStyle = "#d8323c"; g.fillRect(.02, -.079, .035, .158); g.fillStyle = "rgba(0,0,0,.35)"; [-.02, .1].forEach(q => g.fillRect(q, -.08, .012, .16)); g.restore(); });
  // saco
  g.save(); g.translate(-.53, -.34); const saco = () => { g.beginPath(); g.moveTo(-.29, .26); g.bezierCurveTo(-.42, .0, -.32, -.2, -.17, -.25); g.quadraticCurveTo(0, -.31, .15, -.24); g.bezierCurveTo(.32, -.12, .36, .1, .28, .28); g.closePath(); };
  // o que asoma
  const cx0 = (x, y, w, h, c, l, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = grad(g, -w / 2, -h / 2, w / 2, h / 2, [[0, aclara(c, -.35)], [.5, c], [1, aclara(c, .3)]]); g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = l; g.fillRect(-w * .1, -h / 2, w * .2, h); g.fillRect(-w / 2, -h * .1, w, h * .2); g.beginPath(); g.ellipse(-w * .16, -h * .58, w * .17, h * .12, .5, 0, TAU); g.ellipse(w * .16, -h * .58, w * .17, h * .12, -.5, 0, TAU); g.fill(); g.restore(); };
  cx0(-.13, -.33, .19, .19, "#2f7a5a", "#e8d9a8", -.2); cx0(.11, -.35, .2, .2, "#8a2a4a", "#f2c14e", .18); cx0(-.02, -.45, .15, .14, "#3a4f9e", "#ffffff", -.05);
  g.save(); g.translate(.2, -.27); g.rotate(.5); g.fillStyle = "#efe6cf"; elipse(g, 0, -.05, .065, .062); g.fill(); g.fillStyle = "#1a1016"; elipse(g, -.022, -.055, .017, .02); g.fill(); elipse(g, .024, -.055, .017, .02); g.fill(); g.restore(); // caveira de xoguete
  for (let i = 0; i < 6; i++) carbon(g, -.24 + i * .09, -.23 - (i % 2) * .03, .05, i);
  saco(); g.fillStyle = grad(g, .25, -.25, -.3, .25, [[0, "#b78a58"], [.45, "#7d5836"], [1, "#38231c"]]); g.fill(); g.save(); saco(); g.clip(); g.lineWidth = .008; for (let i = 0; i < 34; i++) { g.strokeStyle = i % 2 ? "rgba(255,220,170,.12)" : "rgba(30,10,10,.2)"; g.beginPath(); g.moveTo(-.45 + i * .026, -.3); g.quadraticCurveTo(-.5 + i * .03, 0, -.42 + i * .025, .3); g.stroke(); g.beginPath(); g.moveTo(-.45, -.3 + i * .018); g.lineTo(.4, -.3 + i * .018); g.stroke(); }
  g.fillStyle = "#6a2f9e"; g.save(); g.translate(-.07, .06); g.rotate(-.15); g.fillRect(-.075, -.065, .15, .13); g.strokeStyle = "#e8d9a8"; g.lineWidth = .01; g.setLineDash([.022, .016]); g.strokeRect(-.075, -.065, .15, .13); g.setLineDash([]); g.restore(); g.restore();
  g.strokeStyle = "#d9b25c"; g.lineWidth = .028; g.beginPath(); g.moveTo(-.25, -.19); g.quadraticCurveTo(0, -.24, .22, -.18); g.stroke(); g.restore();
  // respaldo interior de veludo acolchado
  g.fillStyle = grad(g, -.7, -.5, .5, 0, [[0, "#7a2a56"], [1, "#2c0e28"]]); g.beginPath(); g.moveTo(-.76, -.5); g.bezierCurveTo(-.6, -.48, -.55, -.2, -.45, -.16); g.lineTo(.62, -.16); g.lineTo(.6, .0); g.lineTo(-.7, .0); g.fill();
  g.save(); g.translate(-.02, -.38); g.scale(.9, .9); personaxePinta(g, f, tipo, xs, pest, 1); g.restore();
  // patíns con voluta (detrás do casco)
  const pt = c => { [[-.55, .2, -.62, .42], [-.1, .22, -.08, .42], [.36, .22, .42, .42]].forEach(([x0, y0, x1, y1]) => tramo(g, curva([x0, y0], [x0 + .07, (y0 + y1) / 2], [x1, y1]), .055, .035, c)); tramo(g, [[-1, .4], [-.9, .43], [.62, .43]].concat(curva([.62, .43], [1.04, .43], [1.02, .12], 12)).concat(curva([1.02, .12], [.99, -.05], [.88, .02], 8)).concat(curva([.88, .02], [.83, .1], [.91, .11], 6)), .045, .028, c); };
  g.save(); g.translate(.05, -.045); pt("#4a2f1a"); g.restore(); pt(M.patins ? "#ffe88a" : ou);
  // casco lacado
  const casco = () => { g.beginPath(); g.moveTo(-.87, -.52); g.bezierCurveTo(-1.02, -.12, -.92, .24, -.55, .27); g.lineTo(.42, .27); g.bezierCurveTo(.74, .27, .89, .06, .85, -.16); g.bezierCurveTo(.82, -.38, .6, -.4, .555, -.26); g.bezierCurveTo(.53, -.16, .63, -.12, .67, -.18); g.bezierCurveTo(.62, -.04, .42, -.04, .22, -.08); g.lineTo(-.48, -.08); g.bezierCurveTo(-.63, -.12, -.67, -.36, -.7, -.52); g.bezierCurveTo(-.73, -.63, -.85, -.62, -.87, -.52); g.closePath(); };
  casco(); g.fillStyle = grad(g, .3, -.45, .0, .3, [[0, aclara(cor, .5)], [.32, aclara(cor, .16)], [.55, cor], [1, aclara(cor, -.62)]]); g.fill();
  g.save(); casco(); g.clip();
  g.fillStyle = grad(g, 0, -.1, 0, .08, [[0, "rgba(255,255,255,.4)"], [.55, "rgba(255,255,255,.1)"], [1, "rgba(255,255,255,0)"]]); g.beginPath(); g.moveTo(-.95, -.2); g.quadraticCurveTo(-.55, .06, .0, .02); g.quadraticCurveTo(.5, -.0, .9, -.18); g.lineTo(.9, -.6); g.lineTo(-.95, -.6); g.fill();
  g.strokeStyle = ou; g.lineWidth = .06; casco(); g.stroke();
  // talla: volutas e follas
  g.lineWidth = .017; g.lineCap = "round"; const vol = (x, y, e, k) => { g.save(); g.translate(x, y); g.scale(e * k, k * (1)); g.beginPath(); g.moveTo(-.16, .035); g.bezierCurveTo(-.08, -.08, .03, -.07, .05, .0); g.bezierCurveTo(.06, .05, .0, .06, -.005, .02); g.moveTo(-.1, -.012); g.quadraticCurveTo(-.13, -.07, -.18, -.06); g.moveTo(-.03, -.045); g.quadraticCurveTo(-.03, -.09, -.075, -.1); g.stroke(); g.restore(); };
  vol(-.22, .11, 1, 1); vol(-.02, .11, -1, 1); vol(-.52, .1, 1, 1); vol(.3, .11, -1, 1); vol(.6, .06, -1, .9); vol(-.77, -.12, .8, 1.1);
  g.restore();
  // emblema: caveira con cornos
  g.fillStyle = ou; elipse(g, -.12, .1, .085, .085); g.fill(); g.fillStyle = aclara(cor, -.35); elipse(g, -.12, .1, .067, .067); g.fill(); g.fillStyle = "#ffe9a0"; elipse(g, -.12, .09, .036, .034); g.fill(); g.fillRect(-.138, .11, .036, .028); g.fillStyle = "#2a1408"; elipse(g, -.133, .092, .01, .012); g.fill(); elipse(g, -.107, .092, .01, .012); g.fill();
  for (let i = 0; i < 11; i++) { const x = -.6 + i * .105; g.fillStyle = "#fff2b0"; elipse(g, x, .232, .012, .012); g.fill(); }
  // neve pousada no bordo
  nube(g, [[-.82, -.59, .035], [-.77, -.6, .042], [-.72, -.58, .03]], "#ffffff", "#8c9ad8");
  // farol
  tramo(g, curva([.7, -.32], [.74, -.62], [.88, -.6]), .025, .018, "#8a5a20"); g.fillStyle = "#2a1a10"; g.fillRect(.835, -.585, .09, .02); g.fillStyle = grad(g, 0, -.56, 0, -.42, [[0, "#ffb040"], [.5, "#fff0b0"], [1, "#ff9a30"]]); g.fillRect(.843, -.565, .074, .12); g.fillStyle = "#2a1a10"; g.fillRect(.835, -.45, .09, .02); g.fillRect(.876, -.565, .008, .12);
  // melloras
  if (M.escudo3) { g.save(); g.translate(.28, .08); g.beginPath(); g.moveTo(0, -.15); g.quadraticCurveTo(.08, -.11, .13, -.12); g.quadraticCurveTo(.13, .09, 0, .16); g.quadraticCurveTo(-.13, .09, -.13, -.12); g.quadraticCurveTo(-.08, -.11, 0, -.15); g.fillStyle = grad(g, .1, -.15, -.1, .15, [[0, "#d8fbff"], [.4, "#58b8f0"], [1, "#1c3f8a"]]); g.fill(); g.strokeStyle = ou; g.lineWidth = .025; g.stroke(); g.fillStyle = "#fff"; g.save(); g.scale(.01, .01); g.font = "17px Lilita"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("3", 0, 1); g.restore(); g.restore(); }
  if (M.canon) { g.save(); g.translate(.5, -.2); g.rotate(-.12); g.fillStyle = grad(g, 0, -.1, 0, .1, [[0, "#aab0c8"], [.35, "#54566e"], [1, "#15121f"]]); g.beginPath(); g.moveTo(-.1, -.1); g.lineTo(.36, -.075); g.lineTo(.36, -.095); g.lineTo(.43, -.095); g.lineTo(.43, .095); g.lineTo(.36, .095); g.lineTo(.36, .075); g.lineTo(-.1, .1); g.quadraticCurveTo(-.18, 0, -.1, -.1); g.fill(); g.fillStyle = ou; g.fillRect(.02, -.1, .035, .2); g.fillRect(.2, -.092, .03, .184); g.fillStyle = "#08060d"; elipse(g, .43, 0, .025, .075); g.fill(); g.restore(); }
  if (M.iman) { g.save(); g.translate(-.9, -.7); g.rotate(-.5); g.lineWidth = .1; g.strokeStyle = grad(g, -.15, 0, .15, 0, [[0, "#8a1422"], [.5, "#f04a4a"], [1, "#b01c2c"]]); g.lineCap = "butt"; g.beginPath(); g.arc(0, 0, .13, Math.PI, 0, true); g.stroke(); g.fillStyle = "#eef2ff"; g.fillRect(-.18, -.09, .1, .09); g.fillRect(.08, -.09, .1, .09); g.restore(); }
}
zorra = function (cx, x, y, s, t, opc = {}) {
  const N = 14, i = ((Math.floor(t / 1.15 * N) % N) + N) % N, q = marca(s), b = pestana(t), M = ARTE.mel, cor = opc.cor || P.vermello, tipo = opc.tipo || "noel";
  const sp = sprite(`zorra|${tipo}|${cor}|${q}|${i}|${ARTE.xesto}|${+b}|${Object.keys(M).join()}`, 2.7 * q, 2.35 * q, 1.4 * q, 1.75 * q, g => { g.scale(q, q); zorraPinta(g, i / N, cor, tipo, ARTE.xesto, b, M); }, Math.max(.7, q * .014));
  cx.save(); cx.translate(x, y); cx.rotate(opc.inclin || 0);
  // chamas dos propulsores
  for (const [px, py, k] of [[-1, -.02, .8], [-1.01, .13, 1]]) { const l = (.55 + .16 * Math.sin(t * 47 + py * 60) + .1 * Math.sin(t * 83)) * k; cx.save(); cx.globalCompositeOperation = "lighter"; [["rgba(120,60,255,.55)", 1, .1], ["rgba(90,220,255,.7)", .7, .07], ["rgba(255,255,255,.95)", .38, .04]].forEach(([c, m, w]) => { cx.fillStyle = c; cx.beginPath(); cx.moveTo(px * s, (py - w * k) * s); cx.quadraticCurveTo((px - l * m * .6) * s, (py - w * .7 * k) * s, (px - l * m) * s, py * s); cx.quadraticCurveTo((px - l * m * .6) * s, (py + w * .7 * k) * s, px * s, (py + w * k) * s); cx.fill(); }); cx.restore(); brillo(cx, (px - .15) * s, py * s, s * .5 * k, "#7a6cff", .55); }
  pon(cx, sp, 0, 0); brillo(cx, s * .88, -s * .5, s * (.5 + .04 * Math.sin(t * 13)), "#ffb040", .75);
  cx.restore();
};
