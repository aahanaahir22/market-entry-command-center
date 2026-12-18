(function(root) {
  // One closed cohort and one recent cohort per destination-channel pair.
  // Confirmed and pending are mutually exclusive. Spend is recorded by band.
  const reviewData = {
    day: 15, maxDay: 30, expectedPendingShare: .65,
    ledger: [
      { spend:[3000,3000], matureClicks:2400, matureConfirmed:127, recentClicks:1000, recentConfirmed:8, pending:22 },
      { spend:[2000,0], matureClicks:1950, matureConfirmed:28, recentClicks:820, recentConfirmed:4, pending:10 },
      { spend:[3000,0], matureClicks:1300, matureConfirmed:52, recentClicks:480, recentConfirmed:5, pending:14 },
      { spend:[1500,0], matureClicks:1710, matureConfirmed:19, recentClicks:760, recentConfirmed:4, pending:8 },
      { spend:[3000,0], matureClicks:1180, matureConfirmed:50, recentClicks:500, recentConfirmed:5, pending:13 },
      { spend:[2000,0], matureClicks:2230, matureConfirmed:29, recentClicks:1040, recentConfirmed:4, pending:12 }
    ],
    cases: {
      cpc:{ label:"CPC jump", cpc:1.15, cvr:1, capacity:220, marketCpc:1 },
      lag:{ label:"Late bookings", cpc:1, cvr:1, capacity:220, marketCpc:1, useCohort:true },
      capacity:{ label:"Capacity cut", cpc:1, cvr:1, capacity:158, marketCpc:1 },
      hold:{ label:"Hold cash", cpc:1.15, cvr:1, capacity:220, marketCpc:6 }
    }
  };
  if(typeof module==="object") module.exports=reviewData;
  else root.travelReviewData=reviewData;
})(globalThis);
