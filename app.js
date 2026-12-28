// Client preview of static/app.js, written by tools/client-preview.mjs
const ROOT = new URL('.', import.meta.url).href;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ja = document.documentElement.lang === 'ja', T = (en, j) => ja ? j : en, B = document.body.dataset;
const store = { get: (k, s = localStorage) => { try { return s.getItem(k); } catch { return null; } }, set: (k, v, s = localStorage) => { try { s.setItem(k, v); } catch {} } };

// ---- Consent and events. Nothing is sent without consent; only an event name and a page or product id are ever sent.
const sent = new Set();
function track(name, id = '') { const key = name + id; if (store.get('rx-consent') !== 'yes' || sent.has(key)) return; sent.add(key);
  /* preview: nothing is counted */ }
const consentUI = () => { const c = store.get('rx-consent'); $('.consent').hidden = true; const s = $('.state'); if (s) s.textContent = c === 'yes' ? s.dataset.yes : s.dataset.no; };
$$('[data-consent]').forEach(b => b.addEventListener('click', () => { store.set('rx-consent', b.dataset.consent); consentUI(); document.prerendering ? document.addEventListener('prerenderingchange', () => { consentUI(); pageEvents(); }, { once:true }) : pageEvents(); /* a page opened ahead of time is not a visit */ $('#live').textContent = T('Choice saved.', '設定を保存しました。'); }));
const pageEvents = () => { if (B.page === 'product') track('product_view', B.id); if (B.page === 'demo') track('demo_start'); };
consentUI(); pageEvents();

// ---- First touch campaign values, kept for this visit only
const qs = new URLSearchParams(location.search), utm = {};
for (const k of ['utm_source','utm_medium','utm_campaign','utm_term','utm_content']) if (qs.get(k)) utm[k] = qs.get(k).slice(0, 100);
if (Object.keys(utm).length) store.set('rx-utm', JSON.stringify(utm), sessionStorage);

// ---- Menus
const nav = $('#nav'), burger = $('.burger'), menuBtns = $$('.m-b');
const shut = (focus) => { const o = menuBtns.find(b => b.ariaExpanded === 'true'); menuBtns.forEach(b => b.setAttribute('aria-expanded', 'false')); if (focus) o?.focus(); return o; };
const burgerSet = on => { nav.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.documentElement.style.overflow = on ? 'hidden' : ''; if (on) { nav.scrollTop = 0; if (!menuBtns.some(b => b.ariaExpanded === 'true')) menuBtns[0].setAttribute('aria-expanded', 'true'); } }; // products are one tap away on a phone
menuBtns.forEach(b => b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') === 'true'; shut(); b.setAttribute('aria-expanded', !open); }));
burger.addEventListener('click', () => burgerSet(!nav.classList.contains('open')));
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (nav.classList.contains('open')) { burgerSet(false); burger.focus(); } else shut(true); });
document.addEventListener('click', e => { if (!e.target.closest('.m,.burger')) shut(); if (e.target.closest('#nav a')) burgerSet(false); });
nav.addEventListener('focusout', e => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) { shut(); if (e.relatedTarget !== burger) burgerSet(false); } });
const wide = matchMedia('(min-width:1021px)'); wide.addEventListener('change', () => burgerSet(false));
{ const box = document.createElement('div'); box.className = 'in-nav'; const d = $('[data-demo]').cloneNode(true), s = $('.t-s').cloneNode(true), l = $('[data-lang]').cloneNode(true); s.append(s.ariaLabel); s.removeAttribute('aria-label'); box.append(d, s, l); nav.append(box);
  $$('[data-lang]').forEach(a => a.addEventListener('click', () => { a.href = a.pathname + location.search + location.hash; })); }

// ---- Demo links carry the page they came from
$$('a[href*="/request-a-demo/"]').forEach(a => a.addEventListener('click', () => store.set('rx-from', location.pathname, sessionStorage)));

