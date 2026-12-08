// Fake iTunes server: replaces fetch, records the calls. No network.
export function mockItunes(t, { now, playlists = [] } = {}) {
  const calls = [];
  const state = {
    now: now ?? {
      player_state: 'playing',
      name: 'Song',
      artist: 'Band',
      album: 'LP',
      volume: 40,
      muted: false,
    },
  };
  t.mock.method(globalThis, 'fetch', async (url, init = {}) => {
    const path = new URL(url).pathname;
    calls.push({
      method: init.method ?? 'GET',
      path,
      body: init.body ? JSON.parse(init.body) : undefined,
    });
    const body = path === '/now_playing' ? state.now : path === '/playlists' ? { playlists } : {};
    return { ok: true, status: 200, text: async () => JSON.stringify(body) };
  });
  return { calls, state };
}
