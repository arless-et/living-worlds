'use strict';
const $ = id => document.getElementById(id), app = $('app');
/* Кадры и зоны в долях картинки 9:16. Клипы вписываются в video, когда будут сняты. */
const SC = {
  lumen:{ z:[['J','nose',.45,.284,.05,.03],['J','face',.43,.272,.135,.075],['J','hair',.39,.14,.19,.065],['J','body',.5,.55,.42,.16]], bow:[.52,.404] },
  car:{ z:[['E','nose',.345,.3,.05,.03],['E','face',.345,.295,.14,.08],['E','hair',.35,.14,.21,.075],['E','body',.32,.55,.32,.17]], hand:[.8,.48] },
  road:{ z:[['J','face',.25,.48,.15,.085],['J','hair',.2,.35,.19,.07],['E','face',.63,.3,.1,.07],['E','hair',.52,.21,.17,.07],['J','body',.22,.7,.26,.13],['E','body',.66,.54,.22,.13]] },
  home:{ z:[['J','nose',.345,.2,.04,.023],['J','face',.33,.2,.1,.055],['J','hair',.33,.11,.13,.045],['J','body',.23,.37,.17,.1],['E','nose',.565,.405,.045,.027],['E','face',.555,.405,.11,.06],['E','hair',.53,.32,.14,.05],['E','body',.62,.57,.25,.1]], toys:{ key:[.8,.125], moon:[.88,.09], ball:[.87,.18] } },
  midnight:{ z:[], J:[.27,.49], E:[.76,.485] },
  study:{ z:[], safe:[.521,.387], r:.275 }
};
const CLIPS = { lumen:['lumen1','lumen2'], car:['car'], road:['road'], home:['home1','home2'], midnight:['midnight'], exit:'exit', sit:'sit', final:'final', 'smile-e':'smile-e', 'smile-j':'smile-j' };
const F = {}; let NAME = '', GIFT = {}, PHOTO = '', scene = '', busy = false, touchOn = false, skip = null, pend = 0;
const fill = s => s.replaceAll('{name}', NAME).replaceAll('{friend}', GIFT.friend || NAME).replace(/ (в|и|с|к|на|не|за|я|о|у|по|от|из|что|как|а|но|до) /gi, ' $1\u00a0');
function map(x, y){ const W = app.clientWidth, H = app.clientHeight, w = Math.max(W, H * 9 / 16), h = w * 16 / 9; map.w = w; return [(W - w) / 2 + x * w, (H - h) / 2 + y * h]; }
window.map = map;
function setClock(t){ $('clock').textContent = t || ''; }

/* --- сцена, видео --- */
const BLOB = {}, pull1 = n => BLOB[n] ??= (location.protocol.startsWith('http') ? fetch(`assets/vid/${n}.mp4`).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => URL.createObjectURL(b.type.startsWith('video') ? b : new Blob([b], { type:'video/mp4' }))) : Promise.reject()).catch(() => `assets/vid/${n}.mp4`);
/* клипы тянем по очереди, в порядке сюжета: пока один не готов, играет кадр */
async function preload(){ for (const n of ['lumen1','exit','car','lumen2','road','home1','home2','smile-e','smile-j','sit','midnight','final']) if (JSON.stringify(CLIPS).includes(`"${n}"`)) await pull1(n); }
let vi = 0, vtok = 0, idt = 0;
async function video(n, lp, ok2 = () => true){ const src = await pull1(n); if (!ok2()) return false; return new Promise(ok => { const v = [$('va'), $('vb')][vi ^= 1], o = [$('va'), $('vb')][vi ^ 1], tok = ++vtok; v.classList.remove('on'); v.src = src; v.loop = !!lp; v.style.zIndex = 1; o.style.zIndex = 0;
  v.onplaying = () => { if (tok !== vtok) return; v.classList.add('on'); setTimeout(() => { if (tok === vtok){ o.classList.remove('on'); o.pause(); } }, 380); }; v.onended = () => ok(true); v.onerror = () => { v.classList.remove('on'); ok(false); }; v.play().catch(() => ok(false)); }); }
