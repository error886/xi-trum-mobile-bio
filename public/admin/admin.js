/* Trang quản trị Xi Trum Mobile – chỉ tải khi mở #eeaa */
(function () {
  'use strict';
  var HASH = '#eeaa', TOKEN_KEY = 'xt_admin_token';
  var CATS = [['iphone', 'iPhone'], ['ipad', 'iPad'], ['laptop', 'Laptop'], ['phukien', 'Phụ kiện']];
  var CAT_NAME = {}; CATS.forEach(function (c) { CAT_NAME[c[0]] = c[1]; });
  try { localStorage.setItem('xt_admin_seen', '1'); } catch (e) {}

  var css = "" +
    ".xa{position:fixed;inset:0;z-index:100;background:#F3F6FC;color:#0B1B36;font-family:'Be Vietnam Pro',system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;font-size:15px;line-height:1.45}" +
    ".xa *{box-sizing:border-box}.xa button,.xa input,.xa select,.xa textarea{font-family:inherit;font-size:15px}" +
    ".xa-top{flex:none;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:#00214A;color:#fff}" +
    ".xa-top img{width:34px;height:34px;border-radius:50%;background:#fff;padding:3px}.xa-top b{flex:1;font-size:16px;font-weight:800;line-height:1.2}.xa-top small{display:block;font-size:11.5px;font-weight:500;color:#AFC0E3}" +
    ".xa-ib{border:0;background:rgba(255,255,255,.12);color:#fff;border-radius:10px;padding:8px 11px;font-weight:700;font-size:13px;cursor:pointer}" +
    ".xa-main{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 14px 90px}.xa-in{max-width:640px;margin:0 auto}" +
    ".xa-nav{position:fixed;left:0;right:0;bottom:0;display:flex;background:#fff;border-top:1px solid #E2E8F3;padding-bottom:env(safe-area-inset-bottom);z-index:2}" +
    ".xa-nav button{flex:1;border:0;background:none;padding:9px 4px 8px;color:#5A6A85;font-size:12px;font-weight:700;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer}" +
    ".xa-nav svg{width:22px;height:22px}.xa-nav button.on{color:#E41E26}" +
    ".xa h2{font-size:19px;font-weight:900;color:#00214A;margin:4px 0 12px}" +
    ".xa-card{background:#fff;border:1px solid #E2E8F3;border-radius:16px;padding:14px;margin-bottom:12px}" +
    ".xa-kpis{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}.xa-kpi{background:#fff;border:1px solid #E2E8F3;border-radius:16px;padding:12px 14px}" +
    ".xa-kpi small{display:block;font-size:12px;font-weight:700;color:#5A6A85;text-transform:uppercase;letter-spacing:.3px}.xa-kpi b{display:block;font-size:26px;font-weight:900;color:#00214A;line-height:1.2}.xa-kpi span{font-size:12px;color:#5A6A85}" +
    ".xa-kpi.hl{background:#00214A;border-color:#00214A}.xa-kpi.hl b,.xa-kpi.hl small,.xa-kpi.hl span{color:#fff}" +
    ".xa-chart{display:flex;align-items:flex-end;gap:3px;height:140px;padding-top:8px}.xa-bar{flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%;position:relative;min-width:0}" +
    ".xa-bar i{display:block;background:#1E50E6;border-radius:3px 3px 0 0}.xa-bar i.c{background:#E41E26;border-radius:0}.xa-bar em{position:absolute;bottom:-18px;left:50%;transform:translateX(-50%);font-size:9.5px;font-style:normal;color:#5A6A85;white-space:nowrap}" +
    ".xa-legend{display:flex;gap:14px;font-size:12px;color:#5A6A85;margin-top:26px}.xa-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}" +
    ".xa-tbl{width:100%;border-collapse:collapse;font-size:13.5px}.xa-tbl td,.xa-tbl th{padding:7px 4px;border-bottom:1px solid #EEF2F8;text-align:right}.xa-tbl th{color:#5A6A85;font-size:12px}.xa-tbl td:first-child,.xa-tbl th:first-child{text-align:left}" +
    ".xa-tools{display:flex;gap:8px;margin-bottom:10px}.xa-tools input{flex:1;min-width:0}" +
    ".xa-chips{display:flex;gap:6px;overflow-x:auto;margin:0 -14px 12px;padding:0 14px;scrollbar-width:none}.xa-chips::-webkit-scrollbar{display:none}" +
    ".xa-chip{flex:none;border:1.5px solid #E2E8F3;background:#fff;border-radius:999px;padding:6px 12px;font-weight:700;font-size:13px;color:#00214A;cursor:pointer}.xa-chip.on{background:#00214A;border-color:#00214A;color:#fff}" +
    ".xa-item{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #E2E8F3;border-radius:14px;padding:9px;margin-bottom:8px;cursor:pointer}" +
    ".xa-thumb{flex:none;width:58px;height:58px;border-radius:10px;background:#EEF3FF;overflow:hidden;display:grid;place-items:center}.xa-thumb img{width:100%;height:100%;object-fit:cover}.xa-thumb svg{width:80%;height:80%}" +
    ".xa-item .t{flex:1;min-width:0}.xa-item b{display:block;font-size:14.5px;font-weight:800;color:#00214A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.xa-item small{display:block;font-size:12.5px;color:#5A6A85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".xa-tag{display:inline-block;font-size:10.5px;font-weight:800;color:#fff;background:#E41E26;border-radius:999px;padding:1px 7px;margin-right:4px;vertical-align:1px}.xa-star{color:#F5A400;font-size:16px}" +
    ".xa-mv{display:flex;flex-direction:column;gap:4px}.xa-mv button{border:0;background:#F3F6FC;border-radius:8px;width:30px;height:26px;font-size:12px;cursor:pointer;color:#00214A}" +
    ".xa label.f{display:block;margin-bottom:11px}.xa label.f>span{display:block;font-size:12.5px;font-weight:700;color:#5A6A85;margin-bottom:4px}" +
    ".xa input[type=text],.xa input[type=password],.xa input[type=search],.xa input[type=time],.xa select,.xa textarea{width:100%;border:1.5px solid #D6DEEC;border-radius:12px;padding:11px 12px;background:#fff;color:#0B1B36;outline:none;-webkit-appearance:none;appearance:none}" +
    ".xa textarea{min-height:120px;resize:vertical}.xa input:focus,.xa select:focus,.xa textarea:focus{border-color:#1E50E6}" +
    ".xa .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
    ".xa-btn{display:block;width:100%;border:0;border-radius:13px;padding:13px;font-weight:800;cursor:pointer;background:#E41E26;color:#fff}.xa-btn.sec{background:#fff;color:#00214A;border:1.5px solid #00214A}.xa-btn.del{background:#fff;color:#E41E26;border:1.5px solid #F5B5B8}.xa-btn:disabled{opacity:.6}" +
    ".xa-add{border:0;background:#E41E26;color:#fff;border-radius:12px;padding:0 14px;font-weight:800;cursor:pointer;white-space:nowrap}" +
    ".xa-sheet{position:fixed;inset:0;z-index:3;background:rgba(0,14,34,.6);display:flex;align-items:flex-end;justify-content:center}" +
    ".xa-sb{width:100%;max-width:640px;max-height:92vh;overflow-y:auto;background:#F3F6FC;border-radius:20px 20px 0 0;padding:16px 14px calc(16px + env(safe-area-inset-bottom))}" +
    ".xa-sh{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.xa-sh b{font-size:17px;font-weight:900;color:#00214A}.xa-x{border:0;background:#fff;width:36px;height:36px;border-radius:50%;font-size:20px;font-weight:700;cursor:pointer;color:#00214A}" +
    ".xa-photo{display:flex;gap:12px;align-items:center}.xa-photo .xa-thumb{width:96px;height:96px;border-radius:14px}.xa-photo .b{flex:1;display:grid;gap:8px}" +
    ".xa-pick{position:relative;overflow:hidden;display:block;text-align:center;border:1.5px dashed #1E50E6;color:#1E50E6;border-radius:12px;padding:10px;font-weight:800;font-size:14px;cursor:pointer;background:#fff}.xa-pick input{position:absolute;inset:0;opacity:0;cursor:pointer}" +
    ".xa-tg{display:flex;align-items:center;justify-content:space-between;background:#fff;border:1.5px solid #D6DEEC;border-radius:12px;padding:10px 12px;margin-bottom:11px;font-weight:700}" +
    ".xa-sw{position:relative;width:46px;height:28px;flex:none}.xa-sw input{opacity:0;width:0;height:0}.xa-sw i{position:absolute;inset:0;background:#CBD5E4;border-radius:99px;transition:.2s}.xa-sw i:before{content:'';position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:.2s}.xa-sw input:checked+i{background:#16A34A}.xa-sw input:checked+i:before{transform:translateX(18px)}" +
    ".xa-hint{font-size:12.5px;color:#5A6A85;margin:-4px 0 12px}" +
    ".xa-login{flex:1;display:flex;align-items:center;justify-content:center;padding:24px;background:radial-gradient(circle at 50% 30%,#0A3A80 0%,#00214A 65%)}" +
    ".xa-lb{width:100%;max-width:360px;background:#fff;border-radius:22px;padding:24px 20px;box-shadow:0 20px 50px rgba(0,0,0,.35)}.xa-lb img{display:block;width:76px;height:76px;margin:-62px auto 10px;border-radius:50%;background:#fff;padding:6px;box-shadow:0 0 0 4px #E41E26}" +
    ".xa-lb h3{text-align:center;font-size:19px;font-weight:900;color:#00214A;margin:0}.xa-lb p{text-align:center;font-size:13px;color:#5A6A85;margin:2px 0 16px}" +
    ".xa-err{background:#FFF1F1;color:#C0151C;border-radius:10px;padding:9px 12px;font-size:13.5px;font-weight:600;margin-bottom:11px}" +
    ".xa-toast{position:fixed;left:50%;bottom:calc(80px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#00214A;color:#fff;font-weight:700;font-size:14px;padding:10px 16px;border-radius:999px;z-index:5;box-shadow:0 8px 20px rgba(0,0,0,.25);white-space:nowrap}" +
    ".xa .xa-odds td{padding:6px 4px}.xa .xa-odds input{width:78px;padding:9px 8px;text-align:right}.xa .xa-odds small{display:block;font-size:12px;color:#5A6A85;font-weight:500}.xa-odds b{color:#00214A}" +
    ".xa-sum{display:flex;justify-content:space-between;font-weight:800;color:#16A34A;padding:10px 4px 12px}.xa-sum.bad{color:#C0151C}" +
    ".xa-g{background:#fff;border:1px solid #E2E8F3;border-radius:14px;padding:11px 12px;margin-bottom:8px}.xa-g.done{opacity:.62}.xa-g b{font-size:15px;color:#00214A;overflow-wrap:anywhere}.xa-g small{display:block;font-size:13px;color:#5A6A85;margin-top:2px}" +
    ".xa-g .r{display:flex;align-items:center;gap:10px;margin-top:8px}.xa-g label{flex:1;display:flex;align-items:center;gap:8px;font-weight:700;font-size:14px;min-height:40px;cursor:pointer}.xa-g input{width:22px;height:22px;accent-color:#16A34A}.xa-g button{border:0;background:none;color:#C0151C;font-weight:700;font-size:13.5px;padding:10px 6px;cursor:pointer}" +
    ".xa-empty{text-align:center;color:#5A6A85;padding:30px 10px}";

  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var root = document.createElement('div'); root.className = 'xa'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Trang quản trị');

  var S = { token: null, site: null, tab: 'dash', cat: 'all', q: '' };
  try { S.token = localStorage.getItem(TOKEN_KEY); } catch (e) {}

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function h(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function toast(msg) { var t = h('<div class="xa-toast">' + esc(msg) + '</div>'); root.appendChild(t); setTimeout(function () { t.remove(); }, 2200); }
  function img(src) { return src ? (src.charAt(0) === '/' ? src : '/' + src) : ''; }
  function art(p) { return p.img ? '<img src="' + esc(img(p.img)) + '" alt="">' : (window.XT_ART ? window.XT_ART(p.cat, p.color) : ''); }

  function api(method, url, body, raw) {
    var opt = { method: method, headers: {} };
    if (S.token) opt.headers.Authorization = 'Bearer ' + S.token;
    if (body !== undefined) { if (raw) { opt.body = body; opt.headers['Content-Type'] = 'application/octet-stream'; } else { opt.body = JSON.stringify(body); opt.headers['Content-Type'] = 'application/json'; } }
    return fetch(url, opt).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.status === 401 && url !== '/api/login') { logout(true); throw new Error(d.error || 'Hết phiên đăng nhập'); }
        if (r.status === 409 && d.site) { S.site = d.site; }
        if (!r.ok) throw new Error(d.error || 'Có lỗi xảy ra (' + r.status + ')');
        return d;
      });
    });
  }

  // ---------- Khung ----------
  var ICON = {
    dash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    prod: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/></svg>',
    spin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7"/></svg>',
    set: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'
  };
  function shell() {
    root.innerHTML = '<div class="xa-top"><img src="/assets/logo.webp" alt=""><b>Quản trị Xi Trum Mobile<small>Đăng nhập: ' + esc(S.user || 'admin') + '</small></b>' +
      '<button class="xa-ib" data-a="view">Xem trang</button><button class="xa-ib" data-a="out">Thoát</button></div>' +
      '<div class="xa-main"><div class="xa-in" id="xaBody"></div></div>' +
      '<nav class="xa-nav">' + [['dash', 'Tổng quan'], ['prod', 'Sản phẩm'], ['spin', 'Vòng quay'], ['set', 'Cài đặt']].map(function (t) {
        return '<button data-tab="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '">' + ICON[t[0]] + t[1] + '</button>'; }).join('') + '</nav>';
    root.querySelector('[data-a=view]').onclick = function () { close(); };
    root.querySelector('[data-a=out]').onclick = function () { logout(); };
    [].forEach.call(root.querySelectorAll('[data-tab]'), function (b) { b.onclick = function () { S.tab = b.dataset.tab; shell(); }; });
    var body = root.querySelector('#xaBody');
    if (S.tab === 'dash') dash(body); else if (S.tab === 'prod') prods(body); else if (S.tab === 'spin') spin(body); else settings(body);
  }

  // ---------- Đăng nhập ----------
  function login(msg) {
    root.innerHTML = '<div class="xa-login"><form class="xa-lb" autocomplete="on"><img src="/assets/logo.webp" alt="">' +
      '<h3>Quản trị Xi Trum Mobile</h3><p>Đăng nhập để sửa sản phẩm và thông tin quán</p>' + (msg ? '<div class="xa-err">' + esc(msg) + '</div>' : '') +
      '<label class="f"><span>Tên đăng nhập</span><input type="text" name="username" autocomplete="username" autocapitalize="none" required value="admin"></label>' +
      '<label class="f"><span>Mật khẩu</span><input type="password" name="password" autocomplete="current-password" required></label>' +
      '<button class="xa-btn" type="submit">Đăng nhập</button><button class="xa-btn sec" type="button" style="margin-top:8px">Về trang chính</button></form></div>';
    var f = root.querySelector('form');
    f.querySelector('.sec').onclick = close;
    f.onsubmit = function (e) {
      e.preventDefault(); var b = f.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Đang đăng nhập…';
      api('POST', '/api/login', { user: f.username.value.trim(), pass: f.password.value }).then(function (d) {
        S.token = d.token; S.user = d.user; try { localStorage.setItem(TOKEN_KEY, d.token); } catch (e) {}
        load();
      }).catch(function (err) { login(err.message); });
    };
    setTimeout(function () { try { f.password.focus(); } catch (e) {} }, 50);
  }
  function logout(expired) { S.token = null; S.site = null; try { localStorage.removeItem(TOKEN_KEY); } catch (e) {} login(expired ? 'Phiên đăng nhập đã hết, vui lòng đăng nhập lại.' : ''); }
  function load() {
    root.innerHTML = '<div class="xa-login"><div style="color:#fff;font-weight:700">Đang tải…</div></div>';
    api('GET', '/api/admin/data').then(function (d) { S.site = d; shell(); }).catch(function (e) { if (S.token) login(e.message); });
  }

  // ---------- Tổng quan ----------
  function dash(el) {
    el.innerHTML = '<h2>Lượt xem trang bio</h2><div class="xa-empty">Đang tải số liệu…</div>';
    api('GET', '/api/admin/stats').then(function (s) {
      var n = function (x) { return Number(x || 0).toLocaleString('vi-VN'); };
      var days = s.days.slice(-14), max = Math.max.apply(null, days.map(function (d) { return d.home + d.catalog; }).concat([1]));
      el.innerHTML = '<h2>Lượt xem trang bio</h2>' +
        '<div class="xa-kpis"><div class="xa-kpi hl"><small>Hôm nay</small><b>' + n(s.today.home + s.today.catalog) + '</b><span>' + n(s.today.uniq) + ' người xem</span></div>' +
        '<div class="xa-kpi"><small>7 ngày</small><b>' + n(s.last7.views) + '</b><span>' + n(s.last7.uniq) + ' người xem</span></div>' +
        '<div class="xa-kpi"><small>30 ngày</small><b>' + n(s.last30.views) + '</b><span>' + n(s.last30.uniq) + ' người xem</span></div>' +
        '<div class="xa-kpi"><small>Tổng cộng</small><b>' + n(s.total) + '</b><span>từ khi bắt đầu đếm</span></div></div>' +
        '<div class="xa-card"><b style="color:#00214A">14 ngày gần nhất</b><div class="xa-chart">' + days.map(function (d) {
          var hh = d.home / max * 100, cc = d.catalog / max * 100;
          return '<div class="xa-bar" title="' + d.day + ': ' + d.home + ' trang chính, ' + d.catalog + ' catalog"><i class="c" style="height:' + cc + '%"></i><i style="height:' + hh + '%"></i><em>' + d.day.slice(8) + '</em></div>';
        }).join('') + '</div><div class="xa-legend"><span><i style="background:#1E50E6"></i>Trang chính</span><span><i style="background:#E41E26"></i>Catalog</span></div></div>' +
        '<div class="xa-card"><table class="xa-tbl"><tr><th>Ngày</th><th>Trang chính</th><th>Catalog</th><th>Người xem</th></tr>' +
        s.days.slice(-7).reverse().map(function (d) { return '<tr><td>' + d.day.slice(8) + '/' + d.day.slice(5, 7) + '</td><td>' + n(d.home) + '</td><td>' + n(d.catalog) + '</td><td>' + n(d.uniq) + '</td></tr>'; }).join('') + '</table></div>' +
        '<p class="xa-hint">Mỗi lần mở trang tính 1 lượt xem. "Người xem" đếm mỗi người 1 lần trong ngày. Lượt xem của chính bạn trên máy đã đăng nhập không được tính.</p>';
    }).catch(function (e) { el.innerHTML = '<div class="xa-err">' + esc(e.message) + '</div>'; });
  }

  // ---------- Sản phẩm ----------
  function prods(el) {
    var list = S.site.products;
    var shown = list.filter(function (p) { return (S.cat === 'all' || p.cat === S.cat) && (!S.q || (p.name + ' ' + p.spec).toLowerCase().indexOf(S.q.toLowerCase()) >= 0); });
    el.innerHTML = '<h2>Sản phẩm (' + list.length + ')</h2>' +
      '<div class="xa-tools"><input type="search" placeholder="Tìm máy…" value="' + esc(S.q) + '"><button class="xa-add">+ Thêm máy</button></div>' +
      '<div class="xa-chips">' + [['all', 'Tất cả']].concat(CATS).map(function (c) {
        var cnt = c[0] === 'all' ? list.length : list.filter(function (p) { return p.cat === c[0]; }).length;
        return '<button class="xa-chip' + (S.cat === c[0] ? ' on' : '') + '" data-c="' + c[0] + '">' + c[1] + ' ' + cnt + '</button>'; }).join('') + '</div>' +
      '<div id="xaList">' + (shown.length ? shown.map(function (p) {
        return '<div class="xa-item" data-id="' + esc(p.id) + '"><div class="xa-thumb">' + art(p) + '</div><div class="t"><b>' + (p.featured ? '<span class="xa-star">★</span> ' : '') + esc(p.name) + '</b>' +
          '<small>' + (p.tag ? '<span class="xa-tag">' + esc(p.tag) + '</span>' : '') + esc(CAT_NAME[p.cat] || p.cat) + ' · ' + esc(p.price || 'Inbox báo giá') + '</small><small>' + esc(p.spec) + '</small></div>' +
          '<div class="xa-mv"><button data-mv="-1" aria-label="Lên">▲</button><button data-mv="1" aria-label="Xuống">▼</button></div></div>';
      }).join('') : '<div class="xa-empty">Không có máy nào.</div>') + '</div>' +
      '<p class="xa-hint">★ = hiện ở mục "Hàng mới về" trên trang chính. Dùng ▲▼ để đổi thứ tự hiển thị.</p>';
    var q = el.querySelector('input[type=search]');
    q.oninput = function () { S.q = q.value; var pos = q.selectionStart; prods(el); var nq = el.querySelector('input[type=search]'); nq.focus(); try { nq.setSelectionRange(pos, pos); } catch (e) {} };
    el.querySelector('.xa-add').onclick = function () { edit(null); };
    [].forEach.call(el.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { S.cat = b.dataset.c; prods(el); }; });
    [].forEach.call(el.querySelectorAll('.xa-item'), function (it) {
      it.onclick = function (e) {
        var mv = e.target.closest('[data-mv]');
        if (mv) { e.stopPropagation(); move(it.dataset.id, +mv.dataset.mv, el); return; }
        edit(list.filter(function (p) { return p.id === it.dataset.id; })[0]);
      };
    });
  }
  function saveProducts(products, msg) {
    return api('PUT', '/api/admin/products', { rev: S.site.rev, products: products }).then(function (d) { S.site = d; toast(msg || 'Đã lưu'); shell(); })
      .catch(function (e) { toast(e.message); shell(); throw e; });
  }
  function move(id, dir, el) {
    var list = S.site.products.slice(), i = list.findIndex(function (p) { return p.id === id; });
    // đổi chỗ với máy kế bên trong cùng danh sách đang lọc
    var j = i + dir; while (j >= 0 && j < list.length && S.cat !== 'all' && list[j].cat !== S.cat) j += dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    var t = list[i]; list[i] = list[j]; list[j] = t;
    saveProducts(list, 'Đã đổi thứ tự');
  }

  function edit(p) {
    var isNew = !p; p = p ? JSON.parse(JSON.stringify(p)) : { cat: S.cat !== 'all' ? S.cat : 'iphone', name: '', spec: '', note: '', price: '', tag: '', color: '', img: '', featured: false };
    var sh = h('<div class="xa-sheet"><div class="xa-sb"><div class="xa-sh"><b>' + (isNew ? 'Thêm máy mới' : 'Sửa máy') + '</b><button class="xa-x" type="button" aria-label="Đóng">×</button></div>' +
      '<form>' +
      '<label class="f"><span>Ảnh máy</span><div class="xa-photo"><div class="xa-thumb" id="xaPv">' + art(p) + '</div><div class="b">' +
        '<label class="xa-pick">📷 Chụp / chọn ảnh<input type="file" accept="image/*"></label>' +
        '<button type="button" class="xa-btn sec" data-a="rmimg" style="padding:9px">Bỏ ảnh</button></div></div></label>' +
      '<label class="f"><span>Tên máy *</span><input type="text" name="name" required maxlength="120" placeholder="VD: iPhone 15 Pro 128GB – Titan tự nhiên" value="' + esc(p.name) + '"></label>' +
      '<div class="row2"><label class="f"><span>Danh mục</span><select name="cat">' + CATS.map(function (c) { return '<option value="' + c[0] + '"' + (p.cat === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></label>' +
      '<label class="f"><span>Giá</span><input type="text" name="price" maxlength="40" placeholder="Bỏ trống = Inbox báo giá" value="' + esc(p.price) + '"></label></div>' +
      '<label class="f"><span>Thông số</span><input type="text" name="spec" maxlength="200" placeholder="VD: Pin 100% · Sạc 21 lần" value="' + esc(p.spec) + '"></label>' +
      '<label class="f"><span>Ghi chú</span><input type="text" name="note" maxlength="300" placeholder="VD: Còn bảo hành hãng 1 năm" value="' + esc(p.note) + '"></label>' +
      '<label class="f"><span>Nhãn (góc ảnh)</span><input type="text" name="tag" maxlength="24" placeholder="VD: Hot, Siêu lướt, Mới về" value="' + esc(p.tag) + '"></label>' +
      '<div class="xa-tg">Hiện ở "Hàng mới về"<label class="xa-sw"><input type="checkbox" name="featured"' + (p.featured ? ' checked' : '') + '><i></i></label></div>' +
      '<button class="xa-btn" type="submit">' + (isNew ? 'Thêm máy' : 'Lưu thay đổi') + '</button>' +
      (isNew ? '' : '<button class="xa-btn del" type="button" data-a="del" style="margin-top:8px">Xoá máy này</button>') +
      '</form></div></div>');
    root.appendChild(sh);
    var f = sh.querySelector('form'), pv = sh.querySelector('#xaPv'), busy = false;
    function closeSheet() { sh.remove(); }
    sh.querySelector('.xa-x').onclick = closeSheet;
    sh.onclick = function (e) { if (e.target === sh) closeSheet(); };
    sh.querySelector('[data-a=rmimg]').onclick = function () { p.img = ''; pv.innerHTML = art(p); };
    sh.querySelector('input[type=file]').onchange = function (e) {
      var file = e.target.files && e.target.files[0]; if (!file) return;
      busy = true; pv.innerHTML = '<span style="font-size:12px;color:#5A6A85">Đang tải…</span>';
      resize(file).then(function (blob) { return api('POST', '/api/admin/upload', blob, true); })
        .then(function (d) { p.img = d.url; pv.innerHTML = art(p); toast('Đã tải ảnh lên'); })
        .catch(function (err) { pv.innerHTML = art(p); toast(err.message || 'Không tải được ảnh'); })
        .then(function () { busy = false; e.target.value = ''; });
    };
    var del = sh.querySelector('[data-a=del]');
    if (del) del.onclick = function () {
      if (!confirm('Xoá "' + p.name + '" khỏi catalog?')) return;
      saveProducts(S.site.products.filter(function (x) { return x.id !== p.id; }), 'Đã xoá máy').then(closeSheet, function () {});
    };
    f.onsubmit = function (e) {
      e.preventDefault(); if (busy) { toast('Chờ ảnh tải xong đã'); return; }
      ['name', 'cat', 'price', 'spec', 'note', 'tag'].forEach(function (k) { p[k] = f[k].value.trim(); });
      p.featured = f.featured.checked;
      var list = S.site.products.slice();
      if (isNew) list.unshift(p); else list = list.map(function (x) { return x.id === p.id ? p : x; });
      var btn = f.querySelector('[type=submit]'); btn.disabled = true;
      saveProducts(list, isNew ? 'Đã thêm máy' : 'Đã lưu').then(closeSheet, function () { btn.disabled = false; });
    };
  }

  // Thu nhỏ ảnh trên điện thoại trước khi tải lên (tối đa 1200px)
  function resize(file) {
    return new Promise(function (ok, bad) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var max = 1200, w = im.naturalWidth, hh = im.naturalHeight, k = Math.min(1, max / Math.max(w, hh));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(hh * k);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? ok(b) : bad(new Error('Không đọc được ảnh')); }, 'image/jpeg', 0.85);
      };
      im.onerror = function () { URL.revokeObjectURL(url); bad(new Error('Không đọc được ảnh này. Thử ảnh JPG hoặc PNG.')); };
      im.src = url;
    });
  }

  // ---------- Vòng quay may mắn ----------
  function when(t) { var d = new Date(t), z = function (n) { return ('0' + n).slice(-2); }; return d.getFullYear() + '/' + z(d.getMonth() + 1) + '/' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
  function spin(el) {
    el.innerHTML = '<h2>Vòng quay may mắn</h2><div class="xa-empty">Đang tải…</div>';
    api('GET', '/api/admin/vong-quay').then(function (d) { spinView(el, d); }).catch(function (e) { el.innerHTML = '<div class="xa-err">' + esc(e.message) + '</div>'; });
  }
  function spinView(el, d) {
    var prize = {}; d.old.concat(d.prizes).forEach(function (p) { prize[p.id] = p; });
    var gq = '';
    el.innerHTML = '<h2>Vòng quay may mắn</h2><form novalidate><div class="xa-tg">Mở vòng quay cho khách<label class="xa-sw"><input type="checkbox" name="on"' + (d.on ? ' checked' : '') + '><i></i></label></div>' +
      '<div class="xa-card"><table class="xa-tbl xa-odds"><tr><th>Giải</th><th>Tỉ lệ (%)</th><th>Số lượng</th></tr>' + d.prizes.map(function (p) {
        return '<tr><td><b>' + esc(p.lv) + '</b><small>' + esc(p.short) + '</small><small>Đã trúng ' + p.won + (p.left === null ? '' : ' · còn ' + p.left) + '</small></td>' +
          '<td><input type="text" inputmode="decimal" name="w_' + p.id + '" value="' + String(p.weight).replace('.', ',') + '" aria-label="Tỉ lệ ' + esc(p.lv) + '"></td>' +
          '<td><input type="text" inputmode="numeric" name="s_' + p.id + '" value="' + (p.stock === null ? '' : p.stock) + '" placeholder="∞" aria-label="Số lượng ' + esc(p.lv) + '"></td></tr>'; }).join('') + '</table>' +
      '<div class="xa-sum" id="xaSum"></div>' +
      '<p class="xa-hint">Số lượng là tổng số phần của cả chương trình, tính cả phần đã trúng. Bỏ trống = không giới hạn. Giải nào hết quà thì tỉ lệ của nó được chia cho các giải còn lại.</p>' +
      '<button class="xa-btn" type="submit">Lưu vòng quay</button><a class="xa-btn sec" href="/vong-quay" target="_blank" rel="noopener" style="margin-top:8px;text-align:center;text-decoration:none">Xem trang vòng quay</a></div></form>' +
      '<h2 id="xaGc"></h2><div class="xa-tools"><input type="search" placeholder="Tìm mã, tên, số điện thoại…"><button class="xa-add" type="button">Tải CSV</button></div><div id="xaGl"></div>' +
      '<button class="xa-btn del" type="button" data-a="wipe" style="margin-top:12px">Xoá toàn bộ lượt quay</button>';
    var f = el.querySelector('form'), sumEl = el.querySelector('#xaSum'), list = el.querySelector('#xaGl');
    var num = function (v) { v = v.trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(v) ? +v : NaN; };
    function total() {
      var s = d.prizes.reduce(function (a, p) { return a + num(f['w_' + p.id].value); }, 0), ok = Math.abs(s - 100) < 0.001;
      sumEl.className = 'xa-sum' + (ok ? '' : ' bad');
      sumEl.innerHTML = '<span>Tổng tỉ lệ' + (ok ? '' : ' (phải bằng 100%)') + '</span><span>' + (isNaN(s) ? 'Có ô chưa đúng' : String(+s.toFixed(3)).replace('.', ',') + '%') + '</span>';
    }
    f.oninput = total; total();
    f.onsubmit = function (e) {
      e.preventDefault(); var err = '';
      var prizes = d.prizes.map(function (p) {
        var w = num(f['w_' + p.id].value), sv = f['s_' + p.id].value.trim(), st = sv === '' ? null : /^\d+$/.test(sv) ? +sv : NaN;
        if (isNaN(w)) err = err || 'Tỉ lệ ' + p.lv.toLowerCase() + ' chưa đúng'; if (st !== null && isNaN(st)) err = err || 'Số lượng ' + p.lv.toLowerCase() + ' chưa đúng';
        return { id: p.id, weight: w, stock: st };
      });
      if (err) { toast(err); return; }
      var b = f.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Đang lưu…';
      api('PUT', '/api/admin/vong-quay', { rev: d.rev, on: f.on.checked, prizes: prizes }).then(function (n) { toast(n.on ? 'Đã lưu. Vòng quay đang mở.' : 'Đã lưu. Vòng quay đang tắt.'); spinView(el, n); })
        .catch(function (err2) { toast(err2.message); b.disabled = false; b.textContent = 'Lưu vòng quay'; });
    };
    // Chỉ vẽ lại danh sách khách, để không mất số đang nhập dở ở trên
    function guests() {
      var left = d.log.filter(function (l) { return !l.done; }).length, k = gq.toLowerCase(), kd = gq.replace(/\D/g, '');
      el.querySelector('#xaGc').textContent = 'Khách đã quay (' + d.log.length + (left ? ', ' + left + ' chưa trao' : '') + ')';
      var all = d.log.filter(function (l) { return !k || (l.code + ' ' + l.name).toLowerCase().indexOf(k) >= 0 || (kd.length > 2 && l.phone.replace(/\D/g, '').indexOf(kd) >= 0); }).reverse();
      list.innerHTML = all.length ? all.slice(0, 100).map(function (l) {
        return '<div class="xa-g' + (l.done ? ' done' : '') + '" data-code="' + esc(l.code) + '"><b>' + (l.p === 'kk' ? '' : '<span class="xa-star">★</span> ') + esc(l.code) + ' · ' + esc(prize[l.p] ? prize[l.p].short : l.p) + '</b>' +
          '<small>' + esc(l.name) + ' · ' + esc(l.dob) + '</small><small><a href="tel:' + esc(l.phone) + '">' + esc(l.phone) + '</a> · ' + esc(l.sim) + ' · ' + when(l.at) + '</small>' + (l.exp ? '<small>Hạn dùng đến hết ' + esc(l.exp) + '</small>' : '') +
          '<div class="r"><label><input type="checkbox"' + (l.done ? ' checked' : '') + '>Đã trao quà</label><button type="button">Xoá</button></div></div>';
      }).join('') + (all.length > 100 ? '<p class="xa-hint">Đang hiện 100 lượt mới nhất. Dùng ô tìm hoặc tải CSV để xem hết.</p>' : '') : '<div class="xa-empty">' + (d.log.length ? 'Không tìm thấy khách nào.' : 'Chưa có lượt quay nào.') + '</div>';
      [].forEach.call(list.querySelectorAll('.xa-g'), function (it) {
        var code = it.dataset.code;
        it.querySelector('input').onchange = function (e) { api('PUT', '/api/admin/vong-quay/khach', { code: code, done: e.target.checked }).then(function (n) { d.log = n.log; guests(); }).catch(function (err) { toast(err.message); guests(); }); };
        it.querySelector('button').onclick = function () { if (confirm('Xoá lượt quay ' + code + '? Phần quà được trả lại và số điện thoại này quay lại được.')) remove({ code: code }, 'Đã xoá lượt quay'); };
      });
    }
    function remove(body, msg) { api('POST', '/api/admin/vong-quay/xoa', body).then(function (n) { toast(msg); spinView(el, n); }).catch(function (e) { toast(e.message); }); }
    var q = el.querySelector('input[type=search]'); q.oninput = function () { gq = q.value.trim(); guests(); };
    el.querySelector('[data-a=wipe]').onclick = function () {
      if (d.log.length && prompt('Xoá thông tin của ' + d.log.length + ' khách và đếm lại quà từ đầu, không lấy lại được. Gõ XOA để xác nhận:') === 'XOA') remove({ all: true }, 'Đã xoá toàn bộ');
    };
    el.querySelector('.xa-add').onclick = function () {
      var c = function (v) { return '"' + String(v == null ? '' : v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"'; };
      var rows = [['Mã', 'Giải', 'Quà', 'Họ tên', 'Ngày sinh', 'Điện thoại', 'SIM', 'Thời gian quay', 'Đồng ý thu thập thông tin', 'Đã trao']].concat(d.log.map(function (l) {
        var p = prize[l.p] || {}; return [l.code, p.lv, p.name, l.name, l.dob, l.phone, l.sim, when(l.at), when(l.agreed), l.done ? 'Có' : 'Chưa']; }));
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(function (x) { return x.map(c).join(','); }).join('\r\n')], { type: 'text/csv' }));
      a.download = 'vong-quay.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    };
    guests();
  }

  // ---------- Cài đặt ----------
  function settings(el) {
    var s = S.site.settings || {};
    var fld = function (k, label, ph, type) { return '<label class="f"><span>' + label + '</span><input type="' + (type || 'text') + '" name="' + k + '" value="' + esc(s[k]) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + '></label>'; };
    el.innerHTML = '<h2>Cài đặt thông tin quán</h2><form>' +
      '<div class="xa-card"><b style="color:#00214A;display:block;margin-bottom:10px">Liên hệ</b>' +
        fld('hotline', 'Hotline (gọi / nhắn tin)', '010-9730-1903') + fld('zalo', 'Số Zalo', '010-4921-0207') +
        fld('fanpage', 'Link Fanpage', 'https://www.facebook.com/...') + fld('fb_be', 'Link Facebook Bé Xì Trum (bỏ trống = ẩn nút)', 'https://www.facebook.com/...') + fld('tiktok', 'TikTok (tên tài khoản, không có @)', 'xitrummobile') + '</div>' +
      '<div class="xa-card"><b style="color:#00214A;display:block;margin-bottom:10px">Địa chỉ</b>' +
        fld('addr1_name', 'Tên cơ sở 1', '궁동점 · Xi Trum Mobile') + fld('addr1', 'Địa chỉ cơ sở 1 (tiếng Hàn)', '대전광역시 유성구 궁동 402-4') +
        fld('addr2_name', 'Tên cơ sở 2', '도마점 · Lộc Boong Store') + fld('addr2', 'Địa chỉ cơ sở 2 (tiếng Hàn)', '대전광역시 서구 도마동 25-2') +
        '<p class="xa-hint">Nút "Chỉ đường" tự mở Naver Map theo địa chỉ này.</p></div>' +
      '<div class="xa-card"><b style="color:#00214A;display:block;margin-bottom:10px">Giờ mở cửa</b>' +
        '<div class="row2">' + fld('open', 'Mở cửa', '11:00', 'time') + fld('close', 'Đóng cửa', '22:00', 'time') + '</div>' +
        '<div class="row2">' + fld('online_from', 'Tư vấn online từ', '11:00', 'time') + fld('online_to', 'Đến', '21:00', 'time') + '</div></div>' +
      '<div class="xa-card"><b style="color:#00214A;display:block;margin-bottom:10px">Ưu đãi đang có</b>' +
        '<label class="f"><span>Mỗi dòng 1 ưu đãi</span><textarea name="promos">' + esc((s.promos || []).join('\n')) + '</textarea></label>' +
        '<p class="xa-hint">Đặt chữ giữa hai dấu * để tô đỏ, VD: Lắp WiFi *tặng 150k₩*</p></div>' +
      '<button class="xa-btn" type="submit">Lưu cài đặt</button></form>';
    var f = el.querySelector('form');
    f.onsubmit = function (e) {
      e.preventDefault();
      var out = {}; ['hotline', 'zalo', 'fanpage', 'fb_be', 'tiktok', 'addr1_name', 'addr1', 'addr2_name', 'addr2', 'open', 'close', 'online_from', 'online_to'].forEach(function (k) { out[k] = f[k].value.trim(); });
      out.promos = f.promos.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      var b = f.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Đang lưu…';
      api('PUT', '/api/admin/settings', { rev: S.site.rev, settings: out }).then(function (d) { S.site = d; toast('Đã lưu. Trang chính đã cập nhật.'); shell(); })
        .catch(function (err) { toast(err.message); b.disabled = false; b.textContent = 'Lưu cài đặt'; });
    };
  }

  // ---------- Mở / đóng ----------
  function open() {
    if (root.parentNode) return;
    document.body.appendChild(root); document.documentElement.style.overflow = 'hidden';
    if (S.token) load(); else login();
  }
  function close() {
    if (location.hash === HASH) { history.replaceState(null, '', location.pathname + location.search); location.reload(); }
  }
  window.addEventListener('hashchange', function () { if (location.hash === HASH) open(); else if (root.parentNode) location.reload(); });
  if (location.hash === HASH) open();
})();
