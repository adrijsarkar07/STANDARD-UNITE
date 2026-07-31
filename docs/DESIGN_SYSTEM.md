# Unite Mart — Design System

Light, clean, Flipkart-inspired e-commerce theme. Every screen consumes design tokens from
`@theme` in `src/app/globals.css` (CSS variables) and `src/lib/tokens.ts` (JS mirror). No
hard-coded colours in components.

## Brand

- **Product**: Unite Mart
- **Assistant**: Standard Unite (avatar = `/icons/icon.svg`)
- Logo assets in `public/brand/`:
  - `logo.svg` — full colour (blue mark + wordmark)
  - `logo-mono-white.svg`
  - `logo-mono-blue.svg`
  - `public/icons/icon.svg` — 512px blue rounded app icon / favicon / avatar

## Colour Tokens

| Token | Hex       | Usage |
|-------|-----------|-------|
| `--color-background`      | `#FFFFFF` | page background |
| `--color-primary`         | `#2874F0` | accent / buttons / links |
| `--color-primary-dark`    | `#1E5FD6` | hover / active |
| `--color-primary-light`   | `#EAF3FF` | surfaces / pale blue |
| `--color-success`         | `#1BA672` | success states |
| `--color-error`           | `#E5313D` | errors |
| `--color-warning`         | `#F5A623` | warnings |
| `--color-text`            | `#14181F` | primary text |
| `--color-text-secondary`  | `#5A6473` | secondary text |
| `--color-border`          | `#DCE6F5` | borders / dividers |

## Radius & Shadow

- `--radius-card: 12px` — cards, inputs, buttons (bordered)
- `--radius-pill: 999px` — pills, search, tags
- `--shadow-card`, `--shadow-card-hover`, `--shadow-pop` — soft blue-tinted shadows

## Typography

- **Headings**: `--font-heading` → Fraunces (serif)
- **Body/UI**: `--font-body` → Inter
- Loaded via `next/font/google` in `src/app/layout.tsx` with `--font-heading` &
  `--font-body` CSS variables.

## Tailwind Utilities

```css
@layer utilities {
  .note-box { border: 2px dashed var(--color-primary); background: var(--color-primary-light); }
  .toke-card { background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-card); }
  .chip-reason { background: var(--color-primary-light); color: var(--color-primary-dark); }
}
```

Component classes: `toke-card`, `note-box`, `chip-reason`, `rounded-card`, `rounded-pill`.

## Usage

Use Tailwind classes that map to tokens directly (e.g. `text-primary`, `bg-primary-light`,
`border-border`, `text-text-secondary`, `rounded-card`, `rounded-pill`, `shadow-card`).
