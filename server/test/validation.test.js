import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRequest } from '../src/validation.js';

test('accepts a valid request and trims user input', () => {
  const result = validateRequest({ title: '  Prepare release notes ', status: 'Open', priority: 'High' });
  assert.deepEqual(result.errors, {});
  assert.equal(result.value.title, 'Prepare release notes');
});

test('rejects a short title and unsupported status', () => {
  const result = validateRequest({ title: 'no', status: 'Archived' });
  assert.ok(result.errors.title);
  assert.ok(result.errors.status);
});

test('allows a partial status update without requiring a title', () => {
  const result = validateRequest({ status: 'Done' }, { partial: true });
  assert.deepEqual(result.errors, {});
  assert.equal(result.value.status, 'Done');
});

test('rejects unknown properties to keep writes predictable', () => {
  const result = validateRequest({ title: 'Good title', role: 'admin' });
  assert.ok(result.errors.role);
});

test('rejects non-object request bodies', () => {
  assert.ok(validateRequest(null).errors.body);
  assert.ok(validateRequest(['not', 'an object']).errors.body);
});
