import { TEMPLATES, render, personBox } from './posters.js';
const $ = id => document.getElementById(id);
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

/* ---------- AI worker ---------- */
let worker, seq = 0; const jobs = new Map();
function ai(type, payload, onNote) {
  if (!worker) {
    worker = new Worker('./ai-worker.js', { type: 'module' });
    worker.onmessage = ({ data }) => {
      const j = jobs.get(data.id); if (!j) return;
      if (data.note) return j.note(data.note);
      jobs.delete(data.id); data.error ? j.no(new Error(data.error)) : j.ok(data.result);
    };
    worker.onerror = () => { jobs.forEach(j => j.no(new Error('AI load nahi hua. Internet check karo.'))); jobs.clear(); worker = null; };
  }
  return new Promise((ok, no) => { const id = ++seq; jobs.set(id, { ok, no, note: onNote }); worker.postMessage({ id, type, payload }); });
}
const fail = (el, e) => el.textContent = 'Kaam nahi hua. Internet check karke dobara koshish karo. (' + e.message + ')';

/* ---------- helpers ---------- */
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const toBlob = cv => new Promise(r => cv.toBlob(r, 'image/png'));
async function loadImage(file, max = 1600) {
  const bmp = await createImageBitmap(file), k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height); return cv;
}
async function removeBg(file, statusEl) {
  const cv = await loadImage(file);
  statusEl.textContent = 'AI tayyar ho raha hai...';
  const r = await ai('cutout', await toBlob(cv), n => statusEl.textContent = n);
  const c = cv.getContext('2d'), d = c.getImageData(0, 0, cv.width, cv.height);
  for (let i = 0; i < r.alpha.length; i++) d.data[i * 4 + 3] = r.alpha[i] * d.data[i * 4 + 3] / 255;
  c.putImageData(d, 0, 0); statusEl.textContent = 'Background hat gaya.'; return cv;
}

/* ---------- tabs, theme, install ---------- */
document.querySelectorAll('nav button').forEach(b => b.onclick = () => {
  document.querySelectorAll('nav button').forEach(x => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('.tab').forEach(s => s.hidden = s.id !== b.dataset.tab);
});
function theme(t) { document.documentElement.dataset.theme = t; $('themeBtn').textContent = t === 'dark' ? 'Light mode' : 'Dark mode'; store.set('theme', t); }
theme(store.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('themeBtn').onclick = () => theme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
let installEvt;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('installBtn').hidden = false; });
$('installBtn').onclick = async () => { await installEvt?.prompt(); $('installBtn').hidden = true; };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

