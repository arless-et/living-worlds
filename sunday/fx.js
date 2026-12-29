'use strict';
/* Свет, искры и салют. Один холст поверх картинки, под текстом. */
const FX = (() => {
  const c = document.getElementById('fx'), g = c.getContext('2d'), wash = document.getElementById('wash');
  let W = 0, H = 0, D = 1, mood = '', amb = [], P = [], shells = [], last = 0, auto = 0, nextShell = 0, flash = 0, fc = '255,220,170', dim = 1;
  const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const COL = [[223,232,251],[255,196,120],[255,150,140],[255,228,170],[170,205,255],[240,170,230]];
  const dot = {};
  function sprite(col){
    const k = col.join(); if (dot[k]) return dot[k];
    const s = document.createElement('canvas'); s.width = s.height = 48; const q = s.getContext('2d'), r = q.createRadialGradient(24,24,0,24,24,24);
    r.addColorStop(0,`rgba(255,255,255,1)`); r.addColorStop(.18,`rgba(${k},.95)`); r.addColorStop(.45,`rgba(${k},.25)`); r.addColorStop(1,`rgba(${k},0)`);
    q.fillStyle = r; q.fillRect(0,0,48,48); return dot[k] = s;
  }
  function size(){ const b = c.parentNode; W = b.clientWidth; H = b.clientHeight; D = Math.min(2, devicePixelRatio || 1); c.width = W * D; c.height = H * D; setMood(mood); }
  function setMood(m){
    mood = m; amb = [];
    const n = {lumen:16, car:0, home:34, midnight:20, study:14}[m] || 0;
    for (let i = 0; i < n; i++) amb.push({x:Math.random(), y:Math.random(), z:R(.3,1), p:R(0,6.3), s:R(.4,1.2)});
  }
  function burst(x, y, kind, col, k = 1){
    const n = Math.round({ball:95, willow:85, ring:60, heart:78, petal:96}[kind] * k), rot = R(0,6.3), pw = R(.85,1.15) * Math.min(W,520) / 400;
    for (let i = 0; i < n; i++){
      let a = i / n * 6.283 + rot, v = R(60,250), vx, vy, life = R(1.1,1.9), gr = 58, dr = 1.25;
      if (kind === 'ring') v = 190;
      if (kind === 'willow'){ v = R(40,190); life = R(2,3.2); gr = 72; dr = 1.0; }
      if (kind === 'petal') v = 215 * Math.abs(Math.cos(1.5 * (a - rot))) + 18;
      vx = Math.cos(a) * v; vy = Math.sin(a) * v;
      if (kind === 'heart'){ const t = i / n * 6.283; vx = 13 * 16 * Math.sin(t) ** 3; vy = -13 * (13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t)); gr = 26; life = R(1.6,2.1); }
      P.push({x, y, px:x, py:y, vx:vx*pw, vy:vy*pw, t:0, life, gr, dr, col:kind === 'willow' ? [255,206,130] : (i % 5 ? col : pick(COL)), tw:Math.random() < .35, z:R(.7,1.25)});
    }
    if (P.length > 1500) P.splice(0, P.length - 1500);
    flash = Math.min(1, flash + .6 * k); fc = col.join(); SND.boom(k);
  }
  function launch(x, y, kind, col){
    x = x ?? R(.16,.84) * W; y = y ?? R(.1,.34) * H;
    shells.push({x:x + R(-30,30), y:H * .8, x0:0, tx:x, ty:y, t:0, d:R(.75,1), kind:kind || pick(['ball','ball','willow','ring','petal','heart']), col:col || pick(COL)});
    SND.whistle();
  }
  function words(txt, y){ // искры собираются в цифры
    const s = document.createElement('canvas'), fs = Math.min(W * .34, 150); s.width = W; s.height = fs * 1.2; const q = s.getContext('2d');
    q.font = `500 ${fs}px Corm,serif`; q.fontVariantNumeric = 'lining-nums'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, W/2, fs*.6);
    const d = q.getImageData(0,0,s.width,s.height).data, pts = [];
    for (let j = 0; j < s.height; j += 4) for (let i = 0; i < s.width; i += 4) if (d[(j * s.width + i) * 4 + 3] > 130) pts.push([i, j]);
    const st = Math.max(1, Math.ceil(pts.length / 800));
    pts.forEach((p, i) => { if (i % st) return; const a = R(0,6.3), v = R(80,330);
      P.push({x:W/2, y:y, px:W/2, py:y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, t:0, life:R(5.2,6.4), gr:0, dr:2.2, col:pick([[255,214,140],[223,232,251]]), tw:true, z:R(.7,1), gx:p[0], gy:y - fs*.6 + p[1]}); });
    flash = 1; fc = '255,214,140'; SND.boom(1);
  }
  function spray(x, y, n, col, pow = 160, up = 0){ for (let i = 0; i < n; i++){ const a = R(0,6.3), v = R(.1,1) * pow; P.push({x, y, px:x, py:y, vx:Math.cos(a)*v, vy:Math.sin(a)*v - up, t:0, life:R(.4,1.1), gr:120, dr:1.6, col, tw:false, z:R(.4,.9)}); } }
  function ambient(t){
    const S = window.map || ((x,y) => [x*W, y*H]);
    for (const a of amb){
      if (mood === 'car' ){ const y = ((a.y + t * .05 * a.s) % 1) * H * .6, x = ((a.x + Math.sin(t*.4 + a.p) * .02 + t * .008) % 1) * W; g.globalAlpha = .5 * a.z * (1 - y / (H*.6)); g.drawImage(sprite([220,232,255]), x, y, 9*a.z, 9*a.z); }
      else if (mood === 'home'){ const [x, y] = S(.62 + a.x * .38 * (.25 + a.y * .75), .1 + a.y * .42); const f = .5 + .5 * Math.sin(t * a.s * 1.8 + a.p); g.globalAlpha = .18 + .6 * f * a.z; const r = 13 * a.z; g.drawImage(sprite([255,206,130]), x - r, y - r, 2*r, 2*r); }
      else { const x = ((a.x + t * .006 * a.s) % 1) * W, y = (((a.y - t * .008 * a.s) % 1) + 1) % 1 * H; const r = (mood === 'study' ? 3 : 7) * a.z; g.globalAlpha = (.12 + .3 * (.5 + .5 * Math.sin(t * .7 * a.s + a.p))) * a.z; g.drawImage(sprite([255,214,150]), x - r, y - r, 2*r, 2*r); }
    }
  }
  function frame(ms){
    const t = ms / 1000, dt = Math.min(.04, t - last || .016); last = t; requestAnimationFrame(frame);
    if (document.hidden) return;
    g.setTransform(D,0,0,D,0,0); g.clearRect(0,0,W,H); g.globalCompositeOperation = 'lighter';
    ambient(t);
    if (auto && t > nextShell){ launch(); if (Math.random() < .3 * auto) launch(); nextShell = t + R(.55,1.5) / auto; }
    for (let i = shells.length; i--;){ const s = shells[i]; s.t += dt / s.d; const k = Math.min(1, s.t), e = 1 - (1-k) ** 2, x = s.x + (s.tx - s.x) * e, y = s.y + (s.ty - s.y) * e;
      g.globalAlpha = .9 * (1 - k * .5); g.drawImage(sprite([255,222,170]), x - 6, y - 6, 12, 12); if (Math.random() < .7) P.push({x, y, px:x, py:y, vx:R(-8,8), vy:R(10,40), t:0, life:R(.2,.5), gr:20, dr:1, col:[255,200,130], tw:false, z:.4});
      if (k >= 1){ shells.splice(i,1); burst(s.tx, s.ty, s.kind, s.col); } }
    g.lineCap = 'round';
    for (let i = P.length; i--;){ const p = P[i]; p.t += dt; const k = p.t / p.life; if (k >= 1){ P[i] = P[P.length-1]; P.pop(); continue; }
      p.px += (p.x - p.px) * .45; p.py += (p.y - p.py) * .45; const f = Math.exp(-p.dr * dt); p.vx *= f; p.vy = p.vy * f + p.gr * dt;
      if (p.gx !== undefined && p.t > .7){ if (k < .8){ p.vx += (p.gx - p.x) * 14 * dt; p.vy += (p.gy - p.y) * 14 * dt; p.vx *= .93; p.vy *= .93; } else p.vy += 90 * dt; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      let a = k < .6 ? 1 : (1-k) / .4; if (p.tw && k > .35) a *= .45 + .55 * Math.sin(t * 26 + i);
      if (a <= 0) continue; g.globalAlpha = a * dim; g.strokeStyle = `rgb(${p.col})`; g.lineWidth = 1.5 * p.z; g.beginPath(); g.moveTo(p.px, p.py); g.lineTo(p.x, p.y); g.stroke(); const r = 5.5 * p.z; g.drawImage(sprite(p.col), p.x - r, p.y - r, 2*r, 2*r); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    flash *= Math.exp(-dt * 2.6); wash.style.opacity = (flash * .42).toFixed(3); if (flash > .02) wash.style.background = `radial-gradient(90% 60% at 50% 20%,rgb(${fc}),transparent)`;
  }
  addEventListener('resize', size); requestAnimationFrame(frame);
  return { size, setMood, launch, words, spray, auto:v => { auto = v; }, dim:v => { dim = v; }, trail:(x,y,col) => spray(x,y,2,col,34), get n(){ return P.length; } };
})();

