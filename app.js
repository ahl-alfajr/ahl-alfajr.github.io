// 🌅 أهل الفجر — المنصّة العامّة لحملات «رجال الفجر ونساء الفجر» لكل مسجد ومدينة.
//    صفحةٌ واحدة: الرئيسية · التسجيل (?c=) · صفحة الطفل (?k=) · المشرف (?c=&admin)
//    · الجهة (?group=) · طلب حملة (?request) ومتابعته (?req=)
//    (منسوخةٌ من موقع العامرات fajr-amerat الذي يبقى كما هو بنقاطه fajr/)
{
const API = 'https://g0a3378e3bd0d3a-dbcpc2023.adb.me-abudhabi-1.oraclecloudapps.com/ords/cpcws/qmc/fajr2/';
const $ = id => document.getElementById(id);
const app = $('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// 🔢 أرقامٌ عربية (0-9) لا هندية: صفر الهندية نقطةٌ فيُقرأ «٤٠» «٤»
const ar = n => Number(n).toLocaleString('ar-u-nu-latn');
const qs = new URLSearchParams(location.search);
const CODE = (qs.get('c') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
const BASE = location.origin + location.pathname;
const regUrl = code => BASE + '?c=' + code;
// إعدادات الحملة (CONFIG في الخادم) بقيمٍ افتراضية
const cfgOf = c => Object.assign({ genders: 'MF', f_place: 'N', age_max: 25 }, (c && c.config) || {});
// 🖼 صور الحملة التي رفعها مشرفها (الشعار والإعلانان) — رقمٌ جديد مع كل رفع
const mediaUrl = id => API + 'm/' + encodeURIComponent(id);
const mediaOf = (c, kind) => { const id = c && c.media && c.media[kind]; return id ? mediaUrl(id) : null; };
const logoHtml = c => { const u = mediaOf(c, 'logo'); return u ? `<img class="clogo" src="${esc(u)}" alt="">` : ''; };
// 📋 تعليمات الحملة (يكتبها المشرف سطرًا سطرًا) ⇒ قائمة
function rulesHtml(c, open) {
  const lines = String(cfgOf(c).rules || '').split('\n').map(s => s.trim().replace(/^[-•*\d.)\s]+/, '')).filter(Boolean);
  if (!lines.length) return '';
  return `<details class="card rules"${open ? ' open' : ''}><summary>تعليمات الحملة</summary><ol>${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ol></details>`;
}
// عدد الأيام بالعربية: يومًا واحدًا · يومين · ثلاثة أيام · أربعين يومًا
const daysTxt = n => n === 1 ? 'يومًا واحدًا' : n === 2 ? 'يومين' : (n >= 3 && n <= 10) ? ar(n) + ' أيام' : ar(n) + ' يومًا';
// محطّات التشجيع: الربع والنصف وثلاثة الأرباع (عشرٌ وعشرون وثلاثون في الأربعين)
const miles = N => { const s = new Set([Math.round(N / 4), Math.round(N / 2), Math.round(3 * N / 4)]); s.delete(0); s.delete(N); return s; };

// 🎬 نسخة الشرح (?demo=1) لتسجيل فيديو تعليم الأولياء: كأنّ المبادرة في يومها الثالث،
//    ولا يصل الخادمَ شيءٌ إلا قراءة الحملة والمساجد؛ وتخزينها منفصلٌ عن الحقيقيّ
const DEMO = qs.get('demo') === '1';
const DEMO_DAY = 3;
const store = {
  get(k, d) { try { const v = localStorage.getItem((DEMO ? 'demo:' : '') + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem((DEMO ? 'demo:' : '') + k, JSON.stringify(v)); } catch {} }
};
let demoCamp = null;
// حملة المعاينة التي تُعرض لمن يطلب حملة (حملة التجربة) — تُعرض باسم مسجدٍ للمثال وبلا صورها
const DEMO_CODE = 'm1ad1d92';
// 🧑‍🏫 لوحة المشرف للمعاينة: أسماءٌ للمثال في اليوم الثاني عشر؛ أيّ إجراءٍ يُردّ بأنها معاينة
const DEMO_KIDS = [['عبد الله محمد أحمد', 'M', 12, 0], ['يوسف خالد سالم', 'M', 11, 1], ['عمر سعيد حسن', 'M', 12, 0], ['أنس إبراهيم علي', 'M', 9, 1],
  ['حمزة ياسر محمود', 'M', 10, 0], ['زيد ماجد عمر', 'M', 6, 1], ['معاذ رامي يوسف', 'M', 12, 0], ['بلال طارق سعيد', 'M', 4, 0],
  ['مريم أحمد سالم', 'F', 12, 0], ['فاطمة علي حسن', 'F', 11, 0], ['خديجة سامي محمد', 'F', 10, 2], ['سارة محمود خالد', 'F', 8, 1],
  ['آمنة عمر إبراهيم', 'F', 12, 0], ['رقية يوسف علي', 'F', 7, 0]];
function demoAdmin(c0) {
  const T = 12, gs = cfgOf(c0).genders;
  const c = Object.assign({}, c0, { today: T, place: c0.place && typeof c0.place === 'object' ? c0.place.name : c0.place });
  const kids = DEMO_KIDS.filter(([, g]) => gs === 'MF' || g === gs).map(([name, g, p, e], i) => ({ id: i + 1, n: i + 1, name, g, age: 8 + (i * 5) % 8,
    city: c.city, place: c.place || c.org, place_id: 0, p, m: T - p - e, e, mobile: '970599000000', token: 'de30de30de30de30de30de30',
    active: 'Y', team: i % 2 ? 2 : 1, v: Math.max(0, p - 2) }));
  const daily = []; for (let d = 1; d <= T; d++) { const p = kids.filter(k => k.p >= d || (k.p + k.e) >= d + 2).length; daily.push({ d, p, m: kids.length - p - (d % 4 === 0 ? 1 : 0), e: d % 4 === 0 ? 1 : 0 }); }
  return { status: 'success', http: 200, via: 'campaign', campaign: c, kids, places: [], daily,
    teams: [{ id: 1, name: 'حلقة الفرقان', supervisor: 'أ. محمد', kids: kids.filter(k => k.team === 1).length },
            { id: 2, name: 'حلقة النور', supervisor: 'أ. أحمد', kids: kids.filter(k => k.team === 2).length }] };
}
// 👦 معاينة شاشة الرصد مباشرة (?k=…&c=…&demo=1&seed=1[&g=F]): طفلٌ للمثال صلّى اليومين الأوّلين، واليوم الثالث ينتظر لمسته
if (DEMO && qs.has('seed') && CODE) {
  const f = qs.get('g') === 'F';
  store.set('fajr_demo_kid', { cc: CODE, name: f ? 'مريم عبد الله أحمد' : 'عبد الله محمد أحمد', g: f ? 'F' : 'M', age: 10, city: '', place: null,
    days: [{ d: 1, s: 'P', n: null }, { d: 2, s: 'P', n: null }] });
}
async function demoApi(path, body) {
  if (!demoCamp) {
    // صفحة الطفل في الشرح لا تحمل رمز الحملة دائمًا ⇒ من الطفل المحفوظ
    const code = CODE || (store.get('fajr_demo_kid', null) || {}).cc;
    if (!code) { const e = new Error('ابدأ الشرح من صفحة التسجيل'); e.http = 400; throw e; }
    const j = await realApi('c/' + code); demoCamp = j; demoCamp.campaign.today = DEMO_DAY; demoCamp.campaign.reg_open = 'Y';
    if (code === DEMO_CODE) {
      const dc = demoCamp.campaign, nm = 'مسجد النور (مثال)';
      // place في بيانات الحملة كائنٌ {name…} (حملة مسجد) لا نصّ
      Object.assign(dc, { org: nm, city: 'مدينتك', media: {}, days: 40, place: dc.place && typeof dc.place === 'object' ? Object.assign({}, dc.place, { name: nm }) : dc.place ? nm : dc.place });
    }
  }
  if (/^admin\//.test(path)) {
    if (body && body.action) { const e = new Error('هذه معاينة — لا يُحفظ فيها شيء. اطلب حملتك لتعمل اللوحة على مسجدك.'); e.http = 400; throw e; }
    return demoAdmin(demoCamp.campaign);
  }
  const c = demoCamp.campaign, kid = store.get('fajr_demo_kid', null);
  const kidReply = () => ({ status: 'success', http: 200, campaign: c,
    kid: { name: kid.name, gender: kid.g, age: kid.age, city: kid.city, place: kid.place, place_pending: 'N' }, days: kid.days });
  if (/^c\/[^/]+$/.test(path)) return demoCamp;
  if (/\/register$/.test(path)) {
    const place = body.place_id ? (demoCamp.places.find(p => String(p.id) === body.place_id) || {}).name : body.place_name || null;
    store.set('fajr_demo_kid', { cc: CODE, name: body.name.trim().replace(/\s+/g, ' '), g: body.gender, age: body.age, city: body.city, place, days: [{ d: 1, s: 'P', n: null }] });
    return { status: 'success', http: 200, message: 'de30de30de30de30de30de30' };
  }
  if (!kid) { const e = new Error('ابدأ الشرح من صفحة التسجيل'); e.http = 400; throw e; }
  if (/\/mark$/.test(path) && body.state === 'N') { kid.name = body.name; store.set('fajr_demo_kid', kid); return kidReply(); }
  if (/\/mark$/.test(path)) {
    kid.days = kid.days.filter(x => x.d !== body.day);
    if (body.state !== 'C') kid.days.push({ d: body.day, s: body.state, n: body.note || null });
    store.set('fajr_demo_kid', kid);
  }
  return kidReply();
}
if (DEMO) {
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a');
    if (a && a.href.startsWith(BASE) && !a.href.includes('demo=1')) { e.preventDefault(); location.href = a.href + (a.href.includes('?') ? '&' : '?') + 'demo=1'; }
  });
  const bar = document.createElement('div'); bar.className = 'demobar';
  bar.innerHTML = 'نسخة الشرح — لا يُحفظ شيء ولا يصل إلى المشرف · <a href="' + BASE + '?demo=1&new=1">من البداية</a>';
  document.body.prepend(bar);
}

async function api(path, body) { return DEMO ? demoApi(path, body) : realApi(path, body); }
async function realApi(path, body) {
  let r;
  try {
    r = await fetch(API + path, body
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : { cache: 'no-store' });
  } catch { throw new Error('تعذّر الاتصال بالخادم — تأكّد من الإنترنت ثم أعد المحاولة'); }
  let j;
  try { j = await r.json(); } catch { throw new Error('ردٌّ غير متوقّع من الخادم (' + r.status + ')'); }
  if (j.status !== 'success') { const e = new Error(j.message || 'حدث خطأ'); e.http = j.http || r.status; e.data = j; throw e; }
  return j;
}

// التواريخ: يوم الحملة رقم i من تاريخ البداية، بلا انزياح المنطقة الزمنية
function dayDate(start, i) {
  const [y, m, d] = start.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + i - 1, 12));
}
const fmtG = new Intl.DateTimeFormat('ar-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
let fmtH;
try { fmtH = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); } catch { fmtH = null; }
const hijri = dt => { try { return fmtH ? fmtH.format(dt) : ''; } catch { return ''; } };

function shortName(full) {
  const w = String(full || '').trim().split(/\s+/);
  return ['عبد', 'أبو', 'ابو', 'أم', 'ام'].includes(w[0]) && w[1] ? w[0] + ' ' + w[1] : w[0];
}

/* ───────────────────────── صفحة الطفل ───────────────────────── */
const PRAISE = [
  [['أحسنت يا بطل!', 'أحسنتِ يا بطلة!'], ['خانةٌ ذهبيةٌ جديدة في دائرتك', 'خانةٌ ذهبيةٌ جديدة في دائرتكِ']],
  [['ما شاء الله عليك!', 'ما شاء الله عليكِ!'], ['بارك الله فيك وفي والديك', 'بارك الله فيكِ وفي والديكِ']],
  [['الله يحفظك', 'الله يحفظكِ'], ['«من صلّى الصبح فهو في ذمّة الله» رواه مسلم', '«من صلّى الصبح فهو في ذمّة الله» رواه مسلم']],
  [['أنت من رجال الفجر حقًّا', 'أنتِ من نساء الفجر حقًّا'], ['استمرّ، والدائرة تكتمل بك', 'استمرّي، والدائرة تكتمل بكِ']],
  [['نورٌ على نور', 'نورٌ على نور'], ['«بشّر المشّائين في الظُّلَم إلى المساجد بالنور التامّ يوم القيامة»', '«ركعتا الفجر خيرٌ من الدنيا وما فيها» رواه مسلم']],
  [['فرحنا بك اليوم', 'فرحنا بكِ اليوم'], ['قمتَ والناس نيام، ما أجملك!', 'قمتِ والناس نيام، ما أجملكِ!']]
];
const COMFORT = [
  [['لا بأس عليك', 'لا بأس عليكِ'], ['أكمل، وغدًا فجرٌ جديد بإذن الله', 'أكملي، وغدًا فجرٌ جديد بإذن الله']],
  [['لا تحزن', 'لا تحزني'], ['العدّ مستمرّ، والمهمّ أن تكمل الطريق', 'العدّ مستمرّ، والمهمّ أن تكملي الطريق']],
  [['لا بأس، كلّنا نتعب أحيانًا', 'لا بأس، كلّنا نتعب أحيانًا'], ['اضبط منبّهك الليلة ونَم مبكّرًا', 'اضبطي منبّهكِ الليلة ونامي مبكّرًا']],
  [['ما زال الطريق أمامك', 'ما زال الطريق أمامكِ'], ['غدًا تضيء خانتك الذهبية إن شاء الله', 'غدًا تضيء خانتكِ الذهبية إن شاء الله']]
];
const EXCUSE = [['عذرك مقبول بإذن الله', 'عذركِ مقبول بإذن الله'], ['حفظك الله، وغدًا نلتقي مع الفجر', 'حفظكِ الله، وغدًا نلتقي مع الفجر']];

let K = null, kBusy = false, kExcuse = null, kErr = '';

async function kidPage(token) {
  try { K = await api('k/' + encodeURIComponent(token)); kErr = ''; }
  catch (e) {
    // 🧹 رابطٌ أُغلق (أخفاه المشرف أو خاطئ) ⇒ يُزال من «أبناؤنا» على هذا الجهاز فلا يبقى عالقًا
    if (e.http === 410) {
      app.innerHTML = `<div class="card"><h2>هذا الرابط لمبادرةٍ لها صفحتها الخاصّة</h2><p>${esc(e.message)}</p></div>`;
      return;
    }
    if (e.http === 404) {
      const mine = store.get('fajr_kids', []), gone = mine.find(x => x.t === token);
      store.set('fajr_kids', mine.filter(x => x.t !== token));
      app.innerHTML = `<div class="card"><h2>${gone ? 'هذا التسجيل لم يعد فعّالًا' : 'الرابط غير صحيح'}</h2>
        <p>${gone ? `أُزيل «${esc(gone.n)}» من قائمة أبنائك على هذا الجوال. إن كان ذلك خطأً فراجع إدارة المبادرة لتعيده.` : 'تأكّد من الرابط كاملًا، أو اطلبه من إدارة المبادرة.'}</p>
        <a class="btn dark" href="${esc(BASE)}">${store.get('fajr_kids', []).length ? 'أبناؤنا' : 'صفحة التسجيل'}</a></div>`;
      return;
    }
    app.innerHTML = `<div class="card"><h2>تعذّر فتح الصفحة</h2><p>${esc(e.message)}</p><button class="btn dark" id="k-retry">إعادة المحاولة</button></div>`;
    $('k-retry').onclick = () => kidPage(token);
    return;
  }
  // يُحفظ في «أطفالي» على هذا الجهاز
  saveMine(token);
  renderKid(token);
}
// «أبناؤنا» على هذا الجهاز: يُضاف الابن، ويُحدَّث اسمه إن صُحّح (من الوليّ أو المشرف)
function saveMine(token) {
  // كل ابنٍ بحملته (c) واسمها (o): قد يكون للوليّ ابنٌ في مسجدٍ وآخر في حملةٍ أخرى
  const mine = store.get('fajr_kids', []), x = mine.find(m => m.t === token);
  const c = K.campaign.code, o = K.campaign.org || K.campaign.title;
  if (!x) mine.push({ t: token, n: K.kid.name, g: K.kid.gender, c, o });
  else if (x.n === K.kid.name && x.c === c && x.o === o) return;
  else Object.assign(x, { n: K.kid.name, c, o });
  store.set('fajr_kids', mine);
}
// شرط الاسم كاملًا — كشرط الخادم (name_bad): ثلاثة أجزاءٍ فأكثر، كلٌّ حرفان فأكثر، بلا أرقامٍ ولا رموز
function nameErr(n) {
  const parts = n.split(' ');
  if (!n || parts.length < 3 || parts.some(w => w.length < 2) || n.length > 120 || /[0-9٠-٩۰-۹@#$%^&*()_+=<>?/|{}~":;!]/.test(n)) return 'اكتب الاسم كاملًا، بالحروف وحدها';
  return '';
}
let kRename = false, kRenameErr = '', kInfo = '';
async function renameKid(token) {
  const n = $('rn').value.trim().replace(/\s+/g, ' ');
  if (n === K.kid.name) { kRename = false; kRenameErr = ''; return renderKid(token); }
  const bad = nameErr(n);
  if (bad) { kRenameErr = bad; renderKid(token); $('rn').value = n; $('rn').focus(); return; }
  if (kBusy) return;
  kBusy = true; $('rn-save').disabled = true; $('rn-save').textContent = 'جارٍ الحفظ…';
  try {
    K = await api('k/' + encodeURIComponent(token) + '/mark', { state: 'N', name: n });
    kRename = false; kRenameErr = ''; kInfo = 'حُفظ الاسم ✓';
    saveMine(token);
  } catch (e) { kRenameErr = e.message; }
  kBusy = false;
  renderKid(token);
  if (kRename && $('rn')) { $('rn').value = n; $('rn').focus(); }
  kInfo = '';
}

function kidModel() {
  const c = K.campaign, N = c.days, T = c.today, G = c.grace;
  const m = {}; (K.days || []).forEach(d => m[d.d] = d);
  const st = i => m[i] ? m[i].s : (i < T - G ? 'L' : (i < T ? 'O' : (i === T ? 'T' : '')));
  let p = 0, miss = 0, e = 0;
  for (let i = 1; i <= Math.min(T, N); i++) { const s = st(i); if (s === 'P') p++; else if (s === 'M' || s === 'L') miss++; else if (s === 'E') e++; }
  return { c, N, T, G, m, st, p, miss, e };
}

function ringSvg(M) {
  const seg = 360 / M.N, gap = Math.min(1.6, seg * .2);
  const pt = (r, a) => [150 + r * Math.sin(a * Math.PI / 180), 150 - r * Math.cos(a * Math.PI / 180)];
  const arc = (r, a0, a1) => { const [x0, y0] = pt(r, a0), [x1, y1] = pt(r, a1); return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 0 0 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };
  let s = '<svg viewBox="0 0 300 300" aria-hidden="true">';
  for (let i = 1; i <= M.N; i++) {
    const a0 = -((i - 1) * seg + gap / 2), a1 = -(i * seg - gap / 2);
    const v = M.st(i);
    let col = 'rgba(255,255,255,.16)', w = 16, cls = '';
    if (v === 'P') { col = '#f5c04a'; w = 20; }
    else if (v === 'M' || v === 'L') { col = 'rgba(226,122,98,.75)'; w = 10; }
    else if (v === 'E') { col = 'rgba(185,165,240,.85)'; w = 12; }
    else if (v === 'O') { col = 'rgba(245,192,74,.45)'; cls = ' class="pulse"'; }
    else if (v === 'T') { cls = ' class="pulse"'; col = 'rgba(255,255,255,.35)'; }
    s += `<path d="${arc(128, a0, a1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${cls}/>`;
    if (v === 'T' || (i === M.T && v)) s += `<path d="${arc(128, a0, a1)}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>`;
  }
  for (let k = 0; k < 4; k++) {
    const i = Math.round(k * M.N / 4) + 1, a = -((i - 1) * seg + seg / 2), [x, y] = pt(104, a);
    s += `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="11" fill="rgba(255,255,255,.55)">${ar(i)}</text>`;
  }
  return s + '</svg>';
}

function renderKid(token) {
  const M = kidModel(), F = K.kid.gender === 'F', w = (a, b) => F ? b : a;
  const nm = shortName(K.kid.name), mosque = M.c.kind === 'mosque';
  $('dawn').style.opacity = (M.p / M.N).toFixed(2);
  const started = M.T >= 1, done = M.T > M.N;
  const todayDt = dayDate(M.c.start, Math.max(1, Math.min(M.T, M.N)));
  let dayTxt = done ? 'اكتملت الأيام' : started ? `اليوم ${ar(M.T)} من ${ar(M.N)}` : 'لم تبدأ بعد';
  let h = `${logoHtml(M.c).replace('class="clogo"', 'class="clogo sm"')}<div class="top"><span>${esc(M.c.title)}</span><span>${started && !done ? esc(hijri(todayDt)) : ''}</span></div>
  <div class="who">${esc(K.kid.name)}</div>
  ${kRename ? `<div class="rename"><label for="rn">الاسم كاملًا كما يُكتب في الشهادة</label>
    <input id="rn" value="${esc(K.kid.name)}" maxlength="120" autocomplete="off">
    ${kRenameErr ? `<p class="err">${esc(kRenameErr)}</p>` : ''}
    <div class="rn-acts"><button class="btn go" id="rn-save">حفظ الاسم</button><button class="btn ghost" id="rn-x">إلغاء</button></div>
    <p class="note">يبقى الرابط كما هو، ولا يتغيّر شيءٌ من الأيام المعلَّمة</p></div>`
  : ''}
  <div class="meta">${esc(K.kid.place || (F ? 'تصلّي في بيتها' : ''))}${K.kid.place_pending === 'Y' ? ' · ينتظر اعتماد المسجد' : ''}${K.kid.city ? ' · ' + esc(K.kid.city) : ''}${kRename ? '' : ` · <button type="button" class="linkbtn" id="rn-open">${kInfo ? esc(kInfo) : 'تصحيح الاسم'}</button>`}</div>
  <div class="ring${M.T >= 2 && M.T <= M.N && M.st(M.T - 1) === 'O' ? ' sm' : ''}">${ringSvg(M)}<div class="mid"><div class="big">${ar(M.p)}</div><div class="of">صلاةَ فجرٍ من ${ar(M.N)}</div><div class="day">${dayTxt}</div></div></div>
  <div class="row3"><div><b>${ar(M.p)}</b><span>${w('صلّاها', 'صلّتها')}</span></div><div><b>${ar(M.miss)}</b><span>${w('فاتته', 'فاتتها')}</span></div><div><b>${ar(done ? 0 : Math.max(0, M.N - Math.max(M.T, 0)))}</b><span>يومًا بقيت</span></div></div>`;

  if (!started) {
    const s = dayDate(M.c.start, 1), left = 1 - M.T;
    h += `<div class="cheer soft"><b>تبدأ المبادرة فجر ${esc(fmtG.format(s))}</b><span>${esc(hijri(s))}${left > 0 ? ' · بعد ' + (left === 1 ? 'يومٍ واحد' : left === 2 ? 'يومين' : ar(left) + ' أيام') : ''}</span></div>
    <p class="note">${w('نَم مبكّرًا، واضبط منبّهك', 'نامي مبكّرًا، واضبطي منبّهكِ')} — وفي صباح كل يومٍ ${w('علِّم', 'علِّمي')} صلاتك هنا</p>`;
  } else if (done) {
    const full = M.p === M.N;
    h += `<div class="cheer ${full ? 'yes' : 'soft'}"><b>${full ? w('أتممتَ الأيام كاملة!', 'أتممتِ الأيام كاملة!') : w('أتممتَ رحلة الفجر', 'أتممتِ رحلة الفجر')}</b><span>${w('صلّيتَ', 'صلّيتِ')} ${ar(M.p)} فجرًا من ${ar(M.N)} — ما شاء الله تبارك الله</span></div>
    <p class="note">التكريم يعلنه ${mosque ? 'مسجدك' : 'منظّمو المبادرة'} بإذن الله</p>`;
  } else {
    // أيّامٌ سابقة ما زالت في المهلة
    for (let i = Math.max(1, M.T - M.G); i < M.T; i++) {
      if (M.st(i) !== 'O') continue;
      const lbl = i === M.T - 1 ? 'أمس' : fmtG.format(dayDate(M.c.start, i));
      h += `<div class="late">فجر ${esc(lbl)} لم يُعلَّم بعد
        <div class="acts"><button class="y" data-mk="${i}:P">${w('صلّيتُه', 'صلّيتُه')}</button><button class="n" data-mk="${i}:M">فاتني</button><button class="n" data-ex="${i}">لي عذر</button></div></div>`;
    }
    const tv = M.st(M.T);
    if (kExcuse) {
      h += `<div class="excuse"><b>العذر لفجر ${kExcuse === M.T ? 'اليوم' : esc(fmtG.format(dayDate(M.c.start, kExcuse)))}</b>
        <textarea id="exnote" maxlength="300" placeholder="مثل: مرض، سفر…"></textarea>
        <button class="btn go" id="exsave" style="margin-top:8px">حفظ العذر</button><button class="btn ghost" id="excancel">إلغاء</button></div>`;
    } else if (tv === 'T') {
      h += `<button class="btn go" data-mk="${M.T}:P">${w('صلّيتُ الفجر في المسجد', K.kid.place ? 'صلّيتُ الفجر' : 'صلّيتُ الفجر في وقتها')}</button>
        <button class="btn ghost" data-mk="${M.T}:M">فاتتني اليوم</button>
        <button class="btn ghost" data-ex="${M.T}">لي عذر</button>
        <div class="note">${M.G > 0 ? 'إن نسيتَ التعليم اليوم فلك أن تعلّمه غدًا' : 'علِّم صلاتك اليوم قبل منتصف الليل'}</div>`;
    } else {
      let t1, t2;
      // محطّات الربع والنصف وثلاثة الأرباع من أيام الحملة (10/20/30 في الأربعين)
      const ms = [...miles(M.N)].sort((a, b) => a - b), mi = ms.indexOf(M.p);
      const mile = mi < 0 ? null : [
        [daysTxt(M.p).replace('يومًا', 'فجرًا').replace('أيام', 'صلوات') + '! ما شاء الله', w('قطعتَ ربع الطريق، أحسنت', 'قطعتِ ربع الطريق، أحسنتِ')],
        ['نصف الطريق!', w('ما شاء الله عليك، أنت قدوةٌ لأصحابك', 'ما شاء الله عليكِ، أنتِ قدوةٌ لصاحباتكِ')],
        [daysTxt(M.p).replace('يومًا', 'فجرًا').replace('أيام', 'صلوات') + '!', w('بقي القليل يا بطل، لا تتوقّف', 'بقي القليل يا بطلة، لا تتوقّفي')]][ms.length === 3 ? mi : Math.min(mi + 1, 2)];
      if (tv === 'P' && mile) [t1, t2] = mile;
      else if (tv === 'P') { const x = PRAISE[M.T % PRAISE.length]; t1 = w(...x[0]); t2 = w(...x[1]); }
      else if (tv === 'E') { t1 = w(...EXCUSE[0]); t2 = w(...EXCUSE[1]); }
      else { const x = COMFORT[M.T % COMFORT.length]; t1 = w(...x[0]); t2 = w(...x[1]); }
      if (tv === 'P' && !mile && M.T % 3 === 0) t1 = t1.replace(/!$/, '') + ' يا ' + nm + '!';
      const ver = (K.kid.verified || []).includes(M.T);
      h += `<div class="cheer ${tv === 'P' ? 'yes' : tv === 'E' ? 'exc' : 'soft'}"><b>${esc(t1)}</b><span>${esc(t2)}</span></div>
        ${ver ? `<div class="note">✔ ${w('أكّد مشرف المسجد حضورك اليوم', 'أكّدت المشرفة حضوركِ اليوم')}</div>` : `<button class="btn ghost" data-mk="${M.T}:C">تصحيح تعليم اليوم</button>`}`;
    }
  }
  if (kErr) h += `<p class="err" style="color:#ffd2c6;text-align:center">${esc(kErr)}</p>`;
  const nv = (K.kid.verified || []).length;
  if (nv || K.kid.n) h += `<p class="note">${K.kid.n ? 'رقمك في التفقّد: <b>' + ar(K.kid.n) + '</b>' : ''}${nv && K.kid.n ? ' · ' : ''}${nv ? '✔ أكّد المشرف حضورك ' + daysTxt(nv) : ''}</p>`;
  const kp = posterHtml(false, K.kid.gender, M.c);
  h += `<div class="kidinfo">${kp}${rulesHtml(M.c, false)}</div>`;
  h += `<div class="legend"><span><i style="background:#f5c04a"></i>صلّى</span><span><i style="background:#e27a62"></i>فاتته</span><span><i style="background:#b9a5f0"></i>عذر</span></div>
    <div class="foot">${esc(M.c.org || '')}<br><a href="${esc(BASE)}">أبناؤنا</a> · <a href="${esc(regUrl(M.c.code))}&new=1">تسجيل آخر</a></div>`;
  app.innerHTML = h;

  bindPosters(M.c);
  app.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { const [d, s] = b.dataset.mk.split(':'); mark(token, +d, s, null); });
  app.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { kExcuse = +b.dataset.ex; renderKid(token); $('exnote')?.focus(); });
  if ($('excancel')) $('excancel').onclick = () => { kExcuse = null; renderKid(token); };
  if ($('exsave')) $('exsave').onclick = () => { const n = $('exnote').value.trim(); if (n.length < 2) { $('exnote').focus(); return; } mark(token, kExcuse, 'E', n); };
  if ($('rn-open')) $('rn-open').onclick = () => { kRename = true; kRenameErr = ''; renderKid(token); const i = $('rn'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
  if ($('rn-x')) $('rn-x').onclick = () => { kRename = false; kRenameErr = ''; renderKid(token); };
  if ($('rn-save')) $('rn-save').onclick = () => renameKid(token);
  if ($('rn')) $('rn').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); renameKid(token); } };
}