/* ---------- poster ---------- */
const cv = $('cv');
let tpl = TEMPLATES[0];
const s = { title: tpl.title, msg: tpl.msg, biz: '', phone: '', addr: '', logo: null, person: null, scale: .62, px: .68, py: 1 };
const draw = () => render(cv, tpl, s);
function pick(t) {
  tpl = t; s.title = $('title').value = t.title; s.msg = $('msg').value = t.msg;
  [...$('templates').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === t.id)); draw();
}
function thumbs() {
  $('templates').replaceChildren(...TEMPLATES.map(t => {
    const b = document.createElement('button'), c = document.createElement('canvas'), big = document.createElement('canvas');
    big.width = 1080; big.height = 1350; render(big, t, { title: t.title, msg: '' });
    c.width = 216; c.height = 270; c.getContext('2d').drawImage(big, 0, 0, 216, 270);
    b.dataset.id = t.id; b.setAttribute('aria-pressed', t === tpl); b.append(c, Object.assign(document.createElement('span'), { textContent: t.name }));
    b.onclick = () => pick(t); return b;
  }));
}
for (const k of ['title', 'msg', 'biz', 'phone', 'addr']) {
  if (['biz', 'phone', 'addr'].includes(k)) s[k] = $(k).value = store.get(k) || '';
  $(k).oninput = e => { s[k] = e.target.value; if (['biz', 'phone', 'addr'].includes(k)) store.set(k, s[k]); draw(); };
}
$('title').value = s.title; $('msg').value = s.msg;
document.querySelectorAll('#sizes button').forEach(b => b.onclick = () => {
  document.querySelectorAll('#sizes button').forEach(x => x.setAttribute('aria-pressed', x === b));
  cv.height = +b.dataset.h; draw();
});
$('logo').onchange = async e => { const f = e.target.files[0]; if (f) { s.logo = await loadImage(f, 400); draw(); } };
$('person').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { s.person = await removeBg(f, $('pStatus')); draw(); } catch (err) { fail($('pStatus'), err); }
  e.target.value = '';
};
$('removePerson').onclick = () => { s.person = null; $('pStatus').textContent = ''; draw(); };
$('scale').oninput = e => { s.scale = e.target.value / 100; draw(); };
let drag;
const point = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
cv.onpointerdown = e => {
  const b = personBox(s, cv.width, cv.height); if (!b) return;
  const [x, y] = point(e), X = x * cv.width, Y = y * cv.height;
  if (X > b.x && X < b.x + b.w && Y > b.y && Y < b.y + b.h) { drag = [x - s.px, y - s.py]; cv.setPointerCapture(e.pointerId); }
};
cv.onpointermove = e => { if (!drag) return; const [x, y] = point(e); s.px = x - drag[0]; s.py = y - drag[1]; draw(); };
cv.onpointerup = cv.onpointercancel = () => drag = null;
$('dlBtn').onclick = async () => download(await toBlob(cv), `${tpl.id}-poster.png`);
$('shareBtn').onclick = async () => {
  const file = new File([await toBlob(cv)], `${tpl.id}-poster.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) navigator.share({ files: [file] }).catch(() => {}); else download(file, file.name);
};
Promise.all(['400 40px Mukta', '700 40px Mukta', '800 40px Mukta', '40px Rozha'].map(f => document.fonts.load(f, 'अAa'))).finally(() => { thumbs(); draw(); });

/* ---------- background remover ---------- */
let cut;
function drawCut() {
  if (!cut) return; const o = $('cutCv'), c = o.getContext('2d'); o.width = cut.width; o.height = cut.height; o.hidden = false;
  if ($('cutBg').value) { c.fillStyle = $('cutBg').value; c.fillRect(0, 0, o.width, o.height); }
  c.drawImage(cut, 0, 0); $('cutDl').disabled = false;
}
$('cutFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { cut = await removeBg(f, $('cStatus')); drawCut(); } catch (err) { fail($('cStatus'), err); } e.target.value = ''; };
$('cutBg').onchange = drawCut;
$('cutDl').onclick = async () => download(await toBlob($('cutCv')), 'no-background.png');

/* ---------- video tools ---------- */
let media, chunks;
const vs = $('vStatus');
const setBusy = v => { $('mp3Btn').disabled = $('textBtn').disabled = v || !media; $('vidFile').disabled = v; };
$('vidFile').onchange = e => {
  media = e.target.files[0]; if (!media) return;
  const p = $('vidPrev'); URL.revokeObjectURL(p.src); p.src = URL.createObjectURL(media); p.hidden = false;
  chunks = null; $('out').value = ''; $('srtBtn').disabled = true; vs.textContent = ''; setBusy(false);
};
async function audioAt(rate) {
  const ctx = new AudioContext();
  try {
    const src = await ctx.decodeAudioData(await media.arrayBuffer()).catch(() => { throw new Error('Is file se audio nahi nikla. MP4 video try karo.'); });
    const off = new OfflineAudioContext(1, Math.ceil(src.duration * rate), rate), n = off.createBufferSource();
    n.buffer = src; n.connect(off.destination); n.start();
    return (await off.startRendering()).getChannelData(0);
  } finally { ctx.close(); }
}
$('mp3Btn').onclick = async () => {
  setBusy(true);
  try {
    vs.textContent = 'Audio nikal rahe hain...';
    const f = await audioAt(44100), enc = new lamejs.Mp3Encoder(1, 44100, 128), parts = [];
    for (let i = 0; i < f.length; i += 1152) {
      const block = Int16Array.from(f.subarray(i, i + 1152), v => Math.max(-1, Math.min(1, v)) * 32767);
      const b = enc.encodeBuffer(block); if (b.length) parts.push(new Uint8Array(b));
      if (i % (1152 * 300) === 0) { vs.textContent = `MP3 ban raha hai: ${Math.round(i / f.length * 100)}%`; await new Promise(r => setTimeout(r)); }
    }
    parts.push(new Uint8Array(enc.flush()));
    download(new Blob(parts, { type: 'audio/mpeg' }), media.name.replace(/\.\w+$/, '') + '.mp3');
    vs.textContent = 'MP3 download ho gaya.';
  } catch (e) { vs.textContent = e.message; }
  setBusy(false);
};
$('textBtn').onclick = async () => {
  setBusy(true);
  try {
    vs.textContent = 'Audio padh rahe hain...';
    const r = await ai('transcribe', { audio: await audioAt(16000), language: $('lang').value, model: $('quality').value }, n => vs.textContent = n);
    $('out').value = r.text; chunks = r.chunks; $('srtBtn').disabled = !chunks?.length;
    vs.textContent = 'Text ban gaya. Ek baar padh kar galtiyan sudhaar lo.';
  } catch (e) { fail(vs, e); }
  setBusy(false);
};
const stamp = t => new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace('.', ',');
$('copyBtn').onclick = async () => { try { await navigator.clipboard.writeText($('out').value); vs.textContent = 'Copy ho gaya.'; } catch { $('out').select(); vs.textContent = 'Text select kar diya hai, ab copy karo.'; } };
$('txtBtn').onclick = () => download(new Blob([$('out').value], { type: 'text/plain;charset=utf-8' }), 'text.txt');
$('srtBtn').onclick = () => download(new Blob([chunks.map((c, i) => `${i + 1}\n${stamp(c.timestamp[0])} --> ${stamp(c.timestamp[1] ?? c.timestamp[0] + 3)}\n${c.text.trim()}\n`).join('\n')], { type: 'text/plain;charset=utf-8' }), 'subtitles.srt');
