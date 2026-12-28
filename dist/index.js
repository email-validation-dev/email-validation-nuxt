/**
 * `@email-validation/nuxt`: check the email address of a Nuxt server route (Nuxt 4, Nitro, h3 1.x) with the
 * email-validation.org API before your code runs. Server only: use it under `server/`; the key comes from
 * `EV_API_KEY` or the `apiKey` option.
 *
 * - `createEmailAssert(options)`: `await assertEmail(body.email)` throws h3's `createError` (422) for a stopped
 *   address, and returns the outcome otherwise;
 * - `createEmailCheck(options)`: the check on its own (never throws), for your own answer.
 */
import { createError } from 'h3';
import { createEmailCheck } from './check.js';
import { PACKAGE } from './version.js';
export { API_ORIGINS, createEmailCheck, DEFAULT_API_TIMEOUT, DEFAULT_STOP_ON, DEFAULT_TIMEOUT_MS, describeOutcome, MESSAGES, NEVER_STOP_REASONS, STATUSES, STOPPABLE, UNAVAILABLE, } from './check.js';
export { PACKAGE, USER_AGENT, VERSION } from './version.js';
/**
 * The refusal for a stopped outcome, as h3's error: `createError({ statusCode: 422, statusMessage, message,
 * data: { emailError } })` (503 for `unavailable`, with `failOpen: false`). Throw it from a handler. Throws a
 * TypeError for an outcome that is not stopped (a programming error).
 */
export function emailError(outcome, { field = 'email' } = {}) {
    if (!outcome?.stop || !outcome.code || !outcome.message) {
        throw new TypeError(`${PACKAGE}: emailError takes a stopped outcome (outcome.stop is true).`);
    }
    const unavailable = outcome.verdict === 'unavailable';
    const detail = { field, code: outcome.code, message: outcome.message };
    return createError({
        statusCode: unavailable ? 503 : 422,
        statusMessage: unavailable ? 'Service Unavailable' : 'Unprocessable Entity',
        message: outcome.message,
        data: { emailError: detail },
    });
}
/**
 * A check that throws for a stopped address: build it once in `server/utils/` and call it with the value from
 * `readBody(event)` (or `readFormData(event)`). It resolves with the outcome when the address may go on (checked and
 * fine, or not checked: see `failOpen`), and rejects with {@link emailError} when it is stopped.
 */
export function createEmailAssert(options = {}) {
    const check = createEmailCheck(options);
    return async (email, at = {}) => {
        if (at === null || typeof at !== 'object')
            throw new TypeError(`${PACKAGE}: the second argument must be an object.`);
        if (at.field !== undefined && (typeof at.field !== 'string' || at.field === '')) {
            throw new TypeError(`${PACKAGE}: field must be a field name.`);
        }
        const outcome = await check(email);
        if (outcome.stop)
            throw emailError(outcome, { field: at.field ?? 'email' });
        return outcome;
    };
}
