# Quickstart — your first table

1. Sign in with the link you were sent.
2. Add a table → paste or import your CSV (`contacts-starter.csv` beside this file is an example).
3. Add the columns below (Add column → type its name). Choose **Assistant** — no model picker,
   no key, no settings. It is included.

## The starter recipe: Contact Enrichment

| Column name | Type | Prompt |
|---|---|---|
| Company Summary | AI | `In one sentence: what does this company do? Use the name in Name and the website if present.` |
| People Fit | AI (truth/rule) | `Count the words "DIRECTOR", "OWNER", "FOUNDER", "HEAD" in Title case-insensitively as a set; reply "yes" if at least one appears, otherwise "no".` |
| Sort 1 | Rule (deterministic) | `3 if People Fit is "yes" AND Title contains a decision-maker word exactly; 2 if People Fit is "yes"; 1 otherwise` |

Why the third column is a rule, not AI: labels inherit from observations you can audit, and a
deterministic rule costs nothing per row — the scoring stays exactly the same on row 1 and row
100,000. This matches the two-tier discipline: exact match scores highest; a fuzzy mention does
not outrank it.

## The cost picture

- Software: free.
- Rows you do not process cost nothing. Columns that don't change don't re-run (skip-unchanged).
- Every AI answer spends a fraction of a cent on the included model. The workspace has a monthly
  limit owned by the operator; if it ever stops, you'll see one sentence telling you why and when
  it resets.

## Rules of the road

- Run one person's rows at a time, after their rows are loaded — saves versus re-running from scratch.
- Nothing reads your data for training; answers generate per cell, in the moment.
