import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MUSIC_PLAYBACK_STATE } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, findBlueprintByDevice } from '../src/devices/index.js';
import {
  itunesPlayer,
  resetLastSeen,
  TRACK_CHANGED_TRIGGER,
  PLAYBACK_CHANGED_TRIGGER,
} from '../src/devices/player.js';
import { normalizeConfig } from '../src/config.js';
import { mockItunes } from './helpers.js';

const config = normalizeConfig({ host: 'pc.local' });
beforeEach(resetLastSeen);

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys));
  assert.equal(gladys.fake.discoveredDevices.length, 1);
});

test('every feature carries name, min, max, read_only and has_feedback', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys)) {
    for (const f of device.features) {
      assert.equal(typeof f.name, 'string');
      assert.equal(typeof f.min, 'number', `${f.external_id} min`);
      assert.equal(typeof f.max, 'number', `${f.external_id} max`);
      assert.ok(f.min <= f.max);
      assert.equal(typeof f.read_only, 'boolean');
      assert.equal(typeof f.has_feedback, 'boolean');
    }
  }
});

test('the device is found from its external_id', () => {
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys);
  assert.equal(findBlueprintByDevice(gladys, device), itunesPlayer);
});

test('onPoll publishes the now-playing states', async (t) => {
  mockItunes(t);
  const gladys = createFakeGladys();
  await itunesPlayer.onPoll(gladys, config);
  const id = (type) => gladys.externalIds('itunes', 'main').feature(type);
  assert.equal(gladys.fake.lastState(id('title')), 'Song');
  assert.equal(gladys.fake.lastState(id('playback_state')), MUSIC_PLAYBACK_STATE.PLAYING);
  assert.equal(gladys.fake.lastState(id('volume')), 40);
});

test('onPoll does nothing while the host is not configured', async (t) => {
  const { calls } = mockItunes(t);
  await itunesPlayer.onPoll(createFakeGladys(), normalizeConfig());
  assert.equal(calls.length, 0);
});

test('scene triggers fire on a change only, never on the first read', async (t) => {
  const { state } = mockItunes(t);
  const gladys = createFakeGladys();
  await itunesPlayer.onPoll(gladys, config);
  await itunesPlayer.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0);

  state.now = { ...state.now, name: 'Other', player_state: 'paused' };
  await itunesPlayer.onPoll(gladys, config);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    [TRACK_CHANGED_TRIGGER, PLAYBACK_CHANGED_TRIGGER],
  );
  assert.equal(gladys.fake.sceneEvents[0].data.title, 'Other');
  assert.equal(gladys.fake.sceneEvents[1].data.state, 'paused');
});

test('onSetValue relays commands to iTunes', async (t) => {
  const { calls } = mockItunes(t);
  const gladys = createFakeGladys();
  const feature = (type) => ({ external_id: gladys.externalIds('itunes', 'main').feature(type) });
  await itunesPlayer.onSetValue(gladys, { feature: feature('volume'), value: 55, config });
  await itunesPlayer.onSetValue(gladys, { feature: feature('next'), value: 1, config });
  await itunesPlayer.onSetValue(gladys, {
    feature: feature('playback_state'),
    value: MUSIC_PLAYBACK_STATE.PAUSED,
    config,
  });
  const puts = calls.filter((c) => c.method === 'PUT');
  assert.deepEqual(
    puts.map((c) => c.path),
    ['/volume', '/next', '/pause'],
  );
  assert.deepEqual(puts[0].body, { level: 55 });
});

test('onSetValue rejects a read-only feature', async (t) => {
  mockItunes(t);
  const gladys = createFakeGladys();
  await assert.rejects(
    itunesPlayer.onSetValue(gladys, {
      feature: { external_id: gladys.externalIds('itunes', 'main').feature('title') },
      value: 1,
      config,
    }),
    /not controllable/,
  );
});
