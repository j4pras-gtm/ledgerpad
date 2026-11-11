/**
 * The lite deploy's one point of brand truth.
 *
 * Every user-visible name, tagline and support route reads from here, and nothing else in the
 * clients or the engine hardcodes one. Renaming the product is therefore an environment variable
 * (`LITE_BRAND_NAME`) plus a redeploy — no rebuild, no string hunt, no second copy drifting.
 *
 * Import-free, like the engine's other shared modules — a rule enforced by test, because the web
 * client reaches these files through the `@shared` alias which may only contain modules with no
 * imports.
 */

/** The name shown everywhere a person can read: titles, dialogs, marks, answers, invitations. */
export const BRAND_NAME = process.env.LITE_BRAND_NAME ?? "Ledgerpad";

/**
 * Where the Support button in the app bar points, if anywhere. Empty by default on purpose:
 * the upstream route this button once served must never reach this deploy's users, and the only
 * way it does is a deployer choosing a value and entering it here.
 */
export const SUPPORT_LINK = process.env.LITE_SUPPORT_LINK ?? "";

/**
 * What a column's AI answer is called in the UI. The funded, deploy-pinned model is never
 * advertised under its own name; it is whatever FERRUM_DEFAULT_MODEL names under the hood.
 */
export const ASSISTANT_LABEL = process.env.LITE_ASSISTANT_LABEL ?? "Assistant";
