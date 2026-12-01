# Aster brand guide

## Name

**Aster** — from the Greek *aster*, “star”. An aster is also the flower whose petals radiate from a single point. The name works on both levels: navigation (a fixed point to build from) and craft (many parts arranged around one intent). It is short, pronounceable in every market, and does not box the product into “AI” or “IDE” as the category evolves.

- Wordmark: `ASTER`, Space Grotesk 700, uppercase, `0.14em` tracking.
- Product descriptor: **The AI-native code studio.**
- Tagline: **Describe it. Build it. Ship it.**
- Domain used in copy: `aster.dev`.

Alternative names considered: Vela, Rigel, Meridian, Lumen. Aster won because the mark, the metaphor and the verb all agree.

## Logo

The mark is a four-petal bloom derived from the reference template's “Luminous” symbol, redrawn for Aster:

- Four rounded petals rotate around a single center point.
- Three petals are warm white; one is mint — the AI collaborator inside the craft.
- A small negative-space center keeps the mark open rather than solid.
- The whole mark is rotated `−6°` so it feels hand-set, not mechanical.

Files:

| File | Use |
| --- | --- |
| `public/logo.svg` | Full-color mark on dark surfaces |
| `public/logo-alt.svg` | Monochrome mark (`currentColor`) on light or tinted surfaces |
| `src/app/icon.svg` | Favicon with dark rounded tile |
| `build/icon.png` | 512px desktop app icon |
| `src/components/brand.tsx` | `<AsterMark />`, `<AsterLogo />`, `<AsterBadge />` |

Clear space: at least the width of one petal on every side. Minimum size: 16px for the mark, 80px for the lockup. Never recolor the three white petals, outline the mark, or set the wordmark in a different typeface.

## Palette

| Token | Hex | Role |
| --- | --- | --- |
| Background | `#0B0C0C` | Page and studio canvas |
| Surface | `#111212` | Cards, panels |
| Raised | `#171918` | Hover, secondary surfaces |
| Foreground | `#F3F5F1` | Primary type |
| Muted | `#939A94` | Secondary type |
| Mint | `#7EEA9B` | Primary signal, AI, success |
| Sky | `#7EC4E3` | Code, links, preview |
| Amber | `#F2B76C` | Warnings, strings, highlights |

Borders are white at 9% opacity; hairlines are 1px, never gray-on-gray. Mint is used sparingly — one primary accent per view.

## Typography

| Family | Usage |
| --- | --- |
| **Geist** | UI, body, navigation, labels |
| **Space Grotesk** | Display headlines, wordmark, numbers |
| **Source Serif 4 italic** | Editorial emphasis inside headlines |
| **Geist Mono / system mono** | Code, keyboard hints, metadata |

The editorial italic is a deliberate contrast: the product is precise, the promise is human. Use it for one or two words per headline, never a whole paragraph.

## Voice

- Short sentences. Concrete verbs. No “revolutionize”, “unleash” or “supercharge”.
- Talk about what the builder gets: a running app, a reviewable diff, an export they own.
- Honest about limits. If something is a preview or a beta, say so.
- Never imply the AI replaces judgment. The line is “amplifying craft, never replacing judgment.”

## Motion

Fades and short translates (`0.7s`, cubic-bezier `0.22, 1, 0.36, 1`), a slow marquee for the closing CTA, and a soft pulse for live status. All motion is disabled under `prefers-reduced-motion`.
