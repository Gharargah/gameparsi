# Changelog

All notable changes to GameParsi are documented here.
Format based on [Keep a Changelog](https://keepachangelog.com/).
This project adheres to [Semantic Versioning](https://semver.org/).

## [2.0.0] — 2025-12-01

### Added
- `.gitignore` with secrets, node_modules, wrangler artifacts
- `public/fonts/README.md` with instructions for self-hosted fonts
- `public/favicon.svg` (SVG favicon, no binary needed)
- `CHANGELOG.md` (this file)
- Version badges in README.md and README.fa.md
- Dependency-free QR code generator in `src/qr.js`

### Changed
- Renamed `Structure.md` → `STRUCTURE.md` (consistency)
- Bumped version from 1.0.0 to 2.0.0

### Removed
- `Game/To/` (invalid game folder — missing meta.json/index.js)
- `src/templates/create.js` (moved into Game/message/ if applicable)
- `src/templates/receive.js` (moved into Game/message/ if applicable)
- `@goker/qr-code` dependency (replaced with internal implementation)

### Fixed
- `src/qr.js` no longer imports a package that isn't in package.json
- Repository structure now matches STRUCTURE.md exactly

### Security
- Confirmed `.dev.vars` is not tracked
- Confirmed no real secrets in committed files

## [1.0.0] — Initial release
- Initial GameParsi platform
- "I Have a Message" game (3-step flow)
- Bilingual UI (fa/en)
- Admin panel with JWT auth
- Cloudflare Workers + KV
