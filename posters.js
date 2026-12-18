// Festival templates. Har art function canvas par khud draw karta hai (koi copyright image nahi).
const TAU = Math.PI * 2;
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const dot = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const poly = (c, pts, f) => { c.fillStyle = f; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };

function mandala(c, x, y, r, color) {
  c.save(); c.translate(x, y); c.strokeStyle = color; c.lineWidth = 3;
  for (let ring = 1; ring <= 4; ring++) {
    const rr = r * ring / 4, n = ring * 10;
    for (let i = 0; i < n; i++) { c.save(); c.rotate(i * TAU / n); c.beginPath(); c.ellipse(0, -rr, rr * .09, rr * .2, 0, 0, TAU); c.stroke(); c.restore(); }
  }
  c.restore();
}
function diya(c, x, y, s) {
  const g = c.createRadialGradient(x, y - s * .7, 0, x, y - s * .7, s * 1.3);
  g.addColorStop(0, '#ffd45ccc'); g.addColorStop(1, '#ffd45c00'); dot(c, x, y - s * .7, s * 1.3, g);
  c.fillStyle = '#ffdc55'; c.beginPath(); c.moveTo(x, y - s * 1.25); c.quadraticCurveTo(x + s * .38, y - s * .55, x, y - s * .25); c.quadraticCurveTo(x - s * .38, y - s * .55, x, y - s * 1.25); c.fill();
  c.fillStyle = '#c4541c'; c.beginPath(); c.moveTo(x - s, y - s * .2); c.quadraticCurveTo(x, y + s * 1.1, x + s, y - s * .2); c.closePath(); c.fill();
  c.fillStyle = '#ffb000'; c.fillRect(x - s, y - s * .3, s * 2, s * .14);
}
function burst(c, x, y, r, color) {
  for (let i = 0; i < 18; i++) { const a = i * TAU / 18; c.strokeStyle = color; c.lineWidth = 5; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .35, y + Math.sin(a) * r * .35); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); dot(c, x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 1.15, 5, color); }
}
function kite(c, x, y, s, a, b, rot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  poly(c, [[0, -s], [s * .8, 0], [0, s], [-s * .8, 0]], a);
  poly(c, [[0, -s], [s * .8, 0], [0, 0]], b); poly(c, [[0, 0], [0, s], [-s * .8, 0]], b);
  c.strokeStyle = '#3b2a1a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, s); c.bezierCurveTo(-s, s * 2, s, s * 2.6, -s * .4, s * 3.6); c.stroke();
  c.restore();
}

