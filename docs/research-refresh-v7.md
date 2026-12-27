# Market evidence and assumptions — review 27 December 2026

## Source verification

| Market | Source and period | Observed denominator | Model use / limitation |
| --- | --- | ---: | --- |
| UK | [ONS UK business: activity, size and location, 2026, Table 3](https://www.ons.gov.uk/businessindustryandtrade/business/activitysizeandlocation/bulletins/ukbusinessactivitysizeandlocation/2026) | 101,000 wholesale VAT/PAYE registered businesses (rounded) | 101,000 × 12% assumed product fit × 25% assumed reach = 3,030. Excludes unregistered firms; not buyers or demand. 2026 figure matches 2025 rounded count. |
| UAE | [Dubai Media Office, 17 Feb 2026, Dubai Chamber 2025 review](https://www.mediaoffice.ae/en/news/2026/february/17-02/dubai-chamber-of-commerce-2025) | 71,830 new member companies; 34.5% wholesale and retail activity; about 24,781 proxy | 24,781.35 × 20% assumed fit × 30% assumed reach → 1,486 (floor). Activity share applied to an annual new-member flow, not a stock of unique firms, UAE-wide TAM or buyer list. |
| Singapore | [SingStat wholesale trade industry profile, 2024](https://www.singstat.gov.sg/files/be829a33-29f1-402b-adcc-87cb39cac083.pdf#page=2) | 57,715 establishments | 57,715 × 12% assumed fit × 22% assumed reach → 1,523 (floor). Establishments may belong to the same enterprise. No newer same-scope denominator verified. |

The country figures have different definitions and cannot be added into a measured global TAM. The company in the simulation is hypothetical; the model intentionally keeps its default scenarios stable rather than pretending the updated source proves conversion. The UAE rounding correction does not alter the modeled pool.

## Commercial calibration and confidence

| Driver | V7 base assumption | Independent evidence / remaining test |
| --- | --- | --- |
| Annual contract value | $6k UK, $7k UAE, $7.5k SG | Hypothesis; test with buyer budget, willingness to pay, signed pilot and renewal terms. |
| Reach / conversion / sales lag | 12–20% fit, 22–30% reachable, 10–14 opportunities/rep/month, 18–22% win, 3–4 months | Hypothesis; measure de-duplicated qualified accounts, contacted cohorts, stage progression and lag, not cold outreach replies alone. |
| Retention | Annual logo churn 4–5%, expansion 5–7%, contraction 2% | [SaaS Capital 2025 B2B SaaS retention survey](https://www.saas-capital.com/wp-content/uploads/2025/09/RB32WS1-2025-B2B-SaaS-Retention-Benchmarks.pdf): median GRR 90%, NRR 98% for respondents below $12k ACV; excludes companies below $1m ARR. V7 cohort GRR roughly 93–94%, optimistic relative to this benchmark. Different population; not country-specific or predictive. Test churn/contraction sensitivity and observe actual cohort renewals. |
| Acquisition efficiency | UK single-rep base modeled CAC payback about 9.6 months | [Aleph/Benchmarkit 2026 benchmark](https://www.getaleph.com/answers/cac-payback-period-saas-2026): median payback 16 months from 198 respondents (2025 operating data). Metric and population differ; directional only. Verify channel spend, labor, new-logo attribution and gross profit against observed cohorts. |
| Costs / commissions | Rep compensation $4.8k–$6k/mo; demand $2.5k–$3.2k/mo; 15% commission on partner-sourced subscriptions; 20% COGS | Planning assumptions; request local recruiter quotations, paid channel quotes, partner proposals and delivery costs. |
| Collection / onboarding | One-month collection lag, 1% bad debt, 3–4 activations per rep/month | Planning assumptions; obtain invoice terms, actual collections and onboarding throughput. |
| Tax and capex | Both zero by default, editable in workbook | Placeholder, not jurisdiction-specific tax or legal advice. Model FX is a price shock, not real currency conversion; obtain local advice before spending. |

**Validation hierarchy:** public counts verified; public benchmarks directional; account fit, paid demand, costs and operating assumptions unvalidated. No real customers, revenue, conversion or endorsement claimed.

## Decision gate

Run the accompanying discovery protocol before spending; record independent evidence, revise input values with a documented rationale, then re-run the downside case. A modeled feasible plan means only that specified constraints passed, not that expansion is advisable.
