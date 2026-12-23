// Desenho: cenário fixo de cada fase, objetos e personagens.
const PAL = [ // céu (alto, meio, horizonte), parede, rocha, planta, luz ambiente, altura do sol
  { a: '#173f52', b: '#d9705c', c: '#ffd08a', wall: '#2b5058', rock: '#6d7f80', leaf: '#5fc46a', amb: [.62, .56, .55], sun: .30 },
  { a: '#2f8fa0', b: '#9fd8c4', c: '#fff0bd', wall: '#6b8f86', rock: '#8a948c', leaf: '#6fce62', amb: [.60, .62, .56], sun: .62 },
  { a: '#1d7f95', b: '#86d3cf', c: '#fbe7b0', wall: '#4f8389', rock: '#82908f', leaf: '#59c081', amb: [.54, .60, .60], sun: .78 },
  { a: '#3d6f86', b: '#f0a878', c: '#ffe0a0', wall: '#8a6a5c', rock: '#8f8279', leaf: '#a9c04f', amb: [.60, .53, .48], sun: .42 },
  { a: '#274a63', b: '#d8614f', c: '#ffb765', wall: '#74484a', rock: '#84716e', leaf: '#d08a4a', amb: [.54, .43, .44], sun: .26 },
  { a: '#132c42', b: '#5d5a74', c: '#e88a6c', wall: '#38505f', rock: '#6b7880', leaf: '#4aa893', amb: [.42, .46, .52], sun: .16 },
  { a: '#0a161c', b: '#4a1f1f', c: '#ff6a35', wall: '#43302f', rock: '#6a5c5a', leaf: '#c8583a', amb: [.42, .34, .34], sun: .05 },
];
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const semente = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const tom = (h, k) => `rgb(${rgb(h).map(v => Math.max(0, Math.min(255, v * k)) | 0)})`;
const TAU = Math.PI * 2;