export const TEMPLATES = [
  { id: 'newyear', name: 'New Year', title: 'नव वर्ष 2027', msg: 'नया साल आपके जीवन में खुशियाँ और तरक्की लाए', bg: ['#0b1650', '#4b1d7a'], ink: '#ffffff', accent: '#ffd24a', band: '#ffd24a', bandInk: '#1a1040',
    art(c, W, H) { burst(c, 180, H * .42, 110, '#ffd24a'); burst(c, 890, H * .36, 140, '#ff6fae'); burst(c, 640, H * .55, 80, '#63e0ff'); const r = rnd(7); for (let i = 0; i < 90; i++) dot(c, r() * W, r() * H, r() * 3 + 1, '#ffffff99'); } },
  { id: 'christmas', name: 'Christmas', title: 'Merry Christmas', msg: 'क्रिसमस की हार्दिक शुभकामनाएँ', bg: ['#7d0f24', '#b51d33'], ink: '#ffffff', accent: '#ffe39a', band: '#0f4d34', bandInk: '#ffffff',
    art(c, W, H) { const x = 210, y = H * .78; for (let i = 0; i < 3; i++) poly(c, [[x, y - 470 + i * 110], [x + 120 + i * 45, y - 270 + i * 110], [x - 120 - i * 45, y - 270 + i * 110]], '#14704a'); c.fillStyle = '#5b3316'; c.fillRect(x - 28, y - 50, 56, 70); burst(c, x, y - 480, 30, '#ffe39a'); const r = rnd(3); for (let i = 0; i < 14; i++) dot(c, x + (r() - .5) * 220, y - 90 - r() * 260, 12, ['#ffd24a', '#ff6f6f', '#8fd8ff'][i % 3]); for (let i = 0; i < 130; i++) dot(c, r() * W, r() * H, r() * 5 + 2, '#ffffffaa'); } },
  { id: 'sankranti', name: 'Sankranti', title: 'मकर संक्रांति', msg: 'पतंगों की तरह आपकी खुशियाँ भी ऊँची उड़ें', bg: ['#8fd3f4', '#ffe2a0'], ink: '#14245c', accent: '#b3124f', band: '#14245c', bandInk: '#ffffff',
    art(c, W, H) { dot(c, W * .5, H * .62, 210, '#ffb000'); kite(c, 180, H * .38, 110, '#d81b60', '#ffd23f', -.3); kite(c, 880, H * .34, 130, '#1e88e5', '#ff7043', .35); kite(c, 690, H * .52, 70, '#2e7d32', '#fff176', -.15); kite(c, 330, H * .55, 60, '#6a1b9a', '#4dd0e1', .25); } },
  { id: 'republic', name: 'Gantantra Diwas', title: 'गणतंत्र दिवस', msg: '26 जनवरी की हार्दिक शुभकामनाएँ', bg: ['#fffaf0', '#ffffff'], ink: '#10246b', accent: '#c65300', band: '#10246b', bandInk: '#ffffff',
    art(c, W, H) { c.fillStyle = '#ff9933'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, 40); c.quadraticCurveTo(W / 2, 110, 0, 40); c.fill(); c.fillStyle = '#138808'; c.beginPath(); c.moveTo(0, H); c.lineTo(W, H); c.lineTo(W, H - 300); c.quadraticCurveTo(W / 2, H - 200, 0, H - 300); c.fill(); const x = W / 2, y = H * .5, R = 170; c.strokeStyle = '#10246b'; c.lineWidth = 14; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); c.lineWidth = 5; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(i * TAU / 24) * R, y + Math.sin(i * TAU / 24) * R); c.stroke(); } dot(c, x, y, 28, '#10246b'); } },
  { id: 'holi', name: 'Holi', title: 'होली मुबारक', msg: 'रंगों का त्योहार आपके जीवन को रंगीन बनाए', bg: ['#fff7fb', '#ffeefc'], ink: '#4a0d67', accent: '#d5006d', band: '#4a0d67', bandInk: '#ffffff',
    art(c, W, H) { const r = rnd(11), cols = ['#ff2d88', '#ffc400', '#00b8d4', '#7cb342', '#8e24aa']; [[0, 0], [1080, 0], [130, H * .6], [960, H * .7], [560, H * .5]].forEach(([x, y], i) => { c.globalAlpha = .75; for (let k = 0; k < 130; k++) { const a = r() * TAU, d = Math.pow(r(), 1.7) * (i < 2 ? 175 : 250); dot(c, x + Math.cos(a) * d, y + Math.sin(a) * d, (1 - d / 260) * 34 * r() + 3, cols[i]); } c.globalAlpha = 1; }); } },
  { id: 'diwali', name: 'Diwali', title: 'शुभ दीपावली', msg: 'दीपों का यह पर्व आपके घर सुख और समृद्धि लाए', bg: ['#2a0a4a', '#6d1451'], ink: '#fff3d6', accent: '#ffc53d', band: '#ffc53d', bandInk: '#2a0a4a',
    art(c, W, H) { mandala(c, W / 2, H * .52, 330, '#ffc53d66'); [120, 330, 750, 960].forEach((x, i) => diya(c, x, H - 270 - (i % 3 ? 0 : 40), 62)); const r = rnd(5); for (let i = 0; i < 70; i++) dot(c, r() * W, r() * H * .8, r() * 4 + 1, '#ffd98088'); } },
  { id: 'eid', name: 'Eid', title: 'ईद मुबारक', msg: 'आपको और आपके परिवार को ईद की दिली मुबारकबाद', bg: ['#04383f', '#0b6b62'], ink: '#ffffff', accent: '#ffd978', band: '#ffd978', bandInk: '#04383f',
    art(c, W, H) { dot(c, W * .5, H * .5, 190, '#ffd978'); dot(c, W * .5 + 80, H * .5 - 55, 170, '#085550'); burst(c, W * .5 + 90, H * .5 - 40, 45, '#ffd978'); [[140, H * .42], [930, H * .48]].forEach(([x, y]) => { c.strokeStyle = '#ffd978'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - 90); c.stroke(); poly(c, [[x, y - 100], [x + 55, y - 45], [x + 40, y + 70], [x - 40, y + 70], [x - 55, y - 45]], '#ffd978'); poly(c, [[x - 30, y - 35], [x + 30, y - 35], [x + 22, y + 50], [x - 22, y + 50]], '#fff6d6'); }); } },
  { id: 'independence', name: '15 August', title: 'स्वतंत्रता दिवस', msg: 'आज़ादी के पर्व की हार्दिक शुभकामनाएँ', bg: ['#ff9933', '#ffffff', '#ffffff', '#138808'], ink: '#10246b', accent: '#10246b', band: '#10246b', bandInk: '#ffffff',
    art(c, W, H) { kite(c, 170, H * .45, 90, '#ff9933', '#138808', -.3); kite(c, 900, H * .42, 100, '#138808', '#ff9933', .3); mandala(c, W / 2, H * .52, 240, '#10246b55'); } },
];

