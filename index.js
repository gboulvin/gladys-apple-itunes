// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration.
//
// Role of this file: wire the SDK to the device catalog (src/devices/). It holds
// NO hardware logic: all the control "work" lives in the device modules. This
// file only:
//   1. instantiates the SDK (connection, auth, reconnection: handled for you);
//   2. registers the event handlers BEFORE connect();
//   3. connects and publishes the discovered devices.
//
// Environment variables provided by the Gladys supervisor to the container:
//   - GLADYS_HOST_API_URL         (host API URL)
//   - GLADYS_INTEGRATION_TOKEN    (integration-scoped JWT)
//   - GLADYS_INTEGRATION_SELECTOR (integration identifier)
// The SDK reads them automatically: `new GladysIntegration()` is enough.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { MESSAGES } from './src/messages.js';
import * as itunes from './src/itunes.js';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  findBlueprintByDevice,
} from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered devices');
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys));
});

gladys.onSetValue(async (device, feature, value) => {
  logger.info(`onSetValue <- ${feature.external_id} = ${value}`);
  const blueprint = findBlueprintByDevice(gladys, device);
  if (!blueprint || typeof blueprint.onSetValue !== 'function') {
    throw new Error(`No command handler for ${device.external_id}`);
  }
  await blueprint.onSetValue(gladys, { device, feature, value, config });
});

// Gladys polls once a minute; the player publishes only what changed.
gladys.onPoll(async (device) => {
  const blueprint = findBlueprintByDevice(gladys, device);
  if (blueprint && typeof blueprint.onPoll === 'function') {
    await blueprint.onPoll(gladys, config);
  }
});

// Configuration screen button: check the connection to the iTunes server.
gladys.onAction('test_connection', async () => {
  if (!itunes.isConfigured(config)) {
    return MESSAGES.notConfigured;
  }
  const now = await itunes.getNowPlaying(config);
  return {
    en: `Connected to iTunes (${now.state}).`,
    fr: `Connecté à iTunes (${now.state}).`,
    de: `Mit iTunes verbunden (${now.state}).`,
    es: `Conectado a iTunes (${now.state}).`,
  };
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, config }),
  );
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  refreshWidgets(gladys);
  await refreshState();
});

// Read iTunes right away so the states are fresh; an unreachable server is not
// fatal, the next poll retries.
async function refreshState() {
  try {
    for (const bp of DEVICE_BLUEPRINTS) {
      await bp.onPoll?.(gladys, config);
    }
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.warn(`iTunes server unreachable: ${err.message}`);
    await gladys
      .setConnectionStatus(false, {
        en: 'The iTunes server does not answer, check the address and that iTunes is running.',
        fr: "Le serveur iTunes ne répond pas, vérifiez l'adresse et qu'iTunes est lancé.",
        de: 'Der iTunes-Server antwortet nicht, prüfen Sie die Adresse und ob iTunes läuft.',
        es: 'El servidor iTunes no responde, compruebe la dirección y que iTunes esté abierto.',
      })
      .catch(() => {});
  }
}

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys));
    refreshWidgets(gladys);
    await refreshState();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Apple iTunes integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
