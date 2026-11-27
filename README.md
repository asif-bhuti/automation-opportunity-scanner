# Operations Leak Scanner (v4) - deXevel

Free 3-minute, client-side operations diagnostic built for Property Management & Letting Agencies across the UK, Australia, Ireland, and New Zealand (with recruitment, marketing, solar, and general service verticals retained for existing URL links).

**Live URL:** `https://www.dexevel.co/`
**Design System:** deXevel Strategic Modernism Coral (Travertine paper, Cotton stationery cards, Charcoal ink, Espresso board controls, Pressed Coral stamps and X mark; Fraunces + Plus Jakarta Sans + JetBrains Mono).

## What Changed in v4

- **Strategic Modernism Coral Rebrand:** Replaced retired dark teal and pure white with locked Travertine/Cotton tokens, letterpress surfaces, Fraunces/Plus Jakarta Sans/JetBrains Mono fonts, `dexevel-x.svg` wordmark, and matching Espresso/Coral PDF exports.
- **Property Management & Letting Agencies (Default Vertical):** Added `property` as the default vertical with door-based / PM-hour economics, Australia (`au`, `AUD A$`) alongside UK (`GBP`), Ireland (`EUR`), New Zealand (`NZD`), dynamic currency labels, franchise vs independent framing, and letting software stack options (Alto, Reapit, Fixflo, PropertyMe, Console Cloud, Property Tree, InspectRealEstate / Snug / 2Apply, Tapi / Kolmeo, Goodlord, Spreadsheets + Outlook / M365).
- **Verified 2026 Regional Rules & Stack Kill-Rules:** UK 15 Dec 2026 England PRS Database (£7,000 to £40,000 Section 82 fines) + Homes Act 2018 / HHSRS Cat 1 damp liability, Ireland 14 Sep 2026 RTB 7-day rule (€15k + €15k), AU NSW A$110k/A$55k + VIC/QLD rules, NZ mandatory 2026 Healthy Homes, shadow-PMS reality, and automatic suppression of redundant modules when an office already runs InspectRealEstate/Snug/2Apply, Goodlord, or Tapi/Kolmeo.
- **Five Copy-Paste Templates:** Cert chase sequence, off-portal repair intake checklist, one-tap owner quote approval chase, month-end owner digest & uniform CMA-compliant review check-in, and viewing pre-qualification reply.
- **Pre-Filled Quick Links:** Supports `?industry=property&region=uk&auto=1` (and `au`, `ie`, `nz`) to jump straight to a pre-filled report with an "Edit answers" button.

## Run Tests

```bash
node --test test/*.test.js
```

## Run Locally

```bash
npx serve -l 4173 .
```

## Constraints

- Zero backend, zero AI calls inside the tool, £0 marginal cost.
- On-screen report is 100% free with no signup; soft Web3Forms gate on optional PDF download only (`data-web3forms-key` on `<body>`).
- Clean copy: zero em dashes, zero exclamation marks, zero banned buzzwords, zero invented proof.
