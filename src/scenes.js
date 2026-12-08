// Scene actions: commands a scene author places in a scene. Declared in the
// manifest `scene_actions`, registered by index.js. Triggers are fired by
// src/devices/player.js.

import { createLogger } from '@gladysassistant/integration-sdk';
import * as itunes from './itunes.js';

const logger = createLogger({ name: 'scenes' });

export const PLAYBACK_COMMANDS = {
  play: itunes.play,
  pause: itunes.pause,
  next: itunes.next,
  previous: itunes.previous,
};

export const SCENE_ACTIONS = {
  async playback_control(gladys, { fields, config }) {
    logger.info(`Scene action playback_control <- ${fields.command}`);
    const run = PLAYBACK_COMMANDS[fields.command];
    if (!run) {
      throw new Error(`Unknown playback command: ${fields.command}`);
    }
    await run(config);
    return { done: true };
  },

  async set_volume(gladys, { fields, config }) {
    logger.info(`Scene action set_volume <- ${fields.level}`);
    const level = Number(fields.level);
    if (!Number.isFinite(level)) {
      throw new Error('The volume must be a number between 0 and 100');
    }
    await itunes.setVolume(config, level);
    return { volume: Math.min(100, Math.max(0, Math.round(level))) };
  },

  async play_playlist(gladys, { fields, config }) {
    logger.info(`Scene action play_playlist <- ${fields.playlist}`);
    // Not a failure: the scene author gates on the output.
    return { started: await itunes.playPlaylist(config, fields.playlist) };
  },
};
