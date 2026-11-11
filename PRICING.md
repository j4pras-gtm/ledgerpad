# Banding scheme (v1 — config only, no billing integration)

Free tier: funded by the operator's single pre-wired key. Higher usage unlocks by moving to
a second key + larger caps — the same binary the chassis already has (env-configured).

| Band | Zone | Monthly spend cap (instance) | Price | Gating mechanism |
|---|---|---|---|---|
| 0 | Trial | $2 | free | `FERRUM_MONTHLY_USD_CAP=2.00` |
| 1 | Free | $5 | free | `FERRUM_MONTHLY_USD_CAP=5.00` |
| 2 | Plus | $25 | charged later | re-deploy with a higher value, or keys per tenant |
| 3 | Business | $100 / api-key-per-seat | charged later | per-person quotas (v2: adds per-user accounting) |

Cap enforcement is at run creation, green-lights non-AI columns, resets monthly, and is
"pause–explain–resume", never a per-row failure. Band changes are a Railway variable + redeploy —
zero code change.

## deliberate v1 runes

- **Ceiling is instance-wide, not per-person.** `usage_daily` has no per-person attribution; keeping
  v1 honest means stating it plainly rather than pretending a row count per user.
- **No AI has a Settings screen.** Every AI call goes through one key/model path (env), so abuse
  surface is one OpenRouter dashboard page with hard provider-side limits.
- **Abuse hypothesis: watching the endpoint, not the key.** Controls that matter: per-run budget
  ceiling, per-model price cap, 30-day cache, skip-unchanged, rate limiter, single cheap model.
  All five already exist in the chassis.
- **Band 2+ moves to keys-per-tenant**, not to "our key but bigger" — cost no longer scales
  non-linearly against goodwill.

## Debt ledger (what must land before charging)

- per-person attribution in `usage_daily` (schema change; upstream module is usage.ts)
- Stripe (or similar) + band selection in deployment config
- tenant-per-key wiring for bands ≥ 2
