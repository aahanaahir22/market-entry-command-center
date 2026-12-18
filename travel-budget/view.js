"use strict";

const a = window.travelAssumptions;
const { simulate } = window.travelAllocator;
const $ = id => document.getElementById(id);
const usd = new Intl.NumberFormat("en-US", { style:"currency", currency:"USD", maximumFractionDigits:0 });
const count = new Intl.NumberFormat("en-US", { maximumFractionDigits:1 });
const pct = new Intl.NumberFormat("en-US", { style:"percent", maximumFractionDigits:1 });
const cash = amount => amount === null ? "—" : usd.format(amount);
const text = (id,value) => { $(id).textContent = value; };
const total = (rows,key) => rows.reduce((sum,row)=>sum+row[key],0);
const sliders = ["budget","cpc","cvr","capacity"];
const presets = { base:[a.budget,100,100,a.pairs[0].capacity], cpc:[a.budget,115,100,a.pairs[0].capacity],
  downside:[a.budget,150,80,a.pairs[0].capacity], capacity:[a.budget,100,100,40] };
const baseline = simulate(a).optimized;

function setInputs(values) {
  sliders.forEach((key,i) => { $(key).value=values[i]; });
  render();
}

function rowCells(row,values) {
  const head=document.createElement("th");
  head.scope="row";
  head.textContent=values[0];
  row.append(head);
  for (const value of values.slice(1)) row.insertCell().textContent=value;
}

function drawBars(rows, budget) {
  const byMarket=a.markets.map(m=> {
    const match=rows.filter(row=>row.market===m.name);
    return { label:m.name, search:total(match.filter(row=>row.channel==="Search"),"spend"),
      display:total(match.filter(row=>row.channel==="Display"),"spend") };
  });
  $("market-bars").replaceChildren(...byMarket.map(m=>{
    const section=document.createElement("div");
    section.className="market-row";
    const label=document.createElement("strong");
    label.textContent=m.label;
    const value=document.createElement("span");
    value.textContent=cash(m.search+m.display);
    const track=document.createElement("div");
    track.className="bar";
    track.setAttribute("aria-label",`${cash(m.search)} search and ${cash(m.display)} display`);
    for (const amount of [m.search,m.display]) {
      const segment=document.createElement("i");
      segment.style.width=`${100 * amount / budget}%`;
      track.append(segment);
    }
    section.append(label,value,track);
    return section;
  }));
}

