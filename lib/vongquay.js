/* Vòng quay may mắn: kiểm tra thông tin khách, bốc thăm, đếm quà.
   Dữ liệu (có thông tin cá nhân của khách) chỉ nằm trong DATA_DIR/vongquay.json, không bao giờ đưa vào code. */
'use strict';
const crypto = require('crypto');

const PRIZES = [
  { id: 'iphone', lv: 'Giải nhất', name: 'iPhone 18 Pro 256GB', short: 'iPhone 18 Pro' },
  { id: 'nhi', lv: 'Giải nhì', name: '100.000₩ tiền mặt', short: '100.000₩' },
  { id: 'noicom', lv: 'Giải ba', name: 'Nồi cơm điện', short: 'Nồi cơm' },
  { id: 'tainghe', lv: 'Giải tư', name: 'Tai nghe chống ồn', short: 'Tai nghe' },
  { id: 'kk', lv: 'Giải khuyến khích', name: 'Voucher mua hàng 50.000₩', short: 'Voucher 50K', exp: '31/01/2027' },
];
// Giải của đợt trước: không quay ra nữa, chỉ để hiện đúng quà của khách đã trúng.
// Đổi món quà thì đặt id mới và chuyển giải cũ xuống đây, đừng dùng lại id
const OLD = [
  { id: 'nhat', lv: 'Giải nhất', name: 'AirPods 4 chống ồn', short: 'AirPods 4' },
  { id: 'ba', lv: 'Giải ba', name: 'Nồi chiên không dầu', short: 'Nồi chiên' },
  { id: 'tu', lv: 'Giải tư', name: 'Nồi cơm điện', short: 'Nồi cơm' },
];
const prizeOf = id => PRIZES.concat(OLD).find(p => p.id === id);
const SIMS = ['SKT', 'KT', 'LG', 'SKT알뜰폰', 'KT알뜰폰', 'LG알뜰폰'];
const bad = (msg, field, code) => Object.assign(new Error(msg), { code: code || 400, field });

// Mặc định tắt và chưa có tỉ lệ: quán tự nhập trong trang quản trị rồi mới mở
function fresh() {
  const stock = { iphone: 1, nhi: 3, noicom: 5, tainghe: 0, kk: 300 }; // tai nghe để 0 cho tới khi quán chốt mẫu
  return { rev: 1, on: false, prizes: PRIZES.map(p => ({ id: p.id, weight: 0, stock: stock[p.id] })), log: [] };
}

// Dữ liệu lưu theo bộ giải cũ: giữ khách đã quay và tỉ lệ theo thứ hạng, lấy số lượng mới (voucher giữ nguyên), tắt để quán xem lại rồi mới mở
function upgrade(d) {
  if (PRIZES.every(p => d.prizes.some(x => x.id === p.id))) return d;
  const kk = d.prizes.find(x => x.id === 'kk');
  const prizes = fresh().prizes.map((p, i) => (p.id === 'kk' && kk ? kk : Object.assign(p, { weight: (d.prizes[i] || p).weight })));
  return Object.assign({}, d, { rev: d.rev + 1, on: false, prizes });
}

// Tình trạng từng giải. stock = tổng số phần (null = không giới hạn)
function status(d) {
  return PRIZES.map(p => {
    const c = d.prizes.find(x => x.id === p.id) || { weight: 0, stock: 0 };
    const won = d.log.filter(l => l.p === p.id).length;
    return Object.assign({}, p, { weight: c.weight, stock: c.stock, won, left: c.stock === null ? null : Math.max(0, c.stock - won) });
  });
}
const pool = d => status(d).filter(p => p.weight > 0 && p.left !== 0);
// Phần khách được thấy: không có tỉ lệ
function publicView(d) {
  return { on: d.on, open: d.on && pool(d).length > 0, prizes: status(d).map(p => ({ id: p.id, lv: p.lv, name: p.name, short: p.short, exp: p.exp, left: p.left })) };
}

