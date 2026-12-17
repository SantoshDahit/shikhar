/* शिखर: one platform for three Lok Sewa exams. Titles: data/index.js. Lessons: data/l/<id>.js. Question generators: iq.js. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const dev = v => String(v).replace(/\d/g, d => '०१२३४५६७८९'[d]), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let S = { best: {}, tests: [] }; try { S = { ...S, ...JSON.parse(localStorage.getItem('shikhar_v1') || '{}') }; } catch (e) {}
const save = () => { try { localStorage.setItem('shikhar_v1', JSON.stringify(S)); } catch (e) {} };
/* Lesson files are loaded one at a time, so a members-only server can later hold back single lessons. */
const L = {}, wait = {}; window.LESSON = l => { L[l.id] = l; };
const load = ids => Promise.all(ids.map(id => L[id] ? 1 : wait[id] = wait[id] || new Promise((ok, no) => { const e = document.createElement('script'); e.src = `data/l/${id}.js`; e.onload = ok; e.onerror = () => { delete wait[id]; e.remove(); no(Error(id)); }; document.head.append(e); })));
const need = async ids => { const at = location.hash; await load(ids); return location.hash === at; };
/* Everything in SITE (texts, papers, marks, lesson lists) comes from content/site.json and can be changed in edit.html.
   w: written papers. A paper has parts [title, marks, lesson ids], or groups [key, title, lesson ids] when it differs by service. */
const have = z => Array.isArray(z) ? z.map(have).filter(v => !(typeof v === 'string' && /^[a-z]\d\d$/.test(v) && !INDEX[v])) : z && typeof z === 'object' ? Object.fromEntries(Object.entries(z).map(([k, v]) => [k, have(v)])) : z;
const { home: H, gk: GK, exams: X } = have(SITE), IQT = IQ.types;
const K = ['k', 'n', 'o'], nc = id => INDEX[id].c.length, qsOf = ids => ids.flatMap(id => L[id].cards.flatMap(c => c.q));
const grp = (k, p) => p.groups.find(g => g[0] === (S.grp || {})[k]) || p.groups[0];
const written = k => X[k].w.flatMap(p => p.groups ? grp(k, p)[2] : p.parts.flatMap(z => z[2]));
const courseIds = k => [...new Set([...(X[k].own ? X[k].own[1] : []), ...(X[k].en || []).flatMap(e => e[0]), ...GK, ...(X[k].gx ? X[k].gx[1] : []), ...written(k)])];
const doneIn = id => INDEX[id].c.filter((_, i) => S.best[id + '.' + i] >= 80).length;
const tot = k => { const c = courseIds(k); return [c.reduce((a, id) => a + doneIn(id), 0), c.reduce((a, id) => a + nc(id), 0)]; };
const iqIds = k => [...new Set(X[k].iq.flatMap(([t]) => [].concat(t).flatMap(z => z.length === 1 ? IQT.filter(i => i.g === z).map(i => i.id) : [z])))];
let exam = 'n', stop = null;

