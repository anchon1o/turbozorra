// ============================================================
// TURBOZORRA · lóxica do xogo
// ============================================================
const SB = "https://pmvbllviitutbnoqpnrs.supabase.co/rest/v1/rpc/";
const CH = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtdmJsbHZpaXR1dGJub3FwbnJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk4MTE3NTAsImV4cCI6MjEwNTM4Nzc1MH0.5WMnLv9oY3PXXLjCrxukt6qu2xkNwOvrkbcxYqUrdgo";
const rpc = (f, b) => fetch(SB + f, { method: "POST", keepalive: true, headers: { apikey: CH, Authorization: "Bearer " + CH, "Content-Type": "application/json" }, body: JSON.stringify(b || {}) }).then(r => r.ok ? r.json().catch(() => null) : null).catch(() => null);
const Q = new URLSearchParams(location.search);
const LS = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const DE = /^[0-9a-f-]{36}$/i.test(Q.get("de") || "") ? Q.get("de") : null;
const PROBA = Q.has("proba"), BOT = Q.has("bot"), NIVEL_BOT = +(Q.get("bot") || 0), ACEL = +(Q.get("acel") || 1);
const fmt = n => Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
let MEU = LS.get("tz-id"), CHAVE = LS.get("tz-chave"), NOME_DE = "";

// ---------- idioma ----------
let L = ["gl", "es", "ca", "eu"].includes(Q.get("l")) ? Q.get("l") : (LS.get("tz-l") || "gl");
const T = (k, v = {}) => { let s = k.split(".").reduce((o, p) => o && o[p], TXT[L]); if (s == null) s = k.split(".").reduce((o, p) => o && o[p], TXT.gl); return typeof s === "string" ? s.replace(/\{(\w)\}/g, (_, x) => v[x] ?? "") : s; };
function aplicaIdioma() {
  document.documentElement.lang = L;
  document.querySelectorAll("[data-t]").forEach(e => e.innerHTML = T(e.dataset.t));
  document.querySelectorAll("[data-ph]").forEach(e => e.placeholder = T(e.dataset.ph));
  $("bandeira").innerHTML = BANDEIRAS[L];
  document.querySelectorAll("#oPN button").forEach(b => b.querySelector("span").textContent = PERSONAXE_NOMES[L][b.dataset.v]);
  document.title = T("nome").charAt(0) + T("nome").slice(1).toLowerCase() + " · " + T("lema");
  if (NOME_DE) $("convite").innerHTML = T("desafio", { n: esc(NOME_DE) });
}
const BANDEIRAS = {
  gl: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><path d="M0 0 L6 0 L30 16 L30 20 L24 20 L0 4Z" fill="#0b7fc4"/></svg>',
  es: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#c60b1e"/><rect y="5" width="30" height="10" fill="#ffc400"/></svg>',
  ca: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fcdd09"/>' + [0, 1, 2, 3].map(i => `<rect y="${2.2 + i * 4.45}" width="30" height="2.2" fill="#da121a"/>`).join("") + "</svg>",
  eu: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#d52b1e"/><path d="M0 0L30 20M30 0L0 20" stroke="#009b48" stroke-width="3"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="2.6"/></svg>',
};
function montaBandeiras() {
  $("bandeira").onclick = e => { e.stopPropagation(); $("linguas").classList.toggle("on"); };
  $("linguas").innerHTML = ["gl", "es", "ca", "eu"].map(l => `<button data-l="${l}">${BANDEIRAS[l]}</button>`).join("");
  $("linguas").onclick = e => { const b = e.target.closest("button"); if (!b) return; L = b.dataset.l; LS.set("tz-l", L); $("linguas").classList.remove("on"); aplicaIdioma(); };
  document.addEventListener("click", () => $("linguas").classList.remove("on"));
}

// ---------- lenzo ----------
const cv = $("cv"), cx = cv.getContext("2d");
let W, H, DPR, SAT = 0;
function axusta() { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); SAT = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sat")) || 0; }
axusta(); addEventListener("resize", axusta);
const U = () => Math.min(W, H * .62) / 11;

// ---------- elección ----------
let PN = LS.get("tz-pn") || "noel", COR = LS.get("tz-cor") || "#2b1d3e";
const CORES = ["#2b1d3e", "#5b2a8c", "#8e1e3c", "#1f5a46", "#c98a2a"];

// ============================================================
// ESTADO
// ============================================================
let S = null, tempoPortada = 0;
const FIN = Q.get("fin") ? +Q.get("fin") : PROBA ? 50 : (15 + Math.random() * 8) * 60;   // a broma salta entre os 15 e os 23 min
const RF = Math.round(FIN * 190 / 100) * 100;
function novo() {
  const nomes = [...NOMES_RECORD].sort(() => Math.random() - .5);
  return {
    t: 0, pts: 0, y: H * .42, ty: H * .42, pares: [H * .42, H * .42, H * .42],
    renos: 4, escudo: 0, invuln: 0, bolas: 0, turbo: 0, lento: 0, ultBala: 0, triplo: 0, guiados: 0, cascabel: 0, ultGuiado: 0,
    obs: [], pods: [], casas: [], caidas: [], fugidos: [], parts: [], textos: [], balas: [], fogos: [], fugaces: [], raias: [], seguinteEvento: 40, evento: null, desafio: null, seguinteFugaz: 14, seguinteBoton: 14, boton: null, lanzados: [],
    mundo: 0, worldX: 0, seguinteObs: 1.5, seguintePod: 9, combo: 0, mult: 1, axudas: 0,
    ...creaRanking(nomes), ...estadoExtras(), ultAvisoRival: -99,
    fase: "xogo", tFase: 0, ritmoBase: 0, confI: 0, ultMellora: -99, ultAnimo: 6, st: { golpes: 0, roces: 0, salvados: 0, recolocados: 0, poderes: 0, renosPerdidos: 0, sinRenosSeg: 0, escudoRoto: 0 }, hist: [], ultEnvio: 0, trauma: 0, parada: 0, fin: false, xogando: true, entregas: 0, eventoEtapa: false,
  };
}
function alvo(t) { // puntuación prevista no tempo t: chega ao récord final xusto en FIN
  return t <= FIN ? RF * Math.pow(Math.max(0, t) / FIN, 1.12) : RF * (1 + .03 * (t - FIN));
}
const kBonus = () => { if (S.fase !== "xogo") return S.mel.patins ? 1.2 : 1; const a = alvo(S.t); return Math.max(.12, Math.min(1.6, 1 + (a - S.pts) / (a * .12 + 800))) * (S.mel.patins ? 1.2 : 1); };
const senAxuda = () => S && S.fase === "sen";
const perigo = () => Math.min(1, (1 - S.renos / 6) * .75 + (S.escudo ? 0 : .25));

// ============================================================
// CONTROL: o dedo manda; ao levantalo, pausa
// ============================================================
let dedo = false, soltouEn = 0, ultMov = 0;
cv.addEventListener("pointerdown", e => { dedo = true; Son.init(); if (S && !S.fin) { if (!S.xogando) seguir(); S.ty = e.clientY - U() * 1.2; } ultMov = performance.now(); });
addEventListener("pointermove", e => { if (S && S.xogando && (dedo || e.pointerType === "mouse")) { S.ty = e.clientY - U() * 1.2; ultMov = performance.now(); } });
addEventListener("pointerup", e => { dedo = false; if (e.pointerType !== "mouse") soltouEn = performance.now(); });
addEventListener("pointercancel", () => { dedo = false; soltouEn = performance.now(); });
$("cPausa").addEventListener("pointerdown", e => { e.preventDefault(); dedo = true; seguir(); });

// ============================================================
// AVISOS e textos flotantes
// ============================================================
let tT = 0;
function aviso(txt, ms = 1800, cl = "", forzar = false) { if (!forzar && S && (S.fase === "confesion" || (S.fase === "record" && cl !== "ouro"))) return; const t = $("toast"); t.innerHTML = txt; t.className = "toast on " + cl; clearTimeout(tT); tT = setTimeout(() => t.className = "toast", ms); }
function texto(x, y, txt, cor = "#fff", tam = 22) { S.textos.push({ x, y, txt, cor, tam, v: 0 }); }
function estoupa(x, y, cores, n = 18, forza = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (60 + Math.random() * 220) * forza; S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, v: 0, vida: .5 + Math.random() * .6, cor: cores[i % cores.length], r: 2 + Math.random() * 3.5, g: 300 }); } }

// ============================================================
// XERACIÓN: obstáculos, poderes e casas
// ============================================================
const RAIO = { gaivota: .55, foguete: .45, dron: .55, globo: .62, estrela: .38, morcego: .42, papaventos: .45, paraugas: .45, avioneta: .45, farol: .35, bolsa: .38, ovni: .5, bolaNeve: .22 };
const pancartas = () => T("pancartas");
function escolle(pesos) { const tot = Object.values(pesos).reduce((a, b) => a + b, 0); let r = Math.random() * tot; for (const [k, v] of Object.entries(pesos)) { if ((r -= v) < 0) return k; } return Object.keys(pesos)[0]; }
function creaObs(vel) {
  const s = U(), m = MUNDOS[S.mundo], tipo = escolle(m.obs);
  const min = H * .1, max = H * .68;
  let y = min + Math.random() * (max - min);
  // A AXUDA INVISIBLE: cando vas mal, os obstáculos nacen lonxe da túa traxectoria (decídese fóra da pantalla)
  const p = senAxuda() ? 0 : .2 + .65 * perigo();
  if (Math.random() < p) {
    let tries = 0; while (Math.abs(y - S.y) < s * 1.9 && tries++ < 6) y = min + Math.random() * (max - min);
    if (tries > 0) { S.axudas++; S.st.recolocados++; }
  }
  // nunca un muro: deixa sempre un oco vertical
  for (const o of S.obs) if (o.x > W - s * 2 && Math.abs(o.y - y) < s * 1.3) y = (y + s * 2.6 - min) % (max - min) + min;
  const o = { tipo, x: W + s * 1.5, y, by: y, f: Math.random() * 6, vx: 1, r: RAIO[tipo] * s, dmin: 1e9, pasou: false };
  if (tipo === "bolaNeve") { o.x = W * (.55 + Math.random() * .4); o.y = o.by = H * .86; o.vx = .5; o.vy = -H * (.62 + Math.random() * .22); o.espera = .9; o.lanzada = true; }
  if (tipo === "morcego") o.vx = 1.15;
  if (tipo === "papaventos") { o.vx = .7; o.cor = ["#e0313d", "#2f7fd6", "#f2c14e", "#8a3fc0"][Math.floor(Math.random() * 4)]; }
  if (tipo === "paraugas") { o.vx = 1.2; o.cor = ["#2f9e6a", "#c42a52", "#2f6fe0", "#1a1a22"][Math.floor(Math.random() * 4)]; }
  if (tipo === "avioneta") { o.vx = .55; const pc = pancartas(); o.txt = pc[Math.floor(Math.random() * pc.length)]; }
  if (tipo === "farol") o.vx = .6;
  if (tipo === "bolsa") o.vx = .9;
  if (tipo === "ovni") o.vx = .7;
  if (tipo === "foguete") { o.vx = 1.55; o.cor = 0; }
  if (tipo === "dron") o.vx = .8;
  if (tipo === "globo") { o.vx = .62; o.cor = ["#e0313d", "#2f7fd6", "#f2c14e", "#2f9e6a"][Math.floor(Math.random() * 4)]; }
  if (tipo === "estrela") { o.vx = 2.3; o.y = o.by = min + Math.random() * H * .25; o.vy = .35; }
  if (tipo === "gaivota" && Math.random() < .3 && S.t > 60) { // bandada en V (sempre deixa sitio)
    for (let k = 1; k <= 2; k++) S.obs.push({ ...o, x: o.x + k * s * 1.1, y: o.y - k * s * .7, by: o.y - k * s * .7, f: o.f + k }); }
  S.obs.push(o);
}
function creaPoder() {
  const s = U(), n = S.renos, d = perigo();
  const pesos = { reno: senAxuda() ? 0 : n < 6 ? (6 - n) * 1.4 : 0, escudo: S.escudo ? 0 : 1.6, cascabel: S.cascabel ? 0 : 1.2, bolas: 1.1, triplo: .9, guiados: .9, turbo: 1, lento: .7 };
  const tipo = escolle(pesos);
  let y = d > .45 ? S.y + (Math.random() - .5) * s * 2 : H * .12 + Math.random() * H * .55;
  y = Math.max(H * .12, Math.min(H * .68, y));
  S.pods.push({ tipo, x: W + s, y, f: 0 });
}
const BASE = () => H;
const ESC = () => H / 760;
const DIM = { galega: [100, 140, 70, 110, 140, 190, 110, 155], chale: [170, 220, 80, 100, 180, 230, 90, 110], bloque: [110, 150, 140, 185, 120, 160, 150, 195], torre: [85, 120, 170, 210, 95, 130, 185, 212], nave: [180, 240, 70, 90, 190, 250, 75, 95], porto: [75, 100, 115, 155, 85, 110, 130, 165], alpina: [115, 150, 70, 90, 130, 165, 75, 100] };
function casaNova(wx) {
  const m = MUNDOS[S ? S.mundo : 0], rico = Math.random() < m.rico, arq = m.arq[Math.floor(Math.random() * m.arq.length)], d = DIM[arq], R = (a, b) => a + Math.random() * (b - a);
  return { wx, arq, w: rico ? R(d[4], d[5]) : R(d[0], d[1]), h: rico ? R(d[6], d[7]) : R(d[2], d[3]), rico, chX: .25 + Math.random() * .5, seed: Math.floor(Math.random() * 1e6), entregada: false, lanzada: false };
}
function enchCasas(arr, worldX) { const e = ESC(); let ult = arr.length ? arr[arr.length - 1] : null; let x = ult ? ult.wx + ult.w * e + 4 : worldX - 20; while (x < worldX + W + 300) { const c = casaNova(x); arr.push(c); x += c.w * e + 4 + (Math.random() < .2 ? 10 : 0); } while (arr.length && (arr[0].wx + arr[0].w * e) < worldX - 50) { const v = arr.shift(); if (v.sp) v.sp.can.width = 0; } }
function bocaCasa(c, x) { const g = xeoCasa(c, x, BASE(), ESC()); return { x: g.chx, y: g.boca }; }

