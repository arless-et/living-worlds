'use strict';
/* Маленькие занятия. Каждое возвращает промис и убирает за собой. */
const $act = document.getElementById('act');
const el = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; $act.append(e); return e; };
const wait = ms => new Promise(r => setTimeout(r, ms * (window.FAST || 1)));
const hint = t => { const h = el('hint'); h.textContent = t; return h; };
const clear = () => { $act.replaceChildren(); };
const box = () => document.getElementById('app').getBoundingClientRect();
const pos = e => { const b = box(); return [e.clientX - b.left, e.clientY - b.top]; };
/* слушаем один элемент: down, move, up */
function drag(e, h){ e.style.touchAction = 'none'; let id = null;
  e.addEventListener('pointerdown', v => { if (id !== null) return; id = v.pointerId; try { e.setPointerCapture(id); } catch(_){} h.down?.(...pos(v), v); });
  e.addEventListener('pointermove', v => { if (v.pointerId === id) h.move?.(...pos(v), v); });
  const up = v => { if (v.pointerId === id){ id = null; h.up?.(...pos(v), v); } }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }
/* цикл по кадрам, пока f не вернёт true */
const loop = f => new Promise(r => { let l = performance.now(); const s = n => { const dt = Math.min(.05, (n - l) / 1000) / (window.FAST || 1); l = n; if (f(dt, n / 1000)) r(); else requestAnimationFrame(s); }; requestAnimationFrame(s); });
function ring(x, y){ const r = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); r.setAttribute('class', 'ring'); r.setAttribute('viewBox', '0 0 112 112'); r.innerHTML = '<circle class="a" cx="56" cy="56" r="50"/><circle class="b" cx="56" cy="56" r="50" stroke-dasharray="314" stroke-dashoffset="314"/>'; r.style.left = x + 'px'; r.style.top = y + 'px'; $act.append(r); r.set = k => r.lastChild.style.strokeDashoffset = 314 * (1 - Math.min(1, k)); return r; }
function cabin(){ let d = document.getElementById('cabin'); if (!d){ d = document.createElement('div'); d.className = 'full doors'; d.id = 'cabin'; d.innerHTML = '<i></i><i></i>'; document.getElementById('fx').before(d); } return d; }
const TOYS = Object.fromEntries(['key', 'moon', 'ball'].map(k => [k, `<img src="assets/obj/${k}.webp" alt="" draggable="false">`]));

