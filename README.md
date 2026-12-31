# Christmas Quest Phase 1

Mobile-first cloud-backed application starter.

## Setup
1. Create a Supabase project.
2. Run `supabase/schema.sql` in Supabase SQL Editor.
3. Deploy this folder to Netlify.
4. Add Netlify environment variables: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PIN`.
5. Open the HTTPS URL in Android Chrome and allow precise location.

The Supabase service-role key must remain server-side in Netlify environment variables. Never put it in browser code.

## Included
- Player/team registration
- GPS location capture and proximity checks
- One XML import format for MCU and HP questions
- Gem assignment and 3-second collection interaction
- Persistent team scores and reset
- PWA-ready mobile interface

## Limitations in this first implementation
- GPS is approximate, not inch-accurate or tamper-proof.
- Gem uploads currently preview locally; cloud image storage is a next integration step.
- The app uses a shared Admin PIN environment variable; proper individual authentication should be added before public use.
- No live Google Maps tiles or directions yet; registered coordinates and distance-to-target are used.
- No world-anchored AR. Gem reveal is a GPS-triggered visual overlay.
- Phase 2 camera streaming and TV spectator dashboard are not included.


## Google Maps
Set `GOOGLE_MAPS_API_KEY` in Netlify environment variables. The `/\.netlify/functions/map-config` endpoint supplies the browser key to the Maps JavaScript loader. A browser Maps key is public by design: restrict it in Google Cloud to the production site HTTP referrer and Maps JavaScript API. Admin can tap the map to select a hiding spot; player map shows the registered exploration locations.


## WebXR AR integration (V5)
The player search screen now launches the previously tested Three.js/WebXR immersive AR flow. It requests the `hit-test` feature, displays a ground-surface reticle, places a 3D gem on the detected surface with the first AR tap, and collects it only when the player aims at and taps the 3D gem. The app's old emoji overlay and tap-to-collect popup path have been removed. Browser `alert()` calls have been replaced with inline status notices.

AR requires HTTPS, Chrome/WebXR immersive-ar support, and ARCore. The GPS check gates AR launch within 5 m and collection still requires three qualifying GPS readings. The AR surface placement is local to the current AR session; it is not a persistent geospatial anchor shared across devices or visits. Depth occlusion remains optional/experimental.


## V6 behaviour updates
- AR places the gem automatically at the first detected ground surface; the player no longer taps to place it. The player taps the visible 3D gem to collect it.
- After collection, the same player/team returns to difficulty selection for the next unused question at the selected difficulty.
- Question cursors are tracked separately by team and difficulty for the current browser session.

**AR positioning note:** this uses WebXR hit-test surface placement in the player session. It automatically appears on a detected surface after GPS unlock, but it is not yet a persistent GPS/geospatial anchor at the administrator's exact coordinate.
\n\n## V11 fix\n- Fixed manual gem selection by passing gem names through URL encoding, avoiding apostrophe/quote parsing issues in inline click handlers. Applies to every Infinity Stone and Horcrux.\n\n\n## V12 wrong-answer map behaviour\n- Correct answers open the current team's location map as before.\n- Incorrect answers award no points, do not open either team's map, and return to difficulty selection for the same player/team.\n\n\n## V13 navigation update\n- Wrong answers return directly to the Start / Continue Game player-selection screen without opening a map.\n- After a successful gem collection and cinematic reveal, the NEXT button returns to the same Start / Continue Game screen.\n\n\n## BHEL Treasure Hunt intro video\n- Added the supplied portrait MP4 at `public/media/bhel-treasure-hunt-intro.mp4`.\n- The intro plays when Start Game or Start / Continue Game is tapped, and can be skipped.\n- After playback, the app opens player selection. The uploaded video is approximately 10 seconds, 720x1280.\n