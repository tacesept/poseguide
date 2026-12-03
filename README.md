# PoseGuide

Find your pose. Frame your shot.

PoseGuide 1.0 is a mobile-first, client-side photography app. Browse ten illustrated poses, read a posing and framing tip, then open the camera. Adjust the guide, take a shot, and choose Download photo or Open image. Retake keeps the selected pose and overlay preferences.

## Run locally

Use Node.js 22.13+ in the 22.x series, 24.x, or 26.x, with npm.

```sh
npm install
npm run dev
```

Open the localhost address printed by Vite. Select a pose and tap **Use this pose** to request video permission. Microphone access is never requested.

## Build and deploy

```sh
npm run build
npm run preview
```

The build type-checks the project and writes a static site to `dist/`. Preview serves that build locally. For production, serve the contents of `dist/` at the root of an HTTPS static host. The app uses fragment-based navigation and needs no server-side routes or credentials. In CI, use `npm ci` to install the committed lockfile.

Camera access requires a secure browser context. Localhost works for development on the same machine. An ordinary HTTP local-network IP on a phone may prevent camera access. Use an HTTPS staging deployment or a trusted HTTPS development endpoint for real-device testing. If an embedding site restricts camera permissions, open the app directly.

## GitHub Pages

In Settings → Pages → Build and deployment, select **GitHub Actions** as the source. Push the deployment workflow to `main`. The **Deploy PoseGuide to GitHub Pages** workflow installs dependencies, runs the unit tests, builds with the configured Pages path, and publishes `dist/`. You can also start it from the Actions tab. The deployment job reports the live URL.

## Implementation

| Location | Responsibility |
| --- | --- |
| `src/App.tsx` | Screen state, browser history, selected pose, overlay preferences and ownership of the current photo URL |
| `src/screens/`, `src/components/` | Gallery, details, camera, preview, privacy notice and keyboard-accessible help |
| `src/types/pose.ts`, `src/data/poses.ts`, `public/poses/` | Typed metadata and ten original 300 × 400 SVG illustrations shared by gallery and camera |
| `src/hooks/useCamera.ts` | Video-only acquisition, readiness, camera switching and restoration, interruption and cleanup |
| `src/utils/cropGeometry.ts`, `src/utils/capturePhoto.ts` | Centered 3:4 crop, integer output size, front-camera mirroring and Blob export |
| `src/utils/downloadPhoto.ts` | Local capture-time filename, actual MIME extension and download action |
| `tests/unit/`, `tests/e2e/` | Vitest unit tests and Playwright browser workflows |

React state holds a single in-memory photo. The SVG is a separate layer above the centered, cover-fitted video. The shutter draws only the intrinsic video frame to a fresh canvas. It requests JPEG at quality 0.92 and uses the encoder’s returned MIME type for the filename. The preview URL is revoked when discarded or replaced. A reload opens the library with no stored image.

The camera hook owns one stream at a time. Request generations prevent late permission responses from attaching after navigation. Switching releases the current stream before acquiring another. Leaving the camera, hiding the page, or entering preview releases the tracks. After a background interruption, Retry camera reopens the stream.

Camera direction and available lenses depend on browser and hardware support. The app mirrors a camera identified as front-facing by track settings. An unavailable switch triggers an attempt to restore the previous camera. A mobile browser may open the image or a save sheet after Download photo. **Open image** provides a separate manual-save path.

## Automated checks

```sh
npm run typecheck
npm run lint
npm run test
npx playwright install chromium
npm run test:e2e
```

The browser suite starts Vite on loopback port 4173. It injects deterministic canvas-backed video streams in the test browser. Production always calls the native camera API. Tests decode captured pixels against fixed color regions to check crop position, orientation and absence of overlay artwork. They also exercise navigation, permissions, stream disposal, controls, downloads and small viewports.

## Manual mobile-device checklist

Run this checklist separately on physical Android Chrome and iOS Safari over HTTPS. Record the device, OS and browser versions and the outcome for each item.

- [ ] Open the gallery in a fresh tab. Verify ten poses, working category filters, readable two-column cards and no camera prompt before Use this pose.
- [ ] Open a pose, read its instructions and start the camera. Leave while permission is pending, then finish the prompt. Verify the gallery stays visible and the camera indicator turns off.
- [ ] Deny permission. Check the explanation, allow access in site settings and retry. Where practical, test with a camera occupied by another app.
- [ ] Check that the rear camera opens when available and the shutter enables only after live video appears. Try switching both ways. On single-camera hardware, check the recovery message.
- [ ] Compare 0%, 50% and 100% opacity. Hide the guide and flip it. Verify these controls leave the camera view and orientation unchanged.
- [ ] Frame an asymmetric scene with lettering and objects near all four edges. Capture it with both cameras. Compare saved framing and mirroring with the preview and check that all guide lines and interface elements are absent.
- [ ] Tap the shutter rapidly. Verify one preview opens, the camera indicator turns off and the image has a 3:4 pixel ratio.
- [ ] Try Download photo and inspect the timestamped file. Open image in a new tab and test the browser’s native save or share action. On iOS, check the resulting file or photo in the destination chosen in the save sheet.
- [ ] Retake and verify the pose, opacity, visibility and flip settings. Choose another pose. Exercise browser Back and Forward and verify the camera stops whenever the camera screen closes.
- [ ] Switch apps, lock and unlock the phone, then return. Verify interruption feedback and recovery. Reload from preview and verify the previous photo is discarded.
- [ ] Rotate the phone and try short portrait and landscape viewports. Check the safe areas, readable controls, circular shutter and 3:4 viewport. Check VoiceOver or TalkBack labels, keyboard focus and range control feedback.

The automated suite uses Chromium with synthetic streams. Physical-device testing remains pending.