// parede de fundo: gruta com grandes aberturas para o mar
function pintarFundo(n) {
  const c = tela(VW, VH), x = c.getContext('2d'), p = PAL[FASES[n].pal], R = semente(n * 97 + 13);
  if (FASES[n].title) return c;
  x.fillStyle = p.wall; x.fillRect(0, 0, VW, VH);
  // camadas de rocha onduladas
  for (let i = 0; i < 34; i++) {
    const y = i * 34 + R() * 14, k = .72 + R() * .5; x.fillStyle = tom(p.wall, k); x.globalAlpha = .5; x.beginPath(); x.moveTo(0, y);
    const a = R() * 9, b = R() * 9;
    for (let u = 0; u <= VW; u += 40) x.lineTo(u, y + Math.sin(u * .006 + a) * 16 + Math.sin(u * .017 + b) * 7);
    for (let u = VW; u >= 0; u -= 40) x.lineTo(u, y + 13 + R() * 6 + Math.sin(u * .006 + a) * 16 + Math.sin(u * .017 + b) * 7);
    x.fill();
  }
  x.globalAlpha = 1;
  // conchas e fósseis gravados
  for (let i = 0; i < 16; i++) {
    const cx = R() * VW, cy = R() * VH, r = 16 + R() * 26; x.strokeStyle = tom(p.wall, 1.5); x.lineWidth = 3; x.globalAlpha = .55; x.beginPath();
    for (let a = 0; a < 15; a += .25) { const q = r * a / 15; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.stroke();
  }
  x.globalAlpha = 1;
  // aberturas
  const faixas = n == 5 ? [[150, 900]] : n == 6 ? [[110, 370], [445, 660], [735, 950]] : [[250, 565], [690, 945]];
  for (const [y0, y1] of faixas) {
    let u = 70 + R() * 60; const alto = y1 - y0;
    while (u < VW - 160) {
      const w = 190 + R() * 190, m = u + w / 2, top = y0 + R() * alto * .14, bot = y1 - R() * alto * .12, f = new Path2D();
      const N = 26, raio = []; for (let i = 0; i < N; i++) raio.push(.93 + R() * .12);
      for (let i = 0; i <= N; i++) {
        const a = i / N * TAU, q = raio[i % N], cs = Math.cos(a), sn = Math.sin(a), e = .62;
        const px = m + Math.sign(cs) * Math.abs(cs) ** e * w / 2 * q, py = (top + bot) / 2 + Math.sign(sn) * Math.abs(sn) ** e * (bot - top) / 2 * q;
        i ? f.lineTo(px, py) : f.moveTo(px, py);
      }
      x.lineJoin = 'round'; x.strokeStyle = tom(p.wall, .55); x.lineWidth = 30; x.stroke(f); x.strokeStyle = tom(p.wall, 1.35); x.lineWidth = 9; x.stroke(f);
      x.globalCompositeOperation = 'destination-out'; x.fill(f); x.globalCompositeOperation = 'source-over';
      u += w + 70 + R() * 80;
    }
  }
  return c;
}

const solidoT = (i, j) => { const b = bloco(i, j); return b == 1; };
// rocha: colunas de basalto, plantas e trepadeiras
function pintarRocha(n) {
  const c = tela(VW, VH), x = c.getContext('2d'), p = PAL[FASES[n].pal], R = semente(n * 31 + 7);
  const m = tela(VW, VH), k = m.getContext('2d'); k.fillStyle = '#fff';
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const b = bloco(i, j); if (!b) continue;
    if (b >= 5) { k.fillRect(i * T, j * T + 34, T, T); continue; }
    const v = (a, q) => !bloco(a, q), u = v(i, j - 1), d = v(i, j + 1), l = v(i - 1, j), r = v(i + 1, j);
    k.beginPath(); k.roundRect(i * T - (l ? 0 : 1), j * T - (u ? 0 : 1), T + (l ? 0 : 1) + (r ? 0 : 1), T + (u ? 0 : 1) + (d ? 0 : 1), [u && l ? 13 : 0, u && r ? 13 : 0, d && r ? 13 : 0, d && l ? 13 : 0]); k.fill();
  }
  let px = -10;
  while (px < VW) { // colunas
    const w = 26 + R() * 24; let y = -R() * 90;
    while (y < VH) {
      const h = 60 + R() * 120, t = .74 + R() * .42;
      x.fillStyle = tom(p.rock, t); x.fillRect(px, y, w, h);
      x.fillStyle = tom(p.rock, t * 1.22); x.fillRect(px + 2, y + 2, w * .3, h - 4);
      x.fillStyle = tom(p.rock, t * .68); x.fillRect(px + w * .74, y, w * .26, h);
      x.fillStyle = tom(p.rock, .36); x.fillRect(px + w - 2.5, y, 2.5, h); x.fillRect(px, y + h - 3, w, 3);
      x.fillStyle = tom(p.rock, 1.35); x.fillRect(px + 3, y, w - 7, 2);
      y += h;
    }
    px += w;
  }
  for (let i = 0; i < 5200; i++) { x.fillStyle = R() > .5 ? '#ffffff14' : '#0000001f'; const s = 1 + R() * 3; x.fillRect(R() * VW, R() * VH, s, s); }
  x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0); x.globalCompositeOperation = 'source-over';
  const grama = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (!solidoT(i, j)) continue; const X = i * T, Y = j * T;
    if (j > 0 && !bloco(i, j - 1)) { // musgo no topo
      const l = !bloco(i - 1, j), r = !bloco(i + 1, j);
      x.fillStyle = tom(p.leaf, .62); x.beginPath(); x.moveTo(X + (l ? 3 : 0), Y + 7);
      x.quadraticCurveTo(X, Y, X + (l ? 11 : 0), Y); x.lineTo(X + T - (r ? 11 : 0), Y); x.quadraticCurveTo(X + T, Y, X + T - (r ? 3 : 0), Y + 7);
      for (let q = 4; q >= 0; q--) x.lineTo(X + q * T / 5 + 5, Y + 9 + R() * 12), x.lineTo(X + q * T / 5, Y + 9); x.fill();
      x.fillStyle = tom(p.leaf, 1.05); x.fillRect(X + (l ? 9 : 0), Y, T - (l ? 9 : 0) - (r ? 9 : 0), 5);
      for (let q = 0; q < 6; q++) grama.push([X + R() * T, Y + 2, 7 + R() * 13, R()]);
    }
    if (j < H - 1 && !bloco(i, j + 1) && R() > .6) { // trepadeira
      const vx = X + 8 + R() * 30, L = 18 + R() * 62; x.strokeStyle = tom(p.leaf, .5); x.lineWidth = 3; x.beginPath(); x.moveTo(vx, Y + T - 4); x.quadraticCurveTo(vx + 8, Y + T + L / 2, vx, Y + T + L); x.stroke();
      for (let q = 6; q < L; q += 9) { x.fillStyle = tom(p.leaf, .65 + R() * .5); x.beginPath(); x.ellipse(vx + (q / 9 % 2 < 1 ? -5 : 8), Y + T + q, 7, 3.6, q / 9 % 2 < 1 ? .6 : -.6, 0, TAU); x.fill(); }
    }
  }
  return { c, grama };
}

