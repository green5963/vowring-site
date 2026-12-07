// @ts-nocheck
/* Home v2 behaviour (P0-33): the day-to-night sky, the scene scrub, the ring (WebGL) and the light on cards and buttons.
   Ported from design/pages/home-v2/sample.html at fd4c6f9. Test hooks kept from the sample: ?still=1 ?clock=21.5 ?reduce=1 ?nogl=1 ?softgl=1 ?lite=1 ?full=1 (listed in the sample's README, branch feat/design-home-v2-1206). */
/* ============================ PALETTE (the colour spec, section 4 of README.md) ============================
   One row per time of day. Hours past 24 are the next morning (26 = 02:00). Everything on the page is a function of the clock.
   bg1/bg2: page gradient top/bottom. glass: card fill (rgb + alpha). line: hairline rgb. glint: sun/moon highlight rgb + strength.
   accent: buttons and chart dots. grain: film grain. Text is not in the table: it flips between INK and PAPER where the sky is darkest-light
   (only inside the sunset block, which has no body text). */
const INK=[15,22,52],INK2=[47,56,102],PAPER=[244,246,255],PAPER2=[196,204,236];
const PALETTE=[
 {c:8,   bg1:[255,244,226],bg2:[255,227,194],glass:[255,255,255],ga:.55,line:[15,22,52],la:.12,glint:[255,250,232],gi:.95,accent:[51,70,184],grain:.01},
 {c:12,  bg1:[234,243,255],bg2:[207,228,255],glass:[255,255,255],ga:.58,line:[15,22,52],la:.12,glint:[255,255,245],gi:1,accent:[43,69,190],grain:.01},
 {c:16.5,bg1:[255,231,192],bg2:[255,200,144],glass:[255,255,255],ga:.5,line:[36,22,54],la:.14,glint:[255,238,196],gi:.95,accent:[60,56,170],grain:.01},
 {c:17.5,bg1:[176,98,124],bg2:[222,116,104],glass:[255,255,255],ga:.3,line:[150,130,170],la:.14,glint:[255,205,155],gi:.8,accent:[120,100,200],grain:.01},
 {c:18.6,bg1:[44,44,102],bg2:[108,58,102],glass:[255,255,255],ga:.08,line:[255,255,255],la:.14,glint:[255,214,170],gi:.6,accent:[169,188,255],grain:.01},
 {c:22,  bg1:[16,22,58],bg2:[34,34,86],glass:[255,255,255],ga:.06,line:[255,255,255],la:.12,glint:[225,232,255],gi:.8,accent:[169,188,255],grain:.01},
 {c:26,  bg1:[11,16,38],bg2:[24,28,70],glass:[255,255,255],ga:.06,line:[255,255,255],la:.12,glint:[225,232,255],gi:.8,accent:[169,188,255],grain:.01},
 {c:30,  bg1:[21,27,69],bg2:[74,58,122],glass:[255,255,255],ga:.07,line:[255,255,255],la:.14,glint:[243,217,164],gi:.7,accent:[196,209,255],grain:.01}];
const q=new URLSearchParams(location.search),STILL=q.has('still'),PIN=q.get('clock')?+q.get('clock'):null;
const root=document.documentElement;
const reduce=root.classList.contains('rm')||matchMedia('(prefers-reduced-motion: reduce)').matches||q.has('reduce');
// FLOW: the page is in the document flow (reduced motion, or no ring). Decided before the first paint by the inline check in the page head, never changed after it.
const FLOW=reduce||root.classList.contains('nogl');
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgb=a=>a.map(Math.round).join(' '),css=a=>`rgb(${a.map(Math.round).join(',')})`;
const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
function pal(c){c=cl(c,PALETTE[0].c,PALETTE.at(-1).c);let i=0;while(i<PALETTE.length-2&&c>PALETTE[i+1].c)i++;const a=PALETTE[i],b=PALETTE[i+1];let t=cl((c-a.c)/(b.c-a.c));
  // every step is a plain smoothstep (round 10: no hard-eased jump); the sunset gets its own dusk stop so the middle is rose, not grey
  t=sm(t);
  const o={};for(const k of['bg1','bg2','glass','line','glint','accent'])o[k]=mix(a[k],b[k],t);for(const k of['ga','la','gi','grain'])o[k]=lerp(a[k],b[k],t);return o}

/* ---------- anchors: each section says what time it is at its middle (or at fractions of its height) ---------- */
let anchors=[];
function measureAnchors(){anchors=[];for(const el of $$('[data-clock],[data-anchors]')){const r=el.getBoundingClientRect(),top=r.top+scrollY,h=r.height;
  if(el.dataset.anchors)for(const p of el.dataset.anchors.split(',')){const[f,c]=p.split(':');anchors.push([top+h*+f,+c])}
  else anchors.push([top+h/2,+el.dataset.clock])}
  anchors.sort((a,b)=>a[0]-b[0]);paintDay()}

