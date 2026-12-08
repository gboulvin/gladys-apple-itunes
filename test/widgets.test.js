import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { NOW_PLAYING_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { mockItunes } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ host: 'pc.local' });
const widget = WIDGETS[NOW_PLAYING_WIDGET];
const get = (cfg = config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config: cfg });

test('the content is valid and shows the current track', async (t) => {
  mockItunes(t);
  const content = await get();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.ok(JSON.stringify(content).includes('Song - Band'));
});

test('an unreachable server renders a valid "unreachable" content', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('down');
  });
  const content = await get();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].items[0].color, 'danger');
});

test('every button is handled and answers a short toast', async (t) => {
  const { calls } = mockItunes(t);
  const buttons = (await get()).components.filter((c) => c.type === 'button');
  assert.equal(buttons.length, 4);
  for (const { action } of buttons) {
    const message = await widget.action(gladys, {
      actionKey: action.key,
      params: {},
      settings: {},
      config,
    });
    assert.ok(message.en.length <= 200);
  }
  assert.deepEqual(
    calls.filter((c) => c.method === 'PUT').map((c) => c.path),
    ['/previous', '/play', '/pause', '/next'],
  );
});

test('an unknown widget action fails', async () => {
  await assert.rejects(
    widget.action(gladys, { actionKey: 'x', params: {}, settings: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
