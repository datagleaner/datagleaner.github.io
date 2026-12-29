(function (root) {
'use strict';
const T = {
  ebike: { shops: 20, cutoff: [7, '17:00'], fee: [120, 6000], goods: [['鉛酸電池 48V（示範）', '組', 3600, 80, 40], ['外胎 14 吋', '條', 320, 0, 160], ['煞車皮', '組', 90, 0, 300], ['充電器 48V', '個', 650, 0, 80], ['後視鏡', '對', 120, 0, 160], ['車用鎖頭', '組', 180, 0, 120]] },
  laundry: { shops: 24, cutoff: [3, '18:00'], fee: [150, 4000], goods: [['洗衣精小包（100 個）', '箱', 600, 0, 200], ['柔軟精小包（100 個）', '箱', 620, 0, 200], ['除菌小包（100 個）', '箱', 700, 0, 120], ['洗衣精 20kg', '桶', 900, 60, 60], ['洗衣袋 大', '包', 150, 0, 160], ['感熱紙捲', '箱', 480, 0, 60]] },
  breakfast: { shops: 21, cutoff: [7, '16:00'], fee: [0, 0], goods: [['漢堡肉 60 片', '包', 420, 0, 300], ['蛋餅皮 100 張', '包', 260, 0, 400], ['吐司 厚片', '條', 48, 0, 500], ['豆漿 5L', '袋', 85, 0, 500], ['薯餅 100 片', '箱', 690, 0, 160], ['番茄醬 3.2kg', '桶', 145, 0, 200]] },
  dimsum: { shops: 60, cutoff: [7, '14:00'], fee: [0, 0], goods: [['小籠湯包 50 顆', '包', 190, 0, 900], ['蒸餃 50 顆', '包', 170, 0, 900], ['鍋貼 50 顆', '包', 180, 0, 700], ['筒仔米糕 30 個', '箱', 540, 0, 400], ['蔥油餅 20 片', '包', 160, 0, 600], ['外帶盒 200 個', '箱', 380, 0, 400]] },
  thicksoup: { shops: 50, cutoff: [7, '15:00'], fee: [0, 0], goods: [['肉羹 3kg', '包', 420, 0, 800], ['魚羹 3kg', '包', 480, 0, 500], ['高湯包', '包', 95, 0, 900], ['油蔥酥 1kg', '包', 210, 0, 300], ['醬料 5kg', '桶', 360, 0, 300], ['湯碗附蓋 500 個', '箱', 750, 0, 200]] },
  iced: { shops: 15, cutoff: [7, '17:00'], fee: [240, 6000], goods: [['雪花冰磚 牛奶', '箱', 980, 0, 120], ['芋圓 3kg', '包', 270, 0, 200], ['湯圓 3kg', '包', 240, 0, 160], ['仙草原汁 5kg', '桶', 220, 0, 160], ['黑糖漿 5kg', '桶', 330, 0, 120], ['冰品紙碗 1,000 個', '箱', 1100, 60, 40]] },
  produce: { shops: 18, cutoff: [7, '22:00'], fee: [0, 0], goods: [['高麗菜', '公斤', 32, 0, 1200], ['紅蘿蔔', '公斤', 28, 0, 800], ['洋蔥', '公斤', 30, 0, 800], ['青蔥', '公斤', 140, 0, 200], ['雞蛋 200 顆', '箱', 980, 0, 120], ['板豆腐', '板', 85, 0, 300]] },
  meat: { shops: 18, cutoff: [7, '16:00'], fee: [150, 3000], goods: [['去骨雞腿排 2kg', '包', 390, 0, 300], ['豬五花片 1kg', '包', 260, 0, 400], ['梅花豬片 1kg', '包', 270, 0, 400], ['牛五花片 1kg', '包', 420, 0, 260], ['雞胸肉 2kg', '包', 300, 0, 300], ['貢丸 3kg', '包', 380, 0, 160]] },
};
T.soy = { ...T.breakfast, shops: 30, goods: [['冷凍生豆漿 5L', '袋', 95, 0, 900], ['黑豆漿 5L', '袋', 120, 0, 400], ['米漿 5L', '袋', 110, 0, 400], ['抓餅 100 片', '箱', 720, 0, 200], ['蛋餅皮 100 張', '包', 250, 0, 500], ['餡餅 60 個', '箱', 660, 0, 160]] };
T.frozen = { ...T.breakfast, shops: 30, goods: [...T.breakfast.goods.slice(0, 2), ['雞塊 3kg', '包', 360, 0, 260], ['熱狗 100 條', '包', 330, 0, 260], ['起司片 84 片', '條', 340, 0, 260], ['冷凍薯條 2kg', '包', 135, 0, 500]] };

const DAY = 86400e3;
function fill(O, name, now) {
  if (!Object.hasOwn(T, name)) return null;
  const t = T[name], hq = { role: 'admin' };
  const s = { ...O.seed(now), seq: 100, warehouses: [{ id: 'W1', name: '主倉' }], stock: {}, moves: [], orders: [] };
  Object.assign(s.settings, { cutoffDow: t.cutoff[0], cutoffTime: t.cutoff[1], shipFee: t.fee[0], freeOver: t.fee[1] });
  s.products = t.goods.map(([name, unit, price, extraShip], i) => ({ id: `P${i + 1}`, name, unit, price, extraShip, active: true }));
  s.stores = Array.from({ length: t.shops }, (_, i) => ({ id: `S${i + 1}`, name: `${String(i + 1).padStart(2, '0')} 店`, user: `shop${i + 1}`, pass: 'demo', shipFee: null, freeOver: null, active: true }));
  t.goods.forEach((g, i) => O.adjust(s, hq, `P${i + 1}`, 'W1', g[4], '入庫', now - 9 * DAY));
  const cart = n => Object.fromEntries(t.goods.map((_, i) => [`P${i + 1}`, (n * 7 + i * 5) % 4]).filter(([, q]) => q));
  const order = (n, at) => O.placeOrder(s, { role: 'store', storeId: `S${n}` }, cart(n), at);
  for (const n of [1, 2, 3]) {
    const o = order(n, now - 8 * DAY);
    O.reportPayment(s, hq, o.id, { last5: String(10000 + n * 1111), amount: o.total, date: O.day(o.at) });
    O.confirmPayment(s, hq, o.id);
    O.ship(s, hq, o.id, 'W1', now - 7 * DAY);
  }
  for (let n = 2; n <= t.shops; n++) if (n % 6) order(n, now - (t.shops - n + 1) * 1000);
  return s;
}
root.TRADES = { fill, names: Object.keys(T) };
if (typeof module !== 'undefined') module.exports = root.TRADES;
})(typeof globalThis !== 'undefined' ? globalThis : this);