/* Звук: музыка дорожками, мелочи синтезом */
const SND = (() => {
  const el = {}, gain = {}; let ac = null, on = true, cur = '', noise = null, tune = null;
  const web = location.protocol.startsWith('http');
  const LIST = {club:'club', radio:'radio', waltz:'waltz', finale:'finale'};
  function unlock(){
    if (ac){ ac.resume(); return; }
    try { ac = new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch(e){ return; }
    for (const k in LIST){ const a = el[k] = new Audio(`assets/mus/${LIST[k]}.mp3`); a.loop = k !== 'finale'; a.preload = 'auto';
      if (web){ gain[k] = ac.createGain(); gain[k].gain.value = 0; ac.createMediaElementSource(a).connect(gain[k]).connect(ac.destination); } else a.volume = 0;
      a.play().then(() => { if (cur !== k){ a.pause(); a.currentTime = 0; } }).catch(() => {}); }
    const n = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = n;
  }
  const vol = (k, v, s) => { if (web && gain[k]){ const p = gain[k].gain, t = ac.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + s); }
    else if (el[k]){ const a = el[k], v0 = a.volume, t0 = performance.now(); clearInterval(a.iv); a.iv = setInterval(() => { const q = Math.min(1, (performance.now() - t0) / (s * 1000 + 1)); a.volume = v0 + (v - v0) * q; if (q >= 1) clearInterval(a.iv); }, 40); } };
  function music(k, s = 2, v = .55){
    if (!ac){ cur = k; return; }
    if (cur && cur !== k && el[cur]){ const o = cur; vol(o, 0, s); setTimeout(() => { if (cur !== o) el[o].pause(); }, s * 1000 + 100); }
    cur = k; if (!k) return; const a = el[k]; if (k === 'finale') a.currentTime = 0;
    a.onended = k === 'finale' ? () => { if (cur === 'finale') music('waltz', 3, .4); } : null;
    if (on) a.play().catch(() => {}); vol(k, on ? v : 0, s); el[k].lv = v;
  }
  function toggle(){ on = !on; if (cur && el[cur]){ if (on) el[cur].play().catch(() => {}); vol(cur, on ? el[cur].lv || .5 : 0, .3); } return on; }
  function tone(f, d, v = .12, type = 'sine', f2){ if (!ac || !on) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g).connect(ac.destination); o.start(); o.stop(t + d + .05); }
  function hiss(d, v, f, f2, type = 'lowpass'){ if (!ac || !on) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noise; b.type = type; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2 || f, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(b).connect(g).connect(ac.destination); s.start(t, Math.random()); s.stop(t + d + .05); }
  let lb = 0, lw = 0;
  return { hide:h => { const a = el[cur]; if (a) h ? a.pause() : on && a.play().catch(() => {}); }, unlock, music, toggle, tone, hiss, get on(){ return on; }, get cur(){ return cur; }, vol:(v, s) => cur && el[cur] && (el[cur].lv = v, on && vol(cur, v, s)),
    msg:() => { tone(880, .12, .07); setTimeout(() => tone(1320, .16, .06), 70); }, send:() => tone(520, .1, .06, 'sine', 760), tick:() => tone(1900, .03, .05, 'square'), bell:() => { [523, 1046, 1568, 2093].forEach((f, i) => tone(f, 2.6 - i * .5, .1 / (i + 1))); }, ding:() => { tone(1174, 1.6, .12); tone(2349, .9, .04); },
    boom:k => { const n = performance.now(); if (n - lb < 130) return; lb = n; hiss(1.1, .28 * k, 520, 60); hiss(.9, .035 * k, 5200, 2600, 'highpass'); }, whistle:() => { const n = performance.now(); if (n - lw < 400) return; lw = n; tone(620, .7, .012, 'sine', 1700); },
    pop:() => { hiss(.12, .5, 1800, 500); tone(260, .12, .25, 'sine', 90); setTimeout(() => hiss(1.6, .07, 6000, 3000, 'highpass'), 90); }, click:() => hiss(.06, .4, 3000, 900), purr:() => tone(180, .18, .03),
    station(o){ if (!ac) return; if (o === null){ if (tune){ tune.g.gain.linearRampToValueAtTime(0, ac.currentTime + .3); const s = tune.s; setTimeout(() => s.stop(), 400); tune = null; } return; }
      if (!tune){ const s = ac.createBufferSource(), b = ac.createBiquadFilter(), q = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = 1800; b.Q.value = .6; q.gain.value = 0; s.connect(b).connect(q).connect(ac.destination); s.start(); tune = {s, g:q}; } tune.g.gain.setTargetAtTime(on ? .09 * o : 0, ac.currentTime, .05); }
  };
})();

/* ушла из браузера: музыка на паузу, вернулась: продолжаем */
document.addEventListener('visibilitychange', () => SND.hide(document.hidden));