/* ---------- the day, painted once per layout (no colour is written while scrolling) ----------
   1. body background: ONE long gradient that scrolls with the page. Between two neighbouring anchors the hours are not spread evenly
      in pixels but evenly in colour difference (CIE76, Lab): every 40px of scroll changes the sky by the same small step, so the fast
      hours (sunset) take the room they need and no band shows. clockLerp() reads the same table: sun, moon and ring light stay in step.
   2. each section gets its own fixed colours (ink, glass, glaze, glint) from the palette at its middle.
   3. the header is not themed at all (round 10): a constant capsule over a transparent bar. */
let themes=[],track=[];
const sky=c=>{const p=pal(c);return mix(p.bg1,p.bg2,.5)};
const lab=([r,g,b])=>{const f=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,
  x=h((.4124*f(r)+.3576*f(g)+.1805*f(b))/.95047),y=h(.2126*f(r)+.7152*f(g)+.0722*f(b)),z=h((.0193*f(r)+.1192*f(g)+.9505*f(b))/1.08883);return[116*y-16,500*(x-y),200*(y-z)]};
function buildTrack(){track=[[anchors[0][0],anchors[0][1]]];
  for(let i=1;i<anchors.length;i++){const[y0,c0]=anchors[i-1],[y1,c1]=anchors[i],n=Math.max(1,Math.ceil(Math.abs(c1-c0)/.05)),pts=[];let s=0,prev=lab(sky(c0)),at=0;
    for(let j=1;j<=n;j++){const c=lerp(c0,c1,j/n),L=lab(sky(c));s+=Math.hypot(L[0]-prev[0],L[1]-prev[1],L[2]-prev[2]);prev=L;pts.push([c,s,j/n])}
    for(const[c,d,f]of pts)if(d-at>=2||f===1){at=d;track.push([y0+(y1-y0)*(s?d/s:f),c])}}}
function themeFor(el,c){
  const p=pal(c),avg=mix(p.bg1,p.bg2,.5),dark=lum(avg)<.2,L=light(c),gi=Math.max(L.sun.a,L.moon.a)*p.gi;
    return{el,dark,v:{'--bg1':css(p.bg1),'--glass':rgb(p.glass),'--glassA':p.ga.toFixed(3),'--line':rgb(p.line),'--lineA':p.la.toFixed(3),'--glint':rgb(p.glint),'--glintA':gi.toFixed(3),'--accent':css(p.accent),'--ink':css(dark?PAPER:INK),'--ink2':css(dark?PAPER2:INK2),'--on-accent':dark?'#0B1026':'#fff'}}}
function applyTheme(node,th){node.classList.toggle('night',th.dark);node.classList.toggle('day',!th.dark);for(const k in th.v)node.style.setProperty(k,th.v[k])}
function paintDay(){
  themes=[];buildTrack();
  document.body.style.backgroundImage=`linear-gradient(180deg,${track.map(([y,c])=>`${css(sky(c))} ${y.toFixed(1)}px`).join(',')})`;
  for(const el of $$('main>section,footer')){const r=el.getBoundingClientRect(),top=r.top+scrollY,m=top+r.height/2;
    const th=themeFor(el,clockLerp(m));
    // a night section whose sky is not fully dark yet (the one right after sunset): secondary text takes the primary paper. PAPER2 needs a sky of lum <= .094 for 4.5:1 and the moon may add to it; PAPER holds up to .166.
    if(th.dark&&lum(sky(clockLerp(top)))>.05)th.v['--ink2']=css(PAPER);
    applyTheme(el,th);themes.push(th)}}
function clockAt(y){if(PIN!=null)return PIN;if(reduce)return anchors[0][1];return clockLerp(y)}  // A3: with reduced motion the light is frozen on the hero hour
function clockLerp(y){
  if(y<=track[0][0])return track[0][1];for(let i=1;i<track.length;i++)if(y<=track[i][0]){const[y0,c0]=track[i-1],[y1,c1]=track[i];return lerp(c0,c1,(y-y0)/(y1-y0||1))}return track.at(-1)[1]}

/* ---------- light: sun by day, moon by night. position in viewport %, intensity 0..1 ---------- */
function light(c){const sunT=cl((c-6)/12.6),moonT=cl((c-18.4)/12);
  const sunA=1-sm(cl((c-16.8)/1.8)),moonA=sm(cl((c-17.6)/1.9))*(1-sm(cl((c-29)/1.5))*.4);
  return{sun:{x:lerp(16,86,sunT),y:lerp(46,52,sunT)-44*Math.sin(Math.PI*sunT)+ (c>16?(c-16)*5:0),a:sunA},moon:{x:lerp(84,18,moonT),y:60-48*Math.sin(Math.PI*moonT*.92),a:moonA}}}