// ============================================================
// EQUIPO: posicións de renos e caixas de choque
// ============================================================
function posEquipo() {
  const s = U(), x = W * .14, y = S.y, n = S.renos, out = [];
  for (let i = 0; i < Math.ceil(n / 2); i++) out.push({ x: x + s * (1.7 + i * 1.4), y: S.pares[i] - s * (.35 + i * .06), dous: n - i * 2 >= 2 });
  return { x, y, s, pares: out };
}
function choques() { // círculos de choque (máis pequenos ca o debuxo: outra axuda invisible)
  const e = posEquipo(), hs = senAxuda() ? .95 : .74 - (1 - S.renos / 6) * .22, c = [{ x: e.x, y: e.y - e.s * .1, r: e.s * .62 * hs }];
  for (const p of e.pares) c.push({ x: p.x + e.s * .1, y: p.y - e.s * .1, r: e.s * .45 * hs });
  return c;
}

// ============================================================
// BUCLE
// ============================================================
let ult = 0;
function paso(ts) {
  requestAnimationFrame(paso); mideCalidade(ts);
  let dt = Math.min(.05, (ts - ult) / 1000 || 0); ult = ts;
  if (!S) { tempoPortada += dt; if (INTRO) debuxaIntro(dt); else debuxaPortada(dt); return; }
  const tarde = S.fase === "confesion" || S.fase === "sen";
  if (S.xogando && !S.fin && !dedo && soltouEn && !BOT) { const q = performance.now() - soltouEn; if (!tarde && q > 1300) pausa(); else if (tarde && q > 3000) remata("renderse"); }
  if (S.xogando && !S.fin && !BOT && !tarde && performance.now() - ultMov > 6000) pausa();
  for (let k = 0; k < ACEL; k++) actualiza(dt);
  debuxa(dt);
}
function actualiza(dt) {
  if (!S.xogando) return;
  if (S.fin) { // xa rematou: só seguen os fogos
    for (const p of S.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.v += dt; }
    S.parts = S.parts.filter(p => p.v < p.vida); for (const x of S.textos) x.v += dt; S.textos = S.textos.filter(x => x.v < 1.1);
    S.trauma = Math.max(0, S.trauma - dt * 1.6); return;
  }
  if (S.parada > 0) { S.parada -= dt; return; }        // hit-stop
  const escT = S.lento > 0 ? .55 : 1, gdt = dt * escT;
  S.t += dt; const t = S.t, s = U();
  if (BOT) botXoga(dt);
  // velocidade: sobe de verdade ao principio e despois estabilízase (con pequenas ondas)
  const vel = W * (.42 + .36 * (1 - Math.exp(-t / 200))) * (1 + .06 * Math.sin(t / 23)) * (S.turbo > 0 ? 1.5 : 1);
  Son.ritmo(120 + 34 * (1 - Math.exp(-t / 240)) * (S.lento > 0 ? .7 : 1), Math.min(1, t / 180));
  // mundo (barrio) cada 150 s
  const mi = Math.floor(t / (PROBA ? 12 : 100)) % MUNDOS.length;
  if (mi !== S.mundo && (S.fase === "xogo" || S.fase === "sen")) { S.mundo = mi; aviso('<small>' + T(MUNDOS[mi].nenos === "bos" ? "nenosBos" : "nenosMalos") + '</small>' + T("mundos." + MUNDOS[mi].id), 2800, "grande"); Son.cancion(S.xefe ? 4 : MUNDOS[mi].son); S.barrios++; if (S.mel.cascabeis) S.cascabel = 3; Son.fx.aviso(); const fr = T("frases." + MUNDOS[mi].id); if (S.fase === "xogo") setTimeout(() => di(fr), 2400); ultDita = S.t; }
  // movemento do xogador (suavizado independente dos fps)
  S.ty = Math.max(H * .1, Math.min(H * .74, S.ty));
  S.y += (S.ty - S.y) * (1 - Math.exp(-14 * dt));
  for (let i = 0; i < 3; i++) { const obx = i === 0 ? S.y : S.pares[i - 1]; S.pares[i] += (obx - S.pares[i]) * (1 - Math.exp(-(9 - i * 2) * dt)); }
  S.worldX += vel * gdt;
  // temporizadores
  for (const k of ["invuln", "bolas", "turbo", "lento", "enfado", "triplo", "guiados"]) S[k] = Math.max(0, (S[k] || 0) - dt);
  ARTE.xesto = S.enfado > 0 ? "enfado" : "picaro";
  // xerar
  S.seguinteObs -= gdt;
  if (S.seguinteObs <= 0) { creaObs(vel); S.seguinteObs = (S.xefe ? 2.4 : 1) * (senAxuda() ? Math.max(.22, .55 - (t - S.tFase) * .004) * (.7 + Math.random() * .5) : (1.05 - .5 * (1 - Math.exp(-t / 220))) * (.75 + Math.random() * .5) * (1 + .4 * perigo())); }
  S.seguintePod -= gdt;
  if (S.seguintePod <= 0) { creaPoder(); S.seguintePod = senAxuda() ? 30 + Math.random() * 20 : Math.max(7, 19 - 10 * perigo()) * (.8 + Math.random() * .4); }
  // obstáculos
  const ch = choques(), eq = posEquipo();
  for (const o of S.obs) {
    o.x -= vel * o.vx * gdt; o.f += gdt * 3;
    if (o.tipo === "gaivota") o.y = o.by + Math.sin(o.f * .9) * s * .35;
    else if (o.tipo === "dron") o.y = o.by + Math.sin(o.f * .6) * s * .5;
    else if (o.tipo === "globo") o.y = o.by - (W - o.x) * .05;
    else if (o.tipo === "estrela") o.y += vel * o.vy * gdt;
    else if (o.tipo === "bolaNeve") { if (o.espera > 0) { o.espera -= gdt; o.x += vel * o.vx * gdt; continue; } o.y += o.vy * gdt; o.vy += H * .8 * gdt; }
    else if (o.tipo === "morcego") o.y = o.by + Math.sin(o.f * 2.6) * s * .5 + Math.sin(o.f * 7.3) * s * .15;
    else if (o.tipo === "papaventos") o.y = o.by + Math.sin(o.f * .8) * s * .45;
    else if (o.tipo === "paraugas") o.y = o.by + Math.sin(o.f * 1.5) * s * .3;
    else if (o.tipo === "farol") o.y = o.by - (W - o.x) * .07;
    else if (o.tipo === "bolsa") o.y = o.by + Math.sin(o.f * 1.2) * s * .6;
    else if (o.tipo === "ovni") o.y = o.by + Math.sin(o.f * .5) * s * 1.1;
    if (o.morto) continue;
    let dmin = 1e9, bate = false;
    let enReno = false; for (let ci = 0; ci < ch.length; ci++) { const c = ch[ci], d = Math.hypot(o.x - c.x, o.y - c.y); dmin = Math.min(dmin, d - c.r); if (d < c.r + o.r * .8) { bate = true; if (ci > 0) enReno = true; } }
    o.dmin = Math.min(o.dmin, dmin);
    if (bate) { if (S.turbo > 0) { rompe(o, true); } else if (S.invuln <= 0) { if (enReno && S.cascabel > 0 && !S.escudo) { S.cascabel--; rompe(o, false); S.invuln = .6; Son.fx.renoVolve(); texto(eq.x + s * 2, S.y - s, "♪", "#ffd34a", 26); } else golpe(o); } }
    if (!o.pasou && o.x < eq.x - s * .6) {
      o.pasou = true;
      if (o.dmin < Math.max(s * .6, H * .035)) { // roce: aquí o debuxo tocaba, pero a caixa de choque non
        if (o.dmin < o.r * .2) { S.axudas++; S.st.salvados++; }
        S.st.roces++; S.combo++; S.mult = Math.min(5, 1 + Math.floor(S.combo / 3)); const p = Math.max(10, Math.round(160 * S.mult * kBonus() / 10) * 10); S.pts += p;
        const fr = T("ev.porUnPelo"); texto(eq.x + s, S.y - s * 1.2, fr[S.combo % fr.length] + " +" + p, "#9ff3ff", 20 + Math.min(10, S.combo)); Son.fx.roce();
      }
    }
  }
  S.obs = S.obs.filter(o => o.x > -s * 3 && o.y < H + s * 2 && !o.morto && !(o.tipo === "bolaNeve" && o.vy > 0 && o.y > H * .85));
  // balas de carbón
  const cad = S.mel.canon ? .6 : 1;
  if (S.bolas > 0 && t - S.ultBala > .22 * cad) { S.ultBala = t; S.balas.push({ x: eq.x + s * .8, y: S.y - s * .2, f: Math.random(), vy: 0, tipo: "carbon" }); Son.fx.disparo(); }
  if (S.triplo > 0 && t - S.ultBala > .3 * cad) { S.ultBala = t; [-1, 0, 1].forEach(k => S.balas.push({ x: eq.x + s * .8, y: S.y - s * .2, f: Math.random(), vy: k * H * .35, tipo: "estrela" })); Son.fx.disparo(); }
  if (S.guiados > 0 && t - S.ultGuiado > .55 * cad) { S.ultGuiado = t; S.balas.push({ x: eq.x + s * .6, y: S.y - s * .3, f: 0, vy: -H * .2, tipo: "guiado" }); Son.fx.disparo(); }
  for (const b of S.balas) {
    if (b.tipo === "guiado" && S.xefe && (b.aoXefe || S.xefe.estado === "loita")) { b.vy += Math.sign(S.xefe.y - b.y) * H * 2.6 * dt; b.vy *= .95; }
    else if (b.tipo === "guiado") { const obx = S.obs.filter(o => !o.morto && o.x > b.x).sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y))[0]; if (obx) b.vy += Math.sign(obx.y - b.y) * H * 2.2 * dt; b.vy *= .96; }
    b.y += (b.vy || 0) * dt; b.x += W * (b.tipo === "guiado" ? 1.1 : 1.6) * dt;
    if (balaXefe(b)) { b.x = 1e9; continue; } for (const o of S.obs) if (!o.morto && Math.hypot(o.x - b.x, o.y - b.y) < o.r + s * .15) { rompe(o, true); b.x = 1e9; } }
  S.balas = S.balas.filter(b => b.x < W + 40 && b.y > -40 && b.y < H + 40);
  // poderes
  for (const p of S.pods) {
    p.x -= vel * .7 * gdt; p.f += dt;
    if (!p.collido && ch.some(c => Math.hypot(p.x - c.x, p.y - c.y) < c.r + s * .75)) { p.collido = true; colle(p); }
  }
  S.pods = S.pods.filter(p => p.x > -s && !p.collido);
  eventos(dt, gdt, t, s, eq, vel);
  botonLanzar(dt, t, s, eq);
  rivais(dt, t);
  actualizaXefe(dt, gdt, t, s, eq); actualizaMellora(t); imanPoderes(dt, eq); actualizaLogros(t);
  // casas e repartos
  enchCasas(S.casas, S.worldX);
  for (const c of S.casas) {
    if (c.lanzada) continue;
    const bx = c.wx - S.worldX, b = bocaCasa(c, bx);
    if (Math.abs(b.x - eq.x) < Math.max(s * .9, W * .05) && b.y - (S.y + s * .45) < H * .1 && S.t - (S.ultReparto || -9) > 1.6) {
      c.lanzada = true; S.ultReparto = S.t; S.caidas.push({ c, x0: eq.x - s * .3, y0: S.y, t: 0, rico: c.rico, rot: Math.random() * 6 });
    }
  }
  for (const k of S.caidas) {
    k.t += dt / .5; const bx = k.c.wx - S.worldX, b = bocaCasa(k.c, bx);
    k.x = k.x0 + (b.x - k.x0) * k.t; k.y = k.y0 + (b.y - k.y0) * k.t - Math.sin(k.t * Math.PI) * s * .8;
    if (k.t >= 1 && !k.feito) {
      k.feito = true; k.c.entregada = true; S.entregas++; if (S.desafio) S.desafio.repartos++;
      const p = Math.max(10, Math.round(140 * S.mult * kBonus() / 10) * 10); S.pts += p;
      if (k.rico) { k.c.fume = "#2a2630"; estoupa(b.x, b.y, ["#1a1a22", "#3a3a48", "#555"], 16); texto(b.x, b.y - s, T("ev.carbon", { p }), "#c9c9e0"); Son.fx.carbon(); if (Math.random() < .4) setTimeout(() => Son.fx.risaMala(), 250); dita("carbon"); }
      else { estoupa(b.x, b.y, ["#ffd34a", "#ff5a6e", "#6ee7ff", "#3fb46b"], 22); texto(b.x, b.y - s, T("ev.xustiza", { p }), "#ffd34a"); Son.fx.entrega(); dita("agasallo"); }
    }
  }
  S.caidas = S.caidas.filter(k => !k.feito);
  // renos que fuxen
  for (const f of S.fugidos) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy -= 60 * dt; f.r += dt * 2; }
  S.fugidos = S.fugidos.filter(f => f.y > -200);
  // partículas e textos
  for (const p of S.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.v += dt; }
  S.parts = S.parts.filter(p => p.v < p.vida);
  for (const x of S.textos) x.v += dt;
  S.textos = S.textos.filter(x => x.v < 1.1);
  if (!S.renos) S.st.sinRenosSeg += dt;
  if (Math.floor(t / 30) > S.hist.length - 1) S.hist.push({ t: Math.round(t), pts: Math.round(S.pts), rec: Math.round(S.rec), renos: S.renos, escudo: S.escudo, golpes: S.st.golpes });
  S.trauma = Math.max(0, S.trauma - dt * 1.6);
  if (S.combo && t - (S.ultCombo || 0) > 6) { S.combo = 0; S.mult = 1; }
  if (o_combo !== S.combo) { S.ultCombo = t; o_combo = S.combo; }
  // ---------- puntos e récord (calibrados para que se bata no minuto previsto) ----------
  const prev = alvo(t + 2), ritmo = S.fase === "xogo" ? Math.max(8, Math.min(4000, (prev - S.pts) / 2)) : S.ritmoBase;
  S.pts += ritmo * dt * (S.turbo > 0 ? 1.3 : 1);
  // o récord só cambia cando "remata" alguén que xa estaba xogando (pouco a pouco e ben antes de que ti chegues)
  for (const b of S.subidas) if (!b.feito && t >= b.t) { b.feito = true; S.ranking.push({ nome: b.nome, pts: b.pts }); S.rec = b.pts; S.recNome = b.nome; aviso(T("xogos.record", { n: esc(b.nome), p: fmt(b.pts) }), 3000, "rival"); Son.fx.rival(); }
  if (S.fase === "xogo" && t >= FIN - 3 && S.pts >= S.rec) baterRecord(t);
  if (S.fase !== "xogo") { S.rec = Math.max(S.rec, Math.floor(S.pts)); S.recNome = (LS.get("tz-nome") || T("ti")); }
  if (S.fase === "record" && t - S.tFase > (PROBA ? 5 : 14)) { S.fase = "confesion"; S.tFase = t; S.confI = 0; S.proxConf = t + 1; S.evento = null; S.desafio = null; S.boton = null; $("bLanzar").classList.remove("on"); $("toast").className = "toast"; S.bocadillo = null; if (!PROBA) LS.set("tz-feito", "1"); if (MEU && CHAVE) rpc("tz_tempo", { p_id: MEU, p_chave: CHAVE, p_seg: Math.floor(t), p_fin: true, p_apart: S.axudas }); }
  if (S.fase === "confesion" && t >= S.proxConf) {
    const L7 = T("confesion");
    if (S.confI < L7.length) { confesa(L7[S.confI].replace(/\{m\}/g, Math.max(1, Math.floor(t / 60)))); ultDita = t; if (S.confI === L7.length - 1) setTimeout(() => Son.fx.risaMala(), 600); S.confI++; S.proxConf = t + 4.3; }
    else { S.fase = "sen"; S.tFase = t; $("rendirse").classList.add("on"); $("confesion").classList.remove("on"); }
  }
  // ánimos falsos
  if (S.fase === "xogo" && t - (S.ultVinganza || 0) > 50 + Math.random() * 15 && t - ultDita > 8 && !S.bocadillo) { S.ultVinganza = t; ultDita = t; const v = T("vinganzas"); di(v[Math.floor(Math.random() * v.length)]); }
  if (S.fase !== "confesion" && t - S.ultAnimo > 38 + Math.random() * 20) { S.ultAnimo = t; const a = T("ev.animos"); aviso(a[Math.floor(Math.random() * a.length)].replace("{k}", 180 + Math.floor(Math.random() * 700)), 1700); }
  // gardar tempo cada 20 s (conta aínda que o deixe a medias)
  if (MEU && CHAVE && t - S.ultEnvio > 20) { S.ultEnvio = t; rpc("tz_tempo", { p_id: MEU, p_chave: CHAVE, p_seg: Math.floor(t), p_fin: false, p_apart: S.axudas }); }
}
// ============================================================
// RANKING: partidas xa rematadas (estáticas) + unhas poucas persoas xogando agora
// ============================================================
function creaRanking(nomes) {
  // 3 donos do récord: o actual e dous que "están xogando" e o baterán pronto
  const [d0, d1, d2] = nomes, resto = nomes.slice(3), r0 = Math.round(RF * .93 / 10) * 10, ranking = [{ nome: d0, pts: r0 }];
  const N = 40 + Math.floor(Math.random() * 7);
  for (let k = 1; k < N; k++) {
    let nome = resto[(k - 1) % resto.length]; if (k > resto.length) nome = resto[Math.floor(Math.random() * 8)]; // algún repetido
    const p = r0 * (1 - Math.pow(k / N, .62) * .985) * (.97 + Math.random() * .05);
    ranking.push({ nome, pts: Math.max(200, Math.round(p / 10) * 10) });
  }
  ranking.sort((a, b) => b.pts - a.pts); ranking[0] = { nome: d0, pts: r0 };
  const subidas = [{ t: FIN * (.26 + Math.random() * .08), nome: d1, pts: Math.round(RF * .965 / 10) * 10 }, { t: FIN * (.55 + Math.random() * .08), nome: d2, pts: Math.round(RF / 10) * 10 }];
  // outras partidas que rematan durante a túa (non baten o récord)
  const remates = []; for (let k = 0; k < Math.floor(FIN / 110); k++) remates.push({ t: 50 + Math.random() * (FIN - 80), nome: resto[Math.floor(Math.random() * resto.length)], frac: .15 + Math.random() * .7 });
  return { ranking, rec: r0, recNome: d0, subidas, remates, enLiña: 4 + Math.floor(Math.random() * 5), postoAnt: null };
}
function postoMundial() { return 1 + S.ranking.filter(e => e.pts > S.pts).length; }
function rivais(dt, t) {
  // xente que remata a súa partida e entra no ranking
  for (const r of S.remates) if (!r.feito && t >= r.t) { r.feito = true; const p = Math.round(S.rec * r.frac / 10) * 10; S.ranking.push({ nome: r.nome, pts: p }); const pos = 1 + S.ranking.filter(e => e.pts > p).length; if (t - S.ultAvisoRival > 6) { S.ultAvisoRival = t; aviso(T("xogos.remata", { n: esc(r.nome), p: fmt(p), k: pos }), 1800, "vivo"); } }
  // subes postos ao superar partidas xa rematadas
  const R = postoMundial();
  if (S.postoAnt !== null && R < S.postoAnt && t - S.ultAvisoRival > 3.5) {
    const sup = S.ranking.filter(e => e.pts <= S.pts).sort((a, b) => b.pts - a.pts)[0];
    S.ultAvisoRival = t; aviso("▲ " + T("xogos.subes", { k: R, n: esc(sup ? sup.nome : "") }), 1500, "bo"); Son.fx.poder();
  }
  if (S.postoAnt === null || R < S.postoAnt || t - S.ultAvisoRival > 3.5) S.postoAnt = R;
  // persoas en liña: entre 4 e 12, cambia de cando en vez
  if (Math.random() < dt * .08) S.enLiña = Math.max(4, Math.min(12, S.enLiña + (Math.random() < .5 ? -1 : 1)));
}
function painelVivo(t, s) {
  if (!S || S.fin) return;
  const arriba = S.ranking.filter(e => e.pts > S.pts).sort((a, b) => a.pts - b.pts)[0], abaixo = S.ranking.filter(e => e.pts <= S.pts).sort((a, b) => b.pts - a.pts)[0];
  const R = postoMundial(), x1 = W - 12, top = SAT + 143, lh = 17;
  cx.save(); cx.textBaseline = "middle";
  cx.fillStyle = grad(cx, 0, top - 12, 0, top + 65, [[0, "rgba(58,28,98,.82)"], [1, "rgba(16,6,34,.8)"]]); cx.beginPath(); cx.roundRect(W - 178, top - 12, 168, lh * 3 + 26, 10); cx.fill(); cx.strokeStyle = grad(cx, W, 0, W - 178, 0, [[0, "#ffe08a"], [1, "rgba(168,106,24,.8)"]]); cx.lineWidth = 1.3; cx.stroke();
  cx.font = "800 9px Brico"; cx.textAlign = "left"; cx.fillStyle = `rgba(255,80,90,${.6 + .4 * Math.sin(t * 5)})`; elipse(cx, W - 168, top, 3.5, 3.5); cx.fill();
  cx.fillStyle = "rgba(255,255,255,.75)"; cx.fillText(T("xogos.vivo") + " · " + S.enLiña + " " + T("xogos.xogando"), W - 160, top);
  const fila = (y, pos, nome, pts, eu) => {
    if (eu) { cx.fillStyle = "rgba(242,193,78,.22)"; cx.beginPath(); cx.roundRect(W - 174, y - 8, 160, 16, 6); cx.fill(); }
    cx.font = "11px Lilita"; cx.textAlign = "left"; cx.fillStyle = eu ? "#f2c14e" : "rgba(255,255,255,.55)"; cx.fillText("#" + fmt(pos), W - 170, y);
    cx.font = "800 11px Brico"; cx.fillStyle = eu ? "#fff" : "rgba(255,255,255,.8)"; let n = nome; while (cx.measureText(n).width > 66 && n.length > 3) n = n.slice(0, -1); cx.fillText(n, W - 122, y);
    cx.font = "11px Lilita"; cx.textAlign = "right"; cx.fillStyle = eu ? "#fff" : "rgba(255,255,255,.7)"; cx.fillText(fmt(pts), x1 - 4, y);
  };
  let y = top + 16;
  if (arriba) fila(y, R - 1, arriba.nome, arriba.pts, false); y += lh;
  fila(y, R, (LS.get("tz-nome") || T("ti")).slice(0, 12), S.pts, true); y += lh;
  if (abaixo) fila(y, R + 1, abaixo.nome, abaixo.pts, false);
  // desafío en curso
  if (S.desafio) { const d = S.desafio, txt = d.prog() + " · " + Math.ceil(d.fin - t) + " s"; cx.font = "800 11px Brico"; cx.textAlign = "left"; const w = cx.measureText(txt).width + 20; cx.fillStyle = "rgba(242,193,78,.9)"; cx.beginPath(); cx.roundRect(12, SAT + 150, w, 22, 11); cx.fill(); cx.fillStyle = "#3a2208"; cx.fillText(txt, 22, SAT + 161); }
  cx.restore();
}

