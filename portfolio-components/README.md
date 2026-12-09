# Ivory minimal portfolio components

Latest direction: the supplied clean black/white UI reference. Neutral primary pills replace the earlier orange split-circle Shift CTA.

Run pnpm install, then pnpm dev; open http://127.0.0.1:4180/. Build with pnpm build.

React exports in src/components.jsx: Button, Icon, RadioGroup, TextLink, TopNav, ThemeToggle and TableOfContents. Import src/styles.css once in a Tailwind 4 project. Manrope is served locally.

Button: primary/secondary/outline/ghost; optional icon; loading and disabled; native button props. Labels are 15px Medium, targets at least 48px high, corners 999px. Primary is black/white in light mode and inverted in dark mode. The legacy shift prop is accepted but no longer animates. No tilt, split circle, bounce or arrow reveal.

RadioGroup: controlled value/onChange, options with value/title/subtitle and optional disabled. TopNav takes items with label/href/current, theme and onThemeChange. The consuming app sets data-theme on the root. TextLink supports plain/underline/accent and inline rendering. TableOfContents takes items and activeId; consuming pages own section tracking.

DESIGN.md and tokens.json are the current source of truth. Existing Figma assets are outdated; Ivory manages Figma updates manually. No Figma synchronization was performed for this redesign.

Run node qa/check.mjs for browser regression checks (installed macOS Chrome). Earlier shift-check.mjs and shift captures describe the retired button and are not current acceptance evidence.

Icons: pulsoicon-react pinned to 6.0.2. Named per-icon imports for ArrowRight, ArrowUpRight, Moon, Sun, Menu, X and Check replace custom SVG paths. Default: 20px, 1.5px absolute stroke, currentColor, outline, animated=true and autoAnimated=true: hover/focus on the parent control plays the icon. The shared Icon wrapper supports animated=false to opt out. Decorative icons are aria-hidden; parent controls retain accessible labels. Figma has not been synchronized.

Icon motion update: default animated=true and autoAnimated=true. Parent button/link hover or keyboard focus triggers the built-in Pulso motion. The package honors prefers-reduced-motion. `animated` enables/disables motion; `autoAnimated` enables automatic hover/focus triggers; `play` is for explicitly controlled playback.



Current text interaction: Fancy `@fancy/variable-font-hover-by-random-letter`, installed via pnpm dlx shadcn add. The scramble effect and source are removed. Manrope variable weight changes from 500 to 700 in randomized letter order on parent hover or keyboard focus. No text substitution, no italic/slant axis. Each letter settles over 300ms, with total staggering capped at 180ms. A hidden heavier label reserves width so buttons remain steady. Original accessible names stay intact. Disabled/loading/touch controls stay static; reduced motion disables the weight animation, including live preference changes. Blur/exit returns labels to 500. Pulso icon hover/focus animation remains enabled.

Top-nav update: connected #F7F7F7 capsules with #08080B labels in both themes, 64px height, 112px minimum link width, 24px horizontal padding. Hover/focus adds a 1px inner capsule border inset 8px. Theme control is a 64px circle. Mobile retains a disclosure menu and Escape/focus-return behavior. The supplied logo.svg contains two stacked states; only its two paths are used, in separate cropped default/hover SVGs without the Figma component-set border. Logo switches on hover/focus and inverts in dark mode. LinkedIn is shown unavailable until Ivory supplies the actual profile URL. Figma has not been modified.

Navigation capsule overlap: -8px between adjacent desktop links and the theme control. Mobile theme/menu capsules also overlap by 8px. Hover/focus layers stay above neighbors so the outline is visible.

Nav state alignment: text links and theme/menu capsules share hover (1px inner outline, unchanged fill), pressed (#EAEAEA fill and 2px inner outline), and keyboard focus (inner outline plus 2px external theme-aware ring, 4px offset). LinkedIn remains unavailable and does not show activation feedback.

Confirmed nav state correction (supersedes previous alignment): hover uses the original subtle tonal fill (#EAEAEA), pressed uses #DEDEE0, with no state border. Only keyboard focus uses a 1px #08080B inner stroke inset 8px; no additional outer focus ring. Text capsules and theme/menu controls share these states.