/* ---------- the scene scrub: each scene plays as it crosses the screen ---------- */
const noise=(x,s)=>Math.sin(x*12.9898+s*78.233)*.5+Math.sin(x*7.31+s*3.7)*.3+Math.sin(x*21.7+s*11.1)*.2;
const SCENES={
 stress(el,k,fin){const line=$('[data-line]',el),dot=$('[data-dot]',el),amp=lerp(26,3,sm(k)),pts=[];
  for(let i=0;i<=60;i++){const x=i/60,y=55+noise(x*3,2)*amp*(1-x*.15)+(x-.5)*lerp(-16,26,sm(k));pts.push([x*320,y])}
  line.setAttribute('d','M'+pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L'));const e=pts.at(-1);dot.setAttribute('cx',e[0]);dot.setAttribute('cy',e[1]);
  $('[data-n]',el).textContent=Math.round(lerp(72,34,sm(k)));
  const b=$('[data-blob]',el),a=lerp(1,0,sm(k)),d=[];for(let i=0;i<=96;i++){const t=i/96*Math.PI*2,r=60*(1+.045*Math.sin(2*t+fin*.8)*(1-a*.5)+a*(.07*Math.sin(5*t+1)+.06*Math.sin(9*t+2)+.045*Math.sin(14*t+fin*3)));d.push(`${i?'L':'M'}${(100+Math.cos(t)*r).toFixed(1)} ${(100+Math.sin(t)*r).toFixed(1)}`)}
  b.setAttribute('d',d.join(' ')+'Z');words(el,k)},
 oxy(el,k,fin){const line=$('[data-line]',el),dot=$('[data-dot]',el),pts=[];for(let i=0;i<=60;i++){const x=i/60,v=lerp(.2,.8,sm(cl(x*1.1)))*(1);const y=92-v*70+noise(x*5,9)*lerp(8,1.5,sm(k));pts.push([x*320,y])}
  line.setAttribute('d','M'+pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L'));const idx=Math.round(cl(k*1.05)*60),e=pts[Math.min(idx,60)];dot.setAttribute('cx',e[0]);dot.setAttribute('cy',e[1]);
  $('[data-n]',el).textContent=Math.round(lerp(95,98,sm(k)));
  const lvl=lerp(150,64,sm(k)),w=(ph,amp)=>{let d=`M0 ${lvl}`;for(let x=0;x<=200;x+=8)d+=` L${x} ${(lvl+Math.sin(x/200*Math.PI*2+ph)*amp).toFixed(1)}`;return d+' L200 200 L0 200Z'};
  $('[data-wave]',el).setAttribute('d',w(fin*2.2,lerp(9,3,sm(k))));$('[data-wave2]',el).setAttribute('d',w(fin*1.6+2,lerp(6,2,sm(k))));
  const rp=$('[data-ring-pulse]',el),ph=(fin*(lerp(1.8,.7,sm(k))))%1;rp.setAttribute('r',80+ph*14);rp.setAttribute('opacity',(1-ph)*lerp(.9,.35,sm(k)));words(el,k)},
 temp(el,k,fin){const line=$('[data-line]',el),dot=$('[data-dot]',el),area=$('[data-area]',el),pts=[];for(let i=0;i<=60;i++){const x=i/60,y=24+sm(x)*58+noise(x*2,4)*1.6;pts.push([x*320,y])}
  const d='M'+pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L');line.setAttribute('d',d);area.setAttribute('d',d+' L320 110 L0 110Z');
  const e=pts[Math.round(cl(k)*60)];dot.setAttribute('cx',e[0]);dot.setAttribute('cy',e[1]);
  const n=$('[data-n]',el);n.textContent=$(k<.5?'[data-w0]':'[data-w1]',el).textContent;
  // warm -> cool is a cross-fade of two stacked gradients (opacity only); the size is a transform. No colour is written per frame.
  const t=sm(k),sc=(lerp(88,70,t)+Math.sin(fin*1.4)*lerp(3,1,t))/86;$('[data-cool]',el).style.opacity=t.toFixed(3);
  $('[data-heat]',el).style.transform=`scale(${sc.toFixed(4)})`;words(el,k)},
 sleep(el,k,fin){const line=$('[data-line]',el),dot=$('[data-dot]',el),lv=x=>{const s=sm(cl(x*1.2));return 22+s*54+(Math.sin(x*18)*8)*(1-s)*.9},pts=[];
  for(let i=0;i<=40;i++){const x=i/40;pts.push([x*320,Math.round(lv(x)/9)*9+4])}let d='M0 '+pts[0][1];for(let i=1;i<pts.length;i++)d+=` H${pts[i][0].toFixed(1)} V${pts[i][1]}`;line.setAttribute('d',d);
  const e=pts[Math.round(cl(k)*40)];dot.setAttribute('cx',e[0]);dot.setAttribute('cy',e[1]);
  const mins=Math.round(lerp(0,84,sm(k)));$('[data-n]',el).textContent=`${Math.floor(mins/60)}:${String(mins%60).padStart(2,'0')}`;
  const per=lerp(3.2,6.5,sm(k)),b=.5+.5*Math.sin(fin*2*Math.PI/per);$('[data-moon]',el).setAttribute('r',46+b*lerp(3,6,sm(k)));$('[data-moon]',el).setAttribute('opacity',lerp(1,.8,sm(k)));
  $('[data-halo]',el).setAttribute('r',lerp(70,96,b));$('[data-halo]',el).setAttribute('opacity',lerp(.35,.18,sm(k))+b*.06);words(el,k)}};
function words(el,k){const a=cl((k-.4)/.25),w0=$('[data-w0]',el),w1=$('[data-w1]',el);w0.style.opacity=1-a;w1.style.opacity=a;w0.style.transform=`translateY(${-a*8}px)`;w1.style.transform=`translateY(${(1-a)*8}px)`}
const scenes=$$('[data-scene]').map(el=>({el,fn:SCENES[el.dataset.scene],top:0,h:0}));
function measureScenes(){for(const s of scenes){const r=s.el.getBoundingClientRect();s.top=r.top+scrollY;s.h=r.height}}

/* ---------- ring (shader from #37, extended: light follows the sky, sensors on the inner face) ---------- */
const ringbox=$('#ringbox');let GL=null,U={},cv=null,side=0,ringOK=false,gone=false;
/* Ring model (round 11, hardware sheet v0.3), in units of the wall's centre-line radius (R=1). Kept out of the shader text, which has a 6KB budget.
   Standard size-9 ring: inner : outer : width = 19 : 24 : 7.9, so wall 2.5. In units: half-thickness R_TH=.1163 at the crown (was .084), thinning by .030 to the edges; half-width R_W=.3674 (was .21: the band was far too narrow);
   inner diameter 1.767, outer 2.233, width .735 = 1/3 of the outer diameter. The width is an ASSUMPTION; inner and outer diameters are fixed.
   Outer shell: white glazed ceramic. Sensors on the inner face, never on the outer shell: row of 5 windows along the finger (detector, red, green, infrared, detector) + a small square temperature contact.
   Red and green glow and pulse; the infrared window is drawn as a dark sensor window only, no light, no caption. Number and size of the detector windows are an ASSUMPTION (two, one each side of the LEDs).
   Every window is at most half the band width. Sizes below are ratios of the ring, not specs. */
const R_TH=.1163,R_W=.3674,E=1.9,CZ=6.5,OUTER=1.13,SENS_A=3.75,TEMP_A=SENS_A+.6;
const FRAG=`precision highp float;
uniform vec2 uRes;uniform mat3 uRot;uniform vec3 uL,uLC;uniform float uSky,uPulse,uTemp,uSense,uBreath,uLite;
const float R=1.,TH=${R_TH},W=${R_W},E=${E.toFixed(2)},CZ=${CZ.toFixed(1)},SA=${SENS_A.toFixed(3)},TA=${TEMP_A.toFixed(3)};
float sd(vec3 p){vec2 q=vec2(length(p.xz)-R,p.y);float y=q.y/W,th=TH-.03*min(y*y,1.);q.y=max(abs(q.y)-(W-th),0.);return length(q)-th;}
vec3 nrm(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*sd(p+e.xyy)+e.yyx*sd(p+e.yyx)+e.yxy*sd(p+e.yxy)+e.xxx*sd(p+e.xxx));}
// a highlight line is never narrower than fw (reflected-direction change over ~1.5 screen px); peak shrinks with width so the energy stays
float ln(float x,float w,float fw){float W=max(w,fw);return smoothstep(W,0.,abs(x))*(w/W);}
vec3 env(vec3 d,float g,float fw){
  float k=dot(d,uL);
  vec3 night=mix(vec3(.004,.006,.020),vec3(.030,.045,.130),smoothstep(-.7,.9,d.y));
  vec3 day=mix(vec3(.36,.30,.26),vec3(.46,.64,1.),smoothstep(-.35,.8,d.y));
  vec3 c=mix(night,day,uSky);
  // g widens every highlight and lowers its peak: 0 = polished mirror, 1 = matte
  c+=uLC*mix(smoothstep(.93,.99,k)*7.,pow(max(k,0.),3.)*1.1,g);
  c+=uLC*.85*pow(max(k,0.),mix(6.,2.,g))*(.7+.5*uBreath);
  float bw=.10+.55*g,ba=1.4*(1.-.75*g);
  c+=mix(vec3(.80,.86,1.),vec3(1.,.95,.85),uSky)*ln(d.y-.45,bw,fw)*smoothstep(-.2,.7,d.z)*ba;
  // soft-box strips: only a mirror sees them, so they slide across the polished liner as the ring turns
  c+=mix(vec3(.85,.9,1.),vec3(1.,.96,.88),uSky)*(1.-g)*(ln(d.x*.8+d.y*.5-.1,.16,fw)*1.5+ln(d.x*.8+d.y*.5+.55,.07,fw)*.9)*(.55+.5*uSky);
  c+=mix(vec3(.38,.45,.89),vec3(.9,.7,.5),uSky)*ln(d.y+.35,bw*.5,fw)*smoothstep(0.,.8,d.z*.5-d.x*.6)*.8*(1.-.6*g);
  return c;}
float march(vec3 ro,vec3 rd,float t,float tmax,out float rm){rm=1e3;float tb=t,d=1.;for(int i=0;i<88;i++){if(uLite>.5&&i>=48)break;d=sd(ro+rd*t);float r=d/max(t,.01);if(r<rm){rm=r;tb=t;}if(d<.0006)break;t+=d*.92;if(t>tmax)break;}return tb;}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes;float px=2.*E/uRes.x,pr=px/CZ;
  vec3 ro=vec3(0.,0.,CZ),rd=normalize(vec3(uv*E,-CZ));
  vec3 oro=ro*uRot,ord=rd*uRot;
  float b=dot(oro,ord),c=dot(oro,oro)-1.35,h=b*b-c,tr=0.,cov=0.;vec3 col=vec3(0.);
  if(h>0.){h=sqrt(h);float rm;tr=march(oro,ord,max(-b-h,0.),-b+h,rm);
    // coverage from the distance to the silhouette in screen pixels (resolution-independent: same soft edge at any canvas size)
    cov=1.-smoothstep(0.,2.*pr,rm);
    if(cov>0.){vec3 p=oro+ord*tr,n=nrm(p),r=reflect(ord,n);
      vec3 rad=normalize(vec3(p.x,0.,p.z));float nr=dot(n,rad);
      float inner=1.-smoothstep(-.32,.32,nr);   // 0 outer shell (matte), 1 inner liner (polished metal); soft, so the seam cannot step
      float f=pow(1.-max(dot(n,-ord),0.),5.);
      vec3 F0i=mix(vec3(.96,.80,.52),vec3(.98,.84,.58),uSky);                 // inner: polished champagne metal (assumption: colour to confirm with the real part)
      float ao=clamp(sd(p+n*.22)/.22,0.,1.);
      // inner liner: mirror (full tier also sees the opposite wall)
      float fw=2.*px/TH/max(dot(n,-ord),.25);   // reflected-direction change per screen pixel; mirror lines are widened to ~1.5 of them
      float n2=0.,t2=0.;vec3 em=env(uRot*r,.0,1.5*fw)*F0i;
      if(uLite<.5&&inner>.02){
        t2=march(p+n*.012,r,.0,2.4,n2);
        // wall-bounce coverage falls off with the ray's miss distance in pixels (same soft edge as the silhouette), not a 0/1 cut
        float hit=1.-smoothstep(0.,2.*pr,n2);
        if(hit>0.){em=mix(em,env(uRot*r,.35,6.*fw)*F0i*.8,hit);}}  /* second bounce keeps only a smooth low-frequency tone of the opposite wall: the normal at the hit point (nrm(p2)) jumps between pixels at grazing hits and caused the night sparkle */
      vec3 cM=em*(F0i+(1.-F0i)*f)*mix(1.,1.,ao)*1.35;
      // outer shell: white glazed ceramic
      vec3 alb=mix(vec3(.80,.82,.90),vec3(.90,.88,.84),uSky);
      vec3 body=alb*(env(uRot*n,1.,0.)*1.05+uLC*max(dot(n,uL),0.)*.9+.05);
      vec3 gloss=env(uRot*r,.30,1.5*fw)*(.03+.97*f)*1.2;
      vec3 cC=(body+gloss)*mix(.5,1.,ao);
      col=mix(cC,cM,inner);
      // sensors (inner face): detector | red | green | infrared | detector, square temperature contact beside
      float smask=smoothstep(-.45,-.70,nr)*smoothstep(.2,.15,abs(p.y));
      if(smask>0.){
        float aw=px*1.3/max(dot(n,-ord),.25);
        vec2 s=vec2((mod(atan(p.z,p.x)-SA+3.14159,6.28318)-3.14159)*R,p.y),b1=abs(s-vec2(-.3,0.))-vec2(.06,.09),b2=abs(s-vec2(.3,0.))-vec2(.06,.09);
        float dr=length(s+vec2(.11,0.)),dg=length(s),di=length(s-vec2(.11,0.));
        float dw=min(min(min(dr,dg),di)-.045,min(max(b1.x,b1.y),max(b2.x,b2.y)));
        vec2 tq=abs(s-vec2((TA-SA)*R,0.));float dt=max(tq.x,tq.y)-.036;
        float k=1.-smoothstep(-aw,aw,dw),pu=.9+3.2*uPulse,gl=.28+1.3*uPulse;
        vec3 c0=col,red=vec3(1.,.14,.1),grn=vec3(.2,1.,.52);
        col=mix(col,vec3(.01,.015,.025),k*.92*uSense);
        col+=vec3(.85,.88,1.)*(1.-smoothstep(0.,aw*1.5,abs(dw-.006)))*.3*uSense;
        col+=(red*((1.-smoothstep(.045-aw,.045+aw,dr))*pu+exp(-dr*dr*120.)*gl)+grn*((1.-smoothstep(.045-aw,.045+aw,dg))*pu+exp(-dg*dg*120.)*gl))*uSense;
        float pad=1.-smoothstep(-aw,aw,dt);
        col=mix(col,vec3(.07,.07,.09),pad*.85*uSense);
        col+=vec3(1.,.72,.42)*(pad*(.12+.9*uTemp)+exp(-dt*dt*500.)*(.1+.9*uTemp)*.5)*uSense;
        col+=vec3(.9,.9,1.)*max(1.-smoothstep(0.,aw*1.5,abs(dt-.005))-pad,0.)*.35*uSense;
        col=mix(c0,col,smask);}
      col=1.-exp(-col*1.25);col=pow(col,vec3(.4545));}}
  vec2 w=uv*E;float fade=smoothstep(E,E*.72,length(w));float rr=length(w-vec2(-.11,.11));
  vec3 aura=mix(vec3(.376,.455,.886),vec3(1.,.8,.55),uSky)*(exp(-(rr-1.02)*(rr-1.02)*2.6)*.115+exp(-rr*rr*1.2)*.035)*(1.+.9*uBreath)*fade*mix(1.,.5,uSky);
  float ba=max(max(aura.r,aura.g),aura.b);
  vec3 o=col*cov+aura*(1.-cov);gl_FragColor=vec4(o,cov+ba*(1.-cov));}`;
function initRing(){
  if(root.classList.contains('nogl'))return false;
  cv=document.createElement('canvas');cv.className='ring';cv.setAttribute('aria-hidden','true');
  GL=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:!q.has('softgl')});if(!GL)return false;
  const gl=GL,sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.warn(gl.getShaderInfoLog(o));return o},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FRAG));gl.bindAttribLocation(pr,0,'a');gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return false;gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  for(const n of['uRes','uRot','uL','uLC','uSky','uPulse','uTemp','uSense','uBreath','uLite'])U[n]=gl.getUniformLocation(pr,n);
  ringbox.appendChild(cv);return true}
