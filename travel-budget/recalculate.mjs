import assert from "node:assert/strict";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";
import assumptions from "./assumptions.js";
import allocator from "./allocator.js";

const source = process.argv[2];
const book = await SpreadsheetFile.importXlsx(await FileBlob.load(source));
const inputs = book.worksheets.getItem("Inputs");
const decision = book.worksheets.getItem("Decision");
const sensitivity = book.worksheets.getItem("Sensitivity");
const checks = book.worksheets.getItem("Checks");
const cases = [
  ["Opening", {}], ["CPC +15%", {C8:1.15}], ["Downside", {C8:1.5,C9:.8}],
  ["Capacity", {I23:40}], ["Budget and conversion", {C5:20000,C9:.85}],
  ["FX", {D18:.84}], ["Zero conversion", {C9:0}], ["Infeasible floors", {C5:8000}]
];
const addresses = [...new Set(cases.flatMap(([,item])=>Object.keys(item)))];
const defaults = Object.fromEntries(addresses.map(address=>[address,inputs.getRange(address).values[0][0]]));
const near = (actual, expected) => {
  if(expected===null) assert.equal(actual,"n.a.");
  else assert.ok(typeof actual==="number" && Math.abs(actual-expected)<.0001,`${actual} differs from ${expected}`);
};
const spendUK = outcome => outcome.optimized.rows.slice(0,2).reduce((sum,band)=>sum+band.spend,0);

console.log("| Case | Search | Display | Expected bookings | Media CPA | Contribution | UK Search |");
console.log("| --- | ---: | ---: | ---: | ---: | ---: | ---: |");
for(const [label, edits] of cases) {
  const replacement = {...defaults,...edits};
  for(const [address,value] of Object.entries(replacement)) inputs.getRange(address).values = [[value]];
  book.recalculate();
  const input=structuredClone(assumptions);
  input.budget=replacement.C5;
  input.markets[0].fx=replacement.D18;
  const shock={cpc:replacement.C8,cvr:replacement.C9,capacity:replacement.I23};
  const expected=allocator.simulate(input,shock);
  if(!expected.feasibleFloors) {
    assert.equal(decision.getRange("C8").values[0][0],"Infeasible floors");
    assert.equal(decision.getRange("G13").values[0][0],"n.a.");
    continue;
  }
  const plans=decision.getRange("C11:H13").values;
  const grid=sensitivity.getRange("D12:H16").values;
  const ukGrid=sensitivity.getRange("D21:H25").values;
  ["equal","searchHeavy","optimized"].forEach((name,i)=>{
    const plan=expected[name];
    [plan.split.Search,plan.split.Display,plan.bookings,plan.cpa,plan.contribution,plan.unspent]
      .forEach((target,j)=>near(plans[i][j],target));
  });
  for(let i=0;i<5;i++) for(let j=0;j<5;j++) {
    const adjusted=allocator.simulate(input,{...shock,cpc:shock.cpc*input.sensitivity.cpc[i],cvr:shock.cvr*input.sensitivity.cvr[j]});
    near(grid[i][j],adjusted.optimized.contribution);
    near(ukGrid[i][j],spendUK(adjusted));
  }
  for(const address of ["C6:E6","C9:E10","C14:E19","C22:C23"]) {
    checks.getRange(address).values.flat().forEach(v=>near(v,0));
  }
  near(decision.getRange("C18").values[0][0],spendUK(expected));
  console.log(`| ${label} | ${plans[2][0]} | ${plans[2][1]} | ${plans[2][2].toFixed(1)} | ${plans[2][3].toFixed(2)} | ${plans[2][4].toFixed(0)} | ${spendUK(expected)} |`);
}
for(const [address,value] of Object.entries(defaults)) inputs.getRange(address).values = [[value]];
book.recalculate();
near(decision.getRange("G13").values[0][0],allocator.simulate(assumptions).optimized.contribution);
console.log("\nAll 3 plans and both 25-point grids matched across 7 feasible edited cases. Infeasible floors were flagged. Opening inputs were restored on the verification copy.");
