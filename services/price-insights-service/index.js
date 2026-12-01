const { readSummaries } = require('./db');
const {
  fetchProduceStats,
  fetchBuyerStats,
  fetchAllProduce,
  fetchAllDemands
} = require('./remote-clients');

class PriceInsightsService {
  /**
   * Generates simulated market price comparisons between Local APMC Mandi,
   * AgriLink Direct farmgate, and Wholesale Terminal markets.
   * @param {string} cropName
   * @returns {string} JSON-encoded price comparison report
   */
  static getMarketPriceComparison(cropName) {
    const summaries = readSummaries();
    const safeCrop = cropName ? String(cropName).trim() : "";
    if (!safeCrop) {
      return JSON.stringify({
        isSimulated: true,
        dataSource: "SIMULATED_AGMARKNET_DATA",
        disclaimer: "NOTICE: All APMC and terminal prices are simulated benchmarks for market demonstration. AgriLink platform prices reflect active farmer listings.",
        comparisons: summaries
      });
    }

    const q = safeCrop.toLowerCase();
    const match = summaries.find(s => s.cropName.toLowerCase().includes(q) || q.includes(s.cropName.toLowerCase()));

    if (match) {
      return JSON.stringify({
        isSimulated: true,
        dataSource: "SIMULATED_AGMARKNET_DATA",
        disclaimer: "NOTICE: All APMC and terminal prices are simulated benchmarks for market demonstration. AgriLink platform prices reflect active farmer listings.",
        crop: match
      });
    }

    const simulatedLocal = 45.0;
    const simulatedDirect = 52.0;
    const simulatedTerminal = 58.0;

    return JSON.stringify({
      isSimulated: true,
      dataSource: "SIMULATED_AGMARKNET_DATA",
      disclaimer: "NOTICE: All APMC and terminal prices are simulated benchmarks for market demonstration. AgriLink platform prices reflect active farmer listings.",
      crop: {
        cropName: safeCrop,
        category: "General Agricultural Produce",
        isSimulated: true,
        localMandiAvgPrice: simulatedLocal,
        agriLinkDirectAvgPrice: simulatedDirect,
        wholesaleTerminalPrice: simulatedTerminal,
        farmerAdvantagePercent: "+15.5%",
        priceTrendWeeklyPercent: "+2.0%",
        volatilityIndex: "MEDIUM",
        demandIndex: "HIGH",
        historicalTrend30Days: [42, 44, 46, 48, 50, 51, 52]
      }
    });
  }

  /**
   * Calculates average prices across all crops and active listings via Graftcode ProduceService
   * @returns {Promise<string>} JSON-encoded calculated averages and crop breakdown
   */
  static async calculateAveragePrices() {
    const summaries = readSummaries();
    const liveProduce = await fetchAllProduce();

    const platformCrops = {};
    if (Array.isArray(liveProduce)) {
      liveProduce.forEach(p => {
        if (!platformCrops[p.cropName]) {
          platformCrops[p.cropName] = { total: 0, count: 0, min: p.pricePerKg, max: p.pricePerKg };
        }
        platformCrops[p.cropName].total += p.pricePerKg;
        platformCrops[p.cropName].count += 1;
        platformCrops[p.cropName].min = Math.min(platformCrops[p.cropName].min, p.pricePerKg);
        platformCrops[p.cropName].max = Math.max(platformCrops[p.cropName].max, p.pricePerKg);
      });
    }

    const results = summaries.map(s => {
      const live = platformCrops[s.cropName];
      const actualPlatformAvg = live ? Number((live.total / live.count).toFixed(2)) : s.agriLinkDirectAvgPrice;
      const minPrice = live ? live.min : Number((s.agriLinkDirectAvgPrice * 0.95).toFixed(2));
      const maxPrice = live ? live.max : Number((s.agriLinkDirectAvgPrice * 1.05).toFixed(2));

      return {
        cropName: s.cropName,
        category: s.category,
        simulatedLocalMandiPrice: s.localMandiAvgPrice,
        platformAveragePrice: actualPlatformAvg,
        priceRange: { min: minPrice, max: maxPrice },
        farmerPremiumPercentage: Number((((actualPlatformAvg - s.localMandiAvgPrice) / s.localMandiAvgPrice) * 100).toFixed(1)),
        isSimulatedMandi: true,
        hasLiveListings: Boolean(live)
      };
    });

    return JSON.stringify({
      isSimulatedMandi: true,
      disclaimer: "Simulated APMC mandi benchmarks compared against live ProduceService listings via Graftcode.",
      calculatedAverages: results,
      totalTrackedCrops: results.length
    });
  }