function sizeRing(){const r=ringbox.getBoundingClientRect(),want=Math.ceil(Math.min(r.width,r.height)*E/OUTER);if(want===side||!want)return;side=want;cv.style.width=cv.style.height=side+'px';
  const dp=cl(devicePixelRatio||1,1,2),px=Math.min(Math.round(side*(quality<1?Math.max(1,dp*.5):cl(dp,1.5,2))),LITE?640:1e4);cv.width=cv.height=px;GL.viewport(0,0,px,px);GL.uniform2f(U.uRes,px,px);GL.uniform1f(U.uLite,LITE?1:0)}  // A2: the light tier never draws more than 640x640 device pixels
// phones start on the light ring (48 steps, no inner-wall bounce); ?lite=1 / ?full=1 force a tier
const LITE=q.has('lite')||(!q.has('full')&&Math.min(screen.width,innerWidth)<768);
let quality=1,off=0,sil=0,lastCx=0,lastWsun=null;
const rad=Math.PI/180;
function rotM(pitchDeg,yawDeg){const p=pitchDeg*rad,y=yawDeg*rad,cp=Math.cos(p),sp=Math.sin(p),cy=Math.cos(y),sn=Math.sin(y);return[cy,0,-sn,sn*sp,cp,cy*sp,sn*cp,-sp,cy*cp]}
// object -> screen (in canvas fractions 0..1), and the inward normal's z, for the callouts
// x of the ring's outline, from the outer rim (both edges of the band) seen through the same perspective as the shader: returns the middle of its left and right ends, 0-1 of the canvas
// outline of the band's cross-section (height, radius): the flat outer face and its rounded edge, both sides
const SIL_K=1.15;  // measured (qa ring-center, 12-07): the picture's visible edge sits a little further out than this outline; 1.0 left 3-4px right of centre, 1.3 left 3-4px left
const PROFILE=[[-.28,1.09],[-.33,1.06],[-.36,1.02],[.28,1.09],[.33,1.06],[.36,1.02]];
function silMid(m){let lo=9,hi=-9;for(let i=0;i<48;i++){const th=i/48*6.2832,c=Math.cos(th),s=Math.sin(th);for(const[y,r]of PROFILE){const sx=proj(m,c*r,y,s*r)[0];if(sx<lo)lo=sx;if(sx>hi)hi=sx}}return(lo+hi)/2}
function proj(m,x,y,z){const wx=m[0]*x+m[3]*y+m[6]*z,wy=m[1]*x+m[4]*y+m[7]*z,wz=m[2]*x+m[5]*y+m[8]*z,k=CZ/(CZ-wz);return[(wx*k/E+1)/2,(1-(wy*k/E+1)/2),wz]}

