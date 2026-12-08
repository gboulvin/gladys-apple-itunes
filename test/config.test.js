import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the host and coerces the port', () => {
  const config = normalizeConfig({ host: ' 192.168.1.20 ', port: '9000' });
  assert.equal(config.host, '192.168.1.20');
  assert.equal(config.port, 9000);
});

test('normalizeConfig falls back to the default port when it is invalid', () => {
  assert.equal(normalizeConfig({ port: 'abc' }).port, DEFAULT_CONFIG.port);
  assert.equal(normalizeConfig({ port: 70000 }).port, DEFAULT_CONFIG.port);
});
