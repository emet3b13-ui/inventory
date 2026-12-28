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
const shopParties = [
  { id: 1, company_id: 35, kind: 'supplier', name: 'مورد QA', phone: '0100', opening_balance: 0, credit_limit: 0, active: 1 },
  { id: 2, company_id: 35, kind: 'supplier', name: 'مورد تاني', phone: '0101', opening_balance: 100, credit_limit: 5000, active: 1 },
  { id: 3, company_id: 35, kind: 'customer', name: 'عميل QA', phone: '0102', opening_balance: 0, credit_limit: 3000, active: 1 },
  { id: 4, company_id: 35, kind: 'customer', name: 'عميل آجل', phone: '0103', opening_balance: 50, credit_limit: 0, active: 1 }
];
const shopDocs = [
  { id: 10, company_id: 35, kind: 'purchase', number: 1, party_id: 1, payment_type: 'credit', total: 1000, paid_amount: 400, status: 'confirmed', supplier_invoice_no: 'S-9001', created_at: 1798390000000, due_date: 1798390000000, order_status: 'partial' },
  { id: 11, company_id: 35, kind: 'purchase_return', number: 1, party_id: 1, payment_type: 'cash', total: 200, status: 'confirmed', created_at: 1798391000000 },
  { id: 12, company_id: 35, kind: 'purchase', number: 2, party_id: 2, payment_type: 'cash', total: 300, status: 'received', created_at: 1798392000000 },
  { id: 20, company_id: 35, kind: 'sale', number: 1, party_id: 3, payment_type: 'credit', total: 800, paid_amount: 300, status: 'confirmed', created_at: 1798394000000, due_date: 1798390000000 },
  { id: 21, company_id: 35, kind: 'sale', number: 2, party_id: 4, payment_type: 'cash', total: 250, status: 'confirmed', created_at: 1798395000000 },
  { id: 22, company_id: 35, kind: 'return', number: 1, party_id: 3, payment_type: 'cash', total: 100, status: 'confirmed', created_at: 1798396000000 }
];
const shopLines = [
  { id: 1, document_id: 10, qty: 10, received_qty: 4, unit_cost: 100 },
  { id: 2, document_id: 12, qty: 3, received_qty: 3, unit_cost: 100 },
  { id: 3, document_id: 20, item_id: 1, sku: 'QA-1', item_name: 'صنف تجربة QA', qty: 4, unit_price: 200, unit_cost: 95 },
  { id: 4, document_id: 21, item_id: 1, sku: 'QA-1', item_name: 'صنف تجربة QA', qty: 2, unit_price: 125, unit_cost: 95 }
];
const shopPays = [ { id: 1, party_id: 1, amount: 100, created_at: 1798393000000, note: 'دفعة' },
  { id: 2, party_id: 3, amount: 100, created_at: 1798397000000, note: 'تحصيل' } ];