function hideVideo(){ vtok++; for (const v of [$('va'), $('vb')]){ v.classList.remove('on'); v.pause(); } }
async function idle(){ const my = ++idt, l = CLIPS[scene]; if (!Array.isArray(l)) return hideVideo(); for (let i = 0; my === idt; i++){ const r = await video(l[i % l.length], l.length === 1, () => my === idt); if (!r || l.length === 1) return; } }
async function clip(id){ if (!CLIPS[id]) return false; const my = ++idt; busy = true; let late = false; const r = await Promise.race([video(CLIPS[id], false, () => !late && my === idt), pull1(CLIPS[id]).then(() => wait(13000)), wait(17000).then(() => false)]); late = true; busy = false; if (my === idt && id !== 'exit') idle(); return r !== false; }
document.addEventListener('visibilitychange', () => { if (!document.hidden) for (const v of [$('va'), $('vb')]) if (v.classList.contains('on') && !v.ended) v.play().catch(() => {}); });
async function setScene(id, now, keep){ if (scene === id) return; const st = $('stage'); if (!now){ st.classList.add('off'); await wait(800); } scene = id; $('pic').style.backgroundImage = `url(assets/img/${id}.webp)`; if (!keep) hideVideo(); FX.setMood(id); hangToys(); idle(); st.classList.remove('off'); if (!now) await wait(500); }
function hangToys(){ const b = $('toys'); b.replaceChildren(); b.classList.remove('off'); if (scene !== 'home') return; for (const id of F.toys || []){ const e = document.createElement('div'), [x, y] = map(...SC.home.toys[id]); e.className = 'toy'; e.innerHTML = TOYS[id]; e.style.left = x + 'px'; e.style.top = y + 'px'; b.append(e); } }
async function title(a, b){ const p = $('place'); p.innerHTML = '<b></b><span></span>'; p.firstChild.textContent = a; p.lastChild.textContent = b; p.classList.add('on'); await wait(1000); return async () => { await wait(1300); p.classList.remove('on'); await wait(500); }; }

/* --- реплики --- */
const lines = $('lines'), opts = $('opts');
function floatClear(){ $('float').replaceChildren(); }
function say(w, t){ floatClear(); const e = document.createElement('div'); e.className = 'fl ' + w.toLowerCase() + (scene === 'home' && (opts.classList.contains('hub') || !F.done?.length && F.told === 1 && !lines.children.length) ? ' low' : ''); e.textContent = fill(t); $('float').append(e); const ms = 1700 + t.length * 62; setTimeout(() => e.classList.add('gone'), ms); setTimeout(() => e.remove(), ms + 700); }
const tap = () => new Promise(r => { skip = () => { skip = null; r(); }; });
app.addEventListener('pointerdown', e => { if (skip && !e.target.closest('button,input')) pend = 1; });
app.addEventListener('pointerup', e => { if (pend && skip && performance.now() - lineAt > 180) skip(); pend = 0; });
addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && skip && !e.target.closest('button,input')){ e.preventDefault(); skip(); } });
let lineAt = 0;
async function line(w, t){
  const n = lines.children; while (n.length > 1) n[0].remove(); for (const x of n) x.classList.add('old');
  const e = document.createElement('div'); e.className = 'ln ' + w.toLowerCase(); e.textContent = fill(t); lines.append(e); lineAt = performance.now(); $('more').classList.add('on'); if (window.AUTO) await wait(AUTO); else await tap(); $('more').classList.remove('on');
}
function choose(list, cls = ''){ return new Promise(r => { opts.className = cls; touchOn = !!(SC[scene] && SC[scene].z.length); opts.replaceChildren(...list.map((l, i) => { const b = document.createElement('button'); b.textContent = fill(l.t || l); if (l.key) b.className = 'key'; b.style.animationDelay = i * .06 + 's'; b.onclick = () => { opts.replaceChildren(); touchOn = false; floatClear(); r(i); }; return b; })); if (window.AUTO) setTimeout(() => opts.children[Math.random() * opts.children.length | 0]?.click(), 30); }); }

