/* اختبار منطق شاشات Pro: DOM وهمي + بيانات بنفس شكل اللي بترجعه الدوال.
   التشغيل: node pro.test.mjs  (لازم يعدّي كله) */
import fs from 'node:fs';
const el = { innerHTML: '' };
globalThis.window = { INVENTORY_CONFIG: { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'k' }, addEventListener(){} };
globalThis.document = { getElementById: () => el, documentElement: { _t: 'brand', getAttribute(){return this._t;}, setAttribute(k,v){this._t=v;} }, addEventListener(){}, readyState: 'complete' };
globalThis.localStorage = { _d: { 'inv-session-token': JSON.stringify({ code:'QAT-273', memberId:41, token:'t' }) }, getItem(k){ return this._d[k] ?? null; }, setItem(k,v){ this._d[k]=v; } };
Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, configurable: true });
const items = [
  { id: 3166, sku: 'QA-1', barcode: '622400', name: 'صنف تجربة QA', warehouse: 'مخزن QA', warehouse_id: 37, qty: 8, reorder: 10, cost: 95, value: 760, status: 'low', product_id: 1 },
  { id: 3167, sku: 'QA-2', barcode: '622401', name: 'صنف آجل QA', warehouse: 'مخزن QA', warehouse_id: 37, qty: 0, reorder: 5, cost: 320, value: 0, status: 'out', product_id: 2 },
  { id: 3168, sku: 'QA-3', barcode: '622402', name: 'سير توقيت', warehouse: 'المخزن الرئيسي', warehouse_id: 36, qty: 42, reorder: 15, cost: 1850, value: 77700, status: 'ok', product_id: 3 }
];
const ctx = { company_id: 35, member_id: 41, can_cost: true, screens: {}, theme: 'brand', warehouses: [{id:37,name:'مخزن QA'},{id:36,name:'المخزن الرئيسي'}] };
globalThis.fetch = (url) => {
  const fn = String(url).split('/rpc/')[1];
  let body = null;
  if (fn === 'pro_ctx') body = ctx;
  else if (fn === 'pro_products') body = items;
  else if (fn === 'pro_users') body = { can_manage: true, me: 41, members: [
      { id: 41, name: 'محمود الألفي', role: 'chairman', roles: ['chairman'], status: 'approved', temporary: 0, title: 'مدير', overrides: { parts_cost: true }, created_at: 1798390000000 },
      { id: 42, name: 'أحمد QA', role: 'storekeeper', roles: ['storekeeper'], status: 'pending', temporary: 1, title: 'أمين', overrides: {}, created_at: 1798390000000 } ],
    roles: [ { role: 'chairman', perms: { viewDashboard: true, viewMoney: true, parts_cost: true }, updated_at: 1798390000000 },
             { role: 'storekeeper', perms: { parts_view: true, parts_sell: true }, updated_at: 1798390000000 } ],
    custom_roles: [], audit: [ { action: 'role_change', detail: 'storekeeper <- counter', at: 1798390000000 } ] };
  else if (fn === 'pro_item') body = { ...items[0], balances: [{warehouse:'مخزن QA',qty:8}], movements: [{at: 1798397588053, kind:'in', qty:10, cost:95}] };
  return Promise.resolve({ ok: true, text: () => Promise.resolve(JSON.stringify(body)) });
};
const src = fs.readFileSync(new URL('./pro.js', import.meta.url), 'utf8');
new Function(src)();
await new Promise(r => setTimeout(r, 300));
const out = [];
function check(name, cond){ out.push((cond ? 'PASS ' : 'FAIL ') + name); }
check('dashboard renders KPIs', el.innerHTML.includes('قيمة المخزون'));
check('dashboard shows low/out counts', el.innerHTML.includes('أصناف حرجة'));
window.ProUI.go('products');
await new Promise(r => setTimeout(r, 300));
check('products table renders rows', el.innerHTML.includes('صنف تجربة QA') && el.innerHTML.includes('سير توقيت'));
check('products shows cost column when allowed', el.innerHTML.includes('<th>التكلفة</th>'));
check('products shows status badges', el.innerHTML.includes('منخفض') && el.innerHTML.includes('نافد'));
check('products shows warehouse filter', el.innerHTML.includes('كل المخازن'));
window.ProUI.openItem(3166);
await new Promise(r => setTimeout(r, 300));
check('item card renders balances', el.innerHTML.includes('الرصيد في كل مخزن') && el.innerHTML.includes('مخزن QA'));
check('item card renders movements', el.innerHTML.includes('آخر الحركات'));
window.ProUI.go('scan');
await new Promise(r => setTimeout(r, 100));
check('scan screen renders draft area', el.innerHTML.includes('المسودة'));
window.ProUI.go('conflict');
await new Promise(r => setTimeout(r, 100));
check('conflict screen empty state', el.innerHTML.includes('مفيش فروق'));
window.ProUI.go('users');
await new Promise(r => setTimeout(r, 300));
check('users screen renders members', el.innerHTML.includes('محمود الألفي') && el.innerHTML.includes('معتمد') && el.innerHTML.includes('معلّق'));
check('users screen KPI strip', el.innerHTML.includes('أعضاء الشركة') && el.innerHTML.includes('معدّل على الشركة'));
window.ProUI.utab('roles');
check('users roles matrix', el.innerHTML.includes('الأدوار والصلاحيات') && el.innerHTML.includes('عرض القيمة المالية'));
window.ProUI.utab('audit');
check('users audit list', el.innerHTML.includes('سجل التعديلات') && el.innerHTML.includes('role_change'));
check('users screen is read-only notice', el.innerHTML.includes('قراءة بس'));
window.ProUI.go('reports');
await new Promise(r => setTimeout(r, 400));
check('reports screen renders warehouse report', el.innerHTML.includes('تقرير المخازن') && el.innerHTML.includes('مخزن QA'));
check('reports screen shows status split', el.innerHTML.includes('توزيع حالات الأصناف') && el.innerHTML.includes('نافد'));
check('reports screen shows shortages', el.innerHTML.includes('النواقص'));
check('reports csv button present', el.innerHTML.includes('نزّل CSV'));
console.log(out.join('\n'));
