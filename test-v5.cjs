const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const model=require('./model.js');const ctx={...model,photos:Object.fromEntries(model.regions.map(r=>[r.code,{url:'example',source:'example',credit:'example'}])),profiles:Object.fromEntries(model.regions.map(r=>[r.code,{thesis:'test'}])),evidence:Array.from({length:41}),usd:n=>'$'+Math.round(n)};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('experience.js','utf8')+'\nthis.V5=V5',ctx);
const v=ctx.V5;const h=v.home();assert.equal(v.groups.length,4);const routes=v.groups.flatMap(g=>g.links.map(x=>x[0]));assert.equal(routes.length,new Set(routes).size);for(const name of ['story','finance','territory','challenge','negotiation','pulse','validation','library','warroom','analyst'])assert.ok(routes.includes(name),name);
for(const sel of ['v5Title','v5FeaturePanel','v5Experiences','earth','geoCaption'])assert.ok(h.includes('id="'+sel+'"'),sel);assert.equal((h.match(/data-globe=/g)||[]).length,3);
for(const name of ['assets/orbital-hero.webp','assets/strategy-chess.webp']){const b=fs.readFileSync(name);assert.equal(b.subarray(8,12).toString(),'WEBP');assert.ok(b.length<250000)}
console.log('PASS V5 mission links, homepage structure, original images and asset budget');
