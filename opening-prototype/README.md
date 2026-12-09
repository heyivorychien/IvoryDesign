# Ivory portfolio — current UI integration

Preview: http://127.0.0.1:4173/

The React home → onboarding → Work portfolio now consumes the approved reusable UI directly from `../portfolio-components`, through the local `ivory-portfolio-components` dependency. The component-library preview remains separate at http://127.0.0.1:4180/.

## Current UI

- Supplied SVG logo with default/hover drawings, dark inversion and a home action.
- Connected nav capsules with -8px overlap; hover/pressed tonal feedback and a focus-only 1px inner stroke. Work opens the existing Work view; About returns to the home bio. LinkedIn and Resume remain unavailable because no real destinations were provided.
- Shared neutral primary, outline and disabled buttons: min-height 48px, 999px corners, Manrope Medium 15/24 with -1% tracking.
- Shared native RadioGroup: title/subtitle left, 24px radio indicator right, full-row interaction and keyboard navigation.
- Persisted light/dark themes, Pulso 6.0.2 icons and Fancy random-letter variable-weight hover/focus animation with reduced-motion support.
- Home, onboarding and Work use the shared palette. The old orange onboarding half-panel is retired; the orange ball and wordmark dots remain part of the original illustration.

## Preserved behavior

The original seesaw intro, ball/wordmark choreography, GSAP pinned transition and supplied WeWave artwork remain. Work closes with Escape and returns focus to its nav link. The logo returns to completed home without replaying the intro. Reduced motion exposes the home and onboarding in normal flow. Missing suggested-work and case-study-detail destinations remain disabled.

## Files and development

- `main.jsx` → `SeesawOpening.jsx`: active React portfolio.
- `portfolio-ui.css`: shared tokens/Tailwind import and portfolio integration styles.
- `seesaw.css`, pose/vector assets: existing illustration and layout source.
- `vite.config.js`: Tailwind integration and React deduplication for the local shared UI package.

Run `npm install` then `npm run dev`. Build with `npm run build`. Keep the neighboring portfolio-components directory available. Legacy HTML/window prototypes remain reference-only.

Browser evidence is in `../portfolio-components/qa/portfolio-*`. Validated the home/theme controls, onboarding radio selection, Work view and supplied image loading, Escape/home return, phone navigation, no horizontal overflow and reduced motion. This is a local update; the hosted Site and Figma have not been published or synchronized.