async function mark(token, day, state, note) {
  if (kBusy) return;
  kBusy = true;
  app.querySelectorAll('button').forEach(b => b.disabled = true);
  try { K = await api('k/' + encodeURIComponent(token) + '/mark', { day, state, note }); kErr = ''; kExcuse = null; }
  catch (e) { kErr = e.message; }
  kBusy = false;
  renderKid(token);
}

/* ───────────────────────── التسجيل ───────────────────────── */
let C = null;
const f = Object.assign({ name: '', g: '', age: '', city: '', place: null, q: '', dial: '', mobile: '' }, store.get('fajr_last', {}));
f.name = ''; f.age = ''; f.q = ''; f.g = '';

async function regPage() {
  try { C = await api('c/' + CODE); }
  catch (e) {
    app.innerHTML = `<div class="card"><h2>${e.http === 404 ? 'لم نجد هذه الحملة' : e.http === 410 ? 'لهذه المبادرة صفحتها الخاصّة' : 'تعذّر فتح الصفحة'}</h2><p>${esc(e.message)}</p>
      <a class="btn dark" href="${esc(BASE)}">الصفحة الرئيسية</a></div>`;
    return;
  }
  const g = cfgOf(C.campaign).genders;
  if (g === 'M' || g === 'F') f.g = g;   // حملةٌ لمبادرةٍ واحدة ⇒ لا خطوة اختيار
  if (!f.dial) f.dial = (C.dials.find(d => d.iso === C.campaign.country) || {}).dial || '';
  if (!f.city || f.cc !== CODE) f.city = C.campaign.city || '';
  if (f.cc !== CODE) f.place = null;      // مسجد حملةٍ أخرى لا يصلح هنا
  const mine = store.get('fajr_kids', []).filter(k => k.c === CODE);
  if (mine.length && !qs.has('new')) return homeList(mine);
  renderReg();
}

function head() {
  const c = C.campaign, s = dayDate(c.start, 1);
  const when = c.today < 1 ? `يبدأ فجر ${fmtG.format(s)}` : c.today > c.days ? 'انتهت المبادرة' : `اليوم ${ar(c.today)} من ${ar(c.days)}`;
  // اسم المسجد لا يتكرّر إن كان هو اسم الجهة نفسه: يكفي ذكر المدينة
  const where = c.kind === 'mosque' && c.place && c.place.name !== c.org ? c.place.name + (c.city ? ' · ' + c.city : '') : (c.city || '');
  return `<header class="hero">${logoHtml(c)}<div class="org">${esc(c.org || '')}${c.group ? ' · ' + esc(c.group) : ''}</div><h1>${esc(c.title)}</h1>
  ${where && where !== c.org ? `<div class="org">${esc(where)}</div>` : ''}
  <div class="chips"><span>${esc(when)}</span><span>${daysTxt(c.days)} متتالية</span>${c.today < 1 ? `<span>${esc(hijri(s))}</span>` : ''}</div></header>`;
}
const ICON = {
  M: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6c-1 3-4 4-4 7a4 4 0 0 0 8 0c0-3-3-4-4-7z" fill="currentColor"/><path d="M10 40V26a14 12 0 0 1 28 0v14z" fill="currentColor" opacity=".85"/><rect x="20" y="31" width="8" height="9" rx="4" fill="#fff" opacity=".9"/><rect x="4" y="18" width="3" height="22" fill="currentColor"/><rect x="41" y="18" width="3" height="22" fill="currentColor"/><rect x="2" y="40" width="44" height="3" rx="1" fill="currentColor"/></svg>',
  F: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 22 24 9l16 13v19H8z" fill="currentColor" opacity=".85"/><path d="M27 15a7 7 0 1 0 6 9 5.5 5.5 0 1 1-6-9z" fill="#fff" opacity=".9"/><rect x="19" y="30" width="10" height="11" rx="2" fill="#fff" opacity=".9"/><rect x="4" y="40" width="40" height="3" rx="1" fill="currentColor"/></svg>'
};

// 📜 إعلان الحملة (اختياريّ): من إعداداتها poster_m · poster_f (+ poster_m_full · poster_f_full للنافذة)
//    رابطٌ https كامل، أو ملفٌّ في posters/ بالموقع. بلا إعلان ⇒ لا بطاقة.
function posterOf(g, camp) {
  const c = camp || (C && C.campaign), cf = cfgOf(c), k = g === 'F' ? 'f' : 'm', t = g === 'F' ? 'إعلان نساء الفجر' : 'إعلان رجال الفجر';
  const up = mediaOf(c, 'poster_' + k);                 // ما رفعه المشرف أوّلًا
  if (up) return { src: up, full: null, t, alt: t };
  const src = cf['poster_' + k];
  if (!src || !/^(https:\/\/|posters\/)[^"'<>\s]+$/.test(src)) return null;
  const full = cf['poster_' + k + '_full'];
  return { src, full: full && /^(https:\/\/|posters\/)[^"'<>\s]+$/.test(full) ? full : null, t, alt: cf['poster_' + k + '_alt'] || t };
}
// بطاقةٌ مضغوطة: رأس الإعلان + «اقرأ التعليمات كاملة» ⇒ نافذةٌ فوق الصفحة (لا صفحةٌ جديدة)
function posterHtml(open, g, camp) {
  const p = posterOf(g, camp);
  if (!p) return '';
  return `<button type="button" class="pcard${open ? '' : ' small'}" data-poster="${g === 'F' ? 'F' : 'M'}" aria-label="${esc(p.t)}">
    <img src="${esc(p.src)}" alt="" loading="lazy"><span class="pbar"><b>${p.t}</b><span>اعرضه كاملًا ‹</span></span></button>`;
}
function bindPosters(camp) {
  app.querySelectorAll('[data-poster]').forEach(b => b.onclick = () => { const p = posterOf(b.dataset.poster, camp); if (p) openLightbox(p.full || p.src, p.alt); });
}

/* نافذة الصورة: تكبيرٌ بإصبعين أو بلمستين أو بالزرّ، و«رجوع» الجوال يغلقها */
let lb = null;
function openLightbox(src, alt) {
  if (!lb) {
    lb = document.createElement('div');
    lb.className = 'lb'; lb.hidden = true;
    lb.innerHTML = `<div class="lb-top"><button type="button" id="lb-z">تكبير</button><button type="button" id="lb-x" aria-label="إغلاق">✕</button></div>
      <div class="lb-s" id="lb-s"><img id="lb-img" alt=""></div><p class="lb-hint">كبّر بإصبعين أو المس مرّتين</p>`;
    document.body.appendChild(lb);
    const s = $('lb-s'), img = $('lb-img');
    let w = 100, d0 = 0, w0 = 100;
    const setW = (v, cx, cy) => {
      const old = w; w = Math.max(100, Math.min(400, v));
      const r = s.getBoundingClientRect(), fx = (s.scrollLeft + (cx ?? r.width / 2)) / s.scrollWidth, fy = (s.scrollTop + (cy ?? r.height / 2)) / s.scrollHeight;
      img.style.width = w + '%';
      s.scrollLeft = fx * s.scrollWidth - (cx ?? r.width / 2); s.scrollTop = fy * s.scrollHeight - (cy ?? r.height / 2);
      $('lb-z').textContent = w > 100 ? 'تصغير' : 'تكبير';
      return old;
    };
    lb.reset = () => setW(100);
    $('lb-z').onclick = () => setW(w > 100 ? 100 : 220);
    img.ondblclick = e => { const r = s.getBoundingClientRect(); setW(w > 100 ? 100 : 220, e.clientX - r.left, e.clientY - r.top); };
    s.addEventListener('touchstart', e => { if (e.touches.length === 2) { d0 = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); w0 = w; } }, { passive: true });
    s.addEventListener('touchmove', e => {
      if (e.touches.length !== 2 || !d0) return;
      e.preventDefault();
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), r = s.getBoundingClientRect();
      setW(w0 * d / d0, (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top);
    }, { passive: false });
    s.addEventListener('touchend', () => { d0 = 0; });
    $('lb-x').onclick = () => history.state && history.state.lb ? history.back() : closeLightbox();
    lb.onclick = e => { if (e.target === lb || e.target === s) $('lb-x').click(); };
    addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) $('lb-x').click(); });
    addEventListener('popstate', () => { if (!lb.hidden) closeLightbox(); });
  }
  $('lb-img').src = src; $('lb-img').alt = alt || '';
  lb.reset(); lb.hidden = false; document.body.style.overflow = 'hidden';
  try { history.pushState({ lb: 1 }, ''); } catch {}
}
function closeLightbox() { if (lb) { lb.hidden = true; document.body.style.overflow = ''; } }

function homeList(mine) {
  const gs = [...new Set(mine.map(k => k.g || 'M'))].sort().reverse();
  app.innerHTML = `${head()}${gs.map(g => posterHtml(false, g)).join('')}${rulesHtml(C.campaign, false)}<div class="card"><h2>أبناؤنا</h2><p class="muted">المسجّلون من هذا الجوال — اضغط الاسم لفتح صفحته</p>
    <div class="kids">${mine.map(k => `<a href="${esc(BASE)}?k=${esc(k.t)}"><span>${esc(k.n)}</span><span>‹</span></a>`).join('')}</div>
    ${waSaveHtml(mine)}
    <a class="btn dark" style="margin-top:14px" href="${esc(regUrl(CODE))}&new=1">${gendersTxt(cfgOf(C.campaign).genders, 'another')}</a></div>`;
  bindPosters();
}
// 📲 روابط «أبناؤنا» في رسالة واتساب واحدة — المحادثات تنتقل مع الجوال الجديد، والتخزين المحلّيّ لا
function waAll(kids) {
  const byO = new Map(); kids.forEach(k => { const o = k.o || ''; if (!byO.has(o)) byO.set(o, []); byO.get(o).push(k); });
  const body = [...byO.entries()].map(([o, ks]) => (byO.size > 1 && o ? `— ${o} —\n` : '') + ks.map(k => `${k.n}:\n${BASE}?k=${k.t}`).join('\n\n')).join('\n\n');
  const ttl = byO.size === 1 && kids[0].o ? `روابط أبنائنا في ${kids[0].o}` : 'روابط أبنائنا في حملات الفجر';
  return 'https://wa.me/?text=' + encodeURIComponent(`${ttl} (يُعلَّم منها الفجر كل صباح):\n\n${body}`);
}
function waSaveHtml(kids) {
  return `<a class="btn light" style="margin-top:14px" id="h-wa" href="${esc(waAll(kids))}">📲 احفظ ${kids.length > 1 ? 'روابطهم' : 'رابطه'} في واتساب</a>
    <p class="muted" style="margin:6px 2px 0">أرسلها لنفسك أو لزوجتك، فإن غيّرت جوالك فتحتَها من المحادثة وعادت صفحاتهم كما هي.</p>`;
}
// نصوص التسجيل بحسب المبادرات المفتوحة في الحملة
function gendersTxt(gs, what) {
  if (what === 'another') return gs === 'M' ? 'سجّل ابنًا آخر' : gs === 'F' ? 'سجّل ابنةً أخرى' : 'سجّل ابنًا أو ابنةً أخرى';
  return '';
}

function citiesOf() {
  const set = new Set(C.places.filter(p => p.country === C.campaign.country).map(p => p.city));
  if (C.campaign.city) set.add(C.campaign.city);
  return [...set].sort((a, b) => a.localeCompare(b, 'ar'));
}

function renderReg(msg) {
  const c = C.campaign;
  if (c.reg_open !== 'Y' || c.today > c.days) {
    app.innerHTML = `${head()}<div class="card"><h2>التسجيل مغلق</h2><p>راجع إدارة المبادرة.</p></div>`;
    return;
  }
  const cf = cfgOf(c), both = cf.genders === 'MF', mosque = c.kind === 'mosque';
  const late = c.today > 1 ? `<p class="muted">الحملة بدأت؛ ما فات قبل التسجيل يُحسب من أيامها.</p>` : '';
  // 📱 جهازٌ بلا أبناءٍ في هذه الحملة: التسجيل بالاسم والجوال نفسيهما يعيد الرابط القديم بأيامه (again)
  const back = store.get('fajr_kids', []).some(k => k.c === CODE) ? '' : `<p class="ok" style="margin:0 0 12px">📱 <b>سجّلتَ أبناءك من قبل وغيّرتَ جهازك؟</b> سجّلهم هنا بالاسم والجوال نفسيهما، فتعود صفحاتهم وأيامهم كما هي. وإن غيّرت رقم جوالك، أو سجّلهم مشرف المسجد عنك، فاطلب روابطهم منه.</p>`;
  // ① الاختيار أوّلًا (إن فتحت الحملة المبادرتين) ⇒ ② إعلان المبادرة المختارة ⇒ ③ النموذج
  const choose = both ? `<section class="card">${back}<h2>في أيّ مبادرةٍ تسجّل؟</h2>
    <div class="pick">
      <button type="button" id="g-M" aria-pressed="${f.g === 'M'}">${ICON.M}<b>رجال الفجر</b><small>للأبناء · الصلاة جماعةً في المسجد</small></button>
      <button type="button" id="g-F" aria-pressed="${f.g === 'F'}">${ICON.F}<b>نساء الفجر</b><small>للبنات · ${cf.f_place === 'Y' ? 'الصلاة في وقتها' : 'الصلاة في وقتها بالبيت'}</small></button>
    </div></section>` : '';
  if (!f.g) {
    const how = `<section class="card how"><h2>كيف تعمل المبادرة؟</h2><ol>
      <li><b>سجّل مرّةً واحدة</b><span>اسم المشارك وعمره وجوال وليّ الأمر، فتصلك صفحته الخاصّة.</span></li>
      <li><b>علِّم الفجر كل صباح</b><span>بلمسة: صلّى، أو فاتته، أو له عذر — وتضيء خانةٌ في دائرة الأيام.</span></li>
      <li><b>أكمل ${daysTxt(c.days)}</b><span>والملتزمون يُكرَّمون في ختام الحملة بإذن الله.</span></li></ol></section>`;
    app.innerHTML = `${head()}${choose}${rulesHtml(c, true)}${how}`;
    // لا قفز بعد الاختيار: الإعلان والنموذج يظهران تحته في مكانه، والقفز كان يُخفي الاختيار والإعلان
    ['M', 'F'].forEach(g => $('g-' + g).onclick = () => { f.g = g; renderReg(); });
    return;
  }
  const askPlace = f.g === 'M' || cf.f_place === 'Y';
  const dial = C.dials.find(d => d.dial === f.dial);
  app.innerHTML = `${head()}${choose}${posterHtml(true, f.g)}${rulesHtml(c, !both)}<form class="card" id="rf" novalidate>${both ? '' : back}
    <h2>تسجيل ${f.g === 'F' ? 'طالبة في نساء الفجر' : 'طالبٍ في رجال الفجر'}</h2><p class="muted" style="margin:0">يملؤه وليّ الأمر مرّةً واحدة، ثم يصله رابط الصفحة الخاصّة</p>${late}
    <label for="r-name">${f.g === 'F' ? 'اسم الطالبة كاملًا' : 'اسم الطالب كاملًا'}</label><input id="r-name" autocomplete="name" value="${esc(f.name)}" placeholder="${f.g === 'F' ? 'مثل: مريم أحمد محمود' : 'مثل: محمد أحمد محمود'} — ثلاثة أسماءٍ فأكثر">
    <label for="r-age">العمر</label><input id="r-age" inputmode="numeric" value="${esc(f.age)}" placeholder="بالسنوات" style="max-width:140px">
    ${mosque ? '' : `<label for="r-city">المدينة أو الحيّ</label><input id="r-city" list="cities" value="${esc(f.city)}" autocomplete="off"><datalist id="cities">${citiesOf().map(x => `<option value="${esc(x)}">`).join('')}</datalist>`}
    ${askPlace ? (mosque ? `<label>مكان الصلاة</label><span class="chip">${esc(c.place ? c.place.name : '')}</span>`
                         : `<label for="r-q">المسجد أو مكان الصلاة</label><div id="placebox"></div>`) : ''}
    <label for="r-mobile">جوال وليّ الأمر</label>
    <div class="phone"><select id="r-dial" aria-label="مفتاح الدولة">${C.dials.map(d => `<option value="${esc(d.dial)}"${d.dial === f.dial ? ' selected' : ''}>+${esc(d.dial)} ${esc(d.name)}</option>`).join('')}</select>
    <input id="r-mobile" inputmode="tel" autocomplete="tel" value="${esc(f.mobile)}" placeholder="${dial ? 'مثل ' + ('5' + '9912345678901').slice(0, dial.min) : 'رقم الجوال'}"></div>
    <button class="btn dark" id="r-go" type="submit" style="margin-top:18px">سجّل</button>
    <p class="err" id="r-err" ${msg ? '' : 'hidden'}>${esc(msg || '')}</p></form>`;
  const keep = () => { f.name = $('r-name').value; f.age = $('r-age').value; if ($('r-city')) f.city = $('r-city').value.trim(); f.dial = $('r-dial').value; f.mobile = $('r-mobile').value; };
  if (both) ['M', 'F'].forEach(g => $('g-' + g).onclick = () => { keep(); f.g = g; renderReg(); });
  if ($('r-city')) $('r-city').oninput = () => { keep(); renderPlaces(); };
  $('r-dial').onchange = () => { keep(); renderReg(); $('r-mobile').focus(); };
  $('rf').onsubmit = e => { e.preventDefault(); keep(); submitReg(); };
  bindPosters();
  renderPlaces();
}

