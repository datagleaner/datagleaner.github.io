(function (root) {
'use strict';
const TZ = 8 * 3600e3, DAY = 86400e3;
class Err extends Error {}
const need = (ok, msg) => { if (!ok) throw new Err(msg); };
const int = (v, name, min = 0) => {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  need(Number.isInteger(n) && n >= min, `${name}要填 ${min} 以上的整數`);
  return n;
};
const text = (v, name) => { const s = String(v ?? '').trim(); need(s, `請填${name}`); return s; };
const pad = n => String(n).padStart(2, '0');
const tp = ms => new Date(ms + TZ);
const day = ms => { const d = tp(ms); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; };
const stamp = ms => { const d = tp(ms); return `${day(ms)} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };

function nextCutoff(ms, dow, hhmm) {
  const [h, m] = hhmm.split(':').map(Number), d = tp(ms);
  let t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m) - TZ;
  if (dow === 7) return ms >= t ? t + DAY : t;
  t += ((dow - d.getUTCDay() + 7) % 7) * DAY;
  return ms >= t ? t + 7 * DAY : t;
}

const key = (pid, wid) => `${pid}@${wid}`;
const find = (list, id, name) => { const x = list.find(i => i.id === id); need(x, `找不到${name}`); return x; };
const admin = a => need(a && a.role === 'admin', '只有總部可以做這件事');
const newId = (s, p) => `${p}${++s.seq}`;

const onHand = (s, pid, wid) => s.stock[key(pid, wid)] || 0;
function reserved(s, pid, wid) {
  let n = 0;
  for (const o of s.orders) for (const sh of o.shipments)
    if (sh.status === '待出貨' && sh.wid === wid) for (const l of sh.lines) if (l.pid === pid) n += l.qty;
  return n;
}
const freeAt = (s, pid, wid) => onHand(s, pid, wid) - reserved(s, pid, wid);
const available = (s, pid) => s.warehouses.reduce((n, w) => n + Math.max(0, freeAt(s, pid, w.id)), 0);

function login(s, user, pass) {
  if (user === s.admin.user && pass === s.admin.pass) return { role: 'admin' };
  const st = s.stores.find(x => x.user === user && x.pass === pass);
  need(st, '帳號或密碼不對');
  need(st.active, '這個帳號已停用');
  return { role: 'store', storeId: st.id };
}

function quote(s, storeId, cart) {
  const store = find(s.stores, storeId, '分店');
  const lines = Object.entries(cart).filter(([, q]) => Number(q) !== 0).map(([pid, q]) => {
    const p = find(s.products, pid, '商品');
    need(p.active, `${p.name}已停售`);
    const qty = int(q, `${p.name}的數量`, 1);
    return { pid, name: p.name, unit: p.unit, price: p.price, qty, sum: p.price * qty, extra: p.extraShip * qty };
  });
  const goods = lines.reduce((n, l) => n + l.sum, 0);
  const special = lines.reduce((n, l) => n + l.extra, 0);
  const fee = store.shipFee ?? s.settings.shipFee, over = store.freeOver ?? s.settings.freeOver;
  const base = !lines.length || (over > 0 && goods >= over) ? 0 : fee;
  return { lines, goods, base, special, total: goods + base + special, freeOver: over };
}

function placeOrder(s, actor, cart, now, note = '') {
  need(actor && actor.role === 'store', '請用分店帳號叫貨');
  need(find(s.stores, actor.storeId, '分店').active, '這個帳號已停用');
  const q = quote(s, actor.storeId, cart);
  need(q.lines.length, '購物車是空的');
  for (const l of q.lines) {
    const a = available(s, l.pid);
    need(l.qty <= a, `${l.name}只剩 ${a} ${l.unit}`);
  }
  const by = {};
  for (const l of q.lines) {
    let left = l.qty;
    for (const w of s.warehouses) {
      const take = Math.min(left, Math.max(0, freeAt(s, l.pid, w.id)));
      if (take) { (by[w.id] ||= []).push({ pid: l.pid, name: l.name, unit: l.unit, qty: take }); left -= take; }
    }
  }
  const order = {
    id: newId(s, 'A'), storeId: actor.storeId, at: now, note: String(note).slice(0, 200),
    batch: nextCutoff(now, s.settings.cutoffDow, s.settings.cutoffTime),
    lines: q.lines, goods: q.goods, base: q.base, special: q.special, total: q.total, cancelled: false,
    pay: { status: '未付款' },
    shipments: Object.entries(by).map(([wid, lines]) => ({ wid, lines, status: '待出貨' })),
  };
  s.orders.push(order);
  return order;
}

function repeatLast(s, actor) {
  need(actor.role === 'store', '請用分店帳號叫貨');
  const o = s.orders.filter(x => x.storeId === actor.storeId && !x.cancelled).at(-1), cart = {}, short = [];
  need(o, '還沒有可以帶入的訂單');
  for (const l of o.lines) {
    const p = s.products.find(x => x.id === l.pid && x.active), qty = p ? Math.min(l.qty, available(s, l.pid)) : 0;
    if (qty < l.qty) short.push(`「${l.name}」${qty ? `改為 ${qty}` : '目前不能叫'}`);
    if (qty) cart[l.pid] = qty;
  }
  return { id: o.id, cart, short };
}

const ordersFor = (s, actor) => s.orders.filter(o => actor.role === 'admin' || o.storeId === actor.storeId);
function orderOf(s, actor, id) {
  const o = find(s.orders, id, '訂單');
  need(actor.role === 'admin' || o.storeId === actor.storeId, '找不到訂單');
  return o;
}
const status = o => o.cancelled ? '已取消' : o.shipments.every(x => x.status === '已出貨') ? '已出貨'
  : o.shipments.some(x => x.status === '已出貨') ? '部分出貨' : '待出貨';

function reportPayment(s, actor, id, { last5, amount, date }) {
  const o = orderOf(s, actor, id);
  need(!o.cancelled, '訂單已取消');
  need(o.pay.status !== '已確認', '這筆款項已確認');
  need(/^\d{5}$/.test(last5), '帳號末五碼要 5 個數字');
  need(/^\d{4}-\d\d-\d\d$/.test(date), '請填匯款日期');
  o.pay = { status: '待對帳', last5, amount: int(amount, '匯款金額', 1), date };
}
function confirmPayment(s, actor, id) {
  admin(actor);
  const o = orderOf(s, actor, id);
  need(o.pay.status === '待對帳', '分店還沒回填匯款資料');
  need(o.pay.amount === o.total, `匯款 ${o.pay.amount} 元，訂單 ${o.total} 元，金額不符`);
  o.pay.status = '已確認';
}
function rejectPayment(s, actor, id) {
  admin(actor);
  const o = orderOf(s, actor, id);
  need(o.pay.status === '待對帳', '沒有待對帳的資料');
  o.pay = { status: '請重新回填' };
}

function move(s, pid, wid, delta, kind, ref, now) {
  const next = onHand(s, pid, wid) + delta;
  need(next >= 0, '庫存不足');
  s.stock[key(pid, wid)] = next;
  s.moves.push({ at: now, pid, wid, delta, kind, ref, after: next });
}
function ship(s, actor, id, wid, now) {
  admin(actor);
  const o = orderOf(s, actor, id), sh = o.shipments.find(x => x.wid === wid);
  need(!o.cancelled && sh && sh.status === '待出貨', '這張出貨單不能出貨');
  for (const l of sh.lines) need(onHand(s, l.pid, wid) >= l.qty, `${l.name}庫存不足`);
  for (const l of sh.lines) move(s, l.pid, wid, -l.qty, '出貨', o.id, now);
  sh.status = '已出貨'; sh.at = now;
}
function cancel(s, actor, id) {
  const o = orderOf(s, actor, id);
  need(!o.cancelled, '訂單已取消');
  need(o.shipments.every(x => x.status === '待出貨'), '已經出貨，不能取消');
  need(actor.role === 'admin' || ['未付款', '請重新回填'].includes(o.pay.status), '已回填匯款，請聯絡總部取消');
  o.cancelled = true;
  o.shipments.forEach(x => { x.status = '已取消'; });
}
function adjust(s, actor, pid, wid, qty, kind, now) {
  admin(actor);
  find(s.products, pid, '商品'); find(s.warehouses, wid, '倉庫');
  need(['入庫', '出庫'].includes(kind), '請選入庫或出庫');
  const n = int(qty, '數量', 1);
  if (kind === '出庫') need(n <= freeAt(s, pid, wid), `可出庫的只有 ${Math.max(0, freeAt(s, pid, wid))}，其餘已被訂單保留`);
  move(s, pid, wid, kind === '入庫' ? n : -n, kind, '', now);
}

function saveProduct(s, actor, p) {
  admin(actor);
  const v = { name: text(p.name, '品名'), unit: text(p.unit, '單位'), price: int(p.price, '價格'), extraShip: int(p.extraShip || 0, '特殊運費'), active: p.active !== false };
  if (p.id) return Object.assign(find(s.products, p.id, '商品'), v);
  const n = { id: newId(s, 'P'), ...v }; s.products.push(n); return n;
}
function saveStore(s, actor, st) {
  admin(actor);
  const opt = (x, n) => x === '' || x == null ? null : int(x, n);
  const v = { name: text(st.name, '店名'), user: text(st.user, '帳號'), shipFee: opt(st.shipFee, '運費'), freeOver: opt(st.freeOver, '免運門檻'), active: st.active !== false };
  need(v.user !== s.admin.user && !s.stores.some(x => x.user === v.user && x.id !== st.id), '這個帳號已有人用');
  if (st.pass) v.pass = String(st.pass);
  if (st.id) return Object.assign(find(s.stores, st.id, '分店'), v);
  need(v.pass, '請設定密碼');
  const n = { id: newId(s, 'S'), ...v }; s.stores.push(n); return n;
}
function saveSettings(s, actor, x) {
  admin(actor);
  const dow = int(x.cutoffDow, '截止日'); need(dow <= 7, '截止日不對');
  need(/^([01]\d|2[0-3]):[0-5]\d$/.test(x.cutoffTime), '截止時間不對');
  Object.assign(s.settings, { cutoffDow: dow, cutoffTime: x.cutoffTime, shipFee: int(x.shipFee, '運費'), freeOver: int(x.freeOver, '免運門檻'), bank: text(x.bank, '匯款資訊') });
}

const batches = s => [...new Set(s.orders.map(o => o.batch))].sort((a, b) => b - a);
function weekly(s, batch) {
  const rows = {};
  for (const o of s.orders) if (o.batch === batch && !o.cancelled) for (const l of o.lines) {
    const r = rows[l.pid] ||= { pid: l.pid, name: l.name, unit: l.unit, total: 0, sum: 0, by: {} };
    r.total += l.qty; r.sum += l.sum; r.by[o.storeId] = (r.by[o.storeId] || 0) + l.qty;
  }
  return Object.values(rows).sort((a, b) => b.total - a.total);
}
function pickList(s, wid) {
  return s.orders.flatMap(o => o.shipments.filter(x => x.wid === wid && x.status === '待出貨').map(x => ({ order: o, lines: x.lines })));
}

function csv(rows) {
  const cell = v => {
    let t = String(v ?? '');
    if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(t)) t = "'" + t;
    return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  return '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
}
const nameOf = (list, id) => (list.find(x => x.id === id) || {}).name || id;
function exportOrders(s, actor) {
  const rows = [['訂單編號', '分店', '下單時間', '截止批次', '商品', '單位', '單價', '數量', '小計', '訂單運費', '訂單總額', '出貨', '付款']];
  for (const o of ordersFor(s, actor)) for (const l of o.lines)
    rows.push([o.id, nameOf(s.stores, o.storeId), stamp(o.at), stamp(o.batch), l.name, l.unit, l.price, l.qty, l.sum, o.base + o.special, o.total, status(o), o.pay.status]);
  return csv(rows);
}
function exportStock(s, actor) {
  admin(actor);
  const rows = [['商品', '倉庫', '現有庫存', '訂單保留', '可叫貨']];
  for (const p of s.products) for (const w of s.warehouses)
    rows.push([p.name, w.name, onHand(s, p.id, w.id), reserved(s, p.id, w.id), freeAt(s, p.id, w.id)]);
  return csv(rows);
}
function exportWeekly(s, actor, batch) {
  admin(actor);
  return csv([['商品', '單位', ...s.stores.map(x => x.name), '合計', '金額'],
    ...weekly(s, batch).map(r => [r.name, r.unit, ...s.stores.map(x => r.by[x.id] || 0), r.total, r.sum])]);
}

function seed(now) {
  const s = {
    seq: 100, admin: { user: 'hq', pass: 'demo' },
    settings: { cutoffDow: 3, cutoffTime: '18:00', shipFee: 150, freeOver: 5000, bank: '示範銀行 000　帳號 0000-0000-0000（虛構）' },
    warehouses: [{ id: 'W1', name: '北倉' }, { id: 'W2', name: '南倉' }],
    products: [
      ['P1', '紅茶茶葉 600g', '包', 180, 0], ['P2', '黑糖糖漿 5kg', '桶', 420, 0], ['P3', '珍珠粉圓 3kg', '包', 165, 0],
      ['P4', '紙杯 700cc（1,000 個）', '箱', 1350, 60], ['P5', '冷凍芋泥 1kg', '包', 210, 20], ['P6', '封口膜', '捲', 380, 0],
    ].map(([id, name, unit, price, extraShip]) => ({ id, name, unit, price, extraShip, active: true })),
    stores: [
      { id: 'S1', name: '中山店', user: 'shop1', pass: 'demo', shipFee: null, freeOver: null, active: true },
      { id: 'S2', name: '板橋店', user: 'shop2', pass: 'demo', shipFee: null, freeOver: null, active: true },
      { id: 'S3', name: '澎湖店', user: 'shop3', pass: 'demo', shipFee: 400, freeOver: 12000, active: true },
    ],
    stock: {}, moves: [], orders: [],
  };
  const hq = { role: 'admin' }, t = now - 9 * DAY;
  const init = { P1: [80, 40], P2: [30, 12], P3: [60, 25], P4: [10, 6], P5: [24, 0], P6: [18, 9] };
  for (const [p, [a, b]] of Object.entries(init)) { adjust(s, hq, p, 'W1', a, '入庫', t); if (b) adjust(s, hq, p, 'W2', b, '入庫', t); }
  const o1 = placeOrder(s, { role: 'store', storeId: 'S1' }, { P1: 10, P2: 4, P3: 12 }, now - 8 * DAY);
  reportPayment(s, hq, o1.id, { last5: '12345', amount: o1.total, date: day(now - 8 * DAY) });
  confirmPayment(s, hq, o1.id); ship(s, hq, o1.id, 'W1', now - 7 * DAY);
  const o2 = placeOrder(s, { role: 'store', storeId: 'S2' }, { P1: 8, P4: 2, P5: 6 }, now - 3600e3);
  reportPayment(s, hq, o2.id, { last5: '67890', amount: o2.total, date: day(now) });
  placeOrder(s, { role: 'store', storeId: 'S3' }, { P4: 11, P3: 10 }, now - 1800e3, '請一起寄船運');
  return s;
}

root.OS = { Err, login, quote, placeOrder, repeatLast, ordersFor, status, reportPayment, confirmPayment, rejectPayment, ship, cancel, adjust,
  saveProduct, saveStore, saveSettings, batches, weekly, pickList, exportOrders, exportStock, exportWeekly, csv, seed,
  onHand, reserved, freeAt, available, nextCutoff, stamp, day, nameOf };
if (typeof module !== 'undefined') module.exports = root.OS;
})(typeof globalThis !== 'undefined' ? globalThis : this);