function wrap(c, text, maxW) {
  const lines = []; let line = '';
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const t = line ? line + ' ' + w : w;
    if (line && c.measureText(t).width > maxW) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}
function fit(c, text, size, maxW, font) {
  do { c.font = font(size); } while (c.measureText(text).width > maxW && (size -= 2) > 18);
}

export function personBox(s, W, H) {
  const p = s.person; if (!p) return null;
  let h = H * s.scale, w = h * p.width / p.height;
  if (w > W) { w = W; h = w * p.height / p.width; }
  return { x: s.px * W - w / 2, y: s.py * H - h, w, h };
}

export function render(cv, t, s) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  const g = c.createLinearGradient(0, 0, 0, H);
  t.bg.forEach((col, i) => g.addColorStop(i / (t.bg.length - 1), col));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); t.art(c, W, H); c.restore();

  const b = personBox(s, W, H);
  if (b) c.drawImage(s.person, b.x, b.y, b.w, b.h);

  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillStyle = t.accent;
  fit(c, s.title, 128, W - 100, n => `${n}px Rozha, serif`);
  c.fillText(s.title, W / 2, 210);
  c.fillStyle = t.ink; c.font = '700 44px Mukta, sans-serif';
  wrap(c, s.msg, W - 180).slice(0, 3).forEach((l, i) => c.fillText(l, W / 2, 295 + i * 62));

  if (s.biz || s.phone || s.addr || s.logo) {
    const bh = 180, y = H - bh;
    c.fillStyle = t.band; c.fillRect(0, y, W, bh);
    let left = 40;
    if (s.logo) {
      c.save(); c.beginPath(); c.arc(110, y + 90, 70, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.clip();
      const k = Math.min(120 / s.logo.width, 120 / s.logo.height);
      c.drawImage(s.logo, 110 - s.logo.width * k / 2, y + 90 - s.logo.height * k / 2, s.logo.width * k, s.logo.height * k);
      c.restore(); left = 200;
    }
    const cx = (left + W - 40) / 2, mw = W - 40 - left;
    c.fillStyle = t.bandInk; c.textAlign = 'center';
    const rows = [[s.biz, 62, 800], [s.phone, 40, 700], [s.addr, 30, 400]].filter(r => r[0]);
    let yy = y + (bh - rows.reduce((a, r) => a + r[1] * 1.15, 0)) / 2;
    for (const [text, size, weight] of rows) { fit(c, text, size, mw, n => `${weight} ${n}px Mukta, sans-serif`); yy += size * 1.15; c.fillText(text, cx, yy - size * .22); }
  }
}
