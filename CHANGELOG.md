# Changelog

All notable changes to this package are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the package uses [Semantic Versioning](https://semver.org/).

## [0.0.5] - 2026-12-31

### Added

- `EmailAccount.aliases`: the other addresses of a Gmail or Outlook mailbox. It is always an array and does not repeat `email`.

### Changed

- API behaviour, available to every SDK version: `emails.getAccount`, `updateAccountMetadata`, `disconnectAccount` and the `email` filter of `listAccounts` also accept an alias. `emails.wait` with an account's `email` matches everything its mailbox receives, including mail sent to aliases; with an alias it matches only mail sent to that alias.

## [0.0.4] - 2026-12-30

### Added

- `captchas.resolve` with `type: "cloudflare_challenge"` accepts `page_url`: the page where the challenge or its Turnstile widget appears, when `website_url` is another address such as an API endpoint. With `page_url`, `user_agent` is only a hint: send later requests with `solution.user_agent`.

## [0.0.3] - 2026-12-07

### Added

- `numbers.waitForSms` accepts `markAsRead`. On device numbers an SMS that arrives while the call waits is marked as read on the phone; `mark_as_read` in the result (`SmsMarkAsReadState`: `scheduled`, `not_authorized`, `unsupported`, `already_received`) tells whether it was scheduled.
- `NumberItem.device.mark_as_read_authorized` tells whether the device app can mark SMS as read.

## [0.0.2] - 2026-12-04

### Fixed

- Requests without a body (`numbers.releaseItem`, `numbers.resendItem` and other body-less `POST` calls) no longer send `Content-Type: application/x-www-form-urlencoded`, which the API rejected with `415 unsupported_media_type`.

## [0.0.1] - 2026-12-03

### Added

- First public release.
