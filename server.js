/* =========================================================
   Xi Trum Mobile – máy chủ trang bio + trang quản trị (#eeaa)
   Không dùng thư viện ngoài, chỉ cần Node 20+.

   Biến môi trường:
     ADMIN_USER      tên đăng nhập (mặc định: admin)
     ADMIN_PASSWORD  mật khẩu (bắt buộc, không có thì trang quản trị bị khoá)
     DATA_DIR        thư mục lưu dữ liệu (mặc định ./data, trên Coolify: /data)
     PORT            cổng (mặc định 80)
   ========================================================= */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const VQ = require('./lib/vongquay');

// ---- .env cục bộ (chỉ để chạy thử trên máy) ----
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch (e) {}

const PORT = +process.env.PORT || 80;
const PUB = path.join(__dirname, 'public');
const DATA = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'data'));
const UPLOADS = path.join(DATA, 'uploads');
const SITE_FILE = path.join(DATA, 'site.json');
const STATS_FILE = path.join(DATA, 'stats.json');
const VQ_FILE = path.join(DATA, 'vongquay.json');
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const ART = fs.readFileSync(path.join(__dirname, 'lib', 'art.js'), 'utf8');
const CATS = ['iphone', 'ipad', 'laptop', 'phukien'];

fs.mkdirSync(UPLOADS, { recursive: true });

// ---- Dữ liệu ----
function readJSON(f, fallback) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return fallback; } }
function writeJSON(f, obj) {
  const tmp = f + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 1));
  if (fs.existsSync(f)) fs.copyFileSync(f, f + '.bak');
  fs.renameSync(tmp, f);
}
let site = readJSON(SITE_FILE, null);
if (!site) { site = readJSON(path.join(__dirname, 'seed', 'site.json'), { rev: 1, settings: {}, products: [] }); writeJSON(SITE_FILE, site); }

// ---- Vòng quay may mắn ----
let vq = VQ.fresh();
if (fs.existsSync(VQ_FILE)) vq = VQ.upgrade(JSON.parse(fs.readFileSync(VQ_FILE, 'utf8'))); // file hỏng thì dừng hẳn, không ghi đè mất danh sách khách
const vqAdmin = () => ({ rev: vq.rev, on: vq.on, prizes: VQ.status(vq), old: VQ.OLD, log: vq.log });
// Ghi file xong mới đổi dữ liệu đang chạy, để lỗi ổ đĩa không làm lệch số quà
function vqSave(next) { writeJSON(VQ_FILE, next); vq = next; }
const VQ_MAX = 40, vqHits = new Map(); // tối đa 40 lần gửi mỗi giờ từ một mạng (khách ở quán dùng chung WiFi)
function vqLimited(ip) {
  const now = Date.now(); let h = vqHits.get(ip);
  if (!h || now > h.until) { if (vqHits.size > 5000) vqHits.clear(); h = { n: 0, until: now + 3600e3 }; vqHits.set(ip, h); }
  return ++h.n > VQ_MAX;
}

// Dữ liệu lưu trước khi có mục này thì lấy link mặc định; đã lưu trống nghĩa là quán muốn ẩn nút
if (site.settings && site.settings.fb_be === undefined) site.settings.fb_be = readJSON(path.join(__dirname, 'seed', 'site.json'), { settings: {} }).settings.fb_be || '';

let SECRET;
const secretFile = path.join(DATA, '.secret');
try { SECRET = fs.readFileSync(secretFile, 'utf8').trim(); } catch (e) {}
if (!SECRET) { SECRET = crypto.randomBytes(32).toString('hex'); fs.writeFileSync(secretFile, SECRET); }

