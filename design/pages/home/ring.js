/* Reference for the home page ring (design, P0-27, v0.3). Not the site's code: README.md, section 15, is the specification,
   and 15.7 lists what engineering changes when it builds this (a lighter shader on phones, how it loads, how it steps down).
   A ring drawn by one fragment shader, no library, no request. It replaces the CSS halo once it is ready, and on wide
   screens travels from one visual slot to the next as the page scrolls.
   The first screen never waits for it: text and buttons are in the first paint, this starts after load, at idle.
   Reduced motion: one still frame per slot, no loop, no flight. No WebGL, no script, or a device that asked to save data: the CSS drawings stay.
   The ring is an abstract illustration: a plain band. No engraving, no button, no sensor, no marking (README 15.3). */
(() => {
  const root = document.documentElement;
  const slotEls = [...document.querySelectorAll('[data-ring]')];
  if (!slotEls.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 48rem)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Pose per slot: pitch (0 = edge on, 90 = facing us), yaw, how much of the slot the ring fills, gold point, how much the scroll turns it.
  const POSE = {
    hero: { pitch: 57, yaw: -20, fill: 1, gold: 1, turn: 0 },
    frame: { pitch: 72, yaw: 10, fill: 0.68, gold: 0, turn: 50 },
    why: { pitch: 34, yaw: 32, fill: 1, gold: 0, turn: 36, fade: true },
  };
  const E = 1.9, OUTER = 1.07;                  // half of what the canvas sees, and the ring's outer radius, in ring radii
  const RISE = 1800, BREATH = 6000, SWAY = 12000, ORBIT = 36000;
  // The gold point is a star that passes near the ring, never a light on it. Its path is not drawn: a line across the
  // ring would read as a mark on it. The point is drawn only where, on screen, it is
  // clear of the ring: nothing within CLEAR[0] ring radii of the ring's outline, full strength from CLEAR[1].
  // So it fades out before every crossing, in front as well as behind, and comes back on the other side.
  // Its orbit runs along the diagonal of the square the ring is drawn in, upper right to lower left, almost edge on, and
  // sits a little towards the upper right. So the point never leaves that square: it cannot pass over the text beside the
  // ring or the note under it, on any screen. It starts at the upper right, where the CSS halo keeps its gold point.
  const CLEAR = [0.14, 0.3], GOLD0 = -0.3, CZ = 6.5, RO = 1.32, ORBIT_C = [0.1, 0.1, 0], TH = 0.072, W = 0.21;
  const unit = (v) => { const l = Math.hypot(...v); return v.map((a) => a / l); };
  const ORBIT_U = unit([1, 1, 0]), ORBIT_V = unit([0.085, -0.085, -0.993]);
  const glsl = (v) => `vec3(${v.map((a) => a.toFixed(4)).join(',')})`;

  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG = `precision highp float;
uniform vec2 uRes;uniform mat3 uRot;uniform float uBreath,uStar,uGoldA,uRise;
const float R=1.,TH=${TH},W=${W},E=${E.toFixed(2)},CZ=${CZ.toFixed(1)},RO=${RO.toFixed(1)};
float sd(vec3 p){vec2 q=vec2(length(p.xz)-R,p.y);float y=q.y/W,th=TH-.022*min(y*y,1.);q.y=max(abs(q.y)-(W-th),0.);return length(q)-th;}
vec3 nrm(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*sd(p+e.xyy)+e.yyx*sd(p+e.yyx)+e.yxy*sd(p+e.yxy)+e.xxx*sd(p+e.xxx));}
vec3 env(vec3 d){
  vec3 L=normalize(vec3(-.55,.62,.56));float k=dot(d,L);
  vec3 c=mix(vec3(.004,.006,.020),vec3(.030,.045,.130),smoothstep(-.7,.9,d.y));
  c+=vec3(.93,.95,1.)*smoothstep(.93,.99,k)*7.*uRise;
  c+=vec3(.66,.74,1.)*pow(max(k,0.),6.)*(.70+.55*uBreath)*uRise;
  c+=vec3(.80,.86,1.)*smoothstep(.10,0.,abs(d.y-.45))*smoothstep(-.2,.7,d.z)*1.6*uRise;
  c+=vec3(.38,.45,.89)*smoothstep(.05,0.,abs(d.y+.35))*smoothstep(0.,.8,d.z*.5-d.x*.6)*.9*uRise;
  c+=vec3(.38,.45,.89)*pow(max(dot(d,normalize(vec3(.75,-.35,-.55))),0.),7.)*1.3;
  return c;}
float march(vec3 ro,vec3 rd,float t,float tmax,out float near){near=1e3;
  float d=1.;for(int i=0;i<88;i++){d=sd(ro+rd*t);near=min(near,d/max(t,.01));if(d<.001)return t;t+=d*.92;if(t>tmax)return -1.;}return d<.02?t:-1.;}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes;float px=2.*E/uRes.x;
  vec3 ro=vec3(0.,0.,CZ),rd=normalize(vec3(uv*E,-CZ));
  vec3 oro=ro*uRot,ord=rd*uRot;
  float b=dot(oro,ord),c=dot(oro,oro)-1.35,h=b*b-c,tr=-1.,cov=0.;vec3 col=vec3(0.);
  if(h>0.){h=sqrt(h);float near;tr=march(oro,ord,max(-b-h,0.),-b+h,near);
    if(tr>0.){cov=1.;vec3 p=oro+ord*tr,n=nrm(p),r=reflect(ord,n);
      float f=pow(1.-max(dot(n,-ord),0.),5.);vec3 F0=vec3(.68,.71,.82),F=F0+(1.-F0)*f;
      float n2;float t2=march(p+n*.012,r,.0,2.4,n2);vec3 e;
      if(t2>0.){vec3 p2=p+n*.012+r*t2,m=nrm(p2);e=env(uRot*reflect(r,m))*F0*.85;}else e=env(uRot*r);
      float ao=clamp(sd(p+n*.22)/.22,0.,1.);
      col=e*F*mix(.45,1.,ao);col=1.-exp(-col*1.25);col=pow(col,vec3(.4545));}
    else cov=1.-smoothstep(0.,px*1.2/CZ,near);}
  vec2 w=uv*E;float rr=length(w-vec2(-.11,.11));
  float fade=smoothstep(E,E*.72,length(w));
  vec3 aura=vec3(.376,.455,.886)*(exp(-(rr-1.02)*(rr-1.02)*2.6)*.115+exp(-rr*rr*1.2)*.035)*(1.+.9*uBreath)*uRise*fade;
  vec3 G=${glsl(ORBIT_C)}+RO*(cos(uGoldA)*${glsl(ORBIT_U)}+sin(uGoldA)*${glsl(ORBIT_V)});float tg=dot(G-ro,rd);float dg=length(ro+rd*tg-G);
  float dot_=1.-smoothstep(.034,.034+px*1.5,dg);float glow=exp(-dg*dg*90.)*.55+exp(-dg*dg*900.)*.6;
  vec3 gold=vec3(.953,.851,.643);
  vec3 back=aura;float ba=max(max(back.r,back.g),back.b);
  back=mix(back,gold,dot_*uStar)+gold*glow*uStar*(1.-dot_);ba=max(ba,max(dot_,glow)*uStar);
  vec3 o=col*cov+back*(1.-cov);float al=cov+ba*(1.-cov);
  gl_FragColor=vec4(o,al);}`;

  const cv = document.createElement('canvas');
  cv.className = 'ring3d';
  cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(pr, 0, 'a');
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { root.dataset.ring = 'off'; return; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['uRes', 'uRot', 'uBreath', 'uStar', 'uGoldA', 'uRise'].map((n) => [n, gl.getUniformLocation(pr, n)]));
  cv.addEventListener('webglcontextlost', () => { root.classList.remove('has-ring'); cv.remove(); });

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const expo = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
  const rad = Math.PI / 180;

  // How far, on screen and in ring radii, the gold point is from the ring: one ray from the eye through the point,
  // stepped through the same shape the shader draws. 0 = on the ring or behind it. `m` is the rotation given to the shader.
  const sd = (x, y, z) => { const yy = y / W, th = TH - 0.022 * Math.min(yy * yy, 1); return Math.hypot(Math.hypot(x, z) - 1, Math.max(Math.abs(y) - (W - th), 0)) - th; };
  const obj = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
  const clearance = (m, a) => {
    const G = ORBIT_U.map((u, i) => ORBIT_C[i] + RO * (Math.cos(a) * u + Math.sin(a) * ORBIT_V[i]));
    const o = obj(m, [0, 0, CZ]), d = obj(m, unit([G[0], G[1], G[2] - CZ]));
    const b = o[0] * d[0] + o[1] * d[1] + o[2] * d[2], h = b * b - (CZ * CZ - 2.56);
    const at = [G[0] * CZ / (CZ - G[2]), G[1] * CZ / (CZ - G[2])];   // where the point is on screen, in ring radii from the centre
    if (h <= 0) return [9, at];
    let t = Math.max(-b - Math.sqrt(h), 0), near = 9;
    for (let i = 0; i < 64 && t < -b + Math.sqrt(h); i++) {
      const dist = sd(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t);
      if (dist < 0.002) return [0, at];
      near = Math.min(near, dist / t); t += dist * 0.9;
    }
    return [near * CZ, at];
  };

  let slots = [], side = 0, noteTop = 0, quality = 1, anim = 0, last = 0, paused = false, heroSeen = true, raf = 0;
  let tiltX = 0, tiltY = 0, aimX = 0, aimY = 0;
  const hero = document.querySelector('[data-hero]');
  const scrubs = [...document.querySelectorAll('[data-scrub]')];

  const measure = () => {
    const sx = scrollX, sy = scrollY;
    slots = slotEls.map((el) => {
      const r = el.getBoundingClientRect(), pose = POSE[el.dataset.ring];
      if (!r.width || !r.height) return null;
      const sec = el.closest('section'), pad = parseFloat(getComputedStyle(sec).paddingTop);   // the empty band above this slot's section
      return { x: r.left + sx + r.width / 2, y: r.top + sy + r.height / 2, d: Math.min(r.width, r.height) * pose.fill, pose, gy: sec.getBoundingClientRect().top + sy, gd: pad * 1.5 };
    }).filter(Boolean).sort((a, b) => a.y - b.y);
    const note = document.querySelector('[data-ring-note]');   // the note under the first screen's ring, if it is drawn
    noteTop = note && note.getClientRects().length ? note.getBoundingClientRect().top + sy : 0;
    const want = Math.ceil(Math.max(...slots.map((s) => s.d)) * E / OUTER);
    if (want !== side) { side = want; cv.style.width = cv.style.height = `${side}px`; size(); }
  };
  const size = () => {
    const px = Math.round(side * clamp(devicePixelRatio || 1, 1.5, 2) * quality);
    cv.width = cv.height = px;
    gl.viewport(0, 0, px, px);
    gl.uniform2f(U.uRes, px, px);
  };

  // One frame. `t` is animation time in ms (it stops while paused); the scroll position is read here.
  const draw = (t) => {
    const vh = innerHeight, vc = scrollY + vh / 2;
    let a = slots[0], b = slots[0];
    for (let i = 0; i < slots.length; i++) if (vc >= slots[i].y) { a = slots[i]; b = slots[i + 1] || a; }
    const seg = a === b ? 0 : clamp((vc - a.y) / (b.y - a.y));
    // Wide screens: the ring flies to the next slot, but only along a path that is empty. It drops down its own column,
    // crosses in the band of padding between the two sections (small enough to fit it), then drops into the next slot.
    // Where there is no empty path (b.pose.fade), and on phones, it fades out in one slot and in again in the next.
    const fly = wide.matches && !reduce && !b.pose.fade;
    const tl = clamp((seg - 0.1) / 0.8);
    const te = fly ? smooth(tl) : seg < 0.5 ? 0 : 1;
    const op = fly || reduce ? 1 : seg < 0.5 ? 1 - clamp((seg - 0.4) / 0.1) : clamp((seg - 0.5) / 0.1);
    let x = lerp(a.x, b.x, te), y = lerp(a.y, b.y, te), d = lerp(a.d, b.d, te);
    if (fly) {
      x = lerp(a.x, b.x, smooth(clamp((tl - 0.25) / 0.5)));
      y = tl < 0.5 ? lerp(a.y, b.gy, 1 - (1 - tl / 0.5) ** 3) : lerp(b.gy, b.y, ((tl - 0.5) / 0.5) ** 3);
      d = lerp(d, Math.min(d, b.gd), smooth(clamp(tl / 0.25)) * smooth(clamp((1 - tl) / 0.25)));
    }
    const P = a.pose, Q = b.pose, live = reduce ? 0 : lerp(P === POSE.hero ? 1 : 0, Q === POSE.hero ? 1 : 0, te);
    const rise = reduce ? 1 : expo(clamp(t / RISE)), tip = reduce ? 0 : 1 - smooth(clamp((t - 350) / 1700));
    const ph = ((Math.max(t - RISE, 0)) % BREATH) / BREATH;
    const breath = live * (ph < 0.4 ? 0.5 - 0.5 * Math.cos(Math.PI * ph / 0.4) : ph < 0.9 ? 0.5 + 0.5 * Math.cos(Math.PI * (ph - 0.4) / 0.5) : 0);
    const sway = 2 * Math.PI * t / SWAY;
    const turn = lerp(P.turn, Q.turn, te) * clamp((vc - y) / vh, -1, 1);
    if (!paused) { tiltX += (aimX - tiltX) * 0.06; tiltY += (aimY - tiltY) * 0.06; }   // stopped means the pointer does not turn it either
    const pitch = (lerp(lerp(P.pitch, Q.pitch, te), 90, tip) + live * (1 - tip) * (4 * Math.cos(sway) + tiltY) - 22 * Math.sin(Math.PI * te)) * rad;
    const yaw = (lerp(P.yaw, Q.yaw, te) * (1 - tip) + live * (1 - tip) * (16 * Math.sin(sway) + tiltX) + turn + 150 * (fly ? te * (1 - te) : 0)) * rad;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sn = Math.sin(yaw);
    // object → world: turn about the vertical, then tip towards us. Column major.
    const m = [cy, 0, -sn, sn * sp, cp, cy * sp, sn * cp, -sp, cy * cp];
    gl.uniformMatrix3fv(U.uRot, false, m);
    const goldA = GOLD0 + 2 * Math.PI * t / ORBIT, [clear, at] = clearance(m, goldA), cl = clamp((clear - CLEAR[0]) / (CLEAR[1] - CLEAR[0]));
    gl.uniform1f(U.uBreath, breath);
    gl.uniform1f(U.uRise, rise);
    const gold = lerp(P.gold, Q.gold, clamp(te * 3)) * (reduce ? 1 : clamp((t - 1500) / 700)), star = gold * cl * cl * (3 - 2 * cl);
    gl.uniform1f(U.uStar, star);
    gl.uniform1f(U.uGoldA, goldA);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const k = d / (side * OUTER / E);
    cv.style.transform = `translate3d(${(x - side / 2).toFixed(1)}px,${(y - side / 2).toFixed(1)}px,0) scale(${k.toFixed(4)})`;
    root.__ring = [x, y, d, clear, star, x + at[0] * d / 2 / OUTER, y - at[1] * d / 2 / OUTER];   // read by the measuring scripts only
    cv.style.opacity = (op * (reduce ? 1 : clamp(t / 500))).toFixed(3);
    root.style.setProperty('--ring-in', reduce ? 1 : clamp(t / 500).toFixed(3));
    // Wide screens: the ring leaves the first screen downwards, through the row that holds its note and its control.
    // They are the ring's own label, so they fade out before it reaches them and come back when it returns.
    const s0 = slots[0], gap0 = noteTop - s0.y - s0.d / 2;
    const away = wide.matches && !reduce && noteTop && s0.pose === POSE.hero ? 1 - clamp((noteTop - y - d / 2 - 4) / Math.max(gap0 - 4, 1)) : 0;
    root.style.setProperty('--ring-away', away.toFixed(3));
    root.classList.toggle('ring-away', away === 1);
    // The rest of the scroll story: the sky lightens towards the end of the page, one heading lights up word by word.
    if (!reduce) {
      root.style.setProperty('--dawn', clamp(scrollY / Math.max(document.documentElement.scrollHeight - vh, 1)).toFixed(3));
      for (const el of scrubs) el.style.setProperty('--scrub', clamp((vh * 0.88 - el.getBoundingClientRect().top) / (vh * 0.42)).toFixed(3));
    }
    return live;
  };

  // Frame times after the entrance decide the resolution; a device that cannot hold it gets the ring still, turned only by scrolling.
  let n = 0, sum = 0, still = false;
  const tick = (now) => {
    raf = 0;
    const dt = Math.min(now - last, 100); last = now;
    if (!paused) anim += dt;
    const live = draw(anim);
    if (anim > RISE && live > 0.5 && !paused) {
      sum += dt; n++;
      if (n === 40) {
        const avg = sum / n; n = 0; sum = 0;
        if (avg > 24 && quality > 0.5) { quality = quality > 0.75 ? 0.75 : 0.5; size(); }
        else if (avg > 30) still = true;
        root.dataset.ringQuality = still ? 'still' : String(quality);
      }
    }
    if (!paused && !document.hidden && (anim < RISE || (!still && heroSeen && live > 0))) raf = requestAnimationFrame(tick);
  };
  const kick = () => { if (!raf && !window.__ringManual) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  const start = () => {
    // The canvas is larger than the ring (it holds the glow), so beside a narrow screen's edge it would widen the page.
    // It sits in a layer the size of the page, which cuts it off there.
    const layer = document.createElement('div');
    layer.className = 'ring-layer';
    layer.append(cv);
    document.body.append(layer);
    root.classList.add('has-ring');
    measure();
    if (reduce) { draw(0); addEventListener('scroll', () => draw(0), { passive: true }); }
    else {
      addEventListener('scroll', kick, { passive: true });
      new IntersectionObserver(([e]) => { heroSeen = e.isIntersecting; if (heroSeen) kick(); }).observe(hero);
      document.addEventListener('visibilitychange', kick);
      if (fine) hero.addEventListener('pointermove', (e) => { aimX = (e.clientX / innerWidth - 0.5) * 14; aimY = (e.clientY / innerHeight - 0.5) * -8; kick(); });
      const btn = document.querySelector('[data-pause]');
      if (btn) btn.addEventListener('click', () => { paused = !paused; btn.setAttribute('aria-pressed', paused); kick(); });
      kick();
    }
    const again = () => { measure(); reduce ? draw(0) : kick(); };
    addEventListener('resize', again);
    new ResizeObserver(again).observe(document.body);
    // For recording and measuring only: set window.__ringManual = true, then call __ringDraw(ms) to draw one exact frame.
    window.__ringDraw = (ms) => { measure(); return draw(ms); };
    root.dataset.ring = 'on';
  };
  // Not started where it would cost the visitor: they asked to save data, or the device is small. The CSS halo stays.
  if (navigator.connection?.saveData || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2) { root.dataset.ring = 'off'; return; }
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 2500 }) : (f) => setTimeout(f, 200);
  if (document.readyState === 'complete') idle(start); else addEventListener('load', () => idle(start));

  // Word-by-word heading: split once, by the language's own word rules where the browser has them (Thai has no spaces).
  if (!reduce) for (const el of scrubs) {
    const text = el.textContent, lang = el.closest('[lang]')?.lang || 'en';
    const parts = 'Segmenter' in Intl ? [...new Intl.Segmenter(lang, { granularity: 'word' }).segment(text)].map((s) => s.segment) : text.split(/(\s+)/);
    el.textContent = '';
    let i = 0;
    for (const p of parts) {
      if (!p.trim()) { el.append(p); continue; }
      const s = document.createElement('span'); s.textContent = p; s.style.setProperty('--i', i++); el.append(s);
    }
    el.style.setProperty('--n', i);
    el.classList.add('is-split');
  }
})();
