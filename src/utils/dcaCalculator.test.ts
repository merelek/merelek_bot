import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateDcaAllocation } from './dcaCalculator';

test('calculateDcaAllocation computes default 300 PLN balanced split accurately', () => {
  const res = calculateDcaAllocation(300, 'zbalansowany');
  assert.equal(res.totalPln, 300);
  assert.equal(res.buckets[0]?.amountPln, 90);
  assert.equal(res.buckets[1]?.amountPln, 165);
  assert.equal(res.buckets[2]?.amountPln, 45);
});

test('calculateDcaAllocation reconciles rounding remainder so buckets sum to totalPln', () => {
  const res = calculateDcaAllocation(333.33, 'ostrożny');
  const sum = res.buckets.reduce((acc, b) => acc + b.amountPln, 0);
  assert.equal(Math.round(sum * 100) / 100, 333.33);
});

test('calculateDcaAllocation handles negative or NaN budgets safely as 0', () => {
  const neg = calculateDcaAllocation(-100, 'wzrostowy');
  assert.equal(neg.totalPln, 0);
  assert.equal(neg.buckets.every((b) => b.amountPln === 0), true);

  const nanRes = calculateDcaAllocation(Number.NaN, 'wzrostowy');
  assert.equal(nanRes.totalPln, 0);
});
