# Melune — build prompt
<!--⁠​‌‌‌‌​​​​​‌​‌‌‌​​‌​‌‌‌‌‌‌​​‌‌‌‌‌​‌‌‌​​‌‌​​‌​‌​​​⁠ uberdesigner prompt format v1 · melune · v1.0.0 -->

## Goal
You're building a one-page landing site for a fictional sleep-tracking app, **"Melune — Good nights. Better days."**
Its opening is a **scroll journey 7.2 screens long (6.5 on phones) that stays pinned** while **one full-screen WebGL shader** tells
the story, driven by the scroll progress through that section:

1. **"close your eyes"** in three big white lines un-blurs on black when the page loads; a small "Scroll to drift off ↓"
   note bobs at the bottom.
2. Scrolling, **two bowed pink eyelids** close in from the top and bottom towards a slit. Each line of text **blurs,
   swells and takes the eyelids' colour** where the lids cover it.
3. The lids open onto the **hero**: a moving gradient of red, pink and gold, a **soft 3D pillow** (ray-marched in the
   shader) that turns towards the cursor, a **dotted matrix** that pulses around the pointer, and the name
   **"melune"** spanning 78% of the width, lit by a **horizontal spotlight that follows the cursor and casts a fan of
   light outward** from the letters. The header (two links, the "m" mark, "Get Melune ↗") fades in.
4. The hero blurs away and the gradient becomes a **broad glowing crown that gathers into a small doorway of light**;
   its foot closes.
5. An **S-shaped river of light** (a painted image, rippled in the shader) flows out of the doorway, and **"your night,
   brought to light."** fades up between two short side notes, in difference blend.

Then a **white section** scrolls up over it: "• The Melune app", **five dotted rhythm rings** in a lilac-to-gold
gradient, **"a little insight. a better night."** and four features in a 2 × 2 grid. It lifts away to uncover a **black footer
waiting underneath**, with a **full-width gradient wordmark**, crisp at the top and softening towards the baseline.
Wheel scrolling glides (inertia on the real page scroll). One typeface, Involve. A phone layout (≤ 760 px), reduced
motion and a no-WebGL fallback are included. Match everything below exactly: layout, type, colours, images and motion.
Keep the copy as given; the user swaps in their own content afterwards.

## Stack and setup
- Vite + React 19 + TypeScript (strict). Plain CSS: one tokens file, one global file, a CSS Module per component.
- **No libraries** besides the scaffold's `react` and `react-dom`: the shader is hand-written WebGL 1, the scroll
  timeline and the wheel inertia are a few dozen lines each. The font and every image load from
  `https://assets.uberdesigner.ai/melune/…`; nothing goes into `public/`.
- Create:
  ```bash
  npm create vite@9.3.3 melune -- --template react-ts --no-interactive
  cd melune
  npm install
  ```
  At the time of writing the scaffold installs React 19.3.1, Vite 8.3.5, TypeScript 7.0.2 and oxlint 1.90.0. Start
  `npm run dev` after build step 1 (step 1 replaces the scaffold's `main.tsx` and `App.tsx`, which import the files
  deleted next). Open it over http, never as a `file://` page: browsers refuse the river image as a WebGL texture
  there.
- Delete the scaffold's leftovers: `src/App.css`, `src/index.css`, `src/assets/`, `public/favicon.svg`,
  `public/icons.svg` and the then-empty `public/` folder. Keep its README, lint setup (oxlint, `npm run lint`),
  `vite.config.ts` and tsconfig files unchanged: create-vite 9.3.3 scaffolds TypeScript 7 with `strict` on by
  default (TS 7's default: the tsconfig doesn't list it, and you don't need to add it); the code below compiles under its `verbatimModuleSyntax`, `erasableSyntaxOnly` and `noUnused*` settings,
  and `npm run lint` passes.
- Folder layout:
  ```
  index.html                      title, meta, favicon, font preload
  src/main.tsx                    tokens.css + global.css, renders <App /> in StrictMode
  src/App.tsx                     skip link, the three parts, starts the wheel inertia
  src/content.ts                  brand name, the hero word, every line of copy
  src/styles/tokens.css           colours, type sizes, spacing; the ≥ 1800 px and ≤ 760 px values
  src/styles/global.css           the font, reset, links, the skip link
  src/lib/assets.ts               the asset base URL
  src/lib/math.ts                 clamp, smooth (GLSL's smoothstep)
  src/lib/shader.ts               the full-screen vertex and fragment shaders
  src/lib/journey.ts              WebGL setup, the word texture, the scroll timeline
  src/lib/wheelGlide.ts           wheel inertia
  src/components/Journey.tsx      (+ Journey.module.css) the pinned stage
  src/components/Header.tsx       (+ Header.module.css)
  src/components/AppSection.tsx   (+ AppSection.module.css) the white section
  src/components/Rhythm.tsx       the five dotted rings
  src/components/Footer.tsx       (+ Footer.module.css)
  ```
- **Where this prompt shows a file in full, paste it exactly as it is**: it is the design. Don't restyle, rename,
  round numbers or "improve" it (that includes the shader: its numbers are the motion). The two CSS Modules described
  in words (Header, AppSection) follow the values given exactly. TypeScript strict, no `any`. Keep `<StrictMode>`:
  the effects below clean up after themselves (the journey deletes its WebGL objects and listeners, so StrictMode's
  second run starts clean on the same canvas).
- The scripts receive their elements through React refs, never through CSS Module class names. The page's state lives
  in two attributes the script sets on the journey section: `data-webgl="off"` (no WebGL) and `data-shader-word`
  (the shader draws the hero word, so the HTML word hides).

`index.html`, exactly:
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta name="description" content="Meet Melune. Get to know your sleep, find your rhythm, and make room for brighter mornings." />
    <title>Melune — Good nights. Better days.</title>
    <link rel="icon" href="https://assets.uberdesigner.ai/melune/mark.svg" type="image/svg+xml" />
    <link rel="preload" href="https://assets.uberdesigner.ai/melune/fonts/Involve-Regular.woff2" as="font" type="font/woff2" crossorigin />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`src/main.tsx`, exactly:
```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/global.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`src/App.tsx`, exactly:
```tsx
import { useEffect } from 'react'
import { Journey } from './components/Journey'
import { AppSection } from './components/AppSection'
import { Footer } from './components/Footer'
import { startWheelGlide } from './lib/wheelGlide'

export function App() {
  useEffect(() => startWheelGlide(), [])
  return (
    <>
      <a className="skip" href="#app">
        Skip introduction
      </a>
      <Journey />
      <AppSection />
      <Footer />
    </>
  )
}
```

## Design tokens
The page is drawn in CSS pixels: fixed px, `vw`, `svh` and `clamp()` values exactly as given, with one phone
breakpoint (**≤ 760 px**) and one wide rule (**≥ 1800 px**, bigger feature and side-note type). Every colour and size is
a token; the component CSS uses the tokens. The shader keeps its own colours (they are part of its maths).

**Font: Involve Regular** by Stefan Peev (localfonts.eu), SIL Open Font License 1.1, built on Evolventa (URW Gothic L).
It's the only face, served as `https://assets.uberdesigner.ai/melune/fonts/Involve-Regular.woff2` (licence:
`…/fonts/OFL-Involve.txt`) and preloaded in `index.html`. Everything is weight 400 except the hero word (600). With
`font-synthesis: none` on the page and only the Regular face loaded, the 600 HTML heading (seen only without WebGL)
renders from the plain Regular face. The shader's copy of the word is drawn on a canvas at 600, and canvas text ignores
`font-synthesis`, so the browser emboldens the Regular face synthetically there (heavier strokes, same advance widths):
that faux bold is the design (see Motion). Display headings track at **−0.04em**,
feature text at −0.025em, the scroll note at +0.04em.

