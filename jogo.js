// Menu, teclado, controles e laço principal.
const $ = i => document.getElementById(i);
let salvo = {}; try { salvo = JSON.parse(localStorage.getItem('brasa-mare') || '{}'); } catch {}
const NOMES = salvo.nomes || ['Brasa', 'Maré'], feito = salvo.feito || {}; let troca = !!salvo.troca;
const TECLAS = ['', ''];
const guardar = () => { try { localStorage.setItem('brasa-mare', JSON.stringify({ nomes: NOMES, feito, troca })); } catch {} };
const atualizaTeclas = () => { TECLAS[troca ? 1 : 0] = 'setas'; TECLAS[troca ? 0 : 1] = 'W A D'; $('k0').textContent = troca ? 'W A D' : 'Setas'; $('k1').textContent = troca ? 'Setas' : 'W A D'; };
const obj = tela(VW, VH), fxc = tela(VW / 2, VH / 2), X = obj.getContext('2d'), FX = fxc.getContext('2d', { alpha: false });
const tec = {}, toque = [{}, {}]; let pausa = false, onda = [0, 0, 0, 0], clarao = 0, tempo = 0, acc = 0, ult = 0, soma = 0, qtd = 0, avisoT;

function aviso(s, ms = 1900) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(avisoT); avisoT = setTimeout(() => $('toast').classList.remove('on'), ms); }
function ir(n) {
  carregar(n); LUZ.fase(n); pts.length = 0; clarao = 0; pausa = false; onda = [0, 0, 0, 0]; G.state = n ? 'play' : 'title';
  $('title').hidden = !!n; $('hud').hidden = !n; $('pause').hidden = $('win').hidden = true; $('touch').hidden = !n || !matchMedia('(pointer:coarse)').matches;
  if (n) { $('hName').textContent = `${n}. ${FASES[n].name}`; aviso(FASES[n].name); document.activeElement?.blur?.(); } else { $('toast').classList.remove('on'); fases(); }
}
function fases() {
  $('lv').innerHTML = FASES.slice(1).map((f, i) => `<button data-n="${i + 1}" class="${feito[i + 1] ? 'done' : ''}" aria-label="Fase ${i + 1}: ${f.name}" title="${f.name}">${i + 1}</button>`).join('');
}
const mmss = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
function venceu() {
  const n = G.n, g = G.f.gems, k = g.filter(s => s.got).length, melhor = feito[n];
  feito[n] = { t: Math.min(G.time, melhor?.t ?? 1e9), g: Math.max(k, melhor?.g ?? 0) }; guardar();
  const fim = n == FASES.length - 1; $('wT').textContent = fim ? 'Vocês chegaram!' : 'Juntos!';
  $('wS').textContent = `${NOMES[0]} e ${NOMES[1]}: ${k} de ${g.length} tesouros, ${mmss(G.time)}, ${G.deaths} ${G.deaths == 1 ? 'queda' : 'quedas'}.`;
  $('bNext').textContent = fim ? 'Voltar ao início' : 'Próxima fase'; $('win').hidden = false; $('bNext').focus();
}
const pausar = v => { if (G.state != 'play' || G.won) return; pausa = v; $('pause').hidden = !v; if (v) $('bBack').focus(); else document.activeElement?.blur?.(); };

