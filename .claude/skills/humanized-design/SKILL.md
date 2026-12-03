---
name: humanized-design
description: House design system for the Chapinik (چاپی نیک) site — the owner's logo, navy and sky-blue palette and frosted-glass surfaces, applied so every page looks designed by a person for this print workshop, not generated. Use whenever you add, restyle or review any page, section or component in this project (home, catalog, category, studio, blog, about, contact, footer, navbar), or when something "looks AI-made", generic, templated or cheap.
---

# Humanized design — چاپی نیک

A generated page looks like the average of every page: centred headline, small label above it,
row of icon cards, a stock palette.  A designed page makes decisions that come
from the subject. This skill holds the decisions already made for Chapinik. Follow them; do not
re-decide them per page.

For a full redesign of a new page, also run the `design-taste-frontend` skill (draw, inspect,
critique). This file is the project's fixed art direction on top of it.

## 1. The idea (never lose it)

> On this site, **the workshop's own order ticket and press bed at No. 10, Sadeghi alley, off
> 15 Khordad street** become **the page**: one half stays put like the press bed holding the
> product, the other half is read like the job ticket that travels with every order.

- The workshop is real and local: 15 Khordad street, Jamshidpour, Sadeghi dead-end, No. 10.
  Show the street, the trade (squeegee, screen frame, qalamkar stamp, printed cloth), never a
  stock office.
- The printed artefact of this world is the **order ticket (برگه سفارش)**: zigzag-cut slip,
  rows with dotted leaders, one inverted total row. Use it for process, quotes and summaries.
- The **live thing** is the press: pick a product and colour, press, see the print appear
  (sublimation at 200°C; the magic mug reveals its design with boiling water).

## 2. Direction: the split stage

- Home is a split stage: a sticky, inset photograph or product stage on one side (RTL: the
  right), a calm reading column on the other. Change what the column holds every section
  (list, slip, giant word, ledger, drawing) and let at least one section run full width.
- Other pages: a single 12-column grid, equal outer margins (`container`), left/right edges
  shared by text blocks; never a centred stack of cards.

## 3. Brand (from the owner's logo — non-negotiable)

- **Logo**: `LogoMark` / `Logo` in `src/components/ui/Logo.tsx` — navy C ring, sky-blue folded
  arrow, the three dots of «چ»; wordmark «چاپی نیک» + `CHAPINIK` tracked wide. `tone="light"` on
  dark grounds. Favicon: `src/app/icon.svg`. Never recolour or redraw it; if the owner supplies
  the original file, put it in `public/brand/` and use it instead of the redraw.
- **Colour**: navy `#0b1638` (`ink-950`, all text and dark stages) · sky `#00aeef` (`brand-500`,
  the primary action with navy text, active states, glows) · frost ground `#eef3f9` (`paper`).
  No magenta, no violet, no cream.
- **Type**: display **Noto Kufi Arabic** 800 (`font-display`) — geometric like the logo's letters;
  text **Vazirmatn** 400/500/700, body 17px, leading 1.8. Persian digits everywhere.

## 4. Glass (the owner's chosen style)

The owner asked for a glassy site. Glass is the house surface; it overrides the generic
"no glass / no shadows / no gradients" rule of `design-taste-frontend` for this project only.
Use it with discipline so it reads premium, not template:

| Class | Use |
| --- | --- |
| `.page-backdrop` (in layout) | Fixed soft navy/sky light behind everything — glass needs colour behind it |
| `.glass` | Default light panel: cards, list rows, FAQ, form groups |
| `.glass-strong` | Floating things: drawer, menus, dialogs, chat |
| `.glass-dark` | Panels on navy: method cards, chips over photos, contact band |
| `.navy-stage` | Dark sections (home split, contact, footer, calculator result) |
| `.btn-primary` | Sky fill, navy text, sky glow — one per screen |

Rules that still hold:
- Glass sits over something: the backdrop, a navy stage or a photo. Never glass on flat white.
- Radii: 12px controls, 16–18px rows, 24–28px panels and media; pills only for tabs/chips.
- Shadows only the soft glass shadow and the sky glow on the primary action.
- Gradients only as light (backdrop glows, the navy stage) or as a scrim under text on a photo;
  never on text, never rainbow.
- No eyebrow labels, no index numbers, no emoji in UI, no icon-in-tinted-square card rows,
  no invented proof (customers, years, reviews). Headlines at most two lines.
- Real pictures of the trade (section 5) stay; glass frames them, never replaces them.

## 5. Pictures

- Real pictures live in `public/images/`, each listed in `public/images/credits.json` and
  credited in the footer line. A found picture shows the world around the workshop, never
  claimed as Chapinik's own work, shop or staff. Captions say what the picture is.
- Find more with `node ~/.claude/skills/design-taste-frontend/scripts/assets.mjs "<query>"`
  (queries: "Tehran bazaar", "qalamkar", "screen printing", "printed cotton Iran") and
  `--get <ref> --to public/images`.
- At least four real pictures on any marketing page; one dominant picture per screen.

## 6. Motion

Transform and opacity only, 150–400ms, staggered section entrances (60–90ms), the signature
move is the wordmark scaling on scroll. Everything has a `prefers-reduced-motion` fallback
(already global in `globals.css`). No pulsing, bouncing or looping attention effects.

## 7. Checks before you finish

1. `node ~/.claude/skills/design-taste-frontend/scripts/lint.mjs src` — no FAIL.
2. `npm run build && npx next start -p 3200`, then
   `node ~/.claude/skills/design-taste-frontend/scripts/inspect.mjs http://localhost:3200/ --allow glass,shadow,gradient,radius,font-not-dealt`
   — no other FAIL at 1440, 768, 390; open every screenshot. (Glass, its shadow, light
   gradients and rounded corners are the owner's brand choice; Persian needs its own faces.)
3. `npm run lint` and `npm run build` pass.
4. Click every link, form and control that worked before.
