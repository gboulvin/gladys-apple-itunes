// -----------------------------------------------------------------------------
// Client of the itunes-api REST server (https://github.com/maddox/itunes-api),
// the same one the Home Assistant "Apple iTunes" integration talks to. It runs
// on the Windows PC where iTunes is installed and answers on the local network:
// no account, no cloud.
//
//   GET  /now_playing           player_state, name, artist, album, volume, muted...
//   GET  /playlists             { playlists: [{ id, name }] }
//   PUT  /play | /pause | /next | /previous
//   PUT  /volume                { level: 0-100 }
//   PUT  /mute                  { muted: boolean }
//   PUT  /playlists/<id>/play
// -----------------------------------------------------------------------------

const REQUEST_TIMEOUT_MS = 8000;

/** Playback states reported by the server. */
export const PLAYER_STATES = { PLAYING: 'playing', PAUSED: 'paused', STOPPED: 'stopped' };

export function isConfigured(config) {
  return config.host !== '';
}

async function request(config, method, path, body) {
  if (!isConfigured(config)) {
    throw new Error('iTunes host is not configured');
  }
  const response = await fetch(`http://${config.host}:${config.port}${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`iTunes server answered HTTP ${response.status} on ${method} ${path}`);
  }
  const text = await response.text();
  return text === '' ? {} : JSON.parse(text);
}

/** What iTunes is doing now, with safe defaults for every field. */
export async function getNowPlaying(config) {
  const data = await request(config, 'GET', '/now_playing');
  const state = Object.values(PLAYER_STATES).includes(data.player_state)
    ? data.player_state
    : PLAYER_STATES.STOPPED;
  const volume = Number(data.volume);
  return {
    state,
    title: String(data.name ?? ''),
    artist: String(data.artist ?? ''),
    album: String(data.album ?? ''),
    volume: Number.isFinite(volume) ? Math.min(100, Math.max(0, Math.round(volume))) : 0,
    muted: data.muted === true || data.muted === 'true',
  };
}

export async function getPlaylists(config) {
  const data = await request(config, 'GET', '/playlists');
  return (data.playlists ?? []).map((p) => ({ id: String(p.id), name: String(p.name) }));
}

export const play = (config) => request(config, 'PUT', '/play');
export const pause = (config) => request(config, 'PUT', '/pause');
export const next = (config) => request(config, 'PUT', '/next');
export const previous = (config) => request(config, 'PUT', '/previous');
export const setVolume = (config, level) =>
  request(config, 'PUT', '/volume', { level: Math.min(100, Math.max(0, Math.round(level))) });
export const setMuted = (config, muted) => request(config, 'PUT', '/mute', { muted });

/** Play a playlist, chosen by its name (case-insensitive) or its id. */
export async function playPlaylist(config, nameOrId) {
  const wanted = String(nameOrId).trim().toLowerCase();
  const playlists = await getPlaylists(config);
  const found = playlists.find((p) => p.id === nameOrId || p.name.toLowerCase() === wanted);
  if (!found) {
    return false;
  }
  await request(config, 'PUT', `/playlists/${encodeURIComponent(found.id)}/play`);
  return true;
}
