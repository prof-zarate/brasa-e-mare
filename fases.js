// Fases. Mapa de 40 x 23 blocos de 48 px. y cresce para baixo.
// Blocos: 1 rocha, 5 lava, 6 água, 7 poça tóxica
const T = 48, W = 40, H = 23, VW = 1920, VH = 1080;

function novaFase(def) {
  const g = new Uint8Array(W * H);
  const f = { g, plates: [], levers: [], doors: [], lifts: [], jets: [], crates: [], gems: [], cps: [], lamps: [], texts: [], pools: [], ...def };
  const r = (x, y, w, h, t = 1) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H) g[j * W + i] = t; };
  const pool = (x, w, y, t) => { r(x, y, w, 1, t); f.pools.push({ x, w, y, t }); };
  if (!def.title) { r(0, 0, 1, H); r(39, 0, 1, H); r(0, 0, 40, 1); }
  r(0, 20, 40, 3);
  def.build(r, pool, f);
  return f;
}
const LAVA = 5, AGUA = 6, TOX = 7;
// subida do lado direito, usada em várias fases
const escada = r => { r(33, 19, 1, 1); r(34, 18, 5, 2); r(30, 16, 3, 1); r(35, 14, 4, 1); };

const FASES = [
{ title: true, name: '', pal: 0, spawn: [[25, 17], [29, 17]], portal: null,
  build(r, pool, f) { r(0, 20, 40, 3, 0); r(20, 17, 14, 6); r(18, 18, 18, 5); r(16, 20, 22, 3);
    f.lamps.push([33, 15]); } },

{ name: 'A praia do vulcão', pal: 1, spawn: [[3, 20], [5, 20]], portal: [4, 12],
  build(r, pool, f) {
    r(0, 0, 40, 5); r(0, 12, 33, 2); escada(r);
    r(8, 19, 2, 1);
    pool(12, 3, 20, LAVA); pool(18, 3, 20, AGUA); pool(25, 3, 20, TOX);
    pool(26, 3, 12, AGUA); pool(19, 3, 12, LAVA); pool(11, 3, 12, TOX);
    f.gems = [[13, 19, 0], [19, 19, 1], [26, 17.6, 0], [36, 17, 1], [27, 11, 1], [20, 11, 0], [8, 10, 0], [7, 10, 1]];
    f.cps = [[30, 20], [16, 12]];
    f.lamps = [[10, 15.4], [22, 15.4], [16, 6.6], [30, 6.6]];
    f.texts = [[4.6, 16.4, '{0}: {k0}'], [4.6, 17.2, '{1}: {k1}'], [13.5, 17.3, 'Lava: só {0}'], [19.5, 17.3, 'Água: só {1}'], [26.5, 16.6, 'Tóxica: ninguém'], [4.5, 7.3, 'Entrem juntos']];
  } },

{ name: 'Pedra e alavanca', pal: 2, spawn: [[3, 20], [5, 20]], portal: [4, 12],
  build(r, pool, f) {
    r(0, 0, 40, 5); r(0, 12, 33, 2); escada(r);
    r(14, 17, 2, 3);
    f.crates = [[8, 20]];
    pool(18, 3, 20, LAVA); f.levers = [[23, 20, 'a']];
    f.doors = [[26, 14, 6, 'a'], [22, 5, 7, 'b']];
    pool(28, 2, 20, AGUA);
    f.plates = [[26, 12, 'b'], [18, 12, 'b']];
    pool(10, 3, 12, TOX);
    f.gems = [[14.5, 16, 0], [19, 19, 0], [28.5, 19, 1], [32, 15, 1], [37, 13, 0], [30, 11, 1], [11, 9.9, 1], [7, 11, 0]];
    f.cps = [[24.4, 20], [30, 12], [16, 12]];
    f.lamps = [[6, 15.4], [22, 15.4], [14, 6.6], [28, 6.6]];
    f.texts = [[8, 16.8, 'Empurrem a pedra até o muro'], [22.7, 17, 'Alavanca'], [28, 8.4, 'Um segura a porta'], [17, 8.4, 'e depois o outro']];
  } },

{ name: 'Fica atrás de mim', pal: 3, spawn: [[3, 20], [5, 20]], portal: [4, 12],
  build(r, pool, f) {
    r(0, 0, 40, 5); r(0, 12, 33, 2); escada(r);
    f.jets = [{ x: 11, y: 14, d: 'd', k: 0 }, { x: 17, y: 14, d: 'd', k: 1 }, { x: 15, y: 11, d: 'r', k: 0 }, { x: 9, y: 5, d: 'd', k: 1 }];
    r(14, 10, 1, 2); pool(23, 3, 20, TOX);
    f.gems = [[14, 18, 0], [20, 18, 1], [24, 17.6, 0], [32, 15, 1], [37, 13, 0], [22, 9.6, 1], [14, 8, 0], [6.6, 10, 1]];
    f.cps = [[28, 20], [37, 14], [12, 12]];
    f.lamps = [[5, 15.4], [26, 15.4], [20, 6.6], [34, 6.6]];
    f.texts = [[7, 16.4, '{0} para o jato de fogo'], [21.6, 16.4, '{1} para o jato de água'], [25, 7.8, '{0} vai na frente'], [25, 8.6, '{1} vem logo atrás']];
  } },

{ name: 'Dois caminhos', pal: 4, spawn: [[2.5, 20], [4.5, 20]], portal: [35.5, 20],
  build(r, pool, f) {
    r(0, 0, 40, 5); r(6, 12, 26, 2); r(6, 18, 2, 2); r(4, 16, 2, 1); r(1, 14, 3, 1);
    pool(8, 6, 20, AGUA); pool(8, 6, 12, LAVA);
    f.doors = [[17, 14, 6, 'a'], [19, 5, 7, 'b'], [24, 14, 6, 'c']];
    f.plates = [[16, 12, 'a'], [20, 20, 'b'], [23, 12, 'c'], [28, 12, 'd']];
    f.jets = [{ x: 29, y: 14, d: 'd', k: 0, off: 'd' }];
    f.gems = [[10, 11, 0], [12, 11, 0], [10, 19, 1], [12, 19, 1], [21, 9.6, 0], [22, 17.6, 1], [31, 11, 0], [31, 19, 1]];
    f.cps = [];
    f.lamps = [[15, 15.4], [22, 15.4], [15, 6.6], [26, 6.6], [35, 7]];
    f.texts = [[2.7, 11, '{0} sobe'], [6.6, 16.6, '{1} vai por baixo']];
  } },

{ name: 'Sobe que eu seguro', pal: 5, spawn: [[18, 20], [21, 20]], portal: [19.5, 10],
  build(r, pool, f) {
    r(0, 0, 40, 3); r(6, 12, 12, 1); r(22, 12, 12, 1); r(18, 10, 4, 1); r(18, 11, 4, 1);
    r(7, 13, 1, 5); r(32, 13, 1, 5);
    pool(11, 6, 12, LAVA); pool(23, 6, 12, AGUA); pool(12, 3, 20, TOX); pool(24, 3, 20, TOX);
    f.lifts = [{ x: 3, w: 3, y0: 20, y1: 12, id: 'a' }, { x: 34, w: 3, y0: 20, y1: 12, id: 'b' }];
    f.plates = [[29, 20, 'a'], [9, 12, 'b']];
    f.jets = [{ x: 1, y: 15, d: 'r', k: 0 }, { x: 39, y: 15, d: 'l', k: 1 }];
    f.gems = [[14, 11, 0], [25.5, 11, 1], [4, 9, 0], [35, 9, 1], [13, 17.4, 0], [25, 17.4, 1]];
    f.cps = [];
    f.lamps = [[10, 5], [29, 5], [19.5, 14], [10, 14.8], [29.5, 14.8]];
    f.texts = [[19.5, 16.6, 'Quem sobe primeiro?'], [25.8, 18.2, 'Pise depois que o outro subir no elevador']];
  } },

{ name: 'O coração da ilha', pal: 6, spawn: [[3, 20], [5, 20]], portal: [35.5, 8],
  build(r, pool, f) {
    r(0, 0, 40, 2); r(0, 14, 36, 1); r(5, 8, 35, 1);
    r(8, 19, 1, 1); r(26, 18, 1, 2);
    r(4, 12, 3, 1); r(1, 10, 2, 1);
    f.jets = [{ x: 26, y: 19, d: 'l', k: 1 }, { x: 28, y: 9, d: 'd', k: 0 }];
    f.lifts = [{ x: 36, w: 3, y0: 20, y1: 14, id: 'l' }];
    f.plates = [[31, 20, 'l'], [33, 14, 'l'], [24, 14, 'p'], [19, 14, 'p'], [18, 8, 'q']];
    f.doors = [[22, 9, 5, 'p'], [22, 2, 6, 'q']];
    pool(15, 2, 14, TOX); pool(11, 3, 14, LAVA); pool(8, 2, 14, AGUA);
    f.crates = [[12, 8]];
    pool(25, 3, 8, LAVA); pool(29, 3, 8, AGUA);
    f.gems = [[13, 17.6, 1], [20, 17.6, 0], [29, 19, 1], [12, 13, 0], [8.5, 13, 1], [1.5, 9, 0], [26, 7, 0], [30, 7, 1]];
    f.cps = [[29, 20], [26, 14], [8, 8]];
    f.lamps = [[16, 16.2], [33, 16.2], [12, 10.2], [30, 10.2], [14, 3.4], [33, 3.4]];
    f.texts = [[17, 17.1, 'Agora {1} vai na frente'], [15, 5.2, 'A pedra segura por vocês'], [31.4, 17.6, 'Primeiro sobe um, depois pisa o outro']];
  } },
];
