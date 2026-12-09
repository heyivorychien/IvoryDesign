# Portfolio opening → home → onboarding → Work

Active React entry: main.jsx → SeesawOpening.jsx, with HomeIcon.jsx,
wordmark-paths.js, seesaw-poses.js and seesaw.css. Old window files are retained
as references only and are not imported. All UI ink uses #242422.

Intro (5.95 seconds):
- Three seesaw jumps, with girl on the right and orange ball on the left.
- At 3.12s the same ball leaves the seesaw in a viewport-sized SVG overlay.
- It returns onto the first i point at 3.92s, the second at 4.81s, and the
  wordmark period at 5.60s. Original orange SVG marks remain after impact.
- The exact Figma wordmark and bio form the completed home screen.

There is no top navigation or footer. A fixed, native 1.5px SVG home button
renders three portraits, with separate icon_default / icon_hover groups.
Hover and keyboard focus reveal smiling eyes and a back-to-home tooltip.
It uses a React portal so fixed SVG strokes remain visible after pinning.
Click returns to the completed home screen, not the loading animation.

Scrolling scrubs a pinned transition to Figma onboarding 1: white left side,
orange right side, three exclusive radio choices and the two action buttons.
The responsive mobile layout preserves the content and an orange edge.
Skip to portfolio opens the supplied Work frame (WeWave), using its exact
provided artwork. Suggested-work and case-study-detail links have not yet
been supplied; those actions are disabled instead of linking to invented pages.

Figma references (file aACpoRciRPPZ1M04FrFkrb):
444:6129 character poses; 430:17496 seesaw; 446:26462 home;
446:26582 onboarding; 446:26576 default icon; 446:26563 hover icon;
450:27165 Work. Source SVGs/PNGs are retained under public/assets/.
The home icon is rebuilt as centerline SVG paths at 1.5px per user instruction.
Manrope Variable and Geist Variable are bundled locally.

The useGSAP context owns timelines and contextSafe callbacks. Cleanup removes
listeners/rAF, media-query contexts and tweens. Per-frame rendering writes
transforms only and uses cached layout measurements. Resize refreshes targets.
Reduced motion skips to the completed home and uses stacked onboarding content.

npm run dev; npm run build → dist/.
Freeze intro using ?t=4.4 (between i points), ?t=5.95 (home).
Use ?story=1 for onboarding; ?view=work for Work.
Verified: production build, home/arc/onboarding/Work screens, radio interaction,
icon hover colors/stroke, skip-to-work, back-to-home, 390px mobile layout.
No captured browser warnings/errors. OS reduced-motion emulation was not run.