// 🕌 المسجد لرجال الفجر وحدهم — نساء الفجر يصلّين في البيت فلا يُسألن عنه
function renderPlaces() {
  const box = $('placebox');
  if (!box) return;
  if (f.place) {
    box.innerHTML = `<span class="chip">${esc(f.place.name)}${f.place.id ? '' : ' <small>(جديد، ينتظر الاعتماد)</small>'} <button type="button" id="p-chg">تغيير</button></span>`;
    $('p-chg').onclick = () => { f.place = null; renderPlaces(); $('r-q')?.focus(); };
    return;
  }
  const city = (f.city || '').trim(), q = (f.q || '').trim();
  let pool = C.places.filter(p => p.country === C.campaign.country);
  const inCity = pool.filter(p => p.city === city);
  if (inCity.length) pool = inCity;
  const hits = pool.filter(p => !q || p.name.includes(q)).slice(0, 40);
  box.innerHTML = `<input id="r-q" autocomplete="off" value="${esc(f.q)}" placeholder="ابحث باسم المسجد">
    <div class="list">${hits.map(p => `<button type="button" data-p="${p.id}">${esc(p.name)}${p.city !== city ? ' <small style="color:#4f6a70">· ' + esc(p.city) + '</small>' : ''}</button>`).join('') || '<div class="none">لا مساجد مسجّلة بعد في هذه المدينة</div>'}
    <button type="button" class="add" id="p-add">مسجدٌ آخر غير موجود${q ? ': «' + esc(q) + '»' : ' — اكتب اسمه في البحث ثم اضغط هنا'}</button></div>`;
  const qi = $('r-q');
  qi.oninput = () => { f.q = qi.value; renderPlaces(); const n = $('r-q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
  box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = C.places.find(x => String(x.id) === b.dataset.p); f.place = { id: p.id, name: p.name }; if (!f.city) f.city = p.city; renderPlaces(); });
  $('p-add').onclick = () => { const n = (f.q || '').trim(); if (n.length < 3) { qi.focus(); return; } f.place = { id: null, name: n }; renderPlaces(); };
}