/* --- разбор сценария --- */
function parse(src){ const L = src.split('\n').filter(l => l.trim()).map(l => ({ d:(l.length - l.trimStart().length) / 2, s:l.trim() })); let i = 0;
  const block = d => { const out = []; while (i < L.length && L[i].d >= d){ const s = L[i].s; if (s[0] === '*'){ const c = { k:'c', o:[] }; while (i < L.length && L[i].d === d && L[i].s[0] === '*'){ const t = L[i++].s.slice(2); c.o.push({ t, b:block(d + 1) }); } out.push(c); continue; } i++; if (s === '-') { out.push({k:'-'}); continue; }
      const m = s.match(/^(?:\[(\w+)=([\w]+)\] )?(!\w+|[JEN]) ?(.*)$/); if (!m) throw Error('Сценарий: ' + s); out.push({ k:m[3], a:m[1], v:m[2], t:m[4] }); } return out; };
  return block(0); }
async function run(b, io){ for (const n of b){ if (n.a && F[n.a] !== n.v) continue;
    if (n.k === 'c'){ const o = n.o[await io.pick(n.o.map(x => x.t))]; await run(o.b, io); }
    else if (n.k === '-') continue;
    else if (n.k[0] === '!'){ const [a, v] = n.t.split(' '); await CMD[n.k.slice(1)](a, v); }
    else await io.line(n.k, n.t); } }
const novel = { line, pick:l => choose(l) };
const CMD = {
  set(k, v){ F[k] = v; }, att(w){ F.att = w; },
  async act(id, v){ lines.replaceChildren(); $('shade').style.opacity = .6; if (window.AUTO && !window.ACTS) { F.cork ??= 'pop'; F.dance ??= 'good'; if (id === 'eyes'){ $('cabin')?.remove(); await setScene('home', true); } if (id === 'gift') await finalLetter(); } else await ACT[id](v); $('shade').style.opacity = 1; },
  async scene(id){ lines.replaceChildren(); await setScene(id); },
  async clip(id){ lines.replaceChildren(); if (id === 'sit'){ $('toys').classList.add('off'); const had = await clip(id); await setScene('midnight', had, had); } else if (id === 'exit'){ if (await clip(id)){ $('stage').classList.add('off'); hideVideo(); } } else await clip(id); },
  hub
};

/* --- вечер в пентхаусе --- */
async function hub(){
  F.done ??= []; F.min ??= 31; setClock('23:' + F.min);
  while (true){
    const left = EVENING.filter(([k]) => !F.done.includes(k)), list = left.slice(0, 4).map(([k, t]) => ({ k, t })); if (F.done.length >= 5 || !left.length) list.push({ k:'', t:'Скоро полночь', key:true });
    lines.replaceChildren(); if (!F.told){ F.told = 1; say('J', 'И не стесняйся нас трогать. Мы не музейные.'); }
    const p = list[await choose(list, 'hub')]; if (!p.k) return; await run(parse(STORY[p.k]), novel); F.done.push(p.k); F.min += 2; setClock('23:' + F.min); save();
  }
}

