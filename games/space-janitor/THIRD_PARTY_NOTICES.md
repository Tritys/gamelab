# Third-party notices / Сторонние компоненты

Space Janitor v0.1.0 — audit 2026-12-11. The following licenses apply separately from the original-game license.

| Component | Evidence and scope | License file / upstream |
|---|---|---|
| Phaser 3.90.0 | `vendor/phaser-0YPJO2g1.js`, VERSION 3.90.0; identical to Survival Clicker distribution | MIT: `licenses/Phaser-3.90.0-MIT.txt`; https://github.com/phaserjs/phaser/blob/v3.90.0/LICENSE.md |
| Phaser bundled contributions | Existing @copyright and @license comments retained in the same bundle | `licenses/Phaser-embedded-MIT-notices.txt`; see original source comments |
| EventEmitter3 | implementation in bundle; version 5.0.4 from Survival Clicker package-lock.json (not independently pinned in the bundle) | MIT: `licenses/EventEmitter3-5.0.4-MIT.txt`; https://github.com/primus/eventemitter3/blob/5.0.4/LICENSE |
| Matter.js | bundled code declares 0.20.0; Phaser-adapted copy | MIT: `licenses/Matter-js-0.20.0-MIT.txt`; https://github.com/liabru/matter-js/blob/0.20.0/LICENSE |
| Earcut | bundled polygon triangulation module; Phaser v3.90.0 source identifies Earcut 2.2.4 | ISC: `licenses/Earcut-2.2.4-ISC.txt`; https://github.com/phaserjs/phaser/blob/v3.90.0/src/geom/polygon/Earcut.js |
| Survival Clicker | `src/core/AudioManager.js`, adapted `src/platform/YandexPlatform.js`, `vendor/PhaserRuntime.js`; legacy LICENSE also shipped at root of Space Janitor v0.1.0 | `licenses/Legacy-MIT-as-distributed.txt`; `licenses/Legacy-MIT-standard-reference.txt` (reference only) |
| Yandex Games SDK | runtime script `/sdk.js`, not redistributed in archive | https://yandex.ru/legal/licensegames/ru/ ; https://yandex.ru/legal/yandexgames/ru/ ; https://yandex.ru/dev/games/doc/ru/sdk |
| Browser/system fonts and glyphs | Arial, system-ui, -apple-system, sans-serif; no font files redistributed | supplied by the device; no claim of ownership |

Bundle SHA-256: `3c73b8d15f22eb21b75a78f863fa809a5f19a8539228d4bb14f2aa115f743b91`.

The original bundle is an inherited minified ESM build, not a byte-for-byte authenticated upstream distribution. It lacks a complete build provenance manifest; further embedded or bundler code may be present. The list records verified findings, not a complete SBOM certification. For final release, rebuild from a pinned verified source/package, preserve upstream headers and inspect all embedded components and build helpers, including Vite/Rollup-generated helpers if retained. Do not remove prior copyright notices.

No separately distributed external art/audio/font files were found in the audited archives. Phaser includes built-in data-URI textures covered by applicable upstream notices; these are not claimed as original game art.

## Version 1.0.0 — Orbital Salvager
The original generated SVG assets in `assets/` were created by `scripts/generate-art.py`; no external artwork or fonts were imported. The existing synthesised Web Audio sounds and Phaser runtime are retained. The save key and cloud identifier retain their previous names for migration. The old MIT grant remains applicable to the previously distributed code; the project licence does not revoke those rights. The name is a working title, not a verified trademark clearance. The vendor bundle is unchanged from 0.1.0; dependency versions in the previous audit are not an independent byte-for-byte reconstruction.
