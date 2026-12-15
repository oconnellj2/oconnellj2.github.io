# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 2.0.0 - 2026-12-14

### Added

- Functional and accessibility tests that run before every deploy.
- A button for a new password, lengths up to 64, and a button to pause the greeting.
- A content security policy.

### Changed

- Rebuilt on Vite, TypeScript, Tailwind CSS and shadcn/ui in black and white.
- The font is now Geist.
- GitHub Actions deploys the site from `main`.

### Removed

- The resume, the unlisted SGOMS page and unused dependencies.

### Fixed

- Passwords come from a cryptographically secure random number generator.
- WiFi QR codes escape special characters and support open networks.
- The 52 bit example takes 260 days to crack, not 75 minutes.
- Zip codes without a place name no longer show a blank label.

## 1.1.0 - 2024-07-12

### Added

- Added CHANGELOG.
- Add Password generator project.

### Changed

- Updated dependencies.
- Remove un-used fonts.
- Clean up nav bar.
- Remove un-used features.

## 1.0.0 - 2024-04-24

### Added

- Initial deployment.
