'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),M=require('./model.js');
const read=n=>JSON.parse(fs.readFileSync(path.join(__dirname,'data',n+'.json'),'utf8'));
let tests=0;function test(name,fn){fn();tests++;console.log('PASS',name)}
const a=read('accounts'),e=read('evidence'),c=read('cases'),p=read('competitors'),out=read('model-output');
test('100 distinct identified candidates across 40/30/30',()=>{assert.equal(a.length,100);assert.equal(new Set(a.map(x=>x.name)).size,100);assert.deepEqual(['UK','UAE','SG'].map(k=>a.filter(x=>x.market===k).length),[40,30,30]);assert(a.every(x=>x.status==='Identified; uncontacted'))});
test('41 reference rows and 15 competing categories',()=>{assert.equal(e.length,41);assert.equal(p.length,15);assert(e.every(x=>x.url.startsWith('https://')&&x.limit&&x.quality))});
test('seven simulated cases with evidence and gates',()=>{assert.equal(c.length,7);assert(c.every(x=>x.sources.length&&x.gates.length===3&&x.sources.every(id=>e.some(s=>s.id===id))))});
for(const s of Object.keys(M.scenarios)){
 const run=M.runPortfolio(s);test(s+' 36-month rollforwards',()=>{assert.equal(run.rows.length,36);for(const k of run.byMarket){for(let i=0;i<36;i++){const r=k.rows[i],pr=k.rows[i-1];assert(Math.abs(r.logos-((pr?.logos||0)-r.lost+r.wins))<1e-7);assert(Math.abs(r.mrr-((pr?.mrr||0)-r.lostMRR+r.upsell+r.newMRR))<1e-7);assert(Math.abs(r.receivable-((pr?.receivable||0)+r.revenue-r.collection))<1e-6);assert(Math.abs(r.cash-((pr?.cash||0)+r.collection-r.cogs-r.commission-r.expense))<1e-6);assert(r.logos>=0&&r.arr>=0);assert.equal(r.collection,pr?.revenue||0)}}});
 test(s+' serialized model matches live computation',()=>{const m=M.metrics(run.rows);for(const k of ['arr','revenue','cash','minCash','cac','payback'])assert(Math.abs(m[k]-out.portfolio[s].metrics[k])<1e-6)});
}
test('zero opportunity case does not fabricate revenue',()=>{const rs=M.runMarket(M.regions[0],'Base',{opps:0});assert(rs.every(r=>r.wins===0&&r.arr===0&&r.collection===0));assert.equal(M.metrics(rs).cac,null)});
test('size cap and coherent population scopes',()=>{for(const r of M.regions){const s=M.size(r);assert(s.tam>=s.sam&&s.sam>=s.som);assert(s.somAccounts<=Math.floor(M.runMarket(r).at(-1).logos));assert(r.denominator)}});
test('scenario ordering and downside cash warning',()=>{assert(out.portfolio.Conservative.metrics.arr<out.portfolio.Base.metrics.arr);assert(out.portfolio.Base.metrics.arr<out.portfolio.Aggressive.metrics.arr);assert(out.portfolio.Conservative.metrics.minCash<0)});
console.log(tests+' checks passed');
