# Changelog

All notable changes to this package are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the package uses [Semantic Versioning](https://semver.org/).

## [0.0.2] - 2026-12-04

### Fixed

- Requests without a body (`numbers.releaseItem`, `numbers.resendItem` and other body-less `POST` calls) no longer send `Content-Type: application/x-www-form-urlencoded`, which the API rejected with `415 unsupported_media_type`.

## [0.0.1] - 2026-12-03

### Added

- First public release.
