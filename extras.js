// ============================================================
// TURBOZORRA · xefes, melloras, logros e vibración
// ============================================================
const vibra = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };

// ---------- estado inicial (engádese ao de novo()) ----------
function estadoExtras() {
  return {
    xefe: null, proxXefe: PROBA ? 14 : 255 + Math.random() * 30, xefesFeitos: 0, xefesTotal: 0, proxPr: [],
    mel: {}, melAberta: false, proxMellora: PROBA ? 7 : 140 + Math.random() * 20,
    logros: {}, colaLogros: [], logroAmosa: 0, ultGolpe: 0, lanzamentos: 0, barrios: 1, ultLogroCheck: 0,
  };
}

// ============================================================
// XEFES: helicóptero de reparto, fábrica de xoguetes voadora e os Reis Magos
// ============================================================
const XEFES = { heli: { vida: 26, cad: 1.1 }, fabrica: { vida: 38, cad: .85 }, reis: { vida: 48, cad: 1.25 } };
function iniciaXefe(t) {
  const tipo = ["heli", "fabrica", "reis"][S.xefesTotal % 3], d = XEFES[tipo];
  S.xefe = { tipo, x: W + U() * 3, y: H * .35, t: 0, seg: 1.5, vida: PROBA ? 8 : d.vida, max: PROBA ? 8 : d.vida, estado: "entra", dur: 42, dano: 0, tm: 0 };
  S.xefesTotal++;
  aviso(T("xefe.chega." + tipo), 2800, "perigo"); Son.fx.rival(); vibra([80, 60, 80]);
  Son.cancion(4); S.evento = null; S.desafio = null;
}
function fimXefe(gañou) {
  const X = S.xefe; S.xefe = null; S.proxXefe = S.t + (PROBA ? 25 : 255 + Math.random() * 30);
  Son.cancion(MUNDOS[S.mundo].son);
  if (gañou) { S.xefesFeitos++; vibra([120, 60, 220]); }
}
function actualizaXefe(dt, gdt, t, s, eq) {
  if (!S.xefe) {
    if (S.fase === "xogo" && t >= S.proxXefe && !S.boton && !S.melAberta) iniciaXefe(t);
  } else {
    const X = S.xefe, xd = W * .76;
    X.t += gdt; X.dano = Math.max(0, X.dano - dt * 3);
    if (X.estado === "entra") { X.x += (xd - X.x) * (1 - Math.exp(-2.2 * dt)); if (Math.abs(X.x - xd) < 3) X.estado = "loita"; }
    else if (X.estado === "loita") {
      X.y = H * .34 + Math.sin(X.t * .8) * H * .17;
      X.seg -= gdt; if (X.seg <= 0) { disparaXefe(X, s, eq); X.seg = XEFES[X.tipo].cad * (.8 + Math.random() * .4); }
      // arma especial da loita: foguetes teledirixidos automáticos contra o xefe
      S.ultXefeTiro = (S.ultXefeTiro || 0) - dt;
      if (S.ultXefeTiro <= 0) { S.ultXefeTiro = S.mel.canon ? .26 : .42; S.balas.push({ x: eq.x + s * .6, y: S.y - s * .3, f: 0, vy: -H * .15, tipo: "guiado", aoXefe: true }); Son.fx.disparo(); }
      if (X.t > X.dur) { X.estado = "foxe"; aviso(T("xefe.foxe"), 1800); }
      if (S.fase !== "xogo") X.estado = "foxe";
    } else if (X.estado === "foxe") { X.x += W * .7 * dt; X.y -= H * .25 * dt; if (X.x > W * 1.5) fimXefe(false); }
    else if (X.estado === "morre") {
      X.tm += dt; if (Math.random() < dt * 14) estoupa(X.x + (Math.random() - .5) * s * 2, X.y + (Math.random() - .5) * s * 1.5, ["#ffd34a", "#ff7a3a", "#fff", "#5b2a86"], 14, 1.2);
      X.y += H * .2 * dt * X.tm; if (X.tm > 1.6) fimXefe(true);
    }
  }
  // proxectís dos xefes
  const ch = choques();
  for (const p of S.proxPr) {
    p.x += p.vx * gdt; p.y += p.vy * gdt; if (p.g) p.vy += p.g * gdt; p.f += gdt;
    if (p.morto) continue;
    for (const c of ch) if (Math.hypot(p.x - c.x, p.y - c.y) < c.r + p.r * (senAxuda() ? .95 : .7)) {
      if (S.turbo > 0) { rompe(p, true); } else if (S.invuln <= 0) golpe(p); break;
    }
    if (!p.pasou && p.x < eq.x - s * .6) { p.pasou = true; }
  }
  S.proxPr = S.proxPr.filter(p => !p.morto && p.x > -s * 2 && p.y < H + s && p.y > -s * 3);
}
function disparaXefe(X, s, eq) {
  const erro = (senAxuda() ? .3 : 1.1 + perigo()) * s, alvo = S.y + (Math.random() - .5) * 2 * erro;
  const mira = (vel) => { const dx = eq.x - X.x, dy = alvo - X.y, d = Math.hypot(dx, dy); return [dx / d * vel, dy / d * vel]; };
  if (X.tipo === "heli") {
    const [vx, vy] = mira(W * .42); S.proxPr.push({ tipo: "paquete", x: X.x - s * .3, y: X.y + s * .4, vx, vy, r: s * .25, f: 0 });
  } else if (X.tipo === "fabrica") {
    const n = Math.random() < .35 ? 3 : 1, lista = ["arana", "rata", "cucaracha", "brocoli"];
    for (let k = 0; k < n; k++) { const [vx, vy] = mira(W * .45); S.proxPr.push({ tipo: lista[Math.floor(Math.random() * lista.length)], x: X.x - s * .5, y: X.y + s * .2, vx, vy: vy + (k - (n - 1) / 2) * H * .12, r: s * .26, f: 0 }); }
  } else {
    for (let k = -1; k <= 1; k++) { const [vx, vy] = mira(W * .38); S.proxPr.push({ tipo: "ouro", x: X.x - s * .4, y: X.y, vx, vy: vy + k * H * .14, r: s * .17, f: 0 }); }
  }
  Son.fx.disparo();
}
// unha bala nosa toca o xefe?
function balaXefe(b) {
  const X = S.xefe; if (!X || X.estado !== "loita") return false;
  const s = U(); if (Math.abs(b.x - X.x) > s * 1.3 || Math.abs(b.y - X.y) > s * 1.0) return false;
  X.vida -= b.tipo === "guiado" ? 1 : .6; X.dano = 1; estoupa(b.x, b.y, ["#ffd34a", "#fff"], 6, .6);
  if (X.vida <= 0) {
    X.estado = "morre"; X.tm = 0; S.trauma = Math.min(1, S.trauma + .7); Son.fx.boom(); Son.fx.fanfarria();
    const p = Math.max(100, Math.round(2600 * kBonus() / 10) * 10); S.pts += p; aviso(T("xefe.derrota", { p: fmt(p) }), 2600, "ouro");
    S.proxPr.forEach(q => q.morto = true);
  }
  return true;
}
function debuxaXefe(t, s) {
  const X = S.xefe;
  for (const p of S.proxPr) proxectil(cx, p.x, p.y, s * 1.1, t + p.f, p.tipo);
  if (!X) return;
  if (X.estado === "morre") { cx.save(); cx.translate(X.x, X.y); cx.rotate(X.tm * .6); xefe(cx, 0, 0, s * 1.3, t, X.tipo, 1); cx.restore(); }
  else xefe(cx, X.x, X.y, s * 1.3, t, X.tipo, X.dano);
  if (X.dano > .5) { cx.save(); cx.globalCompositeOperation = "lighter"; cx.fillStyle = `rgba(255,255,255,${X.dano * .25})`; elipse(cx, X.x, X.y, s * 1.4, s * 1.1); cx.fill(); cx.restore(); }
}
function hudXefe(t, s) {
  const X = S.xefe; if (!X || X.estado === "morre") return;
  const top = SAT + 124, w = W - 28;
  cx.save(); cx.fillStyle = "rgba(14,12,40,.65)"; cx.beginPath(); cx.roundRect(10, top - 4, W - 20, 34, 10); cx.fill();
  cx.font = "13px Lilita"; cx.textAlign = "left"; cx.textBaseline = "top"; cx.fillStyle = "#ff8a9a"; cx.fillText(T("xefe.nome." + X.tipo), 18, top);
  cx.fillStyle = "rgba(255,255,255,.15)"; cx.beginPath(); cx.roundRect(18, top + 17, w - 16, 8, 4); cx.fill();
  cx.fillStyle = grad(cx, 18, 0, w, 0, [[0, "#ff5a6e"], [1, "#ffb03a"]]); cx.beginPath(); cx.roundRect(18, top + 17, Math.max(4, (w - 16) * X.vida / X.max), 8, 4); cx.fill();
  cx.restore();
}

