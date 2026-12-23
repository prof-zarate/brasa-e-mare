// Regras do jogo, sem desenho: 120 passos por segundo.
const PW = 30, PH = 38, VEL = 310, PULO = 735, GRAV = 2250, CB = 44, FUNDO = 14;
const G = { n: 0, f: null, p: [], t: 0, inp: [{}, {}], ev: [], state: 'title', dead: 0, deaths: 0, time: 0 };
const ev = (k, x, y, o) => G.ev.push({ k, x, y, o });

function carregar(n) {
  const f = G.f = novaFase(FASES[n]); G.n = n;
  f.plates = f.plates.map(([x, y, id]) => ({ x: x * T + 24, y: y * T, id, on: false, a: 0 }));
  f.levers = f.levers.map(([x, y, id]) => ({ x: x * T + 24, y: y * T, id, on: false, a: 0, near: [0, 0] }));
  f.doors = f.doors.map(([x, y, h, id]) => ({ x: x * T, y: y * T, h: h * T, id, o: 0 }));
  f.lifts = f.lifts.map(l => ({ x: l.x * T, w: l.w * T, y: l.y0 * T, y0: l.y0 * T, y1: l.y1 * T, id: l.id, dy: 0 }));
  f.jets = f.jets.map(j => ({ ...j, px: j.d == 'd' ? j.x * T + 24 : j.x * T, py: j.d == 'd' ? j.y * T : j.y * T + 24, ex: 0, ey: 0, on: true }));
  f.crates = f.crates.map(([x, y]) => ({ x: x * T, y: y * T - CB, vy: 0, vx: 0 }));
  f.gems = f.gems.map(([x, y, k]) => ({ x: x * T + 24, y: y * T + 20, k, got: 0 }));
  f.cps = f.cps.map(([x, y]) => ({ x: x * T + 24, y: y * T, t: [0, 0], on: false }));
  f.portal = f.portal && { x: f.portal[0] * T + 24, y: f.portal[1] * T - 58, in: [0, 0], c: 0 };
  G.cp = null; G.dead = 0; G.deaths = 0; G.time = 0; G.won = false; G.ev.length = 0; G.wallDirty = true;
  G.p = [0, 1].map(i => ({ i, x: 0, y: 0, vx: 0, vy: 0, g: false, co: 0, bf: 0, face: i ? -1 : 1, held: false, jumping: false, sq: 0, walk: 0, idle: 0, lift: null, wet: 0 }));
  nascer();
}
function nascer() {
  G.p.forEach((p, i) => {
    const s = G.f.spawn[i];
    p.x = G.cp ? G.cp.x + (i ? 22 : -22) - PW / 2 : s[0] * T + 24 - PW / 2;
    p.y = (G.cp ? G.cp.y : s[1] * T) - PH; p.vx = p.vy = 0; p.lift = null;
  });
}
const bloco = (x, y) => x < 0 || x >= W ? 1 : y < 0 ? 1 : y >= H ? 0 : G.f.g[y * W + x];
const ativo = id => G.f.plates.some(a => a.id == id && a.on) || G.f.levers.some(a => a.id == id && a.on);
const hit = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

