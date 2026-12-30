import { type EmailCheckOptions, type EmailCheckOutcome } from './check.ts';
export { type Action, API_ORIGINS, createEmailCheck, DEFAULT_API_TIMEOUT, DEFAULT_STOP_ON, DEFAULT_TIMEOUT_MS, describeOutcome, type EmailCheckOptions, type EmailCheckOutcome, type FetchFn, MESSAGES, NEVER_STOP_REASONS, type Region, STATUSES, STOPPABLE, type Status, type StoppableStatus, UNAVAILABLE, type Unchecked, type Verdict, } from './check.ts';
export { PACKAGE, USER_AGENT, VERSION } from './version.ts';
/** What the error's `data` holds after a refusal (the client's `$fetch` error: `error.data.data.emailError`). */
export interface EmailError {
    /** The field that holds the address (the `field` you passed, else `email`). */
    field: string;
    /** `email_invalid`, `email_disposable`, `email_refused`, `email_catch_all`, `email_unknown` or `email_unavailable`. */
    code: string;
    /** The sentence for the person (yours from `messages`, else the package's). */
    message: string;
}
/**
 * The refusal for a stopped outcome, as h3's error: `createError({ statusCode: 422, statusMessage, message,
 * data: { emailError } })` (503 for `unavailable`, with `failOpen: false`). Throw it from a handler. Throws a
 * TypeError for an outcome that is not stopped (a programming error).
 */
export declare function emailError(outcome: EmailCheckOutcome, { field }?: {
    field?: string;
}): import("h3").H3Error<{
    emailError: EmailError;
}>;
/**
 * A check that throws for a stopped address: build it once in `server/utils/` and call it with the value from
 * `readBody(event)` (or `readFormData(event)`). It resolves with the outcome when the address may go on (checked and
 * fine, or not checked: see `failOpen`), and rejects with {@link emailError} when it is stopped.
 */
export declare function createEmailAssert(options?: EmailCheckOptions): (email: unknown, at?: {
    field?: string;
}) => Promise<EmailCheckOutcome>;