/* --- касания --- */
const bag = {}, T = { J:0, E:0 }; let last = '', streak = 0;
function pull(k, a){ if (!bag[k]?.length) bag[k] = a.map((_, i) => i).sort(() => Math.random() - .5); return a[bag[k].pop()]; }
function hit(x, y){ for (const [w, p, cx, cy, rx, ry] of SC[scene]?.z || []){ const [a, b] = map(cx, cy), W = rx * map.w, H = ry * map.w * 16 / 9; if (((x - a) / W) ** 2 + ((y - b) / H) ** 2 < 1) return [w, p]; } return null; }
function react(w, p){ T[w]++; streak = last === w ? streak + 1 : 1; last = w; const o = w === 'J' ? 'E' : 'J', both = scene === 'home';
  if (both && streak >= 4 && streak % 4 === 0) say(o, pull('q' + o, JEALOUS[o])); else say(w, pull(w + p, TOUCH[w][p])); SND.purr(); navigator.vibrate?.(12); if (CLIPS['smile-' + w.toLowerCase()] && scene === 'home' && !busy && Math.random() < .5) clip('smile-' + w.toLowerCase()); }
{ const t = $('touch'); t.style.touchAction = 'none'; let id = null, h = null, len = 0, lx = 0, ly = 0, t0 = 0, done = false;
  t.addEventListener('pointerdown', e => { if (!touchOn || id !== null) return; const [x, y] = pos(e); h = hit(x, y); id = e.pointerId; try { t.setPointerCapture(id); } catch(_){} len = 0; lx = x; ly = y; t0 = performance.now(); done = false; });
  t.addEventListener('pointermove', e => { if (e.pointerId !== id || !touchOn) return; const [x, y] = pos(e), q = hit(x, y); if (q){ if (!h || q[0] !== h[0]){ h = q; len = 0; } len += Math.hypot(x - lx, y - ly); FX.trail(x, y, q[0] === 'J' ? [223,232,251] : [255,196,120]); } lx = x; ly = y; if (h && len > 105 && !done){ done = true; react(h[0], h[1] === 'nose' ? 'face' : h[1]); } });
  const up = e => { if (e.pointerId !== id) return; id = null; if (h && touchOn && !done && len < 16 && performance.now() - t0 < 700){ FX.spray(lx, ly, 10, h[0] === 'J' ? [223,232,251] : [255,196,120], 90); react(...h); } }; t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up); }

/* --- телефон --- */
async function phoneScene(){
  const p = $('phone'); p.hidden = false; p.innerHTML = '<h1>Наше воскресенье</h1><p>секретный чат на троих</p><div id="log"></div><div id="rep"></div>'; const log = $('log'), rep = $('rep'); let hurry = null, prev = '';
  log.addEventListener('click', () => hurry?.()); const pause = ms => new Promise(r => { const t = setTimeout(r, window.AUTO ? 10 : ms); hurry = () => { clearTimeout(t); r(); }; });
  const add = (c, t, n) => { const m = document.createElement('div'); m.className = 'm ' + c; if (n){ const s = document.createElement('small'); s.textContent = n; m.append(s); } m.append(fill(t)); log.append(m); log.scrollTop = log.scrollHeight; return m; };
  const N = { J:'Джулиан', E:'Эзра' };
  await run(parse(STORY.phone), { async line(w, t){ await pause(prev === w ? 250 : 550); const d = add(w.toLowerCase() + ' t', 'печатает...', prev === w ? '' : N[w]); await pause(Math.min(2300, 450 + t.length * 24)); d.remove(); add(w.toLowerCase(), t, prev === w ? '' : N[w]); prev = w; SND.msg(); navigator.vibrate?.(20); await pause(500 + t.length * 34); },
    pick(l){ return new Promise(r => { rep.replaceChildren(...l.map((t, i) => { const b = document.createElement('button'); b.textContent = fill(t); b.onclick = () => { rep.replaceChildren(); add('u', t); prev = 'u'; SND.send(); r(i); }; return b; })); log.scrollTop = log.scrollHeight; if (window.AUTO) rep.children[Math.random() * l.length | 0].click(); }); } });
  await pause(900); const b = document.createElement('button'); b.textContent = 'Подойти к нему'; rep.replaceChildren(b); if (!window.AUTO) await new Promise(r => b.onclick = r);
}