for (const i of [0, 1]) { const e = $('n' + i); e.value = NOMES[i]; e.oninput = () => { NOMES[i] = e.value.trim() || ['Brasa', 'Maré'][i]; guardar(); }; }
$('bSwap').onclick = () => { troca = !troca; atualizaTeclas(); guardar(); };
$('bPlay').onclick = () => { let n = 1; while (n < FASES.length - 1 && feito[n]) n++; ir(n); };
$('lv').onclick = e => { const b = e.target.closest('button'); if (b) ir(+b.dataset.n); };
$('bBack').onclick = () => pausar(false); $('bPause').onclick = () => pausar(!pausa); $('bMenu').onclick = () => ir(0);
$('bRe').onclick = $('bAgain').onclick = () => ir(G.n); $('bNext').onclick = () => ir((G.n + 1) % FASES.length);
$('bSound').onclick = e => { e.target.textContent = SOM.mudar() ? 'Sem som' : 'Som'; e.target.blur(); };
$('bFull').onclick = e => { e.target.blur(); document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); };
addEventListener('pointerdown', SOM.ligar);
addEventListener('keydown', e => {
  SOM.ligar(); if (e.target.tagName == 'INPUT') return;
  if (/^(Arrow|Space)/.test(e.code) && G.state == 'play' && !pausa && !G.won) e.preventDefault();
  tec[e.code] = true; if (e.repeat) return;
  if (e.code == 'Escape') pausar(!pausa); if (e.code == 'KeyR' && G.state == 'play') ir(G.n);
});
addEventListener('keyup', e => tec[e.code] = false); addEventListener('blur', () => { for (const k in tec) tec[k] = false; });
document.addEventListener('visibilitychange', () => document.hidden && pausar(true));
document.querySelectorAll('#touch button').forEach(b => { const o = toque[b.parentNode.dataset.p], k = b.dataset.k; b.onpointerdown = e => { e.preventDefault(); b.releasePointerCapture?.(e.pointerId); o[k] = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => o[k] = false; });

function ler() {
  const s = { l: tec.ArrowLeft, r: tec.ArrowRight, j: tec.ArrowUp }, w = { l: tec.KeyA, r: tec.KeyD, j: tec.KeyW || tec.Space }, k = troca ? [w, s] : [s, w];
  const pads = [...(navigator.getPads?.() || navigator.getGamepads?.() || [])].filter(Boolean);
  for (const i of [0, 1]) { const o = { ...k[i] }, q = toque[i], g = pads[pads.length == 1 ? 1 - i : i]; for (const z of 'lrj') if (q[z]) o[z] = true; if (g) { if (g.axes[0] < -.4 || g.buttons[14]?.pressed) o.l = true; if (g.axes[0] > .4 || g.buttons[15]?.pressed) o.r = true; if (g.buttons[0]?.pressed) o.j = true; } G.inp[i] = o; }
}
function eventos() {
  for (const e of G.ev) {
    if (e.k != 'shield') SOM.toca(e);
    if (e.k == 'land' || e.k == 'jump') estouro(e.x, e.y, e.o?.wet ? LIQ[e.o.wet][0] : '#d9cdb8', e.o?.wet ? 12 : 5, e.o?.wet ? 170 : 70, 400, 1);
    if (e.k == 'gem') estouro(e.x, e.y, COR[e.o][1], 22, 260);
    if (e.k == 'shield' && Math.random() < .12) estouro(e.x, e.y, COR[e.o][0], 1, 190);
    if (e.k == 'cp') { estouro(e.x, e.y, COR[0][1], 16); estouro(e.x, e.y, COR[1][1], 16); }
    if (e.k == 'die') { estouro(e.x, e.y, COR[e.o.i][1], 46, 380); estouro(e.x, e.y, '#ffffff', 16, 200, -80); onda = [e.x, e.y, 1, .8]; if (G.deaths == 1) aviso('Caíram juntos, voltam juntos', 1500); }
    if (e.k == 'win') { for (let i = 0; i < 40; i++) pts.push({ x: e.x + (Math.random() - .5) * 90, y: e.y, vx: (Math.random() - .5) * 340, vy: -120 - Math.random() * 330, g: 190, r: 6 + Math.random() * 7, v: 2.4, m: 2.4, c: ['#ff6d86', '#ff8a4a', '#4fd8e0'][i % 3], heart: 1, solid: 1 }); onda = [e.x, e.y, 1, 1.6]; setTimeout(venceu, 1500); }
  }
  G.ev.length = 0;
}
function luzes() {
  const f = G.f, t = tempo, L = [], viva = G.dead > 0 ? .15 : 1, tr = 1 + Math.sin(t * 11) * .03 + Math.sin(t * 17) * .03;
  L.push([[G.p[0].x + 15, G.p[0].y + 8, 560], [1.25 * viva * tr, .58 * viva * tr, .24 * viva]], [[G.p[1].x + 15, G.p[1].y + 8, 520], [.2 * viva, .82 * viva, .95 * viva]]);
  const o = f.portal, e = o ? .35 + (o.in[0] + o.in[1]) * .3 + o.c : 0; L.push([[o ? o.x : 0, o ? o.y : 0, 340], [e, e * .85, e * .7]]);
  for (const j of f.jets) if (j.on) L.push([[(j.px + j.ex) / 2, (j.py + j.ey) / 2, 300], j.k ? [.1, .5, .6] : [.75, .3, .1]]);
  for (const q of f.pools) if (q.t != 6) L.push([[(q.x + q.w / 2) * T, q.y * T - 8, 190 + q.w * 24], q.t == 5 ? [.95, .32, .08] : [.22, .36, .06]]);
  for (const [a, b] of f.lamps) L.push([[a * T, b * T, 330], [.62, .42, .2]]);
  return L;
}
function laco(ms) {
  requestAnimationFrame(laco); if (window.TESTE) return; const dt = Math.min(.05, (ms - ult) / 1000 || 0); ult = ms; if (document.hidden) return;
  if (!pausa) { ler(); acc += dt; while (acc >= 1 / 120) { passo(1 / 120); acc -= 1 / 120; } eventos(); tempo += dt; }
  quadro(pausa ? 0 : dt);
  soma += dt; if (++qtd == 100) { if (soma / qtd > .023 && LUZ.esc > .5 && !window.TESTE) LUZ.qualidade(LUZ.esc > .8 ? .75 : .5); soma = qtd = 0; }
}
function quadro(dt) {
  desenhar(X, FX, tempo, dt); clarao = Math.min(1, clarao + dt * 2.2);
  if (onda[2]) { onda[2] += dt * 1100; onda[3] *= .96; if (onda[2] > 1900) onda = [0, 0, 0, 0]; }
  LUZ.quadro(obj, fxc, luzes(), tempo, onda, pausa ? .55 : clarao, !!G.f.title);
  if (G.state == 'play') { const g = G.f.gems; $('hInfo').textContent = `Tesouros ${g.filter(s => s.got).length}/${g.length}  ·  Tempo ${mmss(G.time)}`; }
}
if (!LUZ) { $('title').innerHTML = '<h1>Brasa &amp; Maré</h1><p>Este navegador está sem aceleração de vídeo (WebGL 2). Abra o jogo no Chrome ou no Edge atualizado.</p>'; }
else { atualizaTeclas(); ir(0); requestAnimationFrame(laco); }
