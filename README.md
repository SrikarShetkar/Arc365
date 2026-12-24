# Arc365 — The Year of Becoming

A mobile-first, installable personal growth application designed for a 365-day journey beginning **January 1, 2027**. Private by default, accessible on mobile browsers, with optional Supabase authentication and cross-device sync.

## Included

- Premium responsive dashboard and installable PWA manifest, quick mobile navigation.
- Ten growth modules: RawMic, CodeRecall, MindForge, LifeFrames, LeadLab, Ink365, IdeaGym, DecisionVault, MoneyMind, ComfortBreak.
- All ten daily-accessible modules; rotating prompts; completion logs, reflections and time investment.
- 365-day 2027 heatmap, milestones, streaks, progress analytics, practice breakdown.
- Browser-only RawMic video recording with explicit **download to device**; recording is not automatically persisted or synchronized.
- Local-first progress storage, JSON export/import, optional Supabase account sync of practice notes.
- Time capsule messages with future unlock dates **on the same browser** (do not treat as cryptographically sealed); memory archive.
- Optional Gemini **text** feedback with user-supplied, session-only API key; video analysis is not yet implemented.
- Automatic Jan 1 midnight IST launch and countdown. Practice is locked before 2027 and after December 31, 2027.

## Start locally

```bash
npm install
npm run dev
npm test
npm run build
```

## Deployment

Deploy as **Vite** on Vercel with repository root as root directory, build command `npm run build`, output directory `dist`. `vercel.json` handles client-side routes. Set the server-only ARC365_RECEIPT_SECRET environment variable (at least 32 random characters) in Vercel; keep it stable to preserve existing receipts. Local browser mode still requires the server clock and signing endpoint. Use vercel dev for local API integration. Deploying without Supabase is **not sufficient for cross-device synchronization**.

## Secure cloud sync (required to access the same data from a phone and computer)

1. Create a Supabase project.
2. Open the Supabase SQL Editor and run [`supabase/schema.sql`](supabase/schema.sql). Table policies prevent users from reading other users' records.
3. In Supabase Authentication, configure allowed URLs for your Vercel production domain and enable email authentication.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables in Vercel and redeploy. The *anon/publishable* key is fine for the browser with RLS; **never** put a service role or secret key in `VITE_` variables.
5. In Settings, create an account and sign in on your phone and laptop. Text entries synchronize. Locally saved entries are uploaded to Supabase as you save/update them **after sign-in**. Only server-signed records can be restored from a backup; historical dates cannot be re-saved or changed. Run the updated SQL schema before enabling cloud sync.

**Known sync limitations:** Existing local entries may shadow or be shadowed by remote entries when the same day/module exists; last-loaded wins. Time capsule letters and preferences remain local. Cross-device sync is unavailable until a Supabase project has been configured. Offline changes queue only in local storage, not a durable background sync; network failure requires revisiting/saving entries.

## AI feedback

In each module, provide a Gemini API key to review **written reflection text**. The key exists only in current component state and isn't persisted. The Gemini API is invoked directly from the browser; use a restricted/quota-limited key for personal use. A server-side authenticated proxy is recommended before expanding beyond personal use. RawMic video/audio analysis with Gemini is **not implemented** and is explicitly not advertised as complete.

## Privacy & limitations

- The main UI works in a phone browser without an account, using localStorage. Clearing site data or switching devices loses unsynced progress. Export backups regularly.
- RawMic's camera recording requires HTTPS, user consent and a supported browser. It is held in RAM/object URL until download and does **not** become part of history after reloading. Download immediately if you want to preserve a recording.
- Video recording may be memory-intensive for long sessions. Browser compatibility and device storage vary.
- The installable PWA is a web app; there is no offline service-worker cache in this release. It still requires network to reload the site.
- Practice dates are assigned by the server in IST; the API rejects submissions outside 2027 and stale/explicit dates. Any of the ten modules counts toward an active day. Signed receipts protect date/content integrity, including backup imports. The browser remains the storage authority in local mode: receipts do not prove that practice occurred, prevent local deletion, or bind records to an authenticated account. Unsigned V1 practice records are excluded from the official 2027 journey; V1 storage is left untouched.
- The "lock" on a future letter is an in-app display restriction, not encryption or a security boundary.
- Quotas and cost for external AI/Supabase are borne by their configured accounts.

## Suggested 2027 routine

RawMic (5 min), CodeRecall (10 min), MindForge (5 min), LifeFrames (2 min): **22 minutes/day**. Don't let streaks take priority over actual practice quality.


## Growth studio v2
- The ten existing modules now have structured guided exercises, quarterly difficulty guidance, per-module history, optional 1–5 self-assessment, and text AI coaching using the user's session-only Gemini API key.
- The first rated session is a baseline; the mean of the most recent three ratings is the recent score (scaled to 100). The growth index is an average over assessed modules only. These are subjective ratings, not objective ability.
- A deterministic 10/20/40-minute plan considers completed work today, module frequency, previous ratings, review intervals and user-selected priorities. CodeRecall uses 1/3/7-day module review intervals, not a full per-card SRS.
- Goals and daily preferences are local. Reports (week/month/quarter/year) are calculated on demand from verified sessions and downloadable as text. RawMic has separate preparation/speaking timers and optional downloadable recordings. Gemini still reviews text only.
- The guided response and rating are encoded inside the existing signed note field; old plain-text notes and historical signatures continue to validate. No database migration is required for these fields. The existing Supabase setup remains optional and requires actual configuration before cloud sync is available.


## Pre-launch preview
Before midnight IST on January 1, 2027, all ten module rows open temporary preview exercises. A sample prompt, guided inputs, self-rating controls and RawMic timers/temporary recording are available. Preview uses isolated component state; it cannot invoke the official save handler or Gemini, and video download is disabled. Leaving preview discards responses and clips. Launch automatically closes any open preview and requires opening a new official session. Official dates, signed receipts, streak counts and historical records are unchanged.