// ---- Lượt xem ----
let stats = readJSON(STATS_FILE, { days: {} });
let statsDirty = false;
const seen = new Map(); // ngày -> Set(mã khách)
function kstDay(t) { return new Date((t || Date.now()) + 9 * 3600e3).toISOString().slice(0, 10); }
function hit(page, ip, ua) {
  if (/bot|crawl|spider|slurp|preview|facebookexternalhit|headless/i.test(ua || '')) return;
  const day = kstDay();
  const d = stats.days[day] || (stats.days[day] = { home: 0, catalog: 0, uniq: 0 });
  d[page] = (d[page] || 0) + 1;
  if (!seen.has(day)) { seen.clear(); seen.set(day, new Set()); }
  const key = crypto.createHash('sha1').update(day + ip + ua).digest('hex').slice(0, 16);
  const set = seen.get(day);
  if (!set.has(key)) { set.add(key); d.uniq = (d.uniq || 0) + 1; }
  statsDirty = true;
}
setInterval(() => { if (statsDirty) { statsDirty = false; try { writeJSON(STATS_FILE, stats); } catch (e) { console.error(e); } } }, 10e3).unref();
function flush() { if (statsDirty) try { writeJSON(STATS_FILE, stats); } catch (e) {} process.exit(0); }
process.on('SIGTERM', flush); process.on('SIGINT', flush);