/* ---------- per-frame ---------- */
const sun=$('#sun'),moon=$('#moon'),stars=$('#stars'),clk=$('.clock'),clkIn=matchMedia('(max-width:47.99rem)'),clkT=$('#clk-t'),clkI=$('#clk-i'),story=$('#story'),stage=$('#stage'),herotext=$('#herotext'),sense=$('#sense'),down=$('.sense .down'),note=$('#note');
// light carriers, added by script so the no-script page has nothing extra: .fx>b on every card, .gl on every primary button
const mk=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.setAttribute('aria-hidden','true');return e};
const bands=$$('.card').map(el=>{const fx=mk('i','fx'),b=mk('b');fx.appendChild(b);el.appendChild(fx);return{el,b,btn:false}}).concat($$('.btn.p').map(el=>{const b=mk('i','gl');el.appendChild(b);return{el,b,btn:true}}));
let t0=performance.now(),last=0,lastClock=-1,anim=0,slow=0,frames=0,placed=false,downFocusAt=-1e9;
if(down)down.addEventListener('focus',()=>{downFocusAt=performance.now()});
function dropRing(){gone=true;if(cv)cv.remove();root.classList.add('ringoff')}
function frame(now){
  const y=scrollY,vh=innerHeight,gap=now-last;last=now;const dt=Math.min(gap,100);if(!STILL&&!reduce)anim+=dt;const t=anim/1000;
  // 5 · the sky
  const c=clockAt(y+vh*.5),p=pal(c);
  const L=light(c);
  if(!reduce){  // the sky moves by transform and opacity only
    sun.style.transform=`translate(${(L.sun.x/100*innerWidth).toFixed(1)}px,${(L.sun.y/100*vh).toFixed(1)}px) translate(-50%,-50%)`;sun.style.opacity=L.sun.a.toFixed(3);
    moon.style.transform=`translate(${(L.moon.x/100*innerWidth).toFixed(1)}px,${(L.moon.y/100*vh).toFixed(1)}px) translate(-50%,-50%)`;moon.style.opacity=L.moon.a.toFixed(3);stars.style.opacity=cl((c-18.4)/2.6).toFixed(3)}
  const wsun=L.sun.a>=L.moon.a,lx=wsun?L.sun.x:L.moon.x,ly=wsun?L.sun.y:L.moon.y,gi=Math.max(L.sun.a,L.moon.a)*p.gi;
  // 7 · highlights: the light's place, seen from each card and button
  // cards and buttons: the same light, but the pre-painted band is only moved (transform), never repainted
  if(!reduce)for(const s of bands){const r=s.el.getBoundingClientRect();if(r.bottom<-50||r.top>vh+50)continue;const x=lx/100*innerWidth-r.left,yy=ly/100*vh-r.top;
    s.b.style.transform=s.btn?`translate3d(${cl(x,0,r.width).toFixed(1)}px,0,0)`:`translate3d(${x.toFixed(1)}px,${yy.toFixed(1)}px,0) rotate(-14deg)`}
  clk.style.opacity=y>vh*.6?1:0;
  const hh=Math.floor(c%24),mm=Math.floor((c%1)*60);clkT.textContent=`${hh}:${String(mm).padStart(2,'0')}`;
  if(wsun!==lastWsun){lastWsun=wsun;clkI.style.background=wsun?'#FFC15A':'#C9D4FF';clkI.style.boxShadow=wsun?'0 0 8px #FFC15A':'0 0 8px #AFC0FF'}
  // 4 · scenes
  for(const s of scenes){if(s.top-vh>y||s.top+s.h<y)continue;const k=reduce?1:cl((y+vh*.82-s.top)/(s.h*.55+vh*.2));s.fn(s.el,k,t)}
  // 2,3 · the ring: where it is in the story. The hero's ring is as large as the room the text leaves, note included.
  // In the flow layout the hero block is a screen high with its text at the bottom, so the text is measured, not the block.
  const heroH=FLOW?herotext.offsetHeight-herotext.firstElementChild.offsetTop:herotext.offsetHeight,noteH=note.offsetHeight||20,room=Math.max(0,vh-heroH-64-noteH-14),rsA=Math.min(innerWidth*.62,room,innerWidth>=768?400:380);
  let a=0,m=null;
  if(FLOW){ringbox.style.top=(64+room/2)+'px';ringbox.style.setProperty('--rs',rsA+'px');ringbox.style.visibility=rsA<56?'hidden':'';note.style.top=(64+room+4)+'px'}
  else{
    // the story (hero out, sensor text in) is the same with or without the ring; only the drawing below needs it
    const sh=story.offsetHeight-vh,sp=cl((y-story.offsetTop)/Math.max(sh,1));
    // P0-33 (owner 12-07 20:58): three beats, one after the other, so two screens are never on at once. 1 the hero text and note leave (sp .28-.48);
    // 2 only then the ring grows and moves down (sp .48-.70), so it never covers the text it is replacing; 3 the sensor text comes in as the ring settles (sp .60-.70).
    const ah=sm(cl((sp-.28)/.20));a=sm(cl((sp-.48)/.22))  // a: 0 hero -> 1 sensors (the ring's own progress)
    const rs=lerp(rsA,Math.min(innerWidth*1.25,vh*.62,640),a),ryPx=lerp(64+room/2,vh*.40,a);
    ringbox.style.top=ryPx+'px';note.style.top=(64+room+4)+'px';
    ringbox.style.left=(50+(off*a+sil)*100/innerWidth)+'%';ringbox.style.setProperty('--rs',rs+'px');ringbox.style.visibility=rs<56?'hidden':'';
    herotext.style.opacity=(1-ah).toFixed(3);herotext.style.transform=`translateY(${(ah*-18).toFixed(1)}px)`;note.style.opacity=(1-ah).toFixed(3);
    const so=cl((sp-.60)/.10);sense.style.opacity=so.toFixed(3);
    // the arrow is only focusable while it can be seen. Tab can still land on it in the frame before it is hidden (e.g. wrapping round from the footer):
    // focus that has just arrived brings the sensor text fully in; focus left on it while the reader scrolls back up is let go. Never focus on something unseen.
    if(so>.5)down.style.visibility='visible';
    else if(document.activeElement===down&&now-downFocusAt<500)scrollTo(0,story.offsetTop+sh*.76);
    else if(down.style.visibility!=='hidden'){if(document.activeElement===down)down.blur();down.style.visibility='hidden'}
  }
  if(!placed){placed=true;stage.classList.add('placed')}
  if(GL&&!gone){
    sizeRing();
    const pitch=lerp(57,64,a)+(reduce?0:3*Math.sin(t*.5)),yaw=lerp(-20,-38,a)+(reduce?0:8*Math.sin(t*.35))+(reduce?30:0);
    m=rotM(reduce?70:pitch,reduce?-34:yaw);
    // same frame as the drawing (no one-frame lag): the box is moved back by how far the outline sits from its middle
    if(!FLOW&&innerWidth>=768){const w=ringbox.offsetWidth;sil=-(silMid(m)-.5)*w*E/OUTER*SIL_K;ringbox.style.left=(50+(off*a+sil)*100/innerWidth)+'%'}
    const bph=(t%6)/6,breath=reduce?0:(bph<.4?.5-.5*Math.cos(Math.PI*bph/.4):bph<.9?.5+.5*Math.cos(Math.PI*(bph-.4)/.5):0);
    const hb=(t%1.25)/1.25,pulse=reduce?.55:Math.exp(-Math.pow((hb-.12)*7,2))+.5*Math.exp(-Math.pow((hb-.34)*9,2));
    const temp=reduce?.6:.5+.5*Math.sin(t*1.1);
    // light direction for the ring: from screen position of the sun/moon
    const ld=[(lx/100-.5)*1.7,(.5-ly/100)*1.5+.25,.62],ln=Math.hypot(...ld);
    const lc=wsun?[1.0,.93,.78]:[.66,.74,1.0];
    GL.uniformMatrix3fv(U.uRot,false,m);GL.uniform3f(U.uL,ld[0]/ln,ld[1]/ln,ld[2]/ln);GL.uniform3f(U.uLC,lc[0]*gi*(.2+.8*Math.max(L.sun.a,L.moon.a)),lc[1]*gi*(.2+.8*Math.max(L.sun.a,L.moon.a)),lc[2]*gi*(.2+.8*Math.max(L.sun.a,L.moon.a)));
    GL.uniform1f(U.uSky,L.sun.a);GL.uniform1f(U.uPulse,pulse);GL.uniform1f(U.uTemp,temp);GL.uniform1f(U.uSense,lerp(.5,1,a));GL.uniform1f(U.uBreath,breath);
    GL.clearColor(0,0,0,0);GL.clear(GL.COLOR_BUFFER_BIT);GL.drawArrays(GL.TRIANGLES,0,3);
    // phones: the ring is wider than the screen, so it slides to keep the optical sensor in the middle (no callouts: round 10).
    // Desktop widths: the whole ring is on screen and stays at the middle of the page (P0-33 owner 12-07 18:46: the slide left it 115-175px off-centre).
    const rb=ringbox.getBoundingClientRect(),sbox=stage.getBoundingClientRect();
    off+=(((innerWidth>=768?0:innerWidth*.5-lastCx))-off)*.15;
    {const[sx]=proj(m,Math.cos(SENS_A)*(1-R_TH),0,Math.sin(SENS_A)*(1-R_TH));lastCx=rb.left+rb.width/2+(sx-.5)*rb.width*E/OUTER-sbox.left+rb.left-sbox.left-off*a}
    // too slow: take the ring away, the CSS halo takes its place (same rule as #37: frames over 70ms). The layout stays as it is (A2: no shift mid-visit).
    if(!STILL&&frames<16&&++frames>1&&gap>70&&++slow===3){if(quality>.5){quality=.5;side=0;slow=0;frames=1}else dropRing()}
  }
  if(!STILL&&!reduce)requestAnimationFrame(frame)}


