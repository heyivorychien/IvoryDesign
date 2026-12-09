# Ivory portfolio — minimal UI system

## Current source of truth
The reusable React/Tailwind components and tokens define the shared foundations. The live portfolio in `opening-prototype` applies the layout, typography and interaction rules below. The November 15, 2026 rules describe the current implementation.

## Visual direction
White canvas, near-black typography, restrained gray surfaces, generous space and Manrope Medium controls. Dark mode inverts the neutral hierarchy. Core controls use flat surfaces. Borders identify outlined controls and selectable rows. The landing page uses an interactive dot field and reserves bounce for the mascot and wordmark dots.

#FF3500 remains a brand accent. Primary actions and focus are now neutral to match the latest reference. Small accent text uses accent-ink for readable contrast.

## Buttons
A single capsule with 999px corners, 48px minimum height, 24px horizontal padding and 8px icon gap. Labels: Manrope Medium 500, 15px / 24px, tracking -1%. Text-only is the default; optional 20px icons remain inside the pill.

Light primary: #08080B with #FFFFFF text. Dark primary: #F5F5F6 with #101012 text. Hover changes fill subtly over 150ms; press adds a neutral fill change and scale .98. Focus: 2px outline with 4px offset. Loading exposes aria-busy and prevents repeated activation. Reduced motion removes scale. No spatial hover animation.

Secondary uses a gray fill. Outline and ghost are transparent at rest. All theme/state values are in tokens.json.

## Shared components
RadioGroup: title/subtitle on the left, trailing indicator, full-row activation, native fieldset/legend/radio semantics and arrow-key navigation. Selected rows use a neutral outline and visible dot. Surface radius: 12px.

TopNav supports a brand link, text destinations and an optional theme control. Mobile uses a rounded neutral disclosure panel with `aria-expanded` and Escape dismissal that returns focus to its trigger.

The live portfolio uses text-weight changes for link hover and keyboard focus. Accent text links use `accent-ink`. The case study TOC uses `aria-current` for the active chapter.

## Foundations and UX
8px spacing rhythm: 8/16/24/32/40/48/64/80/96. Typography and icon dimensions are optical exceptions. Button typography is [15,24,500,-1]. Existing display/body roles remain available. Medium-weight headings replace heavier specimens in the preview.

Large stable targets support Fitts’s Law. A small navigation set limits choice cost. Native controls provide familiar behavior. Related text is grouped by proximity. Neutral primary fills allow high text contrast without oversized labels. Keyboard focus, disabled/loading feedback and reduced motion remain supported. Checks cover tested states and pairs, not full-site WCAG certification.

## Figma status
Figma assets still show the older direction. Ivory manages canvas updates manually; no Figma edits were made in this redesign. The local preview and tokens are the current source of truth.

Button Text Style name: button-md. Confirmed letter spacing: -1% (CSS -0.01em). All button variants share this style; button-primary remains a compatibility alias in tokens.json.

Icons: pulsoicon-react pinned to 6.0.2. Named per-icon imports for ArrowRight, ArrowUpRight, Moon, Sun, Menu, X and Check replace custom SVG paths. Default: 20px, 1.5px absolute stroke, currentColor, outline, animated=true and autoAnimated=true: hover/focus on the parent control plays the icon. The shared Icon wrapper supports animated=false to opt out. Decorative icons are aria-hidden; parent controls retain accessible labels. Figma has not been synchronized.

Icon motion update: default animated=true and autoAnimated=true. Parent button/link hover or keyboard focus triggers the built-in Pulso motion. The package honors prefers-reduced-motion. `animated` enables/disables motion; `autoAnimated` enables automatic hover/focus triggers; `play` is for explicitly controlled playback.



Current text interaction: Fancy `@fancy/variable-font-hover-by-random-letter`, installed via pnpm dlx shadcn add. The scramble effect and source are removed. Manrope variable weight changes from 500 to 700 in randomized letter order on parent hover or keyboard focus. No text substitution, no italic/slant axis. Each letter settles over 300ms, with total staggering capped at 180ms. A hidden heavier label reserves width so buttons remain steady. Original accessible names stay intact. Disabled, loading and touch controls stay static by default. Resume opts in to pointer-only weight animation while its PDF destination is pending. Reduced motion disables the weight animation, including live preference changes. Blur/exit returns labels to 500. Pulso icon hover/focus animation remains enabled.

