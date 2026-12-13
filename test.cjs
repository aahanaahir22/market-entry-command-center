const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const elements=new Map();
function element(id){if(!elements.has(id))elements.set(id,{id,value:({currency:'USD',accountMarket:'all',accountSearch:'',warMarket:'UK',warChannel:'direct',warEvent:'none',warResponse:'defend'})[id]||'',addEventListener(){},set innerHTML(s){this._html=s;for(const m of s.matchAll(/<input[^>]*id="([^"]+)"[^>]*value="([^"]*)"/g))element(m[1]).value=m[2]},get innerHTML(){return this._html||''}});return elements.get(id)}
const context={document:{getElementById:element,querySelectorAll:()=>[]},Intl,Math,console,setTimeout,Blob,URL};
vm.createContext(context);vm.runInContext(fs.readFileSync(__dirname+'/app.js','utf8'),context);
assert.match(element('ranking').innerHTML,/United Arab Emirates/);
assert.match(element('sizeResults').innerHTML,/SOM/);
assert.match(element('forecastMetrics').innerHTML,/Month 36 ARR/);
assert.match(element('warOutcome').innerHTML,/Pilot only/);
const rows=vm.runInContext('model([7000,20,20,3,4,80,12000])',context);
assert.equal(rows.length,36);assert.equal(rows[0].wins,0);assert.equal(rows[3].wins,4);assert(rows[35].arr>0);
const zero=vm.runInContext('model([7000,0,0,3,4,80,0])',context);assert(zero.every(r=>r.arr===0&&r.cum===0));
assert.equal(vm.runInContext('filterAccounts().length',context),15);
console.log('PASS: initial rendering, model lag, 36-month length, zero-acquisition edge, initial account count');
