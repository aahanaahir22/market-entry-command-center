(() => {
  const {cases}=travelReviewData;
  const {review}=travelReview;
  const opening=travelAllocator.simulate(travelAssumptions).optimized.split;
  const a=travelAssumptions;
  const $=id=>document.getElementById(id);
  const money=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
  const dollars=value=>money.format(value);
  const bookings=value=>value.toLocaleString("en-US",{maximumFractionDigits:1});
  const percent=value=>`${(value*100).toFixed(2)}%`;
  const names={uk:"Fund UK Search",dubai:"Move to Dubai Display",hold:"Hold cash",other:"Fund another market"};
  const signals={
    cpc:"UK Search CPC increased by 15%. Its second spend band was next in the opening plan.",
    lag:"UK Search has 1,000 recent clicks. Late confirmations can make the pooled booking rate look lower than the mature cohort’s.",
    capacity:"UK Search capacity dropped to 158 bookings. Confirmed and pending bookings already occupy 157 slots.",
    hold:"CPC is six times higher across the final spend bands, in addition to the UK Search increase. Check whether any block earns positive contribution."
  };
  let active="cpc", choice=null, revealed=false, cpcFactor=1, cvrFactor=1;
  const pool=$("pool-cohorts");

  $("review-cases").innerHTML=Object.entries(cases).map(([key,item])=>`<button type="button" data-scenario="${key}">${item.label}</button>`).join("");
  function run(cpc=cpcFactor,cvr=cvrFactor) {
    const settings=cases[active];
    return review(a,{...settings,cpc:settings.cpc*cpc,cvr:settings.cvr*cvr,usePooled:pool.checked});
  }
  function render() {
    const result=run();
    const plan=result.allocation.optimized;
    const block=a.increment;
    const best=plan.rows.filter(row=>row.available>0).reduce((best,row)=>row.score>best.score?row:best);
    const breakEvenFactor=(best.score+block)/block;
    const reversal={
      cpc:`At ${percent(result.switchingCPC)} of base UK CPC, the two bands tie. Below that, UK Search wins if capacity holds.`,
      lag:`The mature and pooled cohorts imply different decisions. Toggle the cohort to see the cost of reading recent bookings early.`,
      capacity:`UK Search has ${result.headroom[0]} slot left. The modeled UK block needs ${bookings(plan.rows[1].bookings)} slots, so it cannot be purchased.`,
      hold:`${best.market} ${best.channel} is the best eligible block. Its CPC would need to fall more than ${percent(1-breakEvenFactor)} from the current level at the same conversion rate.`
    }[active];
    const recommendation=result.recommendation;
    const signal=active==="lag"?` ${percent(result.matureCVR)} mature · ${percent(result.pooledCVR)} pooled. Using the ${pool.checked?"pooled":"mature"} rate.`:"";
    $("review-signal").textContent=signals[active]+signal;
    $("review-cohort").hidden=active!=="lag";
    document.querySelectorAll("[data-scenario]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.scenario===active)));
    document.querySelectorAll("[data-choice]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.choice===choice)));
    $("reveal-review").textContent=revealed?"Hide recommendation":choice?"Check my prediction":"Reveal recommendation";
    $("review-result").hidden=!revealed;
    $("review-track").hidden=!revealed;
    $("review-track").dataset.destination="uk";
    if(revealed) requestAnimationFrame(()=>requestAnimationFrame(()=>{
      $("review-track").dataset.destination=recommendation;
    }));
    if(revealed) {
      const lockedSearch=result.ledger.filter(row=>row.channel==="Search").reduce((total,row)=>total+row.spend,0);
      const revisedSearch=lockedSearch+plan.split.Search;
      const revisedDisplay=result.locked-lockedSearch+plan.split.Display;
      const comparison=`Opening · ${dollars(opening.Search)} Search / ${dollars(opening.Display)} Display. Revised · ${dollars(revisedSearch)} Search / ${dollars(revisedDisplay)} Display.`;
      const score=item=>item.eligible?`${dollars(item.score)} contribution`:"ineligible";
      const reason={
        cpc:"The CPC change reduces the contribution expected from the UK block.",
        lag:pool.checked?"The pooled rate includes clicks whose bookings are still arriving.":"The mature cohort gives the UK block a higher expected booking rate.",
        capacity:"The UK block needs more booking capacity than remains.",
        hold:"A discretionary block needs positive marginal contribution."
      }[active];
      $("review-result").innerHTML=`<div><span>${choice?(choice===recommendation?"Prediction matched":"Model chose a different action"):"Model recommendation"}</span><h3>${names[recommendation]}</h3><p>${reason} The top eligible positive block wins. Holding has $0 incremental contribution.</p><p class="review-reversal">${reversal}</p><p>${comparison}</p></div><dl><div><dt>UK Search</dt><dd>${score(result.uk)}</dd></div><div><dt>Dubai Display</dt><dd>${score(result.dubai)}</dd></div><div><dt>Hold cash</dt><dd>$0 contribution</dd></div></dl>`;
    }
    const metrics=[["Approved",dollars(a.budget)],["Locked",dollars(result.locked)],["Remaining",dollars(result.remaining)],
      ["Future spend",revealed?dollars(plan.spend):"—"],["Reserve",revealed?dollars(plan.unspent):"—"],["30-day contribution",revealed?dollars(result.projectedContribution):"—"]];
    $("review-metrics").innerHTML=metrics.map(([label,value])=>`<div><span>${label}</span><strong>${value}</strong></div>`).join("");
    $("review-ledger").innerHTML=result.ledger.map((row,i)=>{
      const bands=plan.rows.slice(i*2,i*2+2);
      return `<tr><th scope="row">${row.market}</th><td>${row.channel}</td><td>${dollars(row.spend)}</td><td>${row.confirmed}</td><td>${row.pending}</td><td>${result.headroom[i]}</td><td>${revealed?dollars(bands[0].spend+bands[1].spend):"—"}</td><td>${revealed?bookings(bands[0].bookings+bands[1].bookings):"—"}</td></tr>`;
    }).join("");
    const axes=[.9,1,1.1];
    const axis=x=>`${Math.round(x*100)}%`;
    $("review-grid-head").innerHTML=`<tr><th scope="col">CPC / CVR</th>${axes.map(x=>`<th scope="col">${axis(x)}</th>`).join("")}</tr>`;
    $("review-grid").innerHTML=axes.map(cpc=>`<tr><th scope="row">${axis(cpc)}</th>${axes.map(cvr=>{
      const x=run(cpc,cvr);
      const selected=cpc===cpcFactor&&cvr===cvrFactor;
      return `<td><button data-cpc="${cpc}" data-cvr="${cvr}" aria-pressed="${selected}">${names[x.recommendation]} · ${dollars(x.projectedContribution)}<small>Reserve ${dollars(x.allocation.optimized.unspent)}</small></button></td>`;
    }).join("")}</tr>`).join("");
    $("review-threshold").textContent=`At ${percent(result.switchingCPC)} of base UK CPC, UK Search band 2 ties Dubai Display band 1 if both are eligible. The allocation applies actual capacity first.`;
  }
  $("review-cases").addEventListener("click",event=>{
    const target=event.target.closest("[data-scenario]");
    if(!target) return;
    active=target.dataset.scenario;
    choice=null;revealed=false;cpcFactor=1;cvrFactor=1;pool.checked=false;render();
  });
  $("review-options").addEventListener("click",event=>{
    const target=event.target.closest("[data-choice]");
    if(!target) return;
    choice=target.dataset.choice;revealed=false;render();
  });
  $("reveal-review").addEventListener("click",()=>{revealed=!revealed;render();});
  pool.addEventListener("change",render);
  $("review-grid").addEventListener("click",event=>{
    const target=event.target.closest("[data-cpc]");
    if(!target) return;
    cpcFactor=+target.dataset.cpc;cvrFactor=+target.dataset.cvr;revealed=true;render();
    $("review-grid").querySelector(`[data-cpc="${cpcFactor}"][data-cvr="${cvrFactor}"]`).focus();
  });
  render();
})();