## Live portfolio layout and typography

The fixed header and footer follow the placement of [Adrián’s portfolio](https://www.adriangnzl.es/). They share the homepage gutter with the wordmark, introduction and Selected Work section.

| Setting | Value |
| --- | --- |
| Horizontal gutter | `clamp(1rem, 2.6vw, 3.25rem)` per side. About 37px at 1440px and 16px at 390px |
| Header positioning | Desktop avatar target starts at least 8px below the top. Mobile controls start 16px below the safe area. |
| Footer label inset from bottom | `clamp(1rem, 1.8vw, 1.8rem)` |
| Header and footer text size | Manrope Medium 500, `clamp(.95rem, calc(.55rem + .95vw), 1.6rem)`. About 22px at 1440px and 26px maximum. Mobile role is 16px / 24px (15px under 360px), navigation links 15px / 24px and footer label 15px / 20px |
| Header and footer line height | Desktop header 1.1×. Desktop footer 1.2× |
| Home introduction and About prose | Manrope Medium 500, `min(1.375rem, 4.5vw)` with 1.272727× line height and −1% tracking. Typically 22px / 28px on desktop. Mobile uses `clamp(16px, 4.5vw, 18px)` / 24px |
| Navigation and theme controls | 48px high. Adjacent desktop links overlap by 8px |

### Header and footer

- The homepage header puts the orange jelly avatar and Product Designer trigger on the left, with Work and Resume on the right. Desktop avatar artwork is 56px. On mobile, artwork is 40px inside a 48px tap target, and Work and Resume appear as text links in the header, with an 8px gap. The avatar links home. Product Designer opens About. Resume has no destination configured.
- Header controls use transparent rest and hover states, including the current Work link on case pages. Enabled controls retain pressed feedback and a 1px inset keyboard focus stroke. The header and footer use clear backgrounds without blur, gradient or shadow. On the homepage, Product Designer and desktop navigation text invert where they overlap contrasting page content.
- The fixed footer places an 8px dot and the current Light or Dark label at the left gutter. The text toggle replaces the header theme icon and the previous hero shortcut. The selected theme persists locally. Supported browsers use a circular transition from the toggle, with an instant update when reduced motion is enabled. The footer is present on the landing page, inline work index and case study. A 48px sound toggle sits 16px after Light or Dark. Its five bars animate while enabled and flatten when muted. Reduced motion uses a static enabled waveform. The saved sound preference controls both the wordmark and button pop effects.

### Homepage and Selected Work

The wordmark starts 32px below the header avatar. Below 768px, the original artwork stacks in two left-aligned rows after the preloader, Ivory then Chien. The preloader uses the single-line wordmark on all screens. On mobile, the two rows align with the visible left edge of the Home avatar. The top of Chien aligns with the start of the y’s tail flourish. The introduction is right-aligned at the bottom-right page gutter, with its last line vertically aligned with the Light or Dark label at the bottom-left gutter. On mobile, the introduction uses three lines. Short desktop viewports cap the wordmark width to preserve vertical space. The round two-eyed mascot uses a glossy orange jelly finish based on `#FF3500`, with a translucent body, a soft highlight and a bright rim. The Home icon and preloader share the same artwork. The Home icon blinks, hops and tilts, with motion disabled when reduced motion is enabled. The animated intro mascot hops across the wordmark’s three orange dots. The final dot appears after the mascot completes its last bounce and settles. The settled dots bounce on activation. Desktop pointer hover lifts and recolors individual letters, with a pop sound after browser audio activation. Enabled buttons and header navigation controls play the same pop on activation, including touch and keyboard activation.

Selected Work follows the hero in normal document flow. The header’s Work link scrolls to this section. The index uses one document scroll on desktop and mobile. The first project is expanded by default on mobile, with tap-to-expand details where available. WeWave opens its separate case study view.

### About drawer

- Left-side modal drawer, 50vw on screens 768px and wider and full width on mobile. Height is 100dvh. Use `background` and `foreground` from the active theme. The page behind the drawer uses an 8px backdrop blur.
- Inner padding is 24px on mobile, 32px from 768px, 48px from 1200px and 64px from 1800px. The close control occupies its own row at the top right with a 48px hit area. The icon is 48px on desktop and 24px on mobile. Keep the button transparent on hover. The left-aligned “Hi there, I’m Ivory.” heading starts 24px below the close row. Its type is 44px / 52px on desktop and `clamp(24px, 7.2vw, 32px)` with 1.25× line height on mobile.
- Prose spans the inner column, ending at the right edge of the close control. Paragraphs are 24px apart. Eight selected phrases use bold emphasis. The contact email scales at `7.6cqi` of the contact column, fits on one line at both hover weights and copies the address on activation.

### Cursor and hover labels

With a fine pointer, use a 12px orange dot (`#FF3500`) across the site. All cursor bubbles share one placement rule. Place the bubble 8px below the dot and align their left edges. Clamp near the viewport sides and flip above the dot when there is insufficient room below.

The avatar shows `home`. The Work link shows `view all work`. Resume shows `PDF format`. The theme toggle shows `lights off` in Light mode and `lights on` in Dark mode. The sound toggle shows `sound off` when enabled and `sound on` when muted. The About trigger shows `about me`, the close control shows `close`, and the email shows `copy`, then `email copied` after successful copy. The email confirmation appears visually in the cursor bubble and is announced through a screen-reader status. The readable WeWave row shows the Pulso Eye icon with `Read full case study` using white text on a deeper orange.

### Work index — November 10
The work index replaces bento cards. Default order is newest first using owner-supplied years: website 2026, Mizu 2025, WeWave 2022, IvoryCreation 2021, iBenzer 2017. Direction selection shows three cases in the editorial recommendation order. Neutral hairline separators, Manrope Medium names, muted descriptions and 8px spacing maintain the current system. Mouse hover, keyboard focus and touch disclosure expose overview, preview and responsibilities. Only available local project overviews have an active destination; missing content remains explicitly pending. No invented outcomes or metrics.

### WeWave case study — November 10
The Figma case-study node 334:155847 supplies the reading structure, copy and twelve original image assets (thirteen placements). The local implementation uses current neutral themes, Manrope Medium, pill actions, shared TableOfContents and Pulso icons. Desktop fixes the chapter rail at the left gutter and centers it vertically in the viewport. Each desktop chapter has a line and a 24px-high target. Touch chapter links retain 44px targets. Hover or keyboard focus reveals only that chapter’s title to the right of its line. The active chapter has a longer, higher-contrast line. Touch layouts use a tap-to-open chapter list. The TOC tracks the active chapter and contains only chapter links. The All work button at the end of the article returns to the work index. The two empty image placeholders in the source are omitted; no content or replacement imagery is invented. Figma itself is unchanged.

### Live case-study layout and motion

WeWave shares the homepage’s fixed header, footer controls and responsive horizontal gutter. The first case-study row starts 32px below the header avatar. The title and summary lead into the cover image. The desktop chapter rail aligns with the left gutter and the article ends at the right gutter. Mobile stacks the chapter controls and article.

The case-study scroller uses Lenis with GSAP ScrollTrigger. Chapter headings change character by character from `muted` to `foreground` as they move from 84% to 42% of the viewport height. The project summary’s second paragraph, the first problem description and the outcome lead also use a character reveal at 24–32px. For those paragraphs, the scroll range is top at 58% through bottom at 26% of the viewport. The main title and other body text keep a steady appearance. Reduced motion uses native scrolling and unsplit text. Chapter links use the case-study scroller.

### Case-study reading typography — November 10
Case-study prose uses 18px/30px from tablet upward, with a 64ch maximum measure. On desktop, the title is 48px/56px, section headings 32px/40px, subheadings 24px/32px, and metadata 15px/24px. Long narrative text stacks above supporting media instead of occupying a narrow side column. Desktop chapter separation is 96px. These editorial reading roles extend the component/body scale for long-form case studies; Manrope Medium and the existing semantic colors remain.

Compact metadata, captions and TOC labels use `body-sm`. Filters and primary text actions outside the header and footer use `button-md`.
