# Accounts and sync: a plan (draft)

**Status:** parked until an official launch (Edvard, 2026-12-12): no hosting or server choice before then. Nothing is built. Decisions A1–A5 at the end; A4 (cooldown) needs no account.

## What an account is for
- **One thing at first: your progress survives a lost or new phone.** Today that needs a manual backup file.
- Not at first: friends, profiles, content statistics. Never: leaderboards.
- The app stays local-first. The event log on the phone is the master record. The app works fully offline and without an account ("fortsätt utan konto"), and it is offered after the first lesson, never as a sign-up wall.

## Why sync is easy here
- Progress is an append-only event log, and import already merges by event id (`app/src/storage/backup.ts`): importing the same backup twice adds nothing.
- So sync = upload the events the server lacks, download the ones the phone lacks, merge. Two phones can never conflict, because events are only added. Only settings need a rule (the latest change wins).
- **Size:** Edvard's heavy test day was 922 events, 165 KB (about 180 bytes per event). A daily learner doing one lesson and some dojo might make 100–150 events a day: roughly 5–10 MB a year as JSON, much less compressed. 10 learners: trivial. 1,000 learners: several GB a year, beyond any free tier.

## Options for the server
| | A. No server (today) | B. Supabase, EU region | C. PocketBase on a Hetzner server |
|---|---|---|---|
| What | Manual backup file, shared to Drive or mail | Hosted database + login (Postgres) | One small program on a rented EU server |
| Cost | 0 kr | Free tier: 0.5 GB database, 50,000 monthly users; **a free project pauses after a week without activity**; Pro from $25/month (about 270 kr, over the 200 kr rule) | About €4/month (about 45 kr) + backups |
| Your time | None | Low: no server to keep running | Updates, backups, restore tests, security: yours |
| Hand-over to a colleague | Nothing to hand over | Easy (a web console, documented) | Harder (a server someone must look after) |
| Data in the EU | Stays on the phone | Choose an EU region (Frankfurt); US company, so a DPA with standard clauses | EU company, EU server |
| Main risk | Learner forgets to back up | Access rules must be right, or users read each other's data | A forgotten server: unpatched, unbacked-up |

Firebase (Google) works the same way as B, with a free tier and EU locations. I left it out: it's a second US vendor, and its data model fits an append-only log less well than a plain table.

**Recommendation: B, Supabase in an EU region,** for the first 10–50 users. Build the sync so the server is replaceable: it only stores rows of `{user, event id, event JSON}`, so moving to C later is an export and an import.
- The weekly pause doesn't matter during a test with active users, and a paused project keeps its data.
- Before more users than the free tier holds, decide between Pro (or C) and a price.

## Login
- **Email with a one-time link (magic link):** no passwords to store or leak, and nothing to remember. Recommended.
- Google sign-in later if people ask for it.
- Not: username + password (password resets, leaks).

## How it fails, and who finds out
- **Server down or no network:** the app works as today; sync retries later; a quiet note in Settings says "Senast synkad: …". It never blocks a lesson.
- **Wrong access rules:** the worst failure (one learner reads another's answers). Guard: database rules that let a user read and write only their own rows, plus an automatic test that logs in as user A and tries to read user B's rows.
- **Server loses data:** the phones still hold everything; the next sync uploads it again.
- **Lost login email:** the account can't be reached, but the phone still has the progress; the manual backup still works.
- **Edvard finds out:** a sync-error count in the server console; no tracking of learners.

## Data rules (from the panel, kept)
- Sync is backup only. With accounts, Edvard becomes data controller: privacy notice in Swedish, a DPA with the host, in-app export and "radera mitt konto", breach report to IMY within 72 hours, EU hosting.
- Never send learner notes (`note` events' text) off the phone. Exclude them from sync, or encrypt them on the phone first.
- No content statistics without opt-in, and then only aggregated (≥ ~10 learners per figure).
- Minors: Saga-type learners are 16. Check the Swedish age for consenting alone to an online service (believed to be 13) before launch.

## The 6-hour cooldown (Edvard)
- After a lesson is passed, it can't be retaken for 6 hours, so a retry tests memory, not the last five minutes.
- **It doesn't need accounts.** It can be built now from the local log (`lesson-finish` events). The only gap: changing the phone's clock or reinstalling gets round it, which matters little for adults who "should know better".
- Open: does it apply to a *failed* lesson too? The phone-test case was failed lessons retaken at once (L002 4/7 → 7/7 in 1 minute). I'd apply it to failed lessons, maybe shorter (e.g. 1 hour), and leave passed lessons free to replay as practice.

## Order of work (when Edvard says go)
1. The cooldown, locally (small; no account needed).
2. The friends' test runs without accounts (backup files with the consent text in long memory).
3. Privacy notice and DPA, before any server stores anything.
4. Accounts: magic-link login, event sync, "radera mitt konto", the access-rule test. About 2–3 sessions.
5. Later, separately: streaks (their own plan), content statistics (opt-in).

## Decisions for Edvard
- **A1 When:** after the friends' test (recommended; they can use backup files), or before it?
- **A2 Server:** B Supabase EU (recommended), C PocketBase on Hetzner, or wait.
- **A3 Login:** magic link (recommended), Google, or both.
- **A4 Cooldown:** build it now without accounts? And for failed lessons, passed lessons, or both (recommended: failed, 1 hour)?
- **A5 Learner notes:** keep them off the server (recommended), or encrypt and sync them?

## Sources (checked 2026-12-12)
- Supabase pricing and pausing: https://supabase.com/pricing , https://supabase.com/kb/faqs/platform/free-project-pausing
- Firebase plans and Firestore quotas: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans , https://firebase.google.com/docs/firestore/quotas
- Hetzner prices for a PocketBase server come from third-party guides (https://ossalt.com/guides/self-hosting-guide-pocketbase-2026); check Hetzner's own page before choosing C.
