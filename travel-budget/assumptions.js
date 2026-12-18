(function (root) {
  const assumptions = {
    budget: 18000, increment: 500, searchHeavy: .75, focusPair: 0,
    limits: { Search: { floor: 6000, cap: 14000 }, Display: { floor: 3000, cap: 10000 } },
    markets: [
      { name: "United Kingdom", code: "UK", currency: "GBP", fx: .79, visits: 42600000,
        definition: "Visits to the UK by overseas residents", source: "Office for National Statistics",
        url: "https://www.ons.gov.uk/peoplepopulationandcommunity/leisureandtourism/articles/traveltrends/2024" },
      { name: "Dubai", code: "DXB", currency: "AED", fx: 3.67, visits: 18720000,
        definition: "International overnight visitors to Dubai", source: "Dubai Department of Economy and Tourism",
        url: "https://www.dubaidet.gov.ae/en/research-and-insights/tourism-performance-report-december-2024" },
      { name: "Singapore", code: "SG", currency: "SGD", fx: 1.35, visits: 16500000,
        definition: "International visitor arrivals to Singapore", source: "Singapore Tourism Board",
        url: "https://www.stb.gov.sg/about-stb/media-publications/media-centre/singapore-achieves-historical-high-in-tourism-receipts-in-2024/" }
    ],
    pairs: [
      { market: 0, channel: "Search", cpc: 1.30, cvr: .053, value: 112, capacity: 220, bands: [[3000, 1, 1], [3500, 1.42, .86]] },
      { market: 0, channel: "Display", cpc: .55, cvr: .014, value: 112, capacity: 135, bands: [[2000, 1, 1], [2500, 1.32, .83]] },
      { market: 1, channel: "Search", cpc: 6.10, cvr: .040, value: 470, capacity: 175, bands: [[3000, 1, 1], [3500, 1.36, .83]] },
      { market: 1, channel: "Display", cpc: 2.10, cvr: .011, value: 470, capacity: 110, bands: [[2000, 1, 1], [2500, 1.38, .82]] },
      { market: 2, channel: "Search", cpc: 2.38, cvr: .042, value: 196, capacity: 180, bands: [[3000, 1, 1], [3500, 1.40, .88]] },
      { market: 2, channel: "Display", cpc: .82, cvr: .013, value: 196, capacity: 130, bands: [[2000, 1, 1], [2500, 1.32, .81]] }
    ],
    sensitivity: { cpc: [.8, .9, 1, 1.2, 1.5], cvr: [.8, .9, 1, 1.1, 1.2] }
  };
  if (typeof module === "object") module.exports = assumptions;
  else root.travelAssumptions = assumptions;
})(globalThis);