// ============================================================
// EVENTOS: fogos, chuvia de estrelas, bandadas e desafíos
// ============================================================
function eventos(dt, gdt, t, s, eq, vel) {
  // foguetes fugaces inofensivos (pasan tan rápido que parece que os esquivas)
  if (S.fase === "xogo") S.seguinteFugaz -= dt;
  if (S.seguinteFugaz <= 0) { lanzaFugaz(s, eq); S.seguinteFugaz = S.evento && S.evento.tipo === "fogos" ? .7 + Math.random() * .5 : 14 + Math.random() * 10; }
  for (const f of S.fugaces) {
    f.x -= W * 2.6 * dt; f.y += f.vy * dt;
    if (!f.pasou && f.x < eq.x) { f.pasou = true; if (Math.abs(f.y - S.y) < s * 1.6) { const fr = T("xogos.uf"); texto(eq.x + s * .8, S.y - s * 1.3, fr[Math.floor(Math.random() * fr.length)], "#ffd34a", 22); S.trauma = Math.min(1, S.trauma + .12); Son.fx.roce(); } }
  }
  S.fugaces = S.fugaces.filter(f => f.x > -W * .5);
  // fogos e raias de fondo
  for (const f of S.fogos) { f.v += dt; } S.fogos = S.fogos.filter(f => f.v < 1.6);
  for (const r of S.raias) { r.x -= r.vx * dt; r.y += r.vy * dt; } S.raias = S.raias.filter(r => r.x > -200 && r.y < H);
  // evento en curso
  const ev = S.evento;
  if (ev) {
    if (ev.tipo === "fogos" && Math.random() < dt * 2.5) { S.fogos.push({ x: W * (.1 + Math.random() * .8), y: H * (.08 + Math.random() * .35), v: 0, cor: ["#ff5a6e", "#ffd34a", "#6ee7ff", "#b67bff", "#7dff9a"][Math.floor(Math.random() * 5)], n: 26 }); if (Math.random() < .5) Son.fx.boom(); }
    if (ev.tipo === "meteoros" && Math.random() < dt * 9) S.raias.push({ x: W + Math.random() * W * .5, y: -20 + Math.random() * H * .3, vx: W * (1.4 + Math.random()), vy: H * (.5 + Math.random() * .4) });
    if (ev.tipo === "meteoros" && Math.random() < dt * .6) { creaObs(vel); const o = S.obs[S.obs.length - 1]; if (o) { o.tipo = "estrela"; o.vx = 2.3; o.vy = .35; o.r = RAIO.estrela * s; } }
    if (ev.tipo === "bandada" && Math.random() < dt * .5) { creaObs(vel); const o = S.obs[S.obs.length - 1]; if (o && o.tipo !== "gaivota") { o.tipo = "gaivota"; o.vx = 1; o.r = RAIO.gaivota * s; } }
    if (t > ev.fin) S.evento = null;
  }
  // desafío en curso
  const d = S.desafio;
  if (d) {
    if (d.ok()) { const p = Math.max(50, Math.round(900 * kBonus() / 10) * 10); S.pts += p; aviso(T("xogos.des.ok", { p }), 2000, "ouro"); Son.fx.fanfarria(); if (S.renos < 6) S.renos++; else S.escudo = 2; estoupa(eq.x, S.y, ["#ffd34a", "#fff"], 24); S.desafio = null; }
    else if (t > d.fin) { if (d.tipo === "limpo" && d.golpes === 0) { S.desafio.ok = () => true; } else { aviso(T("xogos.des.ko"), 1400); S.desafio = null; } }
  }
  // seguinte evento
  S.seguinteEvento -= dt;
  if (S.seguinteEvento <= 0 && t > 25 && S.fase === "xogo") {
    S.seguinteEvento = 45 + Math.random() * 25;
    const tipo = escolle({ fogos: 3, meteoros: 2, bandada: 1.5, desafio: 3.5 });
    if (tipo === "desafio") novoDesafio(t);
    else { S.evento = { tipo, fin: t + 9 }; aviso(T("xogos.eventos." + tipo), 2000, "grande"); Son.fx.aviso(); }
  }
}
function novoDesafio(t) {
  const tipo = escolle({ repartir: 1, limpo: 1, poderes: .8 }), d = { tipo, repartos: 0, golpes: 0, poderes: 0 };
  if (tipo === "repartir") { d.fin = t + 20; d.ok = () => d.repartos >= 3; d.prog = () => "▼ " + Math.min(3, d.repartos) + "/3"; }
  if (tipo === "limpo") { d.fin = t + 20; d.ok = () => false; d.prog = () => d.golpes ? "✕" : "♥"; }
  if (tipo === "poderes") { d.fin = t + 30; d.ok = () => d.poderes >= 2; d.prog = () => "◆ " + Math.min(2, d.poderes) + "/2"; if (S.seguintePod > 5) S.seguintePod = 3; }
  S.desafio = d; aviso(T("xogos.des." + tipo), 2400, "ouro"); Son.fx.aviso();
}
function lanzaFugaz(s, eq) {
  const y = Math.max(H * .1, Math.min(H * .7, S.y + (Math.random() < .5 ? -1 : 1) * s * (1.1 + Math.random() * .5)));
  S.fugaces.push({ x: W + s * 2, y, vy: (Math.random() - .5) * 40, cor: ["#ff7a3a", "#ffd34a", "#b67bff"][Math.floor(Math.random() * 3)] });
  setTimeout(() => Son.fx.roce(), 80);
}
function debuxaCeoEventos(t, s) {
  cx.save(); cx.globalCompositeOperation = "lighter";
  for (const f of S.fogos) { const k = f.v / 1.6, r = (1 - Math.pow(1 - Math.min(1, f.v / .7), 3)) * s * 2.6;
    for (let i = 0; i < f.n; i++) { const a = i / f.n * TAU; cx.globalAlpha = Math.max(0, 1 - k) * .9; cx.fillStyle = f.cor; elipse(cx, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r + k * k * s, 2.2, 2.2); cx.fill(); } }
  cx.globalAlpha = 1;
  for (const r of S.raias) { cx.strokeStyle = "rgba(255,240,200,.7)"; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(r.x, r.y); cx.lineTo(r.x + r.vx * .06, r.y - r.vy * .06); cx.stroke(); }
  cx.restore();
}
function debuxaFugaces(t, s) {
  for (const f of S.fugaces) {
    cx.save(); cx.globalCompositeOperation = "lighter";
    cx.fillStyle = grad(cx, f.x, 0, f.x + s * 4, 0, [[0, "rgba(255,220,140,.9)"], [1, "rgba(255,120,60,0)"]]);
    cx.beginPath(); cx.moveTo(f.x, f.y - s * .08); cx.lineTo(f.x + s * 4, f.y - s * .02); cx.lineTo(f.x + s * 4, f.y + s * .02); cx.lineTo(f.x, f.y + s * .08); cx.fill();
    cx.restore();
    foguete(cx, f.x, f.y, s * .7, t);
  }
}

