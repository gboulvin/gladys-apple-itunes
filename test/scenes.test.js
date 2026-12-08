import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { TRACK_CHANGED_TRIGGER, PLAYBACK_CHANGED_TRIGGER } from '../src/devices/player.js';
import { normalizeConfig } from '../src/config.js';
import { mockItunes } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ host: 'pc.local' });
const gladys = createFakeGladys();
const keysOf = (list) => (list ?? []).map((e) => e.key);
const declared = (key) => manifest.scene_actions.find((a) => a.key === key);

test('playback_control sends the command and returns declared outputs', async (t) => {
  const { calls } = mockItunes(t);
  const outputs = await SCENE_ACTIONS.playback_control(gladys, {
    fields: { command: 'next' },
    config,
  });
  assert.deepEqual(outputs, { done: true });
  assert.equal(calls.at(-1).path, '/next');
  for (const key of Object.keys(outputs)) {
    assert.ok(keysOf(declared('playback_control').outputs).includes(key));
  }
});

test('playback_control fails on an unknown command', async (t) => {
  mockItunes(t);
  await assert.rejects(
    SCENE_ACTIONS.playback_control(gladys, { fields: { command: 'dance' }, config }),
    /Unknown playback command/,
  );
});

test('set_volume clamps the level and returns it', async (t) => {
  const { calls } = mockItunes(t);
  const outputs = await SCENE_ACTIONS.set_volume(gladys, { fields: { level: 120 }, config });
  assert.deepEqual(outputs, { volume: 100 });
  assert.deepEqual(calls.at(-1).body, { level: 100 });
  assert.ok(keysOf(declared('set_volume').outputs).includes('volume'));
});

test('play_playlist reports an unknown playlist through its output', async (t) => {
  mockItunes(t, { playlists: [{ id: '1', name: 'Jazz' }] });
  assert.deepEqual(
    await SCENE_ACTIONS.play_playlist(gladys, { fields: { playlist: 'Jazz' }, config }),
    { started: true },
  );
  assert.deepEqual(
    await SCENE_ACTIONS.play_playlist(gladys, { fields: { playlist: 'Nope' }, config }),
    { started: false },
  );
});

test('trigger variables are declared', () => {
  const track = manifest.scene_triggers.find((x) => x.key === TRACK_CHANGED_TRIGGER);
  assert.deepEqual(keysOf(track.variables), ['title', 'artist', 'album']);
  assert.ok(manifest.scene_triggers.some((x) => x.key === PLAYBACK_CHANGED_TRIGGER));
});