// ---- Dialogs, recordings
let opener = null;
$$('[data-open]').forEach(b => b.addEventListener('click', () => { const d = $('#' + b.dataset.open); opener = b; const v = $('video[data-src]', d); d.showModal(); if (v) { if (!v.src) { v.poster = v.dataset.poster || ''; v.src = v.dataset.src; } v.play().catch(() => {}); } }));
$$('dialog').forEach(d => { d.addEventListener('close', () => { $$('video', d).forEach(v => v.pause()); opener?.focus(); }); $('[data-close]', d).addEventListener('click', () => d.close()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); });
$$('video,audio').forEach(m => { const fail = () => { const f = $('.fail', m.parentElement); if (f) { f.hidden = false; $('details', m.parentElement)?.setAttribute('open', ''); } }; m.addEventListener('error', fail);
  if ('film' in m.dataset) { m.addEventListener('play', () => track('film_start')); m.addEventListener('ended', () => track('film_complete')); }
  const dur = $('[data-dur]'); if (dur && m.tagName === 'AUDIO') { const s = () => { if (isFinite(m.duration)) dur.textContent = T(`${Math.round(m.duration)} seconds`, `${Math.round(m.duration)}秒`); }; m.addEventListener('loadedmetadata', s); s(); } });

// ---- Tabs. Each one has its own address (#prepare-reports), and the choice is kept for this visit. Nothing changes on a timer.
$$('[data-tabs]').forEach(t => { const tabs = $$('[role=tab]', t), keep = t.dataset.keep, at = b => b.getAttribute('aria-controls');
  const pick = (x, save = true) => { tabs.forEach(b => { const on = b === x; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#' + at(b)).hidden = !on; }); $$('.match', $('#' + at(x))).forEach(link); if (keep && save) { history.replaceState(history.state, '', '#' + at(x)); store.set('rx-' + keep, at(x), sessionStorage); track('example_open', at(x)); } };
  tabs.forEach((b, i) => { b.addEventListener('click', () => pick(b)); b.addEventListener('keydown', e => { const n = { ArrowRight:i + 1, ArrowLeft:i - 1, Home:0, End:tabs.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); const to = tabs[(n + tabs.length) % tabs.length]; pick(to); to.focus(); }); });
  if (keep) { const by = id => tabs.find(b => at(b) === id), go = () => { const b = by(location.hash.slice(1)); if (b) { pick(b, false); $('#' + at(b)).scrollIntoView({ block:'start' }); } }; const old = !location.hash && by(store.get('rx-' + keep, sessionStorage)); if (old) pick(old, false); go(); addEventListener('hashchange', go); } });

// ---- Examples: a line joins the source to the matching result
function link(m) { const seen = q => $$(q, m).find(e => e.getClientRects().length), a = $('.arr', m), s = seen('.src .on'), o = seen('.out .on') || seen('.out .find'), g = a && $('svg', a); if (g && a.dataset.d && !s) { a.classList.remove('link'); g.outerHTML = a.dataset.d; } if (!g || !s || !o || !a.offsetWidth) return; a.dataset.d ??= g.outerHTML;
  if (a.offsetWidth > 120 || getComputedStyle(m).gridTemplateColumns.split(' ').length < 3) { if (a.classList.contains('link')) { a.classList.remove('link'); g.outerHTML = a.dataset.d; } return; }
  const r = a.getBoundingClientRect(), mid = e => { const b = [...e.getClientRects()].at(-1); return b.top + b.height / 2 - r.top; }, y1 = mid(s), y2 = mid(o), w = r.width; a.classList.add('link'); g.setAttribute('viewBox', `0 0 ${w} ${r.height}`);
  g.innerHTML = `<path pathLength="1" d="M5 ${y1}C${w * .55} ${y1} ${w * .45} ${y2} ${w - 7} ${y2}"/><path pathLength="1" d="M${w - 14} ${y2 - 7}l7 7-7 7"/><circle cx="5" cy="${y1}" r="4.5" fill="currentColor" stroke="none"/>`; }
const links = () => $$('.match').forEach(link); links(); document.fonts?.ready.then(links); addEventListener('resize', links, { passive:true });
{ const m = $('.hero .match'), b = m && $('[data-replay]', m); if (m) { const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, play = () => { clearTimeout(play.t); m.classList.remove('run'); void m.offsetWidth; m.classList.add('run'); play.t = setTimeout(() => m.classList.remove('run'), 2100); }; if (!calm) { play(); b.hidden = false; b.addEventListener('click', () => { play(); track('example_replay'); }); } } }
$$('.pick').forEach(m => $$('[data-f]', m).forEach(b => b.addEventListener('click', () => { $$('[data-f]', m).forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); $$('mark', m).forEach(x => x.classList.toggle('on', x.dataset.m === b.dataset.f)); link(m); $('#live').textContent = T(`Source: “${$('mark.on', m).textContent}”`, `元の言葉:「${$('mark.on', m).textContent}」`); })));
// The first screen: the visitor pulls the capsule open. It loads as soon as the page is ready, then turns slowly by itself. The small button stops that.
$$('[data-pull]').forEach(m => { const small = matchMedia('(max-width:860px)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, mouse = !small && !calm && matchMedia('(hover:hover) and (pointer:fine)').matches, net = navigator.connection, lean = net?.saveData || /2g|3g/.test(net?.effectiveType || ''), cap = $('.zone', m), cv = $('canvas', m), bar = $('input[type=range]', m), grab = $('.grab', m), bs = $$('[data-at]', m), says = $$('[data-say]', m);
  // t is the slider, 0 to 100. The scene in capsule.js is drawn live, a new picture for every screen refresh. Less motion, or no 3D on the device: three still pictures instead.
  const secs = t => t < 5 ? t * .22 : t < 50 ? 1.1 + (t - 5) / 45 * 3.9 : 5 + (t - 50) * .06, clamp = (x, a, b) => Math.max(a, Math.min(b, x)); let t = 0, was = 0, live = null, asked = null, raf = 0, last = 0, d = null, trip = null, now = { t:0, a:0, e:0 }, aim = { a:0, e:0 }, wide = 0, q = 1, rested = 0, ph = 0, seen = true, hushed = false, slow = false, lag = 0, good = 0, again = 240; const rest = {}, hush = $('.hush', m);
  const stills = () => { if (rest.on) return; rest.on = true; for (const [k, n] of [[50, 'mid'], [100, 'end']]) { const i = new Image(); i.className = 'fin'; i.alt = ''; i.src = `${ROOT}3d/home-${n}-${small ? 'tall-780' : innerWidth * devicePixelRatio > 1500 ? 2200 : 1500}.webp`; i.decode().then(() => { cv.after(i); rest[k] = i; plain(); }, () => {}); } }, plain = () => { if (live) return; const s = rest[Math.round(t / 50) * 50]; for (const k of [50, 100]) rest[k]?.classList.toggle('show', rest[k] === s); m.classList.toggle('on', !!s); };
  const fit = () => { const r = cv.getBoundingClientRect(); wide = Math.min(small ? 1000 : 1920, Math.max(r.width, r.height * (small ? 1.08 : 16 / 9)) * Math.min(devicePixelRatio, 2)); }, size = k => live.size(Math.round(wide * k / 8) * 8), drop = () => { live = null; hush.hidden = true; trip = null; clearTimeout(rested); stills(); show(Math.round(t / 50) * 50); plain(); }, paint = k => { try { size(k); live.draw(secs(now.t), now.a, now.e); return true; } catch { drop(); } };   // drop: the device gave up on 3D, so the still pictures take over
  const load = () => asked ||= calm ? (stills(), Promise.resolve(false)) : import('./capsule.js').then(x => x.capsule(cv, small)).then(x => { live = x; fit(); size(1); live.draw(0); m.classList.remove('wait'); hush.hidden = false; new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(m); addEventListener('resize', () => { fit(); wake(); }); cv.addEventListener('webglcontextlost', drop); return true; }).catch(() => { m.classList.remove('wait'); stills(); return false; });
  // One loop: the picture glides after the slider and the mouse, and stops when it has caught up. Slower computers get a lighter picture while it moves (q) and the full one as soon as it rests
  const step = n => { raf = 0; if (!live) return; const dt = Math.min(.05, (n - last) / 1000 || .016); if (last) { late = n - last > 21 ? late + 1 : Math.max(0, late - 1); if (late > 4 && q > .55) { q *= .8; late = good = 0; } else if (!late && q < 1 && ++good > again) { q = Math.min(1, q / .8); good = 0; again *= 3; } lag = n - last > 45 ? lag + 1 : Math.max(0, lag - 1); if (lag > 20) slow = true; } last = n; clearTimeout(rested);
    if (trip) { const k = Math.min(1, (trip.k += dt / trip.len)), r = .22, e = k < r ? k * k / (2 * r * (1 - r)) : k > 1 - r ? 1 - (1 - k) ** 2 / (2 * r * (1 - r)) : (k - r / 2) / (1 - r); show(trip.from + (trip.to - trip.from) * e); now.t = t; if (k === 1) trip = null; }
    const g = 1 - Math.exp(-dt * 16), s = 1 - Math.exp(-dt * 5.5), drifts = seen && !hushed && !slow; if (drifts) ph += dt; const to = { a:clamp(aim.a + .5 * Math.sin(ph * .8), -1, 1), e:clamp(aim.e + .4 * Math.sin(ph * .55), -1, 1) }; now.t += (t - now.t) * g; now.a += (to.a - now.a) * s; now.e += (to.e - now.e) * s; const still = !drifts && !trip && Math.abs(t - now.t) < .02 && Math.abs(to.a - now.a) + Math.abs(to.e - now.e) < .002; if (still) now = { t, ...to }; if (!paint(q)) return; m.classList.add('on'); if (still) { last = 0; if (q < 1) rested = setTimeout(() => { if (!raf && live) paint(1); }, 90); } else raf = requestAnimationFrame(step); }, wake = () => { if (live && !raf) raf = requestAnimationFrame(step); }; let late = 0;
  const show = v => { t = clamp(v, 0, 100); m.classList.toggle('open', t > 0); bar.value = t; bar.style.setProperty('--p', t + '%'); const s = t < 25 ? 0 : t < 75 ? 50 : 100; if (s !== was) { was = s; says.forEach(x => x.classList.toggle('on', +x.dataset.say === s)); bs.forEach(x => +x.dataset.at === s ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current')); bar.setAttribute('aria-valuetext', bs.find(x => +x.dataset.at === s).textContent); track('example_open', 'capsule-' + s); } }, set = v => { trip = null; load().then(wake); show(v); plain(); };
  let turn = 0; const near = () => Math.round(t / 50) * 50, play = async to => { const me = ++turn; if (!live && !calm) m.classList.add('wait'); const ok = await load(); m.classList.remove('wait'); if (!ok || !live) return set(to); if (me !== turn) return; const far = Math.abs(to - t); if (far < .01) return wake(); trip = { from:t, to, k:0, len:far * (to > t ? .062 : .026) + .25 }; wake(); }, hold = v => { turn++; set(v); };
  if (mouse) { m.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || d?.moved) return; const r = m.getBoundingClientRect(); aim = { a:clamp((e.clientX / innerWidth * 2 - 1) * 1.1, -1, 1), e:clamp(1 - (e.clientY - r.top) / r.height * 2, -1, 1) * .8 }; if (live) wake(); else if (!lean) load().then(wake); }); m.addEventListener('pointerleave', () => { aim = { a:0, e:0 }; wake(); }); }
  bar.addEventListener('input', () => hold(+bar.value)); bar.addEventListener('change', () => play(near())); bar.addEventListener('keydown', e => { const n = { ArrowRight:near() + 50, ArrowUp:near() + 50, ArrowLeft:near() - 50, ArrowDown:near() - 50, Home:0, End:100 }[e.key]; if (n === undefined) return; e.preventDefault(); play(clamp(n, 0, 100)); });
  bs.forEach(b => b.addEventListener('click', () => play(+b.dataset.at)));
  cap.addEventListener('pointerdown', e => { if (e.button) return; load(); d = { x:e.clientX, t, moved:false }; });
  cap.addEventListener('pointermove', e => { if (!d) return; const x = e.clientX - d.x; if (!d.moved && Math.abs(x) > 6) { d.moved = true; d.t = t; cap.setPointerCapture(e.pointerId); } if (d.moved) hold(d.t + x / Math.min(520, innerWidth * .7) * 100); });
  cap.addEventListener('pointerup', e => { if (!d) return; const { moved } = d; d = null; if (moved) play(near()); else if (!e.target.closest('.grab')) play(t > 75 ? 0 : near() + 50); }); cap.addEventListener('pointercancel', () => { if (d?.moved) play(near()); d = null; }); cap.addEventListener('dragstart', e => e.preventDefault());
  hush.addEventListener('click', () => { hushed = !hushed; hush.setAttribute('aria-pressed', hushed); wake(); });
  grab.addEventListener('click', () => { if (t === 0) { play(50); bar.focus({ preventScroll:true }); } }); grab.hidden = false; cap.classList.add('pullable'); show(0);
  if (!lean) { const soon = () => setTimeout(() => load().then(wake), 60); document.readyState === 'complete' ? soon() : addEventListener('load', soon, { once:true }); } });
// Hours given back, from the visitor's own numbers
$$('[data-hours]').forEach(f => { const [lo, hi] = f.dataset.hours.split(',').map(x => x / 100), o = k => $(`[data-o=${k}]`, f), n = $$('input', f), fmt = x => Math.round(x).toLocaleString(ja ? 'ja-JP' : 'en-US'); const go = () => { n.forEach(i => { i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%'); i.previousElementSibling.textContent = fmt(+i.value); }); const all = n[0].value * n[1].value / 60; o('back').textContent = fmt(all * lo) + (ja ? '~' : '–') + fmt(all * hi); }; f.addEventListener('input', go); f.addEventListener('submit', e => e.preventDefault()); go(); });
// You are the reviewer: find the detail that does not match the email
$$('[data-spot]').forEach(m => { const say = $('.say', m), first = say.textContent, tag = $('[data-tag]', m), draft = tag.textContent, bs = $$('[data-f]', m), won = $('.won', m), keep = new Map(bs.map(b => [b, $('b', b).textContent]));
  const mark = k => $$('mark', m).forEach(x => x.classList.toggle('on', x.dataset.m === k));
  bs.forEach(b => b.addEventListener('click', () => { const v = $('b', b); bs.forEach(x => x.classList.toggle('on', x === b)); mark(b.dataset.f); b.classList.add('ok'); say.textContent = b.dataset.say;
    if (b.dataset.fix && won.hidden) { const a = document.createElement('s'), z = document.createElement('em'); a.textContent = keep.get(b); z.textContent = b.dataset.fix; v.replaceChildren(a, ' ', z); tag.textContent = tag.dataset.tag; m.classList.add('done'); won.hidden = false; track('example_open', 'spot'); }
    else if (won.hidden) say.textContent += T(' Keep looking.', 'ほかも確認しましょう。'); link(m); }));
  $('[data-again]', m).addEventListener('click', () => { bs.forEach(b => { $('b', b).textContent = keep.get(b); b.classList.remove('on', 'ok'); }); mark(''); m.classList.remove('done'); won.hidden = true; tag.textContent = draft; say.textContent = first; link(m); bs[0].focus({ preventScroll:true }); }); });
// Choose a row or a product, and the result follows
$$('[data-choose]').forEach(m => { const go = k => { $$('[data-c]', m).forEach(x => x.setAttribute('aria-pressed', x.dataset.c === k)); $$('[data-row]', m).forEach(x => x.classList.toggle('on', x.dataset.row === k)); $$('[data-out-for]', m).forEach(x => { x.hidden = x.dataset.outFor !== k; }); link(m); };
  $$('[data-c]', m).forEach(b => b.addEventListener('click', () => go(b.dataset.c))); $$('.pickrow [data-row]', m).forEach(r => r.addEventListener('click', e => { if (!e.target.closest('button')) go(r.dataset.row); })); });
$$('[data-due]').forEach(m => $$('[data-d]', m).forEach(b => b.addEventListener('click', () => { $$('[data-d]', m).forEach(x => x.setAttribute('aria-pressed', x === b)); $$('[data-s]', m).forEach(x => x.hidden = !!b.dataset.d && x.dataset.s !== b.dataset.d); })));
// The product map: choose a job, see which products it works with. Lines are drawn between the real button positions.
$$('[data-map]').forEach(m => { const box = $('.map-b', m), svg = $('.map-l', m), bs = $$('[data-p]', m), at = e => { const a = e.getBoundingClientRect(), b = box.getBoundingClientRect(); return { l:a.left - b.left, r:a.right - b.left, t:a.top - b.top, y:a.top - b.top + a.height / 2 }; }; let on;
  // Lines run through the gaps between the columns, never behind a box
  const draw = () => { if (getComputedStyle(svg).display === 'none') return; const hub = $('.map-h', m), cols = $$('.map-g>div', m).map(at), gap = (cols[1].l - cols[0].r) / 2, col = a => cols.findIndex(c => Math.abs(c.l - a.l) < 4), out = (a, x) => x > a.l ? a.r : a.l;
    const line = (a, b) => { const c = col(a), d = col(b), x = c === d ? (c ? a.l - gap / 2 : a.r + gap / 2) : cols[Math.min(c, d)].r + gap, s = b.y > a.y ? 1 : -1, r = Math.min(12, Math.abs(b.y - a.y) / 2), p = x > a.l ? 1 : -1, q = x > b.l ? 1 : -1; return `<path d="M${out(a, x)} ${a.y}H${x - p * r}Q${x} ${a.y} ${x} ${a.y + s * r}V${b.y - s * r}Q${x} ${b.y} ${x - q * r} ${b.y}H${out(b, x)}"/><circle cx="${out(b, x)}" cy="${b.y}" r="5"/>`; };
    const down = a => { const c = col(a), x = c ? cols[c].l - gap / 2 : cols[c].r + gap / 2, p = x > a.l ? 1 : -1, y = at(hub).t; return `<path d="M${out(a, x)} ${a.y}H${x - p * 12}Q${x} ${a.y} ${x} ${a.y + 12}V${y}"/><circle cx="${x}" cy="${y}" r="5"/>`; };
    svg.innerHTML = bs.filter(b => b.classList.contains('near')).map(b => on === hub ? down(at(b)) : b === hub ? down(at(on)) : line(at(on), at(b))).join(''); };
  const go = (b, tap) => { on = b; const n = b.dataset.near.split(' '); bs.forEach(x => { x.setAttribute('aria-pressed', x === b); x.classList.toggle('near', n.includes(x.dataset.p)); }); $$('[data-for]', m).forEach(x => { x.hidden = x.dataset.for !== b.dataset.p; }); draw(); if (tap && innerWidth < 861) $('.map-o', m).scrollIntoView({ block:'nearest', behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  bs.forEach(b => b.addEventListener('click', () => go(b, true))); go(bs.find(b => b.getAttribute('aria-pressed') === 'true')); new ResizeObserver(draw).observe(box); });

// ---- Filters live in the address, so reload and Back restore them
const setQ = o => { const u = new URL(location); for (const [k, v] of Object.entries(o)) v ? u.searchParams.set(k, v) : u.searchParams.delete(k); history.replaceState(history.state, '', u); };
const say = (r, n, all) => { const c = $('.count', r); if (c) c.textContent = n === all ? T(`Showing all ${n}`, `全${n}件を表示`) : T(`Showing ${n} of ${all}`, `${all}件中${n}件を表示`); };
$$('[data-explorer]').forEach(r => { const bs = $$('[data-g]', r).filter(b => b.tagName === 'BUTTON'), li = $$('.mod', r);
  const go = g => { let n = 0; bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g)); li.forEach(x => { const on = !g || x.dataset.group.split(' ').includes(g); x.hidden = !on; n += on; }); say(r, n, li.length); };
  bs.forEach(b => b.addEventListener('click', () => { go(b.dataset.g); setQ({ group:b.dataset.g }); })); const q = qs.get('group') || ''; go(bs.some(b => b.dataset.g === q) ? q : ''); });
$$('[data-filter]').forEach(r => { const ss = $$('.fbar select', r), li = $$('.item', r), key = { format:'type', product:'products', domain:'domains', location:'location', team:'team', need:'need', org:'org' }, find = $('[type=search]', r);
  const go = () => { let n = 0; li.forEach(x => { const on = ss.every(s => !s.value || (x.dataset[key[s.name]] || '').split(' ').includes(s.value)) && (!find?.value.trim() || find.value.trim().toLowerCase().split(/\s+/).every(w => x.textContent.toLowerCase().includes(w))); x.hidden = !on; n += on; }); say(r, n, li.length); const e = $('.none', r); if (e) e.hidden = n > 0; };
  ss.forEach(s => { const q = qs.get(s.name); if (q && [...s.options].some(o => o.value === q)) s.value = q; else s.value = ''; s.addEventListener('change', () => { setQ({ [s.name]:s.value }); go(); }); });
  if (find) { find.value = (qs.get('find') || '').slice(0, 60); find.addEventListener('input', () => { setQ({ find:find.value.trim() }); go(); }); }
  $$('[data-reset]', r).forEach(b => b.addEventListener('click', () => { ss.forEach(s => s.value = ''); if (find) { find.value = ''; setQ({ find:'' }); } setQ(Object.fromEntries(ss.map(s => [s.name, '']))); go(); ss[0].focus({ preventScroll:true }); })); go(); });

// ---- Return to the same place in a list
{ const k = () => 'rx-y:' + location.pathname + location.search; addEventListener('pagehide', () => store.set(k(), scrollY, sessionStorage));
  const back = performance.getEntriesByType('navigation')[0]?.type === 'back_forward'; if (back) { const y = +store.get(k(), sessionStorage); if (y) requestAnimationFrame(() => scrollTo(0, y)); } }

// ---- Sessions move to the archive when they end, even between builds
{ const now = Date.now(); const old = $('[data-old]'), up = $('[data-up]');
  $$('.item[data-end]').forEach(x => { if (Date.parse(x.dataset.end) > now) return; const a = $('.it-a', x); a.textContent = a.dataset.past; if (up?.contains(x) && old) { let u = $('ul', old); if (!u) { old.innerHTML = '<ul class="items"></ul>'; u = old.firstChild; } u.prepend(x); } });
  if (up && !$('.item', up) && $('ul', up)) up.textContent = T('Nothing scheduled right now.', '現在、予定はありません。');
  $$('[data-until]').forEach(x => { if (Date.parse(x.dataset.until) <= now) x.textContent = T('This session has ended.', '終了しました。'); }); }

// ---- Calculators
export const totals = (once, year, n) => once + year * n;
export const roi = (b, c) => c > 0 && b >= 0 ? (b - c) / c * 100 : null;
$$('[data-calc]').forEach(f => { const out = k => $(`[data-out=${k}]`, f), money = n => new Intl.NumberFormat(ja ? 'ja-JP' : 'en-US', { style:'currency', currency:'USD', maximumFractionDigits:0 }).format(n * 1000);
  const go = () => { const n = +new FormData(f).get('years'); let bad = false; const s = {}; for (const side of ['build','buy']) { const v = { once:0, year:0 }; $$(`[data-side=${side}]`, f).forEach(i => { const x = i.value === '' ? 0 : +i.value, e = !(x >= 0) || i.validity.badInput; i.setAttribute('aria-invalid', e); bad ||= e; v[i.closest('tbody').dataset.k] += x; }); s[side] = { ...v, t:totals(v.once, v.year, n) }; }
    $('#calc-e').hidden = !bad; if (bad) { ['build','buy','diff'].forEach(k => out(k).textContent = '—'); out('annual').textContent = ''; $$('[data-bar]', f).forEach(b => b.style.setProperty('--w', '0')); return; }
    const m = Math.max(s.build.t, s.buy.t, 1); for (const k of ['build','buy']) { out(k).textContent = money(s[k].t); $(`[data-bar=${k}]`, f).style.setProperty('--w', s[k].t / m * 100 + '%'); }
    out('diff').textContent = money(Math.abs(s.build.t - s.buy.t)); out('annual').textContent = T(`Each year: ${money(s.build.year)} to build, ${money(s.buy.year)} to subscribe.`, `年間:内製 ${money(s.build.year)}、導入 ${money(s.buy.year)}`); };
  f.addEventListener('input', go); f.addEventListener('submit', e => e.preventDefault()); go(); });
$$('[data-roi]').forEach(f => { const o = $('output', f); const go = () => { const r = roi(+$('#ben').value, +$('#cst').value); o.textContent = r === null ? o.dataset.na : Math.round(r) + '%'; const v = [+$('#ben').value, +$('#cst').value], top = Math.max(...v, 1); ['ben','cst'].forEach((k, i) => $(`[data-w=${k}]`, f).style.setProperty('--w', Math.max(0, v[i]) / top * 100 + '%')); }; f.addEventListener('input', go); f.addEventListener('submit', e => e.preventDefault()); go(); });

// ---- Forms
$$('[data-lead]').forEach(f => { const kind = f.dataset.lead, btn = $('button', f), label = btn.textContent, fail = $('.fail', f);
  const pick = (n, v) => { const s = f.elements[n]; if (s && v && [...s.options].some(o => o.value === v)) s.value = v; };
  pick('area', qs.get('area') || 'tour'); for (const n of ['product','domain']) if (f.elements[n] && /^[a-z0-9-]{1,40}$/.test(qs.get(n) || '')) f.elements[n].value = qs.get(n); const ev = qs.get('event'); if (ev && /^[a-z0-9-]{1,80}$/.test(ev)) f.elements.context.value = ev;
  const msg = { required:T('Please fill this in.', '入力してください。'), email:T('Enter an email like name@company.com.', 'name@company.com の形式で入力してください。'), choose:T('Please choose one.', '選択してください。') };
  const show = (n, m) => { const i = f.elements[n], e = $(`#${n}-e`, f); if (!i || !e) return; e.textContent = m || ''; e.hidden = !m; m ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); };
  const test = i => !i.value.trim() ? (i.tagName === 'SELECT' ? msg.choose : msg.required) : i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value.trim()) ? msg.email : '';
  const req = $$('[required]', f); req.forEach(i => i.addEventListener('input', () => { if (i.ariaInvalid) show(i.name, test(i)); }));
  const sum = $('.esum', f), errors = o => { const ul = $('ul', sum); ul.textContent = ''; $$('.f :is(input,select)', f).forEach(i => { if (!o[i.name]) return; show(i.name, o[i.name]); const li = document.createElement('li'), a = document.createElement('a'); a.href = '#' + i.id; a.textContent = `${$(`label[for=${i.id}]`, f).textContent}: ${o[i.name]}`; a.addEventListener('click', e => { e.preventDefault(); i.focus(); }); li.append(a); ul.append(li); }); sum.hidden = false; sum.focus(); };
  const key = 'rx-key:' + kind + ':' + location.pathname; const id = () => { let k = store.get(key, sessionStorage); if (!k) { k = crypto.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2); store.set(key, k, sessionStorage); } return k; };
  let busy = false;
  f.addEventListener('submit', async e => { e.preventDefault(); if (busy) return; sum.hidden = true; const bad = {}; req.forEach(i => { const m = test(i); show(i.name, m); if (m) bad[i.name] = m; }); if (Object.keys(bad).length) return errors(bad);
    // preview: the details stay in this page and are cleared
    f.reset(); let done = $('.sent', f); if (!done) { done = document.createElement('p'); done.className = 'sent'; done.tabIndex = -1; done.setAttribute('role', 'status'); done.style.cssText = 'margin-top:16px;padding:14px 18px;border-radius:12px;background:#eef8e6;color:#15161a;font-weight:600'; f.append(done); } done.textContent = T('This is a preview, so nothing was sent or saved. On the live site, the request would go to the RxLogix team.', 'プレビューのため、送信も保存もされていません。公開サイトでは RxLogix の担当者に届きます。'); done.focus(); });
});
{ const r = $('[data-ref]'), v = qs.get('ref'); if (r && /^RX-[A-Z0-9-]{4,20}$/.test(v || '')) r.textContent = v; const all = $$('[data-area]'), a = all.find(x => x.dataset.area === qs.get('area')); if (a) all.forEach(x => x.hidden = x !== a); }

// ---- Search
if (B.page === 'search') { const norm = s => s.normalize('NFKC').toLowerCase().trim(), inp = $('#q'), hits = $('#hits'), cnt = $('.srch .count'), sg = $('.sugg');
  const dist = (a, b) => { const m = a.length, n = b.length, d = Array.from({ length:m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 0; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) { d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] !== b[j-1])); if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) d[i][j] = Math.min(d[i][j], d[i-2][j-2] + 1); } return d[m][n]; };
  const idx = await fetch(`${ROOT}search.${ja ? 'ja' : 'en'}.json`).then(r => r.json());
  const rank = { product:30, domain:20, ai:12, list:10, value:8, calc:8 };
  const find = q => { const ws = q.split(/\s+/); return idx.map(p => { const t = norm(p.t), s = norm(p.s), a = p.a.map(norm); let n = 0; if (a.includes(q) || t === q) n += 200; else if (t.includes(q)) n += 90; else if (a.some(x => x.includes(q))) n += 60; const all = t + ' ' + s + ' ' + a.join(' '); const hit = ws.filter(w => all.includes(w)).length; if (hit === ws.length) n += 20; return [n && n + (rank[p.k] || 0), p]; }).filter(x => x[0]).sort((x, y) => y[0] - x[0]).slice(0, 20).map(x => x[1]); };
  const run = () => { const q = norm(inp.value); hits.textContent = ''; cnt.textContent = ''; sg.hidden = true; $('.nohits').hidden = false; $('[data-clear]').hidden = !q; if (!q) return; const r = find(q);
    if (!r.length || !r.some(p => norm(p.t) === q || p.a.map(norm).includes(q))) { const near = idx.flatMap(p => [p.t, ...p.a].map(x => [dist(q, norm(x)), x])).filter(x => x[0] > 0 && x[0] <= Math.max(1, Math.floor(q.length / 4)) && !norm(x[1]).includes(q)).sort((a, b) => a[0] - b[0])[0]; if (near) { const a = $('a', sg); a.textContent = near[1]; a.href = '?q=' + encodeURIComponent(near[1]); const pg = idx.find(p => p.t === near[1]); if (pg) a.href = ROOT + pg.u.slice(1) + 'index.html'; sg.hidden = false; } }
    cnt.textContent = (r.length === 1 ? cnt.dataset.one : cnt.dataset.many).replace('{n}', r.length); $('.nohits').hidden = r.length > 0;
    for (const p of r) { const li = document.createElement('li'), a = document.createElement('a'), t = document.createElement('span'), s = document.createElement('span'); li.className = 'item'; a.href = ROOT + p.u.slice(1) + 'index.html'; t.className = 'it-t'; t.textContent = p.t; s.className = 'it-s'; s.textContent = p.s; a.append(t, s); li.append(a); hits.append(li); } };
  $('[data-clear]').addEventListener('click', () => { inp.value = ''; setQ({ q:'' }); run(); inp.focus(); }); inp.value = (qs.get('q') || '').slice(0, 80); inp.closest('form').addEventListener('submit', e => { e.preventDefault(); setQ({ q:inp.value.trim() }); run(); }); run(); }