// ============================================================
// BOTÓN DE LANZAR: xoguetes terroríficos aos nenos bos, cousas boas aos malos
// ============================================================
function botonLanzar(dt, t, s, eq) {
  if (!S.boton) {
    S.seguinteBoton -= dt;
    if (S.seguinteBoton <= 0 && !S.fin && S.fase === "xogo") {
      const bos = MUNDOS[S.mundo].nenos === "bos"; S.boton = { fin: t + 7, ini: t, bos };
      const b = $("bLanzar"); b.classList.add("on"); b.classList.toggle("bos", bos); b.querySelector("span").textContent = T("lanzar");
      const g = b.querySelector("canvas").getContext("2d"); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 60, 60); xoguete(g, 30, 32, 38, bos ? "arana" : "billetes", 0, 0); aviso(T(bos ? "lanzarBos" : "lanzarMalos"), 2200, bos ? "rival" : "bo");
      Son.fx.aviso();
    }
  } else if (t > S.boton.fin) { S.boton = null; $("bLanzar").classList.remove("on"); S.seguinteBoton = 20 + Math.random() * 10; }
  else $("bLanzar").style.setProperty("--p", (1 - (t - S.boton.ini) / 7) * 360 + "deg");
  // xoguetes en voo
  for (const l of S.lanzados) {
    l.k += dt / .75; const bx = l.c.wx - S.worldX, g = xeoCasa(l.c, bx, BASE(), ESC());
    l.x = l.x0 + (g.chx - l.x0) * l.k; l.y = l.y0 + (g.boca - l.y0) * l.k - Math.sin(l.k * Math.PI) * s * 2.2;
    if (l.k >= 1 && !l.feito) {
      l.feito = true; const p = Math.max(10, Math.round(180 * kBonus() / 10) * 10); S.pts += p;
      const etq = T("xoguetes." + l.tipo);
      if (l.bos) { estoupa(g.chx, g.boca, ["#5b2a86", "#2a1a3a", "#8fb04a"], 18); texto(g.chx, g.boca - s, etq + " +" + p, "#c9a0ff", 20); l.c.fume = "#6a3a8a"; }
      else { estoupa(g.chx, g.boca, ["#ffd34a", "#ff5a6e", "#6ee7ff", "#7dff9a"], 22); texto(g.chx, g.boca - s, etq + " +" + p, "#ffd34a", 20); l.c.entregada = true; }
    }
  }
  S.lanzados = S.lanzados.filter(l => !l.feito);
}
function lanza() {
  if (!S || !S.boton || !S.xogando) return;
  S.lanzamentos++;
  const b = S.boton, s = U(), eq = posEquipo(); S.boton = null; $("bLanzar").classList.remove("on"); S.seguinteBoton = 22 + Math.random() * 10;
  soltouEn = soltouEn ? performance.now() : 0; ultMov = performance.now();
  const alvos = S.casas.filter(c => { const bx = c.wx - S.worldX; return bx > eq.x + s && bx < W * .95; }).slice(0, 6);
  const lista = b.bos ? XOGUETES_CHUNGOS : XOGUETES_BOS;
  const ini = Math.floor(Math.random() * lista.length);
  alvos.forEach((c, i) => setTimeout(() => { if (!S) return; S.lanzados.push({ c, x0: eq.x, y0: S.y - s * .3, x: eq.x, y: S.y, k: 0, tipo: lista[(ini + i) % lista.length], rot: Math.random() * 6, bos: b.bos }); Son.fx.disparo(); }, i * 90));
  setTimeout(() => b.bos ? Son.fx.risaMala() : Son.fx.renoVolve(), 700);
  const fr = T(b.bos ? "ditaBos" : "ditaMalos"); di(fr[Math.floor(Math.random() * fr.length)]); ultDita = S.t;
}

