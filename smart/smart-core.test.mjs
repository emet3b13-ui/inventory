import test from 'node:test';
import assert from 'node:assert/strict';
import { forecast, expiring, reviewCases, creditRisk, parseCount } from './smart-core.mjs';

const days = (n, q) => Array(n).fill(q);

test('forecast', () => {
  const r = forecast({ stock: 24, dailySales: days(30, 8) });
  assert.deepEqual([r.status, r.daysLeft, r.orderQty], ['order-now', 3, 88]);
  assert.equal(forecast({ stock: 5, dailySales: days(3, 1) }).status, 'no-data');
  assert.equal(forecast({ stock: 5, dailySales: days(30, 0) }).status, 'dead');
  assert.equal(forecast({ stock: 500, dailySales: days(30, 2) }).orderQty, 0);
});

test('expiring', () => {
  const r = expiring([{ id: 1, qty: 30, cost: 8, expiry: '2027-01-01' }, { id: 2, qty: 0, cost: 8, expiry: '2027-01-01' }], new Date('2026-12-27'));
  assert.deepEqual(r.map((b) => [b.id, b.days, b.value]), [[1, 5, 240]]);
});

test('reviewCases', () => {
  const at = (m) => new Date(Date.UTC(2026, 11, 27, 18, m)).toISOString();
  const inv = [0, 10, 20].map((m, i) => ({ id: i, user: 'c2', cancelled: true, at: at(m), total: 100, discount: 0 }));
  inv.push({ id: 9, user: 'c2', at: at(30), total: 100, discount: 35 });
  assert.deepEqual(reviewCases(inv).map((c) => c.type), ['high-discount', 'many-cancels']);
  assert.equal(reviewCases(inv.slice(0, 2)).length, 0);
});

test('creditRisk', () => {
  assert.equal(creditRisk({ history: [], balance: 0, avgInvoice: 500 }).level, 'unknown');
  const r = creditRisk({ history: [0, 0, 9, 12, 0].map((daysLate) => ({ daysLate })), balance: 2400, avgInvoice: 500 });
  assert.deepEqual([r.level, r.limit, r.overLimit], ['medium', 1500, true]);
});

test('parseCount', () => {
  assert.deepEqual(parseCount('كوكاكولا كانز 330، خمسة وعشرين كرتونة'), { item: 'كوكاكولا كانز 330', qty: 25, unit: 'carton' });
  assert.deepEqual(parseCount('لبن ٢٠ علبة'), { item: 'لبن', qty: 20, unit: 'piece' });
  assert.equal(parseCount('كوكاكولا'), null);
});
