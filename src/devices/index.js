// Device registry: the integration exposes ONE device, the iTunes player.

import { itunesPlayer } from './player.js';

export const DEVICE_BLUEPRINTS = [itunesPlayer];

// Scene trigger keys the devices fire: each must be declared in the manifest.
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

export function buildDiscoveredDevices(gladys) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys));
}

export function findBlueprintByDevice(gladys, device) {
  return DEVICE_BLUEPRINTS.find((bp) => bp.deviceExternalId(gladys) === device.external_id);
}