const transfers = [
  { id: 1, company_id: 35, number: 1, from_warehouse_id: 37, to_warehouse_id: 36, status: 'received', note: '', created_by: 'محمود', created_at: 1798390000000, received_at: 1798390500000 },
  { id: 2, company_id: 35, number: 2, from_warehouse_id: 36, to_warehouse_id: 37, status: 'sent', note: '', created_by: 'محمود', created_at: 1798391000000 }
];
const transferItems = [
  { id: 1, company_id: 35, transfer_id: 1, from_item_id: 3166, to_item_id: 3169, qty: 5, qty_received: 5, unit_cost: 95 },
  { id: 2, company_id: 35, transfer_id: 2, from_item_id: 3168, to_item_id: null, qty: 10, qty_received: 4, unit_cost: 1850 }
];
const transferMoves = [
  { id: 1, company_id: 35, item_id: 3166, warehouse_id: 37, kind: 'transfer_out', qty: -5, unit_cost: 95, ref_type: 'transfer', ref_id: null, created_at: 1798390000000, created_by: 'محمود' },
  { id: 2, company_id: 35, item_id: 3169, warehouse_id: 36, kind: 'transfer_in', qty: 5, unit_cost: 95, ref_type: 'transfer', ref_id: null, created_at: 1798390000000, created_by: 'محمود' },
  { id: 3, company_id: 35, item_id: 3168, warehouse_id: 36, kind: 'transfer_out', qty: -10, unit_cost: 1850, ref_type: 'transfer', ref_id: null, created_at: 1798391000000, created_by: 'محمود' }
];
globalThis.fetch = (url) => {
  const u = String(url);
  if (u.includes('/rest/v1/shop_parties')) return Promise.resolve({ ok: true, text: () => Promise.resolve(JSON.stringify(shopParties)) });
  if (u.includes('/rest/v1/shop_documents')) return Promise.resolve({ ok: true, text: () => Promise.resolve(JSON.stringify(shopDocs)) });
  if (u.includes('/rest/v1/shop_document_lines')) return Promise.resolve({ ok: true, text: () => Promise.resolve(JSON.stringify(shopLines)) });
  if (u.includes('/rest/v1/shop_payments')) return Promise.resolve({ ok: true, text: () => Promise.resolve(JSON.stringify(shopPays)) });
  if (u.includes('/rest/v1/transfer_items')) return Promise.resolve({ ok: true, text: () => Promise.resolve(JSON.stringify(transferItems)) });
  if (u.includes('/rest/v1/transfers')) return Promise.resolve({ ok: true, text: () => Promise.resolve(JSON.stringify(transfers)) });
  if (u.includes('/rest/v1/stock_moves')) return Promise.resolve({ ok: true, text: () => Promise.resolve(JSON.stringify(transferMoves)) });
  if (u.includes('/rest/v1/warehouses')) return Promise.resolve({ ok: true, text: () => Promise.resolve(JSON.stringify(ctx.warehouses)) });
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
window.ProUI.go('purchases');
await new Promise(r => setTimeout(r, 600));
check('purchases screen renders invoices tab', el.innerHTML.includes('فواتير الشراء') && el.innerHTML.includes('فاتورة المورد') && el.innerHTML.includes('S-9001'));
check('purchases KPI strip', el.innerHTML.includes('المستحق للموردين') && el.innerHTML.includes('آجل متأخر'));
window.ProUI.ptab('suppliers');
check('suppliers tab shows balances', el.innerHTML.includes('مورد QA') && (el.innerHTML.includes('دائن') || el.innerHTML.includes('خالص')));
window.ProUI.ptab('receipts');
check('receipts tab shows received progress', el.innerHTML.includes('استلام بضاعة') && el.innerHTML.includes('مستلم'));
window.ProUI.ptab('returns');
check('returns tab lists purchase returns', el.innerHTML.includes('مرتجع لمورد') && el.innerHTML.includes('مرتجع شراء'));
window.ProUI.ptab('statement');
check('statement tab shows running balance', el.innerHTML.includes('كشف حساب مورد') && el.innerHTML.includes('الرصيد الحالي'));
window.ProUI.ptab('rep_party');
check('purchase report by supplier', el.innerHTML.includes('تقرير الشراء حسب المورد') && el.innerHTML.includes('مورد QA'));
check('supplier report does not also render the statement card', !el.innerHTML.includes('كشف حساب مورد'));
window.ProUI.ptab('rep_item');
check('purchase report by item', el.innerHTML.includes('تقرير الشراء حسب الصنف') && el.innerHTML.includes('إجمالي التكلفة'));
window.ProUI.ptab('unpaid');
check('unpaid purchases report', el.innerHTML.includes('لم تُسدد') && el.innerHTML.includes('باقي'));
window.ProUI.ptab('prices90');
check('90-day purchase prices report', el.innerHTML.includes('آخر ٩٠ يوم'));
check('purchases screen states it is read-only', el.innerHTML.includes('قراءة بس'));
check('purchases screen states the known gaps', el.innerHTML.includes('من غير حركة مخزن'));
window.ProUI.go('sales');
check('sales screen opens with its own tab', el.innerHTML.includes('فواتير البيع') && el.innerHTML.includes('مستحق لدى العملاء'));
check('sales invoices list sale docs only', el.innerHTML.includes('فاتورة بيع 1') && !el.innerHTML.includes('فاتورة شراء 1'));
window.ProUI.stab('customers');
check('customers tab shows customer balances', el.innerHTML.includes('عميل QA') && (el.innerHTML.includes('مدين') || el.innerHTML.includes('خالص')));
window.ProUI.stab('returns');
check('sales returns tab', el.innerHTML.includes('مرتجع مبيعات') && el.innerHTML.includes('مرتجع بيع'));
window.ProUI.stab('statement');
check('customer statement shows running balance', el.innerHTML.includes('كشف حساب عميل') && el.innerHTML.includes('الرصيد الحالي'));
window.ProUI.stab('rep_party');
check('sales report by customer', el.innerHTML.includes('تقرير البيع حسب العميل') && el.innerHTML.includes('عميل QA'));
check('customer report does not also render the statement card', !el.innerHTML.includes('كشف حساب عميل'));
window.ProUI.stab('rep_item');
check('sales report by item', el.innerHTML.includes('تقرير البيع حسب الصنف') && el.innerHTML.includes('قيمة البيع'));
window.ProUI.stab('unpaid');
check('unpaid sales report', el.innerHTML.includes('لم تُحصّل') && el.innerHTML.includes('متأخر'));
check('sales screen states it is read-only', el.innerHTML.includes('الكاشير') && el.innerHTML.includes('قراءة بس'));
window.ProUI.go('transfers');
await new Promise(r => setTimeout(r, 600));
check('transfers screen opens as its own live tab', el.innerHTML.includes('تحويلات مسجّلة') && el.innerHTML.includes('كل التحويلات') && el.innerHTML.includes("ProUI.go('transfers')"));
check('transfers list shows the document and both warehouses', el.innerHTML.includes('تحويل 1') && el.innerHTML.includes('مخزن QA') && el.innerHTML.includes('المخزن الرئيسي'));
check('transfers list shows status badges', el.innerHTML.includes('مستلمة') && el.innerHTML.includes('قيد النقل'));
window.ProUI.ttab('sent');
check('sent tab lists only in-transit transfers', el.innerHTML.includes('تحويلات قيد النقل') && el.innerHTML.includes('تحويل 2') && !el.innerHTML.includes('تحويل 1 '));
window.ProUI.ttab('moves');
check('moves tab lists stock_moves transfers', el.innerHTML.includes('حركات التحويل في سجل الحركات') && el.innerHTML.includes('خارج') && el.innerHTML.includes('داخل'));
window.ProUI.ttab('rep_wh');
check('transfers warehouse report', el.innerHTML.includes('تقرير التحويل حسب المخزن') && el.innerHTML.includes('كمية خارجة'));
window.ProUI.ttab('rep_item');
check('transfers item report', el.innerHTML.includes('تقرير التحويل حسب الصنف') && el.innerHTML.includes('الصافي'));
window.ProUI.ttab('rep_diff');
check('receipt differences report shows the gap', el.innerHTML.includes('فروق الاستلام') && el.innerHTML.includes('6') && el.innerHTML.includes('قيمة الفرق'));
check('transfers screen states it is read-only', el.innerHTML.includes('قراءة بس'));
check('transfers screen states the movement rule', el.innerHTML.includes('نفس المرجع') && el.innerHTML.includes('مش بيلمس رصيد الصنف'));
console.log(out.join('\n'));
