# Travel media budget decision

A 30-day paid-media case for a fictional travel booking business. It allocates a simulated USD 18,000 across Search and Display in the United Kingdom, Dubai, and Singapore.

[Open the interactive case](https://market-entry-budget-lab.vercel.app/) · [Download the formula workbook](Travel_Marketing_Budget.xlsx) · [Read the decision memo](https://market-entry-budget-lab.vercel.app/case-study.html) · [Verification](verification.md)

## 60-second interview walkthrough

1. Open the live Day 15 review. Explain the $18,000 authority, $17,500 locked, and $500 still available.
2. Start with **CPC jump**, predict UK Search, then reveal. The higher CPC reduces UK Search band 2 to $702 expected incremental contribution. Dubai Display band 1 earns $731 and receives the $500.
3. Switch to **Hold cash** and reveal. No eligible discretionary block has positive contribution. The same $500 stays in reserve.
4. Reproduce both cases in **Inputs!C64** in Excel. See the comparison on **Decision**, ranks and eligible blocks on **Forecast**, and reconciliation on **Checks**.

## Opening plan reference

1. Open **Decision**. The opening plan funds **$12,500 Search** and **$5,500 Display** with about **420 expected confirmed bookings**, **$42.81 media CPA**, and **$40,609 contribution after media**.
2. Edit **Inputs!C8** from **100% to 115%**. UK Search falls from **$6,500 to $6,000**. Dubai Display increases from **$1,500 to $2,000**. With the opening capacity and channel limits, this is the first block displaced when the UK Search CPC multiplier rises above **1.1233×**.
3. Inspect **Forecast**. The second UK Search band loses to the first Dubai Display band on expected contribution per $500. Open **Sensitivity** to see which CPC and conversion combinations squeeze contribution or reduce UK Search spend.
4. Change **Inputs!I23** to **40 confirmed bookings** at baseline CPC and conversion. The UK Search allocation falls to **$1,000**, and the recommended plan redirects the available budget. Use the restore ranges in **Inputs** to return to the opening assumptions.

Opening benchmark comparison

| Plan | Search | Display | Expected bookings | Media CPA | After-media contribution |
| --- | ---: | ---: | ---: | ---: | ---: |
| Equal split | $9,000 | $9,000 | 399.0 | $45.12 | $37,323 |
| Search-heavy | $13,500 | $4,500 | 405.1 | $44.43 | $38,182 |
| Recommended | $12,500 | $5,500 | 420.4 | $42.81 | $40,609 |

## Application and model

- Local CPC and contribution per confirmed booking are converted to USD using the editable illustrative exchange rates. Bookings are modeled as spend divided by CPC times click-to-confirmed-booking conversion rate. Media CPA is spend divided by confirmed bookings. After-media contribution subtracts spend once.
- Each of the six market/channel pairs has two ordered spend bands. The second increases CPC and lowers or preserves conversion. Band limits and expected confirmed-booking capacity bound the number of eligible blocks. Channel floors are reserved first using the most valuable eligible blocks, then remaining eligible blocks are ranked by net contribution with stable ties. Channel caps bind in both steps. If the target is unaffordable or inventory runs out, the plan flags the missing funding or reports unspent budget.
- Equal and search-heavy benchmarks follow their fixed target distribution, enforce capacity and spend caps, and show a floor shortfall or unspent funds when their target becomes infeasible. Opening comparisons have equal actual spend.
- The 25-point workbook grid uses the same allocation formulas at each point, under the same budget and constraints. The browser grid uses multiples of the baseline rate; the workbook grid centers on the current editable inputs. The budget change and capacity examples are simulations.
- The 2024 public visitor indicators, definitions, and official source links sit beside the FX and campaign assumptions in the workbook. Those counts provide context and do not weight the allocator. The underlying B2B case uses its separate UK registered-business, Dubai Chamber new-member cohort, and Singapore establishment definitions.

## Day 15 input contract

| Input | Grain and units | Treatment |
| --- | --- | --- |
| Opening drivers | Each destination × channel. Local currency per click and per confirmation, click-to-booking probability, local currency per USD, booking capacity | `assumptions.js` supplies opening defaults. Excel exposes equivalent inputs. |
| Locked spend | Each destination × channel, by spend band, USD | Frozen by the Day 15 snapshot. Subtract from the approved budget, channel limits, and corresponding band limits. |
| Mature and recent cohorts | Each destination × channel. Clicks, confirmed bookings, and unresolved pending bookings | `review-data.js` supplies simulated counts. Confirmed and pending are disjoint. Pending count reserves capacity in full. |
| Pending confirmation share | Scenario assumption, fraction | Expected bookings from pending are estimated separately. New media creates its own forecast. |
| Residual economics | USD per block | Convert CPC and pre-media value to USD. Subtract media spend once. |

The rank-based allocator uses fixed-size blocks and decreasing within-pair marginal contribution. With that ordering, selecting a later band requires funding earlier available inventory. Per-pair capacity is reflected in eligible block counts. Channel floors are funded first, then the highest positive marginal contribution wins within the channel caps. Ties follow worksheet row order, matching destination and channel order in JavaScript. The enumeration test verifies the grid for this constraint structure.

## Reproduce

Run the browser and allocation tests from the root of the repository.

```bash
node travel-budget/test.cjs
python3 -m http.server 8000
```

Open `http://localhost:8000/travel-budget/`. The allocation tests cross-check the 25 grid points against independent discrete enumeration. [Workbook verification](verification.md) records the saved XLSX recalculation and before/after outputs. The workbook builder and verification script use the Artifact Tool JavaScript API. The saved XLSX opens independently of the builder and browser.