// ---------- objetos ----------
const COR = [['#ffd98a', '#ff7a3c', '#d8391f'], ['#c9fff2', '#3fd6d0', '#1482a8']];
const LIQ = { 5: ['#ffcf5a', '#ff5a24', '#a31d12'], 6: ['#c4fff4', '#2fbfd0', '#0f5f8a'], 7: ['#e6ff9a', '#8fc23a', '#3d5a1c'] };

function concha(x, k) { // semente de fogo / concha
  if (k == 0) {
    x.fillStyle = '#ff6a35'; x.beginPath(); x.moveTo(0, -19); x.bezierCurveTo(18, -6, 15, 15, 0, 16); x.bezierCurveTo(-15, 15, -17, 0, -6, -6); x.quadraticCurveTo(-1, -9, 0, -19); x.fill();
    x.fillStyle = '#ffe28a'; x.beginPath(); x.ellipse(1, 7, 6, 7, 0, 0, TAU); x.fill();
  } else {
    x.fillStyle = '#4fe0d8'; x.beginPath(); x.moveTo(0, 15); for (let i = 0; i <= 6; i++) { const a = Math.PI * (1 + i / 6); x.quadraticCurveTo(Math.cos(a - .26) * 23, Math.sin(a - .26) * 21 + 2, Math.cos(a) * 18, Math.sin(a) * 16 + 2); } x.closePath(); x.fill();
    x.strokeStyle = '#e4fffb'; x.lineWidth = 2; x.beginPath(); for (let i = 1; i < 6; i++) { const a = Math.PI * (1 + i / 6); x.moveTo(0, 13); x.lineTo(Math.cos(a) * 15, Math.sin(a) * 14 + 2); } x.stroke();
  }
}

