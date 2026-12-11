# Website / App Parity

## Source Of Truth

caniseri/scorch-site owns the website moving from scorchapp.xyz to catchfire.run. The app repo's
site/ is a reference mirror, not a second publishing source. Use a feature
branch and reviewed PR; merging main triggers GitHub Pages.

product-scope.json is the public, dated capabilities snapshot. Treat these as
three different facts: implemented code, production flags, and the build that
a tester can actually install. Do not turn a successful build into an
availability claim.

## Before Every Website Or App Release

1. Reconcile the capabilities snapshot with the app's current release.
2. Run npm ci, npm test, and npm run check.
3. With the app checkout available, run:
   node scripts/check-app-flags.mjs /path/to/scorch
4. Review Solo / Race / Host labels, fair versus same start, result review,
   export availability, calendar limitations and the beta access links.
5. Check 320px, 390px, 768px and desktop widths, keyboard focus, the mobile
   navigation, reduced motion, both simulation modes, pause and replay.
6. Verify valid fair / same / pace-limited invitations, invalid pace after a
   successful preview, missing reference pace, unmapped route, unavailable
   states and network failure. Confirm token and fid survive the handoff.
7. Confirm the reviewed privacy disclosures are not accidentally changed.
8. Merge only after publication approval, wait for Pages success, then verify
   live content and assets. Mirror the approved web files into app site/;
   do not sweep unrelated app changes into a commit.

## Local Invitation Fixtures

Fixtures work only on localhost or 127.0.0.1, never on the production hostname.
They never call the production API or emit funnel events.

    /invite/?fixture=1&token=12345678-1234-4234-8234-123456789abc&fid=abcdefab-1234-4234-8234-123456789abc&case=fair

Cases: fair, same, limited, missing-pace, unmapped, expired, past, cancelled.
Use a real approved QA invitation separately for native app/auth handoff.

## Artwork Provenance

The screen plates in assets/screens/ (app-*.webp) are illustrative renders of
the app's December 2026 redesign, with synthetic data and fictional runners
(Ava, Ben, Cleo, You). They are not live races, real runners or device
screenshots, and they do not claim that a specific TestFlight or Play build is
available. Can approved publishing them on 11 Dec 2026, ahead of the redesign
reaching every testers' build. Replace each one with a 2x capture of the app's
own preview scenario once the matching package is merged in caniseri/scorch.

Source: the Catchfire design canvas (Claude artifact a9f57a8a), boards on the
"Phase 2 stills", "Phase 3: hosting and Find" and "Package 5a" pages, rendered
at 390 CSS px wide and deviceScaleFactor 2 in the artifact viewer. Rows were
cropped by measured content bands; the start line, recording and result
plates join the top of the screen to its bottom action row, dropping the empty
middle. Two designer notes on the canvas (the reserved flame-chase areas on
Recording and Result) are cropped out and never shown. The result plate's
pace reads 8:21 /mi (25:56 over 3.107 mi); the canvas board still reads 8:22
and needs the same fix. The Find plate's first row reads Central Park 5K, 4 of 8
joined, hosted by Ava, so the five opening plates tell one race. Each is resized with Lanczos and saved as WebP at
quality 86:

| File | Canvas board | Rows (2x px) | Size |
| --- | --- | --- | --- |
| app-find | FindRaces | 60-1145 | 540 x 751 |
| app-your-start | RaceDetails | 30-1115 | 540 x 751 |
| app-start-line | StartLine | 50-840 + 1360-1655 | 540 x 751 |
| app-chase | Live | 40-880 + 1395-1640 | 540 x 751 |
| app-result | ResultFinal | 70-1040 + 1516-1631 | 540 x 751 |
| app-solo | StillFirstVisitDark | 210-1380 | 720 x 1080 |
| app-invitation | Invitation | 195-1365 | 720 x 1080 |
| app-hosting | P5aCreated | 120-1290 | 720 x 1080 |
| app-race-details | RaceDetails | 60-1510 | 720 x 1338 |
| app-full-results | FullResults | 60-1150 | 720 x 1006 |

Every file is under 30 KB. The course map shows a real NYC route (Central
Park, West Drive) as a fictional friends' race; it is not an official event
and makes no claim that the course is a preset in store builds.

Icons are a vendored subset of Lucide, with its license in assets. Fonts are
self-hosted. No third-party analytics or scripts were added.


### First-race steps on /invite/ (assets/first-race/)

The five pictures in assets/first-race/ are design renders. Claude drew them on
the Catchfire design canvas ("First race guide" page, component GuidePictures,
site frame) to match the app's planned guide. They are used on /invite/ and in
Home's race-day steps. Can approved publishing them on 11 Dec 2026. When the
app's `race-guide-picture` preview scenario lands in caniseri/scorch, replace
each file with a 2x WebP capture of it (steps 1 to 5, dark theme) and record
the commit, URLs and sizes here. Synthetic data and fictional runners only.

## Scope Limits

The flame chase uses fictional runners and per-kilometre splits, not race
predictions, GPS positions or a guarantee of equal finishes. It explains the
leader; it does not advertise a shipped native flame-tracking feature. Every
place the chase appears carries a "Coming soon" tag saying the app shows the
Leader and estimated gaps today (Can's decision, 11 Dec 2026). The
homepage has a compact replay; How It Works adds chapters and finish results.
The flame changes only on a lead change and stays with the first finisher.
Individual run times do not determine fair-start placing.

Check that both modes finish, replay resets, offscreen/hidden tabs pause,
reduced motion disables autoplay, and chapter controls work by keyboard.
The three names, colors and initials must stay constant across lead changes.
No third-party scripts, artwork or fonts were added; the existing owned mark
and site assets are reused. The provided flame-chase prototype informed the
fictional splits and sequence, not the page layout or embedded asset payloads.

Unrestricted Same start does not
need a pace; pace limits still do. Website previews do not reserve entry.

No paid races, prizes, public Weekly leaderboard, automatic Garmin/Strava sync,
automatic calendar updates, or production Health Connect are advertised.

The rebrand changes the product name and public website URLs, and adds a
former-name continuity sentence to privacy and terms. It does not change
data practices, liability, waiver, or safety clauses. Public contacts now use
support@catchfire.run and legal@catchfire.run, confirmed working by the owner.

Do not merge the CNAME cutover until catchfire.run DNS and GitHub Pages HTTPS
are coordinated and the old domain has a path/query-preserving HTTPS redirect.
