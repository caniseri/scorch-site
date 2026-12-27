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

The screen plates in assets/screens/ use synthetic races and fictional
runners. They illustrate the December 2026 redesign, not a particular store
build. The course artwork follows the West Drive diagram from the Phase 2
First Visit dark canvas. Its map, route, pins and Space Grotesk labels are
rendered at each density, not enlarged from the canvas. It is not a map
tile or an event listing.

Capture each screen in dark mode at 390 CSS px wide, separately at 2x and 3x.
Encode each PNG directly to lossless WebP: 780 px at the original path and
1170 px with the -1170 suffix. Keep both crops identical in CSS coordinates.
Use the existing sizes and srcset on Home and Demo. For every screen and
guide image, set ?v= to the first 12 hex digits of the file's SHA-256 in
both src and every srcset candidate, including on Invite. Run npm test to
check those URLs before publishing. Never enlarge a previous
WebP. The short plates omit intervening content to pair the main numbers
with the corresponding action, as in the previous illustrations.

| Screen | Source | Height at 390 pt |
| --- | --- | --- |
| Find | Website illustration based on FindRaces, app type and Lucide icons | 542 |
| Your start / Race details | Website illustrations based on RaceDetails, shared map and reference start | 542 / 755 |
| Start line / Recording | App preview fa678eb, packages.html?scene=start&sample=normal and scene=live&sample=peers | 542 |
| Result / Full results | App preview fa678eb, scene=after, sample=final and table | 542 / 586 |
| Solo | Website illustration based on FreeRunSheet and RecordingNumbers, active Just run | 612 |
| Invitation | App preview bfba901, scene=setup-package, sample D | 612 |
| Hosting | Website illustration based on HostedRacesPanel: confirmation, invitation and runner list | 612 |

For the synthetic scenes, set New York time to 8:01:18 AM on 10 Dec 2026.
Website-only fixture inputs: shared illustrated course instead of a native
map, Ava as inviter, Central Park 5K, and Ava named in the full results summary.
Of the three ways to run, only Invitation uses the map. Render Solo with
2.50 miles in 21:00 and current pace 8:16/mi (average 8:24/mi). Hosting
shows You, Ava, Ben and Cleo in four of eight places. Do not composite a
map over the confirmation or the roster.
Keep the live pace in the alt text aligned with the preview (8:22/mi).
Replace the Find and Race details illustrations when their matching app
scenarios are ready. Keep the fictional-runner captions visible.

### Pacer homepage

- The two running photographs are generated campaign art, not photos of
  participants. Keep the optimized WebP variants and check both portrait
  and wide crops. No remote image, voice, analytics or location service.
- The Pacer sprite is an illustration exported from the app's four stride
  poses (QA 41 / 26, 1f62ac6). Its rows are Flame, Cobalt, Mint, Orchid and
  two fictional opponents. Kit changes are local previews, not account edits.
  Check pause during a pass, reduced motion and the keyboard controls.
- The four pressure cues are the app's bundled synthetic A-D samples
  (Kokoro-82M, af_heart, am_michael, bf_emma, bm_george). Start only on
  request; verify successive selections, interruption and stop.
- Compare the Routes page with the 14 non-test suggestions in cityCourses.
  Check every city link, history changes and the all-cities fallback.
  The public course lines are provided separately as described below. No user traces or test-only routes are included.
- The five screen plates on Home are a selectable walkthrough with a stacked
  fallback. Confirm the correct picture is visible at every step.

### Personalized 5K and beta intake

- Compare 30:00 vs 24:00 with a 15-second improvement: Fair start gives
  the first runner a 6:00 head start and a 0:15 win. Same start gives
  the other runner a 5:45 win. Check ties, swapping seeds, 10:00 and 60:00,
  malformed values, seek, pause, replay, reduced motion and backgrounding.
  The start times are illustrative. The other runner holds their recent pace.
- On localhost, submitting the beta form must stay local. Confirm the email
  fallback remains available with JS disabled. Verify both devices, errors,
  timeouts, duplicate clicks, retry and confirmation only on stored requests.
  Confirm that walking through a shared profile link leaves film attribution
  optional and that a tagged link hides the unnecessary questions.
- Maintain the published beta privacy notice, administrator-only access,
  scheduled expiry within 90 days and spam controls. Review backend changes
  separately. No credentials, enrollment or automatic invitation emails here.
- Preview friends' links via Share or Copy. Use canonical public routes for
  beta invites; do not include contact details, race times or current location.
  Custom social cards are 1200 x 630. Regenerate via scripts/social-cards.mjs
  with the local site running; check both JPEGs and social metadata.

### Course map

- Natural Earth 1:110m land (https://www.naturalearthdata.com/), with a local
  equirectangular projection. Fetch ne_110m_land.geojson from Natural Earth
  before running scripts/course-assets.mjs with the app checkout and coastline
  file. The script reads only the 14 built-in lines from app revision 1f62ac6.
  The coordinates in pilot-routes/courses.geojson are derived from
  OpenStreetMap via OpenFreeMap / OpenMapTiles under ODbL 1.0, not app code.
  Keep the data download and attribution next to the map.
- Check every course link and outline with JS, and text directions without.
  Near me is optional and compares a single on-demand location on device
  against starts within 50 km. Do not store a fix, include it in a URL, or
  trigger an automatic permission request. Check denied, unavailable,
  no matches, a late fix after a manual choice, and all four NYC routes.

### First-race steps

The invitation guide uses five lossless 1050 x 600 WebPs. Source: app preview
8d2f706, /?scenario=race-guide-picture&step=1&theme=dark&capture=1 through
step=5 at 350 x 200 CSS px, 3x. The full set is under 55 KB. Limit the
largest displayed width to 350 CSS px.

Check Home, Demo and the local fair invitation at 320, 390, 430, 768, 1024
and 1440 px. Inspect the actual selected resource at 2x and 3x: its encoded
width must cover the displayed content width times devicePixelRatio. Check
for clipped text, cut-off chart marks and extra map pins. Keep Home under
1 MB with all lazy images loaded.

## Scope Limits

The flame chase uses fictional runners and per-kilometre splits, not race
predictions, GPS positions or a guarantee of equal finishes. It explains the
leader; it does not advertise a shipped native flame-tracking feature. Every
place the chase appears carries a "Coming soon" tag saying the leader flame
is a preview only. Pacer uses projected finish gaps. The
homepage has an optional compact group replay below the personalized 5K; How It Works adds chapters and finish results.
The flame changes only on a lead change and stays with the first finisher.
Individual run times do not determine fair-start placing.

Check that both modes finish, replay resets, offscreen/hidden tabs pause,
reduced motion disables autoplay, and chapter controls work by keyboard.
The three names, colors and initials must stay constant across lead changes.
No third-party scripts or hosted fonts were added. The provided flame-chase prototype informed the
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
