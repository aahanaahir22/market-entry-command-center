# Expansion Room V7 – Model contract

**Purpose:** reproducible hypothetical market-entry decisions for a B2B SaaS case. No sales, customer pilots, product-market fit, or investment returns are claimed.

## Calculation method

- USD; 36 monthly periods and fractional expected-value customer counts. Each market starts on its configured month; rep productivity ramps 50%, 75%, then 100%.
- Expected qualified wins derive from lagged opportunities and scenario-adjusted conversion. Onboarding capacity and a finite reachable account-pool proxy cap activations; backlog advances until available capacity or remaining pool is exhausted.
- MRR rolls forward with lost cohort MRR, remaining-cohort expansion and contraction, and newly activated subscription MRR. ARR = MRR × 12. One-off implementation revenue is not part of ARR.
- Gross contribution equals subscriptions and setup revenue less COGS and recurring partner commissions. Acquisition cost includes planned sales payroll and demand spend. CAC is cumulative acquisition cost divided by modeled activations; CAC payback is blended CAC / (end-period ARPA × modeled gross margin).
- Accounts receivable grows by invoiced revenue minus due balances. Collections are due revenue less bad debt; cash moves with actual modeled collections minus expenses, tax provision and capex. No financing is assumed. Central costs continue if launch is deferred. Default tax and capex are zero, not legal or accounting advice.
- GRR and NRR use the month-24 recurring revenue cohort with market-specific retention, contraction and expansion assumptions over 12 months. New logos are excluded.
- Model denominators are non-comparable proxies: UK registered wholesale businesses, UAE new-member cohort proxy, Singapore wholesale establishments. Fit and reach shares are illustrative. The source register is the pre-existing December 2026 research snapshot; it is not a fresh market census or validated target pipeline.
- Source: decision-engine.js, version 7.0.0. Inputs, plan, forecast rows, market-level schedules and constraints export as JSON; monthly CSV and a decision memo are also available. Scenario ID is a deterministic non-cryptographic FNV-1a identifier.

## Portfolio search

Enumerates ordered market combinations, 0/6/12-month start spacing, 1/2/3 identical reps per selected market, marketing multipliers .75/1/1.25, and market/direct/partner/hybrid motion. Simultaneous permutation duplicates are removed. Filter by reserve floor, max reps and markets, gross contribution margin and CAC payback. Feasible plans sort by the objective then ARR and cash floor. Default search considers 468 candidates; the finite grid is not a global continuous optimization. No feasible candidate is explicit.

Eight independent stress configurations include no shock, sales cycle +2 months, 30% demand spend increase, 50% commission increase, 25% win-rate decline, 40% capacity reduction, 2 additional collection months, and 10% realized ACV reduction. Base, Downside, Upside settings can be combined with each.

## Verification

Run `node test-v7.cjs`: cash, receivable, operating, ARR reconciliation; sales-cycle/capacity and finite pool limits; zero-win and defer cases; shock behavior; hard limits and input validation; deterministic optimization; independently enumerated single-market search. Existing studio and archived workbooks remain accessible under studio.html; they are historical versions and should not be compared to V7 without a version-specific reconciliation.

## Limitations and validation

This is a portfolio research demonstrator, not a live operating system: no paid data, CRM credential, authenticated team workflow, or verified customer pilot. Verify denominators, pricing, local regulation, channel terms, churn and acquisition costs with current authorized sources and real discovery before spending. A formula-equivalent V7 spreadsheet and independent audit are not yet delivered. No guaranteed outcomes.
