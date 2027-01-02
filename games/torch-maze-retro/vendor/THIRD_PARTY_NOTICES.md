# Third-party notices — Last Torch Retro Edition 1.0.0

The game-specific proprietary license does not apply to third-party components.
The following notices supplement, not replace, copyright headers in the distributed code.

Runtime: `vendor/phaser-0YPJO2g1.js` (1,481,766 bytes), Phaser 3.90.0.
SHA-256: `3c73b8d15f22eb21b75a78f863fa809a5f19a8539228d4bb14f2aa115f743b91`.
The file is byte-identical to the runtime in the supplied Last Island 1.2.1 archive. It is a repackaged build, not verified byte-for-byte against upstream distribution.

| Component | License file | Upstream reference |
|---|---|---|
| Phaser 3.90.0 | licenses/Phaser-MIT.txt | https://github.com/phaserjs/phaser/blob/v3.90.0/LICENSE.md |
| EventEmitter3 (5.x; Last Island lock lists 5.0.4; exact bundled patch unverified) | licenses/EventEmitter3-MIT.txt | https://github.com/primus/eventemitter3/blob/5.0.4/LICENSE |
| Matter.js 0.20.0 (Phaser fork) | licenses/Matter-MIT.txt | https://github.com/liabru/matter-js/blob/0.20.0/LICENSE |
| Earcut 2.2.4 (Phaser adaptation) | licenses/Earcut-ISC.txt | https://github.com/phaserjs/phaser/blob/v3.90.0/src/geom/polygon/Earcut.js |
| RBush (Phaser adaptation; upstream version unverified) | licenses/RBush-MIT.txt | https://github.com/mourner/rbush/blob/v2.0.2/LICENSE |
| Quickselect (Phaser adaptation; upstream version unverified) | licenses/Quickselect-ISC.txt | https://github.com/mourner/quickselect/blob/v1.1.1/LICENSE |

Additional copyright notices present in the existing runtime include 2013–2025 Phaser Studio Inc., 2025 Phaser Studio Inc., 2018 and 2021 Photon Storm Ltd., 2013–2023 Photon Storm Ltd., 2024 Photon Storm Ltd., 2021 RoboWhale, and 2018 CodeAndWeb GmbH; retain the original headers. Their observed headers specify MIT. See Phaser-MIT.txt for the MIT terms. The original project notice is retained in ORIGINAL_NOTICE_v1.0.0.txt.

The runtime also contains built-in default textures and fallback images supplied by Phaser. They are not independently licensed game sprite packs.

Yandex Games SDK is loaded from the platform at /sdk.js, not redistributed in the game archives. Its use is governed by https://yandex.ru/legal/licensegames/ru/ and platform terms.

System fonts are named in CSS only; no font files are distributed. Browser-provided glyphs and emoji are not claimed as game-owned assets. Optional esbuild is a build tool, not shipped in these archives; MIT, https://github.com/evanw/esbuild. If distributing installed dependencies, preserve their own notices.

IMPORTANT: This is a supplemental notice set derived from the inspected bundle and upstream sources, not a certified complete SBOM. The inherited minified build lacks reproducible provenance. Before commercial release, verify all embedded modules against a reproducible official Phaser build and retain any additional required notices. If any Last Island MIT-licensed code beyond the engine was reused, retain its original MIT notices for that portion; the proprietary game license cannot revoke those rights.