// retângulos sólidos que tocam a caixa dada
function solidos(x, y, w, h, menos) {
  const o = [], f = G.f;
  for (let j = Math.floor(y / T); j <= Math.floor((y + h - .01) / T); j++)
    for (let i = Math.floor(x / T); i <= Math.floor((x + w - .01) / T); i++) {
      const b = bloco(i, j); if (!b) continue;
      const d = b >= 5 ? FUNDO : 0;
      if (y + h > j * T + d) o.push([i * T, j * T + d, T, T - d]);
    }
  for (const d of f.doors) { const hh = d.h * (1 - d.o); if (hh > 4 && hit(x, y, w, h, d.x + 8, d.y, 32, hh)) o.push([d.x + 8, d.y, 32, hh]); }
  for (const c of f.crates) if (c !== menos && hit(x, y, w, h, c.x, c.y, CB, CB)) o.push([c.x, c.y, CB, CB, c]);
  return o;
}
function moverX(p, dx) {
  p.x += dx;
  for (const s of solidos(p.x, p.y, PW, PH)) {
    if (!hit(p.x, p.y, PW, PH, ...s)) continue;
    const sobe = p.y + PH - s[1];
    if (p.g && sobe <= FUNDO + 2 && !solidos(p.x, s[1] - PH, PW, PH).length) { p.y = s[1] - PH; continue; }
    if (s[4] && p.g) { // empurra a pedra
      const c = s[4], ant = c.x, alvo = c.x + dx * .55;
      if (!solidos(alvo, c.y, CB, CB - 1, c).length && !G.p.some(q => q !== p && hit(q.x, q.y, PW, PH, alvo, c.y, CB, CB))) { c.x = alvo; c.vx = dx; }
      p.push = .1; if (c.x == ant) p.vx = 0;
    } else p.vx = 0;
    p.x = dx > 0 ? s[0] - PW : s[0] + s[2];
  }
}
function moverY(p, dy) {
  const antes = p.y + PH; p.y += dy; const eraG = p.g; p.g = false;
  for (const s of solidos(p.x, p.y, PW, PH)) {
    if (!hit(p.x, p.y, PW, PH, ...s)) continue;
    if (dy > 0) { p.y = s[1] - PH; p.g = true; } else { p.y = s[1] + s[3]; }
    if (dy > 0 && !eraG && p.vy > 260) { p.sq = Math.min(1, p.vy / 800); ev('land', p.x + 15, p.y + PH, p); }
    p.vy = 0;
  }
  p.lift = null;
  if (p.vy >= 0) for (const l of G.f.lifts) {
    const b = p.y + PH;
    if (p.x + PW > l.x && p.x < l.x + l.w && antes <= l.y + 8 && b >= l.y - 1) { p.y = l.y - PH; p.vy = 0; p.g = true; p.lift = l; }
  }
}
function passo(dt) {
  const f = G.f; G.t += dt;
  if (G.dead > 0) { G.dead -= dt; if (G.dead <= 0) { nascer(); ev('back'); } return; }
  if (!G.won) G.time += dt;

  for (const l of f.lifts) {
    const a = ativo(l.id) ? l.y1 : l.y0, d = Math.max(-125 * dt, Math.min(125 * dt, a - l.y));
    l.y += d; l.dy = d; for (const p of G.p) if (p.lift === l) p.y += d;
  }
  for (const d of f.doors) {
    const a = ativo(d.id), n = Math.max(0, Math.min(1, d.o + (a ? 2.4 : -1.8) * dt));
    if (n == d.o) continue;
    const caixas = [...G.p.map(p => [p.x, p.y, PW, PH]), ...f.crates.map(c => [c.x, c.y, CB, CB])];
    if (n < d.o && caixas.some(c => hit(...c, d.x + 8, d.y, 32, d.h * (1 - n)))) continue;
    if ((d.o == 0 && a) || (d.o == 1 && !a)) ev('door', d.x + 24, d.y + d.h / 2);
    d.o = n; G.wallDirty = true;
  }
  for (const c of f.crates) {
    c.vy = Math.min(900, c.vy + GRAV * dt); c.y += c.vy * dt;
    for (const s of solidos(c.x, c.y, CB, CB, c)) { c.y = s[1] - CB; if (c.vy > 300) ev('land', c.x + 22, c.y + CB); c.vy = 0; }
  }
  G.p.forEach((p, i) => {
    const k = G.won ? {} : G.inp[i], dir = (k.r ? 1 : 0) - (k.l ? 1 : 0);
    p.push = Math.max(0, (p.push || 0) - dt);
    const ac = (p.g ? 3400 : 2300) * dt, alvo = dir * VEL;
    p.vx += Math.max(-ac, Math.min(ac, alvo - p.vx));
    if (dir) p.face = dir;
    p.idle = dir || !p.g ? 0 : p.idle + dt;
    if (k.j && !p.held) p.bf = .12; p.held = !!k.j;
    p.co = p.g ? .08 : p.co - dt; p.bf -= dt;
    if (p.bf > 0 && p.co > 0) { p.vy = -PULO; p.co = p.bf = 0; p.g = false; p.jumping = true; p.lift = null; p.sq = -.7; ev('jump', p.x + 15, p.y + PH, p); }
    if (p.jumping && !k.j && p.vy < -260) p.vy = -260;
    if (p.vy >= 0) p.jumping = false;
    p.vy = Math.min(900, p.vy + GRAV * dt);
    if (p.vx) moverX(p, p.vx * dt);
    moverY(p, p.vy * dt);
    p.x = Math.max(T * .5, Math.min(VW - T * .5 - PW, p.x));
    p.sq += -p.sq * Math.min(1, dt * 11);
    if (p.g) p.walk += Math.abs(p.vx) * dt;
    // líquidos
    p.wet = 0; const by = Math.floor((p.y + PH + 3) / T);
    if (p.y + PH + 3 > by * T + FUNDO) for (const cx of [p.x + 8, p.x + PW - 8]) {
      const b = bloco(Math.floor(cx / T), by);
      if (b >= 5) { p.wet = b; if (b == TOX || b == (i ? LAVA : AGUA)) return morrer(p); }
    }
    if (p.y > VH + 60) f.title ? nascer() : morrer(p);
  });
  if (G.dead > 0) return;

  for (const a of f.plates) {
    const era = a.on;
    a.on = G.p.some(p => p.g && Math.abs(p.y + PH - a.y) < 4 && p.x + PW > a.x - 20 && p.x < a.x + 20)
      || f.crates.some(c => Math.abs(c.y + CB - a.y) < 4 && c.x + CB > a.x - 14 && c.x < a.x + 14);
    if (era != a.on) ev(a.on ? 'plate' : 'unplate', a.x, a.y);
    a.a += ((a.on ? 1 : 0) - a.a) * Math.min(1, dt * 16);
  }
  for (const l of f.levers) {
    G.p.forEach((p, i) => { const n = Math.abs(p.x + 15 - l.x) < 24 && Math.abs(p.y + PH - l.y) < 30; const v = p.vx > 20 ? true : p.vx < -20 ? false : l.on; if (n && v != l.on) { l.on = v; ev('plate', l.x, l.y - 20); } });
    l.a += ((l.on ? 1 : 0) - l.a) * Math.min(1, dt * 12);
  }
  for (const j of f.jets) {
    j.on = !(j.off && ativo(j.off)); if (!j.on) { j.ex = j.px; j.ey = j.py; continue; }
    const dono = G.p[j.k], alvo = G.p[1 - j.k];
    let x = j.px, y = j.py; const dx = j.d == 'r' ? 4 : j.d == 'l' ? -4 : 0, dy = j.d == 'd' ? 4 : 0;
    for (let n = 0; n < 480; n++) {
      x += dx; y += dy;
      if (solidos(x - 1, y - 1, 2, 2).length) break;
      if (dy ? (x > dono.x - 4 && x < dono.x + PW + 4 && y > dono.y + 4 && y < dono.y + PH) : (y > dono.y && y < dono.y + PH && Math.abs(x - dono.x - 15) < 5)) { ev('shield', x, y, j.k); break; }
    }
    j.ex = x; j.ey = y;
    const bx = Math.min(j.px, x) - (dy ? 7 : 0), by = Math.min(j.py, y) - (dy ? 0 : 7), bw = Math.abs(x - j.px) + (dy ? 14 : 0), bh = Math.abs(y - j.py) + (dy ? 0 : 14);
    if (hit(alvo.x + 8, alvo.y + 9, PW - 16, PH - 12, bx, by, bw, bh)) return morrer(alvo);
  }
  for (const s of f.gems) if (!s.got) { const p = G.p[s.k]; if (Math.hypot(p.x + 15 - s.x, p.y + 19 - s.y) < 36) { s.got = G.t; ev('gem', s.x, s.y, s.k); } }
  for (const c of f.cps) {
    G.p.forEach((p, i) => { if (Math.abs(p.x + 15 - c.x) < 46 && Math.abs(p.y + PH - c.y) < 60) c.t[i] = 1; });
    if (!c.on && c.t[0] && c.t[1]) { c.on = true; G.cp = c; ev('cp', c.x, c.y - 50); }
  }
  const o = f.portal;
  if (o && !G.won) {
    G.p.forEach((p, i) => { const n = Math.hypot(p.x + 15 - o.x, p.y + 19 - o.y - 34) < 62; if (n && !o.in[i]) ev('enter', o.x, o.y, i); o.in[i] = n ? 1 : 0; });
    o.c = o.in[0] && o.in[1] ? o.c + dt : Math.max(0, o.c - dt * 2);
    if (o.c > .9) { G.won = true; ev('win', o.x, o.y); }
  }
}
function morrer(p) { if (G.dead > 0 || G.won) return; G.dead = .95; G.deaths++; G.fell = p.i; ev('die', p.x + 15, p.y + 19, p); }