// ---- Ghép thông tin vào trang ----
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const digits = s => String(s || '').replace(/\D/g, '');
const intl = s => { const d = digits(s); return d.startsWith('82') ? d : '82' + d.replace(/^0/, ''); };
const hhmm = s => (/^\d{1,2}:\d{2}$/.test(s || '') ? s : '');
function ampm(t) { const [h, m] = (t || '0:00').split(':').map(Number); const hh = ((h + 11) % 12) + 1; return String(hh).padStart(2, '0') + ':' + String(m).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); }
function mapQuery(a) { const parts = String(a || '').split(/\s+/); let last = -1; parts.forEach((p, i) => { if (/\d/.test(p)) last = i; }); return (last >= 0 ? parts.slice(0, last + 1) : parts).join(' '); }
const CK = '<span class="ck"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></span>';
function vars() {
  const s = site.settings || {};
  const open = hhmm(s.open) || '11:00', close = hhmm(s.close) || '22:00';
  const of = hhmm(s.online_from) || open, ot = hhmm(s.online_to) || close;
  const tik = String(s.tiktok || '').replace(/^@/, '');
  return {
    fanpage: s.fanpage || '#', tiktok: tik, tiktok_url: 'https://www.tiktok.com/@' + tik,
    hotline: s.hotline || '', hotline_tel: '+' + intl(s.hotline),
    zalo: s.zalo || '', zalo_tel: '+' + intl(s.zalo), zalo_intl: intl(s.zalo),
    addr1_name: s.addr1_name || '', addr1: s.addr1 || '', addr1_map: 'https://map.naver.com/p/search/' + encodeURIComponent(mapQuery(s.addr1)),
    addr2_name: s.addr2_name || '', addr2: s.addr2 || '', addr2_map: 'https://map.naver.com/p/search/' + encodeURIComponent(mapQuery(s.addr2)),
    open, close, online_from: of, online_to: ot,
    open_h: String(+open.split(':')[0] + +open.split(':')[1] / 60), close_h: String(+close.split(':')[0] + +close.split(':')[1] / 60),
    hours_text: ampm(open) + ' – ' + ampm(close), online_text: ampm(of) + ' – ' + ampm(ot),
  };
}
function promosHtml() {
  return (site.settings.promos || []).filter(Boolean).map(p =>
    '<li>' + CK + '<span>' + esc(p).replace(/\*(.+?)\*/g, '<em>$1</em>') + '</span></li>').join('\n      ');
}
// Nút vòng quay trên trang chính, chỉ hiện khi đang mở
function vqCta() {
  if (!VQ.publicView(vq).open) return '';
  return '<a class="cta primary vq" href="/vong-quay">' +
    '<span class="badge">Đang diễn ra</span>' +
    '<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8S7 8 7 5.2 11 3 12 8zM12 8s5 0 5-2.8S13 3 12 8z"/></svg></span>' +
    '<span class="txt"><b>Vòng quay may mắn</b><small>Quay là có quà · bấm để chơi</small></span>' +
    '<span class="arr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></span></a>';
}
// Nút Facebook Bé Xì Trum, chỉ hiện khi đã nhập link trong Cài đặt
function fbBeCta() {
  const url = (site.settings || {}).fb_be;
  if (!url) return '';
  return '<a class="cta" href="' + esc(url) + '" target="_blank" rel="noopener">' +
    '<span class="ic fbbe"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07"/></svg></span>' +
    '<span class="txt"><b>Facebook Bé Xì Trum</b><small>Bấm để nhắn tin Facebook</small></span>' +
    '<span class="arr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg></span></a>';
}
const RAW = {
  fb_be_cta: fbBeCta,
  promos_html: promosHtml,
  vq_cta: vqCta,
  vq_json: () => JSON.stringify(VQ.publicView(vq)).replace(/</g, '\\u003c'),
};
const tplCache = {};
function render(file) {
  const tpl = tplCache[file] || (tplCache[file] = fs.readFileSync(path.join(PUB, file), 'utf8'));
  const v = vars();
  return tpl.replace(/\{\{([a-z0-9_]+)\}\}/g, (m, k) => (RAW[k] ? RAW[k]() : (k in v ? esc(v[k]) : m)));
}
function productsJs() {
  const v = vars();
  const list = (site.products || []).map(p => Object.assign({}, p, { img: p.img ? p.img.replace(/^\//, '') : '' }));
  return '/* Tạo tự động từ dữ liệu quản trị */\nwindow.XT_PRODUCTS = ' + JSON.stringify(list) + ';\n' +
    'window.XT_LINKS = ' + JSON.stringify({ fanpage: v.fanpage, tiktok: v.tiktok_url, phone: 'tel:' + v.hotline_tel }) + ';\n\n' + ART;
}

// ---- Đăng nhập ----
function sign(payload) { const b = Buffer.from(JSON.stringify(payload)).toString('base64url'); return b + '.' + crypto.createHmac('sha256', SECRET).update(b).digest('base64url'); }
function verify(tok) {
  if (!tok || !ADMIN_PASSWORD) return null;
  const [b, sig] = String(tok).split('.');
  if (!b || !sig) return null;
  const good = crypto.createHmac('sha256', SECRET).update(b).digest('base64url');
  if (good.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(good), Buffer.from(sig))) return null;
  try { const p = JSON.parse(Buffer.from(b, 'base64url').toString()); return p.exp > Date.now() && p.pw === pwTag() ? p : null; } catch (e) { return null; }
}
const pwTag = () => crypto.createHash('sha256').update(ADMIN_PASSWORD + SECRET).digest('hex').slice(0, 12); // đổi mật khẩu = đăng xuất mọi nơi
function safeEq(a, b) { const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest(); return crypto.timingSafeEqual(x, y); }
const fails = new Map();
const allFails = { n: 0, until: 0 }; // chặn chung khi bị dò mật khẩu từ nhiều IP
function blocked(ip) { const f = fails.get(ip); return (f && f.n >= 5 && Date.now() < f.until) || (allFails.n >= 50 && Date.now() < allFails.until); }
function failed(ip) {
  const f = fails.get(ip) || { n: 0, until: 0 }; if (Date.now() > f.until) f.n = 0; f.n++; f.until = Date.now() + 15 * 60e3; fails.set(ip, f);
  if (Date.now() > allFails.until) allFails.n = 0; allFails.n++; allFails.until = Date.now() + 15 * 60e3;
  if (fails.size > 5000) fails.clear();
}

// ---- Tiện ích HTTP ----
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
// IP thật do proxy của Coolify (Traefik) ghi vào; không lấy phần đầu X-Forwarded-For vì khách có thể tự điền
function clientIp(req) {
  if (req.headers['x-real-ip']) return String(req.headers['x-real-ip']).trim();
  const xff = String(req.headers['x-forwarded-for'] || '').split(',').map(s => s.trim()).filter(Boolean);
  return xff.length ? xff[xff.length - 1] : String(req.socket.remoteAddress || '');
}
function send(req, res, code, body, type, extra) {
  const h = Object.assign({ 'Content-Type': type || 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' }, extra || {});
  let buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
  if (buf.length > 1024 && /text|javascript|json|svg/.test(h['Content-Type']) && /gzip/.test(req.headers['accept-encoding'] || '')) { buf = zlib.gzipSync(buf); h['Content-Encoding'] = 'gzip'; h['Vary'] = 'Accept-Encoding'; }
  h['Content-Length'] = buf.length;
  res.writeHead(code, h); res.end(req.method === 'HEAD' ? undefined : buf);
}
const json = (req, res, code, obj) => send(req, res, code, JSON.stringify(obj), 'application/json; charset=utf-8', { 'Cache-Control': 'no-store' });
function readBody(req, limit) {
  return new Promise((ok, bad) => {
    const chunks = []; let n = 0;
    req.on('data', c => { n += c.length; if (n > limit) { bad(Object.assign(new Error('too large'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => ok(Buffer.concat(chunks))); req.on('error', bad);
  });
}
async function bodyJSON(req, limit) { const b = await readBody(req, limit || 256e3); try { return JSON.parse(b.toString('utf8') || '{}'); } catch (e) { throw Object.assign(new Error('bad json'), { code: 400 }); } }
function serveFile(req, res, file, cache) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(req, res, 404, 'Không tìm thấy');
    const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const etag = '"' + st.size.toString(36) + '-' + st.mtimeMs.toString(36) + '"';
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, { ETag: etag }); return res.end(); }
    if (/text|javascript|svg/.test(type)) return send(req, res, 200, fs.readFileSync(file), type, { 'Cache-Control': cache, ETag: etag });
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Cache-Control': cache, ETag: etag, 'X-Content-Type-Options': 'nosniff' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}
function inside(base, p) { const f = path.resolve(base, '.' + path.posix.normalize('/' + p)); return f.startsWith(base + path.sep) ? f : null; }

// ---- Kiểm tra dữ liệu gửi lên ----
const str = (v, max) => String(v == null ? '' : v).slice(0, max || 300).trim();
function cleanProduct(p) {
  return {
    id: /^[a-z0-9]{4,24}$/i.test(p.id || '') ? p.id : 'p' + crypto.randomBytes(5).toString('hex'),
    cat: CATS.includes(p.cat) ? p.cat : 'iphone',
    name: str(p.name, 120), spec: str(p.spec, 200), note: str(p.note, 300), price: str(p.price, 40), tag: str(p.tag, 24),
    color: /^#[0-9a-f]{3,8}$/i.test(p.color || '') ? p.color : '',
    img: /^\/(uploads|assets)\/[\w\-./]+\.(webp|jpe?g|png)$/i.test(p.img || '') && !String(p.img).includes('..') ? p.img : '',
    featured: !!p.featured,
  };
}
const SETTING_KEYS = ['shop_name', 'hotline', 'zalo', 'fanpage', 'fb_be', 'tiktok', 'addr1_name', 'addr1', 'addr2_name', 'addr2', 'open', 'close', 'online_from', 'online_to'];
function cleanSettings(s) {
  const out = Object.assign({}, site.settings);
  for (const k of SETTING_KEYS) if (k in s) out[k] = str(s[k], 300);
  for (const k of ['open', 'close', 'online_from', 'online_to']) if (out[k] && !hhmm(out[k])) throw Object.assign(new Error('Giờ phải có dạng 11:00'), { code: 400 });
  if (out.fanpage && !/^https:\/\//.test(out.fanpage)) throw Object.assign(new Error('Link Fanpage phải bắt đầu bằng https://'), { code: 400 });
  if (out.fb_be && !/^https:\/\/([\w-]+\.)*(facebook\.com|fb\.com|m\.me)\/\S+$/i.test(out.fb_be)) throw Object.assign(new Error('Link Facebook Bé Xì Trum phải có dạng https://www.facebook.com/...'), { code: 400 });
  if (Array.isArray(s.promos)) out.promos = s.promos.map(x => str(x, 200)).filter(Boolean).slice(0, 20);
  return out;
}
function save() { site.rev = (site.rev || 0) + 1; writeJSON(SITE_FILE, site); }
function statsSummary() {
  const days = []; const now = Date.now();
  for (let i = 29; i >= 0; i--) { const d = kstDay(now - i * 864e5); const v = stats.days[d] || {}; days.push({ day: d, home: v.home || 0, catalog: v.catalog || 0, uniq: v.uniq || 0 }); }
  const sum = (arr, k) => arr.reduce((a, x) => a + x[k], 0);
  let total = 0, totalUniq = 0; for (const v of Object.values(stats.days)) { total += (v.home || 0) + (v.catalog || 0); totalUniq += v.uniq || 0; }
  return { days, today: days[29], last7: { views: sum(days.slice(-7), 'home') + sum(days.slice(-7), 'catalog'), uniq: sum(days.slice(-7), 'uniq') }, last30: { views: sum(days, 'home') + sum(days, 'catalog'), uniq: sum(days, 'uniq') }, total, totalUniq };
}

// ---- Định tuyến ----
async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = decodeURIComponent(url.pathname);
  const ip = clientIp(req);

  if (p === '/' || p === '/index.html') return send(req, res, 200, render('index.html'), TYPES['.html'], { 'Cache-Control': 'no-cache' });
  if (p === '/catalog.html' || p === '/catalog') return send(req, res, 200, render('catalog.html'), TYPES['.html'], { 'Cache-Control': 'no-cache' });
  if (p === '/vong-quay' || p === '/vong-quay.html') return send(req, res, 200, render('vong-quay.html'), TYPES['.html'], { 'Cache-Control': 'no-cache' });
  if (p === '/products.js') return send(req, res, 200, productsJs(), TYPES['.js'], { 'Cache-Control': 'no-cache' });
  if (p === '/healthz') return send(req, res, 200, 'ok');

  if (p === '/api/hit' && req.method === 'POST') {
    try { const b = await bodyJSON(req, 2000); hit(b.p === 'catalog' ? 'catalog' : 'home', ip, req.headers['user-agent']); } catch (e) {}
    res.writeHead(204); return res.end();
  }
  if (p === '/api/vong-quay' && req.method === 'POST') {
    if (vqLimited(ip)) return json(req, res, 429, { error: 'Mạng này gửi quá nhiều lượt. Bạn thử lại sau nhé.' });
    const b = await bodyJSON(req, 4000);
    try {
      const next = Object.assign({}, vq, { log: vq.log.slice() });
      const { rec, again } = VQ.draw(next, VQ.cleanGuest(b || {}, kstDay()));
      if (!again) vqSave(next);
      return json(req, res, 200, { prize: rec.p, won: VQ.prizeOf(rec.p), exp: rec.exp, code: rec.code, name: rec.name, phone: rec.phone, again, view: VQ.publicView(vq) });
    } catch (e) { if (!(e.code >= 400)) throw e; return json(req, res, e.code, { error: e.message, field: e.field }); }
  }
  if (p === '/api/login' && req.method === 'POST') {
    if (!ADMIN_PASSWORD) return json(req, res, 503, { error: 'Chưa cài mật khẩu quản trị (ADMIN_PASSWORD) trên máy chủ.' });
    if (blocked(ip)) return json(req, res, 429, { error: 'Sai quá nhiều lần. Thử lại sau 15 phút.' });
    const b = await bodyJSON(req, 4000);
    const ok = safeEq(b.user || '', ADMIN_USER) & safeEq(b.pass || '', ADMIN_PASSWORD);
    if (!ok) { failed(ip); await new Promise(r => setTimeout(r, 600)); return json(req, res, 401, { error: 'Sai tên đăng nhập hoặc mật khẩu.' }); }
    fails.delete(ip);
    return json(req, res, 200, { token: sign({ u: ADMIN_USER, exp: Date.now() + 30 * 864e5, pw: pwTag() }), user: ADMIN_USER });
  }
  if (p.startsWith('/api/admin/')) {
    const tok = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!verify(tok)) return json(req, res, 401, { error: 'Phiên đăng nhập đã hết, vui lòng đăng nhập lại.' });
    const r = p.slice('/api/admin/'.length);
    if (r === 'data' && req.method === 'GET') return json(req, res, 200, site);
    if (r === 'stats' && req.method === 'GET') return json(req, res, 200, statsSummary());
    if (r === 'products' && req.method === 'PUT') {
      const b = await bodyJSON(req, 1e6);
      if (b.rev !== site.rev) return json(req, res, 409, { error: 'Dữ liệu vừa được sửa ở nơi khác. Tải lại để xem bản mới nhất.', site });
      if (!Array.isArray(b.products) || b.products.length > 500) return json(req, res, 400, { error: 'Danh sách không hợp lệ' });
      site.products = b.products.map(cleanProduct).filter(x => x.name);
      save(); return json(req, res, 200, site);
    }
    if (r === 'settings' && req.method === 'PUT') {
      const b = await bodyJSON(req, 1e5);
      if (b.rev !== site.rev) return json(req, res, 409, { error: 'Dữ liệu vừa được sửa ở nơi khác. Tải lại để xem bản mới nhất.', site });
      site.settings = cleanSettings(b.settings || {});
      save(); return json(req, res, 200, site);
    }
    if (r === 'vong-quay' && req.method === 'GET') return json(req, res, 200, vqAdmin());
    if (r === 'vong-quay' && req.method === 'PUT') {
      const b = await bodyJSON(req, 1e4);
      if (b.rev !== vq.rev) return json(req, res, 409, { error: 'Cài đặt vừa được sửa ở nơi khác. Tải lại để xem bản mới nhất.' });
      vqSave(Object.assign({}, vq, VQ.cleanConfig(b), { rev: vq.rev + 1 })); return json(req, res, 200, vqAdmin());
    }
    if (r === 'vong-quay/khach' && req.method === 'PUT') { // đánh dấu đã trao quà
      const b = await bodyJSON(req, 1000);
      if (!vq.log.some(l => l.code === b.code)) return json(req, res, 404, { error: 'Không tìm thấy mã này' });
      vqSave(Object.assign({}, vq, { log: vq.log.map(l => (l.code === b.code ? Object.assign({}, l, { done: !!b.done }) : l)) })); return json(req, res, 200, vqAdmin());
    }
    if (r === 'vong-quay/xoa' && req.method === 'POST') { // xoá một lượt (code) hoặc tất cả (all)
      const b = await bodyJSON(req, 1000);
      if (b.all !== true && !vq.log.some(l => l.code === b.code)) return json(req, res, 404, { error: 'Không tìm thấy mã này' });
      vqSave(Object.assign({}, vq, { log: b.all === true ? [] : vq.log.filter(l => l.code !== b.code) }));
      try { fs.rmSync(VQ_FILE + '.bak', { force: true }); } catch (e) {} // đã xoá thông tin khách thì không giữ bản sao
      return json(req, res, 200, vqAdmin());
    }
    if (r === 'upload' && req.method === 'POST') {
      const buf = await readBody(req, 6e6);
      let ext = null;
      if (buf[0] === 0xff && buf[1] === 0xd8) ext = 'jpg';
      else if (buf.slice(0, 4).toString('hex') === '89504e47') ext = 'png';
      else if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') ext = 'webp';
      if (!ext) return json(req, res, 400, { error: 'Chỉ nhận ảnh JPG, PNG hoặc WebP.' });
      const name = Date.now().toString(36) + crypto.randomBytes(4).toString('hex') + '.' + ext;
      fs.writeFileSync(path.join(UPLOADS, name), buf);
      return json(req, res, 200, { url: '/uploads/' + name });
    }
    return json(req, res, 404, { error: 'Không có chức năng này' });
  }
  if (p.startsWith('/uploads/')) { const f = inside(UPLOADS, p.slice(8)); return f ? serveFile(req, res, f, 'public, max-age=31536000, immutable') : send(req, res, 404, 'Không tìm thấy'); }
  if (p.startsWith('/api/')) return json(req, res, 404, { error: 'Không tìm thấy' });

  const f = inside(PUB, p);
  if (!f) return send(req, res, 404, 'Không tìm thấy');
  const isImg = /\.(webp|jpe?g|png|svg|ico|mp4|woff2)$/i.test(f);
  return serveFile(req, res, f, isImg ? 'public, max-age=2592000' : 'no-cache');
}

http.createServer((req, res) => {
  handle(req, res).catch(e => { if (!res.headersSent) json(req, res, e.code >= 400 && e.code < 600 ? e.code : 500, { error: e.code ? e.message : 'Lỗi máy chủ' }); if (!e.code) console.error(e); });
}).listen(PORT, () => console.log('Xi Trum Mobile chạy ở cổng ' + PORT + (ADMIN_PASSWORD ? '' : ' (CHƯA có ADMIN_PASSWORD: trang quản trị bị khoá)')));
