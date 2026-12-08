# Apple iTunes

iTunes control on PC: playback, pause, volume, current track and playlists.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Apple iTunes** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

The integration talks to the [itunes-api](https://github.com/maddox/itunes-api) server, which you install on the Windows PC running iTunes (same network as Gladys, local only, no account).

1. Start itunes-api on the PC (port 8181 by default).
2. In the **Configuration** tab, enter the PC address and the port, then save.
3. Click **Test the connection**.

## Usage

Discover the **iTunes** device: playback state, volume, mute, previous/next, title, artist and album. Gladys polls it once a minute and refreshes it right after each command.

## Scenes and dashboards

- **Triggers**: _Track changed_ (variables `title`, `artist`, `album`) and _Playback state changed_ (filter on playing / paused / stopped).
- **Actions**: _Control playback_ (play, pause, next, previous), _Set the volume_ (0-100) and _Play a playlist_ (by name).
- **Widget**: _iTunes now playing_ shows the state, the track and the volume, with previous / play / pause / next buttons.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-apple-itunes/issues).
