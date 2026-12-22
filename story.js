// Von der Spore in die Pfanne: eine Leinwand hinter dem Text, der Scrollstand führt durch die Geschichte.
(() => {
  // Vergleich der drei Milchlinge: läuft auch ohne 3D
  let art = 0, nachWahl = () => {}; const knopf = [...document.querySelectorAll('[data-art]')], blatt = [...document.querySelectorAll('[data-blatt]')];
  knopf.forEach(b => b.addEventListener('click', () => { art = +b.dataset.art; knopf.forEach(k => k.setAttribute('aria-pressed', k === b)); blatt.forEach(k => { k.hidden = +k.dataset.blatt !== art; }); nachWahl(); }));

  const doc = document.documentElement, cv = document.getElementById('bild');
  const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) { doc.classList.add('ohne3d'); return; }
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, klein = Math.min(innerWidth, innerHeight) < 600, HQ = location.hash === '#hq';
  const PI = Math.PI, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
  let seed = 5; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const LOGO = [["M419.5 449H779A72 72 0 0 0 847.66 355.34A382.38 382.38 0 0 0 118.34 355.34A72 72 0 0 0 187 449H380.5","M558 437.5V365A75 75 0 0 0 408 365V569A75 75 0 0 0 558 569V476.5","M419.5 465H779A88 88 0 0 0 862.92 350.52A398.38 398.38 0 0 0 103.08 350.52A88 88 0 0 0 187 465H380.5","M574 437.5V365A91 91 0 0 0 392 365V569A91 91 0 0 0 574 569V476.5"],["M183 708L183 572L253 669.92L323 572L323 708","M643 572L713 708L783 572","M516.18 757.67A40.02 31.01 0 1 0 483 806.02A46 36.99 0 1 1 443.99 862.61"]];

  // =============== Szenen. sz = Breite des Ausschnitts in cm, ty = Blickhöhe, el/az = Blickwinkel
  const BASIS = { tx: 0, az: .5, el: .05, sz: 11, ty: 5, g: 1, mu: 1, cut: 0, moos: 1, wald: 1, erde: 0, papier: 0, herd: 0, mikro: 0, wurzel: 0, sp: 0, pf: 0, gr: 0, hell: 1, stiel: 1, weg: 0 };
  const SZ = {
    start: { az: .55, el: -.07, sz: 9.6, ty: 5.7, hell: .72 },
    fall: { tx: .5, az: .95, el: -.10, sz: 6.2, ty: 7.0, hell: .8 },
    spore: { mu: 0, moos: 0, wald: 0, mikro: 1, sp: 1, sz: 3.1, ty: 0, el: .1 },
    platz: { mu: 0, sz: 9, ty: 1.6, el: .22, az: .2, hell: .85 },
    keim: { mu: 0, moos: 0, wald: 0, erde: 1, sz: 9, ty: 0 },
    handel: { mu: 0, moos: 0, wald: 0, erde: 1, wurzel: 1, sz: 9, ty: 0 },
    regen: { mu: 0, sz: 10, ty: 2.2, el: .16, az: -.2, hell: .42 },
    wachsen: { sz: 9.6, ty: 3.4, el: .10, az: -.1, hell: .8 },
    fund: { az: .4, el: .08, sz: 11.5, ty: 5.0 },
    hut: { tx: .55, az: .7, el: .50, sz: 7.4, ty: 8.5, hell: 1.1 },
    kragen: { tx: .5, az: .25, el: -.20, sz: 6.0, ty: 7.2, hell: 1.05 },
    milch: { tx: .3, az: .0, el: .04, sz: 7.6, ty: 7.0, cut: 1 },
    doppel: { az: .35, el: .03, sz: 12, ty: 4.9 },
    wahl: { az: .1, el: .10, sz: 15, ty: 4.4, gr: 1 },
    abdruck: { tx: .55, az: 0, el: 1.5, sz: 9.5, ty: 8, moos: 0, wald: 0, papier: 1, stiel: 0 },
    pfanne: { az: .35, el: .86, sz: 17, ty: 0, mu: 0, moos: 0, wald: 0, herd: 1, pf: 1 },
    ende: { az: .7, el: -.04, sz: 12, ty: 5.2, hell: .55 }
  };
  const sek = [...document.querySelectorAll('[data-szene]')].map(el => ({ el, n: el.dataset.szene, s: { ...BASIS, ...SZ[el.dataset.szene] }, t: el.querySelector('.text') }));

  // Arten: Maße in cm, Farben sRGB
  const ART = [
    { R: 3.05, h: 1.05, sH: 8.0, sR: .56, pap: .46, dep: .40, wr: 1, fu: 1, hut: [57, 48, 43], s1: [49, 38, 32], s2: [84, 67, 54], lam: [249, 242, 222], be: .55 },
    { R: 3.9, h: 1.25, sH: 5.2, sR: .78, pap: 0, dep: .34, wr: .05, fu: 0, hut: [42, 32, 27], s1: [86, 71, 58], s2: [78, 61, 47], lam: [238, 214, 160], be: .1 },
    { R: 3.9, h: 1.15, sH: 5.6, sR: .72, pap: 0, dep: .5, wr: .1, fu: 0, hut: [70, 59, 50], s1: [90, 77, 64], s2: [95, 82, 68], lam: [240, 220, 176], be: .25 }];
  const A = JSON.parse(JSON.stringify(ART[0]));
  nachWahl = () => { raum(); if (still) einmal(); };

  // =============== Shader
  const NOISE = `float h1(vec3 p){p=fract(p*vec3(.3183099,.2817,.3371)+vec3(.1,.37,.71));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 p){return ns(p)*.55+ns(p*2.1+3.)*.28+ns(p*4.3+7.)*.17;}`;
  const LICHT = `uniform vec3 eye;uniform float hell,herd;
  vec3 ton(vec3 c){c*=1.08;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545));}
  vec3 lit(vec3 n,vec3 v,vec3 alb,float ao,float wrap,float sheen,float gl){vec3 L=normalize(vec3(.55,.72,.55)),B=normalize(vec3(-.75,.35,-.62));
    float d=max((dot(n,L)+wrap)/(1.+wrap),0.),b=max(dot(n,B),0.);vec3 k=mix(vec3(1.5,1.42,1.2),vec3(1.75,1.35,.9),herd);
    vec3 am=mix(vec3(.10,.13,.055),vec3(.34,.42,.40),n.y*.5+.5);am=mix(am,vec3(.30,.20,.12),herd);
    vec3 c=alb*(k*d*mix(.55,1.,ao)+am*ao+vec3(.42,.55,.42)*b*.8);float f=pow(1.-max(dot(n,v),0.),3.);c+=sheen*f*(vec3(.30,.31,.30)*ao+k*.10*d);
    float s=pow(max(dot(n,normalize(L+v)),0.),60.);c+=gl*s*k;return c*hell;}`;
  const FORM = `uniform mat4 VP;uniform float R,h,sH,sR,pap,dep,wr,fu,g,be;uniform vec4 ort;const float PI=3.14159265;
  float cR,cH,cr,ro,sT,dc;
  void init(){float q=smoothstep(0.,1.,g);cR=R*mix(.30,1.,q);cH=h*mix(.82,1.,q);cr=mix(.55,.62,q);ro=mix(1.25,.62,q);sT=sR*mix(.92,1.,q);dc=mix(.25,.62,q);}
  vec3 hut(float t,float a){float f=t*(PI*.5+ro),s=sin(f),c=cos(f),q=smoothstep(.35,1.,g);float r=cR*pow(max(s,0.),.80);float y=c>0.?cH*pow(c,.84):-cr*pow(-c,.9);float u=r/cR;
    if(c>0.)y+=(-dep*exp(-u*u*7.)+pap*exp(-pow(u/.10,1.7)))*q;y+=q*u*u*(.10*sin(a*3.+1.)+.07*sin(a*2.+4.)+.03*sin(a*7.));r*=1.+q*.035*sin(a*2.+.7)*u+.012*sin(a*5.)*u;return vec3(r*cos(a),y,r*sin(a));}
  vec3 lam(float s,float a){vec3 e=hut(1.,a);float rE=length(e.xz),rs=sT*.93,r=mix(rE,rs,s),q=smoothstep(.2,1.,g);float y=mix(e.y,-dc,pow(s,5.))+(.16*cR*q+.05)*sin(PI*pow(s,.75));return vec3(r*cos(a),y,r*sin(a));}
  vec3 stl(float t,float a){float H=sH*mix(.10,1.,smoothstep(0.,1.,g));float r=sT*(1.+.16*pow(1.-t,3.)+.10*smoothstep(.86,1.,t));r*=1.+.03*sin(a*2.+t*5.)+.02*sin(a*3.-t*9.);return vec3(r*cos(a),t*(H-.12),r*sin(a));}
  vec3 setz(vec3 p,bool kappe){float H=sH*mix(.10,1.,smoothstep(0.,1.,g)),b=be*smoothstep(.3,1.,g);if(kappe){float w=-b*.16;p=vec3(p.x*cos(w)-p.y*sin(w),p.x*sin(w)+p.y*cos(w),p.z);p+=vec3(b,H,0.);}else p.x+=b*pow(p.y/H,2.);
    float c=cos(ort.w),s=sin(ort.w);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);return p+ort.xyz;}`;
  const PV = `in vec2 uv;in float teil;out vec3 lp,wp,wn;out vec2 q;flat out float te;${FORM}
  vec3 P(float t,float a){return teil<.5?hut(t,a):teil<1.5?lam(t,a):stl(t,a);}
  void main(){init();float a=uv.y*PI*2.,t=uv.x,e=.004;bool k=teil<1.5;vec3 p=P(t,a);float t0=max(t-e,.0005),t1=min(t+e,1.);vec3 dt=P(t1,a)-P(t0,a),da=P(t,a+e*3.)-P(t,a-e*3.);vec3 n=cross(da,dt);if(teil>.5&&teil<1.5)n=-n;if(teil>1.5)n=-n;if(length(n)<1e-7)n=vec3(0,1,0);n=normalize(n);
    vec4 o=vec4(setz(p,k),1.);wp=o.xyz;wn=normalize(setz(p+n*.01,k)-o.xyz);lp=p;q=vec2(t,a);te=teil;gl_Position=VP*o;}`;
  const PF = `in vec3 lp,wp,wn;in vec2 q;flat in float te;out vec4 o;uniform float R,sH,sR,wr,fu,g,cut,red,da,stielAn;uniform vec3 cH_,c1,c2,cL;${NOISE}${LICHT}
  float hz(vec3 p){float r=length(p.xz)+.001,u=r/R;vec2 d=p.xz/r;float vz=ns(p*1.1)*1.6,w=ns(vec3(d*5.5,u*2.6+vz)),w2=ns(vec3(d*10.,u*6.+3.+vz)),f=ns(p*4.6),nz=1.-abs(ns(p*3.1+vz)*2.-1.),mi=smoothstep(.04,.22,u)*smoothstep(1.,.66,u);
    float a=1.-abs(w*2.-1.),b=1.-abs(w2*2.-1.);return wr*(mi*(a*a*.13+b*b*.05+nz*nz*.085)+.05*a*smoothstep(.6,1.,u))+f*.016*(.4+wr)+ns(p*19.)*.007;}
  float hs(vec3 p,float a){vec2 d=vec2(cos(a),sin(a));return ns(vec3(d*6.,p.y*.55))*.05+ns(vec3(d*14.,p.y*1.4))*.022+ns(vec3(d*30.,p.y*6.))*.006;}
  void main(){if(cut>.001&&lp.z>mix(R*1.1,0.,cut))discard;if(te>1.5&&stielAn<.5)discard;if(da<.999&&fb(lp*2.6)*.92+.04>da)discard;
    vec3 n=normalize(wn),v=normalize(eye-wp);if(dot(n,v)<0.)n=-n;vec3 T=normalize(cross(n,vec3(.31,.2,.93))),B=cross(n,T),alb;float ao=1.,sh=0.,wrap=.15,gz=0.;vec3 add=vec3(0.);
    if(te<.5){float e=.02,h0=hz(lp),hx=hz(lp+T*e),hy=hz(lp+B*e);n=normalize(n-(T*(hx-h0)+B*(hy-h0))/e*.95);float u=length(lp.xz)/R;alb=cH_*(.55+.55*h0/.2*wr+.35*ns(lp*2.)+(1.-wr)*.35)*mix(1.,.75,wr*smoothstep(.25,0.,u))*(1.+.45*smoothstep(.55,1.,u));alb=mix(alb,cH_*1.6+.03,smoothstep(.96,1.,q.x)*.5);ao=clamp(.62+h0*2.6,.4,1.);if(wr<.5)ao=.95;sh=.42;wrap=.30;}
    else if(te<1.5){float G=54.,a=q.y/6.2831853*G,w=max(fwidth(a),.001),s=q.x;float d=abs(fract(a)-.5),d2=abs(fract(a+.5)-.5);float kurz=1.-smoothstep(.36+.2*ns(vec3(floor(a+.5),2.,1.)),.42+.2*ns(vec3(floor(a+.5),2.,1.)),s);
      float bl=smoothstep(.24+w*.7,.06-w*.2,d),b2=smoothstep(.22+w*.7,.05-w*.2,d2)*kurz,b=max(bl,b2);float mw=mix(b,.55,smoothstep(.35,1.1,w));float sg=(fract(a)-.5)*(1.-b2)+ (fract(a+.5)-.5)*b2;vec3 ta=normalize(cross(n,normalize(vec3(lp.x,0.,lp.z)+.0001)));n=normalize(n+ta*sg*1.7*(1.-smoothstep(.3,.9,w)));
      alb=mix(cL*cL*.62,cL,mw);alb*=.94+.1*ns(vec3(a*.7,s*6.,1.));ao=mix(.42,1.,mw)*mix(1.,.62,smoothstep(.55,1.,s))*mix(.8,1.,smoothstep(0.,.08,s));wrap=.75;add=alb*vec3(.34,.31,.24)*(1.-s*.45)*mix(.45,1.,mw);
      alb=mix(alb,vec3(.80,.36,.24),red*.55*smoothstep(.45,.7,ns(lp*3.)));}
    else{float H=sH,e=.02,a=q.y,t=q.x;float h0=hs(lp,a),hx=hs(lp,a+.03),hy=hs(lp+vec3(0,e,0),a);vec3 ta=vec3(-sin(a),0,cos(a));float G=27.,rille=cos(a*G),top=smoothstep(.80,.97,t)*fu;n=normalize(n-ta*(hx-h0)*22.-vec3(0,1,0)*(hy-h0)*18.+ta*sin(a*G)*.55*top);
      alb=mix(c2,c1,smoothstep(.0,.55,t))*(.6+9.*h0);alb*=mix(1.,.62+.38*rille,top*.7);
      float zahn=smoothstep(.0,.03,t-mix(.985,.925,smoothstep(.1,.9,rille)))*fu;alb=mix(alb,cL*.92,zahn);if(fu<.5)alb=mix(alb,cL*.86,smoothstep(.80,1.,t)*.75);
      ao=mix(.40,1.,smoothstep(0.,2.1,(1.-t)*H))*mix(.35,1.,smoothstep(0.,1.5,t*H));sh=.16;wrap=.25;}
    vec3 c=lit(n,v,alb,ao,wrap,sh,gz)+add*hell;o=vec4(ton(c),1.);}`;
  // Schnittfläche
  const CV = `in vec3 uv;out vec2 q;out vec3 wp;flat out float te;out float x;uniform mat4 M;uniform float lage;${FORM}
  void main(){init();vec3 p;bool k=uv.z<.5;if(k){float a=uv.x<0.?PI:0.,t=abs(uv.x);vec3 A=hut(t,a);float rE=length(hut(1.,a).xz),r=length(A.xz),s=clamp((rE-r)/(rE-sT*.93),0.,1.);vec3 B=lam(s,a);B.x=A.x;if(t>.86)B=mix(B,hut(1.,a),smoothstep(.86,1.,t));p=mix(A,B,uv.y);x=t;}
    else{p=stl(uv.y,uv.x<0.?PI:0.);p.x*=abs(uv.x);p.z=0.;x=uv.x;}
    q=uv.xy;te=uv.z;vec4 o=vec4(setz(p,k),1.);if(lage>.5)o=M*vec4(o.x,o.y-sH*.62,0.,1.);wp=o.xyz;gl_Position=VP*o;}`;
  const CF = `in vec2 q;in vec3 wp;flat in float te;in float x;out vec4 o;uniform float red,braun,lage,cut;uniform vec3 cH_,c1,cL,nrm;${NOISE}${LICHT}
  void main(){if(lage<.5&&cut<.97)discard;vec3 f=vec3(.93,.87,.74),n=normalize(nrm+vec3(ns(wp*5.)-.5,0.,ns(wp*5.+9.)-.5)*.35),v=normalize(eye-wp);float r=ns(wp*2.2)*.6+ns(wp*7.)*.4,haut,front;vec3 alb;
    if(te<.5){float gb=smoothstep(.60,.64,q.y)*smoothstep(.10,.2,x);alb=mix(f*(.9+.14*r),cL*(.72+.2*sin(x*150.)*.4),gb*.8);alb*=1.-.4*smoothstep(.03,.0,abs(q.y-.62))*smoothstep(.12,.25,x);haut=smoothstep(.13,.07,q.y+.03*r)+smoothstep(.965,.99,x);front=smoothstep(0.,.35,red*1.5-abs(q.y-.62)*1.5-r*.5);}
    else{float m=abs(q.x);alb=mix(f*(.86+.2*r),f*vec3(.8,.7,.55),smoothstep(.35,.0,m)*.55*smoothstep(.3,.6,ns(vec3(q.x*3.,wp.y*2.,4.))));haut=smoothstep(.84,.91,m)*smoothstep(.95,.91,q.y);front=smoothstep(0.,.35,red*1.4-(1.-q.y)*2.2-r*.35);}
    alb=mix(alb,mix(vec3(.93,.66,.57),vec3(.80,.44,.34),smoothstep(.35,.75,r)*red),clamp(front,0.,1.)*(.55+.4*r));alb=mix(alb,te<.5?cH_:c1,clamp(haut,0.,1.));
    if(lage>.5){float b=braun*smoothstep(.25,.75,r+.25*smoothstep(.5,1.,abs(q.x)));alb=mix(alb,vec3(.50,.24,.07),b*.85);alb*=mix(1.,.86,braun);}
    o=vec4(ton(lit(n,v,alb*alb*1.05,1.,.3,0.,lage*.5)),1.);}`;
  // Moos, Nadeln, Heidelbeerblätter
  const MV = `in vec3 b;in vec4 d;in vec2 uv;in vec3 c;out vec3 col,wp,n;out float hh;uniform mat4 VP;uniform float hoch,t;uniform vec2 loch;
  void main(){float k=uv.y,L=d.y*hoch;vec2 r=vec2(cos(d.x),sin(d.x));vec3 p=b;float wi=sin(t*1.1+b.x*.6+b.z*.4)*.05*k*k*L;p.y+=L*(k-.28*d.z*k*k);p.xz+=r*(L*d.z*k*k*.9+wi);p.xz+=vec2(-r.y,r.x)*uv.x*d.w*(1.-k*k*.92);float q=length(b.xz-loch);
    col=c*mix(.10,1.,pow(k,1.25))*mix(.35,1.,smoothstep(.4,2.4,q));hh=k;n=normalize(vec3(r.x*.5,1.,r.y*.5));wp=p;gl_Position=VP*vec4(p,1.);}`;
  const MF = `in vec3 col,wp,n;in float hh;out vec4 o;uniform vec3 nebel;uniform float weit;${LICHT}
  void main(){vec3 v=normalize(eye-wp);vec3 c=lit(normalize(n),v,col*col,.4+.6*hh,.6,.0,.0);c+=col*col*vec3(.9,1.,.4)*hh*.5*hell*max(dot(-v,normalize(vec3(-.6,.2,-.7))),0.);c=ton(c);float f=smoothstep(weit*.72,weit*1.5,length(eye-wp));o=vec4(mix(c,nebel,f),1.);}`;
  // Kugeln und gebackene Formen: Spore, Tropfen, Beeren, Pfanne
  const KV = `in vec3 p,n;in float z;out vec3 wp,wn,lp;out float hz;uniform mat4 VP,M;void main(){vec4 o=M*vec4(p,1.);wp=o.xyz;lp=p;wn=mat3(M)*n;hz=z;gl_Position=VP*o;}`;
  const KF = `in vec3 wp,wn,lp;in float hz;out vec4 o;uniform int art;uniform float jod,red,t,braun;${NOISE}${LICHT}
  void main(){vec3 n=normalize(wn),v=normalize(eye-wp),c;if(dot(n,v)<0.)n=-n;float f=pow(1.-max(dot(n,v),0.),2.);
    if(art==0){vec3 a=mix(vec3(.74,.58,.40),vec3(.95,.86,.70),hz);vec3 b=mix(vec3(.60,.50,.33),vec3(.012,.014,.055),smoothstep(.12,.5,hz));a=mix(a*a,b,jod*smoothstep(-.4,.5,jod*1.6-1.+ns(lp*1.6)));c=lit(n,v,a,.42+.58*smoothstep(0.,.5,hz),.45,.9,.35)+f*vec3(.42,.32,.20)*(1.-jod*.6);}
    else if(art==1){vec3 a=mix(vec3(.93,.92,.88),vec3(.84,.40,.26),red);c=lit(n,v,a,1.,.6,.3,1.6);}
    else if(art==2){vec3 a=mix(vec3(.02,.03,.09),vec3(.16,.2,.36),smoothstep(.3,.8,ns(lp*3.))*.6);c=lit(n,v,a,.9,.2,.6,.5);}
    else if(art==3){float k=ns(vec3(atan(lp.z,lp.x)*2.,length(lp.xz)*14.,1.));c=lit(n,v,vec3(.022,.021,.02)*(.7+.6*k),.8,.1,.5,.7);}
    else{vec2 q=wp.xz;float b=0.;vec2 g2=vec2(0.);for(int i=0;i<3;i++){float s=1.6+float(i)*1.5;vec2 u=q*s+float(i)*7.3,id=floor(u),w=fract(u)-.5;float h=h1(vec3(id,float(i))),l=fract(t*(.35+.5*h)+h*9.),r=.12+.3*h*l;w+=vec2(h-.5,fract(h*17.)-.5)*.4;float d=length(w);float m=smoothstep(r,r-.05,d)*(1.-smoothstep(.8,1.,l));b+=m*smoothstep(r*.55,r,d);g2+=m*w*3.;}
      n=normalize(vec3(g2.x+(ns(vec3(q*1.4,t*.3))-.5)*.5,1.,g2.y+(ns(vec3(q*1.4+5.,t*.3))-.5)*.5));c=lit(n,v,mix(vec3(.21,.115,.022),vec3(.10,.05,.014),braun*.7),1.,.2,.1,1.3)+b*vec3(.70,.56,.32)*.42;}
    o=vec4(ton(c),1.);}`;
  // Hintergründe
  const BV = `in vec2 p;void main(){gl_Position=vec4(p,.9999,1.);}`;
  const BF = `out vec4 o;uniform vec2 res,mitte;uniform float t,az,wald,erde,papier,herd_,mikro,wurzel,hor,hell2,feucht,trock;${NOISE}
  float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(vec3(i,3.,1.)),h1(vec3(i+1.,3.,1.)),f);}
  void main(){vec2 f=gl_FragCoord.xy/res,c=vec2((gl_FragCoord.x-mitte.x)/res.y,(gl_FragCoord.y-mitte.y)/res.y);vec3 s=vec3(0.);
    if(wald>.001){float x=c.x+az*.35,y=c.y;vec3 a=mix(vec3(.12,.20,.09),vec3(.50,.62,.42),smoothstep(-.35,.5,y)*.85);a*=.65+.8*ns(vec3(x*2.6,y*1.1,1.));a+=vec3(.42,.52,.18)*smoothstep(.42,.8,ns(vec3(x*7.,y*6.,4.)))*.8;a*=1.25;
      for(int i=0;i<3;i++){float k=float(i),w=x*(5.+k*4.)+k*13.+az*(.6-k*.2);float m=smoothstep(.60,.78-.05*k,n1(w)+.12*(n1(w*3.)-.5));vec3 b=mix(vec3(.055,.045,.036),vec3(.20,.21,.165),(2.-k)*.45);b*=.8+.5*n1(w*4.+3.);a=mix(a,b,m*(.94-.20*(2.-k)));}
      float st=pow(max(0.,n1((c.x*.9-y*.55)*5.+2.)-.35),2.)*smoothstep(-.25,.6,y);a+=vec3(.75,.72,.42)*st*.55;a=mix(a,vec3(.055,.085,.035),smoothstep(hor+.10,hor-.03,f.y));s+=wald*a*hell2;}
    if(erde>.001){vec2 q=c*4.;float n=fb(vec3(q*1.3,2.)),m=ns(vec3(q*9.,5.));vec3 a=mix(vec3(.030,.022,.016),vec3(.105,.072,.048),n*n*1.5)*(.75+.5*m);float k=smoothstep(.70,.78,ns(vec3(q*1.7,8.)));a=mix(a,vec3(.11,.105,.095)*(.6+.6*n),k*.5);a*=mix(1.,.75,smoothstep(.0,-.6,c.y));a=mix(a,a*vec3(1.35,1.1,.85),trock);
      if(wurzel>.001){float mU=min(1.,res.x/res.y*1.75),y=c.y/mU,x=c.x/mU;for(int j=0;j<5;j++){int i=4-j;float k=float(i),d,w,l;if(i==0){float xc=.02+.05*sin(y*7.)+.02*sin(y*17.);w=.040*smoothstep(-.34,.5,y)+.006;d=(x-xc)/w;l=step(-.30,y);}else{float sd=mod(k,2.)*2.-1.,y0=.30-.13*k,u=(x-(.02+.05*sin(y0*7.)))*sd,ye=y0-u*(.35+.1*k)-.035*sin(u*22.+k);w=.015*smoothstep(.26,.0,u)+.0045;d=(y-ye)/w;l=step(-.012,u)*step(u,.21+.02*k);}
        float in_=smoothstep(1.,.86,abs(d))*l;float z=sqrt(max(0.,1.-d*d));vec3 b=mix(vec3(.16,.085,.045),vec3(.40,.25,.15),z*(.45+.55*smoothstep(-1.,1.,i==0?d:d)))*(.7+.55*ns(vec3(x*60.,y*60.,k)));a=mix(a*(1.-.5*wurzel*l*smoothstep(2.4,1.,abs(d))),b,in_*wurzel);}}
      s+=erde*a;}
    if(papier>.001){float n=ns(vec3(gl_FragCoord.xy*.35,1.))*.5+ns(vec3(gl_FragCoord.x*.05,gl_FragCoord.y*.5,2.))*.5;vec3 a=vec3(.040,.052,.046)*(.86+.28*n);a*=1.15-.5*length(c);s+=papier*a;}
    if(herd_>.001){vec3 a=mix(vec3(.10,.055,.03),vec3(.035,.02,.012),smoothstep(.0,.8,length(c)));float m=ns(vec3(c.x*3.,c.y*40.,1.))*.5+ns(vec3(c.x*8.,c.y*120.,3.))*.5;a*=.65+.7*m;s+=herd_*a;}
    if(mikro>.001){float d=length(c);vec3 a=mix(vec3(.085,.12,.105),vec3(.010,.020,.017),smoothstep(.05,.62,d));s+=mikro*a;}
    float vg=1.-.45*pow(length(f-.5)*1.35,2.5);s*=vg;s=pow(max(s,0.),vec3(.80));s+=(h1(vec3(gl_FragCoord.xy,1.))-.5)/160.;o=vec4(s,1.);}`;
  // Punkte
  const SV = `in vec3 p;in vec2 s,c;uniform vec2 res;uniform float d,t,streif;out vec3 col;out float sz,mt;
  void main(){float a=clamp(p.z,0.,1.8);vec3 g=c.x<.5?mix(vec3(1.,.68,.27),vec3(1.,.93,.78),s.y):c.x<1.5?vec3(.42,.78,1.):c.x<2.5?vec3(1.,.50,.36):c.x<3.5?vec3(.98,.90,.70):vec3(.80,.86,.86);float tw=c.x>2.5?1.:.74+.26*sin(t*(.8+2.4*s.y)+s.y*50.);col=g*a*tw;mt=c.x>2.5&&c.x<3.5?1.:0.;sz=s.x*c.y*d;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);if(a<.012)gl_Position=vec4(3.);gl_PointSize=min(sz*mix(5.,1.6,mt)*(1.+streif*3.),240.);}`;
  const SF = `in vec3 col;in float sz,mt;uniform float streif;out vec4 o;void main(){vec2 q=gl_PointCoord-.5;if(streif>.5){float k=smoothstep(.035,.0,abs(q.x))*smoothstep(.5,.1,abs(q.y));o=vec4(col*k,0.);return;}float r=length(q);if(mt>.5){float k=smoothstep(.5,.2,r);o=vec4(col*k,k*max(col.r,.0));return;}float d=r*5.;if(d>2.5)discard;o=vec4(col*(smoothstep(.62,.16,d)+exp(-d*d*1.4)*.22*smoothstep(1.5,5.,sz)+exp(-d*d*2.4)*.10),0.);}`;

  const prog = (v, f) => { const p = gl.createProgram(); [[v, gl.VERTEX_SHADER], [f, gl.FRAGMENT_SHADER]].forEach(([s, y]) => { const o = gl.createShader(y); gl.shaderSource(o, '#version 300 es\nprecision highp float;precision highp int;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; }
    return { p, a: n => gl.getAttribLocation(p, n), set(o) { for (const k in o) { const l = u[k]; if (!l) continue; const w = o[k]; l[1] === gl.FLOAT ? gl.uniform1f(l[0], w) : l[1] === gl.INT ? gl.uniform1i(l[0], w) : l[1] === gl.FLOAT_VEC2 ? gl.uniform2fv(l[0], w) : l[1] === gl.FLOAT_VEC3 ? gl.uniform3fv(l[0], w) : l[1] === gl.FLOAT_VEC4 ? gl.uniform4fv(l[0], w) : gl.uniformMatrix4fv(l[0], false, w); } } }; };
  let pPilz, pCut, pMoos, pKug, pBg, pSp;
  try { pPilz = prog(PV, PF); pCut = prog(CV, CF); pMoos = prog(MV, MF); pKug = prog(KV, KF); pBg = prog(BV, BF); pSp = prog(SV, SF); } catch (e) { console.error(e); doc.classList.add('ohne3d'); return; }

  // =============== Netze
  const buf = (d, m = gl.STATIC_DRAW, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, m); return b; };
  function netz(p, attr, idx) { const v = gl.createVertexArray(); gl.bindVertexArray(v); const bs = {}; for (const [n, k, d, m] of attr) { bs[n] = buf(d, m); const l = p.a(n); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, 0); } } if (idx) buf(idx, gl.STATIC_DRAW, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return { v, n: idx ? idx.length : 0, bs }; }
  const zeig = m => { gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); };
  const gitter = (nu, nv, off, idx) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = off + i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } };
  const pilz = (() => { const uv = [], te = [], idx = []; [[70, 112, 0], [30, 112, 1], [40, 72, 2]].forEach(([nu, nv, k]) => { const o = te.length; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { let t = i / nu; if (k === 0) t = t < .3 ? t * .55 : .165 + (t - .3) / .7 * .835; uv.push(t, j / nv); te.push(k); } gitter(nu, nv, o, idx); }); return netz(pPilz, [['uv', 2, new Float32Array(uv)], ['teil', 1, new Float32Array(te)]], new Uint32Array(idx)); })();
  const schnitt = (() => { const uv = [], idx = []; let o = 0; for (let i = 0; i <= 120; i++) for (let j = 0; j <= 14; j++) uv.push(i / 60 - 1, j / 14, 0); gitter(120, 14, 0, idx); o = uv.length / 3; for (let i = 0; i <= 12; i++) for (let j = 0; j <= 30; j++) uv.push(i / 6 - 1, j / 30, 1); gitter(12, 30, o, idx); return netz(pCut, [['uv', 3, new Float32Array(uv)]], new Uint32Array(idx)); })();
  // Glatte Normalen aus dem Netz rechnen
  function normalen(P, idx) { const N = new Float32Array(P.length); for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, c]) { N[q] += x; N[q + 1] += y; N[q + 2] += z; } } for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N; }
  const kugel = (nu, nv, fn) => { const P = [], Z = [], idx = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const a = i / nu * PI, b = j / nv * 2 * PI, d = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)], [p, z] = fn(d, i / nu, b); P.push(...p); Z.push(z); } gitter(nu, nv, 0, idx); const N = normalen(P, idx); for (let i = 0; i <= nu; i++) { const a = i * (nv + 1) * 3, b = a + nv * 3; for (let k = 0; k < 3; k++) N[a + k] = N[b + k] = (N[a + k] + N[b + k]) / 2; } return netz(pKug, [['p', 3, new Float32Array(P)], ['n', 3, N], ['z', 1, new Float32Array(Z)]], new Uint32Array(idx)); };
  const spore = (() => { // Grate entlang der Zellgrenzen, stellenweise unterbrochen: unvollständiges Netz, dazu Warzen
    seed = 21; const K = []; for (let i = 0; i < 74; i++) { const y = 1 - 2 * (i + .5) / 74, r = Math.sqrt(1 - y * y), a = i * 2.39996; const d = [r * Math.cos(a) + (rnd() - .5) * .22, y + (rnd() - .5) * .22, r * Math.sin(a) + (rnd() - .5) * .22], l = Math.hypot(...d); K.push([d[0] / l, d[1] / l, d[2] / l, rnd()]); }
    const n = klein ? 190 : 230; return kugel(n, n * 1.5, d => { let a = 9, b = 9, ka = 0, kb = 0; for (let i = 0; i < 74; i++) { const q = K[i], e = Math.hypot(d[0] - q[0], d[1] - q[1], d[2] - q[2]); if (e < a) { b = a; kb = ka; a = e; ka = i; } else if (e < b) { b = e; kb = i; } }
      const offen = (Math.sin((ka + kb) * 12.9898 + ka * kb * 3.7) * 43758.5) % 1, an = Math.abs(offen) < .70 ? 1 : .12, gr = Math.exp(-Math.pow((b - a) / .075, 2)) * an, wz = K[ka][3] > .72 ? Math.exp(-Math.pow(a / .06, 2)) : 0; const plage = ss(.90, .72, -d[1] * .93 + d[0] * .36); let z = Math.max(gr, wz) * plage; const zapf = Math.exp(-Math.pow((1 - (-d[1] * .93 + d[0] * .36)) / .012, 2)); const r = 1 + z * .17 + zapf * .22; return [[d[0] * r * .94, d[1] * r * 1.02, d[2] * r * .94], z + zapf * .3]; }); })();
  const ball = kugel(18, 26, d => [d, 0]);
  const lathe = (pr, nv) => { const P = [], idx = []; for (const [r, y] of pr) for (let j = 0; j <= nv; j++) { const a = j / nv * 2 * PI; P.push(r * Math.cos(a), y, r * Math.sin(a)); } gitter(pr.length - 1, nv, 0, idx); return [P, idx]; };
  const pfanne = (() => { const [P, idx] = lathe([[0, 0], [4, 0], [5.6, .02], [6.1, .14], [6.45, .5], [6.9, 1.3], [7.0, 1.42], [7.12, 1.42], [7.1, 1.25], [6.6, .3], [6.2, -.1], [5.6, -.22], [0, -.22]], 96); const st = P.length / 3, m = 16, k = 12; for (let i = 0; i <= m; i++) { const u = i / m, x = 6.9 + u * 8.5, w = .55 + .22 * ss(.1, .8, u) - .35 * ss(.94, 1, u), y = 1.05 + 1.15 * ss(0, .5, u); for (let j = 0; j <= k; j++) { const a = j / k * 2 * PI; P.push(x, y + .24 * Math.sin(a), w * Math.cos(a)); } } gitter(m, k, st, idx); return netz(pKug, [['p', 3, new Float32Array(P)], ['n', 3, normalen(P, idx)], ['z', 1, new Float32Array(P.length / 3)]], new Uint32Array(idx)); })();
  const butter = (() => { const [P, idx] = lathe([[0, .10], [3, .10], [5.75, .10]], 60); return netz(pKug, [['p', 3, new Float32Array(P)], ['n', 3, new Float32Array(P.map((_, i) => i % 3 === 1 ? 1 : 0))], ['z', 1, new Float32Array(P.length / 3)]], new Uint32Array(idx)); })();
  function halme(liste) { const b = [], d = [], uv = [], c = [], idx = []; for (const [x, y, z, w, l, bi, br, co] of liste) { const o = b.length / 3; for (const [u, k] of [[-1, 0], [1, 0], [-1, .5], [1, .5], [0, 1]]) { b.push(x, y, z); d.push(w, l, bi, br); uv.push(u, k); c.push(...co); } idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); } return netz(pMoos, [['b', 3, new Float32Array(b)], ['d', 4, new Float32Array(d)], ['uv', 2, new Float32Array(uv)], ['c', 3, new Float32Array(c)]], new Uint32Array(idx)); }
  const moos = (() => { seed = 9; const l = [], n = klein ? 2300 : 3400; for (let i = 0; i < n; i++) { const r = .75 + 15 * Math.pow(rnd(), .80), a = rnd() * 2 * PI, x = Math.cos(a) * r, z = Math.sin(a) * r, y = .35 * Math.sin(x * .55 + 1) * Math.cos(z * .5) - .15, g = .38 + .42 * rnd() + (rnd() < .06 ? .5 : 0), t = rnd(), m = r > 9 ? 7 : 11; for (let k = 0; k < m; k++) l.push([x + (rnd() - .5) * .3, y, z + (rnd() - .5) * .3, k / m * 6.28 + rnd(), g * (.7 + .5 * rnd()), .7 + 1.1 * rnd(), .04 + .025 * rnd(), [.30 + .26 * t + .1 * rnd(), .50 + .24 * t, .15 + .1 * rnd()]]); if (rnd() < .22) l.push([x, y + g * .55, z, rnd() * 6.28, .8 + .4 * rnd(), 1.6, .03, [.62, .36, .18]]); }
    for (const [x, z, h] of [[-3.6, -1.5, 3.4], [-4.8, -.4, 2.7], [4.7, -2.6, 3.9], [3.9, 1.6, 2.0], [-2.7, -3.6, 4.2]]) for (let k = 0; k < 15; k++) { const u = k / 15; l.push([x + (rnd() - .5) * .8, h * (.25 + .75 * u) * .7, z + (rnd() - .5) * .8, k * 2.4 + rnd(), .75 + .35 * rnd(), 1.1, .25, [.34 + .12 * rnd(), .60 + .14 * rnd(), .24]]); if (k < 3) l.push([x, 0, z, k * 2.1, h * .95, .3, .035, [.40, .46, .20]]); } return halme(l); })();
  const petersil = (() => { seed = 3; const l = []; for (let i = 0; i < 90; i++) { const r = 5.1 * Math.sqrt(rnd()), a = rnd() * 6.28; for (let k = 0; k < 3; k++) l.push([Math.cos(a) * r, .28, Math.sin(a) * r, k * 2.1 + rnd(), .26 + .2 * rnd(), 1.9, .09, [.36, .66, .16]]); } return halme(l); })();
  const flaeche = netz(pBg, [['p', 2, new Float32Array([-1, -1, 3, -1, -1, 3])]], new Uint32Array([0, 1, 2]));

  // =============== Matrizen
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[j * 4 + i] = a[i] * b[j * 4] + a[i + 4] * b[j * 4 + 1] + a[i + 8] * b[j * 4 + 2] + a[i + 12] * b[j * 4 + 3]; return o; };
  const lage = (x, y, z, s, ry = 0, rx = 0, sy = s) => { const c = Math.cos(ry), n = Math.sin(ry), d = Math.cos(rx), e = Math.sin(rx); return new Float32Array([c * s, 0, -n * s, 0, n * e * sy, d * sy, c * e * sy, 0, n * d * s, -e * s, c * d * s, 0, x, y, z, 1]); };
  let W = 1, H = 1, D = 1, VP = null, eye = [0, 0, 1], dist = 10, breit = false, platz = .6, mx = 0, my = 0;
  function kamera(s) { // freie Bildfläche: am Handy oben, am Schreibtisch rechts
    const fw = breit ? .58 : 1, fh = breit ? .96 : platz * .98; mx = breit ? .69 : .5; my = breit ? .5 : platz * .5 + .045; const as = W / H, T = Math.tan(.27), d = dist = Math.max(s.sz / (2 * T * as * fw * .94), s.sz * (breit ? 1.02 : .96) / (2 * T * fh)), ce = Math.cos(s.el), se = Math.sin(s.el), ca = Math.cos(s.az), sa = Math.sin(s.az);
    const f = [-sa * ce, -se, -ca * ce], r = [ca, 0, -sa], u = [-sa * se, ce, -ca * se].map((v, i) => [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]][i]); const up = u; eye = [s.tx - f[0] * d, s.ty - f[1] * d, -f[2] * d]; const dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const V = new Float32Array([r[0], up[0], -f[0], 0, r[1], up[1], -f[1], 0, r[2], up[2], -f[2], 0, -dt(r, eye), -dt(up, eye), dt(f, eye), 1]), n = d * .25, fa = d * 3 + 40, ox = mx * 2 - 1, oy = 1 - my * 2; VP = mul(new Float32Array([1 / (T * as), 0, 0, 0, 0, 1 / T, 0, 0, -ox, -oy, -(fa + n) / (fa - n), -1, 0, 0, -2 * fa * n / (fa - n), 0]), V); }
  const proj = (x, y, z) => { const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; return [(VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w * .5 * W + .5 * W, .5 * H - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w * .5 * H]; };

  // =============== Sporen
  const N = klein ? 6000 : 11000, r1 = new Float32Array(N), r2 = new Float32Array(N), r3 = new Float32Array(N), X = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N), AL = new Float32Array(N), MODE = new Array(N).fill(''), GEN = new Int32Array(N), dyn = new Float32Array(N * 3), stat = new Float32Array(N * 2), farb = new Float32Array(N * 2).fill(1);
  seed = 5; for (let i = 0; i < N; i++) { r1[i] = rnd(); r2[i] = rnd(); r3[i] = rnd(); stat[i * 2] = 1.4 + 1.2 * rnd() + 3.6 * Math.pow(rnd(), 10); stat[i * 2 + 1] = rnd(); } stat[0] = 7; stat[1] = .8; r3[0] = .999;
  const punkte = netz(pSp, [['p', 3, dyn, gl.DYNAMIC_DRAW], ['s', 2, stat], ['c', 2, farb, gl.DYNAMIC_DRAW]]);
  let NETZ = null, LOGOP = null;
  function faeden() { // zwei Keimlinge, ihre Fäden, und das Geflecht um die Wurzel
    const u = Math.min(W * .92, H * .62), cx = mx * W, cy = my * H; seed = 77; const auf = (keime, laenge, pb, ziel) => { let best = null; for (let v = 0; v < 16; v++) { const fad = []; let mxl = 0; seed = 77 + v; const f = (x, y, a, t0, len, ti, w) => { const p = [[x, y, t0]]; let l = 0, tu = 0; while (l < len) { tu = tu * .86 + (rnd() - .5) * .24; a += tu; x += Math.cos(a) * 6; y += Math.sin(a) * 6; l += 6; if (x < -20 || x > W + 20 || y < -20 || y > H * (breit ? 1 : .86)) break; p.push([x, y, t0 + l]); if (ti < 4 && rnd() < pb) f(x, y, a + (rnd() < .5 ? -1 : 1) * (.45 + .7 * rnd()), t0 + l, (len - l) * (.45 + .5 * rnd()), ti + 1, w); } if (p.length > 2) { p.w = w; p.g = ti ? 1 : 2.2; fad.push(p); mxl = Math.max(mxl, p[p.length - 1][2]); } };
        for (const [x, y, a, n, w] of keime) for (let k = 0; k < n; k++) f(x, y, a + (k - (n - 1) / 2) * (6.28 / Math.max(n, 3)), 0, laenge * (.6 + .7 * rnd()), 0, w); best = { fad, mxl }; if (fad.reduce((s, p) => s + p.length, 0) * 6 < ziel) break; pb *= .85; }
      const seg = [], cum = []; let s = 0; for (const p of best.fad) for (let k = 1; k < p.length; k++) { seg.push([p[k - 1], p[k], p.w]); cum.push(s += p.g); } const o = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const z = rnd() * s; let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = lo + hi >> 1; cum[m] < z ? lo = m + 1 : hi = m; } const [a, b, w] = seg[lo], q = rnd(); o.set([mix(a[0], b[0], q) + (rnd() - .5) * 1.5, mix(a[1], b[1], q) + (rnd() - .5) * 1.5, mix(a[2], b[2], q) / best.mxl, w], i * 4); } return o; };
    const a = [cx - u * .30, cy - u * .16], b = [cx + u * .32, cy + u * .20]; NETZ = { cy, a, b, keim: auf([[a[0], a[1], .5, 3, 0], [b[0], b[1], 3.6, 3, 1]], u * .30, .05, N * 1.3), brueck: new Float32Array(N * 3), handel: null };
    for (let i = 0; i < N; i++) { const q = i % 2 ? rnd() * .5 : 1 - rnd() * .5; NETZ.brueck.set([mix(a[0], b[0], q) + Math.sin(q * 9) * u * .035 * Math.sin(q * PI) + (rnd() - .5) * 2.4, mix(a[1], b[1], q) - Math.sin(q * PI) * u * .10 + Math.sin(q * 14) * u * .012 + (rnd() - .5) * 2.4, q], i * 3); }
    const k = [], mU = Math.min(H, W * 1.75); for (let i = 0; i < 5; i++) { const sd = i % 2 ? 1 : -1, y0 = .30 - .13 * i, uu = i ? .17 + .015 * i : 0; const x = .02 + .05 * Math.sin(y0 * 7) + uu * sd, y = i ? y0 - uu * (.35 + .1 * i) - .035 * Math.sin(uu * 22 + i) : -.27; for (let j = 0; j < 2; j++) k.push([cx + x * mU, cy - y * mU, i ? (sd > 0 ? .5 : PI - .5) + (j - .5) * 1.9 : 1.57 + (j - .5) * 1.8, 1, 0]); } NETZ.handel = auf(k, u * .34, .075, N * 1.15); }
  function logoP() { const n = 520, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }), s = n / 900; g.translate(n / 2 - 483 * s, n / 2 - 482 * s); g.scale(s, s); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 8; for (const d of LOGO[0]) g.stroke(new Path2D(d)); g.lineWidth = 19; for (const d of LOGO[1]) g.stroke(new Path2D(d));
    const d = g.getImageData(0, 0, n, n).data, p = []; for (let i = 0; i < n * n; i++) if (d[i * 4 + 3] > 120) p.push(i); LOGOP = new Float32Array(N * 2); seed = 4; for (let i = 0; i < N; i++) { const q = p[rnd() * p.length | 0]; LOGOP[i * 2] = (q % n + rnd()) / n - .5; LOGOP[i * 2 + 1] = ((q / n | 0) + rnd()) / n - .5; } }
  const M = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0 };
  addEventListener('pointermove', e => { const n = performance.now(), dt = Math.max(8, n - M.t) / 1000; if (n - M.t < 120) { M.vx += ((e.clientX - M.x) / dt - M.vx) * .5; M.vy += ((e.clientY - M.y) / dt - M.vy) * .5; } else M.vx = M.vy = 0; M.x = e.clientX; M.y = e.clientY; M.t = n; }, { passive: true });
  const weg = () => { M.x = M.y = -1e4; }; doc.addEventListener('pointerleave', weg); addEventListener('pointercancel', weg); addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') weg(); });

  let T = 0, ziel = { i: 0, b: 0, p: [] };
  function sporen(dt, S, ds) {
    const a = sek[ziel.i].n, b = (sek[ziel.i + 1] || sek[ziel.i]).n, bl = ziel.b, cx = mx * W, cy = my * H, u = Math.min(W * .92, H * .62), wind = Math.sin(T * .23) * .5 + Math.sin(T * .61 + 2) * .5, sw = still ? 0 : 1; const pa = ziel.p[ziel.i], pb = ziel.p[ziel.i + 1] || 0; M.vx *= .85; M.vy *= .85;
    const kopf = proj(A.be, A.sH - .5, 0), rand = proj(A.be + A.R * Math.cos(S.az), A.sH - .5, -A.R * Math.sin(S.az)), br = Math.abs(rand[0] - kopf[0]), boden = proj(0, .6, 0)[1], unten = H * (breit ? 1 : .80);
    for (let i = 0; i < N; i++) { const q1 = r1[i], q2 = r2[i], q3 = r3[i], z = q3 < bl, m = z ? b : a, p = z ? pb : pa, w1 = Math.sin(T * (.5 + q1) + q2 * 40) * sw, w2 = Math.cos(T * (.4 + q2) + q1 * 40) * sw; let hx = 0, hy = 0, al = 0, gen = 0, k = 9 + 14 * q2, c = 0, gr = 1; const held = i === 0, e = i / N;
      if (m === 'start' || m === 'fall' || m === 'ende') { const n = m === 'start' ? .22 : m === 'fall' ? .10 : .30, l0 = T * (.035 + .05 * q2) * (still ? 0 : 1) + q1 * 9, l = l0 % 1; gen = Math.floor(l0); const d = (q3 * 37 % 1 - .5) * 2; hx = kopf[0] + d * br * (.94 + .5 * l) + (wind + .55) * W * .16 * l * l + w1 * 9 * l; hy = kopf[1] + br * .10 + l * (unten - kopf[1] + 40); al = e < n ? ss(0, .05, l) * (1 - l * l) * .9 : 0; k = 30;
        if (held && m === 'fall') { hx = kopf[0] + br * .34 + w1 * 6 + p * W * .05; hy = kopf[1] + br * .15 + p * br * 1.0; al = 1.5; gen = -1; gr = 1.3; } }
      else if (m === 'platz') { const l0 = T * (.02 + .02 * q2) * sw + q1 * 9, l = l0 % 1; gen = Math.floor(l0); hx = q3 * 37 % 1 * W + w1 * 30; hy = l * unten; al = e < .035 ? .6 * Math.sin(l * PI) : 0; if (held) { hx = cx + Math.sin(p * 9) * W * .13 * (1 - p); hy = mix(H * .10, proj(.4, 1.1, 1.2)[1], ss(0, .85, p)); al = 1.7; gen = -1; gr = 1.8; } }
      else if (m === 'keim') { const g1 = ss(.02, .55, p) * 1.05, g2 = ss(.35, .80, p) * .52, verb = ss(.80, .95, p); if (e < .62) { const o = i * 4, K = NETZ.keim, d = g1 - K[o + 2]; hx = K[o] + w1; hy = K[o + 1] + w2; al = ss(0, .04, d) * (.5 + Math.exp(-d * d * 500)); c = K[o + 3] && verb < q3 * 57 % 1 ? 1 : 0; } else { const o = i * 3, K = NETZ.brueck, q = K[o + 2], d = g2 - Math.min(q, 1 - q); hx = K[o] + w1; hy = K[o + 1] + w2; al = ss(0, .04, d) * (.75 + .9 * Math.exp(-Math.pow((q - .5) * 9, 2)) * verb); c = q > .5 && verb < q3 * 57 % 1 ? 1 : 0; }
        if (held) { [hx, hy] = NETZ.a; al = 1.5; gr = 1.9; } if (i === 1) { [hx, hy] = NETZ.b; al = 1.5; gr = 4; c = verb > .5 ? 0 : 1; } }
      else if (m === 'handel') { const o = i * 4, K = NETZ.handel, d = ss(0, .62, p) * 1.1 - K[o + 2], zu = q2 < .5; hx = K[o] + w1; hy = K[o + 1] + w2; const f = zu ? K[o + 2] * 3 - T * .30 : K[o + 2] * 3 + T * .30, pu = Math.pow(Math.max(0, Math.sin((f + q1 * .05) * 2 * PI)), 10) * ss(.35, .6, p); al = ss(0, .04, d) * (.40 + Math.exp(-d * d * 600) + pu * 1.25); c = pu > .15 && !zu ? 1 : 0; gr = .9 + pu * .35; }
      else if (m === 'regen') { const an = ss(.30, .60, p), l0 = T * (1.1 + .7 * q2) + q1 * 9, l = still ? q1 * 9 % 1 : l0 % 1; gen = Math.floor(l0); hx = (q3 * 37 % 1 * 1.2 - .1) * W - l * W * .05; hy = l * (unten + 40) - 40; al = e < .16 ? an * .55 * (.4 + .6 * q2) : 0; c = 4; k = 0; gr = 1.6; }
      else if (m === 'abdruck') { const s = Math.min(u * .98, 640, breit ? 1e4 : platz * H * .84), o = i * 2, los = ss(.42, .80, p + (q1 - .5) * .10), G = 54, gg = Math.floor(q1 * G) / G * 2 * PI + (q2 - .5) * .035, rr = (.10 + .90 * Math.sqrt(q3 * 37 % 1)) * br * .92; hx = mix(kopf[0] + Math.cos(gg) * rr, cx + LOGOP[o] * s, los); hy = mix(kopf[1] + Math.sin(gg) * rr, cy + LOGOP[o + 1] * s, los); const ab = los * (1 - los) * 4; hx += ab * Math.sin(q2 * 40) * 30; hy += ab * Math.cos(q1 * 40) * 30 - ab * 14; al = ss(.22, .30, p) * .92; c = 3; gr = .95; k = 40; }
      else if (m === 'pfanne') { const l0 = T * (.10 + .08 * q2) * sw + q1 * 9, l = l0 % 1, d = (q3 * 37 % 1 - .5); gen = Math.floor(l0); hx = cx + d * u * .7 + Math.sin(l * 6 + q1 * 9) * 18 * l + wind * 40 * l; hy = cy - l * H * .34; al = e < .035 ? .15 * Math.sin(l * PI) : 0; c = 4; gr = 2.4; k = 30; }
      else { const l0 = T * (.012 + .02 * q2) * sw + q1 * 9, l = l0 % 1; gen = Math.floor(l0); hx = q3 * 37 % 1 * W + w1 * 30 + wind * 30; hy = l * unten; al = e < .02 ? .5 * Math.sin(l * PI) : 0; }
      if (m === 'keim' || m === 'handel') hy += cy - NETZ.cy;
      if (MODE[i] !== m) { if (AL[i] < .012 || m === 'regen' || MODE[i] === 'regen') { X[i] = hx + (q1 - .5) * 90; Y[i] = hy + (q2 - .5) * 90; VX[i] = VY[i] = 0; AL[i] = 0; } } else if (GEN[i] !== gen) { X[i] = hx; Y[i] = hy; VX[i] = VY[i] = 0; AL[i] = 0; } MODE[i] = m; GEN[i] = gen;
      let x = X[i], y = Y[i]; if (still || k === 0) { x = hx; y = hy; AL[i] = still ? al : AL[i] + (al - AL[i]) * Math.min(1, dt * 9); }
      else { y -= ds * .25; const da = 1.8 * Math.sqrt(k); let ax = (hx - x) * k - VX[i] * da, ay = (hy - y) * k - VY[i] * da; const dx = x - M.x, dy = y - M.y, d2 = dx * dx + dy * dy; if (d2 < 22000) { const q = Math.exp(-d2 / 4200) * (.5 + q2), d = Math.sqrt(d2) + 1, mv = Math.min(1400, Math.hypot(M.vx, M.vy)); ax += (dx / d * (1500 + mv * 2) + M.vx * 3) * q; ay += (dy / d * (1500 + mv * 2) + M.vy * 3) * q; } const di = Math.abs(hx - x) + Math.abs(hy - y); if (di > 90 && !held) { ax += Math.sin(y * .012 + T * 2 + q1 * 6) * 380; ay += Math.cos(x * .011 - T * 1.7 + q2 * 6) * 380; } VX[i] += ax * dt; VY[i] += ay * dt; x += VX[i] * dt; y += VY[i] * dt; AL[i] += (al - AL[i]) * Math.min(1, dt * 7); }
      X[i] = x; Y[i] = y; const o = i * 3; dyn[o] = x; dyn[o + 1] = y; dyn[o + 2] = AL[i]; farb[i * 2] = c; farb[i * 2 + 1] = gr; } }

  // =============== Ablauf
  let tops = [], res = 1, ende = 1e9; const leiste = document.getElementById('weg'), stand = document.getElementById('stand');
  const raum = () => { for (const s of sek) s.frei = cl(1 - ((s.t ? s.t.offsetHeight : 0) - (s.n === 'start' ? 0 : 74)) / innerHeight - .05 - (s.n === 'start' ? .02 : 0), .32, .64); };
  function mass() { W = doc.clientWidth; H = cv.clientHeight; breit = W > 640 && W > H; D = Math.min(devicePixelRatio || 1, 2) * res; const w = Math.round(W * D), h = Math.round(H * D); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const sy = scrollY; tops = sek.map(s => { const r = s.el.getBoundingClientRect(); return [r.top + sy, r.height]; }); const l = tops[tops.length - 1]; ende = l[0] + l[1]; raum(); platz = .6; kamera(BASIS); const k = W + 'x' + Math.round(H / 140); if (k !== mass.k) { mass.k = k; faeden(); } if (!LOGOP) logoP(); }
  let vz = -1;
  function lage_(y) { const vh = innerHeight; let i = 0; while (i < tops.length - 1 && y > tops[i][0] + tops[i][1] - vh * .16) i++; const E = tops[i][0] + tops[i][1] - vh; ziel.i = i; ziel.b = i < tops.length - 1 ? ss(E + vh * .06, E + vh * .80, y) : 0; ziel.p = tops.map(([t, h], j) => cl((y - (t - vh * (j ? .25 : 0))) / Math.max(1, h - vh * (j ? .75 : 1))));
    sek.forEach((s, j) => { if (Math.abs(j - i) > 1 || !s.t) return; const r = s.t.getBoundingClientRect(), o = ss(vh * .98, vh * .88, r.top) * ss(vh * (breit ? .30 : .52), vh * (breit ? .56 : .80), r.bottom); s.t.style.opacity = o.toFixed(3); });
    doc.classList.toggle('unten', y > ende - 70); if (stand) stand.style.transform = `scaleX(${cl(y / (ende - vh)).toFixed(4)})`; if (i !== vz && leiste) { vz = i; leiste.textContent = sek[i].el.dataset.name || ''; } }
  // Scroll-Hinweis
  const wk = document.getElementById('weiter'), wt = wk.querySelector('span'), wf = wk.querySelector('.f'); let ruhe = 0, fahrt = 0, wy = -1;
  function hinweis(y, dt) { const i = ziel.i, vh = innerHeight, [t, h] = tops[i], E = t + h - vh, p = cl((y - (i ? t - vh * .25 : 0)) / Math.max(1, E - (i ? t - vh * .25 : 0))), voll = p > .94; ruhe = Math.abs(y - wy) > .5 ? 0 : ruhe + dt; wy = y;
    const s = i === 0 ? 'Scroll nach unten' : i === sek.length - 1 && voll ? 'Gut zu wissen' : voll ? 'Nächstes Kapitel' : sek[i].n === 'doppel' ? 'Pilze antippen, dann weiter' : 'Weiter scrollen'; if (wt.textContent !== s) wt.textContent = s; wf.style.strokeDashoffset = (1 - p).toFixed(3); wk.classList.toggle('voll', voll); wk.classList.toggle('ruht', ruhe > .7 && !fahrt); }
  const halt = () => { fahrt = 0; }; for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, halt, { passive: true });
  wk.addEventListener('click', () => { const y = scrollY, vh = innerHeight, i = ziel.i, E = tops[i][0] + tops[i][1] - vh, n = tops[i + 1]; const z = i && y < E - vh * .12 ? E : n ? n[0] + vh * .02 : ende; if (still) { scrollTo({ top: z, behavior: 'instant' }); return; }
    const d = cl((z - y) / vh * 1500, 900, 2800), t0 = performance.now(), nr = fahrt = t0 || 1; const f = () => { if (fahrt !== nr) return; const q = cl((performance.now() - t0) / d), k = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; scrollTo({ top: y + (z - y) * k, behavior: 'instant' }); q < 1 ? requestAnimationFrame(f) : fahrt = 0; }; requestAnimationFrame(f); });
  const lin = c => c.map(v => Math.pow(v / 255, 2.2));
  let sy0 = 0, glatt = -1;
  function bild(dt) {
    const y = scrollY; glatt = glatt < 0 || still || Math.abs(y - glatt) > innerHeight * 1.5 ? y : glatt + (y - glatt) * Math.min(1, dt * 11); const ds = y - sy0; sy0 = y; lage_(glatt); hinweis(y, dt); const a = sek[ziel.i].s, b = (sek[ziel.i + 1] || sek[ziel.i]).s, S = {}; for (const k in BASIS) S[k] = mix(a[k], b[k], ziel.b);
    const P = n => { const i = sek.findIndex(s => s.n === n); return ziel.p[i] || 0; }, da = n => sek[ziel.i].n === n ? 1 - ziel.b : (sek[ziel.i + 1] || {}).n === n ? ziel.b : 0; const idle = still ? 0 : 1;
    const wo = da('doppel') > .15 ? ART[art] : ART[0], f = still ? 1 : Math.min(1, dt * 5); for (const k in A) Array.isArray(A[k]) ? A[k] = A[k].map((v, i) => mix(v, wo[k][i], f)) : A[k] = mix(A[k], wo[k], f);
    if (da('wachsen')) { const p = P('wachsen'); S.g = Math.min(S.g, sek[ziel.i].n === 'wachsen' || ziel.i < sek.findIndex(s => s.n === 'wachsen') ? ss(.10, .92, p) * .98 + .02 : 1); }
    S.az += .10 * Math.sin(T * .25) * idle * (1 - S.cut) * (1 - S.papier); if (da('fund')) S.az += (P('fund') - .5) * 1.5 * da('fund'); if (da('hut')) S.az += (P('hut') - .5) * .7 * da('hut'); if (da('doppel') && !breit) S.sz *= 1;
    platz = mix(sek[ziel.i].frei, (sek[ziel.i + 1] || sek[ziel.i]).frei, ziel.b); const muAn = S.mu > .001; const dis = ss(.02, .98, S.mu); kamera(S); for (let q = HQ ? Math.ceil(dt / .03) : 1; q--;) sporen(HQ ? .03 : Math.max(dt, .001), S, ds);
    gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST);
    const horY = 1 - proj(0, 0, -14)[1] / H, rot = ss(.18, .95, P('milch')) * (da('milch') > 0 ? 1 : 0), nass = da('regen') * ss(.3, .7, P('regen'));
    gl.useProgram(pBg.p); pBg.set({ res: [cv.width, cv.height], mitte: [mx * cv.width, (1 - my) * cv.height], t: T, az: S.az, wald: S.wald, erde: S.erde, papier: S.papier, herd_: S.herd, mikro: S.mikro, wurzel: S.wurzel, hor: horY, hell2: S.hell, feucht: nass, trock: 0 }); zeig(flaeche); gl.enable(gl.DEPTH_TEST);
    const all = { VP, eye, hell: S.hell, herd: S.herd, t: T };
    const form = { R: A.R, h: A.h, sH: A.sH, sR: A.sR, pap: A.pap, dep: A.dep, wr: A.wr, fu: A.fu, be: A.be, g: S.g, cH_: lin(A.hut), c1: lin(A.s1), c2: lin(A.s2), cL: lin(A.lam) };
    if (S.moos > .01) { gl.useProgram(pMoos.p); const e = S.hell; pMoos.set({ ...all, hoch: S.moos, loch: S.mu > .1 ? [0, 0] : [99, 99], nebel: [.30 * Math.pow(e, .8), .35 * Math.pow(e, .8), .20 * Math.pow(e, .8)].map(v => v * .62), weit: dist + 7 }); zeig(moos);
      gl.useProgram(pKug.p); pKug.set({ ...all, art: 2 }); if (S.moos > .6) for (const [x, yy, z, s] of [[-3.3, 1.9, -1.1, .34], [-4.4, 1.55, -.1, .30], [4.3, 2.3, -2.2, .36], [-2.9, 2.5, -3.2, .33]]) { pKug.set({ M: lage(x, yy * S.moos, z, s) }); zeig(ball); } }
    if (muAn) { const orte = [[0, 0, 0, 0, 1]]; if (S.gr > .02) orte.push([-4.3, -.1, -1.6, 2.4, .80], [3.9, -.1, -.6, 4.2, .62]); if (da('abdruck')) { const p = P('abdruck'), w = ss(.26, .46, p); orte[0] = [w * 16, w * 5, -w * 6, 0, 1]; }
      orte.forEach(([x, yy, z, w, g], i) => { const gg = i ? { ...form, g: g, sH: form.sH * (i === 1 ? .80 : .72) } : form, dd = i ? S.gr * dis : dis; gl.useProgram(pPilz.p); pPilz.set({ ...all, ...gg, ort: [x, yy, z, w], cut: i ? 0 : S.cut, red: rot, da: dd, stielAn: S.stiel }); zeig(pilz); });
      if (S.cut > .9) { gl.useProgram(pCut.p); pCut.set({ ...all, ...form, ort: [0, 0, 0, 0], red: rot, braun: 0, lage: 0, cut: S.cut, nrm: [0, .15, 1], M: lage(0, 0, 0, 1) }); zeig(schnitt);
        gl.useProgram(pKug.p); const p = P('milch'); pKug.set({ ...all, art: 1, red: ss(.45, .95, p) }); [[-.84, .07], [-.63, .10], [-.44, .08], [-.29, .12], [.31, .09], [.50, .12], [.70, .08], [.85, .06]].forEach(([u, s], i) => { const gr = ss(.04 + i * .02, .25 + i * .02, p); if (gr < .02) return; const r = Math.abs(u) * A.R, q = cl((A.R * .93 - r) / (A.R * .93 - A.sR)), yl = mix(-.33, -.62, Math.pow(q, 5)) + (.16 * A.R + .05) * Math.sin(PI * Math.pow(q, .75)), w = -A.be * .16, xx = Math.sign(u) * r; pKug.set({ M: lage(xx * Math.cos(w) - yl * Math.sin(w) + A.be, xx * Math.sin(w) + yl * Math.cos(w) + A.sH - s * gr * .7, .07, s * gr, 0, 0, s * gr * 1.35) }); zeig(ball); }); } }
    if (S.sp > .01) { gl.useProgram(pKug.p); pKug.set({ ...all, art: 0, jod: ss(.45, .85, P('spore')), M: lage(0, 0, 0, 1.08 * ss(0, 1, S.sp), T * .16 * idle + P('spore') * 2, .35) }); zeig(spore); }
    if (S.pf > .01) { const p = P('pfanne'), br = ss(.15, .85, p), hk = (1 - ss(0, 1, S.pf)) * -14; gl.useProgram(pKug.p); pKug.set({ ...all, art: 3, M: lage(0, hk, 0, 1, .5) }); zeig(pfanne); pKug.set({ art: 4, braun: br, M: lage(0, hk, 0, 1) }); zeig(butter);
      gl.useProgram(pCut.p); const f0 = { ...form, R: ART[0].R, sH: 4.6, g: 1, h: 1.0, be: .2 }; [[-2.6, -2.0, .5], [1.6, -3.0, 2.2], [3.3, .2, 4.0], [.2, .4, 5.4], [-3.5, 1.4, 3.4], [-.7, 3.5, 1.2], [2.6, 3.0, .1]].forEach(([x, z, w], i) => { const wf = ss(.02 + i * .03, .14 + i * .03, p), hu = Math.abs(Math.sin(ss(.45 + i * .03, .60 + i * .03, p) * PI)) * 1.6, yy = .32 + (1 - wf) * 7 + hu + i * .012 + hk; for (let k = 4; k >= 0; k--) { pCut.set({ ...all, ...f0, ort: [0, 0, 0, 0], red: 0, braun: k ? .9 : br, lage: 1, cut: 1, nrm: [0, 1, .15], hell: k ? .55 : 1, M: lage(x, yy - k * .045, z, .80, w, -PI / 2 + Math.sin(i * 3) * .05 + hu * .4) }); zeig(schnitt); } });
      if (p > .6) { gl.useProgram(pMoos.p); pMoos.set({ ...all, hoch: ss(.6, .75, p), loch: [99, 99], nebel: [0, 0, 0], weit: 999 }); zeig(petersil); } }
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(pSp.p); gl.bindVertexArray(punkte.v); gl.bindBuffer(gl.ARRAY_BUFFER, punkte.bs.p); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn); gl.bindBuffer(gl.ARRAY_BUFFER, punkte.bs.c); gl.bufferSubData(gl.ARRAY_BUFFER, 0, farb); const reg = da('regen') > .5; pSp.set({ res: [W, H], d: D, t: T, streif: reg ? 1 : 0 }); gl.drawArrays(gl.POINTS, 0, N); gl.bindVertexArray(null);
  }
  let last = 0, raf = 0, mittel = 16, nr = 0;
  const loop = n => { raf = 0; const roh = n - (last || n), dt = Math.min(HQ ? .5 : .034, roh / 1000); last = n; T += dt; if (scrollY < ende + 50) { bild(dt);
      if (!HQ && roh > 0 && roh < 200) { mittel += (roh - mittel) * .06; if (++nr > 45 && mittel > 24 && res > .5) { res = Math.max(.5, res * .82); nr = 0; mittel = 16; mass(); } } } else { doc.classList.add('unten'); glatt = -1; } go(); };
  const go = () => { if (!document.hidden && !still && !raf) raf = requestAnimationFrame(loop); };
  function einmal() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; T = 3; bild(.016); }); }
  doc.classList.add('mit3d'); mass(); addEventListener('resize', () => { mass(); if (still) einmal(); }); new ResizeObserver(() => { mass(); if (still) einmal(); }).observe(document.body);
  document.addEventListener('visibilitychange', () => { last = 0; go(); }); cv.addEventListener('webglcontextlost', () => { doc.classList.remove('mit3d'); doc.classList.add('ohne3d'); });
  if (still) { addEventListener('scroll', einmal, { passive: true }); einmal(); } else go();
})();
