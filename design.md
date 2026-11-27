# Design: deXevel Operations Leak Scanner (v4)

Locked to **deXevel Strategic Modernism (Coral Stationery)** from `D:\deXevel\projects\dexevel-strategic-modernism\design.md` and `tokens.css`.

## System
- Genre: modern-minimal stationery workbench
- Theme: Strategic Modernism Coral (Travertine light + Espresso dark controls)
- Axes: warm serif display (`Fraunces`) + humanist sans (`Plus Jakarta Sans`) + tabular mono (`JetBrains Mono`)
- Surface invariant: zero pure white (`#FFFFFF`), zero retired dark teal (`#00CAB1`)

## Palette Roles
- Desk surface: `#F0EBE7` (`--color-desk`) with subtle felt texture (`assets/felt.svg`)
- Paper surfaces: `#F8F4F1` (`--color-paper`) and `#F1ECE8` (`--color-paper-2`)
- Cotton card stock: `#FDFBF8` (`--color-cotton`) with cotton texture (`assets/cotton.svg`), `--edge-stock`, and `--cast-stock`
- Charcoal ink: `#1D1614` (`--color-ink`) and Muted `#615955` (`--color-muted`)
- Espresso board: `#1F1917` (`--color-board`) with warm bone type `#F7F3EE` (`--color-board-type`)
- Pressed Coral: `#BA4A34` (`--color-paid`) reserved strictly for the `deXevel` angled-tick `X` mark, settled/flagged stamps, focus outlines, and bottleneck flags

## Typography Discipline
- `Fraunces` (600/700): display headlines, section titles, card titles, italic stamp accents
- `Plus Jakarta Sans` (300/400/500/600/700): body prose, UI controls, form labels, and the `deXevel` wordmark (`"de"` and `"evel"` at Light weight `300` paired with the Pressed Coral `X` mark)
- `JetBrains Mono` (400/500/600): live ticker figures, maturity scores, currency columns, step counters, mono tags

## Controls & Motion
- Primary action (`.btn--ink` / `.btn--primary`): `--color-board` fill with `--color-board-type` text, `8px` radius, `48px` min-height
- Secondary action (`.btn--card` / `.btn--ghost`): `--color-cotton` + `--tex-cotton` letterpress stock with `--edge-stock` and `--cast-stock`
- Calm motion only: `transform` and `opacity` transitions (`120ms` / `220ms`), zero decorative shimmers, zero infinite grid animations, full `prefers-reduced-motion` support
- Exported PDF reports (`js/pdf.js`) mirror the Espresso header, Pressed Coral accent line, Travertine callout strips, and Charcoal ink hierarchy