// Họ tên: viết hoa, bỏ dấu, gộp khoảng trắng
const plain = v => String(v == null ? '' : v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'D').normalize('NFC')
  .toUpperCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
function cleanGuest(b, today) {
  const name = plain(b.name);
  if (!/^[A-Z][A-Z .'-]{0,39}$/.test(name)) throw bad('Họ tên chỉ gồm chữ cái không dấu, ví dụ NGUYEN VAN A.', 'nm');
  const dob = String(b.dob || ''), m = /^(\d{4})\/(\d\d)\/(\d\d)$/.exec(dob);
  const t = m && new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
  if (!m || +m[1] < 1900 || t.toISOString().slice(0, 10) !== dob.replace(/\//g, '-') || t.toISOString().slice(0, 10) > today) throw bad('Ngày sinh không hợp lệ.', 'dob');
  const phone = String(b.phone || '');
  if (!/^010-\d{4}-\d{4}$/.test(phone)) throw bad('Số điện thoại phải đúng dạng 010-xxxx-xxxx.', 'ph');
  if (!SIMS.includes(b.sim)) throw bad('Bạn chưa chọn nhà mạng.', 'sim');
  if (b.agree !== true) throw bad('Bạn cần đồng ý để tham gia quay.', 'ok');
  return { name, dob, phone, sim: b.sim };
}

// Bốc thăm. Chạy một mạch, không chờ gì ở giữa, nên hai khách quay cùng lúc không thể nhận trùng phần quà cuối
function draw(d, guest) {
  const old = d.log.find(l => l.phone === guest.phone);
  if (old) {
    // Đúng người (mạng rớt giữa chừng, lỡ tắt trang): cho xem lại mã cũ
    if (old.name === guest.name && old.dob === guest.dob) return { rec: old, again: true };
    throw bad('Số điện thoại này đã hết lượt quay.', 'ph', 409);
  }
  if (!d.on) throw bad('Vòng quay đang tạm đóng.', null, 403);
  const list = pool(d);
  if (!list.length) throw bad('Quà đã được phát hết. Cảm ơn bạn!', null, 410);
  let r = crypto.randomInt(2 ** 32) / 2 ** 32 * list.reduce((a, p) => a + p.weight, 0);
  const win = list.find(p => (r -= p.weight) < 0) || list[list.length - 1];
  const AB = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code; do { code = 'XT-' + Array.from({ length: 6 }, () => AB[crypto.randomInt(AB.length)]).join(''); } while (d.log.some(l => l.code === code));
  const now = Date.now(), rec = Object.assign({ p: win.id, code }, guest, { at: now, agreed: now, done: false });
  if (win.exp) rec.exp = win.exp; // ghi hạn dùng theo từng khách, sau này đổi hạn không ảnh hưởng khách cũ
  d.log.push(rec);
  return { rec, again: false };
}

function cleanConfig(b) {
  const prizes = PRIZES.map(p => {
    const x = (Array.isArray(b.prizes) ? b.prizes : []).find(y => y && y.id === p.id) || {};
    const weight = Number(x.weight), stock = x.stock === null ? null : Number(x.stock);
    if (typeof x.weight !== 'number' || !(weight >= 0 && weight <= 100)) throw bad('Tỉ lệ ' + p.lv.toLowerCase() + ' phải từ 0 đến 100.');
    if (stock !== null && (typeof x.stock !== 'number' || !Number.isInteger(stock) || stock < 0 || stock > 1e6)) throw bad('Số lượng ' + p.lv.toLowerCase() + ' phải là số nguyên từ 0 trở lên.');
    return { id: p.id, weight, stock };
  });
  const sum = prizes.reduce((a, p) => a + p.weight, 0);
  if ((b.on || sum > 0) && Math.abs(sum - 100) > 0.001) throw bad('Tổng tỉ lệ phải bằng 100%, hiện là ' + +sum.toFixed(3) + '%.');
  return { on: !!b.on, prizes };
}

module.exports = { OLD, prizeOf, fresh, upgrade, status, publicView, cleanGuest, draw, cleanConfig };