let regBusy = false;
async function submitReg() {
  if (regBusy) return;
  const err = (m, id) => {
    const e = $('r-err'); e.textContent = m; e.hidden = false;
    const fld = id && $(id);
    if (fld) { fld.scrollIntoView({ behavior: 'smooth', block: 'center' }); fld.focus({ preventScroll: true }); fld.classList.add('bad'); fld.addEventListener('input', () => fld.classList.remove('bad'), { once: true }); }
    else e.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  const parts = f.name.trim().split(/\s+/);
  if (parts.length < 3 || parts.some(w => w.length < 2)) return err(f.g === 'F' ? 'اكتب اسم الطالبة كاملًا' : 'اكتب اسم الطالب كاملًا', 'r-name');
  const cf = cfgOf(C.campaign), mosque = C.campaign.kind === 'mosque';
  const age = Number(String(f.age).trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  if (!f.age || !Number.isInteger(age) || age < 3 || age > Math.min(99, +cf.age_max || 25)) return err('اكتب العمر بالسنوات', 'r-age');
  if (!mosque && f.city.length < 2) return err('اكتب المدينة أو الحيّ', 'r-city');
  if (!mosque && !f.place && f.g === 'M') return err('اختر المسجد، أو اكتب اسمه في البحث واضغط «مسجدٌ آخر»', 'r-q');
  if (f.mobile.replace(/\D/g, '').length < 6) return err('اكتب جوال وليّ الأمر', 'r-mobile');
  regBusy = true; $('r-go').disabled = true; $('r-go').textContent = 'جارٍ التسجيل…';
  if (mosque || (f.g === 'F' && cf.f_place !== 'Y')) f.place = null;   // مسجد حملة المسجد يضعه الخادم
  try {
    const j = await api('c/' + CODE + '/register', {
      name: f.name, gender: f.g, age: f.age, country: C.campaign.country, city: mosque ? '' : f.city,
      place_id: f.place && f.place.id ? String(f.place.id) : '', place_name: f.place && !f.place.id ? f.place.name : '',
      dial: f.dial, mobile: f.mobile
    });
    // again = مسجّلٌ من قبل بهذا الجوال ⇒ رابطه نفسه، بالاسم والمبادرة المحفوظين لا المكتوبين الآن
    const again = j.again === 'Y';
    const token = j.message, name = again && j.name ? j.name : f.name.trim().replace(/\s+/g, ' ');
    const g = again && (j.gender === 'M' || j.gender === 'F') ? j.gender : f.g;
    const mine = store.get('fajr_kids', []);
    if (!mine.some(x => x.t === token)) mine.push({ t: token, n: name, g, c: CODE, o: C.campaign.org || C.campaign.title });
    store.set('fajr_kids', mine);
    const last = store.get('fajr_last', {});
    store.set('fajr_last', { cc: CODE, city: f.city, place: f.place && f.place.id ? f.place : (f.g === 'F' && last.cc === CODE ? last.place || null : null), dial: f.dial, mobile: f.mobile });
    regDone(token, name, again, g);
  } catch (e) { err(e.message); }
  regBusy = false;
  if ($('r-go')) { $('r-go').disabled = false; $('r-go').textContent = 'سجّل'; }
}

function regDone(token, name, again, g) {
  const url = BASE + '?k=' + token;
  const wa = 'https://wa.me/?text=' + encodeURIComponent('صفحة ' + name + ' في ' + C.campaign.title + ':\n' + url);
  const ini = (g || f.g) === 'F' ? 'نساء الفجر' : 'رجال الفجر';
  app.innerHTML = `${head()}<div class="card"><h2>${again ? 'مسجّلٌ من قبل' : 'تمّ التسجيل'}</h2>
    <div class="ok">${again ? `<b>${esc(name)}</b> مسجّلٌ في ${ini} بهذا الجوال من قبل، فلم يُكرَّر تسجيله.` : `سُجِّل <b>${esc(name)}</b> في ${ini}.`}</div>
    <p>هذا رابط صفحته الخاصّة. احفظه، فبه يعلّم صلاته كل صباح:</p>
    <div class="link">${esc(url)}</div>
    <a class="btn go" href="${esc(url)}">افتح صفحة ${esc(shortName(name))}</a>
    <button class="btn light" id="d-copy">نسخ الرابط</button>
    <a class="btn light" href="${esc(wa)}">أرسله لنفسي على واتساب</a>
    <a class="btn dark" href="${esc(regUrl(CODE))}&new=1">${gendersTxt(cfgOf(C.campaign).genders, 'another')}</a>
    <p class="muted" style="margin-top:12px">في الصفحة الخاصّة: من قائمة المتصفّح اختر «إضافة إلى الشاشة الرئيسية» فتصير كالتطبيق.</p></div>`;
  $('d-copy').onclick = async e => { try { await navigator.clipboard.writeText(url); e.target.textContent = 'نُسخ ✓'; } catch { e.target.textContent = 'انسخه من الإطار أعلاه'; } };
}

/* ───────────────────────── المدير ───────────────────────── */
let A = null, aKey = store.get('fajr_admin_' + CODE, ''), aQ = '', aG = '', aPlace = '', aSort = 'p', aThr = null, aMsg = '', aHidden = false, aDup = false;
// قائمة المسجّلين صفحاتٌ: 40 ثم «اعرض آخرين» — وكل تغييرٍ في البحث أو التصفية يعيدها إلى 40
const PAGE = 40;
let aLim = PAGE, aAt = null, aTab = store.get('fajr_admin_tab', 'kids') === 'places' ? 'places' : 'kids';
// مفتاح الشخص: الاسم الأوّل واسم الأب بعد التوحيد — يطابق name_key في QMC_FAJR_PKG حرفًا بحرف
function nameNorm(s) {
  let l = String(s || '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْـ]/g, '');
  l = (' ' + l.replace(/عبد\s+/g, 'عبد').trim().replace(/\s+/g, '  ') + ' ').replace(/ (بن|بنت|ابن|ابنه) /g, ' ');
  return l.trim().replace(/\s+/g, ' ');
}
function nameKey(s) { return nameNorm(s).split(' ').slice(0, 2).join(' '); }
// المتشابهون: الجوال نفسه والأوّل واسم الأب نفسهما، أو الاسم كاملًا نفسه بجوالين ⇒ يراجعهم المشرف
function dupIds(kids) {
  const by = new Map(), add = (key, k) => { if (!by.has(key)) by.set(key, []); by.get(key).push(k.id); };
  kids.forEach(k => { add('m|' + k.g + '|' + k.mobile + '|' + nameKey(k.name), k); add('f|' + k.g + '|' + nameNorm(k.name), k); });
  const ids = new Set();
  by.forEach(v => { if (v.length > 1) v.forEach(i => ids.add(i)); });
  return ids;
}
// 📘 الدليل مفتوحٌ أوّل مرّة على هذا الجهاز، ثم مطويٌّ ويُفتح باللمس
let aGuide = !store.get('fajr_guide_seen_' + CODE, false);

function guideHtml(c) {
  const reg = regUrl(CODE), mosque = c.kind === 'mosque';
  return `<details class="card guide" id="guide"${aGuide ? ' open' : ''}><summary>دليل الاستخدام</summary>
  <ol>
    ${mosque ? '' : '<li><b>أضِف المساجد قبل نشر الرابط.</b> في «المساجد» ← «إضافة مساجد»: اكتب المدينة، ثم اسم كل مسجدٍ في سطر، واضغط «إضافة المساجد». تظهر للأولياء فورًا، والمكرّر يُتخطّى.</li>'}
    <li><b>انشر رابط التسجيل للأولياء</b> في مجموعات واتساب:
      <div class="link">${esc(reg)}</div><button class="mini" id="g-copy" type="button">نسخ رابط التسجيل</button> <button class="mini y" id="g-poster" type="button">📣 ملصق برمز QR</button></li>
    <li><b>الوليّ يسجّل ابنه أو ابنته مرّةً واحدة</b>، فيصله رابطٌ خاصٌّ يعلّم منه كل صباح: صلّى، أو فاتته، أو له عذر. ${c.grace > 0 ? 'يُعلَّم اليوم أو الأمس فقط' : 'يُعلَّم اليوم نفسه فقط'}، والفائتة تُحسب ولا يبدأ العدّ من جديد.</li>
    <li><b>تسجّل أنت عن الوليّ</b> من «سجّل مشاركًا» أسفل الصفحة (حلقة المسجد من جوالك دفعةً واحدة)، ثم «أرسل رابطه لوليّه» فيفتح واتساب برسالةٍ جاهزة. ولو أعاد الوليّ التسجيل بالاسم والجوال نفسيهما وصله الرابط نفسه؛ وإن غيّر الوليّ رقمه فاضغط «نسخ رابطه» وأرسله إلى رقمه الجديد.</li>
    ${mosque ? '' : '<li><b>مساجد أضافها الأولياء:</b> تظهر في «تنتظر الاعتماد». اضغط «اعتماد» إن كان الاسم صحيحًا، أو اختر من «دمج في…» المسجدَ الصحيح إن كان مكرّرًا أو مكتوبًا بإملاءٍ آخر، فيُنقل المسجّلون عليه إليه.</li>'}
    <li><b>المتابعة اليومية:</b> «علّموا اليوم» و«صلّوا فجر اليوم» في أعلى الصفحة، ومخطّط الصلاة يومًا بيوم. ومن قلّت صلاته: رتّب «المسجّلون» بالأكثر صلاة، وتواصل مع وليّه بلمس رقم جواله (يفتح واتساب).</li>
    <li><b>تسجيلٌ خاطئ أو مكرّر:</b> «إخفاء» يُغلق رابطه ويُخرجه من الأعداد، و«إظهار» يعيده كما كان.</li>
    <li><b>التكريم:</b> حرّك مؤشّر «مستحقّو التكريم» إلى الحدّ المعتمد فيظهر عددهم، ثم «تنزيل الكشف» يعطيك ملفًّا يُفتح في Excel بالأسماء والأعداد والجوالات. صفِّ بـ«بحث» والمسجد والمبادرة قبل التنزيل لكشفٍ جزئيّ.</li>
    <li><b>إغلاق التسجيل</b> متى أردتم بزرّ «إغلاق التسجيل»، ويُفتح ثانيةً بالزرّ نفسه. ويُغلق تلقائيًّا بعد اليوم الأخير.</li>
    <li><b>المفتاح أمانة:</b> من يملكه يرى جوالات الأولياء وروابط المشاركين، فلا تنشره. إن تسرّب فاطلب مفتاحًا جديدًا، فيبطل القديم فورًا.</li>
  </ol>
  <p class="muted">للدعم الفنّيّ: ${esc(cfgOf(c).support || 'راسل من أرسل إليك رابط هذه اللوحة')}.</p></details>`;
}

async function adminPage() {
  document.querySelector('main').classList.add('wide');
  // رابط المشرف الذي أُرسل له يحمل مفتاحه (ak) ⇒ يُحفظ على جهازه ويُزال من الرابط
  const ak = (qs.get('ak') || '').trim().toLowerCase();
  if (DEMO) aKey = 'demo';
  if (/^[0-9a-f]{24}$/.test(ak)) { aKey = ak; store.set('fajr_admin_' + CODE, ak); try { history.replaceState(null, '', BASE + '?c=' + CODE + '&admin'); } catch {} }
  if (!aKey) return adminLogin();
  await adminCall({});
}
function adminLogin(msg) {
  app.innerHTML = `<form class="card" id="af"><h2>إدارة المبادرة</h2><label for="a-key">مفتاح المدير</label><input id="a-key" autocomplete="off" dir="ltr">
    <button class="btn dark" style="margin-top:14px">دخول</button>${msg ? `<p class="err">${esc(msg)}</p>` : ''}</form>
    ${DEMO ? '' : `<details class="card" id="rcv"><summary>نسيت المفتاح أو ضاع الرابط؟</summary>
      <p class="muted">إن كتبتَ بريدك عند فتح الحملة أرسلنا إليه رابطًا جديدًا (ويتوقّف القديم). وإن لم تكتبه فراسلنا على واتساب.</p>
      <form id="rf" novalidate><label for="r-email">البريد الذي أدخلته</label><input id="r-email" type="email" inputmode="email" autocomplete="email" dir="ltr">
      <button class="btn light" id="r-go" style="margin-top:12px">أرسل رابطًا جديدًا</button><p class="muted" id="r-msg" hidden></p></form></details>`}`;
  $('af').onsubmit = e => { e.preventDefault(); aKey = $('a-key').value.trim().toLowerCase(); adminCall({}); };
  if ($('rf')) $('rf').onsubmit = async e => {
    e.preventDefault();
    const em = $('r-email').value.trim(), out = $('r-msg'), b = $('r-go');
    out.hidden = false;
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(em)) { out.className = 'err'; out.textContent = 'اكتب البريد كاملًا'; $('r-email').focus(); return; }
    b.disabled = true; b.textContent = 'جارٍ الإرسال…';
    try { const j = await api('c/' + CODE + '/recover', { email: em }); out.className = 'muted'; out.textContent = '✉ ' + j.message; }
    catch (x) { out.className = 'err'; out.textContent = x.message; }
    b.disabled = false; b.textContent = 'أرسل رابطًا جديدًا';
  };
}
async function adminCall(extra) {
  try {
    A = await api('admin/' + CODE, Object.assign({ key: aKey, action: '' }, extra));
    store.set('fajr_admin_' + CODE, aKey);
    if (aThr === null) aThr = Math.min(A.campaign.days, +cfgOf(A.campaign).honor || A.campaign.days);
    aAt = new Date();
    renderAdmin();
    return true;
  } catch (e) {
    if (/مفتاح/.test(e.message)) { store.set('fajr_admin_' + CODE, ''); aKey = ''; adminLogin(e.message); return false; }
    aMsg = e.message; if (A) renderAdmin(); else adminLogin(e.message);
    return false;
  }
}
function renderAdmin() {
  const c = A.campaign, N = c.days, T = Math.min(Math.max(c.today, 0), N);
  const gs = cfgOf(c).genders, mosque = c.kind === 'mosque';
  if (mosque && aTab === 'places') aTab = 'kids';
  const kids = A.kids.filter(k => k.active === 'Y');
  const m = kids.filter(k => k.g === 'M').length;
  const todayRow = A.daily.find(d => d.d === c.today) || { p: 0, m: 0, e: 0 };
  const marked = todayRow.p + todayRow.m + todayRow.e;
  const elig = kids.filter(k => k.p >= aThr).length;
  const approved = A.places.filter(p => p.status === 'A'), pending = A.places.filter(p => p.status === 'P');
  const nHidden = A.kids.filter(k => k.active !== 'Y').length;
  // المتشابهون يُكشفون من الجميع، ثم يُعدّون ويُعرضون بالتصفية نفسها (المبادرة والمسجد والبحث) — فالعدد على الزرّ = ما يظهر عند لمسه
  const allDups = dupIds(kids);
  const passes = k => (!aQ || k.name.includes(aQ) || String(k.mobile).includes(aQ)) && (!aG || k.g === aG) && (!aPlace || String(k.place_id) === aPlace);
  const dups = new Set(kids.filter(k => allDups.has(k.id) && passes(k)).map(k => k.id));
  if (!allDups.size) aDup = false;
  let rows = A.kids.filter(k => (aHidden ? k.active !== 'Y' : k.active === 'Y') && (!aDup || dups.has(k.id)) && passes(k));
  if (aDup) rows.sort((a, b) => nameKey(a.name).localeCompare(nameKey(b.name), 'ar') || a.id - b.id);
  else rows.sort(aSort === 'p' ? (a, b) => b.p - a.p || a.name.localeCompare(b.name, 'ar') : (a, b) => a.name.localeCompare(b.name, 'ar'));
  const days = []; for (let i = 1; i <= T; i++) days.push(A.daily.find(d => d.d === i) || { d: i, p: 0 });
  const mx = Math.max(1, kids.length);
  app.innerHTML = `<h1>${esc(c.title)}</h1><div class="org">${esc(c.org || '')}${mosque && c.place && c.place !== c.org ? ' · ' + esc(c.place) : ''}${c.city ? ' · ' + esc(c.city) : ''} · البداية <bdi dir="ltr">${esc(c.start)}</bdi> ·${c.today < 1 ? 'لم تبدأ' : c.today > N ? 'انتهت' : 'اليوم ' + ar(c.today) + ' من ' + ar(N)}${A.via === 'group' ? ' · بمفتاح الجهة' : A.via === 'owner' ? ' · بمفتاح لوحة الاعتماد' : ''}</div>
  <div class="arow"><button type="button" class="mini y" id="a-ref">↻ تحديث</button><a class="mini y" href="${esc(regUrl(CODE))}&check" id="a-check">✔ التفقّد في المسجد</a><button type="button" class="mini y" id="a-poster">📣 ملصق التسجيل</button><span>آخر تحديث ${aAt ? aAt.toLocaleTimeString('ar-u-nu-latn', { hour: 'numeric', minute: '2-digit' }) : ''}</span></div>
  ${aMsg ? `<p class="err" style="color:#ffd2c6">${esc(aMsg)}</p>` : ''}
  ${guideHtml(c)}
  <div class="card">
    <div class="kpis"><div><b>${ar(kids.length)}</b><span>مسجّلون</span></div>${gs === 'MF' ? `<div><b>${ar(m)}</b><span>رجال الفجر</span></div><div><b>${ar(kids.length - m)}</b><span>نساء الفجر</span></div>` : ''}
    <div><b>${ar(marked)}</b><span>علّموا اليوم</span></div><div><b>${ar(todayRow.p)}</b><span>صلّوا فجر اليوم</span></div></div>
    <div class="grid2" style="margin-top:14px">
      <div><b>مستحقّو التكريم</b><label for="thr" style="margin:6px 0">من صلّى <b>${ar(aThr)}</b> فجرًا فأكثر: <b>${ar(elig)}</b> ${elig === 1 ? 'مشارك' : 'مشاركًا'}</label>
        <input type="range" id="thr" min="${Math.max(1, N - 15)}" max="${N}" value="${aThr}" style="padding:0;border:0;accent-color:#2a8c80">
        <div class="tools">${elig ? `<button class="mini y" id="a-cert">🏅 شهادات المستحقّين (${ar(elig)})</button>` : ''}<button class="mini" id="a-cprev">👁 معاينة الشهادة</button><button class="mini" id="a-csv">تنزيل الكشف (CSV)</button>
        <button class="mini ${c.reg_open === 'Y' ? 'r' : 'y'}" id="a-reg">${c.reg_open === 'Y' ? 'إغلاق التسجيل' : 'فتح التسجيل'}</button></div></div>
      <div><b>الصلاة يومًا بيوم</b> <span class="muted">(من ${ar(kids.length)})</span>
        ${T < 1 ? '<p class="muted">لم تبدأ بعد</p>' : (() => { const last = days[days.length - 1]; const pc = Math.round(last.p / mx * 100);
          return `<p class="bsum">${last.d === c.today ? 'اليوم' : 'اليوم ' + ar(last.d)}: <b>${ar(last.p)}</b> صلّوا · <bdi dir="ltr">${ar(pc)}%</bdi> من المسجّلين</p>
        <div class="dgrid" style="grid-template-columns:repeat(${N > 40 ? 10 : N < 8 ? N : 8},1fr)">${Array.from({ length: N }, (_, i) => { const d = days[i];
          if (!d) return `<i class="f" title="اليوم ${ar(i + 1)}"><small>${ar(i + 1)}</small></i>`;
          const r = d.p / mx, t = d.d === c.today;
          return `<i class="${t ? 't' : r >= .5 ? 'dk' : ''}"${t ? '' : ` style="background:rgba(42,140,128,${(.12 + .88 * r).toFixed(2)})"`} title="اليوم ${ar(d.d)}: ${ar(d.p)} صلّوا"><small>${ar(d.d)}</small><b>${ar(d.p)}</b></i>`; }).join('')}</div>`; })()}</div>
    </div>
  </div>
  <div class="tabs" role="tablist">
    <button type="button" role="tab" data-tab="kids" aria-selected="${aTab === 'kids'}">المسجّلون <small>${ar(kids.length)}</small></button>
    ${mosque ? '' : `<button type="button" role="tab" data-tab="places" aria-selected="${aTab === 'places'}">المساجد <small>${ar(approved.length)}</small>${pending.length ? `<i>${ar(pending.length)} تنتظر</i>` : ''}</button>`}
    <button type="button" role="tab" data-tab="teams" aria-selected="${aTab === 'teams'}">المجموعات <small>${ar((A.teams || []).length)}</small></button>
    <button type="button" role="tab" data-tab="add" aria-selected="${aTab === 'add'}">سجّل مشاركًا</button>
    <button type="button" role="tab" data-tab="page" aria-selected="${aTab === 'page'}">صفحة الحملة</button></div>
  ${aTab === 'teams' ? teamsHtml(c) : ''}
  ${aTab === 'add' ? importHtml(c) + addKidHtml(c) : ''}
  ${aTab === 'page' ? pageHtml(c) : ''}
  ${aTab === 'places' ? `<div class="card"><h2>المساجد</h2>
    ${pending.length ? `<p class="muted">أضافها الأولياء وتنتظر الاعتماد (${ar(pending.length)}):</p>` + pending.map(p => `<div class="pend"><span>${esc(p.name)} <small class="muted">· ${esc(p.city)} · ${ar(p.kids)}</small></span>
      <span class="a"><button class="mini y" data-ap="${p.id}">اعتماد</button><select data-mg="${p.id}"><option value="">دمج في…</option>${approved.map(x => `<option value="${x.id}">${esc(x.name)} · ${esc(x.city)}</option>`).join('')}</select></span></div>`).join('') : '<p class="muted">لا مساجد تنتظر الاعتماد.</p>'}
    <form id="a-add" style="margin-top:12px"><b>إضافة مساجد</b> <span class="muted">— اسم كل مسجدٍ في سطر، وتُعتمد مباشرة</span>
      <input id="a-city" placeholder="المدينة أو الولاية" value="${esc(c.city || '')}" style="margin-top:6px">
      <textarea id="a-pnames" placeholder="${esc(cfgOf(c).example || 'المسجد الكبير')}&#10;مسجد الرحمة&#10;…" style="margin-top:6px;min-height:110px"></textarea>
      <button class="mini y" id="a-addbtn" style="margin-top:6px">إضافة المساجد</button></form>
    <h3 class="sub">المعتمدة (${ar(approved.length)}) <span class="muted">— بعدد المسجّلين عليها</span></h3>
    ${approved.length ? `<ul class="plist">${approved.slice().sort((a, b) => b.kids - a.kids || a.name.localeCompare(b.name, 'ar')).map(p => `<li><span>${esc(p.name)}</span><b>${ar(p.kids)}</b></li>`).join('')}</ul>` : '<p class="muted">لا شيء بعد</p>'}</div>` : ''}
  ${aTab === 'kids' ? `<div class="card"><h2>المسجّلون</h2>
    <div class="tools" id="f-tools"><input id="f-q" placeholder="بحث بالاسم أو الجوال" value="${esc(aQ)}">
      ${gs === 'MF' ? `<select id="f-g"><option value="">الجميع</option><option value="M"${aG === 'M' ? ' selected' : ''}>رجال الفجر</option><option value="F"${aG === 'F' ? ' selected' : ''}>نساء الفجر</option></select>` : ''}
      ${mosque ? '' : `<select id="f-p"><option value="">كل المساجد</option>${approved.concat(pending).map(p => `<option value="${p.id}"${aPlace === String(p.id) ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`}
      <select id="f-s"><option value="p">الأكثر صلاة</option><option value="n"${aSort === 'n' ? ' selected' : ''}>بالاسم</option></select>
      ${(dups.size || aDup) && !aHidden ? `<button type="button" class="mini ${aDup ? '' : 'r'}" id="f-d">${aDup ? 'رجوع إلى المسجّلين' : 'أسماء متشابهة (' + ar(dups.size) + ')'}</button>` : ''}
      ${nHidden && !aDup ? `<button type="button" class="mini" id="f-h">${aHidden ? 'رجوع إلى المسجّلين' : 'المخفيّون (' + ar(nHidden) + ')'}</button>` : ''}</div>
    ${aDup ? '<p class="muted">لعلّ الابن نفسه سُجّل مرّتين باسمٍ مكتوبٍ بصيغتين. تأكّد من وليّه، ثم أبقِ التسجيل الذي يعلّم منه وأخفِ الآخر (رابط المخفيّ يتوقّف).</p>' : ''}
    <p class="muted" id="f-n">${rows.length > aLim ? 'يظهر ' + ar(aLim) + ' من ' + ar(rows.length) : ar(rows.length) + (rows.length === 1 ? ' مسجّل' : ' مسجّلًا')}${aQ || aG || aPlace ? ' (بحسب البحث)' : ''}</p>
    <div class="scroll"><table class="stack"><thead><tr><th>الاسم</th><th>المسجد</th><th>صلّى</th><th>فاتته</th><th>عذر</th><th>الجوال</th><th></th></tr></thead><tbody>
    ${rows.slice(0, aLim).map(k => `<tr style="${k.active === 'Y' ? '' : 'opacity:.45'}"><td class="nm"><span class="knum">${ar(k.n)}</span> ${esc(k.name)}<br><small class="muted">${gs === 'MF' ? (k.g === 'F' ? 'نساء الفجر · ' : 'رجال الفجر · ') : ''}${k.age ? ar(k.age) + ' سنة' : ''}${k.team ? ' · ' + esc(((A.teams || []).find(t => t.id === k.team) || {}).name || '') : ''}${k.v ? ' · ✔ أكّده المشرف ' + ar(k.v) : ''}</small></td><td class="pl" data-l="المسجد">${esc(k.place || '—')}</td>
      <td class="n st" data-l="صلّى"><b>${ar(k.p)}</b></td><td class="n st" data-l="فاتته">${ar(k.m)}</td><td class="n st" data-l="عذر">${ar(k.e)}</td>
      <td class="n mb" data-l="الجوال"><a dir="ltr" href="https://wa.me/${esc(k.mobile)}">+${esc(k.mobile)}</a></td>
      <td class="acts"><a class="mini" href="https://wa.me/${esc(k.mobile)}?text=${encodeURIComponent('السلام عليكم، هذا رابط صفحة ' + k.name + ' في ' + c.title + '، يعلّم منه صلاة الفجر كل صباح:\n' + BASE + '?k=' + k.token)}">أرسل رابطه لوليّه</a> <button class="mini" data-cp="${esc(k.token)}">نسخ رابطه</button>${k.active === 'Y' ? ` <button class="mini" data-rn="${k.id}">تعديل الاسم</button>` : ''} <button class="mini ${k.active === 'Y' ? 'r' : 'y'}" data-hd="${k.id}" data-act="${k.active}">${k.active === 'Y' ? 'إخفاء' : 'إظهار'}</button></td></tr>`).join('') || '<tr><td colspan="8" class="muted">لا أحد بعد</td></tr>'}
    </tbody></table></div>
    ${rows.length > aLim ? `<button type="button" class="mini y more" id="f-more">اعرض ${ar(Math.min(PAGE, rows.length - aLim))} آخرين (بقي ${ar(rows.length - aLim)})</button>` : ''}</div>
  <button type="button" class="ftop" id="f-top" hidden>↑ البحث</button>` : ''}`;
  aMsg = '';
  store.set('fajr_guide_seen_' + CODE, true);
  $('guide').ontoggle = e => { aGuide = e.target.open; };
  $('g-copy').onclick = async e => { try { await navigator.clipboard.writeText(regUrl(CODE)); e.target.textContent = 'نُسخ ✓'; } catch { e.target.textContent = 'انسخه من الإطار أعلاه'; } };
  bindAddKid(c);
  bindImport(c);
  bindPage(c);
  bindTeams(c);
  $('thr').oninput = e => { aThr = +e.target.value; renderAdmin(); $('thr').focus(); };
  $('a-reg').onclick = () => adminCall({ action: 'REG_OPEN', value: c.reg_open === 'Y' ? 'N' : 'Y' });
  $('a-csv').onclick = () => csv(rows);
  $('a-poster').onclick = () => posterView(c);
  if ($('g-poster')) $('g-poster').onclick = () => posterView(c);
  // الشهادات لمن بلغ الحدّ المختار أعلاه (المسجّلون الظاهرون لا المخفيّون) بترتيب الاسم؛ قبل نهاية الحملة تُعرض تجربةً
  // معاينة شهادةٍ واحدة في أيّ وقت: باسم مشاركٍ حقيقيّ (صاحب أكثر الصلوات)، أو باسمٍ مثالٍ إن لم يسجّل أحد
  $('a-cprev').onclick = () => {
    const k = kids.slice().sort((a, b) => b.p - a.p || a.name.localeCompare(b.name, 'ar'))[0];
    certs(c, [k || { name: 'اسم المشارك كاملًا', g: gs === 'F' ? 'F' : 'M', p: aThr }], true);
  };
  if ($('a-cert')) $('a-cert').onclick = () => {
    if (c.today <= N && !confirm('الحملة لم تنتهِ بعد، فالعدد قد يزيد. أتعرض الشهادات الآن للمعاينة؟')) return;
    certs(c, kids.filter(k => k.p >= aThr).sort((a, b) => a.name.localeCompare(b.name, 'ar')));
  };
  $('a-ref').onclick = e => { e.target.disabled = true; e.target.textContent = 'جارٍ التحديث…'; adminCall({}); };
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
    if (aTab === b.dataset.tab) return;
    aTab = b.dataset.tab; store.set('fajr_admin_tab', aTab); renderAdmin();
    document.querySelector('.tabs').scrollIntoView({ block: 'start' });
  });
  if ($('a-add')) $('a-add').onsubmit = async e => {
    e.preventDefault();
    const cy = $('a-city').value.trim().replace(/\s+/g, ' ');
    if (cy.length < 2) { $('a-city').focus(); return; }
    const have = new Set(A.places.filter(p => p.city === cy).map(p => p.name));
    const names = [...new Set($('a-pnames').value.split('\n').map(s => s.trim().replace(/\s+/g, ' ')).filter(s => s.length >= 3 && !have.has(s)))];
    if (!names.length) { aMsg = 'لا أسماء جديدة لإضافتها (المكرّر يُتخطّى)'; return renderAdmin(); }
    const btn = $('a-addbtn'); btn.disabled = true;
    let done = 0, bad = [];
    for (const n of names) {
      btn.textContent = `جارٍ الإضافة ${ar(done + 1)} من ${ar(names.length)}…`;
      try { await api('admin/' + CODE, { key: aKey, action: 'PLACE_ADD', name: n, city: cy }); done++; }
      catch (x) { bad.push(n); }
    }
    aMsg = bad.length ? `أُضيف ${ar(done)}، وتعذّر: ${bad.join('، ')}` : '';
    await adminCall({});
  };
  app.querySelectorAll('[data-ap]').forEach(b => b.onclick = () => adminCall({ action: 'PLACE_APPROVE', place_id: b.dataset.ap }));
  app.querySelectorAll('[data-mg]').forEach(s => s.onchange = () => { if (s.value) adminCall({ action: 'PLACE_MERGE', place_id: s.dataset.mg, into_id: s.value }); });
  app.querySelectorAll('[data-hd]').forEach(b => b.onclick = () => adminCall({ action: b.dataset.act === 'Y' ? 'KID_HIDE' : 'KID_SHOW', kid_id: b.dataset.hd }));
  app.querySelectorAll('[data-rn]').forEach(b => b.onclick = () => {
    const k = A.kids.find(x => String(x.id) === b.dataset.rn);
    if (!k) return;
    let n = prompt('الاسم كاملًا كما يُكتب في الشهادة', k.name);
    if (n === null) return;
    n = n.trim().replace(/\s+/g, ' ');
    if (n === k.name) return;
    const bad = nameErr(n);
    if (bad) { alert(bad); return; }
    adminCall({ action: 'KID_RENAME', kid_id: k.id, name: n });
  });
  app.querySelectorAll('[data-cp]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(BASE + '?k=' + b.dataset.cp); b.textContent = 'نُسخ ✓'; } catch { prompt('الرابط', BASE + '?k=' + b.dataset.cp); } });
  topBtnSync();
  if (!window.__fajrTop) { window.__fajrTop = true; addEventListener('scroll', topBtnSync, { passive: true }); }
  if (aTab !== 'kids') return;
  const fq = $('f-q');
  if (!$('f-g')) aG = '';
  if (!$('f-p')) aPlace = ''; fq.oninput = () => { aQ = fq.value.trim(); aLim = PAGE; renderAdmin(); const n = $('f-q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
  if ($('f-g')) $('f-g').onchange = e => { aG = e.target.value; aLim = PAGE; renderAdmin(); };
  if ($('f-p')) $('f-p').onchange = e => { aPlace = e.target.value; aLim = PAGE; renderAdmin(); };
  $('f-s').onchange = e => { aSort = e.target.value; aLim = PAGE; renderAdmin(); };
  if ($('f-h')) $('f-h').onclick = () => { aHidden = !aHidden; aLim = PAGE; renderAdmin(); };
  if ($('f-d')) $('f-d').onclick = () => { aDup = !aDup; aLim = PAGE; renderAdmin(); };
  if ($('f-more')) $('f-more').onclick = () => { aLim += PAGE; renderAdmin(); };
  // ↑ البحث: يظهر حين يُتجاوز مربّع البحث نزولًا، فيعود إليه بلمسة
  $('f-top').onclick = () => { $('f-q').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
}
function topBtnSync() {
  const b = $('f-top'), q = $('f-q');
  if (b && q) b.hidden = q.getBoundingClientRect().bottom > 0;
}
function csv(rows) {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const lines = [['الاسم', 'المبادرة', 'العمر', 'المدينة', 'المسجد', 'صلّى', 'فاتته', 'عذر', 'الجوال', 'الرابط'].map(q).join(',')]
    .concat(rows.map(k => [k.name, k.g === 'F' ? 'نساء الفجر' : 'رجال الفجر', k.age, k.city, k.place, k.p, k.m, k.e, '+' + k.mobile, BASE + '?k=' + k.token].map(q).join(',')));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
  a.download = 'fajr-' + CODE + '.csv';
  a.click();
}

/* ─────────── 🏅 شهادات المستحقّين: صفحةٌ لكلٍّ، تُطبع أو تُحفظ PDF من المتصفّح ─────────── */
const fmtCert = new Intl.DateTimeFormat('ar-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
// العدد مع المعدود: يومًا واحدًا · يومين · 3 أيام · 37 يومًا
const certDays = n => n === 1 ? 'يومًا واحدًا' : n === 2 ? 'يومين' : n >= 3 && n <= 10 ? ar(n) + ' أيام' : ar(n) + ' يومًا';
// زخرفة الركن: نجمةٌ ثمانية وخطّان على الحافّتين (تُقلب لكل ركن)
const CERT_CORNER = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 70V3h67"/><path d="M11 44V11h33"/></g><g transform="translate(27 27)" fill="currentColor"><rect x="-10" y="-10" width="20" height="20"/><rect x="-10" y="-10" width="20" height="20" transform="rotate(45)"/></g><circle cx="27" cy="27" r="4.5" fill="#fffdf7"/></svg>';
function certs(c, list, preview) {
  const N = c.days, end = dayDate(c.start, N), logo = mediaOf(c, 'logo');
  const where = [c.kind === 'mosque' && c.place && c.place !== c.org ? c.place : '', c.city].filter(Boolean).join(' · ');
  const page = k => {
    const f = k.g === 'F', who = f ? 'نساء الفجر' : 'رجال الفجر';
    const all = k.p >= N;
    return `<section class="c"><div class="fr">
      ${['tr', 'tl', 'br', 'bl'].map(p => `<i class="cn ${p}">${CERT_CORNER}</i>`).join('')}
      <div class="hd"><div class="arc"></div>${logo ? `<img class="lg" src="${esc(logo)}" alt="">` : '<div class="sun">🌅</div>'}</div>
      <div class="org">${esc(c.org || '')}${where ? ' · ' + esc(where) : ''}</div>
      <div class="bd"><h1>شهادة تكريم</h1>
      <p class="pre">تُهدى إلى ${f ? 'نجمة الفجر' : 'فارس الفجر'}</p>
      <p class="nm">${esc(k.name)}</p>
      ${k.place && k.place !== c.org ? `<p class="pl">${esc(k.place)}</p>` : ''}
      <p class="tx">${f ? 'التي حافظت' : 'الذي حافظ'} على صلاة الفجر في حملة <b class="who">${who}</b>،<br>
        ${all ? `فلم ${f ? 'تفتها' : 'تفته'} صلاةُ فجرٍ طوال ${certDays(N)}` : `فصلّى${f ? 'ت' : ''} الفجر <b>${certDays(k.p)}</b> من أصل ${certDays(N)}`}.</p>
      <p class="du">«مَن صلّى الصبحَ فهو في ذمّة الله» — رواه مسلم · نسأل الله أن ${f ? 'يثبّتها ويجعلها' : 'يثبّته ويجعله'} من أهل الفجر دائمًا</p>
      </div>
      <div class="ft">
        <div class="dt">${esc(fmtCert.format(end))}${hijri(end) ? '<small>' + esc(hijri(end)) + '</small>' : ''}</div>
        <div class="seal"><b>${ar(k.p)}</b><span>فجرًا من ${ar(N)}</span></div>
        <div class="sg">مشرف الحملة<i></i></div>
      </div>
    </div></section>`;
  };
  // تُعرض في الصفحة نفسها (النافذة المنبثقة يحجبها المتصفّح، وفي التطبيق المثبَّت تفتح متصفّحًا آخر بلا الشعار)
  closeCerts();
  const box = document.createElement('div');
  box.id = 'certs';
  box.innerHTML = `<style>
@page{size:A4 landscape;margin:0}
#certs *{box-sizing:border-box;margin:0}
#certs{position:fixed;inset:0;z-index:50;overflow:auto;direction:rtl;font:16px/1.7 "IBM Plex Sans Arabic",Tahoma,sans-serif;color:#10262c;background:#e8efee}
#certs .bar{position:sticky;top:0;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;padding:10px;background:#0b2129;color:#fff;font-size:14px;z-index:2}
#certs .bar button{font:inherit;font-weight:700;padding:8px 18px;border:0;border-radius:10px;background:#f5c04a;color:#10262c;cursor:pointer}
#certs .bar .bk{background:#fff}
#certs .c{width:297mm;height:210mm;padding:7mm;background:#2a8c80;margin:12px auto;page-break-after:always;break-after:page;overflow:hidden}
#certs .c:last-child{page-break-after:auto;break-after:auto}
#certs .fr{position:relative;height:100%;padding:8mm 24mm 7mm;display:flex;flex-direction:column;align-items:center;text-align:center;border-radius:2mm;
  background:radial-gradient(ellipse 60% 45% at 50% 0,#fbecc4 0,rgba(251,236,196,0) 100%),#fffdf7;
  box-shadow:inset 0 0 0 2.2mm #fffdf7,inset 0 0 0 2.7mm #d4a537}
#certs .cn{position:absolute;width:24mm;height:24mm;color:#d4a537;line-height:0}
#certs .cn svg{width:100%;height:100%}
#certs .cn.tl{top:4mm;left:4mm}
#certs .cn.tr{top:4mm;right:4mm;transform:scaleX(-1)}
#certs .cn.bl{bottom:4mm;left:4mm;transform:scaleY(-1)}
#certs .cn.br{bottom:4mm;right:4mm;transform:scale(-1,-1)}
#certs .hd{position:relative;width:60mm;height:27mm;display:flex;align-items:flex-end;justify-content:center}
#certs .arc{position:absolute;inset:auto 0 0;height:30mm;border-radius:30mm 30mm 0 0;background:radial-gradient(circle at 50% 100%,#f5c04a 0,#f8d98a 38%,rgba(248,217,138,0) 72%);opacity:.75}
#certs .lg{position:relative;width:24mm;height:24mm;object-fit:contain;border-radius:5mm;background:#fff;padding:1mm;box-shadow:0 1mm 3mm rgba(0,0,0,.15)}
#certs .sun{position:relative;font-size:18mm;line-height:1}
#certs .org{font-weight:700;font-size:4.5mm;color:#4f6a70;margin-top:2.5mm}
#certs .bd{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding-bottom:2mm}
#certs h1{font:700 17mm/1.2 "Reem Kufi",serif;color:#1d6f66;margin-top:2mm}
#certs .pre{font-size:5.4mm;color:#4f6a70;margin-top:1mm}
#certs .nm{font:700 13mm/1.4 "IBM Plex Sans Arabic",Tahoma,sans-serif;color:#a87410;margin-top:1mm;padding:0 14mm 1.5mm;
  background:linear-gradient(90deg,rgba(212,165,55,0),#d4a537 20%,#d4a537 80%,rgba(212,165,55,0)) bottom/100% .6mm no-repeat}
#certs .pl{font-size:4.6mm;color:#4f6a70;margin-top:1.5mm}
#certs .tx{font-size:6.2mm;line-height:1.8;margin-top:4mm}
#certs .tx b{color:#1d6f66}
#certs .du{font-size:4.3mm;color:#4f6a70;margin-top:4mm}
#certs .ft{margin-top:auto;width:100%;display:grid;grid-template-columns:1fr auto 1fr;align-items:end;font-size:4mm;color:#4f6a70}
#certs .dt{text-align:right}
#certs .dt small{display:block;font-size:3.5mm}
#certs .sg{text-align:center;justify-self:end}
#certs .sg i{display:block;width:52mm;height:11mm;border-bottom:.4mm solid #9bb3b0}
#certs .seal{width:28mm;height:28mm;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;
  background:radial-gradient(circle at 35% 30%,#2a8c80,#1d6f66);box-shadow:0 0 0 1mm #fffdf7,0 0 0 1.5mm #d4a537,inset 0 0 0 1.6mm rgba(255,255,255,.35)}
#certs .seal b{font-size:10mm;line-height:1}
#certs .seal span{font-size:3.2mm;line-height:1.3;margin-top:.8mm}
body.certon{overflow:hidden}
@media print{body.certon{background:#fff;overflow:visible}body.certon>*:not(#certs){display:none!important}#certs{position:static;overflow:visible;background:#fff}#certs .bar{display:none}#certs .c{margin:0;zoom:1!important}#certs *{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style>
<div class="bar"><span>${typeof preview === 'string' ? preview : preview ? 'معاينة: هكذا تبدو الشهادة باسم مشاركٍ حقيقيّ وعدد صلواته حتى الآن' : ar(list.length) + ' ' + (list.length === 1 ? 'شهادة' : list.length <= 10 ? 'شهادات' : 'شهادة') + ' — اختر «حفظ بصيغة PDF» من نافذة الطباعة'}</span>${preview ? '' : '<button type="button" id="ct-p">طباعة / حفظ PDF</button>'}<button type="button" class="bk" id="ct-x">رجوع</button></div>
${list.map(page).join('')}`;
  document.body.appendChild(box);
  document.body.classList.add('certon');
  // على الجوال تُصغَّر الصفحات لتُرى كاملة؛ والطباعة بمقاسها A4
  const fit = () => { const z = Math.min(1, (innerWidth - 16) / 1123); box.querySelectorAll('.c').forEach(x => x.style.zoom = z); };
  fit(); addEventListener('resize', fit); box._fit = fit;
  $('ct-x').onclick = closeCerts;
  if ($('ct-p')) $('ct-p').onclick = () => print();
}
/* ─────────── 📣 ملصق التسجيل: رمز QR صورةً تُشارك على واتساب، ونسخةٌ فاتحة تُطبع A4 ─────────── */
let qrP = null;
function loadQr() {
  if (window.qrcode) return Promise.resolve();
  return qrP || (qrP = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'vendor/qrcode.js?v=144';
    s.onload = ok; s.onerror = () => { qrP = null; no(new Error('تعذّر تحميل مولّد الرمز — تأكّد من الإنترنت')); };
    document.head.appendChild(s);
  }));
}
const loadImg = src => new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
function rrect(x, l, t, w, h, r) { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }
// يصغّر الخطّ حتى يتّسع النصّ للعرض
function fitText(x, txt, weight, size, family, maxW) { let s = size; do { x.font = `${weight} ${s}px ${family}`; s -= 2; } while (x.measureText(txt).width > maxW && s > 20); }
// light: للطباعة (خلفيةٌ بيضاء توفّر الحبر)؛ وإلا داكنة بألوان الموقع للمشاركة
async function posterCanvas(c, url, scale, light) {
  await loadQr();
  try { await Promise.all(['700 80px "Reem Kufi"', '700 36px "IBM Plex Sans Arabic"', '500 30px "IBM Plex Sans Arabic"'].map(f => document.fonts.load(f))); } catch {}
  const W = 1080, H = 1350, cv = document.createElement('canvas');
  cv.width = W * scale; cv.height = H * scale;
  const x = cv.getContext('2d'); x.scale(scale, scale); x.textAlign = 'center'; x.direction = 'rtl';
  const P = light ? { ink: '#10262c', soft: '#4f6a70', title: '#1d6f66', gold: '#a87410', url: '#4f6a70' }
                  : { ink: '#ffffff', soft: 'rgba(255,255,255,.82)', title: '#ffffff', gold: '#f5c04a', url: 'rgba(255,255,255,.75)' };
  const PLEX = '"IBM Plex Sans Arabic", Tahoma, sans-serif', KUFI = '"Reem Kufi", "IBM Plex Sans Arabic", sans-serif';
  if (light) {
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, 0, H * .45); g.addColorStop(0, '#e6f3f1'); g.addColorStop(1, '#ffffff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#2a8c80'; x.lineWidth = 6; rrect(x, 26, 26, W - 52, H - 52, 36); x.stroke();
    x.strokeStyle = '#d4a537'; x.lineWidth = 2; rrect(x, 40, 40, W - 80, H - 80, 28); x.stroke();
  } else {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b2129'); g.addColorStop(.55, '#14454c'); g.addColorStop(1, '#2a8c80'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  const r = x.createRadialGradient(W / 2, H + 160, 40, W / 2, H + 160, 760);
  r.addColorStop(0, light ? 'rgba(245,192,74,.35)' : 'rgba(245,192,74,.55)'); r.addColorStop(1, 'rgba(245,192,74,0)'); x.fillStyle = r; x.fillRect(0, 0, W, H);
  let y = 86;
  const lu = mediaOf(c, 'logo'), lg = lu ? await loadImg(lu) : null;
  if (lg) {
    x.save(); x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowBlur = 18; x.fillStyle = '#fff'; rrect(x, W / 2 - 80, y, 160, 160, 34); x.fill(); x.restore();
    if (light) { x.strokeStyle = '#d3e4e2'; x.lineWidth = 2; rrect(x, W / 2 - 80, y, 160, 160, 34); x.stroke(); }
    const k = Math.min(136 / lg.width, 136 / lg.height); x.drawImage(lg, W / 2 - lg.width * k / 2, y + 80 - lg.height * k / 2, lg.width * k, lg.height * k);
    y += 210;
  } else y += 40;
  x.fillStyle = P.soft; fitText(x, c.org || '', 600, 36, PLEX, W - 160); x.fillText(c.org || '', W / 2, y);
  // الكوفيّ يُلصق الكلمات ⇒ تباعدٌ كالعنوان في الموقع (حيث يدعمه المتصفّح)
  y += 108; x.fillStyle = P.title; if ('wordSpacing' in x) x.wordSpacing = '16px';
  fitText(x, c.title || '', 700, 88, KUFI, W - 140); x.fillText(c.title || '', W / 2, y);
  if ('wordSpacing' in x) x.wordSpacing = '0px';
  const sub = 'تبدأ ' + longDate(c.start) + ' · ' + daysTxt(c.days);
  y += 72; x.fillStyle = P.gold; fitText(x, sub, 700, 36, PLEX, W - 160); x.fillText(sub, W / 2, y);
  // الرمز في بطاقةٍ بيضاء (حدٌّ أبيض حوله يلزم لقراءته)
  y += 44;
  const q = window.qrcode(0, 'M'); q.addData(url); q.make();
  const n = q.getModuleCount(), cell = Math.floor(440 / n), qs2 = cell * n, card = qs2 + 2 * 44, cx = (W - card) / 2;
  x.save(); x.shadowColor = 'rgba(0,0,0,.22)'; x.shadowBlur = light ? 0 : 26; x.fillStyle = '#fff'; rrect(x, cx, y, card, card, 34); x.fill(); x.restore();
  if (light) { x.strokeStyle = '#cfe5e1'; x.lineWidth = 3; rrect(x, cx, y, card, card, 34); x.stroke(); }
  x.fillStyle = '#0b2129';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(cx + 44 + j * cell, y + 44 + i * cell, cell, cell);
  y += card + 72;
  x.fillStyle = P.ink; x.font = `700 44px ${PLEX}`; x.fillText('امسح الرمز بكاميرا جوّالك', W / 2, y);
  y += 54; x.fillStyle = P.soft; x.font = `500 32px ${PLEX}`; x.fillText('وسجّل ابنك أو ابنتك في دقيقة — مجّانًا', W / 2, y);
  y += 56; x.direction = 'ltr'; x.fillStyle = P.url; const u = url.replace(/^https?:\/\//, ''); fitText(x, u, 500, 30, PLEX, W - 180); x.fillText(u, W / 2, y);
  x.direction = 'rtl'; x.fillStyle = P.soft; x.font = `600 26px ${PLEX}`; x.fillText('أهل الفجر', W / 2, H - 58);
  return cv;
}
async function posterView(c) {
  const url = regUrl(CODE);
  closePoster();
  const box = document.createElement('div');
  box.id = 'poster';
  box.innerHTML = `<style>
#poster{position:fixed;inset:0;z-index:50;overflow:auto;background:#e8efee;direction:rtl;font:16px/1.6 "IBM Plex Sans Arabic",Tahoma,sans-serif;color:#10262c}
#poster .bar{position:sticky;top:0;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;padding:10px;background:#0b2129;color:#fff;font-size:14px;z-index:2}
#poster .bar button{font:inherit;font-weight:700;padding:9px 16px;border:0;border-radius:10px;cursor:pointer;background:#fff;color:#10262c}
#poster .bar .wa{background:#1f9e57;color:#fff}
#poster .bar .pr{background:#f5c04a}
#poster .pv{display:block;width:min(92vw,460px);margin:14px auto;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.25)}
#poster .msg{text-align:center;margin:10px 16px;font-size:14.5px}
#poster .pp{display:none}
body.poston{overflow:hidden}
@page{size:A4 portrait;margin:10mm}
@media print{body.poston{background:#fff;overflow:visible}body.poston>*:not(#poster){display:none!important}#poster{position:static;overflow:visible;background:#fff}
  #poster .bar,#poster .pv,#poster .msg{display:none!important}#poster .pp{display:block;width:100%;max-height:277mm;object-fit:contain;margin:0 auto}}
</style>
<div class="bar"><button type="button" class="wa" id="ps-wa">مشاركة على واتساب</button><button type="button" class="pr" id="ps-pr">طباعة / PDF</button><button type="button" id="ps-dl">تنزيل الصورة</button><button type="button" id="ps-x">رجوع</button></div>
<p class="msg" id="ps-msg">جارٍ تجهيز الملصق…</p><img class="pv" id="ps-img" alt="ملصق التسجيل"><img class="pp" id="ps-print" alt="">`;
  document.body.appendChild(box);
  document.body.classList.add('poston');
  $('ps-x').onclick = closePoster;
  let dark, blob;
  try {
    dark = await posterCanvas(c, url, 1, false);
    $('ps-img').src = dark.toDataURL('image/png');
    blob = await new Promise(ok => dark.toBlob(ok, 'image/png'));
    $('ps-msg').textContent = 'أرسله في مجموعات الأولياء، أو اطبعه وعلّقه في المسجد';
  } catch (e) { $('ps-msg').textContent = e.message; return; }
  const name = 'fajr-' + CODE + '.png';
  const text = `${c.title} — ${c.org || ''}\nسجّل ابنك أو ابنتك من هنا:\n${url}`;
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); };
  $('ps-dl').onclick = download;
  // الجوال: مشاركة الصورة مع النصّ إلى واتساب مباشرة؛ وإلا تُنزَّل الصورة ويُفتح واتساب بالنصّ والرابط
  $('ps-wa').onclick = async () => {
    const file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    download();
    $('ps-msg').textContent = 'نُزّلت صورة الملصق — أرفقها في محادثة واتساب التي فُتحت';
    open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  };
  $('ps-pr').onclick = async e => {
    const b = e.target; b.disabled = true; b.textContent = 'لحظة…';
    try { if (!$('ps-print').src) { $('ps-print').src = (await posterCanvas(c, url, 2, true)).toDataURL('image/png'); await $('ps-print').decode(); } print(); }
    catch (x) { $('ps-msg').textContent = x.message; }
    b.disabled = false; b.textContent = 'طباعة / PDF';
  };
}
function closePoster() { const b = $('poster'); if (b) { b.remove(); document.body.classList.remove('poston'); } }
function closeCerts() {
  const b = $('certs'); if (!b) return;
  removeEventListener('resize', b._fit); b.remove(); document.body.classList.remove('certon');
}

/* ─────────── المشرف يسجّل عن الوليّ (حلقة المسجد من جواله، بلا حدّ الشبكة) ─────────── */
const aF = { name: '', g: '', age: '', dial: '', mobile: '', err: '' };
function addKidHtml(c) {
  const gs = cfgOf(c).genders;
  if (gs !== 'MF') aF.g = gs;
  const added = A.added && A.kids.find(k => k.token === A.added);
  return `<div class="card"><h2>سجّل مشاركًا عن وليّه</h2>
    <p class="muted">للحلقة أو الصفّ الذي تجمعه في المسجد. يُسجَّل بجوال الوليّ، ثم ترسل له رابط ابنه بواتساب.</p>
    ${added ? `<div class="ok">سُجِّل <b>${esc(added.name)}</b>. <a class="mini y" href="https://wa.me/${esc(added.mobile)}?text=${encodeURIComponent('السلام عليكم، سجّلنا ' + added.name + ' في ' + c.title + '. هذا رابط صفحته، يعلّم منه صلاة الفجر كل صباح:\n' + BASE + '?k=' + added.token)}">أرسل رابطه لوليّه</a></div>` : ''}
    <form id="ak" novalidate>
      ${gs === 'MF' ? `<div class="tools" style="margin-top:8px"><button type="button" class="mini ${aF.g === 'M' ? 'y' : ''}" data-ag="M">رجال الفجر</button><button type="button" class="mini ${aF.g === 'F' ? 'y' : ''}" data-ag="F">نساء الفجر</button></div>` : ''}
      <label for="ak-name">الاسم كاملًا</label><input id="ak-name" value="${esc(aF.name)}" autocomplete="off" placeholder="ثلاثة أسماءٍ فأكثر">
      <label for="ak-age">العمر <span class="muted">(اختياريّ)</span></label><input id="ak-age" inputmode="numeric" value="${esc(aF.age)}" style="max-width:140px">
      <label for="ak-mobile">جوال الوليّ</label>
      <div class="phone"><input id="ak-dial" inputmode="numeric" value="${esc(aF.dial)}" placeholder="مفتاح الدولة" style="max-width:120px" dir="ltr">
      <input id="ak-mobile" inputmode="tel" value="${esc(aF.mobile)}" placeholder="رقم الجوال" dir="ltr"></div>
      <button class="btn dark" id="ak-go" style="margin-top:14px">سجّل</button>
      ${aF.err ? `<p class="err">${esc(aF.err)}</p>` : ''}</form></div>`;
}
function bindAddKid(c) {
  const fm = $('ak');
  if (!fm) return;
  const keep = () => { aF.name = $('ak-name').value; aF.age = $('ak-age').value; aF.dial = $('ak-dial').value.replace(/\D/g, ''); aF.mobile = $('ak-mobile').value; };
  if (!aF.dial) { const d = { OM: '968', PS: '970', SA: '966', AE: '971', KW: '965', QA: '974', BH: '973', JO: '962', EG: '20' }[c.country]; if (d) { aF.dial = d; $('ak-dial').value = d; } }
  fm.querySelectorAll('[data-ag]').forEach(b => b.onclick = () => { keep(); aF.g = b.dataset.ag; renderAdmin(); });
  fm.onsubmit = async e => {
    e.preventDefault(); keep();
    // المشرف: اسمان فأكثر يكفيان، والعمر اختياريّ (كالخادم)
    const nm = aF.name.trim().replace(/\s+/g, ' '), parts = nm.split(' ');
    const bad = parts.length < 2 || parts.some(w => w.length < 2) || /[0-9٠-٩۰-۹@#$%^&*()_+=<>?/|{}~":;!]/.test(nm) ? 'اكتب الاسم (اسمان فأكثر)، بالحروف وحدها' : '';
    if (!aF.g) aF.err = 'اختر المبادرة';
    else if (bad) aF.err = bad;
    else if (!aF.dial || aF.mobile.replace(/\D/g, '').length < 6) aF.err = 'اكتب مفتاح الدولة وجوال الوليّ';
    else aF.err = '';
    if (aF.err) return renderAdmin();
    $('ak-go').disabled = true; $('ak-go').textContent = 'جارٍ التسجيل…';
    try {
      A = await api('admin/' + CODE, { key: aKey, action: 'KID_ADD',
        kid: { name: aF.name, gender: aF.g, age: aF.age, dial: aF.dial, mobile: aF.mobile } });
      Object.assign(aF, { name: '', age: '', mobile: '', err: '' });   // يبقى المفتاح والمبادرة للتالي
      aAt = new Date();
    } catch (x) { aF.err = x.message; }
    renderAdmin();
    $('ak-name') && $('ak-name').focus();
  };
}

/* ─────────── 📥 الاستيراد من Excel: أيّ ترتيبٍ للأعمدة، والمشرف يختار عمود الاسم والجوال ─────────── */
const IM = { file: '', rows: null, head: true, col: {}, dial: '', defMobile: '', defG: '', team: '', busy: '', res: null, err: '' };
const COLS = [['name', 'الاسم'], ['name2', 'يُلحق بالاسم (العائلة)'], ['mobile', 'جوال الوليّ'], ['age', 'العمر'], ['gender', 'الجنس']];
let xlsxP = null;
function loadXlsx() {
  if (window.XLSX) return Promise.resolve();
  return xlsxP || (xlsxP = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'vendor/xlsx.full.min.js?v=0203';
    s.onload = ok; s.onerror = () => { xlsxP = null; no(new Error('تعذّر تحميل قارئ Excel — تأكّد من الإنترنت')); };
    document.head.appendChild(s);
  }));
}
const digits = s => String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, '');
// تخمين الأعمدة من عناوينها، وإلا من محتواها (الأرقام الطويلة جوال، والأكثر حروفًا عربية اسم)
function guessCols() {
  const R = IM.rows, w = Math.max(...R.slice(0, 30).map(r => r.length)), h = IM.head ? R[0].map(x => String(x)) : [];
  const g = {}, by = re => h.findIndex(x => re.test(x));
  if (IM.head) {
    g.name = by(/اسم|الاسم|name/i); g.name2 = by(/عائلة|العائلة|اللقب|family|surname/i);
    if (g.name2 === g.name) g.name2 = -1;
    g.mobile = by(/جوال|هاتف|موبايل|تلفون|تليفون|واتس|phone|mobile|tel/i); g.age = by(/عمر|العمر|age/i); g.gender = by(/جنس|الجنس|gender|sex/i);
  }
  const body = R.slice(IM.head ? 1 : 0, 40), score = (i, f) => body.filter(r => f(String(r[i] ?? ''))).length;
  if (!(g.mobile >= 0)) { let best = -1, bs = 0; for (let i = 0; i < w; i++) { const s = score(i, v => digits(v).length >= 7); if (s > bs) { bs = s; best = i; } } g.mobile = bs ? best : -1; }
  if (!(g.name >= 0)) { let best = -1, bs = 0; for (let i = 0; i < w; i++) { if (i === g.mobile) continue; const s = score(i, v => /[؀-ۿ]{2,}\s+[؀-ۿ]{2,}/.test(v)); if (s > bs) { bs = s; best = i; } } g.name = best; }
  COLS.forEach(([k]) => { if (!(g[k] >= 0)) g[k] = -1; });
  IM.col = g;
}
function genderOf(v) {
  const s = String(v ?? '').trim().toLowerCase();
  if (/^(ذ|ذكر|ولد|طالب|m|male|boy)$/.test(s)) return 'M';
  if (/^(أ|ا|أنثى|انثى|بنت|طالبة|f|female|girl)$/.test(s)) return 'F';
  return '';
}
function importRows(c) {
  const gs = cfgOf(c).genders, R = IM.rows || [], C = IM.col, out = [];
  R.slice(IM.head ? 1 : 0).forEach((r, i) => {
    const name = [r[C.name], C.name2 >= 0 ? r[C.name2] : ''].map(x => String(x ?? '').trim()).filter(Boolean).join(' ').replace(/\s+/g, ' ');
    if (!name) return;
    const mob = C.mobile >= 0 ? digits(r[C.mobile]) : '';
    out.push({ line: i + (IM.head ? 2 : 1), name, mobile: mob || digits(IM.defMobile),
               age: C.age >= 0 ? digits(r[C.age]).slice(0, 2) : '',
               gender: gs !== 'MF' ? gs : (C.gender >= 0 && genderOf(r[C.gender])) || IM.defG });
  });
  return out;
}
function importHtml(c) {
  const gs = cfgOf(c).genders, T = A.teams || [];
  if (!IM.dial) IM.dial = { OM: '968', PS: '970', SA: '966', AE: '971', KW: '965', QA: '974', BH: '973', JO: '962', EG: '20' }[c.country] || '';
  let body = '';
  if (IM.rows) {
    const R = IM.rows, w = Math.max(...R.slice(0, 30).map(r => r.length)), h = IM.head ? R[0] : null, sample = R[IM.head ? 1 : 0] || [];
    const rows = importRows(c), noMob = rows.filter(r => !r.mobile).length, noG = gs === 'MF' ? rows.filter(r => !r.gender).length : 0;
    const opt = (k) => `<select data-col="${k}"><option value="-1">${k === 'name' ? 'اختر…' : '— لا يوجد —'}</option>${Array.from({ length: w }, (_, i) =>
      `<option value="${i}"${IM.col[k] === i ? ' selected' : ''}>${esc(h ? String(h[i] ?? '').slice(0, 30) || 'عمود ' + ar(i + 1) : 'عمود ' + ar(i + 1))} — ${esc(String(sample[i] ?? '').slice(0, 24))}</option>`).join('')}</select>`;
    body = `<p class="muted">${esc(IM.file)} · ${ar(R.length - (IM.head ? 1 : 0))} صفًّا</p>
      <label class="chk"><input type="checkbox" id="im-head"${IM.head ? ' checked' : ''}> الصفّ الأوّل عناوين</label>
      <div class="imcols">${COLS.filter(([k]) => k !== 'gender' || gs === 'MF').map(([k, t]) => `<label>${t}${opt(k)}</label>`).join('')}</div>
      <div class="imdef"><label>مفتاح الدولة<input id="im-dial" inputmode="numeric" dir="ltr" value="${esc(IM.dial)}"></label>
        <label>جوالٌ لمن لا جوال له في الكشف <span class="muted">(جوالك مثلًا)</span><input id="im-defm" inputmode="tel" dir="ltr" value="${esc(IM.defMobile)}"></label>
        ${gs === 'MF' ? `<label>المبادرة لمن لا جنس له<select id="im-defg"><option value="">—</option><option value="M"${IM.defG === 'M' ? ' selected' : ''}>رجال الفجر</option><option value="F"${IM.defG === 'F' ? ' selected' : ''}>نساء الفجر</option></select></label>` : ''}
        ${T.length ? `<label>إلى مجموعة<select id="im-team"><option value="">— بلا مجموعة —</option>${T.map(t => `<option value="${t.id}"${IM.team === String(t.id) ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>` : ''}</div>
      ${IM.col.name >= 0 ? `<div class="impre"><b>هكذا ستُحفظ:</b><ol>${rows.slice(0, 3).map(r => `<li>${esc(r.name)}${r.mobile ? ' · <bdi dir="ltr">' + esc(r.mobile) + '</bdi>' : ''}</li>`).join('')}</ol>
        <span>الأسماء: <b>${ar(rows.length)}</b>${noMob ? ` · <b class="warn">${ar(noMob)} بلا جوال</b>` : ''}${noG ? ` · <b class="warn">${ar(noG)} بلا مبادرة</b>` : ''}</span></div>` : '<p class="err">اختر عمود الاسم</p>'}
      <div class="tools"><button type="button" class="btn dark" id="im-go"${IM.col.name >= 0 && rows.length && !IM.busy ? '' : ' disabled'}>${IM.busy ? esc(IM.busy) : 'أضف الأسماء (' + ar(rows.length) + ')'}</button>
        <button type="button" class="mini" id="im-x">اختر ملفًّا آخر</button></div>`;
  }
  const res = IM.res;
  return `<div class="card"><h2>استيراد من Excel</h2>
    <p class="muted">ارفع كشف الطلاب كما هو بأيّ ترتيب، ثم اختر عمود الاسم وعمود الجوال. المسجّل من قبل لا يتكرّر.</p>
    ${res ? `<div class="ok">أُضيف <b>${ar(res.added)}</b>${res.again ? ` · مسجّلٌ من قبل ${ar(res.again)}` : ''}${res.failed ? ` · <b class="warn">لم يُضف ${ar(res.failed)}</b>` : ''}
      ${res.errors.length ? `<ul class="imerr">${res.errors.slice(0, 50).map(e => `<li>الصفّ ${ar(e.line)}: ${esc(e.name)} — ${esc(e.m)}</li>`).join('')}</ul>` : ''}</div>` : ''}
    ${IM.err ? `<p class="err">${esc(IM.err)}</p>` : ''}
    ${IM.rows ? body : `<div class="tools"><label class="btn dark mfile" style="display:inline-block;width:auto">اختر ملفّ Excel أو CSV<input type="file" id="im-file" accept=".xlsx,.xls,.csv,.ods" hidden></label>
      <button type="button" class="mini" id="im-tpl">نزّل ملفًّا فارغًا جاهزًا</button></div>`}</div>`;
}
function bindImport(c) {
  if ($('im-file')) $('im-file').onchange = async e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    IM.err = ''; IM.res = null;
    try {
      await loadXlsx();
      const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' })
        .filter(r => r.some(x => String(x).trim()));
      if (!rows.length) throw new Error('الملفّ فارغ');
      IM.rows = rows; IM.file = f.name;
      IM.head = !rows[0].some(x => digits(x).length >= 7);   // صفٌّ أوّل بلا أرقام جوال ⇒ عناوين غالبًا
      guessCols();
    } catch (x) { IM.err = x.message || 'تعذّرت قراءة الملفّ'; }
    renderAdmin();
  };
  if ($('im-tpl')) $('im-tpl').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + 'الاسم,جوال الوليّ,العمر' + (cfgOf(c).genders === 'MF' ? ',الجنس' : '') + '\n'], { type: 'text/csv;charset=utf-8' }));
    a.download = 'kashf-' + CODE + '.csv'; a.click();
  };
  if (!IM.rows) return;
  $('im-head').onchange = e => { IM.head = e.target.checked; guessCols(); renderAdmin(); };
  app.querySelectorAll('[data-col]').forEach(s => s.onchange = () => { IM.col[s.dataset.col] = +s.value; renderAdmin(); });
  const keep = () => { IM.dial = digits($('im-dial').value); IM.defMobile = $('im-defm').value; if ($('im-defg')) IM.defG = $('im-defg').value; if ($('im-team')) IM.team = $('im-team').value; };
  ['im-dial', 'im-defm'].forEach(id => $(id).onchange = () => { keep(); renderAdmin(); });
  ['im-defg', 'im-team'].forEach(id => { if ($(id)) $(id).onchange = () => { keep(); renderAdmin(); }; });
  $('im-x').onclick = () => { Object.assign(IM, { rows: null, file: '', res: null, err: '' }); renderAdmin(); };
  $('im-go').onclick = async () => {
    keep();
    const rows = importRows(c);
    if (!IM.dial) { IM.err = 'اكتب مفتاح الدولة'; return renderAdmin(); }
    const res = { added: 0, again: 0, failed: 0, errors: [] };
    // دفعاتٌ من 100 مع عدّاد، والخطأ يُنسب إلى صفّه في الملفّ
    for (let i = 0; i < rows.length; i += 100) {
      const part = rows.slice(i, i + 100);
      IM.busy = `جارٍ الإضافة ${ar(Math.min(i + 100, rows.length))} من ${ar(rows.length)}…`; renderAdmin();
      try {
        A = await api('admin/' + CODE, { key: aKey, action: 'KIDS_IMPORT', team_id: IM.team,
          rows: part.map(r => ({ name: r.name, gender: r.gender, age: r.age, dial: IM.dial, mobile: r.mobile })) });
        const x = A.import || { added: 0, again: 0, failed: 0, errors: [] };
        res.added += x.added; res.again += x.again; res.failed += x.failed;
        (x.errors || []).forEach(e => { const r = part[e.i - 1] || {}; res.errors.push({ line: r.line, name: r.name, m: e.m }); });
      } catch (x) {
        res.failed += part.length;
        part.forEach(r => res.errors.push({ line: r.line, name: r.name, m: x.message }));
        if (x.http === 403) break;
      }
    }
    // يبقى في الشاشة ما لم يُضف وحده (برقم صفّه في الملفّ)، ليُصحَّح ويُعاد إرساله
    const bad = new Set(res.errors.map(e => e.line));
    IM.rows = bad.size ? (IM.head ? [IM.rows[0]] : []).concat(IM.rows.filter((r, i) => bad.has(i + 1))) : null;
    IM.busy = ''; IM.res = res; aAt = new Date();
    renderAdmin();
  };
}

/* ─────────── 👥 المجموعات: لكلٍّ مشرفها برابط تفقّدٍ خاصّ ─────────── */
const TM = { sel: new Set(), from: '0', to: '', link: null, edit: null };
const ckLink = key => regUrl(CODE) + '&check&tk=' + key;
function teamsHtml(c) {
  const T = A.teams || [], kids = A.kids.filter(k => k.active === 'Y');
  const pool = kids.filter(k => TM.from === '' ? true : TM.from === '0' ? !k.team : String(k.team) === TM.from).sort((a, b) => a.n - b.n);
  const tn = id => (T.find(t => t.id === id) || {}).name || '';
  return `<div class="card"><h2>المجموعات</h2>
    <p class="muted">قسّم المشاركين مجموعاتٍ (حلقة أو صفّ)، ولكل مجموعةٍ مشرفٌ يتفقّدها في المسجد من جواله برابطه الخاصّ — يعمل حتى بلا إنترنت.</p>
    ${TM.link ? `<div class="ok"><b>رابط تفقّد «${esc(TM.link.name)}»</b> — يظهر الآن فقط، أرسله لمشرفها:
      <div class="link">${esc(ckLink(TM.link.key))}</div>
      <div class="tools"><button type="button" class="mini" id="tl-copy">نسخ</button>
      <a class="mini y" href="https://wa.me/?text=${encodeURIComponent('السلام عليكم، هذا رابط تفقّد مجموعة «' + TM.link.name + '» في ' + c.title + ' — ' + (c.org || '') + '. افتحه في المسجد بعد الفجر، ويعمل حتى بلا إنترنت:\n' + ckLink(TM.link.key))}">أرسله بواتساب</a></div></div>` : ''}
    ${T.length ? `<ul class="tlist">${T.map(t => `<li><div><b>${esc(t.name)}</b><small class="muted">${t.supervisor ? esc(t.supervisor) + ' · ' : ''}${ar(t.kids)} ${t.kids === 1 ? 'مشارك' : 'مشاركًا'}</small></div>
      <span class="tools"><button type="button" class="mini y" data-tk="${t.id}">رابط التفقّد</button><button type="button" class="mini" data-te="${t.id}">تعديل</button><button type="button" class="mini r" data-td="${t.id}">حذف</button></span></li>`).join('')}</ul>` : '<p class="muted">لا مجموعات بعد.</p>'}
    <form id="tm-add" class="tmform"><b>${TM.edit ? 'تعديل المجموعة' : 'مجموعة جديدة'}</b>
      <input id="tm-name" placeholder="اسم المجموعة — مثل: حلقة الأشبال" value="${esc(TM.edit ? TM.edit.name : '')}" maxlength="100">
      <input id="tm-sup" placeholder="اسم مشرفها (اختياريّ)" value="${esc(TM.edit ? TM.edit.supervisor || '' : '')}" maxlength="150">
      <div class="tools"><button class="mini y">${TM.edit ? 'حفظ' : 'إضافة'}</button>${TM.edit ? '<button type="button" class="mini" id="tm-x">إلغاء</button>' : ''}</div></form></div>
  ${T.length ? `<div class="card"><h2>توزيع المشاركين</h2>
    <div class="tools"><select id="tm-from"><option value="0"${TM.from === '0' ? ' selected' : ''}>بلا مجموعة (${ar(kids.filter(k => !k.team).length)})</option><option value=""${TM.from === '' ? ' selected' : ''}>الجميع</option>${T.map(t => `<option value="${t.id}"${TM.from === String(t.id) ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}</select>
      <button type="button" class="mini" id="tm-all">${pool.length && pool.every(k => TM.sel.has(k.id)) ? 'إلغاء التحديد' : 'تحديد الكل (' + ar(pool.length) + ')'}</button></div>
    <div class="tpick">${pool.map(k => `<label><input type="checkbox" data-tp="${k.id}"${TM.sel.has(k.id) ? ' checked' : ''}><span class="knum">${ar(k.n)}</span> ${esc(k.name)}${k.team && TM.from === '' ? ` <small class="muted">· ${esc(tn(k.team))}</small>` : ''}</label>`).join('') || '<p class="muted">لا أحد هنا</p>'}</div>
    <div class="tools tmove"><select id="tm-to"><option value="">إلى…</option>${T.map(t => `<option value="${t.id}"${TM.to === String(t.id) ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}<option value="none"${TM.to === 'none' ? ' selected' : ''}>بلا مجموعة</option></select>
      <button type="button" class="mini y" id="tm-go"${TM.sel.size && TM.to ? '' : ' disabled'}>نقل (${ar(TM.sel.size)})</button></div>
    <p class="muted">ما أكّده المشرف من حضورٍ يبقى للمشارك إن نُقل.</p></div>` : ''}`;
}
async function teamAct(body) {
  const ok = await adminCall(body);
  if (ok && A.team_key) { const t = (A.teams || []).find(x => x.id === A.team_id); TM.link = { key: A.team_key, name: t ? t.name : '' }; renderAdmin(); }
  return ok;
}
function bindTeams(c) {
  if (!$('tm-add')) return;
  $('tm-add').onsubmit = async e => {
    e.preventDefault();
    const name = $('tm-name').value.trim(), sup = $('tm-sup').value.trim();
    if (name.length < 2) { $('tm-name').focus(); return; }
    if (TM.edit) { const id = TM.edit.id; TM.edit = null; await adminCall({ action: 'TEAM_EDIT', team_id: String(id), name, supervisor: sup }); }
    else await teamAct({ action: 'TEAM_ADD', name, supervisor: sup });
  };
  if ($('tm-x')) $('tm-x').onclick = () => { TM.edit = null; renderAdmin(); };
  if ($('tl-copy')) $('tl-copy').onclick = async e => { try { await navigator.clipboard.writeText(ckLink(TM.link.key)); e.target.textContent = 'نُسخ ✓'; } catch { e.target.textContent = 'انسخه من الإطار'; } };
  app.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => {
    if (!confirm('يُصدر رابطًا جديدًا ويتوقّف الرابط القديم لهذه المجموعة. متابعة؟')) return;
    teamAct({ action: 'TEAM_KEY', team_id: b.dataset.tk });
  });
  app.querySelectorAll('[data-te]').forEach(b => b.onclick = () => { TM.edit = (A.teams || []).find(t => String(t.id) === b.dataset.te); renderAdmin(); $('tm-name').focus(); });
  app.querySelectorAll('[data-td]').forEach(b => b.onclick = () => {
    if (!confirm('حذف المجموعة؟ يتوقّف رابط مشرفها، ويصير أطفالها «بلا مجموعة»، وما أكّده من حضورٍ يبقى.')) return;
    TM.link = null; adminCall({ action: 'TEAM_DEL', team_id: b.dataset.td });
  });
  if (!$('tm-from')) return;
  $('tm-from').onchange = e => { TM.from = e.target.value; TM.sel.clear(); renderAdmin(); };
  $('tm-to').onchange = e => { TM.to = e.target.value; renderAdmin(); };
  $('tm-all').onclick = () => {
    const pool = A.kids.filter(k => k.active === 'Y' && (TM.from === '' ? true : TM.from === '0' ? !k.team : String(k.team) === TM.from));
    const all = pool.length && pool.every(k => TM.sel.has(k.id));
    pool.forEach(k => all ? TM.sel.delete(k.id) : TM.sel.add(k.id)); renderAdmin();
  };
  app.querySelectorAll('[data-tp]').forEach(i => i.onchange = () => { const id = +i.dataset.tp; i.checked ? TM.sel.add(id) : TM.sel.delete(id); renderAdmin(); });
  $('tm-go').onclick = async () => {
    const ids = [...TM.sel].map(String);
    const ok = await adminCall({ action: 'KIDS_TEAM', ids, team_id: TM.to === 'none' ? '' : TM.to });
    if (ok) { TM.sel.clear(); renderAdmin(); }
  };
}

/* ─────────── صفحة الحملة: الشعار والإعلانان والتعليمات (يراها الأولياء) ─────────── */
// حالة كل صورة أثناء الرفع: معاينةٌ محلّية فورًا + المرحلة، ثم «✓ رُفعت»، أو الخطأ في مكانها
const PS = {};
// ما يُكتب في الحقول يُحفظ هنا، فلا يمحوه إعادة رسم اللوحة (رفع صورة مثلًا)
const PF = { rules: null, support: null, honor: null, start: null, days: null };
const fmtD = s => { try { return fmtG.format(dayDate(s, 1)); } catch { return s; } };
// 📅 حقل تاريخٍ بأرقامٍ عربية (0-9): حقل المتصفّح يكتب الأرقام بلغة الجهاز (٠١٢…) ولا يُطاع lang،
//    فنعرض التاريخ مكتوبًا بأيدينا، واللمسة تفتح تقويم الجهاز نفسه (showPicker)
const fmtLong = new Intl.DateTimeFormat('ar-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const longDate = s => { try { return s ? fmtLong.format(dayDate(s, 1)) : 'اختر التاريخ'; } catch { return s; } };
const DATE_EX = ['المحافظة على صلاة الفجر جماعةً في المسجد', 'وليّ الأمر يعلّم كل يومٍ بصدق', 'من تعذّر حضوره لعذرٍ يكتبه في «لي عذر»'];
function dateField(id, value, min, disabled) {
  return `<div class="datef${disabled ? ' off' : ''}"><button type="button" class="datebtn" data-for="${id}"${disabled ? ' disabled' : ''}>
      <span id="${id}-txt">${esc(longDate(value))}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2v2H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2zm-2 7h14v10H5z" fill="currentColor"/></svg></button>
    <input id="${id}" type="date" class="datein" value="${esc(value || '')}"${min ? ` min="${min}"` : ''}${disabled ? ' disabled' : ''} tabindex="-1" aria-hidden="true"></div>`;
}
function bindDateFields(onchange) {
  app.querySelectorAll('.datebtn').forEach(b => {
    const inp = $(b.dataset.for);
    b.onclick = () => { try { inp.showPicker(); } catch { inp.focus(); inp.click(); } };
    inp.onchange = inp.oninput = () => { $(b.dataset.for + '-txt').textContent = longDate(inp.value); onchange && onchange(inp); };
  });
}
const ICON_IMG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 12h14l-4.5-6-3.5 4.5-2.5-3z" fill="currentColor" opacity=".55"/><circle cx="8.5" cy="9" r="1.6" fill="currentColor" opacity=".55"/></svg>';
function tileHtml(c, kind, title, hint) {
  const u = mediaOf(c, kind), st = PS[kind] || {}, img = st.prev || u;
  return `<div class="mtile ${kind === 'logo' ? 'logo' : 'poster'}${st.stage ? ' busy' : ''}" data-drop="${kind}">
    <label class="mpick" aria-label="${title}"><input type="file" accept="image/*" data-up="${kind}" hidden${st.stage ? ' disabled' : ''}>
      ${img ? `<img src="${esc(img)}" alt="">` : `<span class="mempty">${ICON_IMG}<b>اختر صورة</b><small>أو اسحبها هنا</small></span>`}
      ${st.stage ? `<span class="mbusy"><i class="spin"></i><b>${esc(st.stage)}</b></span>` : ''}
      ${st.done ? '<span class="mdone">✓ رُفعت</span>' : ''}</label>
    ${u && !st.stage ? `<div class="macts"><button type="button" data-chg="${kind}">تغيير</button><button type="button" class="del" data-del="${kind}" aria-label="حذف">حذف</button></div>` : ''}
    <div class="mcap"><b>${title}</b><small>${hint}</small></div>
    ${st.err ? `<p class="err">${esc(st.err)}</p>` : ''}</div>`;
}
// معاينة التعليمات: ما كتبه المشرف كما يراه الوليّ؛ وإن لم يكتب شيئًا فمثالٌ باهت وزرٌّ يضعه في الحقل
function rulesPrev(lines) {
  const li = a => `<ol>${a.map(l => `<li>${esc(l.replace(/^[-•*\d.)\s]+/, ''))}</li>`).join('')}</ol>`;
  return lines.length ? `<b>معاينة — هكذا يراها الوليّ:</b>${li(lines)}`
    : `<b>معاينة — هكذا يراها الوليّ:</b><div class="rex"><small>مثال (لم تكتب تعليماتٍ بعد):</small>${li(DATE_EX)}</div>
       <button type="button" class="mini y" id="pg-ex">استعمل هذا المثال وعدّله</button>`;
}
function pageHtml(c) {
  const cf = cfgOf(c), gs = cf.genders, started = c.today >= 1, ended = c.today > c.days;
  const v = (k, d) => PF[k] !== null ? PF[k] : d;
  const start = v('start', c.start), days = v('days', String(c.days));
  const rules = v('rules', cf.rules || ''), lines = rules.split('\n').map(s => s.trim()).filter(Boolean);
  return `<div class="card"><h2>موعد الحملة</h2>
    <div class="grid2"><div><label>أوّل فجر</label>${dateField('sc-start', start, '', started)}</div>
      <div><label for="sc-days">عدد الأيام</label><input id="sc-days" inputmode="numeric" value="${esc(days)}" placeholder="من 7 إلى 90"${ended ? ' disabled' : ''}></div></div>
    <p class="schint" id="sc-hint"></p>
    <div class="tools"><button type="button" class="btn dark" id="sc-go" style="width:auto" disabled>حفظ الموعد</button></div></div>

  <div class="card"><div class="pghead"><h2>صفحة الحملة</h2><a class="mini" href="${esc(regUrl(CODE))}" target="_blank" rel="noopener">👁 معاينة كما يراها الأولياء</a></div>
    <p class="muted">الشعار والإعلان والتعليمات تظهر للأولياء في صفحة التسجيل وصفحة كل طفل.</p>
    <div class="mrow">${tileHtml(c, 'logo', 'الشعار', 'مربّعٌ يظهر أعلى الصفحات')}
      ${gs.includes('M') ? tileHtml(c, 'poster_m', 'إعلان رجال الفجر', 'كما تنشرونه في واتساب') : ''}
      ${gs.includes('F') ? tileHtml(c, 'poster_f', 'إعلان نساء الفجر', 'كما تنشرونه في واتساب') : ''}</div>
    <form id="pg" class="pgform">
      <label for="pg-rules">تعليمات الحملة <span class="muted">— كل تعليمةٍ في سطر</span></label>
      <div class="rulesed"><textarea id="pg-rules" maxlength="3000" placeholder="اكتب هنا تعليمات حملتكم، كل تعليمةٍ في سطر">${esc(rules)}</textarea>
        <div class="rprev" id="pg-prev">${rulesPrev(lines)}</div></div>
      <div class="grid2"><div><label for="pg-support">للتواصل <span class="muted">(في دليل الاستخدام)</span></label>
        <input id="pg-support" maxlength="200" value="${esc(v('support', cf.support || ''))}" placeholder="مثل: إمام المسجد 0599…"></div>
        <div><label for="pg-honor">حدّ التكريم <span class="muted">(فارغ = كل الأيام)</span></label>
        <input id="pg-honor" inputmode="numeric" value="${esc(v('honor', cf.honor ? String(cf.honor) : ''))}" placeholder="${ar(c.days)}"></div></div>
      <button class="btn dark" id="pg-go" style="margin-top:14px">حفظ التعليمات</button></form></div>`;
}
// تصغير الصورة في المتصفّح قبل الرفع: الإعلان حتى 1600 بكسل JPEG، والشعار 384 PNG (يحفظ الشفافية)
function shrink(file, kind) {
  return new Promise((ok, no) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const max = kind === 'logo' ? 384 : 1600, s = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
      const cx = cv.getContext('2d');
      if (kind !== 'logo') { cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); }
      cx.drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
      let d = kind === 'logo' ? cv.toDataURL('image/png') : cv.toDataURL('image/jpeg', .82);
      for (let q = .72; d.length > 1200000 && q > .3; q -= .1) d = cv.toDataURL('image/jpeg', q);
      ok(d.slice(d.indexOf(',') + 1));
    };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('تعذّر فتح الصورة — اختر صورة JPG أو PNG')); };
    img.src = url;
  });
}
async function uploadMedia(kind, file) {
  if (!file) return;
  if (!/^image\//.test(file.type)) { PS[kind] = { err: 'هذا الملفّ ليس صورة — اختر صورة JPG أو PNG' }; return renderAdmin(); }
  const prev = URL.createObjectURL(file);
  PS[kind] = { prev, stage: 'جارٍ تجهيز الصورة…' }; renderAdmin();
  try {
    const data = await shrink(file, kind);
    PS[kind] = { prev, stage: 'جارٍ الرفع…' }; renderAdmin();
    A = await api('admin/' + CODE, { key: aKey, action: 'MEDIA_SET', kind, data });
    PS[kind] = { done: true }; aAt = new Date();
    setTimeout(() => { if (PS[kind] && PS[kind].done) { delete PS[kind]; if (aTab === 'page') renderAdmin(); } }, 2500);
  } catch (e) { PS[kind] = { err: e.message || 'تعذّر الرفع — حاول ثانية' }; }
  URL.revokeObjectURL(prev);
  renderAdmin();
}
function bindPage(c) {
  if (!$('pg')) return;
  // 📅 الموعد: تلميحٌ حيّ بتاريخ النهاية وما يجوز تغييره
  const started = c.today >= 1;
  const hint = () => {
    const s = $('sc-start').value || c.start, n = parseInt(digits($('sc-days').value), 10);
    const ok = n >= 7 && n <= 90, changed = s !== c.start || n !== c.days;
    PF.start = s; PF.days = $('sc-days').value;
    $('sc-hint').innerHTML = !ok ? '<span class="warn">عدد الأيام من 7 إلى 90</span>'
      : `${started ? `بدأت الحملة — اليوم ${ar(c.today)} من ${ar(c.days)}. يتغيّر عدد الأيام وحده، ولا يقلّ عن ${ar(Math.min(c.today, c.days))}.<br>` : 'يمكن تغيير التاريخ والمدّة حتى تبدأ الحملة.<br>'}`
        + `من فجر <b>${esc(fmtD(s))}</b> إلى فجر <b>${esc(fmtG.format(dayDate(s, n)))}</b> — ${daysTxt(n)}`;
    $('sc-go').disabled = !ok || !changed;
  };
  bindDateFields(hint); $('sc-days').oninput = hint; hint();
  $('sc-go').onclick = async () => {
    $('sc-go').disabled = true; $('sc-go').textContent = 'جارٍ الحفظ…';
    const ok = await adminCall({ action: 'SCHEDULE_SET', start: $('sc-start').value || c.start, days: digits($('sc-days').value) });
    if (ok) { PF.start = PF.days = null; aMsg = 'حُفظ موعد الحملة ✓'; renderAdmin(); }
  };
  // 🖼 الصور: لمسة على البطاقة تفتح الاختيار، أو سحبٌ وإفلات على الحاسوب
  app.querySelectorAll('[data-up]').forEach(inp => inp.onchange = () => uploadMedia(inp.dataset.up, inp.files && inp.files[0]));
  app.querySelectorAll('[data-chg]').forEach(b => b.onclick = () => app.querySelector(`[data-up="${b.dataset.chg}"]`).click());
  app.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    if (!confirm('حذف هذه الصورة؟ لن تظهر للأولياء بعدها.')) return;
    const k = b.dataset.del; PS[k] = { stage: 'جارٍ الحذف…' }; renderAdmin();
    try { A = await api('admin/' + CODE, { key: aKey, action: 'MEDIA_DEL', kind: k }); delete PS[k]; } catch (e) { PS[k] = { err: e.message }; }
    renderAdmin();
  });
  app.querySelectorAll('[data-drop]').forEach(t => {
    t.ondragover = e => { e.preventDefault(); t.classList.add('drag'); };
    t.ondragleave = () => t.classList.remove('drag');
    t.ondrop = e => { e.preventDefault(); t.classList.remove('drag'); uploadMedia(t.dataset.drop, e.dataTransfer.files && e.dataTransfer.files[0]); };
  });
  // 📋 التعليمات: معاينةٌ حيّة، وما يُكتب محفوظٌ من إعادة الرسم
  const bindEx = () => { if ($('pg-ex')) $('pg-ex').onclick = () => { const t = $('pg-rules'); t.value = DATE_EX.join('\n'); prev(); t.focus(); t.setSelectionRange(t.value.length, t.value.length); }; };
  const prev = () => {
    PF.rules = $('pg-rules').value;
    $('pg-prev').innerHTML = rulesPrev(PF.rules.split('\n').map(s => s.trim()).filter(Boolean));
    bindEx();
  };
  $('pg-rules').oninput = prev; bindEx();
  $('pg-support').oninput = e => { PF.support = e.target.value; };
  $('pg-honor').oninput = e => { PF.honor = e.target.value; };
  $('pg').onsubmit = e => {
    e.preventDefault();
    $('pg-go').disabled = true; $('pg-go').textContent = 'جارٍ الحفظ…';
    adminCall({ action: 'CONFIG_SET', rules: $('pg-rules').value, support: $('pg-support').value, honor: digits($('pg-honor').value) })
      .then(ok => { if (ok) { PF.rules = PF.support = PF.honor = null; aMsg = 'حُفظت التعليمات ✓'; renderAdmin(); } });
  };
}

/* ───────────────────────── الرئيسية ───────────────────────── */
function landing() {
  const mine = store.get('fajr_kids', []), camps = store.get('fajr_mycamps', []);
  const reqs = store.get('fajr_reqs', []).filter(r => !camps.some(x => x.t === r.t));
  const byC = new Map(); mine.forEach(k => { const key = k.c || ''; if (!byC.has(key)) byC.set(key, { o: k.o, kids: [] }); byC.get(key).kids.push(k); });
  app.innerHTML = `<header class="hero"><div class="org">منصّةٌ مجّانية للمساجد والمربّين</div><h1>أهل الفجر</h1>
    <div class="chips"><span>رجال الفجر</span><span>نساء الفجر</span><span>لكل مسجد حملته</span></div></header>
    ${mine.length ? `<div class="card"><h2>أبناؤنا</h2><p class="muted">المسجّلون من هذا الجوال — اضغط الاسم لفتح صفحته</p>
      ${[...byC.entries()].map(([c, x]) => `${byC.size > 1 || x.o ? `<h3 class="sub">${esc(x.o || '')}</h3>` : ''}<div class="kids">${x.kids.map(k => `<a href="${esc(BASE)}?k=${esc(k.t)}"><span>${esc(k.n)}</span><span>‹</span></a>`).join('')}</div>
        ${c ? `<a class="mini" href="${esc(regUrl(c))}&new=1" style="display:inline-block;margin:6px 0 10px">تسجيل آخر في هذه الحملة</a>` : ''}`).join('')}${waSaveHtml(mine)}</div>` : ''}
    <section class="card how"><h2>كيف تعمل؟</h2><ol>
      <li><b>المسجد يفتح حملته</b><span>يختار تاريخ البداية وعدد الأيام، فيصله رابط تسجيلٍ للأولياء ولوحةٌ لمشرفه.</span></li>
      <li><b>الوليّ يسجّل ابنه أو ابنته</b><span>مرّةً واحدة، فتصله صفحةٌ خاصّة يعلّم منها الفجر كل صباح بلمسة.</span></li>
      <li><b>المشرف يتابع</b><span>من صلّى اليوم، ومن انقطع ليتواصل مع وليّه، ومن يستحقّ التكريم في الختام.</span></li></ol></section>
    <div class="card"><h2>هل أنت إمامٌ أو مشرف؟</h2><p>افتح حملة «رجال الفجر ونساء الفجر» لمسجدك مجّانًا — تجهز في دقيقة.</p>
      <a class="btn go" href="${esc(BASE)}?request">افتح حملةً لمسجدك</a>
      ${camps.length ? `<h3 class="sub">حملاتي</h3><div class="kids">${camps.map(x => `<a href="${esc(adminLink(x.c))}"><span>${esc(x.m)} <small class="muted">· لوحة المشرف</small></span><span>‹</span></a>`).join('')}</div>` : ''}
      ${reqs.length ? `<h3 class="sub">طلباتي</h3><div class="kids">${reqs.map(r => `<a href="${esc(BASE)}?req=${esc(r.t)}"><span>${esc(r.m)}</span><span>‹</span></a>`).join('')}</div>` : ''}</div>
    <p class="note">وليّ أمر؟ اطلب رابط التسجيل من مسجدك.</p>`;
}

/* ───────────────────────── طلب حملة ───────────────────────── */
// الدول المهيّأة في الخادم (tz_of في QMC_FAJR_HUB_PKG) — الاسم والمفتاح
const COUNTRIES = [['PS', 'فلسطين', '970'], ['OM', 'عُمان', '968'], ['SA', 'السعودية', '966'], ['AE', 'الإمارات', '971'], ['KW', 'الكويت', '965'],
  ['QA', 'قطر', '974'], ['BH', 'البحرين', '973'], ['YE', 'اليمن', '967'], ['JO', 'الأردن', '962'], ['IQ', 'العراق', '964'], ['SY', 'سوريا', '963'],
  ['LB', 'لبنان', '961'], ['EG', 'مصر', '20'], ['SD', 'السودان', '249'], ['LY', 'ليبيا', '218'], ['TN', 'تونس', '216'], ['DZ', 'الجزائر', '213'],
  ['MA', 'المغرب', '212'], ['MR', 'موريتانيا', '222'], ['SO', 'الصومال', '252'], ['TR', 'تركيا', '90'], ['PK', 'باكستان', '92'],
  ['MY', 'ماليزيا', '60'], ['ID', 'إندونيسيا', '62'], ['GB', 'بريطانيا', '44'], ['DE', 'ألمانيا', '49'], ['FR', 'فرنسا', '33'], ['SE', 'السويد', '46']];
const R = Object.assign({ mosque: '', country: 'PS', city: '', start: '', days: '40', genders: 'MF', contact: '', dial: '970', mobile: '', email: '', note: '' }, store.get('fajr_req_last', {}));
function isoToday(add) { const d = new Date(); d.setDate(d.getDate() + (add || 0)); return d.toISOString().slice(0, 10); }
function requestPage(msg) {
  if (!R.start) R.start = isoToday(1);
  const demo = BASE + '?c=' + DEMO_CODE;
  app.innerHTML = `<header class="hero"><div class="org">أهل الفجر</div><h1>حملة الفجر لمسجدك</h1>
    <p class="lead">منصّةٌ مجّانية تعين المسجد على تعويد أبنائه وبناته صلاةَ الفجر جماعةً: الوليّ يعلّم من جواله كل صباح، والمشرف يتابع ويتفقّد ويكرّم.</p>
    <div class="chips"><span>مجّانًا</span><span>بلا تطبيقٍ يُثبَّت</span><span>تختار البداية والمدّة</span></div></header>
    <section class="card"><h2>ما تحصل عليه</h2><ul class="feat">
      <li><i>🔗</i><b>رابط تسجيلٍ واحد</b><span>ترسله في مجموعة الأولياء، فيسجّل كلٌّ ابنه أو ابنته في دقيقة.</span></li>
      <li><i>☀️</i><b>صفحةٌ لكل مشارك</b><span>يعلّم منها صلاة الفجر بلمسة، ويرى أيامه تكتمل ومحطّات التشجيع.</span></li>
      <li><i>📊</i><b>لوحة المشرف</b><span>من صلّى اليوم، ومن انقطع ليتواصل مع وليّه، يومًا بيوم.</span></li>
      <li><i>✔</i><b>التفقّد في المسجد</b><span>قائمةٌ على جوالك تعلّم بها الحاضرين بعد الصلاة — تعمل حتى بلا إنترنت.</span></li>
      <li><i>👥</i><b>حلقاتٌ ومشرفون</b><span>قسّمهم مجموعات لكلٍّ مشرفها، أو استورد الأسماء من Excel.</span></li>
      <li><i>🏅</i><b>شهادات التكريم</b><span>بشعار مسجدك، تُطبع PDF لكل من حافظ في ختام الحملة.</span></li></ul></section>
    <section class="card"><h2>شاهدها قبل أن تفتحها</h2><p class="muted" style="margin-top:0">معاينةٌ حيّة بأسماءٍ للمثال — لا يُحفظ فيها شيء.</p>
      <div class="pvw">
        <a href="${esc(BASE)}?k=de30de30de30de30de30de30&c=${DEMO_CODE}&demo=1&seed=1${R.genders === 'F' ? '&g=F' : ''}" target="_blank" rel="noopener" id="q-kid"><i>👦</i><b>كما يراها وليّ الأمر</b><span>شاشة الرصد: صلّى · فاتته · لي عذر</span></a>
        <a href="${esc(demo)}&admin&demo=1" target="_blank" rel="noopener"><i>🧑‍🏫</i><b>كما يراها المشرف</b><span>لوحةٌ في يومها الثاني عشر</span></a>
        <button type="button" id="q-cert"><i>🏅</i><b>شهادة التكريم</b><span>باسم مسجدك</span></button></div>
      <p class="muted" style="margin:10px 0 0">وتسجيل الوليّ لابنه من أوّله: <a href="${esc(demo)}&demo=1&new=1" target="_blank" rel="noopener">جرّب صفحة التسجيل</a></p></section>
    <form class="card" id="rq" novalidate><h2>افتح الحملة</h2><ol class="qsteps"><li>تملأ هذه البيانات</li><li>تجهز حملتك فورًا: رابط لوحتك ورابط التسجيل</li><li>تنشر رابط التسجيل للأولياء، وتبدأ في الموعد</li></ol>
    <div class="hp" aria-hidden="true"><label for="q-website">لا تملأ هذا الحقل</label><input id="q-website" tabindex="-1" autocomplete="off"></div>
    <label for="q-mosque">اسم المسجد أو مكان الصلاة</label><input id="q-mosque" value="${esc(R.mosque)}" placeholder="مثل: مسجد الرحمة">
    <label for="q-country">الدولة</label><select id="q-country">${COUNTRIES.map(c => `<option value="${c[0]}"${c[0] === R.country ? ' selected' : ''}>${c[1]}</option>`).join('')}</select>
    <label for="q-city">المدينة أو الحيّ</label><input id="q-city" value="${esc(R.city)}">
    <label>تاريخ البداية (أوّل فجر)</label>${dateField('q-start', R.start, isoToday(0), false)}
    <label for="q-days">عدد الأيام</label>
    <div class="dayq"><input id="q-days" inputmode="numeric" value="${esc(R.days)}" placeholder="7–90">${[7, 14, 30, 40].map(n => `<button type="button" class="mini ${String(n) === String(R.days) ? 'y' : ''}" data-qd="${n}">${ar(n)}</button>`).join('')}</div>
    <label>المبادرات</label><div class="tools">${[['MF', 'رجال الفجر ونساء الفجر'], ['M', 'رجال الفجر وحدها'], ['F', 'نساء الفجر وحدها']].map(([v, t]) => `<button type="button" class="mini ${R.genders === v ? 'y' : ''}" data-qg="${v}">${t}</button>`).join('')}</div>
    <label for="q-contact">اسم المسؤول عن الحملة</label><input id="q-contact" value="${esc(R.contact)}" autocomplete="name">
    <label for="q-mobile">جوّاله (واتساب)</label>
    <div class="phone"><select id="q-dial" aria-label="مفتاح الدولة">${COUNTRIES.map(c => `<option value="${c[2]}"${c[2] === R.dial ? ' selected' : ''}>+${c[2]}</option>`).join('')}</select>
    <input id="q-mobile" inputmode="tel" value="${esc(R.mobile)}" dir="ltr"></div>
    <label for="q-email">بريده الإلكترونيّ <span class="muted">(اختياريّ)</span></label>
    <input id="q-email" type="email" inputmode="email" autocomplete="email" value="${esc(R.email)}" dir="ltr" placeholder="name@example.com">
    <p class="muted" style="margin:4px 0 0">نرسل إليه رابط لوحتك، وتستعيده به إن ضاع.</p>
    <label for="q-note">ملاحظات (اختياريّ)</label><textarea id="q-note" maxlength="500" placeholder="عدد المشاركين المتوقَّع، أو الجهة التي يتبع لها المسجد…">${esc(R.note)}</textarea>
    <button class="btn dark" id="q-go" style="margin-top:16px">افتح الحملة الآن</button>
    <p class="err" id="q-err" ${msg ? '' : 'hidden'}>${esc(msg || '')}</p></form>`;
  const keep = () => { ['mosque', 'city', 'start', 'days', 'contact', 'mobile', 'email', 'note'].forEach(k => R[k] = $('q-' + k).value.trim()); R.country = $('q-country').value; R.dial = $('q-dial').value; };
  bindDateFields();
  $('q-country').onchange = () => { keep(); const c = COUNTRIES.find(x => x[0] === R.country); if (c) R.dial = c[2]; requestPage(); };
  app.querySelectorAll('[data-qg]').forEach(b => b.onclick = () => { keep(); R.genders = b.dataset.qg; requestPage(); });
  app.querySelectorAll('[data-qd]').forEach(b => b.onclick = () => { keep(); R.days = b.dataset.qd; requestPage(); });
  $('q-days').oninput = e => app.querySelectorAll('[data-qd]').forEach(b => b.classList.toggle('y', b.dataset.qd === e.target.value.trim()));
  // معاينة الشهادة باسم المسجد المكتوب (أو مثال)
  $('q-cert').onclick = () => {
    keep();
    const days = +R.days || 40;
    certs({ days, start: R.start || isoToday(1), org: R.mosque || 'مسجدكم', city: R.city, kind: 'mosque', place: '', media: {} },
      [{ name: R.genders === 'F' ? 'مريم عبد الله أحمد' : 'عبد الله محمد أحمد', g: R.genders === 'F' ? 'F' : 'M', p: days }],
      'معاينة: هكذا تبدو شهادة التكريم — ويظهر شعار مسجدك أعلاها حين ترفعه من لوحتك');
  };
  $('rq').onsubmit = async e => {
    e.preventDefault(); keep();
    const err = (m, id) => { const x = $('q-err'); x.textContent = m; x.hidden = false; if (id) { $(id).focus(); $(id).classList.add('bad'); } };
    if (R.mosque.length < 3) return err('اكتب اسم المسجد كاملًا', 'q-mosque');
    if (R.city.length < 2) return err('اكتب المدينة أو الحيّ', 'q-city');
    if (!R.start) return err('اختر تاريخ البداية', 'q-start');
    const d = +String(R.days).replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x));
    if (!Number.isInteger(d) || d < 7 || d > 90) return err('عدد الأيام من 7 إلى 90', 'q-days');
    if (R.contact.length < 3) return err('اكتب اسم المسؤول', 'q-contact');
    if (R.mobile.replace(/\D/g, '').length < 6) return err('اكتب جوال المسؤول', 'q-mobile');
    if (R.email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(R.email)) return err('البريد غير صحيح — صحّحه أو اتركه فارغًا', 'q-email');
    const send = async dupOk => {
      $('q-go').disabled = true; $('q-go').textContent = 'جارٍ تجهيز حملتك…';
      try {
        const j = await api('request', Object.assign({}, R, { days: String(d), website: $('q-website').value, dup_ok: dupOk ? 'Y' : '' }));
        store.set('fajr_req_last', { country: R.country, dial: R.dial, contact: R.contact, mobile: R.mobile, email: R.email });
        if (j.code && j.admin_key) {
          // ⚡ جاهزة: المفتاح على هذا الجهاز (لوحته تُفتح بلا كتابة) + في «حملاتي»
          store.set('fajr_admin_' + j.code, j.admin_key);
          const mine = store.get('fajr_mycamps', []);
          if (!mine.some(x => x.c === j.code)) mine.unshift({ c: j.code, m: R.mosque, t: j.message });
          store.set('fajr_mycamps', mine);
          return createdPage({ code: j.code, admin_key: j.admin_key, mailed: j.mailed === 'Y', mosque: R.mosque, start: R.start, days: d, genders: R.genders, mobile: j.mobile || '', email: R.email });
        }
        // تعذّر الإنشاء الآليّ ⇒ طلبٌ ينتظر (كالسابق)
        const reqs = store.get('fajr_reqs', []);
        if (!reqs.some(r => r.t === j.message)) reqs.unshift({ t: j.message, m: R.mosque });
        store.set('fajr_reqs', reqs);
        location.href = BASE + '?req=' + j.message;
      } catch (x) {
        $('q-go').disabled = false; $('q-go').textContent = 'افتح الحملة الآن';
        const dup = x.data && x.data.dup;
        if (dup && !dupOk) {
          if (confirm(`لمسجد «${R.mosque}» حملةٌ قائمة (${GEN[dup.genders] || 'حملة الفجر'}) تبدأ ${longDate(dup.start)} لمدّة ${daysTxt(+dup.days)}.\n\nإن كانت لكم فاطلب رابطها من مشرفها بدل حملةٍ ثانية.\nهل تريد فتح حملةٍ أخرى لهذا المسجد؟`)) return send(true);
          return err('لم تُفتح حملةٌ جديدة — لهذا المسجد حملةٌ قائمة');
        }
        err(x.message);
      }
    };
    send(false);
  };
}
// ⚡ «حملتك جاهزة»: رابط اللوحة (له وحده) ورابط التسجيل (للأولياء) — المفتاح يظهر هنا مرّةً واحدة
function createdPage(d) {
  const admin = adminLink(d.code, d.admin_key), reg = regUrl(d.code);
  const msg = `حملة «${GEN[d.genders] || 'رجال الفجر ونساء الفجر'}» — ${d.mosque}\nتبدأ ${longDate(d.start)} · ${daysTxt(d.days)}\n\n① لوحة المشرف — لي وحدي، لا أنشرها:\n${admin}\n\n② رابط التسجيل — للأولياء:\n${reg}`;
  app.innerHTML = `<header class="hero"><div class="org">أهل الفجر</div><h1>حملتك جاهزة 🎉</h1>
    <div class="chips"><span>${esc(d.mosque)}</span><span>${daysTxt(d.days)}</span><span>تبدأ ${esc(longDate(d.start))}</span></div></header>
    <div class="card odone"><h2>① احفظ رابط لوحتك الآن</h2>
      <p>لوحة المشرف <b>لك وحدك — لا تنشرها</b>. هي محفوظة على هذا الجوال، لكن احفظ الرابط في مكانٍ آمن حتى تفتحها من أيّ جهاز.</p>
      <div class="link">${esc(admin)}</div>
      <div class="tools"><a class="btn wa" href="https://wa.me/${esc(d.mobile)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">احفظه في واتساب (رسالة لنفسك)</a>
        <button type="button" class="mini" id="c-cpa">نسخ رابط اللوحة</button></div>
      <p class="muted" style="margin:8px 0 0">${d.email ? (d.mailed ? `✉ أرسلنا الرابطين أيضًا إلى <bdi dir="ltr">${esc(d.email)}</bdi> — انظر في «غير المرغوب» إن لم تجدها.` : '✉ تعذّر إرسال البريد الآن — احفظ الرابط من واتساب.') : 'لم تكتب بريدًا — فاحفظ الرابط من واتساب.'}</p></div>
    <div class="card"><h2>② انشر رابط التسجيل للأولياء</h2><div class="link">${esc(reg)}</div>
      <div class="tools"><button type="button" class="mini y" id="c-cpr">نسخ رابط التسجيل</button>
        <a class="mini" href="https://wa.me/?text=${encodeURIComponent('سجّل ابنك أو ابنتك في حملة الفجر — ' + d.mosque + ':\n' + reg)}" target="_blank" rel="noopener">أرسله في واتساب</a></div></div>
    <div class="card"><h2>③ جهّز صفحتها</h2><p>ارفع شعار المسجد، واكتب تعليمات الحملة، واطبع ملصق التسجيل برمز QR — من لوحتك.</p>
      <a class="btn dark" href="${esc(adminLink(d.code))}">افتح لوحتي</a></div>`;
  const cp = (id, t) => $(id).onclick = async e => { try { await navigator.clipboard.writeText(t); e.target.textContent = 'نُسخ ✓'; } catch { prompt('الرابط', t); } };
  cp('c-cpa', admin); cp('c-cpr', reg);
  scrollTo(0, 0);
}
async function requestStatus(token) {
  let j;
  try { j = await api('request/' + encodeURIComponent(token)); }
  catch (e) { app.innerHTML = `<div class="card"><h2>تعذّر فتح الطلب</h2><p>${esc(e.message)}</p><a class="btn dark" href="${esc(BASE)}">الرئيسية</a></div>`; return; }
  const r = j.request, url = BASE + '?req=' + token;
  const st = { P: ['قيد المراجعة', 'سنتواصل معك على واتساب قريبًا بإذن الله. احفظ رابط هذه الصفحة لتتابع طلبك.'],
               A: ['اعتُمدت حملتك 🎉', 'وصلك رابط لوحة المشرف على واتساب. هذا رابط التسجيل للأولياء:'],
               R: ['لم يُعتمد الطلب', r.reason || ''] }[r.state] || ['', ''];
  app.innerHTML = `<header class="hero"><div class="org">أهل الفجر</div><h1>${esc(r.mosque)}</h1>
    <div class="chips"><span>${esc(r.city)}</span><span>${daysTxt(r.days)}</span><span>يبدأ ${esc(r.start)}</span></div></header>
    <div class="card"><h2>${st[0]}</h2><p>${esc(st[1])}</p>
    ${r.state === 'A' && r.code ? `<div class="link">${esc(regUrl(r.code))}</div><button class="btn light" id="s-copy">نسخ رابط التسجيل</button>` : ''}
    ${r.state === 'P' ? `<div class="link">${esc(url)}</div>` : ''}
    <a class="btn dark" href="${esc(BASE)}">الرئيسية</a></div>`;
  if ($('s-copy')) $('s-copy').onclick = async e => { try { await navigator.clipboard.writeText(regUrl(r.code)); e.target.textContent = 'نُسخ ✓'; } catch { e.target.textContent = 'انسخه من الإطار أعلاه'; } };
}