/* --- полароид и письма --- */
const cover = (g, im, x, y, w, h, cy = .5) => { const k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k; g.drawImage(im, (im.width - sw) / 2, Math.max(0, Math.min(im.height - sh, im.height * cy - sh / 2)), sw, sh, x, y, w, h); };
async function polaroid(){ const im = new Image(); im.src = 'assets/img/home.webp'; await im.decode(); const c = document.createElement('canvas'); c.width = 600; c.height = 740; const g = c.getContext('2d'); g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, 600, 740); cover(g, im, 30, 30, 540, 600, .1); g.fillStyle = '#ffb46a22'; g.fillRect(30, 30, 540, 600); g.fillStyle = '#3a2c26'; g.font = '38px Marck'; g.textAlign = 'center'; g.fillText('четверг, 31 декабря', 300, 698); try { return c.toDataURL('image/jpeg', .9); } catch(e){ return 'assets/img/home.webp'; } }
const paras = (d, a) => a.forEach(t => { const p = document.createElement('p'); p.textContent = fill(t); d.append(p); });
function letter(){ return new Promise(ok => { const p = $('paper'), s = load(); p.hidden = false; p.className = 'solid'; p.innerHTML = '<div class="sheet"><h1></h1><div></div><div class="sig">Арлесс</div><input id="nm" maxlength="24" placeholder="Имя" aria-label="Как тебя называть" autocomplete="off" autocapitalize="words" enterkeyhint="done"><button class="go" disabled>Начать вечер</button><button class="lnk" hidden>Продолжить с того же места</button></div>';
    const [h, d, , i, b, c] = p.firstChild.children; h.textContent = GIFT.friend ? fill(LETTER[0]) : 'Привет!'; paras(d, LETTER.slice(1)); if (GIFT.broken){ const e = document.createElement('p'); e.className = 'warn'; e.textContent = GIFT.note; d.prepend(e); } i.oninput = () => { b.disabled = !i.value.trim(); }; i.onkeydown = e => { if (e.key === 'Enter') i.blur(); };
    const go = r => { NAME = i.value.trim().replace(/[<>{}]/g, ''); i.blur(); SND.unlock(); p.hidden = true; p.innerHTML = ''; ok(r); }; b.onclick = () => go(0); if (s && s.at > 0){ i.value = s.name; b.disabled = false; b.textContent = 'Начать сначала'; c.hidden = false; c.onclick = () => { Object.assign(F, s.f); go(s.at); }; } if (window.AUTO){ i.value = 'Гостья'; go(0); } }); }
function finalLetter(){ return new Promise(ok => { const p = $('paper'); p.hidden = false; p.className = ''; p.innerHTML = '<div class="sheet"><h1></h1><div></div><div class="code"></div><p id="nt"></p><button class="go">Скопировать</button><div class="sig" style="margin-top:20px">Арлесс</div><button class="lnk">Остаться с ними ещё</button><button class="lnk">Прожить вечер заново</button></div>';
    const q = p.firstChild, d = q.children[1]; q.children[0].textContent = fill(FINAL[0]); paras(d, FINAL.slice(1)); q.children[2].textContent = GIFT.code || '...'; $('nt').textContent = GIFT.note || ''; if (PHOTO){ const im = new Image(); im.src = PHOTO; im.alt = 'Снимок на память'; q.insertBefore(im, q.children[5]); const t = document.createElement('p'); t.style.cssText = 'text-align:center;font-size:14px;opacity:.75'; t.textContent = 'Эзра всё-таки отдал вторую. Подержи палец на снимке, чтобы сохранить.'; q.insertBefore(t, q.children[6]); }
    const b = q.querySelector('.go'); b.onclick = async () => { let y = false; try { await navigator.clipboard.writeText(GIFT.code); y = true; } catch(e){ const r = document.createRange(); r.selectNodeContents(q.children[2]); getSelection().removeAllRanges(); getSelection().addRange(r); try { y = document.execCommand('copy'); } catch(_){} } b.textContent = y ? 'Скопировано' : 'Подержи палец на коде и скопируй'; };
    const [a, c] = q.querySelectorAll('.lnk'); a.onclick = () => { p.hidden = true; p.innerHTML = ''; ok('stay'); }; c.onclick = () => { wipe(); location.reload(); }; if (window.AUTO) window.FINISHED = true; }); }
/* после финала: дом, салют за окном, касания, письмо можно открыть снова */
async function stay(){ FX.auto(.16); await setScene('home'); setClock('00:27'); while (true){ lines.replaceChildren(); const left = EVENING.filter(([k]) => !(F.done || []).includes(k)); const i = await choose([...left.slice(0, 3).map(([k, t]) => t), { t:'Письмо и подарок', key:true }], 'hub'); if (i < Math.min(3, left.length)){ const k = left[i][0]; await run(parse(STORY[k]), novel); F.done.push(k); } else await finalLetter(); } }