  /**
   * Analyzes live supply vs demand trends across the distributed ecosystem via Graftcode.
   * @returns {Promise<string>} JSON-encoded cross-service supply & demand intelligence
   */
  static async analyzeDemandTrends() {
    const [produceStats, buyerStats, produceItems, demandItems] = await Promise.all([
      fetchProduceStats(),
      fetchBuyerStats(),
      fetchAllProduce(),
      fetchAllDemands()
    ]);

    const totalSupplyKg = produceStats ? produceStats.availableVolumeKg : 0;
    const totalDemandKg = buyerStats ? buyerStats.totalDemandVolumeKg : 0;
    const demandToSupplyRatio = totalSupplyKg > 0 ? Number((totalDemandKg / totalSupplyKg).toFixed(2)) : 0;

    const cropBalance = {};
    if (Array.isArray(produceItems)) {
      produceItems.forEach(p => {
        if (!cropBalance[p.cropName]) cropBalance[p.cropName] = { supplyKg: 0, demandKg: 0, avgPrice: p.pricePerKg };
        cropBalance[p.cropName].supplyKg += (p.availableKg || 0);
      });
    }

    if (Array.isArray(demandItems)) {
      demandItems.forEach(d => {
        if (!cropBalance[d.cropName]) cropBalance[d.cropName] = { supplyKg: 0, demandKg: 0, avgPrice: d.targetPricePerKg };
        cropBalance[d.cropName].demandKg += (d.requiredQuantityKg || 0);
      });
    }

    const balanceAnalysis = Object.entries(cropBalance).map(([crop, data]) => {
      const deficitOrSurplusKg = data.demandKg - data.supplyKg;
      let marketStatus = "BALANCED";
      if (deficitOrSurplusKg > 5000) marketStatus = "HIGH_DEMAND_SHORTAGE";
      else if (deficitOrSurplusKg < -5000) marketStatus = "SURPLUS_SUPPLY";

      return {
        crop,
        supplyKg: data.supplyKg,
        demandKg: data.demandKg,
        deficitKg: Math.max(0, deficitOrSurplusKg),
        marketStatus,
        recommendedActionForFarmers: deficitOrSurplusKg > 0 ? "HOLD_FOR_PREMIUM_OR_ACCEPT_DEMAND" : "OFFER_BULK_DISCOUNT"
      };
    });

    return JSON.stringify({
      isSimulatedBenchmarks: true,
      dataSource: "GRAFTCODE_DISTRIBUTED_MICROSERVICE_INTEGRATION",
      integratedServices: [
        { service: "ProduceService", channel: produceStats._source, host: produceStats._host },
        { service: "BuyerService", channel: buyerStats._source, host: buyerStats._host }
      ],
      macroMetrics: {
        totalSupplyKg,
        totalDemandKg,
        demandToSupplyRatio,
        marketPressure: demandToSupplyRatio >= 1.2 ? "STRONG_SELLER_MARKET" : "BALANCED_MARKET"
      },
      cropBalance: balanceAnalysis,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Returns comprehensive seeded demo summary dataset
   * @returns {string} JSON-encoded demo summaries
   */
  static getDemoSummaries() {
    return JSON.stringify({
      isSimulated: true,
      dataSource: "SIMULATED_AGMARKNET_DATA",
      disclaimer: "NOTICE: All APMC and wholesale prices are simulated demo data. Real platform prices are calculated from actual produce listings.",
      data: readSummaries()
    });
  }

  /**
   * AI-assisted dynamic price recommendation for a farmer listing
   * @param {string} cropName
   * @param {string} grade
   * @param {number} quantityKg
   * @returns {string} JSON-encoded smart pricing advice
   */
  static getFarmerPricingRecommendation(cropName, grade, quantityKg) {
    const safeCrop = cropName || "Basmati Rice 1121";
    const safeGrade = grade || "Grade A";
    const safeQty = Number(quantityKg) || 1000;

    const comparison = JSON.parse(PriceInsightsService.getMarketPriceComparison(safeCrop));
    const crop = comparison.crop || comparison.comparisons?.[0] || {
      localMandiAvgPrice: 30,
      agriLinkDirectAvgPrice: 35,
      wholesaleTerminalPrice: 40
    };

    const mandi = crop.localMandiAvgPrice || 30;
    const direct = crop.agriLinkDirectAvgPrice || mandi * 1.15;
    const terminal = crop.wholesaleTerminalPrice || mandi * 1.25;

    let gradeMultiplier = 1.0;
    if (safeGrade.includes("Grade A")) gradeMultiplier = 1.05;
    else if (safeGrade.includes("Grade C")) gradeMultiplier = 0.90;

    const recommendedPrice = Number((direct * gradeMultiplier).toFixed(1));
    const minAcceptablePrice = Number((mandi * 1.04).toFixed(1));
    const aggressivePrice = Number((terminal * 0.96).toFixed(1));

    return JSON.stringify({
      isSimulated: true,
      cropName: safeCrop,
      grade: safeGrade,
      quantityKg: safeQty,
      pricingGuidance: {
        recommendedPricePerKg: recommendedPrice,
        minProfitablePricePerKg: minAcceptablePrice,
        topTierExportPricePerKg: aggressivePrice,
        simulatedMandiFloorPrice: mandi,
        estimatedExtraProfitPerKg: Number((recommendedPrice - mandi).toFixed(1)),
        estimatedTotalExtraProfitInr: Number(((recommendedPrice - mandi) * safeQty).toFixed(0))
      },
      aiInsight: `Based on simulated local mandi rates of ₹${mandi}/kg and active institutional buyer appetite, setting price at ₹${recommendedPrice}/kg earns you an estimated ₹${((recommendedPrice - mandi) * safeQty).toLocaleString('en-IN')} additional profit compared to traditional middlemen auctions.`,
      disclaimer: "Simulated market benchmark guidance."
    });
  }
}

module.exports = { PriceInsightsService };
