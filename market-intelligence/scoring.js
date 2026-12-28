(function(root){
"use strict";
const keys=["population","gdp_per_capita","internet","cash","payback"];
const defaults={population:15,gdp_per_capita:15,internet:10,cash:35,payback:25};
function normalize(vals, reverse=false){
 const min=Math.min(...vals),max=Math.max(...vals);
 return vals.map(v=>max===min?.5:reverse?(max-v)/(max-min):(v-min)/(max-min));
}
function calculate(data,engine,weights=defaults,scenario="Base"){
 if(!Array.isArray(data)||data.length!==9)throw Error("Three indicators for each of three markets required");
 if(!["Base","Downside","Upside"].includes(scenario))throw Error("Invalid scenario");
 const ww=keys.map(k=>weights[k]);if(ww.some(v=>typeof v!=="number"||!Number.isFinite(v)||v<0||v>100)||ww.reduce((a,b)=>a+b,0)===0)throw Error("Weights must be 0–100 and total above zero");
 const w=ww.map(v=>v/ww.reduce((a,b)=>a+b,0));
 const rows=engine.codes.map(code=>{
  const row={code,name:engine.markets[code].name,sources:[]};
  for(const k of keys.slice(0,3)){const rs=data.filter(r=>r.market===code&&r.indicator===k);if(rs.length!==1||!Number.isFinite(rs[0].value)||rs[0].value<0)throw Error("Invalid indicator "+code+" "+k);row[k]=rs[0].value;row.sources.push(rs[0]);}
  const run=engine.run({scenario},[{code,start:1,reps:1,marketing:1,route:"market"}]);
  row.cash=run.metrics.minCash;row.payback=run.metrics.payback;row.arr=run.metrics.arr;row.feasible=run.feasible;row.failures=run.failures;return row;
 });
 if(rows.some(r=>!Number.isFinite(r.payback)))throw Error("Payback unavailable — revise scenario before ranking");
 const scaled=keys.map(k=>normalize(rows.map(r=>r[k]),k==="payback"));
 return rows.map((r,i)=>({...r,score:scaled.reduce((sum,values,j)=>sum+values[i]*w[j]*100,0),components:Object.fromEntries(keys.map((k,j)=>[k,scaled[j][i]*100]))})).sort((a,b)=>b.score-a.score||a.code.localeCompare(b.code));
}
function campaign(spend,cpc,ctr,cvr,contribution){
 if([spend,cpc,ctr,cvr,contribution].some(x=>!Number.isFinite(x)||x<0)||spend>1000000||cpc<=0||ctr<=0||ctr>1||cvr>1)throw Error("Invalid practice assumptions");
 const clicks=spend/cpc,impressions=clicks/ctr,conversions=clicks*cvr;
 return {spend,clicks,impressions,conversions,cpa:conversions?spend/conversions:null,contribution:conversions*contribution,netContribution:conversions*contribution-spend};
}
const api={keys,defaults,calculate,campaign};if(typeof module!=="undefined")module.exports=api;else root.MarketIntelligence=api;
})(typeof window==="undefined"?globalThis:window);
