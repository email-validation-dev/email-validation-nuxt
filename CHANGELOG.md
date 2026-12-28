# Changelog

All notable changes to `@email-validation/nuxt`. Semantic Versioning.

## [1.0.4] - 2026-12-25

- Security fixes. Please update to 1.0.4.

## [1.0.3] - 2026-12-24

- Your server's log now says when addresses are not checked because of the API key or the credits, at most once an hour.

## [1.0.2] - 2026-12-22

- Security fixes. Please update to 1.0.2.

## [1.0.1] - 2026-12-22

### Security

- Security fixes. Please update to 1.0.1.

### Changed

- Needs H3 1.15.9 or a later 1.x (Nuxt brings it): the peer range is `^1.15.9` (was `^1.15.0`). On an older one, run
  `npm update h3`. Please also use Nuxt 4.5.1 or later (`npm install nuxt@4`). This package's code is unchanged.

## [1.0.0] - 2026-12-15

First version.

- `createEmailAssert(options)`: `await assertEmail(value)` in a server route throws h3's `createError` (422, with
  `data.emailError`) for a stopped address, and resolves with the outcome otherwise.
- `createEmailCheck(options)` and `emailError(outcome)`: the check on its own and the refusal.
- Stops `invalid` and `disposable` by default; fails open; never logs the address or the key.