function olhos(x, p, t, feliz, dx) {
  const pisca = (t * .37 + p.i * .5) % 1 > .965;
  x.fillStyle = x.strokeStyle = p.i ? '#0d2b3f' : '#3a120c'; x.lineWidth = 2.6; x.lineCap = 'round';
  for (const s of [-1, 1]) {
    const ex = dx + s * 7.4;
    if (feliz) { x.beginPath(); x.arc(ex, -23, 4, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
    else if (pisca) { x.beginPath(); x.moveTo(ex - 3.5, -24); x.lineTo(ex + 3.5, -24); x.stroke(); }
    else { x.beginPath(); x.ellipse(ex, -24.5, 3.7, 5.2, 0, 0, TAU); x.fill(); x.save(); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex + 1.2, -26.6, 1.7, 0, TAU); x.fill(); x.restore(); }
  }
}
function personagem(x, p, t, perto) {
  const f = p.face, w = Math.sin(p.walk * .075), corre = Math.min(1, Math.abs(p.vx) / 290), ar = !p.g;
  const resp = Math.sin(t * 2.6 + p.i * 2) * .02, sq = p.sq || 0, feliz = perto && p.idle > 1.4 || G.won;
  x.save(); x.translate(p.x + PW / 2, p.y + PH + 1); x.scale(1.18 * (1 + sq * .22 - resp), 1.18 * (1 - sq * .24 + resp)); x.rotate(corre * f * .07);
  const passo2 = ar ? 5 : w * 7 * corre;
  if (p.i == 0) { // BRASA, raposinha com cauda de fogo
    for (let q = 0; q < 3; q++) { // cauda
      const b = Math.sin(t * 7 + q) * 3, L = 30 - q * 8; x.fillStyle = ['#e2401f', '#ff8a3a', '#ffe08a'][q];
      x.beginPath(); x.moveTo(-f * 7, -6); x.bezierCurveTo(-f * (12 + L * .5), -2 + q, -f * (16 + L * .7), -10 - L * .3, -f * (9 + L * .62) + b, -13 - L * .85 + p.vy * .012);
      x.bezierCurveTo(-f * (10 + L * .2), -14 - L * .2, -f * 10, -14, -f * 7, -14 + q); x.fill();
    }
    x.fillStyle = '#5b1a12'; x.beginPath(); x.ellipse(-6 + passo2, -2, 5, 4, 0, 0, TAU); x.ellipse(6 - passo2, -2, 5, 4, 0, 0, TAU); x.fill();
    x.fillStyle = '#ec5a2a'; x.beginPath(); x.ellipse(0, -10, 10.5, 10, 0, 0, TAU); x.fill(); x.fillStyle = '#ffe3bd'; x.beginPath(); x.ellipse(f * 3, -8, 6, 7, 0, 0, TAU); x.fill();
    const o = Math.max(-5, Math.min(5, p.vy * .012)); // orelhas
    for (const s of [-1, 1]) { x.fillStyle = '#ec5a2a'; x.beginPath(); x.moveTo(s * 3, -33); x.quadraticCurveTo(s * 11, -47 + o, s * 17, -49 + o); x.quadraticCurveTo(s * 19, -36, s * 15, -27); x.fill(); x.fillStyle = '#5b1a12'; x.beginPath(); x.moveTo(s * 8, -34); x.lineTo(s * 15.6, -45 + o); x.lineTo(s * 14.5, -32); x.fill(); }
    const g = x.createRadialGradient(-4, -32, 2, 0, -24, 20); g.addColorStop(0, '#ff9a55'); g.addColorStop(1, '#ea5226'); x.fillStyle = g; x.beginPath(); x.ellipse(0, -25, 17.5, 13.5, 0, 0, TAU); x.fill();
    x.fillStyle = '#fff0d8'; x.beginPath(); x.ellipse(f * 3 - 7, -18.5, 7.5, 5.8, .3, 0, TAU); x.ellipse(f * 3 + 7, -18.5, 7.5, 5.8, -.3, 0, TAU); x.fill();
    x.fillStyle = '#3a120c'; x.beginPath(); x.ellipse(f * 5, -19.5, 2.6, 2, 0, 0, TAU); x.fill();
    olhos(x, p, t, feliz, f * 4);
  } else { // MARÉ, axolote com guelras de coral
    x.fillStyle = '#7fdcea'; x.beginPath(); x.moveTo(-f * 5, -15); x.quadraticCurveTo(-f * 22, -19 + w * 3, -f * 31, -9 + Math.sin(t * 4) * 4 + p.vy * .01); x.quadraticCurveTo(-f * 20, -1, -f * 5, -3); x.fill();
    x.fillStyle = '#2a93b8'; x.beginPath(); x.ellipse(-6 + passo2, -2, 5, 3.6, 0, 0, TAU); x.ellipse(6 - passo2, -2, 5, 3.6, 0, 0, TAU); x.fill();
    x.fillStyle = '#46bfd6'; x.beginPath(); x.ellipse(0, -10, 10.5, 10, 0, 0, TAU); x.fill(); x.fillStyle = '#dcfff8'; x.beginPath(); x.ellipse(f * 3, -8, 6, 7, 0, 0, TAU); x.fill();
    x.lineCap = 'round'; const o = Math.max(-.5, Math.min(.5, p.vy * .0009)); // guelras
    for (const s of [-1, 1]) for (let q = 0; q < 3; q++) {
      const a = -.85 + q * .55 + Math.sin(t * 3 + q + s) * .08 + o, bx = s * 14, by = -30 + q * 5.5, ex = bx + s * Math.cos(a) * 15, ey = by + Math.sin(a) * 15;
      x.strokeStyle = '#ff7d95'; x.lineWidth = 4.6; x.beginPath(); x.moveTo(bx, by); x.lineTo(ex, ey); x.stroke();
      x.lineWidth = 2; x.strokeStyle = '#ffc0c8'; x.beginPath(); for (let u = .4; u <= 1; u += .3) { const cx = bx + (ex - bx) * u, cy = by + (ey - by) * u; x.moveTo(cx, cy - 4); x.lineTo(cx, cy + 4); } x.stroke();
    }
    const g = x.createRadialGradient(-4, -32, 2, 0, -24, 21); g.addColorStop(0, '#b8f7f2'); g.addColorStop(1, '#4cc4da'); x.fillStyle = g; x.beginPath(); x.ellipse(0, -25, 18.5, 13.5, 0, 0, TAU); x.fill();
    olhos(x, p, t, feliz, f * 3.5);
    x.strokeStyle = '#0d2b3f'; x.lineWidth = 2; x.beginPath(); x.arc(f * 3.5, -19.5, 4.5, .25, Math.PI - .25); x.stroke();
    x.fillStyle = '#ff9fae99'; x.beginPath(); x.ellipse(f * 3.5 - 12, -19, 3, 2, 0, 0, TAU); x.ellipse(f * 3.5 + 12, -19, 3, 2, 0, 0, TAU); x.fill();
  }
  x.restore();
}

function desenhar(x, fx, t, dt) { // x: objetos, fx: brilhos (metade do tamanho)
  const f = G.f, P = G.p; x.clearRect(0, 0, VW, VH);
  fx.setTransform(1, 0, 0, 1, 0, 0); fx.globalCompositeOperation = 'source-over'; fx.fillStyle = '#000'; fx.fillRect(0, 0, VW / 2, VH / 2); fx.scale(.5, .5); fx.globalCompositeOperation = 'lighter';
  const halo = (hx, hy, r, cor, a = 1) => { fx.globalAlpha = a; const g = fx.createRadialGradient(hx, hy, 0, hx, hy, r); g.addColorStop(0, cor); g.addColorStop(1, '#0000'); fx.fillStyle = g; fx.fillRect(hx - r, hy - r, r * 2, r * 2); fx.globalAlpha = 1; };
  const perto = Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y) < 80;

  x.textAlign = 'center'; x.font = '800 25px Grandstander,"Trebuchet MS",sans-serif'; x.lineWidth = 6; x.lineJoin = 'round';
  for (const [a, b, s] of f.texts) { const q = s.replace(/\{(k?)([01])\}/g, (_, k, i) => k ? TECLAS[i] : NOMES[i]); x.strokeStyle = '#0b1a1ea0'; x.strokeText(q, a * T, b * T); x.fillStyle = '#fff6ea'; x.fillText(q, a * T, b * T); }

  // lanternas de concha penduradas
  for (const [a, b] of f.lamps) { const lx = a * T, ly = b * T, s = Math.sin(t * 1.2 + a) * 3; if (!f.title) { let j = Math.floor(b); while (j > 0 && !bloco(Math.floor(a), j)) j--; x.strokeStyle = '#1b2b2d'; x.lineWidth = 3; x.beginPath(); x.moveTo(lx, (j + 1) * T); x.lineTo(lx + s, ly - 12); x.stroke(); } else { x.fillStyle = '#4a3a30'; x.fillRect(lx - 3, ly, 6, 98); }
    x.fillStyle = '#4b3527'; x.beginPath(); x.roundRect(lx + s - 12, ly - 16, 24, 7, 3); x.roundRect(lx + s - 10, ly + 13, 20, 6, 3); x.fill(); x.fillStyle = '#ffe0a0'; x.beginPath(); x.ellipse(lx + s, ly + 2, 10, 12, 0, 0, TAU); x.fill(); halo(lx + s, ly + 2, 60, '#ffb45a', .5); }

  // portal: arco de pedra com metade lava, metade água
  const o = f.portal;
  if (o) {
    const by = o.y + 58; x.lineCap = 'butt'; x.lineWidth = 17; x.strokeStyle = '#3f3a3a'; x.beginPath(); x.moveTo(o.x - 58, by); x.lineTo(o.x - 58, o.y - 12); x.arc(o.x, o.y - 12, 58, Math.PI, 0); x.lineTo(o.x + 58, by); x.stroke();
    for (const s of [0, 1]) {
      const lig = o.in[s], d = s ? 1 : -1; x.lineWidth = 7; x.strokeStyle = lig ? COR[s][0] : COR[s][2]; x.beginPath(); x.moveTo(o.x + d * 58, by); x.lineTo(o.x + d * 58, o.y - 12); x.arc(o.x, o.y - 12, 58, s ? 0 : Math.PI, Math.PI * 1.5, !!s); x.stroke();
      if (lig) { fx.strokeStyle = COR[s][1]; fx.lineWidth = 12; fx.beginPath(); fx.moveTo(o.x + d * 58, by); fx.lineTo(o.x + d * 58, o.y - 12); fx.arc(o.x, o.y - 12, 58, s ? 0 : Math.PI, Math.PI * 1.5, !!s); fx.stroke(); }
    }
    const e = Math.min(1, .16 + (o.in[0] + o.in[1]) * .2 + o.c * .6);
    for (let q = 0; q < 26; q++) { const a = q / 26 * TAU + t * (.7 + e), r = 12 + ((q * 37 % 40) + t * 18) % 42; fx.globalAlpha = e; fx.fillStyle = q % 2 ? '#ff8a4a' : '#4fd8e0'; fx.beginPath(); fx.arc(o.x + Math.cos(a) * r, o.y - 4 + Math.sin(a) * r * 1.1, 4.5, 0, TAU); fx.fill(); }
    fx.globalAlpha = 1; halo(o.x, o.y, 120, '#ffe6c0', e * .6);
  }

  for (const c of f.cps) { // fogueira-coral que guarda o progresso
    x.fillStyle = '#4b4442'; x.beginPath(); x.moveTo(c.x - 13, c.y); x.lineTo(c.x - 7, c.y - 34); x.lineTo(c.x + 7, c.y - 34); x.lineTo(c.x + 13, c.y); x.fill();
    x.fillStyle = '#6a605c'; x.beginPath(); x.roundRect(c.x - 15, c.y - 42, 30, 9, 4); x.fill();
    for (const s of [0, 1]) if (c.t[s]) { const d = s ? 6 : -6, z = Math.sin(t * 8 + s * 2) * 3; x.fillStyle = COR[s][1]; x.beginPath(); x.moveTo(c.x + d - 7, c.y - 42); x.quadraticCurveTo(c.x + d - 7, c.y - 54, c.x + d + z, c.y - 66); x.quadraticCurveTo(c.x + d + 8, c.y - 52, c.x + d + 7, c.y - 42); x.fill(); halo(c.x + d, c.y - 52, 46, COR[s][1], c.on ? .8 : .4); }
  }
  for (const d of f.doors) { // portas de basalto
    const h = d.h * (1 - d.o); if (h < 3) continue; const g = x.createLinearGradient(d.x + 8, 0, d.x + 40, 0); g.addColorStop(0, '#8a7768'); g.addColorStop(.5, '#b49b84'); g.addColorStop(1, '#5a4c45'); x.fillStyle = g; x.beginPath(); x.roundRect(d.x + 8, d.y - 4, 32, h + 4, [0, 0, 7, 7]); x.fill();
    x.fillStyle = CORID(d.id); for (let y = d.y + h - 22; y > d.y; y -= 46) { x.beginPath(); x.arc(d.x + 24, y, 6, 0, TAU); x.fill(); }
  }
  for (const l of f.lifts) { x.fillStyle = '#4a4240'; x.fillRect(l.x + l.w / 2 - 5, l.y + 8, 10, Math.max(0, l.y0 - l.y)); x.fillStyle = '#b49b84'; x.beginPath(); x.roundRect(l.x + 2, l.y, l.w - 4, 17, 7); x.fill(); x.fillStyle = CORID(l.id); x.beginPath(); x.roundRect(l.x + 14, l.y + 6, l.w - 28, 5, 3); x.fill(); }
  for (const a of f.plates) { const h = 11 - a.a * 8; x.fillStyle = '#4a4240'; x.beginPath(); x.roundRect(a.x - 26, a.y - 3, 52, 7, 3); x.fill(); x.fillStyle = CORID(a.id); x.beginPath(); x.roundRect(a.x - 20, a.y - h, 40, h, [6, 6, 0, 0]); x.fill(); if (a.on) halo(a.x, a.y - 6, 60, CORID(a.id), .7); }
  for (const l of f.levers) { x.strokeStyle = '#d8c3a4'; x.lineWidth = 7; x.lineCap = 'round'; const a = -Math.PI / 2 - .8 + l.a * 1.6; x.beginPath(); x.moveTo(l.x, l.y - 6); x.lineTo(l.x + Math.cos(a) * 38, l.y - 6 + Math.sin(a) * 38); x.stroke(); x.fillStyle = CORID(l.id); x.beginPath(); x.arc(l.x + Math.cos(a) * 40, l.y - 6 + Math.sin(a) * 40, 9, 0, TAU); x.fill(); x.fillStyle = '#4a4240'; x.beginPath(); x.arc(l.x, l.y, 17, Math.PI, 0); x.fill(); if (l.on) halo(l.x, l.y - 30, 60, CORID(l.id), .6); }
  for (const c of f.crates) { x.fillStyle = '#7d6a5b'; x.beginPath(); x.roundRect(c.x, c.y, CB, CB, 11); x.fill(); x.fillStyle = '#a48d78'; x.beginPath(); x.roundRect(c.x + 4, c.y + 3, CB - 10, CB - 13, 9); x.fill(); x.strokeStyle = '#5d4e44'; x.lineWidth = 3; x.beginPath(); for (let a = 0; a < 13; a += .3) x.lineTo(c.x + 21 + Math.cos(a) * a * .95, c.y + 19 + Math.sin(a) * a * .95); x.stroke(); }
  for (const j of f.jets) { // jatos de fogo e de água
    const v = j.d == 'd'; x.fillStyle = '#3f3a3a'; x.beginPath(); v ? x.roundRect(j.px - 17, j.py - 6, 34, 17, 5) : x.roundRect(j.px - (j.d == 'l' ? 12 : 6), j.py - 17, 18, 34, 5); x.fill();
    if (!j.on) continue; const L = Math.abs(v ? j.ey - j.py : j.ex - j.px), s = j.d == 'l' ? -1 : 1, C = COR[j.k];
    for (let u = 0; u < L; u += 9) { const z = Math.sin(u * .09 - t * 22) * 4 + Math.sin(u * .21 - t * 31) * 2, r = 7 + Math.sin(u * .13 - t * 26) * 2.4, a = v ? j.px + z : j.px + s * u, b = v ? j.py + u : j.py + z; x.fillStyle = C[1]; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); x.fillStyle = C[0]; x.beginPath(); x.arc(a, b, r * .5, 0, TAU); x.fill(); }
    fx.strokeStyle = C[1]; fx.globalAlpha = .55; fx.lineWidth = 22; fx.beginPath(); fx.moveTo(j.px, j.py); fx.lineTo(j.ex, j.ey); fx.stroke(); halo(j.ex, j.ey, 60, C[1], .8);
  }
  for (const s of f.gems) { const a = s.got ? (G.t - s.got) / .4 : 0; if (a > 1) continue; x.save(); x.globalAlpha = 1 - a; x.translate(s.x, s.y + Math.sin(t * 2.4 + s.x) * 5 - a * 40); x.scale(1 + a * .6, 1 + a * .6); x.rotate(Math.sin(t * 1.5 + s.y) * .12); concha(x, s.k); x.restore(); halo(s.x, s.y, 46, COR[s.k][1], .4 * (1 - a)); }

  if (G.dead <= 0) for (const p of P) {
    x.globalAlpha = 1; personagem(x, p, t, perto); halo(p.x + 15, p.y + 14, 84, COR[p.i][1], .2);
    x.font = '700 17px Figtree,"Segoe UI",sans-serif'; x.lineWidth = 5; x.strokeStyle = '#0b1a1ec0'; if (!f.title) { const ny = p.y - 27 - (perto && p.i ? 19 : 0); x.strokeText(NOMES[p.i], p.x + 15, ny); x.fillStyle = COR[p.i][0]; x.fillText(NOMES[p.i], p.x + 15, ny); }
  }

  for (const q of f.pools) { // líquidos na frente dos pés
    const C = LIQ[q.t], x0 = q.x * T, x1 = x0 + q.w * T, y = q.y * T + 7, fundo = q.y * T + (bloco(q.x, q.y + 1) ? T : 46);
    const onda = u => { let v = Math.sin(u * .045 + t * 2.4) * 2.6 + Math.sin(u * .1 - t * 1.7) * 1.4; for (const p of P) if (p.wet == q.t) { const d = Math.abs(u - p.x - 15); if (d < 60) v += Math.cos(d * .11) * (1 - d / 60) * Math.min(5, Math.abs(p.vx) * .02 + 1.5); } return y + v; };
    const g = x.createLinearGradient(0, y, 0, fundo); g.addColorStop(0, C[1]); g.addColorStop(1, C[2]); x.fillStyle = g; x.globalAlpha = q.t == 6 ? .86 : .96; x.beginPath(); x.moveTo(x0, fundo); for (let u = x0; u <= x1; u += 6) x.lineTo(u, onda(u)); x.lineTo(x1, fundo); x.fill(); x.globalAlpha = 1;
    x.strokeStyle = C[0]; x.lineWidth = 4; x.beginPath(); for (let u = x0; u <= x1; u += 6) x.lineTo(u, onda(u)); x.stroke();
    x.fillStyle = C[0]; for (let b = 0; b < q.w * 2; b++) { const c = (t * (.35 + b % 3 * .12) + b * .37) % 1; x.globalAlpha = .7 * (1 - c); x.beginPath(); x.arc(x0 + 14 + (b * 53) % (q.w * T - 28), fundo - 6 - c * 28, 2 + b % 3 + c * 2, 0, TAU); x.fill(); } x.globalAlpha = 1;
    if (q.t != 6) { fx.fillStyle = C[1]; fx.globalAlpha = q.t == 5 ? .5 : .2; fx.fillRect(x0 + 4, y, x1 - x0 - 8, 22); fx.globalAlpha = 1; }
    if (q.t == 5 && Math.random() < dt * 5) pts.push({ x: x0 + Math.random() * (x1 - x0), y, vx: (Math.random() - .5) * 30, vy: -60 - Math.random() * 90, g: -10, r: 2.5, v: 1.3, m: 1.3, c: '#ff9a4a' });
  }
  const folha = PAL[FASES[G.n].pal].leaf; // grama que balança e se dobra
  for (const lado of [0, 1]) { x.fillStyle = tom(folha, lado ? 1.15 : .8); x.beginPath(); for (const [a, b, h, r] of ARTE.grama) { if ((r > .5 ? 1 : 0) != lado) continue; let d = Math.sin(t * 1.6 + a * .02 + r) * 3; for (const p of P) { const q = a - p.x - 15; if (Math.abs(q) < 34 && Math.abs(p.y + PH - b) < 14) d += Math.sign(q) * (34 - Math.abs(q)) * .4; } x.moveTo(a - 2.4, b); x.quadraticCurveTo(a - 1 + d * .3, b - h * .6, a + d, b - h); x.quadraticCurveTo(a + 1.5 + d * .3, b - h * .5, a + 2.4, b); } x.fill(); }

  for (let i = pts.length - 1; i >= 0; i--) { const q = pts[i]; q.v -= dt; if (q.v <= 0) { pts.splice(i, 1); continue; } q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; const c = q.solid ? x : fx; c.globalAlpha = Math.min(1, q.v / q.m * 1.6); c.fillStyle = q.c; c.beginPath();
    if (q.heart) { const s = q.r; c.moveTo(q.x, q.y + s); c.bezierCurveTo(q.x - s * 1.8, q.y - s * .3, q.x - s * .8, q.y - s * 1.5, q.x, q.y - s * .4); c.bezierCurveTo(q.x + s * .8, q.y - s * 1.5, q.x + s * 1.8, q.y - s * .3, q.x, q.y + s); } else c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); c.globalAlpha = 1; }
  for (const p of P) if (G.dead <= 0 && Math.random() < dt * (p.i ? 5 : 12)) pts.push({ x: p.x + 15 - p.face * (p.i ? 24 : 22), y: p.y + (p.i ? 26 : 4), vx: (Math.random() - .5) * 26, vy: p.i ? 12 : -46, g: p.i ? 160 : -30, r: 2 + Math.random() * 2, v: .7, m: .7, c: COR[p.i][p.i ? 1 : 0] });
  if (perto && P[0].idle > 1.4 && P[1].idle > 1.4 && Math.random() < dt * 1.8) pts.push({ x: (P[0].x + P[1].x) / 2 + 15 + (Math.random() - .5) * 24, y: Math.min(P[0].y, P[1].y) - 22, vx: (Math.random() - .5) * 16, vy: -38, r: 7, v: 1.7, m: 1.7, c: '#ff6d86', heart: 1, solid: 1 });
}
const CORID = id => ({ a: '#ffd23f', b: '#ff8fb0', c: '#b6f06a', d: '#ffffff', l: '#ffd23f', p: '#ff8fb0', q: '#b6f06a' })[id];
const pts = [], ARTE = { grama: [] };
function estouro(x, y, c, n, v = 220, g = 500, solid) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = v * (.3 + Math.random() * .7), m = .4 + Math.random() * .6; pts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * .3, g, r: 2 + Math.random() * 4, v: m, m, c, solid }); } }