let o_combo = 0;
function golpe(o) {
  const s = U(), eq = posEquipo(); S.enfado = 2.2;
  rompe(o, false); S.ultGolpe = S.t; vibra(60); S.st.golpes++; if (S.desafio) S.desafio.golpes++; S.combo = 0; S.mult = 1; S.trauma = Math.min(1, S.trauma + .55); S.parada = .09;
  if (S.escudo > 0) { S.st.escudoRoto++; S.escudo--; S.invuln = .9; Son.fx.escudoRoto(); estoupa(eq.x + s, S.y, ["#9ff3ff", "#fff"], 20); if (!S.escudo) texto(eq.x + s, S.y - s, T("ev.escudoRoto"), "#9ff3ff"); return; }
  Son.fx.golpe();
  if (S.renos > 0) {
    const p = eq.pares[eq.pares.length - 1];
    S.renos--; S.st.renosPerdidos++; S.invuln = senAxuda() ? .9 : 2; S.fugidos.push({ x: p.x, y: p.y, vx: 120 + Math.random() * 80, vy: -160, r: 0 });
    setTimeout(() => Son.fx.renoFoxe(), 120); dita("reno", .6);
    aviso(S.renos ? T("ev.renoFoxe") : T("ev.sinRenos"), 1800, S.renos ? "" : "perigo");
  } else if (senAxuda()) {
    S.renos = 0; remata("perde"); return;
  } else {
    const p = Math.round(Math.min(S.pts * .02, 1500) / 10) * 10; S.pts = Math.max(0, S.pts - p); S.invuln = 2;
    texto(eq.x, S.y - s, T("ev.golpeSinRenos", { p }), "#ff6b6b", 26);
  }
}
function rompe(o, puntos) { o.morto = true; Son.fx.boom(); estoupa(o.x, o.y, o.tipo === "gaivota" ? ["#fff", "#c6cdea"] : o.tipo === "globo" ? [o.cor, "#fff"] : ["#ffd65a", "#ff7a3a", "#fff"], 16); if (puntos) { const p = Math.max(10, Math.round(60 * S.mult * kBonus() / 10) * 10); S.pts += p; texto(o.x, o.y - U() * .6, "+" + p, "#ffd34a", 18); } }
function colle(p) {
  S.st.poderes++; if (S.desafio) S.desafio.poderes++; const s = U(), eq = posEquipo(); Son.fx.poder(); estoupa(p.x, p.y, ["#fff", "#ffd34a", "#9ff3ff"], 14);
  if (p.tipo === "reno") { S.renos = Math.min(6, S.renos + 1); Son.fx.renoVolve(); aviso(T("ev.renoVolve"), 1500, "bo"); }
  else if (p.tipo === "escudo") { S.escudo = S.mel.escudo3 ? 3 : 2; aviso(T("ev.escudo"), 1200, "bo"); }
  else if (p.tipo === "bolas") { S.bolas = 8; aviso(T("ev.bolas"), 1500, "bo"); }
  else if (p.tipo === "turbo") { S.turbo = S.mel.turbo ? 9 : 4.5; aviso(T("ev.turbo"), 1200, "ouro"); }
  else if (p.tipo === "lento") { S.lento = S.mel.turbo ? 12 : 6; aviso(T("ev.lento"), 1200, "bo"); }
  else if (p.tipo === "triplo") { S.triplo = 8; aviso(T("ev.triplo"), 1300, "bo"); }
  else if (p.tipo === "guiados") { S.guiados = 8; aviso(T("ev.guiados"), 1300, "bo"); }
  else if (p.tipo === "cascabel") { S.cascabel = 3; aviso(T("ev.cascabel"), 1500, "bo"); }
}
// bot de proba: xoga mal a propósito (para comprobar que ninguén perde)
function botXoga(dt) {
  if (!NIVEL_BOT) { if (Math.random() < dt * .8) S.ty = H * (.12 + Math.random() * .56); return; }
  // xogador simulado: mira cara adiante, decide con retraso e erra un pouco
  const cfg = [null, { cada: .45, ve: .45, erro: 1.0 }, { cada: .25, ve: .65, erro: .55 }, { cada: .12, ve: .9, erro: .25 }][NIVEL_BOT], s = U(), eq = posEquipo();
  S.botT = (S.botT || 0) - dt; if (S.botT > 0) return; S.botT = cfg.cada * (.7 + Math.random() * .6);
  const perigos = S.obs.filter(o => !o.morto && o.x > eq.x - s * .5 && o.x < eq.x + W * cfg.ve);
  let mellor = S.y, mx = -1e9;
  for (let k = 0; k <= 24; k++) {
    const y = H * (.12 + .62 * k / 24); let v = 0;
    for (const o of perigos) { const d = Math.abs(o.y - y); const prox = 1 - (o.x - eq.x) / (W * cfg.ve); v -= Math.max(0, s * 2.2 - d) * (1 + prox * 2); }
    for (const p of S.pods) if (p.x > eq.x && p.x < eq.x + W * .5) v += Math.max(0, s * 2 - Math.abs(p.y - y)) * .6;
    v -= Math.abs(y - S.y) * .15; // preguiza de moverse
    if (y > H * .58) v += s * 1.2; // gústalle baixar ás chemineas
    if (v > mx) { mx = v; mellor = y; }
  }
  S.ty = mellor + (Math.random() - .5) * s * cfg.erro * 2;
}

