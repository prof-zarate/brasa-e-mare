// Luz em tempo real (WebGL2): céu, sombras projetadas, brilho e cor final.
const LUZ = (() => {
  const cv = document.getElementById('c'), gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const hdr = gl.getExtension('EXT_color_buffer_float');
  const VS = `#version 300 es
out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
  const CAB = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
  const prog = src => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, CAB + src]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p); const u = {}; return { p, u: k => k in u ? u[k] : u[k] = gl.getUniformLocation(p, k) }; };
  const ceu = prog(`uniform vec3 a,b,c;uniform float sol,t;
void main(){vec2 p=uv;float hz=.34;vec2 q=vec2((p.x-.66)*1.78,p.y);float sy=hz+sol*.62;float d=length(q-vec2(0,sy));
 float k=clamp((p.y-hz)/(1.-hz),0.,1.);vec3 s=mix(c,b,smoothstep(0.,.42,k));s=mix(s,a,smoothstep(.3,1.,k));
 float nu=fbm(vec2(p.x*3.2+t*.006,p.y*8.)+fbm(p*3.));s=mix(s,mix(c,vec3(1),.35),smoothstep(.5,.85,nu)*.55*(1.-k*.6));s=mix(s,a*.8,smoothstep(.62,.3,nu)*.25);
 float esc=1.-dot(a,vec3(.33));float st=step(.9985,h(floor(p*vec2(640,360))))*smoothstep(.75,.95,esc)*k;s+=st;
 s+=c*exp(-d*5.)*.55;s=mix(s,vec3(1.,.96,.82),smoothstep(.078,.073,d));
 // vulcão
 float vx=(p.x-.25)*1.78;float r=abs(vx);float top=hz+.40-r*.62-max(0.,.075-r)*1.2+ (fbm(vec2(p.x*9.,1.))-.5)*.05-.0;top=max(top,hz-.02);
 float m=smoothstep(.003,-.003,p.y-top);vec3 mc=mix(mix(a,b,.35)*.62,c*.8,clamp(.55-(p.y-hz)*1.6,0.,1.)*.45);mc*=.82+.36*fbm(p*vec2(30.,11.));
 float lv=smoothstep(.014,.0,abs(vx+.02*sin(p.y*40.)+.012*sin(p.y*93.))-.004*(1.+(top-p.y)*9.))*smoothstep(hz+.05,hz+.3,p.y);mc=mix(mc,vec3(1.,.42,.14),lv);
 float fu=fbm(vec2(vx*5.-(p.y-hz)*3.,p.y*6.-t*.05));float pl=smoothstep(.12+(p.y-.68)*.6,0.,abs(vx-(p.y-.66)*.7))*smoothstep(.66,.72,p.y);s=mix(s,mix(a,b,.4)*.8,pl*smoothstep(.3,.7,fu)*.75);s+=vec3(1.,.35,.1)*exp(-length(vec2(vx,p.y-.69))*13.)*.7;
 s=mix(s,mc,m);
 // mar
 if(p.y<hz){float z=hz-p.y;float w=n(vec2(p.x*60.*(.3+z),p.y*420.*(.25+z)+t*1.2));vec3 mar=mix(mix(b,c,.4),a*.75,smoothstep(0.,.3,z));mar+=c*smoothstep(.62,.9,w)*.4*exp(-abs(q.x)*(3.2-z*3.));mar+=(w-.5)*.07;s=mar;}
 // ilhotas
 float il=hz+.035*fbm(vec2(p.x*14.,3.))*smoothstep(.35,.7,n(vec2(p.x*5.,9.)));if(p.y<il&&p.y>hz-.004)s=mix(a,b,.4)*.6;
 o=vec4(s,1);}`);
  const vis = prog(`uniform sampler2D sdf;uniform vec3 L[3];
float D(vec2 p){return (texture(sdf,p/vec2(1920.,1104.)).r*255.-128.)*1.5;}
float ray(vec2 p,vec2 l){vec2 d=l-p;float T=length(d);d/=T;float t=1.,r=1.,run=0.,ex=0.;bool fora=D(p)>1.;
 for(int i=0;i<44;i++){if(t>=T)break;float s=D(p+d*t);if(s<1.){if(fora){r=0.;break;}float k=max(-s,5.);run+=k;t+=k;ex=t;}else{fora=true;r=min(r,9.*s/(t-ex+6.));t+=max(s*.9,3.);}}
 return r*exp(-run/30.);}
void main(){vec2 p=vec2(uv.x*1920.,(1.-uv.y)*1080.);vec3 v;for(int i=0;i<3;i++)v[i]=length(L[i].xy-p)<L[i].z?ray(p,L[i].xy):0.;o=vec4(v,1);}`);
  const borra = prog(`uniform sampler2D s;uniform vec2 d;void main(){vec4 c=texture(s,uv)*.28;for(int i=1;i<4;i++){float w=i==1?.2:i==2?.11:.05;c+=(texture(s,uv+d*float(i))+texture(s,uv-d*float(i)))*w;}o=c;}`);
  const NL = 18;
  const comp = prog(`uniform sampler2D ceu,fundo,rocha,obj,fx,vz,sdf;uniform vec3 L[${NL}],C[${NL}];uniform int nl;uniform vec3 amb,sky;uniform vec2 shift;uniform float t,on;uniform vec4 onda;
vec3 base(sampler2D s,vec2 q,out float a){vec4 c=texture(s,q);a=c.a;return c.rgb;}
float lum(vec3 c){return dot(c,vec3(.33));}
vec2 nor(sampler2D s,vec2 q){vec2 e=vec2(1.6/1920.,1.6/1080.);return vec2(lum(texture(s,q-vec2(e.x,0)).rgb)-lum(texture(s,q+vec2(e.x,0)).rgb),lum(texture(s,q-vec2(0,e.y)).rgb)-lum(texture(s,q+vec2(0,e.y)).rgb));}
void main(){vec2 u=uv;vec2 w=vec2(u.x*1920.,(1.-u.y)*1080.);
 if(onda.z>0.){vec2 d=w-onda.xy;float l=length(d),k=exp(-pow((l-onda.z)/70.,2.))*onda.w;w-=d/max(l,1.)*k*26.;u=vec2(w.x/1920.,1.-w.y/1080.);}
 vec2 q=vec2(u.x,1.-u.y);float sd=(texture(sdf,w/vec2(1920.,1104.)).r*255.-128.)*1.5;
 vec3 col=texture(ceu,u*.95+.025+shift).rgb;
 float fog=n(w*.004+vec2(t*.12,t*.03))*.6+n(w*.011-vec2(t*.1,0.))*.4;
 float ab,ar;vec3 B=base(fundo,q,ab),R=base(rocha,q,ar);
 vec2 nb=ab>.5?nor(fundo,q)*2.2:vec2(0),nr=ar>.5?nor(rocha,q)*3.:vec2(0);
 vec3 V=texture(vz,uv).rgb,air=vec3(0),lb=vec3(0),lr=vec3(0);
 for(int i=0;i<nl;i++){vec2 d=L[i].xy-w;float l=length(d);if(l>L[i].z)continue;float f=1.-l/L[i].z;f=f*f*(1.+.6*f);float v=i<3?V[i]:1.;vec3 c=C[i]*f*v;d/=max(l,1.);air+=c;lb+=c*max(0.,.75+dot(nb,d)*2.4);lr+=c*max(0.,.7+dot(nr,d)*2.6);}
 float ao=smoothstep(-4.,64.,sd);
 col*=(.84-.2*(1.-ao))*on+(1.-on);
 col=mix(col,B/max(ab,.01)*(amb*(.62+.3*ao)*(.86+.2*fog)+lb*.95),ab*on);
 col+=air*(.07+.13*fog)*(1.-.75*min(1.,lum(col)));
 float inn=smoothstep(-120.,-6.,sd);inn=sd>0.?1.:inn;
 vec3 rr=R/max(ar,.01)*(amb*1.05*mix(.34,1.,inn)+lr*1.15*mix(.35,1.,inn));rr+=sky*.16*max(0.,nr.y*-3.)*inn;
 col=mix(col,rr,ar);
 vec4 O=texture(obj,q);col=col*(1.-O.a)+O.rgb*(.94+.16*min(vec3(1),air));
 col+=texture(fx,q).rgb*1.5*(1.-O.a*.9);
 o=vec4(col,O.a);}`);
  const claro = prog(`uniform sampler2D s;void main(){vec3 c=texture(s,uv).rgb;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.92,1.6,l),1);}`);
  const copia = prog(`uniform sampler2D s;uniform vec2 d;void main(){o=(texture(s,uv+d)+texture(s,uv-d)+texture(s,uv+vec2(d.x,-d.y))+texture(s,uv-vec2(d.x,-d.y)))*.25;}`);
  const fim = prog(`uniform sampler2D s,b0,b1,b2;uniform float t,esc;void main(){vec2 c=uv-.5;float k=dot(c,c);vec3 a=vec3(texture(s,uv+c*k*.004).r,texture(s,uv).g,texture(s,uv-c*k*.004).b);
 a+=(texture(b0,uv).rgb*.35+texture(b1,uv).rgb*.4+texture(b2,uv).rgb*.45)*(1.-.85*texture(s,uv).a);float m=max(a.r,max(a.g,a.b));if(m>.8){float z=.8+.2*(1.-exp(-(m-.8)/.45));a=mix(a*z/m,vec3(z),smoothstep(1.2,4.,m)*.6);}
 a*=1.-k*.55;a+=(h(uv*917.+fract(t))-.5)*.022;o=vec4(a*esc,1);}`);

  const tex = (w, h, f16, filtro = gl.LINEAR) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filtro], [gl.TEXTURE_MAG_FILTER, filtro], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (w) f16 && hdr ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); return x; };
  const alvo = (w, h, f) => { const x = tex(w, h, f), b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return { x, b, w, h }; };
  const rC = alvo(1920, 1080), v0 = alvo(640, 360), v1 = alvo(640, 360); let main, bl, esc = 0;
  const tF = tex(), tR = tex(), tO = tex(), tX = tex(), tS = tex();
  function qualidade(q) { esc = q; for (const r of [main, ...(bl || [])]) if (r) { gl.deleteTexture(r.x); gl.deleteFramebuffer(r.b); } cv.width = 1920 * q; cv.height = 1080 * q; main = alvo(cv.width, cv.height, true); bl = [4, 8, 16, 32].map(d => alvo(1920 / d | 0, 1080 / d | 0, true)); }
  qualidade(1);
  gl.bindVertexArray(gl.createVertexArray());
  const usar = (p, r) => { gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, r ? r.b : null); gl.viewport(0, 0, r ? r.w : cv.width, r ? r.h : cv.height); };
  const liga = (p, k, x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(p.u(k), i); };
  const vai = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  const sobe = (x, c) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
  // distância até a rocha mais próxima, em células de 6 px
  const SW = 320, SH = 184, m = new Uint8Array(SW * SH), da = new Float32Array(SW * SH), db = new Float32Array(SW * SH), out = new Uint8Array(SW * SH);
  const cham = d => { const A = 1, B = 1.41; for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const i = y * SW + x; let v = d[i]; if (x) v = Math.min(v, d[i - 1] + A); if (y) { v = Math.min(v, d[i - SW] + A); if (x) v = Math.min(v, d[i - SW - 1] + B); if (x < SW - 1) v = Math.min(v, d[i - SW + 1] + B); } d[i] = v; } for (let y = SH - 1; y >= 0; y--) for (let x = SW - 1; x >= 0; x--) { const i = y * SW + x; let v = d[i]; if (x < SW - 1) v = Math.min(v, d[i + 1] + A); if (y < SH - 1) { v = Math.min(v, d[i + SW] + A); if (x) v = Math.min(v, d[i + SW - 1] + B); if (x < SW - 1) v = Math.min(v, d[i + SW + 1] + B); } d[i] = v; } };
  function paredes() {
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const b = G.f.g[(y >> 3) * W + (x >> 3)]; m[y * SW + x] = b == 1 || (b >= 5 && (y & 7) > 2) ? 1 : 0; }
    for (const d of G.f.doors) { const y1 = Math.floor((d.y + d.h * (1 - d.o)) / 6); for (let y = d.y / 6 | 0; y < y1; y++) for (let x = Math.ceil((d.x + 8) / 6); x < (d.x + 40) / 6 - .5; x++) m[y * SW + x] = 1; }
    for (let i = 0; i < m.length; i++) { da[i] = m[i] ? 0 : 99; db[i] = m[i] ? 99 : 0; } cham(da); cham(db);
    for (let i = 0; i < m.length; i++) out[i] = Math.max(0, Math.min(255, 128 + 4 * (da[i] - db[i] + (m[i] ? .5 : -.5))));
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tS); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, SW, SH, 0, gl.RED, gl.UNSIGNED_BYTE, out);
  }
  let pal; const f3 = h => rgb(h).map(v => v / 255);
  function pintaCeu(t) { usar(ceu, rC); for (const k of 'abc') gl.uniform3fv(ceu.u(k), f3(pal[k])); gl.uniform1f(ceu.u('sol'), pal.sun); gl.uniform1f(ceu.u('t'), t); vai(); }
  return {
    cv, qualidade, get esc() { return esc; },
    fase(n) { pal = PAL[FASES[n].pal]; sobe(tF, pintarFundo(n)); const r = pintarRocha(n); ARTE.grama = r.grama; sobe(tR, r.c); paredes(); pintaCeu(0); },
    quadro(obj, fx, luzes, t, onda, clarao, title) {
      if (G.wallDirty) { paredes(); G.wallDirty = false; }
      if (title) pintaCeu(t);
      sobe(tO, obj); sobe(tX, fx);
      const P = new Float32Array(NL * 3), C = new Float32Array(NL * 3), k = Math.min(NL, luzes.length); for (let i = 0; i < k; i++) { P.set(luzes[i][0], i * 3); C.set(luzes[i][1], i * 3); }
      usar(vis, v0); liga(vis, 'sdf', tS, 0); gl.uniform3fv(vis.u('L'), P.subarray(0, 9)); vai();
      usar(borra, v1); liga(borra, 's', v0.x, 0); gl.uniform2f(borra.u('d'), 1.3 / 640, 0); vai();
      usar(borra, v0); liga(borra, 's', v1.x, 0); gl.uniform2f(borra.u('d'), 0, 1.3 / 360); vai();
      usar(comp, main); [['ceu', rC.x], ['fundo', tF], ['rocha', tR], ['obj', tO], ['fx', tX], ['vz', v0.x], ['sdf', tS]].forEach(([a, b], i) => liga(comp, a, b, i));
      gl.uniform3fv(comp.u('L'), P); gl.uniform3fv(comp.u('C'), C); gl.uniform1i(comp.u('nl'), k); gl.uniform3fv(comp.u('amb'), pal.amb); gl.uniform3fv(comp.u('sky'), f3(pal.c));
      const mx = (G.p[0].x + G.p[1].x) / 2 / VW - .5; gl.uniform2f(comp.u('shift'), mx * .03, 0); gl.uniform1f(comp.u('t'), t % 1000); gl.uniform1f(comp.u('on'), title ? 0 : 1); gl.uniform4fv(comp.u('onda'), onda); vai();
      usar(claro, bl[0]); liga(claro, 's', main.x, 0); vai();
      for (let i = 1; i < 4; i++) { usar(copia, bl[i]); liga(copia, 's', bl[i - 1].x, 0); gl.uniform2f(copia.u('d'), 1 / bl[i - 1].w, 1 / bl[i - 1].h); vai(); }
      for (let i = 2; i > 0; i--) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); usar(copia, bl[i]); liga(copia, 's', bl[i + 1].x, 0); gl.uniform2f(copia.u('d'), .7 / bl[i + 1].w, .7 / bl[i + 1].h); vai(); gl.disable(gl.BLEND); }
      usar(fim, null); liga(fim, 's', main.x, 0); liga(fim, 'b0', bl[1].x, 1); liga(fim, 'b1', bl[2].x, 2); liga(fim, 'b2', bl[3].x, 3); gl.uniform1f(fim.u('t'), t % 100); gl.uniform1f(fim.u('esc'), clarao); vai();
    }
  };
})();