**Colours:** page black `#000000`, white `#ffffff` (text on black, the white section's background), ink `#000000`
(text on white), rule `#222222` (the white section's top line), note grey `#aaaaaa`, focus pink `#ff98e7` (2 px focus
outline, 7 px offset). Rhythm rings: lilac `#b6adff` → magenta `#ff35e3` → coral `#ff4e52` → gold `#ffb923`.
No-WebGL stage: `radial-gradient(ellipse at 50% 50%, #ffb342, #ff4a65 35%, #ec4dcd 65%, #000)`.

`src/styles/tokens.css`, exactly:
```css
:root {
  /* Palette */
  --color-night: #000000;
  --color-white: #ffffff;
  --color-ink: #000000;
  --color-rule: #222222;
  --color-note: #aaaaaa;
  --color-focus: #ff98e7;
  /* the stage without WebGL: the hero gradient, still */
  --gradient-fallback: radial-gradient(ellipse at 50% 50%, #ffb342, #ff4a65 35%, #ec4dcd 65%, #000);
  /* the rhythm rings' vertical gradient (stops in Rhythm.tsx) */
  --rhythm-lilac: #b6adff;
  --rhythm-magenta: #ff35e3;
  --rhythm-coral: #ff4e52;
  --rhythm-gold: #ffb923;

  /* Type. Involve Regular is the only face; the 600 headings fall back to it (font-synthesis: none). */
  --font-sans: Involve, Arial, sans-serif;
  --weight-regular: 400;
  --weight-hero: 600;
  --tracking-display: -0.04em;
  --tracking-body: -0.025em;
  --tracking-note: 0.04em;

  --type-intro: clamp(90px, 11vw, 190px);
  --type-hero: clamp(80px, 24vw, 440px);
  --type-portal: clamp(58px, 6.7vw, 120px);
  --type-about: clamp(42px, 5.4vw, 85px);
  --type-nav: 18px;
  --type-feature-title: 20px;
  --type-feature: 14px;
  --type-small: 13px;
  --type-aside: 13px;
  --type-hero-line: 13px;
  --type-footer: 13px;
  --type-note: 11px;
  --type-arrow: 20px;

  --leading-intro: 0.77;
  --leading-portal: 0.94;
  --leading-about: 1.02;
  --leading-feature: 1.38;
  --leading-small: 1.2;

  /* Layout */
  --gutter: 30px;
  --journey-height: 720vh;
  --header-top: 30px;
  --nav-gap: 24px;
  --mark-width: 45px;
  --aside-top: 47%;
  --aside-bottom: auto;
  --aside-width: 180px;
  --hero-line-bottom: 32px;
  --hero-line-margin: 24px;
  --note-bottom: 30px;
  --note-arrow-gap: 12px;
  --main-top: 26px;
  --main-bottom: 90px;
  --main-scroll-margin: 20px;
  --features-scroll-margin: 60px;
  --label-gap: 14px;
  --bullet-gap: 8px;
  --rhythm-width: 100%;
  --rhythm-shift: 0%;
  --rhythm-margin: 55px 0 50px;
  --about-columns: 1.2fr 1fr;
  --about-gap: 8vw;
  --features-top: 155px;
  --features-gap: 45px 35px;
  --feature-title-gap: 13px;
  --feature-measure: 36ch;
  --footer-top: 28px;
  --footer-gap: 280px;
  --footer-top-height: 34px;
  --wordmark-bleed: 20px;
  --wordmark-sink: 5px;
  --focus-offset: 7px;
  --skip-inset: 20px;
  --skip-padding: 12px;

  /* Motion */
  --hover-opacity: 0.65;
  --bob: 2s;
  --bob-distance: 5px;
}

/* the journey in small-viewport units where the browser has them (phones: the bar-collapsed height doesn't stretch it) */
@supports (height: 1svh) {
  :root {
    --journey-height: 720svh;
  }
}

@media (min-width: 1800px) {
  :root {
    --type-feature: 18px;
    --type-feature-title: 25px;
    --type-aside: 16px;
    --aside-width: 210px;
  }
}

@media (max-width: 760px) {
  :root {
    --journey-height: 650vh;
    --header-top: 22px;
    --gutter: 18px;
    --type-nav: 12px;
    --nav-gap: 13px;
    --mark-width: 32px;
    --type-intro: clamp(100px, 24vw, 180px);
    --type-portal: clamp(48px, 10vw, 72px);
    --aside-top: auto;
    --aside-bottom: 42px;
    --type-aside: 10px;
    --aside-width: 145px;
    --type-hero-line: 11px;
    --hero-line-bottom: 26px;
    --main-top: 20px;
    --main-bottom: 60px;
    --rhythm-width: 170%;
    --rhythm-shift: -20%;
    --rhythm-margin: 45px 0;
    --about-columns: 1fr;
    --about-gap: 45px;
    --type-about: 52px;
    --features-top: 0px;
    --features-gap: 35px 23px;
    --type-feature: 13px;
    --type-feature-title: 18px;
    --footer-top: 24px;
    --type-footer: 10px;
  }
}

@supports (height: 1svh) {
  @media (max-width: 760px) {
    :root {
      --journey-height: 650svh;
    }
  }
}
```

`src/styles/global.css`, exactly (links fade to 65% on hover; the skip link sits off screen until focused):
```css
@font-face {
  font-family: Involve;
  src: url('https://assets.uberdesigner.ai/melune/fonts/Involve-Regular.woff2') format('woff2');
  font-style: normal;
  font-weight: 400;
  font-display: swap;
}

:root {
  font-family: var(--font-sans);
  color: var(--color-white);
  background: var(--color-night);
  font-synthesis: none;
  font-weight: var(--weight-regular);
}

* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
}

a {
  color: inherit;
  text-decoration: none;
}

a:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: var(--focus-offset);
}

a:hover {
  opacity: var(--hover-opacity);
}

h1,
h2,
h3 {
  letter-spacing: var(--tracking-display);
}

.skip {
  position: fixed;
  left: var(--skip-inset);
  top: -100px;
  z-index: 20;
  background: var(--color-white);
  color: var(--color-ink);
  padding: var(--skip-padding);
}

.skip:focus {
  top: var(--skip-inset);
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
}
```

`src/lib/assets.ts`, exactly:
```ts
// Where the images live (the font is linked in index.html and global.css).
export const ASSETS = 'https://assets.uberdesigner.ai/melune'

export const asset = (file: string) => `${ASSETS}/${file}`
```

`src/lib/math.ts`, exactly:
```ts
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))

// GLSL smoothstep
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
```

## Assets
| Asset | URL | Used in |
|---|---|---|
| The "m" mark (white, 760 × 520 viewBox) | `https://assets.uberdesigner.ai/melune/mark.svg` | favicon, header centre (45 px wide), footer centre |
| River of light (2752 × 1536, AI-painted) | `https://assets.uberdesigner.ai/melune/portal-river.webp` | the shader's portal and river (texture unit 0) |
| Footer wordmark "melune" (SVG, 1480.71 × 366 viewBox) | `https://assets.uberdesigner.ai/melune/melune-wordmark.svg` | footer, full width |
| Involve Regular | `https://assets.uberdesigner.ai/melune/fonts/Involve-Regular.woff2` | everything |
| Involve licence (SIL OFL 1.1) | `https://assets.uberdesigner.ai/melune/fonts/OFL-Involve.txt` | not loaded by the page; keep a copy next to the font if you self-host it |

Use these URLs as they are; don't substitute or regenerate them. The river image is loaded with
`crossOrigin = 'anonymous'` (already in `journey.ts`): WebGL may only read cross-origin images that were requested
with CORS. The wordmark is artwork, not live text: stroke-built lowercase letters (round caps, 40-unit strokes), a
vertical gradient (`#FFB3B3` flat over the top third → `#F44DEB` → `#FB2FA7` → `#FD8C55` → `#F9A438` → `#F4AC24`) and
a blur that is zero above the x-height's upper third and grows to a 9.7-unit Gaussian at the baseline, all inside the
SVG.

## Layout — section by section

`src/content.ts`, exactly (all copy, with the product name in one place):
```ts
// Every word on the page. BRAND is the product name; WORD is the lowercase name lit in the hero (drawn into the
// shader) and written in the footer wordmark (melune-wordmark.svg, which is artwork: redraw it if you rename the
// product).
export const BRAND = 'Melune'
export const WORD = 'melune'

export const intro = ['close', 'your', 'eyes']
export const journeyLabel = 'Close your eyes. Good nights, better days.'
export const heroLine = 'Explore the science of your sleep. Just with your phone.'
export const portal = {
  left: ['Get to know your sleep.', 'Track your nights and', 'discover your rhythm.'],
  title: ['your night,', 'brought to light.'],
  right: ['Turn nightly insights', 'into better habits', 'and brighter mornings.'],
}
export const scrollNote = 'Scroll to drift off'

export const nav = [
  { label: 'About', href: '#app' },
  { label: 'How it works', href: '#features' },
]
export const getApp = { label: `Get ${BRAND} ↗`, href: '#download' }

export const sectionLabel = `The ${BRAND} app`
export const aboutTitle = ['a little insight.', 'a better night.']
export const features = [
  {
    title: 'See your sleep',
    body: `Get a clear picture of your night, from the moment you drift off to the time you wake up. ${BRAND} brings your sleep duration, bedtime, and nightly trends into one simple view, so you can start each morning with a little more understanding.`,
  },
  {
    title: 'Find your patterns',
    body: 'Explore how your sleep changes from night to night and week to week. Notice your usual bedtimes, shifts in duration, and the mornings you feel most rested. Over time, those small observations help you discover a rhythm that feels right for you.',
  },
  {
    title: 'Connect the dots',
    body: 'Your day leaves little clues about your night. Log your habits, mood, and energy alongside your sleep to explore how they move together. From an afternoon coffee to an evening walk, discover which routines tend to accompany your most restful nights.',
  },
  {
    title: 'Make rest a ritual',
    body: `Give yourself a gentle reminder to slow down when the day is done. Set a bedtime goal, make room for a quieter evening, and build a routine at your own pace. ${BRAND} helps you bring a little more consistency to rest, one night at a time.`,
  },
]

export const footer = {
  left: ['Softer nights.', 'Brighter mornings.'],
  right: [`© 2026 ${BRAND}`, 'All rights reserved'],
}
```

### 1. Skip link
"Skip introduction", the first element on the page, fixed at 20 px from the left, hidden at `top: -100px` and dropping
to `top: 20px` on focus; white box, black text, 12 px padding, z-index 20. It jumps to `#app` (the white section).

### 2. Journey (pinned stage)
- A `<section>` **720svh tall** (**650svh on phones**; 720vh and 650vh where `svh` isn't supported), `position: relative;
  z-index: 2` (it scrolls over the footer). Inside, the **stage**: `position: sticky; top: 0`, 100svh tall, black,
  `overflow: hidden`, `isolation: isolate`. It holds, in this order:
  1. the **canvas**, full size, behind everything (the shader);
  2. the **header** (z-index 4): 30 px from the top and sides (22 px / 18 px on phones), 18 px type (12 px on phones):
     "About" (→ `#app`) and "How it works" (→ `#features`) on the left, 24 px apart (13 px on phones); the white "m"
     mark centred (45 × 34 px box; 32 px wide on phones, the SVG letterboxes inside the 34 px height), linking to
     `#top` (the journey section itself, i.e. the top of the page) with the label "Melune home"; "Get Melune ↗" on the
     right (→ `#download`, a marker at the very end of the page, after the footer);
  3. the **intro**: three lines "close", "your", "eyes", centred as a column, `clamp(90px, 11vw, 190px)`
     (phones `clamp(100px, 24vw, 180px)`), line height 0.77;
  4. the **hero**: the word "melune" centred, `clamp(80px, 24vw, 440px)` at weight 600, line height 1, 30% opacity
     (hidden entirely when the shader draws it), and at the bottom, 32 px up (26 px on phones), "Explore the science of
     your sleep. Just with your phone." in 13 px (11 px on phones) with 24 px side margins;
  5. the **portal copy** (blend mode `difference`): "your night, / brought to light." centred, `clamp(58px, 6.7vw,
     120px)` (phones `clamp(48px, 10vw, 72px)`), line height 0.94; two side notes in 13 px / 1.2, max 180 px wide, 30 px
     from the left and right edges at 47% of the height: "Get to know your sleep. / Track your nights and / discover
     your rhythm." and "Turn nightly insights / into better habits / and brighter mornings." (≥ 1800 px: 16 px, 210 px
     wide; phones: 10 px, 145 px wide, 18 px from the edges, 42 px from the bottom);
  6. the **scroll note**: "Scroll to drift off" in 11 px grey `#aaaaaa`, tracking +0.04em, 30 px from the bottom,
     with a 20 px "↓" on its own line 12 px below that bobs 5 px down and back every 2 s.
- The intro, hero and portal copy ignore the pointer (`pointer-events: none`), the header only takes it once it's shown;
  the scroll note has no rule (as in the design: its events reach the stage anyway). The hero, portal copy, intro and note start at
  opacity 0 (the script's first frame sets the intro and note), and the header starts `inert`.

`src/components/Journey.tsx`, exactly:
```tsx
import { Fragment, useEffect, useRef } from 'react'
import { WORD, heroLine, intro, journeyLabel, portal, scrollNote } from '../content'
import { asset } from '../lib/assets'
import { startJourney } from '../lib/journey'
import { Header } from './Header'
import styles from './Journey.module.css'

// The pinned opening: a tall section whose sticky stage holds the shader canvas and the HTML layers above it.
export function Journey() {
  const journey = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const header = useRef<HTMLElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const portalCopy = useRef<HTMLDivElement>(null)
  const note = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const parts = {
      journey: journey.current!, stage: stage.current!, canvas: canvas.current!, header: header.current!,
      intro: introRef.current!, hero: hero.current!, portalCopy: portalCopy.current!, note: note.current!,
      lines: [...introRef.current!.children] as HTMLElement[],
    }
    return startJourney(parts, WORD, asset('portal-river.webp'))
  }, [])

  // id "top": the header's mark links here, the top of the page
  return (
    <section ref={journey} id="top" className={styles.journey} aria-label={journeyLabel}>
      <div ref={stage} className={styles.stage}>
        <canvas ref={canvas} className={styles.light} aria-hidden="true" />
        <Header ref={header} />
        <div ref={introRef} className={styles.intro}>
          {intro.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
        <div ref={hero} className={styles.hero}>
          <h1 className={styles.heroTitle}>{WORD}</h1>
          <p className={styles.heroLine}>{heroLine}</p>
        </div>
        <div ref={portalCopy} className={styles.portalCopy}>
          <p className={`${styles.aside} ${styles.left}`}>{lines(portal.left)}</p>
          <h2 className={styles.portalTitle}>{lines(portal.title)}</h2>
          <p className={`${styles.aside} ${styles.right}`}>{lines(portal.right)}</p>
        </div>
        <div ref={note} className={styles.note}>
          {scrollNote} <span>↓</span>
        </div>
      </div>
    </section>
  )
}

const lines = (parts: string[]) =>
  parts.map((part, i) => (
    <Fragment key={part}>
      {i > 0 && <br />}
      {part}
    </Fragment>
  ))
```

`src/components/Journey.module.css`, exactly:
```css
/* Above the footer, which waits underneath (Footer.module.css). */
.journey {
  height: var(--journey-height);
  position: relative;
  z-index: 2;
}

.stage {
  height: 100vh;
  height: 100svh;
  position: sticky;
  top: 0;
  overflow: hidden;
  background: var(--color-night);
  isolation: isolate;
}

.light {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.journey[data-webgl='off'] .light {
  background: var(--gradient-fallback);
}

/* journey.ts writes opacity, filter and transform on the block and colour, stroke, blur and scale on each line */
.intro {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: var(--type-intro);
  line-height: var(--leading-intro);
  letter-spacing: var(--tracking-display);
  pointer-events: none;
  opacity: 0; /* until journey.ts's first frame */
}

.intro > span {
  display: block;
  will-change: filter, transform, opacity;
  paint-order: stroke fill;
}

.hero,
.portalCopy {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  pointer-events: none;
  will-change: opacity, transform, filter;
}

/* the shader lights the word; this text shows only without WebGL */
.heroTitle {
  font-size: var(--type-hero);
  font-weight: var(--weight-hero);
  line-height: 1;
  letter-spacing: var(--tracking-display);
  text-align: center;
  margin: 0;
  opacity: 0.3;
}

.journey[data-shader-word] .heroTitle {
  opacity: 0;
}

.heroLine {
  position: absolute;
  bottom: var(--hero-line-bottom);
  font-size: var(--type-hero-line);
  text-align: center;
  margin: 0 var(--hero-line-margin);
}

.portalCopy {
  mix-blend-mode: difference;
}

.portalTitle {
  font-size: var(--type-portal);
  line-height: var(--leading-portal);
  letter-spacing: var(--tracking-display);
  font-weight: var(--weight-regular);
  text-align: center;
  margin: 0;
}

.aside {
  position: absolute;
  top: var(--aside-top);
  bottom: var(--aside-bottom);
  font-size: var(--type-aside);
  line-height: var(--leading-small);
  margin: 0;
  max-width: var(--aside-width);
}

.left {
  left: var(--gutter);
}

.right {
  right: var(--gutter);
}

.note {
  position: absolute;
  bottom: var(--note-bottom);
  width: 100%;
  text-align: center;
  color: var(--color-note);
  font-size: var(--type-note);
  letter-spacing: var(--tracking-note);
  opacity: 0; /* until journey.ts's first frame */
}

.note span {
  display: block;
  margin-top: var(--note-arrow-gap);
  font-size: var(--type-arrow);
  animation: bob var(--bob) infinite;
}

@keyframes bob {
  50% {
    transform: translateY(var(--bob-distance));
  }
}

@media (prefers-reduced-motion: reduce) {
  .note span {
    animation: none;
  }
}
```

`src/components/Header.tsx`, exactly:
```tsx
import type { Ref } from 'react'
import { BRAND, getApp, nav } from '../content'
import { asset } from '../lib/assets'
import styles from './Header.module.css'

// Fades in with the hero; inert until it's mostly visible (journey.ts).
export function Header({ ref }: { ref: Ref<HTMLElement> }) {
  return (
    <header ref={ref} className={styles.header} inert>
      <nav className={styles.nav} aria-label="Main navigation">
        {nav.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
      <a className={styles.brand} href="#top" aria-label={`${BRAND} home`}>
        <img src={asset('mark.svg')} alt="" width="45" height="34" />
      </a>
      <a href={getApp.href}>{getApp.label}</a>
    </header>
  )
}
```

`src/components/Header.module.css`, in words:
- `.header`: `position: absolute; inset: var(--header-top) var(--gutter) auto` (top, the two side gutters, bottom
  auto); flex row, `justify-content: space-between`, `align-items: center`; `z-index: 4`; `font-size: var(--type-nav)`;
  `opacity: 0; pointer-events: none` (the script takes both over).
- `.nav`: flex row, `gap: var(--nav-gap)`.
- `.brand`: `position: absolute; left: 50%; transform: translateX(-50%)`, and no `top`: it sits on the row's centre
  line through its static position in the flex row (don't add `top: 50%`).
- `.brand img`: `display: block; width: var(--mark-width)` (no height rule: the `height="34"` attribute stays).

### 3. The white section (`<main id="app">`)
- White, black text, padding 26 px top / 30 px sides / 90 px bottom (phones 20 / 18 / 60), `position: relative;
  z-index: 2; overflow: hidden`, scroll margin 20 px.
- **Label row:** a 1 px `#222222` line across the top, then 14 px below it "• The Melune app" in 13 px (the bullet is
  a `::before` with 8 px after it).
- **Rhythm rings:** an SVG 1440 × 350 viewBox at full width (height from its ratio), 55 px above and 50 px below:
  five ellipses (centres x 163, 441, 719, 997, 1275; y 175; radii 156 × 165), stroked 4 px with round caps and dash
  `.1 18` (round dots 18 units apart), in a vertical gradient lilac `#b6adff` (0–35%) → magenta `#ff35e3` (58%) →
  coral `#ff4e52` (78%) → gold `#ffb923` (100%). Phones: 170% wide, shifted 20% left (the section clips it), 45 px
  above and below.
- **About grid:** two columns `1.2fr 1fr` with an `8vw` gap (phones: one column, 45 px gap). Left: "a little
  insight. / a better night." in `clamp(42px, 5.4vw, 85px)` (phones 52 px), line height 1.02. Right (`id="features"`,
  scroll margin 60 px): a 2 × 2 grid of features, 45 px row gap and 35 px column gap (phones 35 / 23 px), starting
  155 px down (phones 0): each a 20 px title (≥ 1800 px 25 px, phones 18 px), 13 px gap, then the text in 14 px (≥ 1800
  px 18 px, phones 13 px), line height 1.38, tracking −0.025em, at most 36 characters wide.

`src/components/AppSection.tsx`, exactly:
```tsx
import { aboutTitle, features, sectionLabel } from '../content'
import { Rhythm } from './Rhythm'
import styles from './AppSection.module.css'

export function AppSection() {
  return (
    <main id="app" className={styles.main}>
      <div className={styles.label}>{sectionLabel}</div>
      <Rhythm className={styles.rhythm} />
      <div className={styles.grid}>
        <h2 className={styles.title}>
          {aboutTitle[0]}
          <br />
          {aboutTitle[1]}
        </h2>
        <div className={styles.features} id="features">
          {features.map((feature) => (
            <article key={feature.title}>
              <h3 className={styles.featureTitle}>{feature.title}</h3>
              <p className={styles.featureText}>{feature.body}</p>
            </article>
          ))}
        </div>
      </div>
    </main>
  )
}
```

`src/components/Rhythm.tsx`, exactly:
```tsx
// Five dotted rings, lilac at the top through magenta and coral to gold.
export function Rhythm({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 1440 350" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="rhythm-color" x1="0" y1="0" x2="0" y2="350" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--rhythm-lilac)" />
          <stop offset=".35" stopColor="var(--rhythm-lilac)" />
          <stop offset=".58" stopColor="var(--rhythm-magenta)" />
          <stop offset=".78" stopColor="var(--rhythm-coral)" />
          <stop offset="1" stopColor="var(--rhythm-gold)" />
        </linearGradient>
      </defs>
      <g stroke="url(#rhythm-color)" strokeWidth="4" strokeLinecap="round" strokeDasharray=".1 18">
        {[163, 441, 719, 997, 1275].map((cx) => (
          <ellipse key={cx} cx={cx} cy="175" rx="156" ry="165" />
        ))}
      </g>
    </svg>
  )
}
```

`src/components/AppSection.module.css`, in words:
- `.main`: `background: var(--color-white); color: var(--color-ink); padding: var(--main-top) var(--gutter)
  var(--main-bottom); position: relative; z-index: 2; overflow: hidden; scroll-margin-top: var(--main-scroll-margin)`.
- `.label`: `border-top: 1px solid var(--color-rule); padding-top: var(--label-gap); font-size: var(--type-small)`.
  `.label::before`: `content: '•'; margin-right: var(--bullet-gap)`.
- `.rhythm`: `display: block; width: var(--rhythm-width); max-width: none; height: auto; margin: var(--rhythm-margin);
  transform: translateX(var(--rhythm-shift))`.
- `.grid`: `display: grid; grid-template-columns: var(--about-columns); gap: var(--about-gap)`.
- `.title`: `font-size: var(--type-about); font-weight: var(--weight-regular); letter-spacing:
  var(--tracking-display); line-height: var(--leading-about); margin: 0`.
- `.features`: `display: grid; grid-template-columns: 1fr 1fr` (two columns at every size); `gap:
  var(--features-gap); padding-top: var(--features-top); scroll-margin-top: var(--features-scroll-margin)`.
- `.featureTitle`: `font-size: var(--type-feature-title); font-weight: var(--weight-regular); letter-spacing:
  var(--tracking-display); margin: 0 0 var(--feature-title-gap)`.
- `.featureText`: `font-size: var(--type-feature); line-height: var(--leading-feature); letter-spacing:
  var(--tracking-body); margin: 0; max-width: var(--feature-measure)`.

### 4. Footer (`<footer id="download">`)
- Black, padding 28 px top / 30 px sides (phones 24 / 18), `overflow: hidden`. It is **`position: sticky; bottom: 0;
  z-index: 0`**: it waits under the page, and the white section (z-index 2) scrolls up off it like a lid.
- A grid with a **280 px row gap** between the top row and the wordmark.
- **Top row** (13 px / 1.2, phones 10 px, at least 34 px tall): "Softer nights. / Brighter mornings." on the left, the
  "m" mark centred (45 px wide, phones 32), "© 2026 Melune / All rights reserved" on the right, right-aligned.
- **Wordmark:** the SVG `<img>` at the full width plus 20 px on each side (it bleeds past the gutters) and sunk 5 px
  into the page's bottom edge, its height from its ratio. At 1440 wide (only) its ink starts and ends on the 30 px
  gutters: the bleed is a fixed 20 px while the SVG's own side margins scale with the width, so elsewhere the ink sits a
  few px inside or outside the gutters. The `<img>`'s `width="1481" height="366"` are the viewBox rounded (1480.71).
- Reduced motion: the footer is `position: relative` (no reveal).
- Right after the footer, an empty `<div id="download">` is the target of "Get Melune ↗": a link to the sticky footer
  itself would stop where the footer already shows, so the marker at the end of the page makes the link scroll down to
  the whole footer.

`src/components/Footer.tsx`, exactly:
```tsx
import { BRAND, WORD, footer } from '../content'
import { asset } from '../lib/assets'
import styles from './Footer.module.css'

// The footer waits under the page (sticky to the bottom) and is uncovered as the white section scrolls away.
// The wordmark is an SVG: stroke-built letters, a sunset gradient and a blur that grows towards the baseline.
export function Footer() {
  return (
    <>
      <footer className={styles.footer}>
        <div className={styles.top}>
          <p>
            {footer.left[0]}
            <br />
            {footer.left[1]}
          </p>
          <img className={styles.mark} src={asset('mark.svg')} alt={BRAND} width="45" height="34" />
          <p className={styles.end}>
            {footer.right[0]}
            <br />
            {footer.right[1]}
          </p>
        </div>
        <img className={styles.wordmark} src={asset('melune-wordmark.svg')} alt={WORD} width="1481" height="366" />
      </footer>
      {/* "Get Melune" links here, at the very end of the page: a link to the sticky footer itself would stop
          where the footer already shows */}
      <div id="download" />
    </>
  )
}
```

`src/components/Footer.module.css`, exactly:
```css
.footer {
  padding: var(--footer-top) var(--gutter) 0;
  overflow: hidden;
  background: var(--color-night);
  position: sticky;
  bottom: 0;
  z-index: 0;
  display: grid;
  row-gap: var(--footer-gap);
  isolation: isolate;
}

.top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  font-size: var(--type-footer);
  line-height: var(--leading-small);
  position: relative;
  min-height: var(--footer-top-height);
}

.top p {
  margin: 0;
}

.end {
  text-align: right;
}

.mark {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: var(--mark-width);
}

/* full bleed: 20 px past the gutters, sunk 5 px into the page's bottom edge */
.wordmark {
  display: block;
  width: calc(100% + 2 * var(--wordmark-bleed));
  height: auto;
  margin: 0 calc(-1 * var(--wordmark-bleed)) calc(-1 * var(--wordmark-sink));
}

@media (prefers-reduced-motion: reduce) {
  .footer {
    position: relative;
  }
}
```

## Motion

### The journey timeline
Everything in the pinned section hangs on one number, **s**: the journey's scroll progress, `clamp(−top / (height −
innerHeight))` of the section, **eased** every frame towards that target with `1 − exp(−dt / 80 ms)` (dt capped at
64 ms; no easing with reduced motion). From s, every frame:

| s | What happens |
|---|---|
| load, 0 → 1.5 s | the intro un-blurs: opacity 0 → 1, blur 22 → 0 px, scale 1.05 → 1 (smoothstep over 1500 ms) |
| 0.015 → 0.08 | the scroll note fades out |
| 0.18 → 0.22 | the eyelid curtain appears (dark centre, pink lids at the top and bottom edges) |
| 0.19 → 0.39 | the lids close to a slit, bowed (the aperture curves down 13% at the sides); each intro line samples the curtain at 9 × 5 points over its box and blurs (up to 22 px), swells (scale 1.035 × 1.06), gains a text stroke (4.5 px) and glow (32 px) and takes the lid colour by how much of it is covered |
| 0.36 → 0.43 | the intro fades out |
| 0.38 → 0.43 | the lids open onto the hero gradient |
| 0.42 → 0.49 | hero in: the hero line and the lit word (the pillow and the dotted matrix from 0.43) |
| 0.43 → 0.50 | the header fades in (clickable once over 60% opacity, `inert` until then) |
| 0.59 → 0.65 | hero out: blurs to 10 px and grows 2.5%; the dots and the word fade (the pillow from 0.58) |
| 0.64 → 0.69 | the crown takes over the gradient |
| 0.65 → 0.85 | the crown's shoulders fold in and it gathers into a doorway (width and curvature separately, never a plain zoom); warm light drains down it |
| 0.73 → 0.84 | the doorway's foot closes; its contour sharpens (0.74 → 0.81) |
| 0.855 → 0.96 | the river image replaces the field, revealed from the doorway's foot downward |
| 0.88 → 0.96 | the portal copy fades in and rises 20 px |

The **pointer** (eased with a 95 ms time constant, its "active" value with 120 ms) turns the pillow around a resting
tilt (±0.45 rad across the screen width, ±0.33 rad up and down), is the only place the dotted matrix shows (a 0.06 →
0.40 screen-height falloff around it) and aims the word's spotlight. Without a pointer the word sits at 30% white and
there are no dots. Touch never lights it; leaving the stage or the window lets it fade. The shader's
ambient **time** keeps the gradient flowing, the river meandering and the dots pulsing; **reduced motion sets time to
0** (a still frame per scroll position) and drops the scroll easing. The canvas draws at the device pixel ratio capped
at 1.6, and only while the journey is on screen.

**The lit word.** The word is drawn into an offscreen 2D canvas at the WebGL canvas's size rounded up to powers of
two: Involve at weight 600, tracking −0.04em, sized so its width is 78% of the screen, centred on its ink, white, then
uploaded as a mipmapped texture (unit 1). A second copy blurred by 14 px (unit 2) gives the spotlight's soft edge. It
is drawn once at start (in the fallback font, invisible then) and again once Involve has loaded and on every resize;
a page that starts with no size (a hidden tab or frame) skips it until its first resize. The shader shows the word
only from s 0.42, so the fallback-font copy is never seen unless the font is still loading when you get there. At 600 the canvas emboldens
the Regular face (see Design tokens): keep that weight.

`src/lib/shader.ts`, exactly (the hard bit: the whole picture is this one fragment shader):
```ts
// The one full-screen shader: the eyelid curtains, the moving hero gradient, the ray-marched pillow, the dotted
// matrix and the lit word, the portal crown that gathers into a doorway, and the light river (the portal image,
// rippled). Uniform `progress` is the journey's scroll progress 0 → 1; `time` is seconds (0 with reduced motion).
export const VERTEX = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`

export const FRAGMENT = `precision highp float;
uniform vec2 res;uniform vec2 pointer;uniform float pointerActive;uniform float time;uniform float progress;uniform sampler2D blurredWordImage;uniform sampler2D wordImage;uniform float wordReady;uniform sampler2D portalImage;uniform float imageReady;
float ss(float a,float b,float v){return smoothstep(a,b,v);}
float word(vec2 uv){
  return texture2D(wordImage,clamp(uv,vec2(0.),vec2(1.))).a;
}
mat2 turn(float angle){float c=cos(angle),s=sin(angle);return mat2(c,-s,s,c);}
vec3 pillowLocal(vec3 p){
  p.xy=turn(-.17)*p.xy;
  p.xz=turn((pointer.x-.5)*.9+.18)*p.xz;
  p.yz=turn((pointer.y-.5)*.65-.24)*p.yz;
  return p;
}
float pillowDistance(vec3 p){
  vec3 local=pillowLocal(p);
  // A sewn rectangular perimeter with pointed corners and inward-curving sides.
  vec2 q=abs(local.xy)/vec2(.87,.60);
  vec2 pinched=abs(local.xy)/vec2(
      1.-.14*(1.-min(q.y*q.y,1.)),
      1.-.14*(1.-min(q.x*q.x,1.)));
  vec2 edge=pinched-vec2(.835,.565);
  float outline=length(max(edge,0.))+min(max(edge.x,edge.y),0.)-.035;
  // The filling swells at the centre and thins to the seam at all four edges.
  vec2 face=pinched/vec2(.87,.60);
  float fullness=max(0.,(1.-face.x*face.x)*(1.-face.y*face.y));
  float thickness=.012+.265*pow(fullness,.52);
  return max(outline,abs(local.z)-thickness)*.50;
}
void main(){
  vec2 uv=gl_FragCoord.xy/res;vec2 screenUV=uv;vec2 p=vec2((uv.x-.5)*res.x/res.y,uv.y);
  float t=time*.18;float s=progress;
  vec3 pink=vec3(1.,.18,.65),red=vec3(1.,.16,.17),gold=vec3(1.,.68,.20),violet=vec3(.65,.04,1.),cyan=vec3(.51,.88,1.);
  float flow=sin(uv.x*5.+uv.y*3.+t)+.45*sin(uv.x*8.-uv.y*4.-t*.8);
  vec3 field=mix(red,pink,ss(-1.,1.,flow));
  field=mix(field,gold,ss(.65,1.1,uv.y+.10*sin(uv.x*7.+t))*.9);
  field=mix(field,vec3(.96,.24,.78),ss(-.4,.9,sin(uv.x*6.-uv.y*4.+t*.7))*.48);
  // Two bowed eyelids close toward a narrow horizontal slit.
  float cover=ss(.19,.39,s);
  float bow=.13*pow(abs(uv.x-.5)*2.,1.6);
  float aperture=mix(.78,-.15,cover)-bow;
  float curtain=ss(aperture-.14,aperture+.14,abs(uv.y-.5));
  curtain*=ss(.18,.22,s);
  float opening=ss(.38,.43,s);
  float transition=ss(.59,.90,s);
  // Fixed artwork coordinates: the light boundary morphs; the camera never zooms.
  float aspect=res.x/res.y;
  float artworkAspect=2752./1536.;
  float artworkHeight=max(1.,1.12*aspect/artworkAspect);
  float artworkWidth=artworkHeight*artworkAspect/aspect;
  float artworkTop=.309-.222*artworkHeight;
  vec2 tex=vec2((screenUV.x-.497)/artworkWidth+.5,
                            1.-((1.-screenUV.y)-artworkTop)/artworkHeight);
  float crownReveal=ss(.65,.76,s);
  float gather=ss(.72,.85,s);
  // First a broad crown emerges from the field; its shoulders then fold inward.
  // Independent width and curvature avoid the impression of a scaled portal.
  float radiusX=mix(1.30,.068,gather);
  float radiusY=mix(.34,.068,ss(.70,.85,s));
  float shoulder=mix(1.12,.710,crownReveal);
  vec2 archPoint=vec2((tex.x-.5)*artworkAspect,max(tex.y-shoulder,0.));
  float archDistance=(length(archPoint/vec2(radiusX,radiusY))-1.)*min(radiusX,radiusY);
  // Close the foot of the portal before the river starts to flow.
  float portalBase=mix(-.35,.56,ss(.73,.84,s));
  // Fade the foot without adding it to the coloured contour distance.
  float footSoftness=mix(.04,.0018,ss(.74,.81,s));
  float footFade=ss(portalBase-footSoftness,portalBase+footSoftness,tex.y);
  float contourFocus=ss(.74,.81,s);
  float softness=mix(.032,.0018,contourFocus);
  float archMask=1.-ss(-softness,softness,archDistance);
  float rim=exp(-pow(archDistance/(softness*1.7),2.));
  float outerGlow=exp(-max(archDistance,0.)/mix(.065,.009,contourFocus));
  float depth=max(shoulder+radiusY-tex.y,0.);
  // Warm light drains down the crown and shoulders, exposing darkness behind it.
  float descending=ss(.65,.85,s)*1.15;
  float lightFront=exp(-pow((depth-descending*.50)/.15,2.));
  float innerBand=exp(-pow((archDistance+.025)/.035,2.));
  vec3 warm=mix(field,vec3(1.,.36,.10),ss(.65,.80,s)*.55);
  warm=mix(warm,vec3(1.,.83,.42),innerBand*.68+lightFront*.20);
  vec3 exterior=mix(vec3(.025,.12,.14),vec3(.003,.002,.008),ss(.69,.81,s));
  exterior*=outerGlow;
  vec3 sculpted=mix(exterior,warm,archMask);
  sculpted=mix(sculpted,vec3(1.,.10,.20),rim*.58);
  sculpted+=vec3(.09,.018,.04)*outerGlow*(1.-archMask);
  sculpted*=footFade;
  vec3 result=mix(field,sculpted,ss(.64,.69,s));
  // Continuous downstream waves, anchored at the mouth of the portal.
  // Smooth spatial falloff prevents the upright arch from drifting.
  float riverDepth=clamp((.48-tex.y)/.48,0.,1.);
  float riverWeight=ss(0.,.65,riverDepth);
  float travel=riverDepth*8.5-time*.48;
  float meander=.048*sin(travel)+.022*sin(riverDepth*15.-time*.31+1.4);
  float breathing=1.+riverWeight*.065*sin(riverDepth*10.-time*.38);
  tex.x=.5+(tex.x-.5)/breathing+meander*riverWeight;
  tex.y+=.012*sin(riverDepth*12.-time*.48)*riverWeight;
  // A smaller current rides the main bends without changing the portal crown.
  tex.x+=.006*sin(riverDepth*24.-time*.85)*riverWeight;
  vec3 artwork=texture2D(portalImage,tex).rgb;
  artwork*=step(0.,tex.y)*step(tex.y,1.)*step(0.,tex.x)*step(tex.x,1.);
  // A single soft reveal joins crown, foot and river. Replace the temporary
  // field completely before the copy appears so no capped layer survives on top.
  float riverArrival=ss(.88,.96,s);
  float revealFront=mix(.48,-.20,riverArrival);
  float artworkReveal=ss(revealFront-.12,revealFront+.12,tex.y);
  result=mix(result,artwork*artworkReveal,ss(.855,.88,s)*imageReady);
  vec3 eyelidColor=mix(vec3(1.,.03,.18),vec3(1.,.18,.65),ss(.04,.5,abs(screenUV.y-.5)));
  result=mix(eyelidColor*curtain,result,opening);
  float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
  result+=grain*.012*max(curtain,opening)*mix(1.,.25,transition);
  // Cursor-rotated thermal cushion, rendered behind the word and its light.
  float pillowVisibility=ss(.43,.49,s)*(1.-ss(.58,.65,s));
  if(pillowVisibility>.001){
      float cushionScale=min(.58,aspect*.43)*.60;
      vec2 cushionUV=(screenUV-vec2(.5,.5))*vec2(aspect,1.)/cushionScale;
      float aura=exp(-dot(cushionUV/vec2(1.1,.85),cushionUV/vec2(1.1,.85))*1.5);
      result=mix(result,vec3(.62,.04,.20),aura*.23*pillowVisibility);
      if(length(cushionUV)<1.25){
          vec3 origin=vec3(cushionUV,1.25);
          float ray=0.;float hit=0.;vec3 surface=origin;
          for(int i=0;i<48;i++){
              surface=origin-vec3(0.,0.,ray);
              float distance=pillowDistance(surface);
              if(distance<.0015){hit=1.;break;}
              ray+=max(distance,.002);
              if(ray>2.5)break;
          }
          if(hit>.5){
              vec2 e=vec2(.002,0.);
              vec3 normal=normalize(vec3(
                  pillowDistance(surface+e.xyy)-pillowDistance(surface-e.xyy),
                  pillowDistance(surface+e.yxy)-pillowDistance(surface-e.yxy),
                  pillowDistance(surface+e.yyx)-pillowDistance(surface-e.yyx)));
              vec3 local=pillowLocal(surface);
              float light=clamp(dot(normal,normalize(vec3(-.4,.65,1.))),0.,1.);
              float heat=clamp(.20+.68*light+.10*sin(local.x*3.+local.y*2.),0.,1.);
              vec3 thermal=mix(vec3(.85,.035,.16),vec3(1.,.33,.08),ss(.08,.48,heat));
              thermal=mix(thermal,vec3(1.,.77,.40),ss(.40,.95,heat));
              float seam=exp(-pow(local.z/.018,2.));
              thermal=mix(thermal,vec3(1.,.20,.10),seam*.55);
              float speckle=fract(sin(dot(gl_FragCoord.xy,vec2(41.3,73.7)))*43758.5453)-.5;
              thermal+=speckle*.045;
              result=mix(result,thermal,pillowVisibility*.88);
          }
      }
  }
  // Fine dotted matrix: short connected runs pulse gently behind the hero.
  vec2 grid=screenUV*vec2(res.x/res.y,1.)*180.;
  vec2 cell=floor(grid);
  vec2 block=floor(cell/vec2(7.,6.));
  float seed=fract(sin(dot(block,vec2(127.1,311.7)))*43758.5453);
  float route=mod(floor(seed*11.),6.);
  float horizontal=1.-step(.5,abs(mod(cell.y,6.)-route));
  float vertical=1.-step(.5,abs(mod(cell.x,7.)-floor(seed*7.)));
  float pulse=ss(-.5,.7,sin(time*.65+seed*6.283+block.y*.24));
  float twinkle=.25+.75*pow(.5+.5*sin(time*(1.4+seed*1.8)+dot(cell,vec2(2.17,3.31))),3.);
  float dots=1.-ss(.081,.216,length(fract(grid)-.5));
  float cursorDistance=length((screenUV-pointer)*vec2(res.x/res.y,1.));
  float cursorMask=(1.-ss(.06,.40,cursorDistance))*pointerActive;
  float edgeFade=ss(0.,.12,screenUV.y)*(1.-ss(.88,1.,screenUV.y));
  float heroDots=ss(.43,.49,s)*(1.-ss(.59,.65,s));
  float dotAlpha=dots*max(horizontal,vertical)*(.144+.576*pulse)*twinkle*cursorMask*edgeFade*heroDots;
  result=mix(result,vec3(1.,.94,.97),dotAlpha);
  // A broad horizontal light envelope illuminates the entire glyph height.
  float wordVisibility=ss(.42,.49,s)*(1.-ss(.59,.65,s))*wordReady;
  if(wordVisibility>.001){
  float spot=exp(-pow((screenUV.x-pointer.x)/.15,2.))*pointerActive;
  float glyph=word(screenUV);
  // A true Gaussian mask preserves smooth, even letter silhouettes.
  float blurred=texture2D(blurredWordImage,screenUV).a;
  float wordAlpha=mix(glyph,blurred,ss(0.,.18,spot))*(.30+.68*spot);
  // Radial projection: the letters cast a translucent fan in every direction.
  // Cursor height tilts its centre, but never limits illumination to part of a glyph.
  vec2 lightOrigin=vec2(mix(.5,pointer.x,.65),.5-(pointer.y-.5)*.10);
  float beam=0.;
  for(int i=1;i<=64;i++){
      float travel=float(i)/64.;
      vec2 source=mix(screenUV,lightOrigin,travel*.92);
      float emission=texture2D(wordImage,source,2.8+travel*1.5).a;
      float sourceSpot=exp(-pow((source.x-pointer.x)/.18,2.));
      beam+=emission*sourceSpot*(1.-travel*.55)/64.;
  }
  float beamAlpha=(1.-exp(-beam*6.))*.52*pointerActive;
  // Keep the projected light airy, and avoid filling the letter counters.
  float outsideWord=ss(.07,.22,abs(screenUV.y-.5));
  float projection=beamAlpha*mix(.22,1.,outsideWord);
  result=mix(result,vec3(.96,.97,1.),projection*wordVisibility);

  result=mix(result,vec3(1.),clamp(wordAlpha*wordVisibility,0.,.98));
  }
  gl_FragColor=vec4(max(result,0.),1.);
}`
```