/* ───────────────────────── لوحة الجهة ───────────────────────── */
const GCODE = (qs.get('group') || '').toLowerCase().replace(/[^a-z0-9]/g, '');
let gKey = store.get('fajr_group_' + GCODE, '');
async function groupPage(msg) {
  document.querySelector('main').classList.add('wide');
  if (!gKey) {
    app.innerHTML = `<form class="card" id="gf"><h2>لوحة الجهة</h2><label for="g-key">مفتاح الجهة</label><input id="g-key" autocomplete="off" dir="ltr">
      <button class="btn dark" style="margin-top:14px">دخول</button>${msg ? `<p class="err">${esc(msg)}</p>` : ''}</form>`;
    $('gf').onsubmit = e => { e.preventDefault(); gKey = $('g-key').value.trim().toLowerCase(); groupPage(); };
    return;
  }
  let G;
  try { G = await api('group/' + GCODE, { key: gKey }); store.set('fajr_group_' + GCODE, gKey); }
  catch (e) { if (e.http === 403) { gKey = ''; store.set('fajr_group_' + GCODE, ''); } return groupPage(e.message); }
  const cs = G.campaigns, tot = cs.reduce((a, c) => a + c.m + c.f, 0), todayP = cs.reduce((a, c) => a + (c.today >= 1 && c.today <= c.days ? c.today_p : 0), 0);
  app.innerHTML = `<h1>${esc(G.group.name)}</h1><div class="org">لوحة الجهة · ${ar(cs.length)} ${cs.length === 1 ? 'حملة' : 'حملات'}</div>
    <div class="card"><div class="kpis"><div><b>${ar(cs.length)}</b><span>حملات</span></div><div><b>${ar(tot)}</b><span>مسجّلون</span></div><div><b>${ar(todayP)}</b><span>صلّوا فجر اليوم</span></div></div></div>
    ${cs.map(c => { const n = c.m + c.f, live = c.today >= 1 && c.today <= c.days, rate = c.due ? Math.round(c.p / c.due * 100) : 0;
      return `<div class="card camp"><h2>${esc(c.place || c.org)}</h2><p class="muted" style="margin:0">${esc(c.city || '')} · ${c.today < 1 ? 'تبدأ ' + esc(c.start) : c.today > c.days ? 'انتهت' : 'اليوم ' + ar(c.today) + ' من ' + ar(c.days)}${c.reg_open === 'Y' ? '' : ' · التسجيل مغلق'}</p>
        <div class="kpis"><div><b>${ar(n)}</b><span>مسجّلون</span></div><div><b>${live ? ar(c.today_p) : '—'}</b><span>صلّوا اليوم</span></div><div><b><bdi dir="ltr">${ar(rate)}%</bdi></b><span>الالتزام</span></div></div>
        <div class="tools"><a class="mini y" href="${esc(regUrl(c.code))}&admin" data-open="${esc(c.code)}">لوحتها</a><button class="mini" data-cp="${esc(regUrl(c.code))}">نسخ رابط التسجيل</button></div></div>`; }).join('') || '<div class="card"><p class="muted">لا حملات بعد لهذه الجهة.</p></div>'}`;
  // مفتاح الجهة يفتح لوحة كل حملةٍ من حملاتها
  app.querySelectorAll('[data-open]').forEach(a => a.onclick = () => store.set('fajr_admin_' + a.dataset.open, gKey));
  app.querySelectorAll('[data-cp]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.cp); b.textContent = 'نُسخ ✓'; } catch { prompt('الرابط', b.dataset.cp); } });
}

/* ─────────── 🗝 لوحة الاعتماد (?owner): الطلبات والحملات ومفاتيح المشرفين ─────────── */
let oKey = store.get('fajr_owner', ''), O = null, oTab = store.get('fajr_owner_tab', 'camps'), oMsg = '', oRej = null, oStop = null, oBusy = false;
const GEN = { M: 'رجال الفجر', F: 'نساء الفجر', MF: 'رجال الفجر ونساء الفجر' };
const CNAME = { PS: 'فلسطين', OM: 'عُمان', SA: 'السعودية', AE: 'الإمارات', JO: 'الأردن', EG: 'مصر', QA: 'قطر', KW: 'الكويت', BH: 'البحرين', YE: 'اليمن', LB: 'لبنان', SY: 'سوريا', IQ: 'العراق', SD: 'السودان', LY: 'ليبيا', TN: 'تونس', DZ: 'الجزائر', MA: 'المغرب', TR: 'تركيا' };
const adminLink = (code, key) => BASE + '?c=' + code + '&admin' + (key ? '&ak=' + key : '');
// رسالة واتساب للمسؤول: لوحته بمفتاحها (له وحده) ورابط التسجيل (للأولياء)
function ownerWa(d, renewed) {
  const t = renewed
    ? `السلام عليكم${d.contact ? ' ' + d.contact : ''}،\nهذا رابط لوحة مشرف حملة ${d.mosque || ''} بمفتاحٍ جديد (القديم لم يعد يعمل). لك وحدك، لا تنشره:\n${adminLink(d.code, d.admin_key)}`
    : `السلام عليكم${d.contact ? ' ' + d.contact : ''}،\nاعتُمدت حملة «${GEN[d.genders] || 'رجال الفجر ونساء الفجر'}» في ${d.mosque || 'مسجدكم'} 🎉\n\n① لوحة المشرف — لك وحدك، لا تنشرها:\n${adminLink(d.code, d.admin_key)}\n\n② رابط التسجيل — انشره للأولياء:\n${regUrl(d.code)}\n\nابدأ من لوحتك: ارفع شعار المسجد واكتب تعليمات الحملة من تبويب «صفحة الحملة».`;
  return d.mobile ? 'https://wa.me/' + d.mobile + '?text=' + encodeURIComponent(t) : 'https://wa.me/?text=' + encodeURIComponent(t);
}
async function ownerPage() {
  document.querySelector('main').classList.add('wide');
  if (!oKey) return ownerLogin();
  await ownerCall({});
}
function ownerLogin(msg) {
  app.innerHTML = `<form class="card" id="of"><h2>لوحة الاعتماد</h2><p class="muted">لاعتماد طلبات المساجد ومتابعة حملاتها.</p>
    <label for="o-key">المفتاح</label><input id="o-key" autocomplete="off" dir="ltr">
    <button class="btn dark" style="margin-top:14px">دخول</button>${msg ? `<p class="err">${esc(msg)}</p>` : ''}</form>`;
  $('of').onsubmit = e => { e.preventDefault(); oKey = $('o-key').value.trim().toLowerCase(); ownerCall({}); };
}
async function ownerCall(extra, btn) {
  if (oBusy) return false;
  oBusy = true;
  if (btn) { btn.disabled = true; btn.textContent = 'لحظة…'; }
  try {
    O = await api('owner', Object.assign({ key: oKey, action: '' }, extra));
    store.set('fajr_owner', oKey);
    oBusy = false; renderOwner(); return true;
  } catch (e) {
    oBusy = false;
    if (e.http === 403 && !extra.action) { oKey = ''; store.set('fajr_owner', ''); ownerLogin(e.message); return false; }
    oMsg = e.message; if (O) renderOwner(); else ownerLogin(e.message);
    return false;
  }
}
function renderOwner() {
  const all = O.owner.all === 'Y';
  if (!all) oTab = 'camps';
  const pend = O.requests.filter(r => r.state === 'P'), done = O.requests.filter(r => r.state !== 'P');
  const cs = O.campaigns, live = cs.filter(c => c.today >= 1 && c.today <= c.days);
  const kidsN = cs.reduce((a, c) => a + c.m + c.f, 0);
  const fresh = cs.filter(c => c.new === 'Y');
  const d = O.done;
  // ما تحتاجه رسالة واتساب: المبادرة من الطلب، والمسؤول وجواله من الحملة عند تجديد المفتاح
  if (d && d.code) {
    const rq = O.requests.find(x => x.code === d.code), cm = cs.find(x => x.code === d.code);
    if (rq && !d.genders) d.genders = rq.genders;
    if (cm) { d.contact = d.contact || cm.contact; d.mobile = d.mobile || cm.mobile; d.mosque = d.mosque || cm.org; }
  }
  const where = r => [r.city, CNAME[r.country] || r.country].filter(Boolean).join(' · ');
  app.innerHTML = `<h1>لوحة الاعتماد</h1><div class="org">${esc(O.owner.name)}${all ? '' : ' · حملات مؤسستك'}</div>
  <div class="arow"><button type="button" class="mini y" id="o-ref">↻ تحديث</button><button type="button" class="mini" id="o-out">خروج</button></div>
  ${oMsg ? `<p class="err" style="color:#ffd2c6">${esc(oMsg)}</p>` : ''}
  ${d && d.admin_key ? `<div class="card odone"><h2>${d.renewed ? '🔑 مفتاحٌ جديد لمشرف ' : '✓ اعتُمدت حملة '}${esc(d.mosque || d.code)}</h2>
    <p>${d.renewed ? 'المفتاح القديم لم يعد يعمل. أرسل للمشرف رابط لوحته الجديد:' : 'أرسل للمسؤول رابط لوحته ورابط التسجيل — <b>المفتاح يظهر هنا مرّةً واحدة</b>:'}</p>
    <div class="link">${esc(adminLink(d.code, d.admin_key))}</div>
    <div class="tools"><a class="btn wa" href="${esc(ownerWa(d, d.renewed))}" target="_blank" rel="noopener">أرسل له على واتساب${d.contact ? ' — ' + esc(d.contact) : ''}</a>
      <button type="button" class="mini" id="o-cpk">نسخ رابط لوحته</button></div></div>` : ''}
  <div class="card"><div class="kpis"><div><b>${ar(fresh.length)}</b><span>جديدة لم تطّلع عليها</span></div><div><b>${ar(cs.length)}</b><span>حملات</span></div><div><b>${ar(live.length)}</b><span>جارية الآن</span></div><div><b>${ar(kidsN)}</b><span>مسجّلون</span></div></div></div>
  ${all ? `<div class="tabs" role="tablist">
    <button type="button" role="tab" data-otab="camps" aria-selected="${oTab === 'camps'}">الحملات ${fresh.length ? `<i>${ar(fresh.length)} جديدة</i>` : `<small>${ar(cs.length)}</small>`}</button>
    <button type="button" role="tab" data-otab="req" aria-selected="${oTab === 'req'}">الطلبات ${pend.length ? `<i>${ar(pend.length)} تنتظر</i>` : ''}</button></div>` : ''}
  ${oTab === 'req' && all ? `${pend.map(r => `<div class="card rq">
      <h2>${esc(r.mosque)}</h2><p class="muted" style="margin:0">${esc(where(r))} · ${esc(GEN[r.genders] || '')} · طُلبت ${esc(r.at)}</p>
      <dl><dt>المسؤول</dt><dd>${esc(r.contact)} · <a dir="ltr" href="https://wa.me/${esc(r.mobile)}">+${esc(r.mobile)}</a></dd>
      ${r.note ? `<dt>ملاحظته</dt><dd>${esc(r.note)}</dd>` : ''}</dl>
      <div class="grid2"><div><label>تاريخ البداية</label>${dateField('o-st-' + r.id, r.start, '', false)}</div>
        <div><label for="o-dy-${r.id}">عدد الأيام</label><input id="o-dy-${r.id}" inputmode="numeric" value="${esc(String(r.days))}"></div></div>
      <p class="muted" style="margin:6px 0 0">عدّلهما إن اتّفقتما على غير ما طُلب، ثم اعتمد.</p>
      ${oRej === r.id ? `<label for="o-rs-${r.id}" style="margin-top:10px">سبب الردّ <span class="muted">(يراه صاحب الطلب في صفحة طلبه)</span></label><textarea id="o-rs-${r.id}" style="min-height:70px"></textarea>
        <div class="tools"><button type="button" class="mini r" data-rjgo="${r.id}">تأكيد الردّ</button><button type="button" class="mini" data-rjx="1">إلغاء</button></div>`
      : `<div class="tools"><button type="button" class="btn dark" data-ap="${r.id}">✓ اعتماد الحملة</button><button type="button" class="mini r" data-rj="${r.id}">ردّ الطلب</button></div>`}
    </div>`).join('') || '<div class="card"><p class="muted">لا طلبات تنتظر — الحملات تُفتح فورًا، ولا يصل هنا إلا ما تعذّر فتحه آليًّا. رابط فتح الحملة الذي ترسله للمساجد:</p><div class="link">' + esc(BASE + '?request') + '</div></div>'}
    ${done.length ? `<div class="card"><h3 class="sub" style="margin-top:0">قُرِّرت في آخر 30 يومًا</h3><ul class="plist">${done.map(r => `<li><span>${esc(r.mosque)} <small class="muted">· ${esc(r.city)} · ${esc(r.decided || '')}${r.state === 'R' && r.reason ? ' · ' + esc(r.reason) : ''}</small></span><b class="${r.state === 'A' ? 'okc' : 'noc'}">${r.state === 'A' ? 'اعتُمد' : 'رُدّ'}</b></li>`).join('')}</ul></div>` : ''}` : ''}
  ${oTab === 'camps' || !all ? (fresh.length ? `<div class="arow"><span class="muted">${ar(fresh.length)} ${fresh.length === 1 ? 'حملةٌ جديدة' : 'حملاتٌ جديدة'} — راجع اسمها ومسؤولها، وأوقف ما يسيء</span><button type="button" class="mini y" id="o-seen">✓ اطّلعت عليها</button></div>` : '')
    + (cs.map(c => { const n = c.m + c.f, on = c.today >= 1 && c.today <= c.days, rate = c.due ? Math.round(c.p / c.due * 100) : 0;
      return `<div class="card camp${c.new === 'Y' ? ' isnew' : ''}${c.stopped ? ' stopped' : ''}"><h2>${c.new === 'Y' ? '<span class="tag">جديدة</span> ' : ''}${esc(c.org)}</h2><p class="muted" style="margin:0">${esc([c.city, CNAME[c.country] || c.country].filter(Boolean).join(' · '))}${c.group ? ' · ' + esc(c.group) : ''} · ${c.today < 1 ? 'تبدأ ' + esc(longDate(c.start)) : c.today > c.days ? 'انتهت' : 'اليوم ' + ar(c.today) + ' من ' + ar(c.days)}${c.reg_open === 'Y' ? '' : ' · التسجيل مغلق'}</p>
        ${c.stopped ? `<p class="err" style="margin:8px 0 0">⛔ موقوفة منذ ${esc(c.stopped)}${c.stop_reason ? ' — ' + esc(c.stop_reason) : ''} · صفحاتها لا تفتح للأولياء ولا للمشرف</p>` : ''}
        <div class="kpis"><div><b>${ar(n)}</b><span>مسجّلون</span></div><div><b>${on ? ar(c.today_p) : '—'}</b><span>صلّوا اليوم</span></div><div><b><bdi dir="ltr">${c.due ? ar(rate) + '%' : '—'}</bdi></b><span>الالتزام</span></div></div>
        ${c.contact ? `<p class="muted" style="margin:6px 0 0">المسؤول: ${esc(c.contact)} · <a dir="ltr" href="https://wa.me/${esc(c.mobile)}">+${esc(c.mobile)}</a>${c.email ? ` · <a dir="ltr" href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''}</p>` : ''}
        ${c.note ? `<p class="muted" style="margin:4px 0 0">ملاحظته: ${esc(c.note)}</p>` : ''}
        <p class="muted" style="margin:4px 0 0;font-size:.85em">${c.auto === 'Y' ? '⚡ فُتحت ذاتيًّا' : 'أنشأتها اللوحة'} · ${esc(c.created || '')}</p>
        ${oStop === c.code ? `<label for="o-sr" style="margin-top:10px">سبب الإيقاف <span class="muted">(لك وحدك)</span></label><textarea id="o-sr" style="min-height:60px" placeholder="مثل: اسمٌ غير لائق · انتحال مسجد · صورٌ مسيئة"></textarea>
          <div class="tools"><button type="button" class="mini r" data-stgo="${esc(c.code)}">⛔ تأكيد الإيقاف</button><button type="button" class="mini" data-stx="1">إلغاء</button></div>`
        : `<div class="tools">${c.stopped ? `<button type="button" class="mini y" data-rs="${esc(c.code)}" data-org="${esc(c.org)}">↺ إعادة تشغيلها</button>` : `<a class="mini y" href="${esc(regUrl(c.code))}&admin" data-open="${esc(c.code)}">لوحتها</a><button type="button" class="mini" data-cp="${esc(regUrl(c.code))}">نسخ رابط التسجيل</button>
          <button type="button" class="mini r" data-nk="${esc(c.code)}" data-org="${esc(c.org)}">مفتاحٌ جديد للمشرف</button><button type="button" class="mini r" data-st="${esc(c.code)}">⛔ إيقاف</button>`}</div>`}</div>`; }).join('') || '<div class="card"><p class="muted">لا حملات بعد.</p></div>') : ''}`;
  oMsg = '';
  bindDateFields();
  $('o-ref').onclick = e => ownerCall({}, e.target);
  $('o-out').onclick = () => { if (!confirm('الخروج من لوحة الاعتماد على هذا الجهاز؟')) return; oKey = ''; store.set('fajr_owner', ''); O = null; ownerLogin(); };
  if ($('o-cpk')) $('o-cpk').onclick = async e => { try { await navigator.clipboard.writeText(adminLink(d.code, d.admin_key)); e.target.textContent = 'نُسخ ✓'; } catch { prompt('الرابط', adminLink(d.code, d.admin_key)); } };
  app.querySelectorAll('[data-otab]').forEach(b => b.onclick = () => { oTab = b.dataset.otab; store.set('fajr_owner_tab', oTab); O.done = null; renderOwner(); });
  app.querySelectorAll('[data-ap]').forEach(b => b.onclick = () => {
    const r = O.requests.find(x => String(x.id) === b.dataset.ap);
    const st = $('o-st-' + r.id).value, dy = digits($('o-dy-' + r.id).value);
    if (!confirm(`اعتماد حملة ${r.mosque}؟\nتبدأ ${longDate(st)} · ${daysTxt(+dy)}`)) return;
    oRej = null;
    ownerCall({ action: 'APPROVE', req_id: r.id, start: st, days: dy }, b).then(ok => { if (ok) scrollTo({ top: 0, behavior: 'smooth' }); });
  });
  app.querySelectorAll('[data-rj]').forEach(b => b.onclick = () => { oRej = +b.dataset.rj; O.done = null; renderOwner(); const t = $('o-rs-' + oRej); if (t) t.focus(); });
  app.querySelectorAll('[data-rjx]').forEach(b => b.onclick = () => { oRej = null; renderOwner(); });
  app.querySelectorAll('[data-rjgo]').forEach(b => b.onclick = () => {
    const id = +b.dataset.rjgo, why = $('o-rs-' + id).value.trim();
    if (why.length < 3) { $('o-rs-' + id).focus(); return; }
    ownerCall({ action: 'REJECT', req_id: id, reason: why }, b).then(ok => { if (ok) oRej = null; });
  });
  app.querySelectorAll('[data-nk]').forEach(b => b.onclick = () => {
    if (!confirm(`مفتاحٌ جديد لمشرف ${b.dataset.org}؟\nالمفتاح الحاليّ يتوقّف فورًا، ثم ترسل له الرابط الجديد.`)) return;
    ownerCall({ action: 'NEW_KEY', code: b.dataset.nk }, b).then(ok => { if (ok) scrollTo({ top: 0, behavior: 'smooth' }); });
  });
  // ⛔ الإيقاف بسبب (يبقى أطفالها وأيامها؛ صفحاتها 410) · ↺ الإعادة · ✓ اطّلعت
  app.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { oStop = b.dataset.st; O.done = null; renderOwner(); const t = $('o-sr'); if (t) t.focus(); });
  app.querySelectorAll('[data-stx]').forEach(b => b.onclick = () => { oStop = null; renderOwner(); });
  app.querySelectorAll('[data-stgo]').forEach(b => b.onclick = () => {
    const why = $('o-sr').value.trim();
    if (why.length < 3) { $('o-sr').focus(); return; }
    ownerCall({ action: 'STOP', code: b.dataset.stgo, reason: why }, b).then(ok => { if (ok) { oStop = null; renderOwner(); } });
  });
  app.querySelectorAll('[data-rs]').forEach(b => b.onclick = () => {
    if (!confirm(`إعادة تشغيل حملة ${b.dataset.org}؟\nتعود صفحاتها للأولياء والمشرف كما كانت.`)) return;
    ownerCall({ action: 'RESUME', code: b.dataset.rs }, b);
  });
  if ($('o-seen')) $('o-seen').onclick = e => ownerCall({ action: 'SEEN' }, e.target);
  // مفتاح لوحة الاعتماد يفتح لوحة أيّ حملة (لمساعدة مشرفها)
  app.querySelectorAll('[data-open]').forEach(a => a.onclick = () => store.set('fajr_admin_' + a.dataset.open, oKey));
  app.querySelectorAll('[data-cp]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.cp); b.textContent = 'نُسخ ✓'; } catch { prompt('الرابط', b.dataset.cp); } });
}

/* ─────────── ✔ التفقّد في المسجد (?c=&check) — يعمل بلا اتصال ويُرسل حين يعود ─────────── */
// رابط مشرف المجموعة يحمل مفتاحه (tk) ⇒ يُحفظ على جهازه ويُزال من الرابط
const CK = { key: '', R: null, q: [], day: 0, team: '', find: '', msg: '', sending: false, last: null, undo: null };
const ckStore = {
  load() { CK.key = store.get('chk_key_' + CODE, '') || store.get('fajr_admin_' + CODE, ''); CK.R = store.get('chk_roster_' + CODE, null); CK.q = store.get('chk_q_' + CODE, []); },
  saveQ() { store.set('chk_q_' + CODE, CK.q); },
  saveR() { store.set('chk_roster_' + CODE, CK.R); }
};
// رقم اليوم بتوقيت الحملة من ساعة الجهاز (لا يحتاج الخادم)
function dayNoNow(c) {
  try {
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: c.tz || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    return Math.round((Date.parse(today + 'T00:00:00Z') - Date.parse(c.start + 'T00:00:00Z')) / 864e5) + 1;
  } catch { return c.today; }
}
async function checkPage() {
  document.querySelector('main').classList.add('wide');
  const tk = (qs.get('tk') || '').trim().toLowerCase();
  if (tk) { store.set('chk_key_' + CODE, tk); try { history.replaceState(null, '', BASE + '?c=' + CODE + '&check'); } catch {} }
  ckStore.load();
  if (!CK.key) return checkLogin();
  if (CK.R) renderCheck();                 // من الجهاز فورًا، ثم من الخادم
  await ckSync();
  if (!window.__ckTimer) {
    window.__ckTimer = setInterval(() => { if (CK.q.length) ckSync(); }, 30000);
    addEventListener('online', () => ckSync());
  }
}
function checkLogin(msg) {
  app.innerHTML = `<form class="card" id="ckf"><h2>التفقّد في المسجد</h2><p class="muted">افتح الرابط الذي أرسله إليك مشرف الحملة، أو اكتب مفتاحك.</p>
    <label for="ck-key">المفتاح</label><input id="ck-key" autocomplete="off" dir="ltr">
    <button class="btn dark" style="margin-top:14px">دخول</button>${msg ? `<p class="err">${esc(msg)}</p>` : ''}</form>`;
  $('ckf').onsubmit = e => { e.preventDefault(); CK.key = $('ck-key').value.trim().toLowerCase(); store.set('chk_key_' + CODE, CK.key); ckSync(); };
}
// يرسل ما في الصفّ (إن وُجد) ويجلب القائمة؛ الفشل لا يمسح شيئًا
async function ckSync() {
  if (CK.sending) return;
  CK.sending = true;
  const batch = CK.q.slice();
  try {
    const R = await api('check/' + CODE, { key: CK.key, marks: batch.map(x => ({ k: x.k, d: x.d, o: x.o })) });
    CK.q = CK.q.slice(batch.length); ckStore.saveQ();
    CK.R = R; ckStore.saveR(); CK.last = new Date(); CK.msg = '';
  } catch (e) {
    if (e.http === 403) { store.set('chk_key_' + CODE, ''); CK.key = ''; CK.sending = false; return checkLogin(e.message); }
    if (!CK.R) { CK.sending = false; app.innerHTML = `<div class="card"><h2>تعذّر فتح التفقّد</h2><p>${esc(e.message)}</p><button class="btn dark" id="ck-retry">إعادة المحاولة</button></div>`; $('ck-retry').onclick = () => ckSync(); return; }
    // بلا ردٍّ من الخادم (انقطاع) ⇒ طمأنة: محفوظ على الجهاز؛ وردٌّ بخطأ ⇒ رسالته
    CK.msg = !e.http ? 'لا اتصال — التفقّد محفوظ على جوالك ويُرسل وحده حين يعود الاتصال' : e.message;
  }
  CK.sending = false;
  renderCheck();
}
// حالة الطفل في اليوم: ما في الصفّ أوّلًا (آخر عملية)، ثم ما في الخادم
function ckState(kid, d) {
  for (let i = CK.q.length - 1; i >= 0; i--) if (CK.q[i].k === kid.id && CK.q[i].d === d) return { v: CK.q[i].o === 'V', pend: true };
  const w = (kid.w || []).find(x => x.d === d);
  return { v: !!(w && w.v === 'Y'), parent: w && w.v !== 'Y' ? w.s : null };
}
function ckPush(kidIds, o) {
  const d = CK.day;
  kidIds.forEach(id => CK.q.push({ k: id, d, o, t: Date.now() }));
  ckStore.saveQ();
  clearTimeout(CK.tm); CK.tm = setTimeout(ckSync, 1500);
}
function renderCheck() {
  const R = CK.R, c = R.campaign, now = dayNoNow(c);
  const maxD = Math.min(now, c.days), minD = Math.max(1, now - 3);
  if (!CK.day || CK.day > maxD || CK.day < minD) CK.day = maxD;
  const teamName = R.team ? (R.teams.find(t => t.id === R.team) || {}).name : '';
  let kids = R.kids;
  if (!R.team && CK.team) kids = kids.filter(k => CK.team === '0' ? !k.team : String(k.team) === CK.team);
  const all = kids, here = all.filter(k => ckState(k, CK.day).v).length;
  const q = CK.find.trim(), qd = q.replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x));
  const shown = !q ? all : /^\d+$/.test(qd) ? all.filter(k => String(k.n).startsWith(qd)) : all.filter(k => nameNorm(k.name).includes(nameNorm(q)));
  const days = []; for (let d = maxD; d >= minD; d--) days.push(d);
  const pend = CK.q.length;
  const started = now >= 1, ended = now > c.days + 3;
  app.innerHTML = `<div class="ckhead"><div><b>${esc(teamName || c.place || c.org)}</b><small>${esc(c.org)}${teamName ? ' · ' + esc(c.place || '') : ''}</small></div>
      ${started && !ended ? `<select id="ck-day" aria-label="اليوم">${days.map(d => `<option value="${d}"${d === CK.day ? ' selected' : ''}>${d === now ? 'اليوم' : d === now - 1 ? 'أمس' : 'يوم'} ${ar(d)} من ${ar(c.days)}</option>`).join('')}</select>` : ''}</div>
    ${!started ? `<div class="card"><h2>لم تبدأ الحملة بعد</h2><p>تبدأ فجر <bdi dir="ltr">${esc(c.start)}</bdi>. القائمة محفوظة على جهازك وجاهزة.</p></div>` : ''}
    ${ended ? '<div class="card"><h2>انتهت الحملة</h2></div>' : ''}
    <div class="cksync ${pend ? 'wait' : ''}">${pend ? `⏳ ${ar(pend)} لم تُرسل بعد — ${CK.msg ? esc(CK.msg) : 'جارٍ الإرسال…'}` : CK.msg ? esc(CK.msg) : `✓ كلّه محفوظ${CK.last ? ' · ' + CK.last.toLocaleTimeString('ar-u-nu-latn', { hour: 'numeric', minute: '2-digit' }) : ''}`}
      <button type="button" class="mini" id="ck-sync">${CK.sending ? '…' : 'تحديث'}</button></div>
    ${started && !ended ? `<div class="card ckcard">
      ${!R.team && R.teams.length ? `<select id="ck-team"><option value="">كل المجموعات</option>${R.teams.map(t => `<option value="${t.id}"${CK.team === String(t.id) ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}<option value="0"${CK.team === '0' ? ' selected' : ''}>بلا مجموعة</option></select>` : ''}
      <div class="ckfind"><input id="ck-q" value="${esc(CK.find)}" placeholder="ابحث برقم الطفل أو اسمه" autocomplete="off" inputmode="search"></div>
      <div class="ckbar"><span>حضر <b>${ar(here)}</b> من ${ar(all.length)}</span><i style="--p:${all.length ? Math.round(here / all.length * 100) : 0}%"></i>
        <button type="button" class="linkbtn" id="ck-all">${q ? 'هؤلاء' : 'الكل'} حاضر</button></div>
      <div class="cklist">${shown.map(k => { const s = ckState(k, CK.day);
        return `<button type="button" class="ckrow${s.v ? ' on' : ''}" data-ck="${k.id}"><span class="n">${ar(k.n)}</span><span class="nm">${esc(k.name)}${!s.v && s.parent ? `<small>الوليّ: ${s.parent === 'P' ? 'صلّى' : s.parent === 'E' ? 'عذر' : 'فاتته'}</small>` : ''}</span><span class="dot">${s.v ? '✓' : ''}</span></button>`; }).join('') || '<p class="muted">لا أحد بهذا البحث</p>'}</div></div>` : ''}
    ${CK.undo ? `<div class="cktoast"><span>${esc(CK.undo.txt)}</span><button type="button" id="ck-undo">تراجع</button></div>` : ''}`;
  if ($('ck-day')) $('ck-day').onchange = e => { CK.day = +e.target.value; renderCheck(); };
  if ($('ck-team')) $('ck-team').onchange = e => { CK.team = e.target.value; renderCheck(); };
  $('ck-sync').onclick = () => ckSync();
  const qi = $('ck-q');
  if (qi) {
    qi.oninput = () => { CK.find = qi.value; renderCheck(); const n = $('ck-q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
    // Enter برقمٍ مطابق تمامًا ⇒ حاضر، ويُفرَّغ البحث للرقم التالي
    qi.onkeydown = e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const hit = /^\d+$/.test(qd) ? all.find(k => String(k.n) === qd) : shown.length === 1 ? shown[0] : null;
      if (hit) { if (!ckState(hit, CK.day).v) toggleKid(hit, true); CK.find = ''; renderCheck(); $('ck-q').focus(); }
    };
  }
  app.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => { const k = R.kids.find(x => String(x.id) === b.dataset.ck); if (k) toggleKid(k); });
  if ($('ck-all')) $('ck-all').onclick = () => {
    const todo = shown.filter(k => !ckState(k, CK.day).v);
    if (!todo.length) return;
    if (!confirm(`تسجيل ${ar(todo.length)} حاضرًا؟`)) return;
    ckPush(todo.map(k => k.id), 'V');
    CK.undo = { txt: `حضر ${ar(todo.length)}`, ids: todo.map(k => k.id), o: 'U' }; ckUndoTimer(); renderCheck();
  };
  if ($('ck-undo')) $('ck-undo').onclick = () => { const u = CK.undo; CK.undo = null; ckPush(u.ids, u.o); renderCheck(); };
}
function toggleKid(k, quiet) {
  const on = ckState(k, CK.day).v;
  ckPush([k.id], on ? 'U' : 'V');
  CK.undo = { txt: (on ? 'أُلغي حضور: ' : 'حضر: ') + shortName(k.name) + ' (' + ar(k.n) + ')', ids: [k.id], o: on ? 'V' : 'U' };
  ckUndoTimer();
  if (!quiet) renderCheck();
}
function ckUndoTimer() { clearTimeout(CK.ut); CK.ut = setTimeout(() => { CK.undo = null; if (CK.R) renderCheck(); }, 5000); }

/* ───────────────────────── التوجيه ───────────────────────── */
if (qs.get('k')) kidPage(qs.get('k').trim().toLowerCase());
else if (qs.get('req')) requestStatus(qs.get('req').trim().toLowerCase());
else if (qs.has('request')) requestPage();
else if (qs.has('owner')) ownerPage();
else if (GCODE) groupPage();
else if (CODE && qs.has('check')) checkPage();
else if (CODE && qs.has('admin')) adminPage();
else if (CODE) regPage();
else landing();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
