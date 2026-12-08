// -----------------------------------------------------------------------------
// The iTunes player: one `music` device. The now-playing states go through
// `publishNowPlaying` (diffed, one batch); the writable features are relayed
// to the itunes-api server.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
  MUSIC_PLAYBACK_STATE,
} from '@gladysassistant/integration-sdk';
import * as itunes from '../itunes.js';

const logger = createLogger({ name: 'player' });

export const TRACK_CHANGED_TRIGGER = 'track_changed';
export const PLAYBACK_CHANGED_TRIGGER = 'playback_changed';

// One iTunes server per integration: the id is fixed, never derived from the
// host, so changing the address in the config keeps the device and its history.
const PLATFORM_DEVICE_ID = 'main';

const MUSIC = DEVICE_FEATURE_TYPES.MUSIC;
const CATEGORY = DEVICE_FEATURE_CATEGORIES.MUSIC;

const PLAYBACK_STATE = {
  [itunes.PLAYER_STATES.PLAYING]: MUSIC_PLAYBACK_STATE.PLAYING,
  [itunes.PLAYER_STATES.PAUSED]: MUSIC_PLAYBACK_STATE.PAUSED,
  [itunes.PLAYER_STATES.STOPPED]: MUSIC_PLAYBACK_STATE.IDLE,
};

// Last values seen, to fire the scene triggers on a change only.
let last = { title: null, state: null };
export function resetLastSeen() {
  last = { title: null, state: null };
}

function featureIds(gladys) {
  const ids = gladys.externalIds('itunes', PLATFORM_DEVICE_ID);
  // `publishNowPlaying` defaults to `${device}:${type}`: check the convention.
  return { ids, of: (type) => ids.feature(type) };
}

function feature(name, type, extra) {
  return { name, type, category: CATEGORY, read_only: false, has_feedback: true, ...extra };
}

export const itunesPlayer = {
  key: 'itunes',
  sceneTriggers: [TRACK_CHANGED_TRIGGER, PLAYBACK_CHANGED_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds('itunes', PLATFORM_DEVICE_ID).device;
  },

  buildDevice(gladys) {
    const { ids, of } = featureIds(gladys);
    const text = (name, type) =>
      feature(name, type, {
        external_id: of(type),
        min: 0,
        max: 0,
        read_only: true,
        keep_history: false,
      });
    const button = (name, type) =>
      feature(name, type, {
        external_id: of(type),
        min: 0,
        max: 1,
        has_feedback: false,
        keep_history: false,
      });
    return {
      name: 'iTunes',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        feature('Playback', MUSIC.PLAYBACK_STATE, {
          external_id: of(MUSIC.PLAYBACK_STATE),
          min: 0,
          max: 3,
          keep_history: false,
        }),
        feature('Volume', MUSIC.VOLUME, {
          external_id: of(MUSIC.VOLUME),
          unit: DEVICE_FEATURE_UNITS.PERCENT,
          min: 0,
          max: 100,
          keep_history: false,
        }),
        feature('Mute', MUSIC.MUTE, {
          external_id: of(MUSIC.MUTE),
          min: 0,
          max: 1,
          keep_history: false,
        }),
        button('Previous track', MUSIC.PREVIOUS),
        button('Next track', MUSIC.NEXT),
        text('Title', MUSIC.TITLE),
        text('Artist', MUSIC.ARTIST),
        text('Album', MUSIC.ALBUM),
      ],
    };
  },

  async onSetValue(gladys, { feature: target, value, config }) {
    const type = target.external_id.slice(target.external_id.lastIndexOf(':') + 1);
    logger.info(`Command ${type} = ${value}`);
    if (type === MUSIC.PLAYBACK_STATE) {
      if (value === MUSIC_PLAYBACK_STATE.PLAYING) await itunes.play(config);
      else await itunes.pause(config);
    } else if (type === MUSIC.VOLUME) {
      await itunes.setVolume(config, Number(value));
    } else if (type === MUSIC.MUTE) {
      await itunes.setMuted(config, value === 1);
    } else if (type === MUSIC.PREVIOUS) {
      await itunes.previous(config);
    } else if (type === MUSIC.NEXT) {
      await itunes.next(config);
    } else {
      throw new Error(`Feature ${type} is not controllable`);
    }
    await this.onPoll(gladys, config);
  },

  /** Read iTunes, publish what changed, fire the scene triggers. */
  async onPoll(gladys, config) {
    if (!itunes.isConfigured(config)) {
      return;
    }
    const now = await itunes.getNowPlaying(config);
    // Feature ids follow `${device}:${type}`, the convention publishNowPlaying expects.
    const { ids } = featureIds(gladys);
    await gladys.publishNowPlaying(ids.device, {
      playback_state: PLAYBACK_STATE[now.state],
      title: now.title,
      artist: now.artist,
      album: now.album,
      volume: now.volume,
      mute: now.muted,
    });
    // First read after a start only records the reference: no event for it.
    if (last.state !== null) {
      if (now.title !== last.title && now.title !== '') {
        await gladys.publishSceneEvent(TRACK_CHANGED_TRIGGER, {
          device: ids.device,
          title: now.title,
          artist: now.artist,
          album: now.album,
        });
      }
      if (now.state !== last.state) {
        await gladys.publishSceneEvent(PLAYBACK_CHANGED_TRIGGER, {
          device: ids.device,
          state: now.state,
        });
      }
    }
    last = { title: now.title, state: now.state };
  },
};
