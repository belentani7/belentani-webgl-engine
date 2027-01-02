# DESIGN.md — belentani-webgl-engine (03_creativo)
**Domain:** 03_creativo | **Vibe:** WebGL-first, experimental, neon, glassmorphism, 432Hz
**Generated:** 2026-12-11

## Design Tokens
| Token | Value |
|-------|-------|
| color-primary | #0D0D0D |
| color-accent | #FF3366 |
| color-bg | #000000 |
| color-surface | #111111 |
| color-text | #FFFFFF |
| color-muted | #888888 |
| font-family | 'Syne', 'Space Grotesk', system-ui |
| border-radius | 0 |
| box-shadow | 0 0 40px -4px rgba(255,51,102,0.4), inset 0 1px 0 rgba(255,255,255,0.05) |

## Typography Scale
- Display: 3.5rem / 1.1 / 700
- H1: 2.5rem / 1.2 / 600
- H2: 1.875rem / 1.3 / 600
- H3: 1.5rem / 1.4 / 500
- Body: 1rem / 1.6 / 400
- Small: 0.875rem / 1.5 / 400

## Spacing Scale (rem)
- xs: 0.25 | sm: 0.5 | md: 1 | lg: 1.5 | xl: 2 | 2xl: 3 | 3xl: 4

## Component States
- Default: surface bg, primary text, accent border (focus)
- Hover: surface + 10% brightness, accent text
- Active: surface - 10% brightness, accent bg
- Disabled: 40% opacity, cursor not-allowed
- Focus: 2px solid accent, outline-offset 2px
- Loading: skeleton pulse with accent at 20% opacity

## Motion
- Duration: 150ms (micro), 250ms (standard), 400ms (macro)
- Easing: cubic-bezier(0.4, 0, 0.2, 1)
- Reduced-motion: respect prefers-reduced-motion

## Responsive Breakpoints
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: 1024px - 1440px
- Wide: > 1440px

## Accessibility (WCAG 2.2 AA)
- Contrast: >= 4.5:1 text, >= 3:1 UI
- Focus: visible, 2px solid accent
- Keyboard: all interactive reachable
- ARIA: labels, roles, states on all custom components

## Domain-Specific Rules
- WebGL canvas takes priority over DOM
- Three.js r170+, GSAP 3.12+, Postprocessing 6.35+
- Adaptive quality for Intel UHD 620 (tier 1/2/3)
- 432Hz Web Audio synthesis where applicable
- Glassmorphism: backdrop-filter blur(20px) + rgba(255,255,255,0.05)
- Chromatic aberration on hero transitions
- No external CDN - all assets bundled