/* --- маршрут --- */
const KEY = 'Arless.Sunday'; const load = () => { try { return JSON.parse(localStorage[KEY] || 'null'); } catch(e){ return null; } }, wipe = () => { try { localStorage.removeItem(KEY); } catch(e){} };
let at = 0; const save = () => { try { localStorage[KEY] = JSON.stringify({ name:NAME, at, f:F }); } catch(e){} };
const novelScene = async (id, a, b, img, mus, clock) => { const off = await title(a, b); $('phone').hidden = true; lines.replaceChildren(); if (img) await setScene(img, true); if (mus) SND.music(mus); setClock(clock); await off(); await run(parse(STORY[id]), novel); };
const ROUTE = [
  ['Телефон', async () => { SND.music('club', 2, .3); setClock('22:41'); await phoneScene(); }],
  ['LUMEN', () => novelScene('lumen', 'LUMEN', 'Манхэттен, 22:52', 'lumen', 'club', '22:52')],
  ['Машина', () => { SND.music('', 1.5); return novelScene('car', 'Чёрный Dodge', 'служебный выход, 23:04', 'car', '', '23:04'); }],
  ['Лифт', async () => { $('stage').classList.add('off'); cabin(); setClock('23:26'); lines.replaceChildren(); SND.music('radio', 1, .16); await run(parse(STORY.lift), novel); $('stage').classList.remove('off'); }],
  ['Пентхаус', async () => { if (!F.arrived){ $('cabin')?.remove(); } $('stage').classList.remove('off'); await setScene('home', true); if (SND.cur !== 'waltz') SND.music('waltz'); setClock('23:31'); if (F.done?.length) await hub(); else await run(parse(STORY.home), novel); }],
  ['Кабинет', async () => { await setScene('home'); setClock('23:52'); await run(parse(STORY.study), novel); }],
  ['Полночь', async () => { setClock('23:57'); if (scene === 'study') await setScene('home'); await run(parse(STORY.midnight), novel); }],
  ['Салют', async () => { await setScene('midnight', true); setClock('00:00'); SND.music('finale', .15, .8); const b = box(); for (let i = 0; i < 6; i++) setTimeout(() => FX.launch(b.width * (.15 + .14 * i), b.height * (.14 + .1 * (i % 2)), i % 2 ? 'willow' : 'ball'), i * 170); FX.auto(.5); clip('final'); await wait(1500); await run(parse(STORY.after), novel); }]
];
async function play(i){ for (at = i; at < ROUTE.length; at++){ save(); await ROUTE[at][1](); } await stay(); }
const ICON = o => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${o ? '<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5m0-5l-5 5"/>'}</svg>`;
$('snd').innerHTML = ICON(true); $('snd').onclick = () => { SND.unlock(); $('snd').innerHTML = ICON(SND.toggle()); };
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => { if (!e.target.closest('img,.code')) e.preventDefault(); });
addEventListener('resize', hangToys);
(async () => { FX.size(); GIFT = await openGift(); await document.fonts?.ready; for (const f of ['500 20px Corm', '30px Marck']) document.fonts?.load(f, 'Аб12'); ['lumen', 'car', 'road', 'home', 'midnight', 'study'].forEach(k => { new Image().src = `assets/img/${k}.webp`; }); for (const k of ['key','moon','ball','bottle','cork','dialbase','dialwheel','env','seal','radio','doorl','doorr','btn']) new Image().src = `assets/obj/${k}.webp`; preload();
  let j = null; try { j = JSON.parse(sessionStorage.jump || 'null'); sessionStorage.removeItem('jump'); } catch(e){}
  if (j){ NAME = j[1]; const s = $('paper'); s.hidden = false; s.className = 'solid'; s.innerHTML = '<div class="sheet"><h1></h1><button class="go">Включить сцену</button></div>'; s.querySelector('h1').textContent = ROUTE[j[0]][0]; await new Promise(r => { s.querySelector('.go').onclick = r; if (window.AUTO) r(); }); SND.unlock(); s.hidden = true; s.innerHTML = ''; play(j[0]); }
  else play(await letter()); })();
