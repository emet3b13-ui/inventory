// منطق المدير الذكي: دوال صافية من غير شبكة ولا قاعدة بيانات.
// الأرقام الافتراضية نقطة بداية، وتتظبط لكل نشاط.
const DAY = 86400000;

/** dailySales: كميات آخر N يوم (الأيام من غير بيع = 0) */
export function forecast({ stock, dailySales, leadDays = 2, coverDays = 14, minHistory = 14 }) {
  if (dailySales.length < minHistory) return { status: 'no-data' };
  const perDay = dailySales.reduce((a, b) => a + b, 0) / dailySales.length;
  if (perDay <= 0) return { status: stock > 0 ? 'dead' : 'no-data' };
  const daysLeft = Math.floor(stock / perDay);
  const orderQty = Math.max(0, Math.ceil(perDay * coverDays - stock));
  const status = daysLeft <= leadDays + 2 ? 'order-now' : daysLeft > 90 ? 'overstock' : 'ok';
  return { status, perDay, daysLeft, orderQty: status === 'overstock' ? 0 : orderQty };
}

export function expiring(batches, today = new Date(), within = 14) {
  return batches
    .map((b) => ({ ...b, days: Math.ceil((new Date(b.expiry) - today) / DAY), value: b.qty * b.cost }))
    .filter((b) => b.qty > 0 && b.days <= within)
    .sort((a, b) => a.days - b.days);
}

/** حالات للمراجعة بدليلها، مش اتهام */
export function reviewCases(invoices, { maxDiscount = 0.2, cancels = 3, windowMin = 60 } = {}) {
  const cases = [];
  for (const i of invoices)
    if (i.total > 0 && i.discount / i.total > maxDiscount)
      cases.push({ type: 'high-discount', user: i.user, evidence: [i.id] });
  const byUser = new Map();
  for (const i of invoices.filter((x) => x.cancelled).sort((a, b) => new Date(a.at) - new Date(b.at))) {
    if (!byUser.has(i.user)) byUser.set(i.user, []);
    byUser.get(i.user).push(i);
  }
  for (const [user, list] of byUser) {
    for (let s = 0; s < list.length; ) {
      let e = s;
      while (e + 1 < list.length && new Date(list[e + 1].at) - new Date(list[s].at) <= windowMin * 60000) e++;
      if (e - s + 1 >= cancels) { cases.push({ type: 'many-cancels', user, evidence: list.slice(s, e + 1).map((x) => x.id) }); s = e + 1; }
      else s++;
    }
  }
  return cases;
}

/** history: [{daysLate}] لفواتير آجل اتقفلت */
export function creditRisk({ history, balance, avgInvoice }) {
  if (history.length < 3) return { level: 'unknown', limit: 0, balance };
  const onTime = history.filter((h) => h.daysLate <= 0).length / history.length;
  const avgLate = history.reduce((a, h) => a + Math.max(0, h.daysLate), 0) / history.length;
  const level = onTime >= 0.8 && avgLate <= 5 ? 'low' : onTime >= 0.5 && avgLate <= 20 ? 'medium' : 'high';
  const limit = Math.round(avgInvoice * { low: 5, medium: 3, high: 0 }[level]);
  return { level, limit, balance, overLimit: balance > limit };
}

const WORDS = { واحد: 1, اتنين: 2, تلاته: 3, اربعه: 4, خمسه: 5, سته: 6, سبعه: 7, تمانيه: 8, تسعه: 9, عشره: 10,
  حداشر: 11, اتناشر: 12, تلتاشر: 13, اربعتاشر: 14, خمستاشر: 15, ستاشر: 16, سبعتاشر: 17, تمنتاشر: 18, تسعتاشر: 19,
  عشرين: 20, تلاتين: 30, اربعين: 40, خمسين: 50, ستين: 60, سبعين: 70, تمانين: 80, تسعين: 90, ميه: 100 };
const UNITS = { كرتونه: 'carton', كرتونات: 'carton', كراتين: 'carton', علبه: 'piece', علب: 'piece', قطعه: 'piece', قطع: 'piece', كيلو: 'kg' };
const norm = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه');

/** «كوكاكولا 330، خمسة وعشرين كرتونة» → {item, qty, unit} أو null. لازم تأكيد من المستخدم. */
export function parseCount(text) {
  const words = norm(text).replace(/[،,.]/g, ' ').trim().split(/\s+/);
  const u = words.length - 1;
  const unit = UNITS[words[u]];
  if (!unit) return null;
  let start = u, qty = 0;
  while (start > 0) {
    const w = words[start - 1];
    const bare = w.startsWith('و') && !(w in WORDS) ? w.slice(1) : w;
    const n = /^\d+$/.test(bare) ? Number(bare) : WORDS[bare];
    if (n === undefined) break;
    // رقم مكتوب بالأرقام بعد كمية بالكلام يبقى جزء من اسم الصنف
    if (/^\d+$/.test(bare) && qty > 0) break;
    qty += n; start--;
    // ورقم الأرقام كمية كاملة لوحده، عشان «330 25 كرتونة»
    if (/^\d+$/.test(bare)) break;
  }
  const item = words.slice(0, start).join(' ');
  return qty > 0 && item ? { item, qty, unit } : null;
}
