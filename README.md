# email-validation.org for Nuxt

Check the email address of a sign-up, contact or newsletter form in a Nuxt **server route** (Nuxt 4.5.1 or later, Nitro,
h3 1.15.9 or later 1.x) with the [email-validation.org](https://email-validation.org) API before your code runs.

Install it in your Nuxt app (it has no dependencies; `h3` is a peer your app already has):

```bash
npm install @email-validation/nuxt
```

We ran it in a small app on Nuxt 4.7.1 (h3 1.15.11) on January 1, 2027, built and served on Node.js 24, with a stand-in
for our API. We have not yet tried it in a browser or in a real production app.

**Have a Nuxt older than 4.5.1? Update it: `npm install nuxt@4`.** Older versions have [published
weaknesses](https://github.com/nuxt/nuxt/security/advisories) of high severity.

**Have an h3 older than 1.15.9 (`npm ls h3` shows it)? Update it: `npm update h3`.** Older versions have [published
weaknesses](https://github.com/h3js/h3/security/advisories) of high severity, in h3 itself and not in this package.

- **Server only.** The key is read from `EV_API_KEY` on the server (or the `apiKey` option). Use it under `server/`
  only, never in a page, component or composable: in a browser bundle the package throws at once. On a deployment
  without `process.env` (Cloudflare and other edge presets), pass `apiKey` from `useRuntimeConfig(event)` and `region`
  beside it, inside the handler: `{ apiKey: useRuntimeConfig(event).evApiKey, region: 'eu' }`.
- **Fails open.** If our API cannot answer (timeout, network, our error, no key, a 429 pause), the route goes on as
  if the address were fine. `failOpen: false` refuses instead, with status 503.
- **Stops `invalid` and `disposable` by default** (`stopOn` changes it; `stopOnRemove: true` also stops
  known spam traps and complainers, which are `valid` with the action `remove`; an `unknown` caused by our
  own timeout or error never stops anyone).
- **Says when it cannot check.** With a missing or refused key, or no credits left, every address goes through and your
  server's log has one line, at most one an hour from each running instance, that starts with
  `email-validation.org: addresses are not checked`.
- **Never logs the address or the key.** The address and the key never reach a log, an error or the outcome you get (only the
  suggested correction, in `didYouMean` and in our own `message`, is an address: show it, do not log it).

## Quickstart

```ts
// server/utils/email.ts (Nuxt auto-imports server/utils)
import { createEmailAssert } from '@email-validation/nuxt';

export const assertEmail = createEmailAssert({ stopOnRemove: true }); // once: a 429 pause is shared by its requests
```

```ts
// server/api/signup.post.ts
export default defineEventHandler(async (event) => {
  const body = await readBody(event); // JSON or a URL-encoded form
  await assertEmail(body?.email); // throws 422 for a stopped address
  // … create the account
  return { ok: true };
});
```

A stopped address throws h3's `createError({ statusCode: 422, statusMessage: 'Unprocessable Entity', message,
data: { emailError: { field, code, message } } })`, which Nitro answers as JSON with that status. In the page:

```ts
try {
  await $fetch('/api/signup', { method: 'POST', body: { email } });
} catch (error) {
  message.value = error.data?.message; // the sentence for the person
}
```

`code` is `email_invalid`, `email_disposable`, `email_refused` (stopped only by `stopOnRemove`), `email_catch_all`, `email_unknown` or `email_unavailable`. For your own
answer instead, `createEmailCheck(options)` returns the outcome and never throws; `emailError(outcome)` builds the
refusal from a stopped one. `assertEmail(value, { field: 'work_email' })` names another field in the refusal.

## Options

`createEmailAssert(options)` and `createEmailCheck(options)`:

| Option | Default | What it does |
|---|---|---|
| `apiKey` | `EV_API_KEY` | your key; pass `region` beside it (keys need the "Validate addresses" permission) |
| `region` | `EV_REGION`, else `us` | `eu` sends checks to `https://api-eu.email-validation.org` (EU data residency; same key and credits); nothing is checked with any other value, a blank one too |
| `stopOn` | `['invalid', 'disposable']` | the statuses that stop: any of `invalid`, `disposable`, `catch_all`, `unknown`; `[]` stops nothing |
| `stopOnRemove` | `false` | `true`, as in the samples above, also stops every result with the action `remove`, whatever its status and whatever `stopOn` says: a known spam trap or complainer is `valid` with `remove`. An `unknown` result is never stopped by it |
| `failOpen` | `true` | `false`: a check that cannot finish refuses with 503 and `email_unavailable` |
| `timeoutMs` | `8000` | how long the request waits for our answer; nothing is retried |
| `apiTimeout` | `5` | seconds our API may spend on the check (5 to 15) |
| `messages` | the package's | your own sentences, by verdict (`invalid`, `disposable`, `catch_all`, `unknown`, `unavailable`) |
| `onResult` | none | called once with each outcome: never the checked address or the key, but the suggested correction in `didYouMean` and in our own `message` is an address too, so do not log these two; its errors are ignored |
| `fetch` | global `fetch` | for tests |

## What it does

One `POST /v1/validate` per call, to `https://api.email-validation.org` (or the EU host) only, with
`Authorization: Bearer <key>`, `User-Agent: email-validation-nuxt/<version>`, the body `{"email": …, "timeout": 5}`,
and redirects never followed. Not an address (`malformed`) or no value (`no_email`): nothing is sent and the route
goes on; a file, or a list with an `@` in it, is refused unless `stopOn` is empty and `stopOnRemove` is off. After a 429 or 503 no
check is sent for the `Retry-After` time (30 seconds without one, at most 300). The
outcome and the thrown error never hold the address or the key. The package does not read the request body itself:
you pass the value, so h3's own body cache and limits apply as usual.

## Without `process.env`: pass the key and the region together

The package reads `EV_API_KEY` and `EV_REGION` from `process.env` only. Where your settings come from the framework
(on Cloudflare, for example), pass both:

```ts
// nuxt.config.ts: runtimeConfig: { evApiKey: '' }; Nuxt fills it from NUXT_EV_API_KEY, not from EV_API_KEY
export default defineEventHandler(async (event) => {
  const { evApiKey } = useRuntimeConfig(event);
  const assertEmail = createEmailAssert({ apiKey: evApiKey, region: 'eu', stopOnRemove: true }); // or 'us'
  // …
});
```

With the key alone, the package says once in the log that no region was given, and checks in the US. With a blank region
nothing is checked.
If you keep the region in `runtimeConfig` too, write `'us'` or `'eu'` there: Nuxt hands over a blank default as it is.

## Licence

MIT: see [LICENSE](LICENSE) (copyright Email Validation LLC).
