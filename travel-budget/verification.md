# Workbook verification

The saved XLSX was opened and recalculated after each input edit using the Artifact Tool workbook engine. The independent JavaScript allocator reproduced the results. LibreOffice also opened the shipped workbook and rendered the Decision sheet and chart.

All money columns below are in USD. These are simulated campaign outcomes.

| Case | Search | Display | Expected bookings | Media CPA | Contribution | UK Search |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Opening | 12500 | 5500 | 420.4 | 42.81 | 40609 | 6500 |
| CPC +15% | 12000 | 6000 | 400.0 | 45.00 | 37588 | 6000 |
| Downside | 12000 | 6000 | 361.6 | 49.78 | 32291 | 3000 |
| Capacity | 10500 | 7500 | 369.5 | 48.72 | 33498 | 1000 |
| Budget and conversion | 14000 | 6000 | 427.8 | 46.76 | 39595 | 6500 |
| FX | 12500 | 5500 | 433.4 | 41.53 | 40609 | 6500 |
| Zero conversion | 9500 | 8500 | 350.4 | 51.37 | 30839 | 0 |

All 3 plans and both 25-point grids matched across 7 feasible edited cases. Infeasible floors were flagged. Opening inputs were restored on the verification copy.

For the opening limits and 100% conversion multiplier, an independent enumeration of the allocation problem found the first $500 leaves UK Search immediately above 1.1233× its opening CPC. The +15% workbook edit shows that block moving to Dubai Display.

## Day 15 review

The saved workbook was imported into the Artifact Tool spreadsheet engine. The script edited scenario, budget, CPC, conversion, FX, channel floor, and capacity inputs and recalculated. The original opening, CPC shock, capacity, and both opening sensitivity grids were checked against the JavaScript allocator. The Day 15 checks covered future budget conservation, locked-limit conflicts, floor losses, capacity, contribution, and the center and off-center values of the 3×3 grids. Microsoft Excel desktop requires a separate check.

| Day 15 case | Decision | Future spend | Reserve | Projected 30-day contribution |
| --- | --- | ---: | ---: | ---: |
| CPC jump | Dubai Display | $500 | $0 | $37,068 |
| Late bookings, mature cohort | UK Search | $500 | $0 | $37,217 |
| Late bookings, pooled cohort | Dubai Display | $500 | $0 | $37,068 |
| Capacity cut | Dubai Display | $500 | $0 | $37,068 |
| Hold cash | Reserve | $0 | $500 | $36,337 |
| Edited budget and conversion | Funded mix | $1,500 | $0 | $38,242 |
| Mandatory loss case | Channel floor requires UK Search | $500 | $0 | $36,037 |

A budget cut to $17,000 flags the $17,500 locked ledger as infeasible. The separate exact enumeration also checked an expensive scenario where floors incur a loss and the discretionary balance stays in reserve.