function render() {
  const values=sliders.map(id=>Number($(id).value));
  const [budget,cpc,cvr,capacity]=values;
  const input={...a,budget};
  const result=simulate(input,{cpc:cpc/100,cvr:cvr/100,capacity});
  const rec=result.optimized;
  const currentPair=total(rec.rows.filter(b=>b.pair===a.focusPair),"spend");
  const originalPair=total(baseline.rows.filter(b=>b.pair===a.focusPair),"spend");
  const changes=Array.from({length:a.pairs.length},(_,i)=>{
    const before=baseline.rows.filter(b=>b.pair===i);
    const after=rec.rows.filter(b=>b.pair===i);
    return { name:`${after[0].market} ${after[0].channel}`, delta:total(after,"spend")-total(before,"spend") };
  });
  const added=changes.filter(x=>x.delta>0).sort((x,y)=>y.delta-x.delta);
  const removed=changes.filter(x=>x.delta<0).sort((x,y)=>x.delta-y.delta);
  const names = entries => entries.map(x=>`${x.name} (${cash(Math.abs(x.delta))})`).join(", ");
  const exhausted=result.feasibleFloors && rec.unspent>0;
  text("budget-label",cash(budget));
  text("cpc-label",`${cpc}% · £${(a.pairs[0].cpc*cpc/100).toFixed(2)}`);
  text("cvr-label",`${cvr}% · ${pct.format(a.pairs[0].cvr*cvr/100)}`);
  text("capacity-label",`${capacity} bookings`);
  text("funded-badge",result.feasibleFloors ? `${cash(rec.spend)} funded` : "Floors infeasible");
  text("result-title",result.feasibleFloors
    ? (currentPair===originalPair?"Fund the strongest available blocks":`${cash(Math.abs(currentPair-originalPair))} ${currentPair<originalPair?"less":"more"} for UK Search`)
    : "Review the channel floors");
  text("result-note",result.feasibleFloors
    ? `${cash(rec.unspent)} unspent from the ${cash(budget)} budget.` : "The current inputs cannot satisfy both channel commitments.");
  text("headline-contribution",result.feasibleFloors?cash(rec.contribution):"—");
  text("headline-bookings",result.feasibleFloors?count.format(rec.bookings):"—");
  text("headline-cpa",cash(rec.cpa));
  text("mix-search",`Search ${cash(rec.split.Search)}`);
  text("mix-display",`Display ${cash(rec.split.Display)}`);
  $("hero-mix").children[0].style.width=`${100*rec.split.Search/budget}%`;
  $("hero-mix").children[1].style.width=`${100*rec.split.Display/budget}%`;
  text("move-title", !result.feasibleFloors ? "Resolve capacity or funding limits" : added.length||removed.length ? "Change versus the opening plan" : "Opening allocation");
  text("move-note", !result.feasibleFloors ? "No recommended plan meets both channel floors."
    : (added.length||removed.length ? [removed.length?`Reduced ${names(removed)}.`:"",added.length?`Added spend to ${names(added)}.`:"",exhausted?`${cash(rec.unspent)} remains unspent.`:""].filter(Boolean).join(" ")
    : `UK Search receives ${cash(currentPair)}. Raise its CPC above the named band crossover to see the first block move.`));
  for(const button of document.querySelectorAll("[data-case]")) button.setAttribute("aria-pressed",String(presets[button.dataset.case].every((v,i)=>v===values[i])));
  drawBars(rec.rows, budget);
  const plans=[["Equal split",result.equal],["Search-heavy",result.searchHeavy],["Recommended",rec]];
  $("plan-rows").replaceChildren(...plans.map(([label,p])=>{
    const row=document.createElement("tr");
    rowCells(row,[label,cash(p.spend),count.format(p.bookings),cash(p.cpa),cash(p.contribution)]);
    return row;
  }));
  const gaps=plans.filter(([,p])=>p.unspent>0||!p.floorMet).map(([label,p])=>`${label} leaves ${cash(p.unspent)} unspent${p.floorMet?"":" and misses a floor"}`);
  text("plan-note",gaps.length?gaps.join(". ")+".":"All three plans fund the full budget and satisfy both channel floors.");
  text("channel-limits",`Search floor ${cash(a.limits.Search.floor)}, cap ${cash(a.limits.Search.cap)}. Display floor ${cash(a.limits.Display.floor)}, cap ${cash(a.limits.Display.cap)}.`);
  $("band-rows").replaceChildren(...rec.rows.map(b=>{
    const row=document.createElement("tr");
    rowCells(row,[b.market,b.channel,b.band,`$${b.cpc.toFixed(2)}`,b.available,b.count,cash(b.score)]);
    return row;
  }));
  const tier2=baseline.rows[1], challenger=baseline.rows[6];
  const crossover=(tier2.score+a.increment)/(challenger.score+a.increment);
  const localThreshold=a.pairs[0].cpc*crossover*cvr/100;
  text("break-even",`£${(a.pairs[0].value*a.pairs[0].cvr*cvr/100).toFixed(2)}`);
  text("crossover",`£${localThreshold.toFixed(3)} CPC`);
  const downside=simulate(input,{cpc:1.5,cvr:.8,capacity}).optimized;
  text("downside",downside.floorMet?cash(downside.contribution):"—");
  renderHeat(input,capacity,cpc,cvr);
}

function renderHeat(input,capacity,activeCpc,activeCvr) {
  const tr=document.createElement("tr");
  for (const label of ["CPC × CVR",...a.sensitivity.cvr.map(x=>pct.format(x))]) {
    const th=document.createElement("th");
    th.scope="col";
    th.textContent=label;
    tr.append(th);
  }
  $("heat-head").replaceChildren(tr);
  $("heat-grid").replaceChildren(...a.sensitivity.cpc.map(cpc=>{
    const row=document.createElement("tr");
    rowCells(row,[pct.format(cpc)]);
    for(const cvr of a.sensitivity.cvr) {
      const outcome=simulate(input,{cpc,cvr,capacity});
      const button=document.createElement("button");
      button.type="button";
      button.textContent=outcome.feasibleFloors?cash(outcome.optimized.contribution):"—";
      button.setAttribute("aria-label",`${pct.format(cpc)} CPC, ${pct.format(cvr)} conversion, ${button.textContent}`);
      button.setAttribute("aria-pressed",String(Math.round(cpc*100)===activeCpc&&Math.round(cvr*100)===activeCvr));
      const index=Math.max(0,Math.min(4,Math.round((outcome.optimized.contribution-24000)/5000)));
      button.dataset.tint=index;
      button.addEventListener("click",()=>{
        setInputs([input.budget,Math.round(cpc*100),Math.round(cvr*100),capacity]);
        Array.from($("heat-grid").querySelectorAll("button")).find(x=>x.getAttribute("aria-pressed")==="true")?.focus();
      });
      row.insertCell().append(button);
    }
    return row;
  }));
}

for (const button of document.querySelectorAll("[data-case]")) button.addEventListener("click",()=>setInputs(presets[button.dataset.case]));
for(const id of sliders) $(id).addEventListener("input",render);
for(const market of a.markets) {
  const card=document.createElement("article");
  const title=document.createElement("h3");
  title.textContent=market.name;
  const amount=document.createElement("strong");
  amount.textContent=`${(market.visits/1000000).toFixed(2).replace(/0$/,"")}m`;
  const definition=document.createElement("p");
  definition.textContent=market.definition;
  const link=document.createElement("a");
  link.href=market.url;
  link.textContent=`${market.source} ↗`;
  card.append(title,amount,definition,link);
  $("source-cards").append(card);
}
render();