// ============================================================
// DEBUXO
// ============================================================
const FUNDE = { m: null, ant: null, ini: 0 };
function fondoCapas(m, off, t) {
  ceo(cx, W, H, t, m);
  if (m.aurora) aurora(cx, W, H, t);
  lua(cx, W * .8, H * .12 + SAT, Math.min(W, H) * .075);
  ceoNubes(cx, W, H, t, m);
  planoLonxe(cx, W, H, off * .16, m);
  planoMedio(cx, W, H, off * .42, m);
}
function fondo(m, off, t) { // ao cambiar de barrio, un paisaxe fúndese no outro
  if (FUNDE.m !== m) { FUNDE.ant = FUNDE.m; FUNDE.m = m; FUNDE.ini = performance.now(); }
  const k = FUNDE.ant ? Math.min(1, (performance.now() - FUNDE.ini) / 1500) : 1;
  if (k < 1) { fondoCapas(FUNDE.ant, off, t); cx.globalAlpha = k; fondoCapas(m, off, t); cx.globalAlpha = 1; } else { FUNDE.ant = null; fondoCapas(m, off, t); }
  traballaFondo(MUNDOS.indexOf(m));
}
function debuxa(dt) {
  const t = S.t, s = U(), m = MUNDOS[S.mundo];
  cx.save();
  if (S.trauma > 0) { const k = S.trauma * S.trauma * 14; cx.translate(Math.sin(t * 37) * k, Math.sin(t * 29 + 1) * k); }
  fondo(m, S.worldX, t);
  if (m.raios && Math.sin(t * .7) > .985) { cx.fillStyle = "rgba(220,230,255,.35)"; cx.fillRect(0, 0, W, H); }
  neve(cx, W, H, t, 1);
  debuxaCeoEventos(t, s);
  // poderes
  for (const p of S.pods) poder(cx, p.x, p.y, s * 1.15, t + p.f, p.tipo);
  // obstáculos
  for (const o of S.obs) {
    if (o.tipo === "gaivota") gaivota(cx, o.x, o.y, s * 1.1, t + o.f);
    else if (o.tipo === "foguete") foguete(cx, o.x, o.y, s * 1.05, t);
    else if (o.tipo === "dron") dron(cx, o.x, o.y, s * 1.05, t + o.f);
    else if (o.tipo === "globo") globo(cx, o.x, o.y - s * .1, s * 1.05, t + o.f, o.cor);
    else if (o.tipo === "estrela") estrelaFugaz(cx, o.x, o.y, s * 1.1, t);
    else if (o.tipo === "morcego") morcego(cx, o.x, o.y, s * 1.1, t + o.f);
    else if (o.tipo === "papaventos") papaventos(cx, o.x, o.y, s * 1.05, t + o.f, o.cor);
    else if (o.tipo === "paraugas") paraugas(cx, o.x, o.y, s * 1.05, t + o.f, o.cor);
    else if (o.tipo === "avioneta") avioneta(cx, o.x, o.y, s * 1.05, t, o.txt);
    else if (o.tipo === "farol") farol(cx, o.x, o.y, s * 1.05, t + o.f);
    else if (o.tipo === "bolsa") bolsa(cx, o.x, o.y, s * 1.05, t + o.f);
    else if (o.tipo === "ovni") ovni(cx, o.x, o.y, s * 1.05, t);
    else if (o.tipo === "bolaNeve") { if (o.espera > 0) { cx.save(); cx.globalAlpha = .5 + .5 * Math.sin(t * 20); cx.font = "22px Lilita"; cx.textAlign = "center"; cx.fillStyle = "#ffd34a"; cx.fillText("!", o.x, H * .8); cx.restore(); } else bolaNeve(cx, o.x, o.y, s * 1.1, t); }
  }
  debuxaFugaces(t, s);
  debuxaXefe(t, s);
  for (const l of S.lanzados) xoguete(cx, l.x, l.y, s * .55, l.tipo, l.rot + l.k * 6, t);
  // balas
  for (const b of S.balas) { if (b.tipo === "estrela") { cx.save(); cx.translate(b.x, b.y); cx.rotate(t * 10); cx.beginPath(); for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5, r = j % 2 ? s * .06 : s * .14; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.fillStyle = "#ffd34a"; cx.fill(); cx.restore(); } else if (b.tipo === "guiado") foguete(cx, b.x, b.y, s * .4, t); else carbon(cx, b.x, b.y, s * .16, b.f); }
  // renos que fuxen
  for (const f of S.fugidos) { cx.save(); cx.translate(f.x, f.y); cx.rotate(-f.r * .4); reno(cx, 0, 0, s * .9, t * 1.6); cx.restore(); }
  // equipo
  debuxaEquipo(t, s);
  // obxectos que caen ás chemineas
  for (const k of S.caidas) k.rico ? sacoCarbon(cx, k.x, k.y, s * .5, k.rot + k.t * 3) : agasallo(cx, k.x, k.y, s * .42, ["#3fb46b", "#4a8cf0", "#e0313d"][Math.floor(k.rot) % 3], "#f2c14e", k.t * 4);
  // casas en primeiro plano
  const e = ESC(); enchCasas(S.casas, S.worldX);
  for (const c of S.casas) casaArq(cx, c, c.wx - S.worldX, BASE(), e, m, t);
  { const q = posEquipo(); luzLanterna(cx, q.x, q.y, s, H); }
  neveDiante(cx, W, H, t); vinheta(cx, W, H);
  // partículas
  S.parts.forEach((p, i) => { const k = p.v / p.vida; // fume denso, faíscas con estela e brillo
    if (i % 5 === 0) { const R = p.r * (4 + k * 9); cx.globalAlpha = .55 * (1 - k) * Math.min(1, k * 8); cx.drawImage(FUME, p.x - R, p.y - R, R * 2, R * 2); }
    cx.globalAlpha = 1 - k; const hex = p.cor && p.cor.length === 7 && p.cor[0] === "#"; if (hex) brillo(cx, p.x, p.y, p.r * 3.4, p.cor, .7); cx.strokeStyle = p.cor; cx.lineCap = "round"; cx.lineWidth = p.r * 1.1 * (1 - k * .6); cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); cx.stroke(); });
  cx.globalAlpha = 1;
  // textos flotantes
  cx.textAlign = "center"; cx.textBaseline = "middle";
  for (const x of S.textos) { const k = x.v / 1.1, sc = k < .15 ? .6 + k / .15 * .5 : 1.1 - (k - .15) * .1; cx.font = x.tam + "px Lilita"; const mw = cx.measureText(x.txt).width * .6 + 10; const px = Math.max(mw, Math.min(W - mw, x.x)); cx.save(); cx.translate(px, Math.max(SAT + 150, x.y - k * 40 + (S.bocadillo && x.x < W * .6 && Math.abs(x.y - S.y) < s * 2.6 ? s * 3 : 0))); cx.scale(sc, sc); cx.globalAlpha = 1 - Math.max(0, k - .7) / .3; cx.font = x.tam + "px Lilita"; cx.lineWidth = 5; cx.strokeStyle = "rgba(15,12,40,.8)"; cx.strokeText(x.txt, 0, 0); cx.fillStyle = x.cor; cx.fillText(x.txt, 0, 0); cx.restore(); }
  cx.globalAlpha = 1;
  // turbo: liñas de velocidade
  if (S.turbo > 0) { cx.strokeStyle = "rgba(255,240,200,.35)"; cx.lineWidth = 2; for (let i = 0; i < 14; i++) { const y = (i * 97 + t * 900) % H, x = (i * 173 + t * 2400) % (W * 1.5) - W * .25; cx.beginPath(); cx.moveTo(W - x, y); cx.lineTo(W - x - 80, y); cx.stroke(); } }
  // lento: viñeta violeta
  if (S.lento > 0) { cx.fillStyle = rgrad(cx, W / 2, H / 2, Math.min(W, H) * .3, Math.max(W, H) * .75, [[0, "rgba(120,60,200,0)"], [1, "rgba(120,60,200,.35)"]]); cx.fillRect(0, 0, W, H); }
  bocadillo(t, s);
  cx.restore();
  hud(t, s);
  if (S.xefe) hudXefe(t, s); else painelVivo(t, s);
}
function debuxaEquipo(t, s) {
  const eq = posEquipo(), pisca = S.invuln > 0 && Math.floor(t * 12) % 2 === 0;
  if (pisca) cx.globalAlpha = .45;
  // estela + rendas
  const prim = eq.pares[0];
  cx.strokeStyle = "rgba(210,170,110,.8)"; cx.lineWidth = 1.4;
  if (eq.pares.length) { cx.beginPath(); cx.moveTo(eq.x + s * .45, eq.y - s * .55); for (const p of eq.pares) cx.lineTo(p.x + s * .15, p.y - s * .05); cx.stroke(); }
  // renos de lonxe cara a preto: en cada parella, o de atrás un chisco máis pequeno e arriba
  for (let i = eq.pares.length - 1; i >= 0; i--) {
    const p = eq.pares[i];
    if (p.dous) reno(cx, p.x + s * .36, p.y - s * .24, s * .76, t, i * 1.3 + .7);
    reno(cx, p.x, p.y, s * .85, t, i * 1.3);
    if (S.cascabel > 0) { cx.save(); cx.globalCompositeOperation = "lighter"; cx.fillStyle = rgrad(cx, p.x + s * .2, p.y - s * .2, 0, s * .9, [[0, `rgba(255,210,80,${.18 + .08 * Math.sin(t * 6)})`], [1, "rgba(255,210,80,0)"]]); cx.fillRect(p.x - s, p.y - s * 1.2, s * 2.4, s * 2); cx.restore(); }
  }
  // sen renos: a zorra vai a propulsión de carraxe
  if (!S.renos) { cx.save(); cx.globalCompositeOperation = "lighter"; for (let i = 0; i < 6; i++) { cx.fillStyle = `rgba(255,${120 + i * 20},60,${.5 - i * .07})`; elipse(cx, eq.x - s * (1 + i * .25), eq.y + s * .1 + Math.sin(t * 30 + i) * 3, s * (.25 - i * .03), s * (.15 - i * .02)); cx.fill(); } cx.restore(); }
  // estela máxica (xa dentro de equipo/zorra) e zorra
  const inc = Math.max(-.25, Math.min(.25, (S.ty - S.y) / H * 3));
  equipoSoZorra(eq.x, eq.y, s, t, inc);
  cx.globalAlpha = 1;
  if (S.escudo > 0) escudoActivo(cx, eq.x + s * .05, eq.y - s * .25, s * .95, t, S.escudo / (S.mel.escudo3 ? 3 : 2));
}
function equipoSoZorra(x, y, s, t, inc) {
  poOuro(cx, x, y, s, t);
  zorra(cx, x, y, s, t, { cor: COR, tipo: PN, inclin: inc });
}
function hud(t, s) {
  const top = SAT + 10, ouroG = grad(cx, 0, top, 0, top + 36, [[0, "#fff3c4"], [1, "#f2c14e"]]);
  cx.textBaseline = "top"; cx.textAlign = "left";
  cx.font = "34px Lilita"; cx.lineWidth = 6; cx.strokeStyle = "rgba(15,12,40,.7)"; const ptsTxt = fmt(S.pts);
  cx.strokeText(ptsTxt, 14, top); cx.fillStyle = ouroG; cx.fillText(ptsTxt, 14, top);
  if (S.mult > 1) { const w = cx.measureText(ptsTxt).width; cx.font = "20px Lilita"; cx.fillStyle = "#9ff3ff"; cx.fillText("×" + S.mult, 22 + w, top + 8); }
  // renos (cabezas) + escudo
  for (let i = 0; i < 6; i++) { const x = 25 + i * 24, y = top + 52; cornosIcon(x, y, i < S.renos); }
  cx.globalAlpha = 1;
  for (let i = 0; i < S.escudo; i++) pon(cx, sprite("escico", 24, 26, 12, 13, g => iconaPoder(g, 28, "escudo", 0), .8), 172 + i * 19, top + 52);
  // poderes activos
  let px = 14; if (S.cascabel) { poder(cx, px + 14, top + 79, 24, t, "cascabel"); cx.font = "12px Lilita"; cx.fillStyle = "#fff"; cx.textAlign = "left"; cx.fillText("×" + S.cascabel, px + 28, top + 83); cx.textAlign = "right"; px += 40; }
  for (const [k, max] of [["bolas", 8], ["triplo", 8], ["guiados", 8], ["turbo", 4.5], ["lento", 6]]) if (S[k] > 0) { poder(cx, px + 14, top + 79, 24, t, k); cx.strokeStyle = "#fff"; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(px + 14, top + 79, 14, -Math.PI / 2, -Math.PI / 2 + TAU * S[k] / max); cx.stroke(); px += 34; }
  // récord
  cx.textAlign = "right"; cx.font = "800 10px Brico"; cx.fillStyle = "rgba(255,255,255,.7)"; cx.fillText(T("recMundial"), W - 14, top + 2);
  cx.font = "22px Lilita"; cx.lineWidth = 5; cx.strokeStyle = "rgba(15,12,40,.7)"; const rTxt = fmt(S.rec); cx.strokeText(rTxt, W - 14, top + 14); cx.fillStyle = "#fff"; cx.fillText(rTxt, W - 14, top + 14);
  cx.font = "800 11px Brico"; cx.fillStyle = "#9ff3ff";
  cx.fillText(S.recNome, W - 14, top + 40);
  // barra
  const bw = W - 28, by = top + 104, p = Math.min(1, S.pts / Math.max(1, S.rec));
  cx.fillStyle = grad(cx, 0, by - 2, 0, by + 11, [[0, "#ffe9a0"], [.5, "#c8862a"], [1, "#6a3410"]]); cx.beginPath(); cx.roundRect(12, by - 2, bw + 4, 13, 7); cx.fill();
  cx.fillStyle = "#170a2c"; cx.beginPath(); cx.roundRect(14, by, bw, 9, 5); cx.fill();
  const xp = 14 + Math.max(10, bw * p); cx.fillStyle = grad(cx, 14, 0, 14 + bw, 0, [[0, "#8a4ae0"], [.5, "#e0508a"], [1, "#ffd050"]]); cx.beginPath(); cx.roundRect(14, by, xp - 14, 9, 5); cx.fill();
  cx.fillStyle = "rgba(255,255,255,.4)"; cx.beginPath(); cx.roundRect(17, by + 1.5, Math.max(4, xp - 20), 2.5, 1.5); cx.fill(); brillo(cx, xp, by + 4, 20, "#ffd070", .6);
  medalla(cx, Math.min(W - 24, Math.max(24, xp)), by + 4, 12, true, "noxo", (g, R) => g.drawImage(RETRATO.noxo, -R * 1.24, -R * 1.12, R * 2.5, R * 2.43));
}
function cornosIcon(x, y, vivo) { medalla(cx, x, y, 11, vivo, "reno", (g, R) => { g.scale(R * 2.15, R * 2.15); g.translate(-.72, .6); renoPinta(g, 0, { capa: "#4d2378", ollo: "#ffb52e" }); }); }
// portada: o equipo voa tranquilo sobre a cidade
const casasPortada = [];
function debuxaPortada(dt) {
  const t = tempoPortada, s = U() * 1.05, m = MUNDOS[0], off = t * 60;
  fondo(m, off, t);
  neve(cx, W, H, t, .4);
  // o equipo cruza por detrás e Papá Noxo asoma por riba do panel
  const cp = $("cPortada").classList.contains("on"); if (cp && (!debuxaPortada.n || debuxaPortada.n++ % 40 === 0)) { debuxaPortada.n = debuxaPortada.n || 1; debuxaPortada.y = $("cPortada").querySelector(".caixa").getBoundingClientRect().top; }
  const yp = debuxaPortada.y || H * .4, wR = Math.min(W * .84, 460, Math.max(170, (yp - SAT - 6) / .85)), p = .5 + .5 * Math.sin(t * 1.6), Rx = W / 2, Ry = yp - wR * .3;
  cx.fillStyle = rgrad(cx, Rx, Ry, 0, wR * 1.3, [[0, `rgba(170,80,255,${.55 + p * .12})`], [.5, "rgba(90,30,170,.28)"], [1, "rgba(40,10,90,0)"]]); cx.fillRect(0, 0, W, H);
  cx.fillStyle = rgrad(cx, Rx, Ry, wR * .2, wR * 1.5, [[0, `rgba(230,170,255,${.3 + p * .12})`], [1, "rgba(170,90,255,0)"]]); cx.beginPath(); for (let r = 0; r < 14; r++) { const a = r / 14 * TAU + t * .08, q = .07 + .04 * Math.sin(r * 2.4), l = W * 2; cx.moveTo(Rx, Ry); cx.lineTo(Rx + Math.cos(a - q) * l, Ry + Math.sin(a - q) * l); cx.lineTo(Rx + Math.cos(a + q) * l, Ry + Math.sin(a + q) * l); } cx.fill();
  const xv = ((t * .11 + .55) % 1) * (W + s * 13) - s * 5, yv = Math.max(SAT + 76, yp * .34) + Math.sin(t * 1.2) * 7; poOuro(cx, xv, yv, s * .6, t); equipo(cx, xv, yv, s * .6, t, { cor: COR, tipo: PN });
  if (cp) pintaRetrato("noxo", Rx + Math.sin(t * .7) * 3, yp - wR * .4 + Math.sin(t * 1.3) * 3, wR);
  enchCasasPortada(off);
  for (const c of casasPortada) casaArq(cx, c, c.wx - off, H, ESC(), m, t);
}
function enchCasasPortada(off) { enchCasas(casasPortada, off); }