// ============================================================
// MELLORAS: escolles unha de dúas e vese no trineo ou nos renos
// ============================================================
const MELLORAS = ["canon", "iman", "renoExtra", "patins", "escudo3", "cascabeis", "turbo"];
function actualizaMellora(t) {
  if (S.fase !== "xogo" || S.xefe || S.melAberta || S.boton || t < S.proxMellora) return;
  const libres = MELLORAS.filter(m => !S.mel[m]).sort(() => Math.random() - .5).slice(0, 2);
  if (libres.length < 2) { S.proxMellora = 1e9; return; }
  S.melAberta = true; S.xogando = false; Son.fx.aviso(); vibra(40);
  const c = $("cMellora"); c.classList.add("on");
  c.querySelectorAll(".mcarta").forEach((b, i) => {
    const id = libres[i]; b.dataset.m = id;
    b.querySelector("b").textContent = T("mel." + id + ".t"); b.querySelector("small").textContent = T("mel." + id + ".d");
    const g = b.querySelector("canvas").getContext("2d"); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 90, 70); iconaMellora(g, 45, 38, 40, id, tempoPortada);
  });
  if (BOT) setTimeout(() => escolleMellora(libres[0]), 300);
}
function escolleMellora(id) {
  if (!S || !S.melAberta) return;
  S.mel[id] = true; ARTE.mel = S.mel; S.melAberta = false; $("cMellora").classList.remove("on");
  if (id === "renoExtra") S.renos = Math.min(6, S.renos + 2);
  if (id === "escudo3") S.escudo = 3;
  if (id === "cascabeis") S.cascabel = 3;
  Son.fx.poder(); vibra(30); aviso("✦ " + T("mel." + id + ".t"), 1600, "bo");
  S.xogando = true; soltouEn = 0; ultMov = performance.now(); S.proxMellora = S.t + (PROBA ? 18 : 200 + Math.random() * 30);
}
// imán: os poderes achéganse á zorra
function imanPoderes(dt, eq) { if (!S.mel.iman) return; for (const p of S.pods) { const dx = eq.x - p.x, dy = S.y - p.y, d = Math.hypot(dx, dy); if (d < W * .6) { p.x += dx / d * W * .5 * dt; p.y += dy / d * W * .5 * dt; } } }

