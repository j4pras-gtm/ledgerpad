# Deploy the Ledgerpad lite chassis to Railway

One service, one port, one volume. Secrets go in as **Railway variables**, never in chat, never in
the repo. Everything below is manual — Railway needs your account; no step here needs one before
you are ready.

## What you need

- A Railway account (<https://railway.app>).
- A private GitHub repo — `j4pras-gtm/ledgerpad`.
- One OpenRouter key, created fresh for this deployment (rotate-on-expose rule: never paste it
  in chat; enter it only in Railway's variable UI).

## Steps

1. **Push the fork.** `j4pras-gtm/ledgerpad` already holds it (main branch); re-push any updates.
   `Dockerfile`, `railway.json`, `LICENSE`, `NOTICE` must all be at the repo root.

2. **New project.** Railway → *New Project* → *Deploy from GitHub repo* → pick the fork.
   Railway reads `railway.json` (Dockerfile builder, start command, healthcheck on
   `/api/health`, restart policy) with no further configuration.

3. **Attach a volume.** Service → *Settings* → *Volumes* → *New* → mount path
   **`/data`**. This is where the SQLite database, key file and sandboxes live. Without it all
   state dies on every deploy.

4. **Set variables.** Service → *Variables* → add:

   | Variable | Value | Note |
   |---|---|---|
   | `FERRUM_OPENROUTER_KEY` | `sk-or-v1-…` | Seeded into the app's key store at boot; never shown again |
   | `FERRUM_DEFAULT_MODEL` | `openai/gpt-oss-20b` | The funded default; every column shows it as "Assistant" |
   | `FERRUM_MONTHLY_USD_CAP` | `5.00` | Monthly spend ceiling, USD. Tune to taste |
   | `LITE_SUPPORT_LINK` | *(optional)* `mailto:…` | Nothing renders without it (no upstream support route) |
   | `LITE_BRAND_NAME` | *(optional)* `Ledgerpad` | What the app calls itself; served from `/api/session`, so it never needs a rebuild |

   `FERRUM_HOST`, `FERRUM_DATA_DIR`, `PORT` are already set by `railway.json`.

5. **Set a spend cap at the provider too.** In OpenRouter → *Limits* → set a hard monthly limit
   on the key (e.g. $10). The in-app cap is the soft line; the provider cap is the wall.

6. **Deploy → claim the instance.** Open the generated URL immediately after the successful
   deploy. Because nobody has signed in yet, the instance is OPEN — the first account created
   becomes the **owner** and turns sign-in on for everyone. Do this within minutes of deploy,
   and never leave an unclaimed instance sitting on a public URL.

7. **Invite users.** Owner → People → send invites (7-day links). Members see "Assistant
   (included)" and every column runs with the fixed model on your key, under the monthly cap.

## Behaviour when the cap is reached

Run creation for AI/agent columns is refused with one sentence ("monthly limit … resets at the
start of the next month"). Non-AI columns keep working. The recovery lever is the variable —
raise `FERRUM_MONTHLY_USD_CAP` in Railway and redeploy; no rebuild needed.

## Local dry-run (no Railway)

```powershell
cd ledgerpad
npm install
npm run web:build
$env:FERRUM_DATA_DIR="$env:TEMP\lite"; $env:FERRUM_HOST="0.0.0.0"; $env:PORT="4317"
npm start    # then claim http://localhost:4317
```

## What this slice does NOT do

- No per-user row quotas (instance-level dollar cap only) — v2.
- No billing/credit-card integration — bands live in .env config until volume proves out.
- No search-provider wildfire (Firecrawl/Apify) columns pre-wired — the starter table uses the
  AI lane; discovery columns land in the next slice.
