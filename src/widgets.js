// Dashboard widget: what iTunes plays, with transport buttons.

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import * as itunes from './itunes.js';
import { PLAYBACK_COMMANDS } from './scenes.js';
import { MESSAGES } from './messages.js';

const logger = createLogger({ name: 'widgets' });

export const NOW_PLAYING_WIDGET = 'now_playing';

const STATE_LABEL = {
  [itunes.PLAYER_STATES.PLAYING]: {
    value: { en: 'Playing', fr: 'Lecture', de: 'Wiedergabe', es: 'Reproduciendo' },
    color: WIDGET_COLORS.SUCCESS,
  },
  [itunes.PLAYER_STATES.PAUSED]: {
    value: { en: 'Paused', fr: 'En pause', de: 'Pausiert', es: 'En pausa' },
    color: WIDGET_COLORS.WARNING,
  },
  [itunes.PLAYER_STATES.STOPPED]: {
    value: { en: 'Stopped', fr: 'Arrêté', de: 'Gestoppt', es: 'Detenido' },
    color: WIDGET_COLORS.NEUTRAL,
  },
};

const BUTTONS = [
  {
    key: 'previous',
    icon: 'skip-back',
    label: { en: 'Previous', fr: 'Précédent', de: 'Zurück', es: 'Anterior' },
  },
  {
    key: 'play',
    icon: 'play',
    label: { en: 'Play', fr: 'Lecture', de: 'Abspielen', es: 'Reproducir' },
  },
  { key: 'pause', icon: 'pause', label: { en: 'Pause', fr: 'Pause', de: 'Pause', es: 'Pausa' } },
  {
    key: 'next',
    icon: 'skip-forward',
    label: { en: 'Next', fr: 'Suivant', de: 'Weiter', es: 'Siguiente' },
  },
];

const UNREACHABLE = {
  type: 'status',
  items: [
    {
      label: { en: 'iTunes', fr: 'iTunes', de: 'iTunes', es: 'iTunes' },
      icon: 'music',
      value: { en: 'Unreachable', fr: 'Injoignable', de: 'Nicht erreichbar', es: 'Inaccesible' },
      color: WIDGET_COLORS.DANGER,
    },
  ],
};

export const WIDGETS = {
  [NOW_PLAYING_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${NOW_PLAYING_WIDGET}`);
      let status;
      if (!itunes.isConfigured(config)) {
        status = UNREACHABLE;
      } else {
        try {
          const now = await itunes.getNowPlaying(config);
          const label = STATE_LABEL[now.state];
          status = {
            type: 'status',
            items: [
              {
                label: { en: 'iTunes', fr: 'iTunes', de: 'iTunes', es: 'iTunes' },
                icon: 'music',
                value: label.value,
                color: label.color,
              },
              {
                label: { en: 'Track', fr: 'Titre', de: 'Titel', es: 'Pista' },
                icon: 'disc',
                value: now.title ? `${now.title}${now.artist ? ` - ${now.artist}` : ''}` : '-',
                color: WIDGET_COLORS.NEUTRAL,
              },
              {
                label: { en: 'Volume', fr: 'Volume', de: 'Lautstärke', es: 'Volumen' },
                icon: 'volume-2',
                value: now.muted ? '0 %' : `${now.volume} %`,
                color: WIDGET_COLORS.NEUTRAL,
              },
            ],
          };
        } catch (err) {
          logger.warn(`iTunes unreachable: ${err.message}`);
          status = UNREACHABLE;
        }
      }
      return {
        ttl_seconds: 30,
        components: [
          status,
          ...BUTTONS.map(({ key, icon, label }) => ({
            type: 'button',
            label,
            icon,
            style: 'secondary',
            action: { key, params: {} },
          })),
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${NOW_PLAYING_WIDGET}.${actionKey}`);
      const run = PLAYBACK_COMMANDS[actionKey];
      if (!run) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      if (!itunes.isConfigured(config)) {
        return MESSAGES.notConfigured;
      }
      await run(config);
      return MESSAGES.done;
    },
  },
};

/** Ask the core to re-pull the widgets now (after a config change). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
