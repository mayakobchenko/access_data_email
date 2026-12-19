import test from 'node:test';
import assert from 'node:assert/strict';
import { deliveryPlan } from '../src/testMode.js';

test('no test mode: nothing changes', () => {
  assert.deepEqual(deliveryPlan('a@b.no', 'S', {}), { send: true, to: 'a@b.no', subject: 'S', note: null });
});
test('redirect: sent, but only to the test address', () => {
  const p = deliveryPlan('custodian@x.org', 'S', { EMAIL_TEST_REDIRECT: ' me@uio.no ' });
  assert.equal(p.send, true); assert.equal(p.to, 'me@uio.no'); assert.equal(p.subject, '[TEST] S');
});
test('dry run: not sent, and it wins over redirect', () => {
  const p = deliveryPlan('custodian@x.org', 'S', { EMAIL_DRY_RUN: 'true', EMAIL_TEST_REDIRECT: 'me@uio.no' });
  assert.equal(p.send, false);
});
