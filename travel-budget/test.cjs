const assert = require("node:assert/strict");
const a = require("./assumptions");
const { simulate } = require("./allocator");
const near = (actual, expected) => assert.ok(Math.abs(actual-expected)<1e-6,`${actual} differs from ${expected}`);
const sum = (rows,key) => rows.reduce((value,row)=>value+row[key],0);
const pairSpend = (outcome,pair) => sum(outcome.rows.filter(row=>row.pair===pair),"spend");
const base = simulate(a);
const cpc = simulate(a,{cpc:1.15});
const downside = simulate(a,{cpc:1.5,cvr:.8});
const cap = simulate(a,{capacity:40});

for (const outcome of [base,cpc,downside,cap,simulate({...a,budget:20000},{cvr:.85})]) {
  for (const plan of [outcome.equal,outcome.searchHeavy,outcome.optimized]) {
    near(plan.spend+plan.unspent,outcome.budget);
    near(plan.contribution,plan.beforeMedia-plan.spend);
    near(plan.cpa,plan.spend/plan.bookings);
    for (const channel of ["Search","Display"]) assert.ok(plan.split[channel]<=a.limits[channel].cap);
    for (const [i,b] of plan.rows.entries()) {
      const pair=a.pairs[b.pair];
      near(b.beforeMedia,b.bookings*pair.value/a.markets[pair.market].fx);
      assert.ok(b.count<=b.available);
      if (b.band===2 && b.count) assert.equal(plan.rows[i-1].count,pair.bands[0][0]/a.increment);
    }
  }
  assert(outcome.optimized.floorMet);
}
assert.deepEqual([base.equal.spend,base.searchHeavy.spend,base.optimized.spend],[18000,18000,18000]);
assert.equal(pairSpend(base.optimized,0),6500);
assert.equal(pairSpend(cpc.optimized,0),6000);
assert.equal(pairSpend(cpc.optimized,3),2000);
assert.equal(pairSpend(cap.optimized,0),1000);
assert.ok(sum(cap.optimized.rows.filter(b=>b.pair===0),"bookings")<=40);
assert.equal(simulate({...a,budget:8000}).feasibleFloors,false);
assert.equal(simulate({...a,budget:100000}).optimized.unspent,76000);
assert.equal(simulate(a,{cvr:0}).optimized.rows[0].bookings,0);
assert.throws(()=>simulate(a,{cpc:0}),RangeError);

// Independently enumerate every feasible split of the six ordered pairs.
// The frontier is keyed by the search and display block counts, so this tests
// both floor/cap interactions and the recommended plan's optimality on the grid.
function exact(input, shocks) {
  const rec=simulate(input,shocks).optimized;
  const limit={Search:input.limits.Search.cap/input.increment,Display:input.limits.Display.cap/input.increment};
  const minimum={Search:input.limits.Search.floor/input.increment,Display:input.limits.Display.floor/input.increment};
  const budget=input.budget/input.increment;
  let states=new Map([["0,0",0]]);
  for(let i=0;i<rec.rows.length;i+=2) {
    const [first,second]=rec.rows.slice(i,i+2);
    const next=new Map();
    for(const [key,score] of states) {
      const [search,display]=key.split(",").map(Number);
      for(let blocks=0;blocks<=first.available+second.available;blocks++) {
        const s=search+(first.channel==="Search"?blocks:0);
        const d=display+(first.channel==="Display"?blocks:0);
        if(s+d>budget||s>limit.Search||d>limit.Display) continue;
        const newKey=`${s},${d}`;
        const newScore=score+Math.min(blocks,first.available)*first.score+Math.max(0,blocks-first.available)*second.score;
        next.set(newKey,Math.max(next.get(newKey)??-Infinity,newScore));
      }
    }
    states=next;
  }
  let optimum=-Infinity;
  for(const [key,value] of states) {
    const [search,display]=key.split(",").map(Number);
    if(search>=minimum.Search&&display>=minimum.Display&&search+display<=budget) optimum=Math.max(optimum,value);
  }
  near(rec.contribution,optimum);
}

for(const cpc of a.sensitivity.cpc) for(const cvr of a.sensitivity.cvr) exact(a,{cpc,cvr});
exact(a,{capacity:40});
const crossover=(base.optimized.rows[1].score+a.increment)/(base.optimized.rows[6].score+a.increment);
assert.equal(pairSpend(simulate(a,{cpc:crossover-.00001}).optimized,0),6500);
assert.equal(pairSpend(simulate(a,{cpc:crossover+.00001}).optimized,0),6000);
console.log("All plan reconciliations, 25 sensitivity optima, capacity stress, and CPC crossover passed.");

const {review}=require("./review-model");
const {cases}=require("./review-data");
for(const [key,expected] of Object.entries({cpc:"dubai",lag:"uk",capacity:"dubai",hold:"hold"})) {
  const result=review(a,cases[key]);
  const plan=result.allocation.optimized;
  assert.equal(result.recommendation,expected);
  assert.equal(result.locked,17500);
  assert.equal(result.confirmed,335);
  assert.equal(result.pending,79);
  near(result.pendingExpected,51.35);
  near(result.locked+plan.spend+plan.unspent,a.budget);
  near(result.lockedContribution+plan.contribution,result.projectedContribution);
  assert.equal(plan.spend,key==="hold"?0:500);
  if(key==="capacity") assert.equal(result.uk.eligible,false);
}
assert.equal(review(a,{...cases.lag,usePooled:true}).recommendation,"dubai");
assert.equal(review({...a,budget:17000},cases.cpc).feasible,false);
assert.equal(review(a,{...cases.capacity,capacity:156}).feasible,false);
assert.equal(review(a,{...cases.cpc,cpc:1.1232}).recommendation,"uk");
assert.equal(review(a,{...cases.cpc,cpc:1.1234}).recommendation,"dubai");
const expensive={...a,pairs:a.pairs.map(pair=>({...pair,cpc:pair.cpc*6}))};
exact(expensive,{});
assert.ok(simulate(expensive).optimized.mandatoryLoss<0);
assert.ok(simulate(expensive).optimized.unspent>0);
console.log("Day 15 decisions, maturity, binding capacity, reserve, locked conflicts, and mandatory loss passed.");
