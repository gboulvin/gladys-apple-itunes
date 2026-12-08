// Configuration filled in by the user in Gladys, from the `config_schema` of the
// manifest. Normalized here so the rest of the code never meets `undefined`.

// Must stay consistent with the `default` values of the manifest.
export const DEFAULT_CONFIG = {
  host: '',
  port: 8181, // default port of the itunes-api server
};

/**
 * Merge the user config with the defaults and force the types (a form can send
 * numbers as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const port = Number(raw.port ?? DEFAULT_CONFIG.port);
  return {
    host: String(raw.host ?? DEFAULT_CONFIG.host).trim(),
    port: Number.isInteger(port) && port > 0 && port < 65536 ? port : DEFAULT_CONFIG.port,
  };
}