const ACT = {
  async bow(kind){
    const [x, y] = map(...SC.lumen.bow), z = el('full'), r = ring(x, y), h = hint(kind === 'fix' ? 'Проведи пальцем по бабочке влево и вправо' : 'Потяни за кончик бабочки вниз'); let k = 0, lx, ly;
    await new Promise(ok => drag(z, { down:(a, b) => { lx = a; ly = b; }, move:(a, b) => { if (Math.hypot(a - x, b - y) < 170 || kind !== 'fix'){ k += kind === 'fix' ? Math.abs(a - lx) / 330 : Math.max(0, b - ly) / 170; FX.trail(a, b, [223,232,251]); } lx = a; ly = b; r.set(k); if (k >= 1) ok(); } }));
    SND.hiss(.25, .08, 3000, 1200, 'bandpass'); h.remove(); await wait(350); clear();
  },
  async walk(){
    const z = el('full dark'), yr = el('year', '1949'), st = el('stat', 'Сенатор увлечён рассказом'), lamp = el('lamp', '<i></i>'), b = el('hold', 'Идти', 'button'), h = hint('Держи палец на кнопке, чтобы идти. Отпускай, когда сенатор смотрит в зал.');
    let y = 1949, on = false, mode = 0, left = 2.8, hits = 0, sh = 1949, lock = 0;
    const set = (m, t, txt, lab) => { mode = m; left = t; st.textContent = txt; lamp.className = 'lamp' + ['',' w',' r'][m]; lamp.firstChild.textContent = lab; };
    set(0, 2.8, 'Сенатор увлечён рассказом', 'можно');
    drag(b, { down:() => { on = true; b.classList.add('on'); }, up:() => { on = false; b.classList.remove('on'); } });
    await loop(dt => {
      left -= dt; lock -= dt;
      if (left <= 0){ if (mode === 0) set(1, .95, 'Сенатор поднимает голову', 'замри'); else if (mode === 1) set(2, 1.5, 'Сенатор смотрит в зал', 'стой'); else set(0, 2 + Math.random() * 1.8, 'Сенатор увлечён рассказом', 'можно'); }
      if (on && mode === 2 && lock <= 0){ y = Math.max(1949, y - 9); st.textContent = '«' + WALK[hits++ % WALK.length] + '»'; on = false; b.classList.remove('on'); lock = 1; left = 1.7; SND.tone(160, .3, .1, 'triangle'); navigator.vibrate?.(60); }
      if (on && mode !== 2) y += dt * 9; if ((y | 0) !== sh){ sh = y | 0; yr.textContent = Math.min(2026, sh); SND.tick(); }
      return y >= 2026;
    });
    lamp.remove(); b.remove(); h.remove(); st.textContent = 'Дверь. Лестница. Холодный воздух.'; await wait(1700); clear();
  },
  async hands(){
    const [x, y] = map(...SC.car.hand), z = el('full'), r = ring(x, y), h = hint('Положи палец на его руку и не убирай'); let on = false, k = 0, px = x, py = y, b = 0;
    drag(z, { down:(a, c) => { on = Math.hypot(a - x, c - y) < 120; px = a; py = c; }, move:(a, c) => { px = a; py = c; if (Math.hypot(a - x, c - y) > 150) on = false; }, up:() => { on = false; } });
    await loop((dt, t) => { if (on){ k += dt / 3.4; if (Math.random() < .4) FX.spray(px, py, 1, [255,170,100], 60, 30); if ((b += dt) > .85){ b = 0; SND.tone(62, .16, .22); navigator.vibrate?.(18); } } else k = Math.max(0, k - dt * .15); r.set(k); return k >= 1; });
    clear();
  },
  async radio(){
    const f = el('radio', '<i><s>54</s><s>70</s><s>90</s><s>120</s><s>160</s></i><b></b><span>помехи</span>'); f.querySelectorAll('s').forEach(s => s.style.textDecoration = 'none');
    const n = f.querySelector('b'), lab = f.querySelector('span'), h = hint('Веди пальцем по шкале и ищи музыку'); let v = .08, lx = 0, hold = 0, sen = false, w = 0;
    const put = () => { w = f.clientWidth - 60; n.style.left = 30 + v * w + 'px'; }; put(); const z = el('full'); z.style.cssText = 'top:45%';
    SND.music('radio', .1, 0);
    drag(z, { down:a => { lx = a; }, move:a => { v = Math.max(0, Math.min(1, v + (a - lx) / w * .55)); lx = a; put(); } });
    await loop(dt => { const d = Math.abs(v - .73), q = Math.max(0, 1 - d / .09), ds = Math.abs(v - .34); SND.station(1 - q * .96); SND.vol(.45 * q, .08);
      lab.textContent = q > .6 ? 'музыка' : ds < .05 ? '«...и вот в шестьдесят восьмом году...»' : 'помехи';
      if (ds < .035 && !sen){ sen = true; say('E', 'Сенатор? Его ещё и по радио передают. Крути дальше.'); }
      hold = q > .72 ? hold + dt : 0; return hold > 1; });
    SND.station(null); SND.vol(.5, 1); await wait(500); clear(); floatClear();
  },
  async code(){
    const d = cabin(), p = el('pad', '<output></output><div></div>'), o = p.firstChild, k = p.lastChild; let s = '', bad = 0, idle; const h = hint('Набери четыре цифры');
    [1,2,3,4,5,6,7,8,9,'','0','←'].forEach(n => { const b = document.createElement(n === '' ? 'span' : 'button'); b.textContent = n; if (n === '←') b.setAttribute('aria-label', 'Стереть'); k.append(b); });
    const help = async () => { say('E', 'Тысяча девятьсот двадцать шестой.'); await wait(1900); say('J', 'Эзра. Я строил загадку.'); await wait(1900); say('E', 'А я строил планы попасть домой.'); };
    let helped = false; idle = setTimeout(() => { helped = true; help(); }, 14000);
    await new Promise(ok => k.addEventListener('click', async e => { const t = e.target.textContent; if (e.target.tagName !== 'BUTTON' || s.length > 3) return; SND.tone(t === '←' ? 500 : 700 + 40 * +t, .09, .07); s = t === '←' ? s.slice(0, -1) : s + t; o.textContent = s;
      if (s.length === 4){ await wait(350); if (s === '1926') return ok(); p.classList.add('no'); SND.tone(150, .3, .1, 'square'); navigator.vibrate?.(80); await wait(450); p.classList.remove('no'); s = ''; o.textContent = ''; if (!helped && ++bad){ helped = true; clearTimeout(idle); help(); } } }));
    clearTimeout(idle); SND.ding(); p.remove(); h.remove(); floatClear();
    if (!bad && !helped) { say('J', 'С первого раза. Эзра стоял над этим кодом минуту.'); await wait(1900); say('E', 'Полминуты.'); await wait(1500); } else await wait(700);
    /* кабина остаётся закрытыми дверями до сцены в пентхаусе */
    const f = document.createElement('div'); f.className = 'floor'; f.id = 'floor'; f.textContent = '1'; d.append(f);
    let n = 1; d.iv = setInterval(() => { if (n < 9){ n++; f.textContent = n; } }, 5200); floatClear();
  },
  async eyes(){
    const z = el('full'), bl = el('full'); bl.style.cssText = 'background:#000;opacity:0;pointer-events:none'; const h = hint('Закрой глаза: положи палец на экран и держи'), cap = el('stat'); cap.style.top = '40%';
    let on = false, k = 0, i = 0, next = 1.2, warned = 0, peek = 0; const cab = document.getElementById('cabin'); if (cab) clearInterval(cab.iv);
    drag(z, { down:() => { on = true; }, up:() => { on = false; if (i && i < EYES.length && warned++ < 3){ cap.className = 'stat ln j'; cap.style.cssText = 'top:40%;max-width:none;text-align:center'; cap.textContent = 'Я всё вижу. Закрой, пожалуйста.'; } } });
    await loop(dt => { k += ((on ? 1 : 0) - k) * Math.min(1, dt * 4); bl.style.opacity = k * .985; h.style.opacity = on ? 0 : 1;
      if (on && k > .85 && (next -= dt) <= 0){ if (i >= EYES.length) return true; const [w, t] = EYES[i++]; cap.className = 'stat ln ' + w.toLowerCase(); cap.style.cssText = 'top:40%;max-width:none;text-align:center'; cap.textContent = t; next = 1.1 + t.length * .052; }
      return false; });
    SND.ding(); cap.className = 'stat ln j'; cap.style.cssText = 'top:40%;max-width:none;text-align:center'; cap.textContent = 'А теперь открывай.'; const f = document.getElementById('floor'); if (f) f.textContent = '9';
    await loop(() => !on); /* отпустила палец */
    setScene('home', true); SND.music('waltz', 1.5, .55); clear(); await wait(200); document.getElementById('cabin')?.classList.add('open'); for (let j = 0; j < 5; j++) setTimeout(() => { const b = box(); FX.spray(b.width * (.2 + .15 * j), b.height * .3, 14, [255,214,150], 170); }, 900 + j * 180);
    await wait(3400); document.getElementById('cabin')?.remove();
  },
  async cork(){
    const b = el('bottle', '<svg viewBox="0 0 120 330"><g class="c"><image href="assets/obj/cork.webp" x="36" y="0" width="48" height="60"/></g><image href="assets/obj/bottle.webp" width="120" height="330"/></svg>');
    const c = b.querySelector('.c'), z = el('full'), h = hint('Тяни пробку вверх: медленно, чтобы уговорить, или резко, чтобы бахнуло'); let k = 0, ly = 0, lt = 0, how = '', on = 0;
    await new Promise(ok => drag(z, { down:(x, y, e) => { ly = y; lt = e.timeStamp; }, move:(x, y, e) => { const d = ly - y, t = Math.max(8, e.timeStamp - lt); if (how) return; if (d > 0){ k += Math.min(d, 40) / 210; if (d / t > 1 && d > 9 && k > .12){ how = 'pop'; ok(); } } ly = y; lt = e.timeStamp; c.setAttribute('transform', `translate(${Math.sin(k * 60) * 1.6} ${-k * 17})`); if (k >= 1 && !how){ how = 'soft'; ok(); } } }));
    const r = c.getBoundingClientRect(), bb = box(), x = r.left - bb.left + r.width / 2, y = r.top - bb.top + 14; F.cork = how; h.remove();
    if (how === 'pop'){ SND.pop(); navigator.vibrate?.(40); c.style.transition = 'transform .9s cubic-bezier(.1,.8,.4,1),opacity .9s'; c.style.transform = 'translate(70px,-560px) rotate(500deg)'; c.style.opacity = 0; for (let i = 0; i < 9; i++) setTimeout(() => FX.spray(x, y, 26, [255,240,205], 260, 330), i * 70); }
    else { SND.hiss(.8, .1, 5000, 2500, 'highpass'); c.style.transition = 'transform .9s,opacity .5s .6s'; c.style.transform = 'translate(0,-46px)'; c.style.opacity = 0; FX.spray(x, y, 18, [255,240,205], 50, 40); }
    await wait(1500); clear();
  },
  async toy(id){
    const t = el('toy', TOYS[id]), [sx, sy] = map(...SC.home.toys[id]), s = el('spot'), b = box(), h = hint('Повесь на ёлку: тяни игрушку к светлому кругу'); s.style.left = sx + 'px'; s.style.top = sy + 'px'; let x = b.width / 2, y = b.height * .74; const put = () => { t.style.left = x + 'px'; t.style.top = y + 'px'; }; put(); const z = el('full'); let ox = 0, oy = 0, on = false;
    await new Promise(ok => drag(z, { down:(a, c) => { on = Math.hypot(a - x, c - y) < 90; ox = x - a; oy = y - c; }, move:(a, c) => { if (!on) return; x = a + ox; y = c + oy; put(); if (Math.hypot(x - sx, y - sy) < 46){ on = false; ok(); } } }));
    SND.tone(1568, .9, .07); SND.tone(2093, .7, .05); FX.spray(sx, sy, 34, [255,220,150], 150); F.toys = [...(F.toys || []), id]; clear(); hangToys(); await wait(300);
  },
  async wishball(){
    const p = document.getElementById('paper'); p.hidden = false; p.className = ''; p.innerHTML = '<div class="sheet"><h1>Желание в шар</h1><p>Его никто не прочтёт. Можно и просто загадать молча.</p><input id="wish" maxlength="120" aria-label="Желание" autocomplete="off"><button class="go">Закрыть шар</button></div>';
    await new Promise(r => p.querySelector('.go').onclick = r); F.wished = !!p.querySelector('#wish').value.trim(); document.activeElement?.blur(); p.hidden = true; p.innerHTML = '';
  },
  async dance(){
    const b = box(), z = el('full'), l = el('lamp2'), h = hint('Положи палец на огонёк и веди за ним'); let t = 0, on = false, px = 0, py = 0, good = 0, all = 0, half = false, st = false; l.style.setProperty('--c', '#b9cbf7'); FX.dim(1);
    const R0 = Math.min(b.width * .34, 150), cx = b.width / 2, cy = b.height * .5, P = t => { const a = t * .82, r = R0 * (.42 + .58 * Math.abs(Math.cos(1.5 * a))); return [cx + r * Math.cos(a - 1.57), cy + r * 1.15 * Math.sin(a - 1.57)]; };
    drag(z, { down:(a, c) => { on = true; px = a; py = c; st = true; }, move:(a, c) => { px = a; py = c; }, up:() => { on = false; } });
    await loop(dt => { const [x, y] = P(t); l.style.left = x + 'px'; l.style.top = y + 'px'; const near = on && Math.hypot(px - x, py - y) < 78; if (st){ all += dt; if (near){ good += dt; t += dt; FX.trail(x, y, half ? [255,196,120] : [223,232,251]); } else t += dt * .12; }
      if (!half && t > 7.6){ half = true; l.style.setProperty('--c', '#ffc27a'); say('J', 'Эзра, твоя очередь.'); setTimeout(() => say('E', 'Чёрт. Ладно, иди сюда.'), 1500); } return t > 15.4; });
    F.dance = good / all > .72 ? 'good' : 'bad'; floatClear(); clear();
  },
  async photo(){
    const v = el('vf'), s = el('shut', '', 'button'); s.setAttribute('aria-label', 'Снять'); const h = hint('Нажми на спуск'); h.style.bottom = 'calc(var(--sb) + 138px)';
    await new Promise(r => s.onclick = r); s.remove(); h.remove(); const n = el('big'); for (const i of [3, 2, 1]){ n.textContent = i; SND.tick(); await wait(750); } n.remove(); v.remove(); SND.click(); const w = el('full white'); const url = await polaroid(); await wait(700); w.remove();
    const c = document.createElement('canvas'); c.className = 'pol'; $act.append(c); const im = new Image(); im.src = url; await im.decode(); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const [ix, iy, iw, ih] = [30, 30, 540, 600]; g.fillStyle = '#4a4a44'; g.fillRect(ix, iy, iw, ih);
    const h2 = hint('Потри снимок, чтобы он проявился'); let k = 0, lx, ly; await new Promise(ok => drag(c, { down:(a, b) => { lx = a; ly = b; }, move:(a, b) => { k += Math.hypot(a - lx, b - ly) / 1500; lx = a; ly = b; g.globalAlpha = 1; g.drawImage(im, 0, 0); g.globalAlpha = Math.max(0, 1 - k); g.fillStyle = '#4a4a44'; g.fillRect(ix, iy, iw, ih); if (k >= 1) ok(); } }));
    h2.remove(); F.photo = 1; PHOTO = url; await wait(1900); clear();
  },
  async safe(){
    const [x, y] = map(...SC.study.safe), b = box(), S = Math.min(b.width * .8, SC.study.r * 2 * map.w), sl = el('slots', '<b></b><b></b><b></b>'), N = [4, 3, 12], Q = ['Какой сегодня день недели по счёту?', 'Сколько гостей на вечеринке?', 'В котором часу наступит Новый год?'];
    const hole = el('hole'); hole.style.cssText = `position:absolute;pointer-events:none;left:${x}px;top:${y}px;width:${S * .93}px;height:${S * .93}px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(#0b0705 30%,#1a100a 70%,#3a2413);box-shadow:inset 0 14px 34px #000`; const d = el('safe', `<svg viewBox="-110 -110 220 220" width="${S}" height="${S}"><image href="assets/obj/dialbase.webp" x="-110" y="-110" width="220" height="220"/><g class="w"><image href="assets/obj/dialwheel.webp" x="-110" y="-110" width="220" height="220"/>${[...Array(12)].map((_, i) => `<text transform="rotate(${(i + 1) * 30})" y="-55" text-anchor="middle" font-family="Corm,serif" font-size="23" style="font-variant-numeric:lining-nums" fill="#f6e6c8">${i + 1}</text>`).join('')}</g></svg>`);
    d.style.left = x + 'px'; d.style.top = y + 'px'; sl.style.top = Math.min(y + S / 2 + 22, b.height - 286) + 'px'; const q = el('ask', Q[0]); q.style.top = parseFloat(sl.style.top) + 74 + 'px'; const w = d.querySelector('.w'), h = hint('Крути диск пальцем, чтобы нужное число встало под красную метку'); const btn = el('btn', 'Ввести', 'button'); btn.style.cssText = 'position:absolute;left:50%;width:180px;margin-left:-90px;bottom:calc(var(--sb) + 96px)';
    let a = 0, la = 0, cur = 12, got = [], bad = 0; const rot = () => { w.setAttribute('transform', `rotate(${a})`); const n = ((Math.round(-a / 30) % 12) + 12) % 12 || 12; if (n !== cur){ cur = n; SND.tick(); navigator.vibrate?.(8); } btn.textContent = 'Ввести ' + cur; }; rot(); const slots = [...sl.children]; slots[0].className = 'on';
    drag(d, { down:(p, q) => { la = Math.atan2(q - y, p - x); }, move:(p, q) => { const n = Math.atan2(q - y, p - x); let g = n - la; if (g > Math.PI) g -= 6.2832; if (g < -Math.PI) g += 6.2832; a += g * 57.3; la = n; rot(); }, up:() => { a = Math.round(a / 30) * 30; rot(); } });
    await new Promise(ok => { btn.onclick = async () => { if (got.length > 2) return; SND.click(); slots[got.length].textContent = cur; slots[got.length].className = ''; got.push(cur); if (got.length < 3){ slots[got.length].className = 'on'; q.textContent = Q[got.length]; return; } await wait(450); if (got.join() === N.join()) return ok(); SND.tone(150, .3, .1, 'square'); got = []; q.textContent = Q[0]; slots.forEach((s, i) => { s.textContent = ''; s.className = i ? '' : 'on'; });
      if (!bad++) say('J', 'Неделю считаем с понедельника. Гостей пересчитай сама, это быстро. А час сегодня у всех один.'); else say('E', 'Четыре, три, двенадцать. Всё, я молчу.'); }; });
    floatClear(); btn.remove(); q.remove(); h.remove(); SND.click(); setTimeout(() => SND.tone(90, .6, .25), 200); d.style.transition = 'transform 1.4s cubic-bezier(.6,0,.2,1),opacity .6s 1s'; d.style.transform = 'translate(-50%,-50%) perspective(700px) rotateY(-95deg)'; d.style.transformOrigin = '0 50%'; await wait(900); for (let i = 0; i < 4; i++) FX.spray(x, y, 16, [255,214,140], 180); await wait(700); clear(); const e = el('env', ENV); await wait(1900); e.remove();
  },
  async two(){
    const z = el('full'), T = { J:[...map(...SC.midnight.J)], E:[...map(...SC.midnight.E)] }, m = {}, n = el('big'), h = hint('Положи на экран два пальца сразу: один на Джулиана, другой на Эзру'), on = { J:null, E:null }, latch = {}; n.style.placeItems = 'start center'; n.style.paddingTop = '16%';
    for (const k of ['J', 'E']){ const p = m[k] = el('pt'); p.style.cssText = `left:${T[k][0]}px;top:${T[k][1]}px;--c:${k === 'J' ? '#cfdcff' : '#ffc27a'}`; }
    const who = (x, y) => Math.hypot(x - T.J[0], y - T.J[1]) < Math.hypot(x - T.E[0], y - T.E[1]) ? 'J' : 'E'; z.style.touchAction = 'none'; let solo = 0, told = 0, t = 10.99, sh = 11;
    z.addEventListener('pointerdown', e => { const k = who(...pos(e)); if (Math.hypot(pos(e)[0] - T[k][0], pos(e)[1] - T[k][1]) > 130) return; e.pointerType === 'mouse' ? latch[k] = !latch[k] : on[k] = e.pointerId; navigator.vibrate?.(15); SND.purr(); });
    const up = e => { for (const k in on) if (on[k] === e.pointerId) on[k] = null; }; z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up); SND.vol(.18, 2);
    await loop(dt => { const a = on.J !== null || latch.J, b = on.E !== null || latch.E; m.J.classList.toggle('on', !!a); m.E.classList.toggle('on', !!b);
      if (a && b){ solo = 0; h.style.opacity = 0; floatClear(); t -= dt; const s = Math.ceil(t); if (s !== sh && s > 0){ sh = s; n.textContent = Math.min(10, s); SND.bell(); navigator.vibrate?.(30); } if (Math.random() < .5) for (const k of ['J', 'E']) FX.spray(...T[k], 1, k === 'J' ? [207,220,255] : [255,194,122], 120, 20); }
      else { h.style.opacity = 1; if (a || b){ solo += dt; if (solo > 1.6 && told < 4){ solo = -4; told++; a ? say('E', told > 2 ? 'Второй рукой, {name}. Я тут.' : 'А я?') : say('J', told > 2 ? 'Две руки, {name}. Часы подождут.' : 'Прекрасно. А вторая рука?'); } if (solo > 7 || told > 3){ latch.J = latch.E = true; } } }
      return t <= 0; });
    clear(); setClock('00:00');
  },
  async sky(){
    const z = el('full'), h = hint('Касайся неба, и салют взлетит там, где ты захочешь'); let n = 0; FX.auto(.7); const b = box();
    drag(z, { down:(x, y) => { FX.launch(x, Math.min(y, b.height * .62)); if (++n === 2) h.style.opacity = 0; } });
    setTimeout(() => FX.launch(b.width * .5, b.height * .2, 'heart', [255,170,150]), 900); setTimeout(() => FX.auto(0), 2300); setTimeout(() => FX.words('2027', b.height * .2), 3600); setTimeout(() => FX.auto(.8), 8600); await wait(4600);
    const L = [['J', 'Красиво. Но я смотрел не на небо.'], ['E', 'Громко. Мне нравится.'], ['J', 'Первый Новый год без единой речи. Рекомендую.'], ['E', 'Загадала? Не говори. Просто кивни.']]; for (const [w, t] of L){ await wait(5200); say(w, t); }
    const o = el('btn', 'Дальше', 'button'); o.style.cssText = 'position:absolute;left:50%;width:170px;margin-left:-85px;bottom:calc(var(--sb) + 30px)'; h.remove(); await new Promise(r => o.onclick = r); FX.auto(.35); floatClear(); clear();
  },
  async gift(){
    const e = el('env', ENV), h = hint('Подержи палец на печати, чтобы сломать её'), z = el('full'); let on = false, k = 0; const b = box(), r = ring(b.width / 2, b.height * .44 + 14); drag(z, { down:(x, y) => { on = Math.hypot(x - b.width / 2, y - b.height * .44) < 120; }, up:() => { on = false; } });
    await loop(dt => { k = Math.max(0, k + (on ? dt / 1.3 : -dt)); r.set(k); return k >= 1; }); SND.click(); FX.spray(b.width / 2, b.height * .44, 60, [255,120,90], 240); clear(); await finalLetter();
  }
};
const ENV = '<svg viewBox="0 0 340 226"><image href="assets/obj/env.webp" width="340" height="226"/><image href="assets/obj/seal.webp" x="126" y="82" width="88" height="88"/><text x="170" y="200" text-anchor="middle" font-family="Marck,cursive" font-size="21" fill="#5a4030">открыть после полуночи</text></svg>';
