import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as itunes from '../src/itunes.js';
import { normalizeConfig } from '../src/config.js';
import { mockItunes } from './helpers.js';

const config = normalizeConfig({ host: 'pc.local' });

test('getNowPlaying parses the server answer', async (t) => {
  mockItunes(t);
  assert.deepEqual(await itunes.getNowPlaying(config), {
    state: 'playing',
    title: 'Song',
    artist: 'Band',
    album: 'LP',
    volume: 40,
    muted: false,
  });
});

test('a request without host fails before any network call', async (t) => {
  const { calls } = mockItunes(t);
  await assert.rejects(itunes.play(normalizeConfig()), /not configured/);
  assert.equal(calls.length, 0);
});

test('commands hit the expected endpoints', async (t) => {
  const { calls } = mockItunes(t);
  await itunes.play(config);
  await itunes.setVolume(config, 150);
  await itunes.setMuted(config, true);
  assert.deepEqual(calls, [
    { method: 'PUT', path: '/play', body: undefined },
    { method: 'PUT', path: '/volume', body: { level: 100 } },
    { method: 'PUT', path: '/mute', body: { muted: true } },
  ]);
});

test('a server error is thrown', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({
    ok: false,
    status: 500,
    text: async () => '',
  }));
  await assert.rejects(itunes.pause(config), /HTTP 500/);
});

test('playPlaylist finds the playlist by name, case-insensitively', async (t) => {
  const { calls } = mockItunes(t, { playlists: [{ id: 'AB12', name: 'Jazz' }] });
  assert.equal(await itunes.playPlaylist(config, 'jazz'), true);
  assert.equal(calls.at(-1).path, '/playlists/AB12/play');
  assert.equal(await itunes.playPlaylist(config, 'Rock'), false);
});