// ============================================================
// FLUXO
// ============================================================
function pausa() { if (!S || !S.xogando || S.fin || S.melAberta) return; S.xogando = false; $("cPausa").classList.add("on"); Son.musica(false); if (MEU && CHAVE) rpc("tz_tempo", { p_id: MEU, p_chave: CHAVE, p_seg: Math.floor(S.t), p_fin: false, p_apart: S.axudas }); }
function seguir() { if (!S || S.fin || S.melAberta) return; $("cPausa").classList.remove("on"); S.xogando = true; soltouEn = 0; ultMov = performance.now(); Son.musica(true); }
async function comezar() {
  Son.init(); Son.fx.clic();
  const n = $("iNome").value.trim();
  if (!n && !BOT) { const i = $("iNome"); i.classList.remove("erro"); void i.offsetWidth; i.classList.add("erro"); i.placeholder = T("nomeFalta"); i.focus(); return; }
  if (n) LS.set("tz-nome", n);
  $("cPortada").classList.remove("on"); $("lingua").style.display = "none"; $("bMudo").style.display = "none";
  // alta: unha fila nova por cada ligazón distinta pola que se entra
  if (!MEU || !CHAVE || (DE && DE !== LS.get("tz-de") && DE !== MEU)) {
    rpc("tz_alta", { p_nome: n, p_de: DE === MEU ? null : DE, p_lingua: L }).then(r => { if (r && r.id) { MEU = r.id; CHAVE = r.chave; LS.set("tz-id", MEU); LS.set("tz-chave", CHAVE); LS.set("tz-de", String(DE)); } });
  } else rpc("tz_nome", { p_id: MEU, p_chave: CHAVE, p_nome: n });
  if (LS.get("tz-intro") === "1" || BOT) arranca(); else intro();
}
// ---------- intro en catro viñetas ----------
let INTRO = null;
function pintaRetrato(k, x, y, w, tr = 0, tinte = null) { const im = RETRATO[k]; const h = w * 214 / 220; cx.drawImage(im, x - w / 2 + tr, y - h / 2, w, h); if (tinte) { cx.save(); cx.globalCompositeOperation = "source-atop"; cx.restore(); } }
const nomePN = () => PERSONAXE_NOMES[L][PN];
function intro() {
  INTRO = { i: 0, t: 0 }; $("cIntro").classList.add("on"); Son.musica(true); Son.ritmo(96, 0); pintaIntro();
}
function pintaIntro() {
  const tx = T("intro")[INTRO.i].replace("{p}", { gl: "Papá Noel", es: "Papá Noel", ca: "el Pare Noel", eu: "Bizarzuri" }[L]);
  $("introTxt").innerHTML = tx; $("introTxt").classList.remove("entra"); void $("introTxt").offsetWidth; $("introTxt").classList.add("entra");
  const nI = T("intro").length;
  $("bIntroSeg").textContent = INTRO.i === nI - 1 ? T("arrancar") : T("seguinte") + " ›";
  $("introPuntos").innerHTML = [...Array(nI).keys()].map(k => `<i class="${k === INTRO.i ? "on" : ""}"></i>`).join("");
  INTRO.t = 0; INTRO.son = 0; Son.fx.clic();
}
function avanzaIntro() { if (!INTRO) return; if (INTRO.i < T("intro").length - 1) { INTRO.i++; pintaIntro(); } else fimIntro(); }
function fimIntro() { INTRO = null; LS.set("tz-intro", "1"); $("cIntro").classList.remove("on"); arranca(); }
const CASA_RICA = { arq: "galega", w: 165, h: 150, rico: true, chX: .3, seed: 6 }, CASA_POBRE = { arq: "galega", w: 105, h: 84, rico: false, chX: .62, seed: 9, apagada: true };
function debuxaIntro(dt) {
  INTRO.t += dt; const t = tempoPortada, s = U(), i = INTRO.i, m = MUNDOS[i === 2 ? 2 : 0];
  cx.save();
  ceo(cx, W, H, t, m); lua(cx, W * .8, H * .1 + SAT, Math.min(W, H) * .06);
  const ent = Math.min(1, INTRO.t / .6), ease = 1 - Math.pow(1 - ent, 3);
  if (i === 0) {
    planoLonxe(cx, W, H, 200, m); neve(cx, W, H, t, .2);
    buzon(cx, W * .5, H * .4 + (1 - ease) * 40, s * 3, t, T("rotulo"));
  } else if (i === 1) {
    cx.fillStyle = "rgba(120,20,40,.35)"; cx.fillRect(0, 0, W, H);
    for (let k = 0; k < 16; k++) carta(cx, (k * 97 + t * 40 * (k % 3 + 1)) % (W + 80) - 40, (k * 131) % (H * .6) + H * .05, s * .9, t * (k % 2 ? 1 : -1) + k);
    // aínda é o Papá Noel de sempre (o de cagando): le as queixas e vaise anoxando
    const tr = INTRO.t > 1.3 ? Math.sin(t * 40) * s * .05 * Math.min(1, (INTRO.t - 1.3)) : 0;
    if (PN === "noel") { pintaRetrato("noel", W * .5, H * .4, Math.min(W * .78, H * .42) * (.92 + ease * .08), tr); if (INTRO.t > 1.3) { cx.fillStyle = `rgba(200,20,40,${Math.min(.28, (INTRO.t - 1.3) * .2)})`; cx.fillRect(0, 0, W, H); } }
    else { ARTE.xesto = INTRO.t < 1.3 ? "normal" : "enfado"; cx.save(); cx.translate(W * .5 + tr, H * .52); const k = (5.2 + ease * .6) * s; personaxe(cx, -k * .05, 0, k, t, PN, .4); cx.restore(); }
  } else if (i === 2) {
    const e = Math.min(W / 330, H / 640), base = H * .6; planoLonxe(cx, W, H * .74, 120 + t * 3, m);
    const x0 = W / 2 - (165 + 105 + 14) * e / 2, xp = x0 + 179 * e;
    cx.fillStyle = grad(cx, 0, base - 6, 0, H, [[0, "#8fa0dc"], [.12, "#4a5596"], [.5, "#1c2050"], [1, "#0b0c2a"]]); cx.beginPath(); cx.moveTo(0, base - 4); for (let k = 0; k <= 8; k++) cx.quadraticCurveTo((k - .5) * W / 8, base - 9 + (k % 2) * 6, k * W / 8, base - 4); cx.lineTo(W, H); cx.lineTo(0, H); cx.fill();
    casaArq(cx, CASA_RICA, x0, base, e, m, t); casaArq(cx, CASA_POBRE, xp, base, e, m, t);
    brillo(cx, x0 + 80 * e, base - 10 * e, 130 * e, "#ffb050", .4);
    for (let k = 0; k < 13; k++) { const f = k < 7 ? 0 : k < 11 ? 1 : 2, j = f === 0 ? k : f === 1 ? k - 7 : k - 11; agasallo(cx, x0 + (14 + j * 22 + f * 11 + (k * 7 % 5)) * e, base + (3 - f * 18) * e, (22 + k * 5 % 7) * e, ["#2f9a5b", "#3a6ad0", "#c8283a", "#d8a030", "#8a3fae"][k % 5], k % 3 ? "#ffe9b0" : "#ffffff", ((k * 13) % 7 - 3) * .03); }
    // e un calcetín baleiro na porta da humilde
    cx.save(); cx.translate(xp + 44 * e, base - 36 * e); cx.rotate(Math.sin(t * 1.6) * .06); cx.scale(e * .9, e * .9); cx.fillStyle = grad(cx, 12, 0, 0, 26, [[0, "#d8606a"], [1, "#6a2034"]]); cx.beginPath(); cx.moveTo(1, 2); cx.lineTo(13, 2); cx.lineTo(13, 16); cx.quadraticCurveTo(23, 18, 22, 25); cx.quadraticCurveTo(12, 29, 3, 25); cx.quadraticCurveTo(0, 22, 1, 2); cx.fill(); cx.strokeStyle = "rgba(255,230,220,.35)"; cx.lineWidth = 1; for (let k = 8; k < 24; k += 4) { cx.beginPath(); cx.moveTo(1, k); cx.lineTo(13, k); cx.stroke(); } nube(cx, [[2, 2, 3.6], [7, 1.6, 3.8], [12, 2, 3.6]], "#f2f0ea", "#8d88a8"); cx.restore(); neve(cx, W, base, t, .2);
  } else if (i === 3) {
    // A TRANSFORMACIÓN: o vermello vólvese morado de rabia
    const T0 = .9, d = INTRO.t - T0, despois = d > .15;
    if (d > 0 && !INTRO.son) { INTRO.son = 1; Son.fx.boom(); Son.fx.golpe(); setTimeout(() => Son.fx.risaMala(), 350); }
    if (despois) { // aura morada que latexa
      const p = .5 + .5 * Math.sin(t * 4);
      cx.fillStyle = rgrad(cx, W * .5, H * .4, 0, Math.max(W, H) * .7, [[0, `rgba(150,60,220,${.55 + p * .15})`], [.5, "rgba(70,20,120,.35)"], [1, "rgba(20,5,40,0)"]]); cx.fillRect(0, 0, W, H);
      cx.fillStyle = rgrad(cx, W * .5, H * .4, s * 3, Math.max(W, H) * .62, [[0, `rgba(210,150,255,${.3 + p * .15})`], [1, "rgba(170,90,255,0)"]]); cx.beginPath();
      for (let r = 0; r < 14; r++) { const a = r / 14 * TAU + t * .15, q = .07 + .04 * Math.sin(r * 2.4), L = W * 2; cx.moveTo(W * .5, H * .4); cx.lineTo(W * .5 + Math.cos(a - q) * L, H * .4 + Math.sin(a - q) * L); cx.lineTo(W * .5 + Math.cos(a + q) * L, H * .4 + Math.sin(a + q) * L); } cx.fill();
    }
    const tremor = d < 0 ? Math.sin(t * 50) * s * .08 * Math.min(1, INTRO.t / T0) : d < .5 ? Math.sin(t * 70) * s * .25 * (1 - d / .5) : 0;
    const wR = Math.min(W * .8, H * .44) * (despois ? 1 + Math.max(0, .12 - d * .2) : 1);
    pintaRetrato(despois ? "noxo" : "noel", W * .5, H * .4 + (despois ? Math.sin(t * 2) * 4 : 0), wR, tremor);
    // lóstrego: destello branco-morado
    if (d > 0 && d < .45) { cx.fillStyle = `rgba(235,210,255,${(1 - d / .45) * .9})`; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = "rgba(255,255,255,.9)"; cx.lineWidth = 3; for (let r = 0; r < 3; r++) { cx.beginPath(); let px = W * (.2 + r * .3), py = 0; cx.moveTo(px, py); while (py < H * .7) { px += (Math.random() - .5) * 60; py += 40; cx.lineTo(px, py); } cx.stroke(); } }
  } else {
    planoLonxe(cx, W, H, 400 + t * 30, m); planoMedio(cx, W, H, 600 + t * 60, m); neve(cx, W, H, t, 1);
    ARTE.xesto = "picaro";
    equipo(cx, W * .2 - (1 - ease) * 60, H * .42, s * 1.1, t, { cor: COR, tipo: PN, inclin: -.06 });
  }
  cx.restore();
}
function arranca() {
  ARTE.xesto = "picaro"; ARTE.mel = {};
  S = novo(); soltouEn = 0; ultMov = performance.now(); o_combo = 0;
  Son.musica(true);
  setTimeout(() => aviso(T("ev.inicio"), 2600, "grande"), 300);
  setTimeout(() => di(T("frases.centro")), 1800);
  setTimeout(() => aviso(T("axuda"), 3400), 4200);
}
// bocadillo de Papá Noel
let ultDita = -99;
function di(txt) { if (S) S.bocadillo = { txt, v: 0 }; }
function dita(tipo, p = .35) { if (!S || S.fase === "confesion" || S.t - ultDita < 9 || Math.random() > p) return; ultDita = S.t; const a = T("dita." + tipo); di(a[Math.floor(Math.random() * a.length)]); }
function bocadillo(t, s) {
  const b = S.bocadillo; if (!b) return; b.v += 1 / 60; if (b.v > 3.6) { S.bocadillo = null; return; }
  const al = Math.min(1, b.v / .2, (3.6 - b.v) / .3), eq = posEquipo();
  cx.save(); cx.globalAlpha = al; cx.font = "800 13px Brico";
  const maxW = Math.min(230, W * .6), pal = b.txt.split(" "), lin = [""]; for (const p of pal) { const prova = (lin[lin.length - 1] + " " + p).trim(); if (cx.measureText(prova).width > maxW) lin.push(p); else lin[lin.length - 1] = prova; }
  const w = Math.max(...lin.map(l => cx.measureText(l).width)) + 22, h = lin.length * 17 + 14;
  let x = Math.max(8, Math.min(W - w - 8, eq.x - s * .2)), y = eq.y - s * 1.55 - h; if (y < SAT + 120) y = eq.y + s * 1.1;
  const sc = .85 + .15 * Math.min(1, b.v / .15);
  cx.translate(x + w / 2, y + h / 2); cx.scale(sc, sc); cx.translate(-(x + w / 2), -(y + h / 2));
  cx.fillStyle = "rgba(255,250,240,.96)"; cx.beginPath(); cx.roundRect(x, y, w, h, 12); cx.fill();
  const cola = y > eq.y ? -1 : 1, bx = Math.max(x + 14, Math.min(x + w - 14, eq.x + 2)), by = cola > 0 ? y + h : y;
  cx.beginPath(); cx.moveTo(bx - 7, by); cx.lineTo(bx + 2, by + cola * 10); cx.lineTo(bx + 8, by); cx.fill();
  cx.fillStyle = "#231c3a"; cx.textAlign = "left"; cx.textBaseline = "top"; lin.forEach((l, k) => cx.fillText(l, x + 11, y + 8 + k * 17));
  cx.restore();
}
function confesa(txt) {
  const c = $("confesion"); c.classList.remove("on"); void c.offsetWidth;
  c.querySelector("p").textContent = txt; c.classList.add("on");
}
function baterRecord(t) {
  S.fase = "record"; S.tFase = t; S.ritmoBase = RF * 1.12 / FIN; S.rec = Math.floor(S.pts);
  clearTimeout(tT); $("toast").className = "toast"; S.bocadillo = null; S.evento = null; S.desafio = null; S.boton = null; $("bLanzar").classList.remove("on");
  Son.fx.fanfarria(); vibra([200, 100, 200]); S.trauma = .3; S.combo = 0;
  for (let i = 0; i < 8; i++) setTimeout(() => { if (S) { estoupa(W * (.2 + Math.random() * .6), H * (.15 + Math.random() * .3), ["#ffd34a", "#ff5a6e", "#9ff3ff", "#fff"], 26, 1.5); Son.fx.boom(); } }, i * 260);
  $("recVivo").classList.add("on"); setTimeout(() => $("recVivo").classList.remove("on"), 3200);
  setTimeout(() => aviso(T("sigue"), 3000, "ouro"), 3400);
}
// remata de verdade: perdeu (xa sen axudas) ou rendeuse
function remata(motivo) {
  if (!S || S.fin) return;
  S.fin = true; $("bLanzar").classList.remove("on"); $("rendirse").classList.remove("on"); $("confesion").classList.remove("on");
  Son.musica(false); Son.fx.golpe(); vibra(300); setTimeout(() => Son.fx.risa(), 500);
  const eq = posEquipo(); estoupa(eq.x, S.y, ["#5b2a86", "#2a1a3a", "#fff"], 30, 1.3); S.trauma = .8;
  if (!PROBA) { LS.set("tz-feito", "1"); LS.set("tz-seg", String(Math.floor(S.t))); }
  if (MEU && CHAVE) rpc("tz_tempo", { p_id: MEU, p_chave: CHAVE, p_seg: Math.floor(S.t), p_fin: true, p_apart: S.axudas });
  setTimeout(amosaInocente, 1400);
}
function amosaInocente() {
  const m = Math.floor(S.t / 60), sg = Math.floor(S.t % 60);
  $("iTempo").textContent = `${m} min ${String(sg).padStart(2, "0")} s`;
  $("iAxuda").innerHTML = T("axudamos", { n: S.axudas });
  $("iPeg").innerHTML = T("pegoucho", { n: esc(NOME_DE || "ancho") }); $("iFinal").textContent = T("final", { p: nomePN() });
  $("iNomeFin").style.display = LS.get("tz-nome") ? "none" : "block";
  $("iLogros").innerHTML = T("logrosN", { n: Object.keys(S.logros).length, k: Object.keys(LOGROS).length });
  $("cIno").classList.add("on");
}
function recordFinal() {
  $("bLanzar").classList.remove("on");
  Son.fx.fanfarria(); S.trauma = .3;
  for (let i = 0; i < 6; i++) setTimeout(() => { if (S) { estoupa(W * (.2 + Math.random() * .6), H * (.15 + Math.random() * .3), ["#ffd34a", "#ff5a6e", "#9ff3ff", "#fff"], 26, 1.5); Son.fx.boom(); } }, i * 260);
  setTimeout(() => { $("rPts").textContent = fmt(S.pts); $("iNome2").value = LS.get("tz-nome") || ""; $("cRecord").classList.add("on"); }, 1700);
}
function gardarRecord() {
  const n = $("iNome2").value.trim() || LS.get("tz-nome") || "Anónimo"; LS.set("tz-nome", n);
  if (MEU && CHAVE) { rpc("tz_nome", { p_id: MEU, p_chave: CHAVE, p_nome: n }); rpc("tz_tempo", { p_id: MEU, p_chave: CHAVE, p_seg: Math.floor(S.t), p_fin: true, p_apart: S.axudas }); }
  LS.set("tz-feito", "1"); LS.set("tz-seg", String(Math.floor(S.t)));
  $("cRecord").classList.remove("on"); Son.musica(false); Son.fx.risa();
  const m = Math.floor(S.t / 60), sg = Math.floor(S.t % 60);
  $("iTempo").textContent = `${m} min ${String(sg).padStart(2, "0")} s`;
  $("iAxuda").innerHTML = T("axudamos", { n: S.axudas });
  $("iPeg").innerHTML = T("pegoucho", { n: esc(NOME_DE || "ancho") }); $("iFinal").textContent = T("final", { p: nomePN() });
  $("cIno").classList.add("on");
}
const ligazon = () => location.origin + "/?de=" + (MEU || "") + "&l=" + L;
const mensaxe = () => { const a = T("msx"); return a[Math.floor(Math.random() * a.length)] + " "; };
function vinganza(xa) {
  $("cIno").classList.remove("on"); $("cPortada").classList.remove("on"); $("cVin").classList.add("on");
  $("xaPicaches").style.display = xa ? "block" : "none"; cargaRank();
}
let RANK = null, RTAB = "ino";
async function cargaRank() {
  const r = await rpc("tz_ranking", { p_id: MEU }); if (r) RANK = r; pintaRank();
}
function pintaRank() {
  const r = RANK, el = $("rank"); if (!r) { el.innerHTML = ""; return; }
  const f = s => s >= 3600 ? Math.floor(s / 3600) + " h " + Math.floor(s % 3600 / 60) + " min" : Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0") + " s";
  let h = `<div class="rtabs"><button data-r="ino" class="${RTAB === "ino" ? "on" : ""}">${T("rankIno")}</button><button data-r="roub" class="${RTAB === "roub" ? "on" : ""}">${T("rankTit")}</button></div>`;
  if (RTAB === "ino") {
    h += `<div class="rtit">${T("rankIno")} <small style="font:800 10px Brico;opacity:.6">· ${T("rankIno2")}</small></div>`;
    h += (r.inocentes || []).map((x, i) => `<div class="fila${x.eu ? " eu" : ""}"><b>${i + 1}</b><span>${esc(x.nome || "?")}</span><em>${f(x.seg)}</em></div>`).join("");
    if (r.euIno && !(r.inocentes || []).some(x => x.eu)) h += `<div class="fila eu"><b>${r.euIno.posto}</b><span>${T("teuPostoIno")}</span><em>${f(r.euIno.seg)}</em></div>`;
  } else {
    h += `<div class="rtit">${T("rankRoubado")}</div>`;
    h += (r.top || []).map((x, i) => `<div class="fila${x.eu ? " eu" : ""}"><b>${i + 1}</b><span>${esc(x.nome || "?")}<small>${x.picados} ${T("rankPicados")} · ${x.cadea} ${T("rankCadea")}</small></span><em>${f(x.seg)}</em></div>`).join("");
    if (r.eu && !(r.top || []).some(x => x.eu)) h += `<div class="fila eu"><b>${r.eu.posto}</b><span>${T("teuPosto")}<small>${r.eu.picados} ${T("rankPicados")} · ${r.eu.cadea} ${T("rankCadea")}</small></span><em>${f(r.eu.seg)}</em></div>`;
  }
  h += `<div class="rtot">${T("total", { p: r.total || 0, h: (r.horas || 0).toFixed(1).replace(".", ",") })}</div>`;
  el.innerHTML = h;
  el.querySelectorAll(".rtabs button").forEach(b => b.onclick = () => { RTAB = b.dataset.r; pintaRank(); });
}