/* ---------- questions ---------- */
const order = q => shuf(q.o.map((_, i) => i)), pic = q => q.o[0].startsWith('<svg');
const opts = (q, o) => `<div class="op${pic(q) ? ' pic' : ''}">${o.map((v, i) => `<button type="button" data-v="${v}"><b>${'कखगघ'[i]}</b><span>${pic(q) ? q.o[v] : esc(q.o[v])}</span></button>`).join('')}</div>`;
const mark = (b, ok) => { b.classList.add(ok ? 'y' : 'x'); b.insertAdjacentHTML('beforeend', pen(ok ? TICK : 'M4 4.500C9 9 15 15 20.500 20M19.500 3.500C14 9 9 14.500 3.500 20.500')); };
function quiz(el, qs, done) {
  let i = 0, ok = 0;
  const show = () => {
    if (i >= qs.length) { const p = Math.round(ok / qs.length * 100); done && done(p); el.innerHTML = `<div class="fin"><b class="big">${dev(p)}%</b><p>${dev(qs.length)} मध्ये ${dev(ok)} सही। ${p >= 80 ? 'यो भाग पूरा भयो।' : 'भाग पूरा गर्न ८०% आवश्यक छ। पाठ दोहोर्‍याएर पुनः प्रयास गर्नुहोस्।'}</p><button type="button" class="bt">पुनः अभ्यास गर्नुहोस्</button></div>`; $('button', el).onclick = () => { i = ok = 0; show(); }; return; }
    const q = qs[i], o = order(q);
    el.innerHTML = `<div class="qh"><span>प्रश्न ${dev(i + 1)} / ${dev(qs.length)}</span><span>सही ${dev(ok)}</span></div><div class="bar"><i style="width:${i / qs.length * 100}%"></i></div><p class="qq"${latin(q.q)}>${esc(q.q)}</p>${q.svg || ''}${opts(q, o)}<div class="why" aria-live="polite"></div>`;
    $$('.op button', el).forEach(b => b.onclick = () => { const r = +b.dataset.v === q.a; ok += r; $$('.op button', el).forEach(z => { z.disabled = true; if (+z.dataset.v === q.a) mark(z, 1); }); if (!r) mark(b, 0);
      $('.why', el).innerHTML = `<p><b>${r ? 'सही।' : 'गलत।'}</b> ${esc(q.x)}</p><button type="button" class="bt p">${i + 1 < qs.length ? 'अर्को प्रश्न' : 'नतिजा हेर्नुहोस्'}</button>`; $('.why button', el).onclick = () => { i++; show(); }; $('.why button', el).focus({ preventScroll: true }); });
  };
  show();
}

