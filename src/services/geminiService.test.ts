import test from 'node:test';
import assert from 'node:assert/strict';
import { formatExactApiError } from './geminiService';

test('formatExactApiError formats Error instances and string errors cleanly', () => {
  assert.equal(
    formatExactApiError(new Error('HTTP 500 — Upstream failure')),
    'HTTP 500 — Upstream failure'
  );
  assert.equal(formatExactApiError('  Timeout  '), 'Timeout');
});
