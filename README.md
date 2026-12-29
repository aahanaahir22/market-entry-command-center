# Market Entry Command Center — Global SaaS GTM strategy

![Market Entry Command Center](banner.svg)

**Live platform:** https://market-entry-command-center.vercel.app/  
**Research and downloads:** https://market-entry-command-center.vercel.app/#library  
**Author:** Aahana Ahir | Independent strategy research and simulation | December 2026

An international market-entry study built around a proposed FreeZone B2B procurement SaaS offering. It compares UK, UAE and Singapore, connects public evidence to a 36-month commercial model and demonstrates the commercial decisions required before expansion.

## Executive review

| Skill demonstrated | Reviewable deliverable |
|---|---|
| Market selection and GTM strategy | [Interactive 36-month decision challenge](https://market-entry-command-center.vercel.app/) |
| Financial modeling and Excel | [Editable V7 workbook](reports/Market_Entry_V7_Editable_Model.xlsx) — seven formula-driven sheets; [19,665 numerical checks across 15 configurations](reports/v7-reconciliation.json). |
| Marketing budget allocation | [Travel Media Budget Lab](https://market-entry-budget-lab.vercel.app/) — simulated $18,000 Search/Display allocation and reinvestment decision. |
| Evidence and assumptions | [Research refresh and data limitations](docs/research-refresh-v7.md) · [Model contract](docs/model-v7.md) |

The forecasts and decisions are illustrative, not realized revenue or customer demand. No independently verified pilot participation is claimed.

## Travel Media Budget Lab

[Open the interactive budget case](https://market-entry-budget-lab.vercel.app/) · [Download the editable Excel workbook](travel-budget/Travel_Marketing_Budget.xlsx) · [Read the case study](https://market-entry-budget-lab.vercel.app/case-study.html) · [Verification evidence](travel-budget/verification.md)

A 30-day simulated Search and Display budget across the UK, Dubai, and Singapore. Compare equal split, search-heavy, and the recommended plan. Open the Excel workbook on Decision and change `Inputs!C8` from 100% to 115% to see the first $500 switch from UK Search to Dubai Display. All three opening plans deploy the same $18,000.

The Day 15 review lets you predict where the final $500 should go, then compare your choice against CPC, confirmation lag, capacity, and cash reserve decisions. The travel case uses public 2024 tourism indicators for context and illustrative media assumptions. In the B2B model, CAC is modeled sales payroll plus marketing divided by new customer wins.

## Version 6.0 — Field Notes / International Strategy Atlas

- A wholly new editorial identity: warm paper, deep navy, rust, muted teal and brass, with serif headlines and illustrated atlas / strategy desk.
- Full-page route curtains cover the previous route, replace its content, then reveal the new page. Rapid navigation and reduced-motion preferences supported.
- Re-themed analytical workspaces, geographic globe, charts, controls, boardroom, country and story views; all commercial model logic remains unchanged.
- New original concept assets: `assets/atlas-editorial.webp` and `assets/strategy-editorial.webp` (illustrated paper atlas and tactile executive chessboard, not geographic or commercial evidence).

## Version 5.0 — The world is your next market

- Cinematic full-width launchpad with original concept artwork, layered headline entrance, subtle pointer parallax and scroll reveals.
- Responsive editorial country dossiers and a keyboard-accessible four-category workspace selector (Explore, Plan, Decide, Prove).
- Signature War Room feature, model spotlight, interactive geographic globe and evidence/download section.
- New visual system for the analytical workspaces, route-aware mobile navigation and reading progress.
- Concept artwork (illustrative, not geographic evidence): `assets/orbital-hero.webp` (glass globe with chartreuse trade trails) and `assets/strategy-chess.webp` (illuminated chess king on a dark strategy table). Existing city photography retains its attribution.
- All existing research, simulations, formulas and downloads remain unchanged. Reduced-motion preferences are respected.

## Version 4.0 — Leadership Lab

- Cinematic scroll journey through London, Dubai and Singapore, opt-in synthesized ambient tones, and launch timeline.
- Four-person simulated board hearing with explicit 0–3 scoring per stakeholder; conditional approval requires 10/12, revision 6–9, rejection below 6.
- Five two-round negotiation exercises with transparent illustrative contribution economics.
- Market Pulse requests World Bank annual GDP, growth, inflation, imports and exports and Frankfurter blended FX; observation dates shown, failed requests never replaced by invented values. Policy watch is dated, not a live news feed.
- Territory studio with 100 identified/uncontacted candidates, hub-level geography, owner workloads, capacity, ARR targets and CSV exports.
- Deterministic research analyst performs evidence lookup and recalculates the existing model. Uncertainty and unsupported questions are explicitly disclosed.
- Validation lab stores user-entered feedback locally, with consent acknowledgment and export. No real interviews or independent usability tests are claimed.
- Run `node test-v4.cjs` and `python reconcile_v4.py` (requires openpyxl). Cached workbook summary comparison verifies seven base metrics, not independent financial validation. The original simulation and evidence limitations remain.

## Version 3.0 — Go Global

- Editorial semi-dark visual system with route-specific accents, cinematic destination cards, animated globe orbit and responsive mission-card grid.
- Pointer-responsive cards, staggered headline motion, route transitions and keyboard-accessible navigation; respects reduced-motion preferences.
- Existing research, models, simulations and downloads preserved without modifying commercial assumptions.

## Version 2.0

- Country landing pages with credited skyline photography and a rotating Natural Earth globe.
- 41-source reference register: official data, association directories, company references and commercial discovery sources; confidence and limitations included.
- 100 named target-account candidates (40 UK, 30 UAE, 30 Singapore), shortlist and ten account plans.
- 15 competitor-category references and battlecards.
- Scenario-based operating model (headcount, acquisition, churn, recurring expansion, setup revenue, commissions, cost of sales, receivables, collections, cash and runway).
- 20-round commercial leadership simulation, decision ledger and transparent rules.
- Customer ROI calculator, sales playbook, message drafts, simulated CRM, launch tracker and genuine-feedback log.
- 30-page global report, three country reports, seven five-page case studies, eight editable workbooks and six presentations (68 slides) with PDF versions.

## Model integrity

The initial scenario inputs are not actual results. In the simultaneous three-market base case the modeled month-36 ARR is approximately $3.11m, 36-month recognized revenue $3.83m and minimum cash $211k; the modeled conservative case breaches the opening $500k funding assumption. The XLSX forecast reconciles to the JavaScript forecast for these metrics. Sensitivity controls allow users to investigate the assumptions rather than infer actual traction.

## Architecture

```mermaid
flowchart LR
    A[Public research and account evidence] --> B[Source scope and assumptions]
    B --> C[Shared operating model]
    C --> D[36-month scenario forecast]
    C --> E[Market sizing and commercial economics]
    D --> F[Executive boardroom and assets]
    E --> G[War Room, ROI and GTM playbook]
    H[User-local decisions and shortlist] --> G
```

The website uses HTML/CSS/JavaScript, a canvas orthographic globe driven by Natural Earth/world-atlas 1:110m geometry and local browser state for simulation, shortlist, and feedback. No API key or account login is required.

## Run locally

```bash
python3 -m http.server 8000
# Open http://localhost:8000
node test-v2.cjs
```

The separate `release-assets.zip` attachment in the repository contains the downloadable research files; extract it into the project root for all local report links. The live site serves individual file downloads without extraction. The source datasets and generation scripts are retained; the model is independently runnable with Node. Office builders use the prescribed artifact tool runtime; PDF generation uses ReportLab.

## Evidence and known limitations

- Data definitions differ between markets: UK wholesale VAT/PAYE businesses, UAE Dubai Chamber new-member wholesale/retail cohort proxy, and Singapore wholesale establishments. They cannot be treated as a standardized count of unique firms.
- Target accounts are identified and uncontacted. Some candidate domains and employee/revenue fields remain unverified. Branch counts are not employee counts. No actual pipeline or quoted price is claimed.
- Market scoring, pricing, acquisition, LTV, forecasts and case outcomes are assumptions. Financial models simplify revenue recognition and cash collections and exclude tax, capex, debt and other overhead.
- Only a category-level competitor comparison is supplied; detailed current features/pricing, regulatory advice and customer interviews require validation.
- No genuine interviews or independently observed pilot outcomes yet. The validation log is designed for real feedback only.
- Geographic data and licensed photographs are fetched from public attributed sources; network failures fall back to a graticule. Browser QA exercised the live desktop primary interactions and downloads. Independent usability, mobile-device testing and Lighthouse measurements are pending.

## Source lineage

`data/evidence.json`, `data/accounts.json`, `data/competitors.json`, `data/cases.json`, `model.js`, `data/model-output.json`. Reference URLs, periods, quality and limitations travel with the evidence. The figures on the website and the saved forecast workbook use the same base assumptions.

## Expansion Room — V7

**[Open the no-login decision challenge](https://market-entry-command-center.vercel.app/)**. Choose a market, stress-test the investment and run a transparent, constrained 36-month portfolio model. The finite optimizer searches launch sequences, headcount, spend and sales motions; it explicitly reports no feasible candidates. Financial forecasts and assumptions export to CSV/JSON/decision memo. Results are expected-value illustrative scenarios, not actual customer sales.

- Original research, account planning, sales playbooks, cases, reports and historical workbooks: [Strategy Studio](https://market-entry-command-center.vercel.app/studio.html#home).
- [Model contract and limitations](docs/model-v7.md).
- Regression: `node test-v7.cjs`. No external packages needed.

### V7 validation release

- [Editable V7 Excel model](reports/Market_Entry_V7_Editable_Model.xlsx): 7 formula-driven sheets, model cases and all seven stress events, 36 monthly periods; change the yellow inputs and read Decision and Checks. Scenario factor edits are workbook-specific when changed from the website's defined cases.
- [Reconciliation evidence](reports/v7-reconciliation.json): 19,665 numerical comparisons against the JavaScript engine across 15 configurations.
- [Research refresh](docs/research-refresh-v7.md): 27 December 2026; primary statistics, definitions, commercial benchmarks and explicit limitations.
- [Independent reviewer protocol](docs/pilot-protocol-v7.md): recruitment pending, zero verified participants; use the [feedback form](reports/V7_Pilot_Feedback.md).
- [Release QA suite](qa/release.spec.cjs): Chromium, Firefox and WebKit, 320–1440 px viewports, keyboard navigation, WCAG A/AA automated checks, downloads, optimization and input security. See GitHub Actions for actual run status. This is not a substitute for manual assistive-technology or real-device testing.

## Comparative market intelligence

[Market intelligence lab](market-intelligence/index.html) applies adjustable, normalized weights to nine public World Bank observations (2025 population/GDP per capita, 2024 internet adoption) and the existing V7 financial engine. The ranking does not supersede launch gates. Includes a no-spend Google Ads practice planner and downloadable CSVs for native BI authoring. Public macro indicators are not TAM; modeled economics are not realized revenue. Run `node --test market-intelligence.test.cjs` to reproduce the checks. Tableau, Power BI and Looker Studio native authoring and publication remain unverified until done in those platforms.