`src/lib/journey.ts`, exactly (WebGL setup, the word texture, and the frame loop that writes the shader's uniforms and
the HTML layers' styles):
```ts
import { FRAGMENT, VERTEX } from './shader'
import { clamp, smooth } from './math'

// The pinned opening. Scroll progress s (0 → 1 over the journey, eased) drives the shader and the HTML layers:
//   0.015–0.08  scroll note fades          0.18–0.43  eyelids close over the words, then open (0.38–0.43)
//   0.36–0.43   "close your eyes" fades    0.42–0.65  hero: gradient, pillow, dotted matrix, lit word, header
//   0.64–0.85   crown → doorway, its foot  0.855–0.96 portal image and the light river, then the copy (0.88–0.96)
//               closes (0.73–0.84)
export type JourneyParts = {
  journey: HTMLElement
  stage: HTMLElement
  canvas: HTMLCanvasElement
  intro: HTMLElement
  lines: HTMLElement[]
  hero: HTMLElement
  portalCopy: HTMLElement
  header: HTMLElement
  note: HTMLElement
}

export function startJourney(parts: JourneyParts, word: string, portalImageUrl: string): () => void {
  const { journey, stage, canvas, intro, lines, hero, portalCopy, header, note } = parts
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
  let disposed = false

  // WebGL setup; without it the stage shows a static gradient (data-webgl="off")
  let program: WebGLProgram | null = null
  let ready = false
  const textures: WebGLTexture[] = []
  const shaders: WebGLShader[] = []
  let buffer: WebGLBuffer | null = null
  const u: Record<string, WebGLUniformLocation | null> = {}
  const texture = (unit: number) => {
    const t = gl!.createTexture()!
    textures.push(t)
    gl!.activeTexture(gl!.TEXTURE0 + unit)
    gl!.bindTexture(gl!.TEXTURE_2D, t)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, 1, 1, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, new Uint8Array(unit === 0 ? [0, 0, 0, 255] : [0, 0, 0, 0]))
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE)
    return t
  }
  let portalTexture: WebGLTexture | null = null
  let wordTexture: WebGLTexture | null = null
  let blurredWordTexture: WebGLTexture | null = null
  if (gl) {
    try {
      const compile = (type: number, source: string) => {
        const shader = gl.createShader(type)!
        shaders.push(shader)
        gl.shaderSource(shader, source)
        gl.compileShader(shader)
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader) ?? 'shader')
        return shader
      }
      program = gl.createProgram()!
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program) ?? 'program')
      gl.useProgram(program)
      buffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
      const a = gl.getAttribLocation(program, 'a')
      gl.enableVertexAttribArray(a)
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
      for (const name of ['res', 'time', 'progress', 'pointer', 'pointerActive', 'portalImage', 'imageReady', 'wordImage', 'blurredWordImage', 'wordReady'])
        u[name] = gl.getUniformLocation(program, name)
      portalTexture = texture(0)
      const artwork = new Image()
      artwork.crossOrigin = 'anonymous'
      artwork.onload = () => {
        if (disposed) return
        gl.useProgram(program)
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, portalTexture)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, artwork)
        gl.uniform1i(u.portalImage, 0)
        gl.uniform1f(u.imageReady, 1)
      }
      artwork.src = portalImageUrl
      ready = true
    } catch (e) {
      console.error('Melune rendering:', e)
      journey.dataset.webgl = 'off'
    }
  } else journey.dataset.webgl = 'off'

  // The hero word stays semantic HTML; its visual mask is drawn into a texture the shader lights.
  const wordCanvas = document.createElement('canvas')
  const wordContext = wordCanvas.getContext('2d')!
  const blurredWordCanvas = document.createElement('canvas')
  if (ready && gl) {
    wordTexture = texture(1)
    gl.uniform1i(u.wordImage, 1)
    blurredWordTexture = texture(2)
    gl.uniform1i(u.blurredWordImage, 2)
    journey.dataset.shaderWord = ''
  }
  function measureWord() {
    // a page loaded with no size (a hidden tab or frame) waits for its first resize
    if (!wordTexture || !gl || !canvas.width || !canvas.height) return
    wordCanvas.width = 2 ** Math.ceil(Math.log2(canvas.width))
    wordCanvas.height = 2 ** Math.ceil(Math.log2(canvas.height))
    const ctx = wordContext, w = innerWidth, h = innerHeight
    ctx.setTransform(wordCanvas.width / w, 0, 0, wordCanvas.height / h, 0, 0)
    // fit the word to 78% of the screen width, centred on its ink
    let size = w * 0.25
    ctx.font = `600 ${size}px Involve`
    ctx.letterSpacing = `${-size * 0.04}px`
    size *= (w * 0.78) / ctx.measureText(word).width
    ctx.font = `600 ${size}px Involve`
    ctx.letterSpacing = `${-size * 0.04}px`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = 'white'
    const metrics = ctx.measureText(word)
    const baseline = h * 0.5 + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2
    ctx.fillText(word, w * 0.5, baseline)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, wordTexture)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, wordCanvas)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    // blur once per resize, the same Gaussian radius in both screen axes
    blurredWordCanvas.width = wordCanvas.width
    blurredWordCanvas.height = wordCanvas.height
    const blurContext = blurredWordCanvas.getContext('2d')!
    blurContext.setTransform(wordCanvas.width / w, 0, 0, wordCanvas.height / h, 0, 0)
    blurContext.filter = 'blur(14px)'
    blurContext.drawImage(wordCanvas, 0, 0, w, h)
    gl.activeTexture(gl.TEXTURE2)
    gl.bindTexture(gl.TEXTURE_2D, blurredWordTexture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, blurredWordCanvas)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.useProgram(program)
    gl.uniform1f(u.wordReady, 1)
    gl.activeTexture(gl.TEXTURE0)
  }
  document.fonts.load('600 1em "Involve"').then(() => !disposed && measureWord())

  // The pointer turns the pillow and aims the light; touch never lights it.
  const pointer = { x: 0.5, y: 0.5, aimX: 0.5, aimY: 0.5, active: 0, target: 0 }
  const onPointerMove = (event: PointerEvent) => {
    const rect = stage.getBoundingClientRect()
    pointer.aimX = (event.clientX - rect.left) / rect.width
    pointer.aimY = 1 - (event.clientY - rect.top) / rect.height
    pointer.target = event.pointerType === 'touch' ? 0 : 1
  }
  const onPointerLeave = () => { pointer.target = 0 }
  stage.addEventListener('pointermove', onPointerMove)
  stage.addEventListener('pointerleave', onPointerLeave)
  window.addEventListener('blur', onPointerLeave)

  const started = performance.now()
  let target = 0, current = 0, last = 0, active = true, raf = 0

  const progress = () => clamp(-journey.getBoundingClientRect().top / (journey.offsetHeight - innerHeight))
  function measure() {
    target = progress()
    if (ready && gl) {
      const dpr = Math.min(devicePixelRatio || 1, 1.6)
      canvas.width = Math.round(innerWidth * dpr)
      canvas.height = Math.round(innerHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      measureWord()
    }
  }
  const updateScroll = () => { target = progress() }

  function frame(now: number) {
    const dt = Math.min(64, now - last || 16)
    last = now
    current += (target - current) * (reduced.matches ? 1 : 1 - Math.exp(-dt / 80))
    const s = current
    const follow = 1 - Math.exp(-dt / 95)
    pointer.x += (pointer.aimX - pointer.x) * follow
    pointer.y += (pointer.aimY - pointer.y) * follow
    pointer.active += (pointer.target - pointer.active) * (1 - Math.exp(-dt / 120))

    // the words un-blur over 1.5 s after load, then fade as the eyelids open
    const reveal = reduced.matches ? 1 : smooth(0, 1500, now - started)
    intro.style.opacity = String((1 - smooth(0.36, 0.43, s)) * reveal)
    intro.style.filter = `blur(${(1 - reveal) * 22}px)`
    intro.style.transform = `scale(${1 + (1 - reveal) * 0.05})`
    // Each line samples the same curved, feathered curtain the shader draws (9 × 5 points over its box) and blurs,
    // swells and takes the eyelid's colour where it's covered. Layout offsets ignore transforms: no feedback.
    const cover = smooth(0.19, 0.39, s)
    const curtainVisible = smooth(0.18, 0.22, s)
    const width = intro.clientWidth, height = intro.clientHeight
    const boxes = lines.map((line) => [line.offsetLeft, line.offsetTop, line.offsetWidth, line.offsetHeight])
    lines.forEach((line, i) => {
      const [left, top, lineWidth, lineHeight] = boxes[i]
      let contact = 0, gradientGreen = 0, gradientBlue = 0
      for (let y = 0; y < 5; y++)
        for (let x = 0; x < 9; x++) {
          const uu = (left + (lineWidth * (x + 0.5)) / 9) / width
          const v = (top + (lineHeight * (y + 0.5)) / 5) / height
          const bow = 0.13 * Math.pow(Math.abs(uu - 0.5) * 2, 1.6)
          const aperture = 0.78 + (-0.15 - 0.78) * cover - bow
          const density = smooth(aperture - 0.14, aperture + 0.14, Math.abs(v - 0.5)) * curtainVisible
          // ignore the barely visible outer fringe; respond to visible overlap
          const overlap = smooth(0.12, 0.85, density)
          contact += overlap
          // eyelidColor in the shader at this point
          const tint = smooth(0.04, 0.5, Math.abs(v - 0.5))
          gradientGreen += overlap * (0.03 + (0.18 - 0.03) * tint)
          gradientBlue += overlap * (0.18 + (0.65 - 0.18) * tint)
        }
      const hit = contact / 45
      const tintGreen = contact > 0 ? gradientGreen / contact : 0.03
      const tintBlue = contact > 0 ? gradientBlue / contact : 0.18
      const colorMix = smooth(0, 0.55, hit)
      line.style.color = `rgb(255,${Math.round(255 * (1 - colorMix + colorMix * tintGreen))},${Math.round(255 * (1 - colorMix + colorMix * tintBlue))})`
      line.style.webkitTextStroke = `${hit * 4.5}px currentColor`
      line.style.filter = `blur(${hit * 22}px)`
      line.style.textShadow = `0 0 ${hit * 32}px currentColor`
      line.style.transform = `scale(${1 + hit * 0.035},${1 + hit * 0.06})`
      line.style.opacity = String(1 - hit * 0.32)
    })
    hero.style.opacity = String(smooth(0.42, 0.49, s) * (1 - smooth(0.59, 0.65, s)))
    hero.style.filter = `blur(${smooth(0.59, 0.65, s) * 10}px)`
    hero.style.transform = `scale(${1 + smooth(0.59, 0.65, s) * 0.025})`
    portalCopy.style.opacity = String(smooth(0.88, 0.96, s))
    portalCopy.style.transform = `translateY(${(1 - smooth(0.88, 0.96, s)) * 20}px)`
    const headerAlpha = smooth(0.43, 0.5, s)
    header.style.opacity = String(headerAlpha)
    header.style.pointerEvents = headerAlpha > 0.6 ? 'auto' : 'none'
    header.inert = headerAlpha < 0.6
    note.style.opacity = String((1 - smooth(0.015, 0.08, s)) * reveal)
    if (ready && active && gl) {
      gl.useProgram(program)
      gl.uniform2f(u.res, canvas.width, canvas.height)
      gl.uniform2f(u.pointer, pointer.x, pointer.y)
      gl.uniform1f(u.pointerActive, pointer.active)
      gl.uniform1f(u.time, reduced.matches ? 0 : now / 1000)
      gl.uniform1f(u.progress, s)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }
    raf = requestAnimationFrame(frame)
  }

  addEventListener('scroll', updateScroll, { passive: true })
  addEventListener('resize', measure)
  // draw only while the journey is on screen
  const observer = new IntersectionObserver(([entry]) => { active = entry.isIntersecting })
  observer.observe(journey)
  measure()
  raf = requestAnimationFrame(frame)

  return () => {
    disposed = true
    cancelAnimationFrame(raf)
    observer.disconnect()
    removeEventListener('scroll', updateScroll)
    removeEventListener('resize', measure)
    stage.removeEventListener('pointermove', onPointerMove)
    stage.removeEventListener('pointerleave', onPointerLeave)
    window.removeEventListener('blur', onPointerLeave)
    if (gl) {
      textures.forEach((t) => gl.deleteTexture(t))
      shaders.forEach((sh) => gl.deleteShader(sh))
      if (buffer) gl.deleteBuffer(buffer)
      if (program) gl.deleteProgram(program)
    }
    delete journey.dataset.webgl
    delete journey.dataset.shaderWord
  }
}
```

### Wheel inertia
The wheel doesn't scroll the page directly: each tick moves a goal (lines × 16 px, pages × the screen height), and
the real page scroll glides towards it with a 105 ms time constant (dt capped at 50 ms), snapping when it's within
0.75 px. It leaves alone pinch zoom (Ctrl), Cmd and Shift wheels, mostly-horizontal wheels, form fields and any inner
scroll area. A pointer press, a touch, a scrolling key (arrows, Page Up/Down, Home, End, Space) or a resize stops the
glide. Off with reduced motion. Anchor links glide with the page's `scroll-behavior: smooth` (auto with reduced motion).

`src/lib/wheelGlide.ts`, exactly:
```ts
import { clamp } from './math'

// Wheel inertia on the real document scroll (so the sticky stage stays in sync): each wheel tick moves a goal, and
// the page glides towards it (time constant 105 ms). Any pointer, touch or scrolling key stops the glide.
export function startWheelGlide(): () => void {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let scrollGoal = scrollY, scrollFrame = 0, scrollTime = 0
  function stopInertia() {
    cancelAnimationFrame(scrollFrame)
    scrollFrame = 0
    scrollTime = 0
    scrollGoal = scrollY
  }
  function glideScroll(now: number) {
    if (reduced.matches) {
      stopInertia()
      return
    }
    const dt = Math.min(50, now - scrollTime || 16)
    scrollTime = now
    const remaining = scrollGoal - scrollY
    if (Math.abs(remaining) < 0.75) {
      window.scrollTo({ top: scrollGoal, behavior: 'instant' })
      scrollFrame = 0
      scrollTime = 0
      return
    }
    window.scrollTo({ top: scrollY + remaining * (1 - Math.exp(-dt / 105)), behavior: 'instant' })
    scrollFrame = requestAnimationFrame(glideScroll)
  }
  const onWheel = (event: WheelEvent) => {
    if (reduced.matches || event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
    const start = event.target instanceof Element ? event.target : null
    if (start?.closest('input,textarea,select,[contenteditable="true"],dialog')) return
    // let any independently scrollable region take its own wheel input
    for (let el = start; el && el !== document.body; el = el.parentElement) {
      const style = getComputedStyle(el)
      if (/auto|scroll/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 1) return
    }
    event.preventDefault()
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1)
    if (!scrollFrame) scrollGoal = scrollY
    scrollGoal = clamp(scrollGoal + delta, 0, document.documentElement.scrollHeight - innerHeight)
    if (!scrollFrame) scrollFrame = requestAnimationFrame(glideScroll)
  }
  const onScroll = () => { if (!scrollFrame) scrollGoal = scrollY }
  const onKey = (event: KeyboardEvent) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) stopInertia()
  }
  addEventListener('wheel', onWheel, { passive: false })
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('pointerdown', stopInertia, { passive: true })
  addEventListener('touchstart', stopInertia, { passive: true })
  addEventListener('keydown', onKey)
  addEventListener('resize', stopInertia)
  reduced.addEventListener('change', stopInertia)
  return () => {
    stopInertia()
    removeEventListener('wheel', onWheel)
    removeEventListener('scroll', onScroll)
    removeEventListener('pointerdown', stopInertia)
    removeEventListener('touchstart', stopInertia)
    removeEventListener('keydown', onKey)
    removeEventListener('resize', stopInertia)
    reduced.removeEventListener('change', stopInertia)
  }
}
```

### Footer reveal
No script: the footer is sticky at the bottom under the page (z-index 0) and the journey and white section (z-index
2) scroll off it. Reduced motion makes it a normal block.

### No WebGL
If the shader fails to compile or link, the script logs "Melune rendering:" with the error; if WebGL is missing
altogether it logs nothing. Either way it marks the section `data-webgl="off"`: the canvas shows the still radial
gradient from the first screen to the last (behind "close your eyes" too), and the hero word shows as HTML text at 30%
opacity. There are no lids, but the intro lines still blur and tint at the same scroll positions (the script computes
them from the curtain's maths), and the header, copy and fades still follow the scroll. That is the design's fallback:
keep it.

## Build order
1. Create the project, delete the leftovers, add `index.html`, `main.tsx`, `tokens.css`, `global.css`,
   `assets.ts`, `math.ts` and `content.ts`. Make `App.tsx` return a fragment with only the skip link for now. Check:
   the page is black and empty (Tab shows the skip link), the font preload loads from the CDN (no 404s in the network
   list), no console errors.
2. Add `shader.ts` and `journey.ts` (Journey imports them), then `Header`, `Journey`, `Rhythm`, `AppSection`,
   `Footer`, and `App.tsx` without the wheel effect (leave out its `useEffect` line and the two imports it uses). Run
   `npm run build` and `npm run lint`. Check the layout at 1440 × 900: the intro words centred on black, 7.2 screens of pinned stage, then the white section,
   then the footer uncovered as the white section lifts off it, the wordmark across the bottom.
3. Check the phone layout at 390 × 844 (≤ 760 px values: 650svh journey, 52 px about title, one-column grid, the rings
   170% wide) and at 1920 wide (≥ 1800 px values). No horizontal scroll at any width.
4. Check each row of the timeline table by scrolling:
   the curtain colouring the words, the hero with the pillow turning under the cursor and the spotlight on the word,
   the crown gathering into the doorway, the river and the copy.
5. Add `wheelGlide.ts` and the effect in `App.tsx` (the file as shown). Run `npm run build` and `npm run lint`.
   Check: wheel scrolling glides; a click stops it.
6. Check reduced motion (no ambient flow, no easing, no bob, no reveal) and no WebGL (the gradient fallback), then
   compare everything with this prompt section by section.
After each step: run the project and check it before going on.

## Done when
- [ ] On load, "close your eyes" un-blurs over 1.5 s; the note bobs.
- [ ] Scrolling: pink lids close over the words, each line blurs and turns pink where it's covered; the lids open on a
      moving red-pink-gold gradient with the pillow (turning with the cursor), the dotted matrix around the cursor and
      "melune" lit by a spotlight that follows it; the header fades in.
- [ ] The gradient becomes a crown, gathers into a doorway, its foot closes, the river of light flows out and "your
      night, brought to light." fades in with the side notes; it all reverses when scrolling back up.
- [ ] The white section scrolls over the pinned stage and lifts off the footer; the wordmark spans the footer.
- [ ] Involve is the only font; all assets load from `assets.uberdesigner.ai/melune`; no console errors or 404s.
- [ ] Phone (≤ 760 px), wide (≥ 1800 px), reduced motion and no-WebGL versions as described; no horizontal scroll
      from 375 to 2560 px wide.
- [ ] `npm run build` and `npm run lint` pass (exit code 0; oxlint prints nothing when it finds nothing).
- [ ] The header's "m" scrolls to the top of the page, "Get Melune ↗" to the end of the page (the whole footer).

## Make it yours
- **Copy:** everything is in `src/content.ts`. `BRAND` is the product name (title-case, in the header, copy and
  footer); `WORD` is the lowercase name the shader lights in the hero. Update `index.html`'s title and description
  too.
- **Wordmark:** the footer SVG is artwork: replace `melune-wordmark.svg` with your own (same full-bleed slot, any
  aspect ratio; set the `<img>`'s width and height attributes to its ratio).
- **Colours:** page colours, the rings and the fallback gradient are in `tokens.css`; the shader's palette (gradient,
  eyelids, pillow, crown) is in `shader.ts` (search for `vec3(`).
- **Imagery:** the river is `portal-river.webp`; a replacement should keep the doorway's position (the shader's
  artwork coordinates place it at 49.7% across and 30.9% down).
- **Timing:** the journey's length is `--journey-height`; the beats are the `smooth(…)` ranges in `journey.ts` and the
  `ss(…)` ranges in `shader.ts` (keep the two in step: the text samples the same curtain the shader draws).
