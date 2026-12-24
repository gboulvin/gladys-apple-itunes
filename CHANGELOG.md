# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-08

### Added

- First version of the Apple iTunes integration, created from the Gladys JavaScript template.
- iTunes player device (music category): playback state, volume, mute, previous/next, title, artist, album, read through the local itunes-api server.
- Scene triggers `track_changed` and `playback_changed`, scene actions `playback_control`, `set_volume` and `play_playlist`, and the `now_playing` dashboard widget.
- "Test the connection" button, and manifest texts in English, French, German and Spanish.

### Changed

- The SDK `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

### Removed

- The template's demo devices, weather provider, scene trigger/action and widget.

[Unreleased]: https://github.com/gboulvin/gladys-apple-itunes/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-apple-itunes/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-apple-itunes/releases/tag/v1.1.0
