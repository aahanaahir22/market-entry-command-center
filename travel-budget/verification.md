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
