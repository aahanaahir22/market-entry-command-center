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

const { default: reviewModel } = await import("./review-model.js");
const { default: reviewData } = await import("./review-data.js");
const reviewCases=[
  ["CPC jump","cpc",{}],
  ["Late bookings (mature)","lag",{}],
  ["Late bookings (pooled)","lag",{C69:"Pooled"}],
  ["Capacity cut","capacity",{}],
  ["Hold cash","hold",{}],
  ["Edited budget and conversion","cpc",{C5:19000,C66:.85}],
  ["Locked spend conflict","cpc",{C5:17000}],
  ["Required spend at a loss","hold",{C14:12500}]
];
const daySettings={C5:assumptions.budget,C14:assumptions.limits.Search.floor,C65:null,C66:null,C67:null,C68:null,C69:"Mature"};
const labelFor={uk:"Fund UK Search",dubai:"Move to Dubai Display",hold:"Hold cash",other:"Fund another destination"};
const cell=(sheet,address)=>sheet.getRange(address).values[0][0];
console.log("\n| Day 15 case | Decision | Future spend | Reserve | Projected contribution |");
console.log("| --- | --- | ---: | ---: | ---: |");
for(const [label,key,edits] of reviewCases) {
  const scenario=reviewData.cases[key];
  const values={...daySettings,C64:scenario.label,...edits};
  for(const [address,value] of Object.entries(values)) inputs.getRange(address).values=[[value]];
  book.recalculate();
  const input=structuredClone(assumptions);
  input.budget=values.C5;
  input.limits.Search.floor=values.C14;
  const opts={...scenario,cvr:values.C66??scenario.cvr,usePooled:values.C69==="Pooled"};
  const result=reviewModel.review(input,opts);
  if(!result.feasible){
    assert.equal(cell(decision,"C38"),"Review locked limits");
    assert.equal(cell(decision,"C45"),"Resolve constraint");
    continue;
  }
  const rec=result.allocation.optimized;
  assert.equal(cell(decision,"C45"),rec.spend>input.increment?"See funded mix":labelFor[result.recommendation]);
  near(cell(decision,"C42"),rec.spend);
  near(cell(decision,"C43"),rec.unspent);
  near(cell(decision,"F43"),result.projectedContribution);
  near(cell(decision,"C54"),rec.mandatoryLoss);
  checks.getRange("C29:C35").values.flat().forEach(value=>near(value,0));
  const contribution=sensitivity.getRange("D455:F457").values;
  const reserves=sensitivity.getRange("D461:F463").values;
  const axis=[.9,1,1.1];
  for(let i=0;i<3;i++) for(let j=0;j<3;j++){
    const x=reviewModel.review(input,{...opts,cpc:opts.cpc*axis[i],cvr:opts.cvr*axis[j]});
    near(contribution[i][j],x.projectedContribution);
    near(reserves[i][j],x.allocation.optimized.unspent);
  }
  console.log(`| ${label} | ${cell(decision,"C45")} | ${rec.spend} | ${rec.unspent} | ${result.projectedContribution.toFixed(0)} |`);
}
console.log("\nDay 15 Excel and JavaScript matched across edited scenarios and both 3×3 grids.");