/* ---------- pages ---------- */
const V = {}, pen = (d, c = '') => `<svg class="pen ${c}" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="${d}"/></svg>`;
const TICK = 'M3 13.500c2 1.500 3.600 3.800 5 6.500C11 12.500 15.500 6.500 22 2.500', marks = id => `<i class="mk" role="img" aria-label="${dev(nc(id))} मध्ये ${dev(doneIn(id))} भाग पूरा">${INDEX[id].c.map((_, i) => S.best[id + '.' + i] >= 80 ? pen(TICK) : '<u></u>').join('')}</i>`;
const latin = t => !/[ऀ-ॿ]/.test(t) ? ' lang="en"' : '';
/* a model answer on ruled paper, with the points an examiner looks for in the margin */
const answer = m => `<figure class="ruled ans"><figcaption><b>प्रश्न</b> ${esc(m.q.length > 260 ? m.q.split('\n')[0].slice(0, 260) : m.q)} <span>[${dev(m.marks)}]</span></figcaption><ul class="red" aria-label="उत्तरमा हुनुपर्ने बुँदा">${m.outline.map(o => `<li>${esc(o)}</li>`).join('')}</ul><div class="hand"${latin(m.ans)}>${esc(m.ans).split('\n').filter(Boolean).map(p => `<p>${p.replace(/^([^:।.]{2,48}:)/, '<b>$1</b>')}</p>`).join('')}</div></figure>`;
const rows = (k, ids) => `<ul class="ll">${ids.map(id => `<li><a href="#l/${k}/${id}/${Math.max(0, INDEX[id].c.findIndex((_, i) => !(S.best[id + '.' + i] >= 80)))}"><span${latin(INDEX[id].n)}>${esc(INDEX[id].n)}</span>${marks(id)}</a></li>`).join('')}</ul>`;
const next = k => { const z = (S.last || {})[k]; if (z && INDEX[z[0]] && courseIds(k).includes(z[0])) return z; const id = courseIds(k).find(i => doneIn(i) < nc(i)) || 'g01'; return [id, Math.max(0, INDEX[id].c.findIndex((_, i) => !(S.best[id + '.' + i] >= 80)))]; };
const fail = () => { $('#app').innerHTML = `<div class="wrap msg"><h1>पाठ लोड हुन सकेन</h1><p>इन्टरनेट जडान जाँच गरी पुनः प्रयास गर्नुहोस्।</p><button type="button" class="bt p">पुनः प्रयास गर्नुहोस्</button></div>`; $('.msg button').onclick = route; };
V.top = async () => {
  if (!await need(['g01', 'g07', 'g13', 's05'])) return; const back = K.filter(k => (S.last || {})[k]).pop();
  $('#app').innerHTML = `<section class="hero ruled"><div class="ht"><h1>${esc(H.h1).replace(/\{(.*?)\}/, '<em>$1</em>')}</h1><p>${esc(H.intro)}</p><div class="row">${back ? `<a class="bt p" href="#l/${back}/${next(back).join('/')}">अध्ययन जारी राख्नुहोस्</a>` : '<button type="button" class="bt p" id="pick">परीक्षा छान्नुहोस्</button>'}<button type="button" class="bt" id="try">नमुना प्रश्न हेर्नुहोस्</button></div></div><figure class="ph"><img src="img/singhadurbar.jpg" srcset="img/singhadurbar-s.jpg 900w, img/singhadurbar.jpg 1800w" sizes="(max-width:900px) 100vw, 56vw" width="1800" height="1272" alt="सिंहदरबारको सेतो मूल ढोका, अगाडि गुडिरहेका सवारी र ट्राफिक प्रहरी"><figcaption>${esc(H.photo)}</figcaption></figure></section>
  <section class="wrap sec" id="courses"><h2>${esc(H.pickTitle)}</h2><div class="ex">${K.map(k => { const [d, t] = tot(k), x = X[k]; return `<a href="#e/${k}"><div><h3>${x.n}</h3><small>${x.lv}</small></div><p class="red">${x.nb}</p><p>प्रथम चरण: ${dev(x.qn)} वस्तुगत प्रश्न, ${dev(x.min)} मिनेट। द्वितीय चरण: ${k === 'o' ? 'तीन' : 'दुई'} विषयगत पत्र।</p><span>${d ? `${dev(t)} मध्ये ${dev(d)} भाग पूरा` : `${dev(courseIds(k).length)} पाठ`}</span></a>`; }).join('')}</div></section>
  <section class="sec tq" id="tq"><div class="wrap two"><div><h2>${esc(H.quizTitle)}</h2><p>${esc(H.quizText)}</p><button type="button" class="bt" id="nq">अर्को प्रश्न</button></div><div class="ruled sheet" id="qz"></div></div></section>
  <section class="wrap sec"><div class="lead"><h2>${esc(H.answerTitle)}</h2><p>${esc(H.answerText)}</p></div>${answer(L.s05.cards[0].model)}</section>
  <section class="wrap sec"><div class="lead"><h2>${esc(H.gkTitle)}</h2><p>${esc(H.gkText)}</p></div><div class="tw"><table><thead><tr><th scope="col">विषय</th>${K.map(k => `<th scope="col">${X[k].n}</th>`).join('')}</tr></thead><tbody>${[['भूगोल', 6, 7, 6], ['इतिहास, समाज, शासन र अर्थतन्त्र', 12, 10, 18], ['विज्ञान र वातावरण', 6, 6, 12], ['अन्तर्राष्ट्रिय र समसामयिक', 6, 7, 14]].map(t => `<tr><th scope="row">${t[0]}</th>${t.slice(1).map(v => `<td>${dev(v)}</td>`).join('')}</tr>`).join('')}<tr class="sum"><th scope="row">जम्मा</th><td>३०</td><td>३०</td><td>५०</td></tr></tbody></table></div></section>`;
  const pool = qsOf(['g01', 'g07', 'g13']).filter(q => q.q.length < 90), one = () => quiz($('#qz'), [pool[Math.floor(Math.random() * pool.length)]]); one(); $('#nq').onclick = one;
  const go = (b, t) => { const e = $(b); if (e) e.onclick = () => $(t).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }; go('#try', '#tq'); go('#pick', '#courses');
};
V.e = k => {
  if (!X[k]) return V.top(); exam = k; const x = X[k], [d, t] = tot(k), nx = next(k);
  $('#app').innerHTML = `<section class="ruled eh"><div class="wrap"><small>${x.lv}</small><h1>${x.n}</h1><div class="nxt"><p class="red">${d ? `${dev(t)} मध्ये ${dev(d)} भाग पूरा। अर्को पाठ:` : 'पहिलो पाठ:'}</p><a href="#l/${k}/${nx.join('/')}">${esc(INDEX[nx[0]].c[nx[1]])}</a></div></div></section>
  <div class="wrap ebody"><section class="sec"><h2>परीक्षा योजना</h2><ol class="stg">${x.st.map(s => `<li><b>${dev(s[0])}</b><div><h3>${s[1]}</h3><p>${s[2]}</p></div></li>`).join('')}</ol></section>
  <section class="sec pap"><header><small>प्रथम पत्र</small><h2>वस्तुगत प्रश्न</h2><p>${x.p1}</p><a class="bt p" href="#t/${k}">${dev(x.qn)} प्रश्नको अभ्यास परीक्षा</a><p class="fine">प्रत्येक सही उत्तरको ${dev(x.mk)} अङ्क; गलत उत्तरमा ${dev((x.mk * .2).toFixed(1))} अङ्क कट्टा।</p></header><div>${x.own ? `<h3>${x.own[0]}</h3>${rows(k, x.own[1])}<h3>English</h3>${rows(k, x.en.flatMap(e => e[0]))}` : ''}<h3>सामान्य ज्ञान<small>तीनै परीक्षाका लागि साझा</small></h3>${rows(k, GK)}${x.gx ? `<h3>${x.gx[0]}</h3>${rows(k, x.gx[1])}` : ''}<h3>${x.iqn}</h3><p class="iq">${iqIds(k).map(id => `<a href="#q/${k}/${id}">${IQT.find(t => t.id === id).n}</a>`).join('')}</p></div></section>
  ${x.w.map((p, i) => `<section class="sec pap"><header><small>${['द्वितीय', 'तृतीय', 'चतुर्थ'][i]} पत्र</small><h2>${p.t}</h2><p>${p.i}</p>${p.groups ? `<label for="gs">सेवा समूह</label><select id="gs">${p.groups.map(g => `<option value="${g[0]}"${g === grp(k, p) ? ' selected' : ''}>${g[1]}</option>`).join('')}</select>` : ''}</header><div>${p.groups ? `<div id="gl">${rows(k, grp(k, p)[2])}</div>` : p.parts.map(z => `<h3>${z[0]}<small>${dev(z[1])} अङ्क</small></h3>${rows(k, z[2])}`).join('')}</div></section>`).join('')}</div>`;
  const gs = $('#gs'); if (gs) gs.onchange = () => { S.grp = { ...S.grp, [k]: gs.value }; save(); $('#gl').innerHTML = rows(k, grp(k, x.w.find(p => p.groups))[2]); };
};
V.l = async (k, id, ci) => {
  k = X[k] ? k : 'n'; exam = k; if (!INDEX[id]) return V.e(k); if (!await need([id])) return;
  const l = L[id], n = Math.min(+ci || 0, l.cards.length - 1), c = l.cards[n], ids = courseIds(k); if (!ids.includes(id)) ids.push(id); const at = ids.indexOf(id), nx = n + 1 < l.cards.length ? [`#l/${k}/${id}/${n + 1}`, l.cards[n + 1].t] : ids[at + 1] ? [`#l/${k}/${ids[at + 1]}/0`, INDEX[ids[at + 1]].n] : [`#e/${k}`, X[k].n];
  S.last = { ...S.last, [k]: [id, n] }; save();
  $('#app').innerHTML = `<div class="wrap rd"><aside><a class="bk" href="#e/${k}">${X[k].n}</a><label class="vh" for="ls">पाठ छान्नुहोस्</label><select id="ls">${ids.map(i => `<option value="${i}"${i === id ? ' selected' : ''}>${esc(INDEX[i].n)}</option>`).join('')}</select><nav aria-label="पाठका भाग">${l.cards.map((z, i) => `<a href="#l/${k}/${id}/${i}"${i === n ? ' class="on" aria-current="page"' : ''}><span${latin(z.t)}>${esc(z.t)}</span>${S.best[id + '.' + i] >= 80 ? pen(TICK) : ''}</a>`).join('')}</nav></aside>
  <article class="les"><h1${latin(c.t)}>${esc(c.t)}</h1><ul class="pts">${c.pts.map(p => `<li${latin(p)}>${esc(p)}</li>`).join('')}</ul><h2>मुख्य तथ्य</h2><dl class="fx">${c.facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>${c.tip ? `<p class="tip red"><b>ध्यान दिनुहोस्:</b> ${esc(c.tip)}</p>` : ''}${c.model ? `<h2>लिखित अभ्यास</h2><p class="mq${c.model.q.length > 260 ? ' long' : ''}"${latin(c.model.q)}>${esc(c.model.q)} <span>[${dev(c.model.marks)} अङ्क]</span></p><details class="mod"><summary>नमुना उत्तर हेर्नुहोस्</summary>${answer(c.model)}</details>` : ''}<h2>अभ्यास प्रश्न</h2><div class="ruled sheet" id="qz"></div><a class="nx" href="${nx[0]}"><small>अर्को विषय</small>${esc(nx[1])}</a><p class="fine">${l.asof ? `यस पाठका तथ्य ${dev(l.asof)} सम्म अद्यावधिक गरिएका छन्। ` : ''}${(l.src || []).length ? `स्रोत: ${l.src.filter(u => /^https?:/.test(u)).map(u => `<a href="${esc(u)}" rel="noopener">${esc(u.split('/')[2].replace('www.', ''))}</a>`).join(', ')}` : ''}</p></article></div>`;
  $('#ls').onchange = e => { location.hash = `#l/${k}/${e.target.value}/0`; }; const on = $('.rd nav .on'); on.parentNode.scrollLeft = on.offsetLeft - 20;
  quiz($('#qz'), c.q, p => { const key = id + '.' + n; S.best[key] = Math.max(p, S.best[key] || 0); save(); if (p >= 80 && !$('.pen', on)) on.insertAdjacentHTML('beforeend', pen(TICK)); });
};
V.q = (k, id) => {
  const t = IQT.find(t => t.id === id); if (!t) return V.e(k); exam = X[k] ? k : 'n'; const x = X[exam];
  $('#app').innerHTML = `<div class="wrap rd"><aside><a class="bk" href="#e/${exam}">${x.n}</a><label class="vh" for="ls">अभ्यास छान्नुहोस्</label><select id="ls">${iqIds(exam).map(i => `<option value="${i}"${i === id ? ' selected' : ''}>${IQT.find(z => z.id === i).n}</option>`).join('')}</select></aside><article class="les"><h1>${t.n}</h1><ul class="pts">${t.how.map(h => `<li>${esc(h)}</li>`).join('')}</ul><div class="sheet" id="qz"></div></article></div>`;
  $('#ls').onchange = e => { location.hash = `#q/${exam}/${e.target.value}`; }; quiz($('#qz'), Array.from({ length: 10 }, () => IQ.make(id)));
};
V.t = async k => {
  k = X[k] ? k : 'n'; exam = k; const x = X[k], seen = new Set(), qs = [];
  if (!await need([...new Set([...x.gk.flatMap(u => u[2]), ...(x.en || [])].flatMap(z => z[0]))])) return;
  const add = (from, n) => { let c = 0; for (const q of from) { if (c === n) break; const key = q.q + (q.svg || '') + (String(q.id).startsWith('iq.') ? [...q.o].sort().join() : ''); if (!seen.has(key)) { seen.add(key); qs.push(q); c++; } } return c; };
  x.gk.forEach(u => u[2].forEach(([ids, n]) => add(shuf(qsOf(ids)), n)));
  x.iq.forEach(([t, n]) => { const ids = [].concat(t).flatMap(z => z.length === 1 ? IQT.filter(i => i.g === z).map(i => i.id) : [z]); let c = 0, z = 0, o = []; while (c < n && z++ < 300) { if (!o.length) o = shuf(ids); c += add([IQ.make(o.pop())], 1); } });
  (x.en || []).forEach(([ids, n, whole]) => ids.length && add(whole ? shuf(L[ids[0]].cards)[0].q : shuf(qsOf(ids)), n));
  const secs = Math.round(x.min * 60 * qs.length / x.qn), ans = qs.map(() => null), ord = qs.map(order), end = Date.now() + secs * 1000; let over = false;
  $('#app').innerHTML = `<div class="tb"><div class="wrap"><b>${x.n}</b><span id="an">${dev(0)} / ${dev(qs.length)}</span><span id="tm" role="timer"></span><button type="button" class="bt p" id="sub">पेस गर्नुहोस्</button></div></div><div class="wrap ts"><div id="res" aria-live="polite"></div><ol>${qs.map((q, i) => `<li class="tq1" data-i="${i}">${q.p && (!i || qs[i - 1].p !== q.p) ? `<blockquote lang="en">${esc(q.p)}</blockquote>` : ''}<p class="qq"${latin(q.q)}>${dev(i + 1)}. ${esc(q.q)}</p>${q.svg || ''}${opts(q, ord[i])}<div class="why"></div></li>`).join('')}</ol></div>`;
  const finish = () => { if (over) return; over = true; clearInterval(iv); let r = 0, w = 0; qs.forEach((q, i) => { const li = $(`.tq1[data-i="${i}"]`); if (ans[i] === q.a) r++; else if (ans[i] !== null) w++; $$('.op button', li).forEach(b => { b.disabled = true; b.classList.remove('s'); const v = +b.dataset.v; if (v === q.a) mark(b, 1); else if (v === ans[i]) mark(b, 0); }); $('.why', li).innerHTML = `<p>${esc(q.x)}</p>`; });
    const net = +(r * x.mk - w * x.mk * .2).toFixed(1), tot = qs.length * x.mk, ok = net >= tot * .45; S.tests = [...S.tests, { k, net, tot }].slice(-30); save(); $('#sub').hidden = true; $('#tm').textContent = '';
    $('#res').innerHTML = `<div class="ruled rs"><b class="big">${dev(net)} / ${dev(tot)}</b><p>${dev(r)} सही, ${dev(w)} गलत, ${dev(qs.length - r - w)} अनुत्तरित। उत्तीर्णाङ्क ${dev(+(tot * .45).toFixed(1))} हो। ${ok ? 'तपाईं यस अभ्यास परीक्षामा उत्तीर्ण हुनुभयो।' : 'उत्तीर्ण हुन थप तयारी आवश्यक छ।'}</p><div class="row"><button type="button" class="bt p" id="again">नयाँ अभ्यास परीक्षा</button><a class="bt" href="#e/${k}">पाठ सूचीमा फर्कनुहोस्</a></div></div>`; $('#again').onclick = route; scrollTo(0, 0); };
  const tick = () => { const z = Math.max(0, Math.round((end - Date.now()) / 1000)); $('#tm').textContent = dev(Math.floor(z / 60) + ':' + String(z % 60).padStart(2, '0')); if (!z) finish(); }, iv = setInterval(tick, 500); tick(); stop = () => clearInterval(iv);
  $$('.tq1').forEach(li => { const i = +li.dataset.i; $$('.op button', li).forEach(b => b.onclick = () => { const v = +b.dataset.v; ans[i] = ans[i] === v ? null : v; $$('.op button', li).forEach(z => { const on = +z.dataset.v === ans[i]; z.classList.toggle('s', on); z.setAttribute('aria-pressed', on); }); $('#an').textContent = dev(ans.filter(a => a !== null).length) + ' / ' + dev(qs.length); }); });
  let armed = false; $('#sub').onclick = e => { if (!armed && ans.includes(null)) { armed = true; e.target.textContent = 'अनुत्तरित छन्, पेस गर्ने?'; setTimeout(() => { armed = false; if (!over) e.target.textContent = 'पेस गर्नुहोस्'; }, 3500); } else finish(); };
};
async function draw() {
  const at = location.hash, [v, ...a] = at.slice(1).split('/'); if (stop) { stop(); stop = null; } const home = !V[v] || v === 'top';
  try { await (V[v] || V.top)(...a); } catch (e) { if (location.hash === at) fail(); console.warn(e); }
  if (location.hash !== at) return;
  $('#links').innerHTML = K.map(k => `<a href="#e/${k}"${!home && exam === k ? ' aria-current="true"' : ''}>${X[k].n}</a>`).join(''); document.title = (home ? '' : X[exam].n + ' · ') + 'शिखर: लोक सेवा तयारी'; scrollTo(0, 0);
}
const route = () => draw();
addEventListener('hashchange', () => route().then(() => $('#app').focus({ preventScroll: true })));
const dark = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark', tl = () => { $('#theme').textContent = dark() ? 'उज्यालो मोड' : 'अँध्यारो मोड'; };
$('.brand').textContent = H.brand; $$('[data-t]').forEach(e => { e.innerHTML = esc(H[e.dataset.t]).replace(/psc\.gov\.np/, '<a href="https://psc.gov.np" rel="noopener">$&</a>'); });
$('#theme').onclick = () => { const n = dark() ? 'light' : 'dark'; document.documentElement.dataset.theme = n; try { localStorage.setItem('shikhar_theme', n); } catch (e) {} tl(); };
tl(); draw();
})();