// phones: the clock is inside the bar, at the middle of the room between the logo and the tools. Measured at its widest (two-digit hour) with 12px of air each side;
// where that does not fit (a long "Apply" word, a 320px phone) the clock is left out, so it can never sit on the logo or a button.
function placeClock(){if(!clk)return;clk.classList.remove('nofit');clk.style.left='';if(!clkIn.matches)return;
  const bar=clk.parentElement,b=bar.getBoundingClientRect(),l=$('.wordmark',bar).getBoundingClientRect().right,r=$('.header__tools',bar).getBoundingClientRect().left;
  const was=clkT.textContent;clkT.textContent='20:00';const w=clk.offsetWidth;clkT.textContent=was;
  if(r-l<w+24)clk.classList.add('nofit');else clk.style.left=((l+r)/2-b.left)+'px'}
function relayout(){placeClock();measureAnchors();measureScenes();if(reduce||STILL)requestAnimationFrame(frame)}
if(reduce)root.classList.add('rm');
ringOK=initRing();if(!ringOK&&!root.classList.contains('nogl'))dropRing();  // the head check passed but the ring still failed here (e.g. the shader): keep the layout, show the halo
addEventListener('resize',relayout);addEventListener('load',relayout);if(document.fonts)document.fonts.ready.then(placeClock);
if(STILL||reduce)addEventListener('scroll',()=>requestAnimationFrame(frame),{passive:true});
relayout();requestAnimationFrame(frame);
