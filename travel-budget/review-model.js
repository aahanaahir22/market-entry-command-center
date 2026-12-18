(function(root) {
  const data=typeof module==="object"?require("./review-data.js"):root.travelReviewData;
  const {simulate}=typeof module==="object"?require("./allocator.js"):root.travelAllocator;
  const sum=(rows,read)=>rows.reduce((total,row)=>total+read(row),0);
  const channels=["Search","Display"];

  function review(input, opts) {
    const ledger=data.ledger.map((row,i)=>{
      const pair=input.pairs[i];
      const market=input.markets[pair.market];
      const value=pair.value/market.fx;
      const confirmed=row.matureConfirmed+row.recentConfirmed;
      const spend=row.spend[0]+row.spend[1];
      const expectedPending=row.pending*data.expectedPendingShare;
      return {...row,market:market.name,channel:pair.channel,confirmed,spend,expectedPending,
        beforeMedia:(confirmed+expectedPending)*value};
    });
    const locked=sum(ledger,row=>row.spend);
    const confirmed=sum(ledger,row=>row.confirmed);
    const pending=sum(ledger,row=>row.pending);
    const pendingExpected=sum(ledger,row=>row.expectedPending);
    const lockedBeforeMedia=sum(ledger,row=>row.beforeMedia);
    const spent=Object.fromEntries(channels.map(channel=>[channel,sum(ledger.filter(row=>row.channel===channel),row=>row.spend)]));
    const remaining=input.budget-locked;
    const matureCVR=ledger[0].matureConfirmed/ledger[0].matureClicks;
    const pooledCVR=ledger[0].confirmed/(ledger[0].matureClicks+ledger[0].recentClicks);
    const focusCVR=opts.useCohort?(opts.usePooled?pooledCVR:matureCVR):input.pairs[0].cvr;
    const headroom=input.pairs.map((p,i)=>Math.max(0,(i===0?opts.capacity:p.capacity)-ledger[i].confirmed-ledger[i].pending));
    const effective={...input,budget:Math.max(0,remaining),limits:Object.fromEntries(channels.map(channel=>[channel,{
      floor:Math.max(0,input.limits[channel].floor-spent[channel]),
      cap:Math.max(0,input.limits[channel].cap-spent[channel])
    }])),pairs:input.pairs.map((p,i)=>({...p,cpc:p.cpc*opts.marketCpc,cvr:i===0?focusCVR:p.cvr,capacity:headroom[i],
      bands:p.bands.map(([maximum,cpc,cvr],band)=>[Math.max(0,maximum-data.ledger[i].spend[band]),cpc,cvr])}))};
    const conflicts=[];
    if(remaining<0) conflicts.push(`Locked spend exceeds the approved budget by $${-remaining}.`);
    for(const channel of channels) {
      const {cap,floor}=effective.limits[channel];
      if(spent[channel]>input.limits[channel].cap) conflicts.push(`${channel} locked spend exceeds its cap by $${spent[channel]-input.limits[channel].cap}.`);
      if(floor>cap) conflicts.push(`${channel} needs $${floor-cap} more cap to satisfy its floor.`);
    }
    for(const [i,row] of ledger.entries()) {
      const cap=i===0?opts.capacity:input.pairs[i].capacity;
      if(row.confirmed+row.pending>cap) conflicts.push(`${row.market} ${row.channel} already holds ${row.confirmed+row.pending-cap} bookings above capacity.`);
      if(data.ledger[i].spend.some((amount,band)=>amount>input.pairs[i].bands[band][0])) conflicts.push(`${row.market} ${row.channel} exceeds a locked band limit.`);
    }
    if(conflicts.length) return {feasible:false,conflicts,ledger,locked,remaining,confirmed,pending,pendingExpected,matureCVR,pooledCVR};
    const allocation=simulate(effective,{cpc:opts.cpc,cvr:opts.cvr});
    for(const channel of channels) {
      const floor=Math.ceil(effective.limits[channel].floor/input.increment)*input.increment;
      const available=sum(allocation.optimized.rows.filter(row=>row.channel===channel),row=>row.available)*input.increment;
      if(available<floor) conflicts.push(`${channel} is $${floor-available} short of eligible floor inventory.`);
    }
    const required=sum(channels,channel=>Math.ceil(effective.limits[channel].floor/input.increment)*input.increment);
    if(required>remaining) conflicts.push(`The remaining budget is $${required-remaining} below the required blocks.`);
    function option(pair) {
      const candidates=allocation.optimized.rows.filter(row=>row.pair===pair&&row.available>0);
      const band=candidates[0];
      const channel=effective.pairs[pair].channel;
      if(!band||remaining<input.increment||effective.limits[channel].cap<input.increment) return {eligible:false,score:null};
      return {eligible:true,score:band.score,cpc:band.cpc,band:band.band};
    }
    const uk=option(0), dubai=option(3);
    const winner=allocation.optimized.rows.find(row=>row.count>0);
    const recommendation=!winner?"hold":winner.pair===0?"uk":winner.pair===3?"dubai":"other";
    // UK Search band 2 versus Dubai Display band 1. The threshold is based on the setting before the UK-only CPC multiplier.
    const ukBand=allocation.optimized.rows[1], dubaiBand=allocation.optimized.rows[6];
    const switchingCPC=(ukBand.score+input.increment)*opts.cpc/(dubaiBand.score+input.increment);
    const plan=allocation.optimized;
    return {feasible:allocation.feasibleFloors,conflicts,ledger,locked,remaining,confirmed,pending,pendingExpected,matureCVR,pooledCVR,
      lockedContribution:lockedBeforeMedia-locked,projectedContribution:lockedBeforeMedia-locked+plan.contribution,
      forecastBookings:plan.bookings,uk,dubai,recommendation,winner,switchingCPC,headroom,allocation};
  }
  if(typeof module==="object") module.exports={review};
  else root.travelReview={review};
})(globalThis);