// ============================================================
// ARRANQUE
// ============================================================
function iniciaPortada() {
  montaBandeiras();
  for (const k of ["pNoxo", "iNoxo", "cRet"]) $(k).innerHTML = `<img src="${RETRATO_IMG}" alt="" style="width:100%;display:block">`;
  // personaxes en miniatura
  $("oPN").innerHTML = Object.keys(PERSONAXES).filter(k => k !== "noelBo").map(k => `<button data-v="${k}" aria-pressed="${k === PN}"><canvas width="140" height="100"></canvas><span></span></button>`).join("");
  $("oCor").innerHTML = CORES.map(c => `<button data-v="${c}" aria-pressed="${c === COR}" style="background:${c}"></button>`).join("");
  const mini = () => document.querySelectorAll("#oPN canvas").forEach(c => { const k = c.parentNode.dataset.v, g = c.getContext("2d"); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 70, 50); zorra(g, 36, 33, 21, tempoPortada, { cor: COR, tipo: k }); });
  setInterval(mini, 80);
  for (const [id, fn] of [["oPN", v => { PN = v; LS.set("tz-pn", v); }], ["oCor", v => { COR = v; LS.set("tz-cor", v); }]])
    $(id).onclick = e => { const b = e.target.closest("button"); if (!b) return; [...b.parentNode.children].forEach(x => x.setAttribute("aria-pressed", x === b)); fn(b.dataset.v); Son.init(); Son.fx.clic(); };
  $("iNome").value = LS.get("tz-nome") || "";
  $("bXogar").onclick = comezar;
  document.querySelectorAll(".mcarta").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); escolleMellora(b.dataset.m); }));
  $("bLanzar").addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); lanza(); });
  $("cIntro").addEventListener("pointerdown", e => { if (e.target.id === "bSaltar") return; e.preventDefault(); avanzaIntro(); });
  $("bSaltar").onclick = e => { e.stopPropagation(); fimIntro(); };
  $("bGardar").onclick = gardarRecord;
  $("bVinganza").onclick = () => { const n = $("iNomeFin").value.trim(); if (n) { LS.set("tz-nome", n); if (MEU && CHAVE) rpc("tz_nome", { p_id: MEU, p_chave: CHAVE, p_nome: n }); } vinganza(false); };
  $("bWA").onclick = () => open("https://wa.me/?text=" + encodeURIComponent(mensaxe() + ligazon()), "_blank");
  $("bComp").onclick = () => navigator.share ? navigator.share({ title: T("nome"), text: mensaxe(), url: ligazon() }).catch(() => {}) : $("bCopiar").onclick();
  $("bCopiar").onclick = () => { const txt = mensaxe() + ligazon(); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => aviso(T("copiada"), 1400), () => prompt("", txt)); };
  $("bOutra").onclick = () => { $("cVin").classList.remove("on"); $("cPortada").classList.add("on"); $("lingua").style.display = ""; $("bMudo").style.display = ""; S = null; };
  $("bMudo").onclick = $("bMudo2").onclick = () => { Son.init(); const m = Son.alterna(); document.body.classList.toggle("mudo", m); };
  document.body.classList.toggle("mudo", Son.mudo());
  aplicaIdioma();
  if (DE) rpc("tz_info", { p_id: DE }).then(r => { if (r && r.nome) { NOME_DE = r.nome; aplicaIdioma(); } });
  // quen xa caeu (ou abre a súa propia ligazón) vai directo á vinganza
  if (LS.get("tz-feito") === "1" && !PROBA && (!DE || DE === MEU || DE === LS.get("tz-de"))) vinganza(true);
  if (BOT) setTimeout(comezar, 300);
}
addEventListener("visibilitychange", () => { if (!document.hidden) return; if (S && (S.fase === "confesion" || S.fase === "sen") && !S.fin) remata("renderse"); else pausa(); });
document.fonts.load("20px Lilita").finally(() => { iniciaPortada(); requestAnimationFrame(paso); });
// para probas: ?acel=10 acelera o tempo
window.__S = () => S; window.__FIN = FIN;