// ============================================================
// LOGROS
// ============================================================
const LOGROS = {
  primeira: () => S.entregas >= 1, repartos50: () => S.entregas >= 50, repartos150: () => S.entregas >= 150,
  roces25: () => S.st.roces >= 25, roces100: () => S.st.roces >= 100, limpo: () => S.t - S.ultGolpe >= 60 && S.t > 60,
  manada: () => S.renos >= 6, poderes10: () => S.st.poderes >= 10, lanza3: () => S.lanzamentos >= 3,
  xefe1: () => S.xefesFeitos >= 1, xefe3: () => S.xefesFeitos >= 3, tuneada: () => Object.keys(S.mel).length >= 3,
  barrios5: () => S.barrios >= 5, dez: () => S.t >= 600, combo5: () => S.mult >= 5,
};
function actualizaLogros(t) {
  if (t - S.ultLogroCheck > .5) {
    S.ultLogroCheck = t;
    for (const [id, f] of Object.entries(LOGROS)) if (!S.logros[id] && f()) { S.logros[id] = true; S.colaLogros.push(id); }
  }
  if (S.colaLogros.length && S.fase !== "confesion" && performance.now() > S.logroAmosa) {
    const id = S.colaLogros.shift(), el = $("logro");
    el.querySelector("b").textContent = T("logros." + id); el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
    S.logroAmosa = performance.now() + 2600; Son.fx.renoVolve(); vibra(40);
  }
}
