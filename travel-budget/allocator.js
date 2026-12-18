(function (root) {
  const channels = ["Search", "Display"];
  const epsilon = 1e-8;
  const byChannel = (bands, channel) => bands.filter(band => band.channel === channel);
  const sum = (bands, key) => bands.reduce((total, band) => total + band[key], 0);

  function simulate(input, shocks = {}) {
    const budget = input.budget;
    const step = input.increment;
    const focusPair = input.focusPair;
    const cpcShock = shocks.cpc ?? 1;
    const cvrShock = shocks.cvr ?? 1;
    const capacity = shocks.capacity ?? input.pairs[focusPair].capacity;
    const units = amount => Math.floor(amount / step + epsilon);
    if (!Number.isFinite(budget) || !Number.isFinite(step) || budget < 0 || step <= 0 ||
        !Number.isFinite(cpcShock) || !Number.isFinite(cvrShock) || cpcShock <= 0 || cvrShock < 0 ||
        !Number.isFinite(capacity) || capacity < 0 || !Number.isFinite(input.searchHeavy) || input.searchHeavy < 0 || input.searchHeavy > 1 ||
        channels.some(channel => !Number.isFinite(input.limits[channel].floor) || !Number.isFinite(input.limits[channel].cap) ||
            input.limits[channel].floor < 0 || input.limits[channel].cap < input.limits[channel].floor)) {
      throw new RangeError("Invalid budget, allocation limits, or stress assumptions");
    }

    const totalUnits = units(budget);
    const caps = Object.fromEntries(channels.map(channel => [channel, units(input.limits[channel].cap)]));
    const floors = Object.fromEntries(channels.map(channel => [channel, Math.ceil(input.limits[channel].floor / step - epsilon)]));
    const bands = input.pairs.flatMap((pair, pairIndex) => {
      const market = input.markets[pair.market];
      let capacityLeft = pairIndex === focusPair ? capacity : pair.capacity;
      let nextBandOpen = true;
      return pair.bands.map(([spendCap, cpcFactor, cvrFactor], bandIndex) => {
        const cpc = pair.cpc * cpcFactor * (pairIndex === focusPair ? cpcShock : 1) / market.fx;
        const cvr = pair.cvr * cvrFactor * (pairIndex === focusPair ? cvrShock : 1);
        const value = pair.value / market.fx;
        if (![cpc, cvr, value, capacityLeft, spendCap].every(Number.isFinite) ||
            cpc <= 0 || cvr < 0 || cvr > 1 || value < 0 || spendCap < 0 || capacityLeft < -epsilon) {
          throw new RangeError("Invalid media assumptions");
        }
        const clicks = step / cpc;
        const bookings = clicks * cvr;
        const inventory = units(spendCap);
        const available = nextBandOpen ? Math.min(inventory, bookings ? unitsFromCapacity(capacityLeft, bookings) : inventory) : 0;
        capacityLeft -= available * bookings;
        nextBandOpen = nextBandOpen && available === inventory;
        return { pair: pairIndex, market: market.name, channel: pair.channel, band: bandIndex + 1,
          cpc, cvr, value, clicks, bookings, available,
          score: Math.round((bookings * value - step) * 1e8) / 1e8 };
      });
    });
    const ranked = [...bands].sort((a, b) => b.score - a.score || a.pair - b.pair || a.band - b.band);
    const inventoryByChannel = Object.fromEntries(channels.map(channel => [channel, sum(byChannel(bands, channel), "available")]));
    const feasibleFloors = floors.Search + floors.Display <= totalUnits &&
      channels.every(channel => floors[channel] <= Math.min(caps[channel], inventoryByChannel[channel]));
    const optimized = new Map();
    const mandatory = new Map();
    if (feasibleFloors) {
      const reserve = { ...floors };
      const headroom = { ...caps };
      let remaining = totalUnits;
      for (const band of ranked) {
        const bought = Math.min(band.available, reserve[band.channel]);
        optimized.set(band, bought);
        mandatory.set(band,bought);
        reserve[band.channel] -= bought;
        headroom[band.channel] -= bought;
        remaining -= bought;
      }
      for (const band of ranked) {
        const floorUnits = optimized.get(band);
        const bought = band.score > 0 ? Math.min(remaining, headroom[band.channel], band.available - floorUnits) : 0;
        optimized.set(band, floorUnits + bought);
        headroom[band.channel] -= bought;
        remaining -= bought;
      }
    }

    const share = (count, index, groups) => Math.floor(count / groups) + Number(index < count % groups);
    function benchmark(mode) {
      const bought = new Map();
      const room = { ...caps };
      const demand = new Map();
      const searchTarget = Math.floor(totalUnits * input.searchHeavy);
      for (const band of bands) {
        const marketIndex = input.pairs[band.pair].market;
        if (!demand.has(band.pair)) {
          const limit = band.channel === "Search" ? searchTarget : totalUnits - searchTarget;
          demand.set(band.pair, mode === "equal" ? share(totalUnits, band.pair, bands.length / 2)
            : share(limit, marketIndex, input.markets.length));
        }
        const unitsBought = Math.min(demand.get(band.pair), room[band.channel], band.available);
        room[band.channel] -= unitsBought;
        demand.set(band.pair, demand.get(band.pair) - unitsBought);
        bought.set(band, unitsBought);
      }
      return bought;
    }

    function summarize(allocation, minimum = new Map()) {
      const rows = bands.map(band => {
        const count = allocation.get(band) ?? 0;
        const spend = count * step;
        const clicks = band.clicks * count;
        const bookings = band.bookings * count;
        const beforeMedia = bookings * band.value;
        return { ...band, count, spend, clicks, bookings, beforeMedia, contribution: beforeMedia - spend, floorBlocks: minimum.get(band) ?? 0 };
      });
      const spend = sum(rows, "spend");
      const bookings = sum(rows, "bookings");
      const split = Object.fromEntries(channels.map(channel => [channel, sum(byChannel(rows, channel), "spend")]));
      const unspent = budget - spend;
      const floorMet = channels.every(channel => split[channel] >= floors[channel] * step);
      return { rows, spend, bookings, split, unspent, floorMet, contribution: sum(rows, "contribution"),
        beforeMedia: sum(rows, "beforeMedia"), mandatoryLoss: rows.reduce((loss,band)=>loss+Math.min(0,band.score)*band.floorBlocks,0), cpa: bookings ? spend / bookings : null };
    }
    return { feasibleFloors, budget, step, equal: summarize(benchmark("equal")),
      searchHeavy: summarize(benchmark("heavy")), optimized: summarize(optimized, mandatory) };
  }

  function unitsFromCapacity(remaining, perBlock) {
    return Math.max(0, Math.floor(remaining / perBlock + epsilon));
  }
  if (typeof module === "object") module.exports = { simulate };
  else root.travelAllocator = { simulate };
})(globalThis);
