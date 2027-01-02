# Changelog

All notable changes to `@email-validation/nuxt`. Semantic Versioning.

## [1.1.4] - 2027-01-02

- Tried in a small app on Nuxt 4.7.1, with a stand-in for our API. The code is the same. Please update
  to 1.1.4.

## [1.1.3] - 2027-01-01

- An answer counts only when it is about the address that was asked and has a status and an action of ours. Any other is
  `unexpected_response`: the address counts as not checked, and `failOpen` decides. Before, its verdict was taken for the
  address that was asked. Our API does not send such an answer. Please update to 1.1.3.

## [1.1.2] - 2027-01-01

- The instructions in the download now install the package from npm. No change in the code. Please update to
  1.1.2.

## [1.1.1] - 2026-12-30

- Clearer documentation of `onResult`. Please do not log `didYouMean` or `message`.

## [1.1.0] - 2026-12-29

- `stopOnRemove`: also refuses every address whose result has the action `remove`, whatever its status and whatever
  `stopOn` says. A known spam trap or complainer is `valid` with the action `remove`; the person gets the code
  `email_refused` and a neutral sentence. An `unknown` result is never refused by it. It is off unless you set it, so
  an update alone refuses nobody else. To turn it on: `createEmailAssert({ stopOnRemove: true })`, as the example now
  does; `createEmailCheck` takes it too. An outcome now also has `action`.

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
