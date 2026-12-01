const { readBuyers, writeBuyers, readDemands, writeDemands } = require('./db');

function parseInput(val) {
  if (!val) return {};
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return {};
    return JSON.parse(trimmed);
  }
  return val;
}

class BuyerService {
  /**
   * Register a new buyer company or trader
   * @param {string} buyerJson
   * @returns {string} JSON-encoded created buyer profile
   */
  static registerBuyer(buyerJson) {
    const buyerData = parseInput(buyerJson);
    if (!buyerData || !buyerData.companyName || !buyerData.phone) {
      throw new Error("Missing mandatory fields: companyName and phone are required.");
    }

    const buyers = readBuyers();
    const id = buyerData.id || `byr-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;

    const newBuyer = {
      id,
      companyName: String(buyerData.companyName).trim(),
      contactPerson: buyerData.contactPerson || "Procurement Manager",
      email: buyerData.email || `${id}@example.com`,
      phone: String(buyerData.phone).trim(),
      businessType: buyerData.businessType || "Wholesaler / Trader",
      categoryInterest: Array.isArray(buyerData.categoryInterest) ? buyerData.categoryInterest : ["General Agriculture"],
      gstNumber: buyerData.gstNumber || "Unregistered / Composition",
      address: buyerData.address || "Main Mandi Trading Office",
      city: buyerData.city || "Commercial Hub",
      state: buyerData.state || "National",
      deliveryPincode: buyerData.deliveryPincode || "110001",
      verified: true,
      rating: 5.0,
      ordersCount: 0,
      createdAt: new Date().toISOString()
    };

    buyers.unshift(newBuyer);
    writeBuyers(buyers);
    return JSON.stringify(newBuyer);
  }

  /**
   * Retrieve buyer profile by ID
   * @param {string} id
   * @returns {string} JSON-encoded buyer profile
   */
  static getBuyerProfile(id) {
    if (!id) throw new Error("Buyer ID is required.");
    const buyers = readBuyers();
    const buyer = buyers.find(b => b.id === id);
    if (!buyer) {
      throw new Error(`Buyer profile with ID '${id}' was not found.`);
    }
    return JSON.stringify(buyer);
  }

  /**
   * Update buyer profile
   * @param {string} id
   * @param {string} updateJson
   * @returns {string} JSON-encoded updated buyer
   */
  static updateBuyerProfile(id, updateJson) {
    if (!id) throw new Error("Buyer ID is required.");
    const buyers = readBuyers();
    const idx = buyers.findIndex(b => b.id === id);
    if (idx === -1) throw new Error(`Buyer with ID '${id}' not found.`);

    const current = buyers[idx];
    const safeUpdate = parseInput(updateJson);
    const updated = {
      ...current,
      ...safeUpdate,
      id: current.id,
      updatedAt: new Date().toISOString()
    };

    buyers[idx] = updated;
    writeBuyers(buyers);
    return JSON.stringify(updated);
  }

  /**
   * Search buyers by query string, business type, or state
   * @param {string} query
   * @param {string} businessType
   * @param {string} state
   * @returns {string} JSON-encoded matching buyers array
   */
  static searchBuyers(query, businessType, state) {
    let buyers = readBuyers();
    const qStr = query ? String(query).trim() : "";
    const bType = businessType ? String(businessType).trim() : "";
    const st = state ? String(state).trim() : "";

    if (qStr) {
      const q = qStr.toLowerCase();
      buyers = buyers.filter(b =>
        b.companyName.toLowerCase().includes(q) ||
        b.contactPerson.toLowerCase().includes(q) ||
        (b.categoryInterest && b.categoryInterest.some(c => c.toLowerCase().includes(q)))
      );
    }
    if (bType && bType !== "All") {
      buyers = buyers.filter(b => b.businessType.toLowerCase() === bType.toLowerCase());
    }
    if (st && st !== "All") {
      buyers = buyers.filter(b => b.state.toLowerCase() === st.toLowerCase());
    }
    return JSON.stringify(buyers);
  }

  /**
   * Register a buyer requirement / demand record
   * @param {string} demandJson
   * @returns {string} JSON-encoded created demand record
   */
  static createDemand(demandJson) {
    const demandData = parseInput(demandJson);
    if (!demandData || !demandData.cropName || !demandData.requiredQuantityKg || !demandData.targetPricePerKg) {
      throw new Error("Missing mandatory fields: cropName, requiredQuantityKg, and targetPricePerKg are required.");
    }

    const demands = readDemands();
    const id = demandData.id || `dmd-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const reqQty = Number(demandData.requiredQuantityKg);
    const targetPrice = Number(demandData.targetPricePerKg);
    const maxPrice = demandData.maxPricePerKg ? Number(demandData.maxPricePerKg) : Number((targetPrice * 1.05).toFixed(2));

    const newDemand = {
      id,
      buyerId: demandData.buyerId || "byr-201",
      buyerName: demandData.buyerName || "Verified Institutional Buyer",
      cropName: String(demandData.cropName).trim(),
      requiredQuantityKg: reqQty,
      targetPricePerKg: targetPrice,
      maxPricePerKg: maxPrice,
      deliveryDeadline: demandData.deliveryDeadline || new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      preferredGrade: demandData.preferredGrade || "Grade A (Export / Premium)",
      deliveryState: demandData.deliveryState || "National Delivery",
      status: "OPEN",
      matchedVolumeKg: 0,
      notes: demandData.notes || "Standard procurement guidelines apply. Ready for direct contract.",
      createdAt: new Date().toISOString()
    };

    demands.unshift(newDemand);
    writeDemands(demands);
    return JSON.stringify(newDemand);
  }

  /**
   * Retrieve a demand requirement by ID
   * @param {string} id
   * @returns {string} JSON-encoded demand record
   */
  static getDemand(id) {
    if (!id) throw new Error("Demand ID is required.");
    const demands = readDemands();
    const demand = demands.find(d => d.id === id);
    if (!demand) throw new Error(`Demand with ID '${id}' not found.`);
    return JSON.stringify(demand);
  }

  /**
   * List all demands matching optional filters
   * @param {string} filtersJson
   * @returns {string} JSON-encoded demands array
   */
  static listDemands(filtersJson) {
    let demands = readDemands();
    const filters = parseInput(filtersJson);

    if (filters.cropName) {
      const q = String(filters.cropName).toLowerCase();
      demands = demands.filter(d => d.cropName.toLowerCase().includes(q));
    }
    if (filters.buyerId) {
      demands = demands.filter(d => d.buyerId === filters.buyerId);
    }
    if (filters.status && filters.status !== 'All') {
      demands = demands.filter(d => d.status === filters.status);
    }
    if (filters.deliveryState && filters.deliveryState !== 'All') {
      demands = demands.filter(d => d.deliveryState.toLowerCase().includes(String(filters.deliveryState).toLowerCase()));
    }
    if (filters.preferredGrade && filters.preferredGrade !== 'All') {
      demands = demands.filter(d => d.preferredGrade === filters.preferredGrade);
    }

    return JSON.stringify(demands);
  }

  /**
   * Update status of a demand record
   * @param {string} id
   * @param {string} newStatus
   * @returns {string} JSON-encoded updated demand
   */
  static updateDemandStatus(id, newStatus) {
    if (!id) throw new Error("Demand ID is required.");
    const valid = ["OPEN", "MATCHED", "FULFILLED", "EXPIRED"];
    if (!valid.includes(newStatus)) {
      throw new Error(`Invalid status '${newStatus}'. Allowed: ${valid.join(", ")}`);
    }

    const demands = readDemands();
    const idx = demands.findIndex(d => d.id === id);
    if (idx === -1) throw new Error(`Demand with ID '${id}' not found.`);

    demands[idx].status = newStatus;
    demands[idx].updatedAt = new Date().toISOString();
    writeDemands(demands);
    return JSON.stringify(demands[idx]);
  }

  /**
   * Pre-harvest matching algorithm:
   * Finds high-intent buyer demands matching a farmer's produce parameters
   * @param {string} cropName
   * @param {number} quantityKg
   * @param {number} pricePerKg
   * @param {string} grade
   * @returns {string} JSON-encoded ranked array of matching buyer demands
   */
  static findMatchingDemandsForProduce(cropName, quantityKg, pricePerKg, grade) {
    if (!cropName) return JSON.stringify([]);
    const qCrop = String(cropName).toLowerCase();
    const farmerPrice = Number(pricePerKg) || 0;
    const farmerQty = Number(quantityKg) || 0;
    const safeGrade = grade || "Grade A";

    const demands = readDemands().filter(d => d.status === "OPEN" || d.status === "MATCHED");
    const matches = [];

    for (const d of demands) {
      const dCrop = d.cropName.toLowerCase();
      const isCropMatch = dCrop.includes(qCrop) || qCrop.includes(dCrop);
      if (!isCropMatch) continue;

      let score = 50;

      if (farmerPrice > 0) {
        if (d.maxPricePerKg >= farmerPrice) {
          score += 30;
          if (d.targetPricePerKg >= farmerPrice) {
            score += 10;
          }
        } else {
          const discountGap = (farmerPrice - d.maxPricePerKg) / farmerPrice;
          if (discountGap <= 0.1) {
            score += 15;
          } else {
            score -= 20;
          }
        }
      }

      if (farmerQty > 0 && farmerQty <= d.requiredQuantityKg) {
        score += 10;
      }

      if (d.preferredGrade && safeGrade && d.preferredGrade.toLowerCase().includes(safeGrade.toLowerCase().split(' ')[0])) {
        score += 5;
      }

      matches.push({
        demand: d,
        matchScore: Math.min(99, Math.max(10, score)),
        potentialRevenueInr: Math.min(farmerQty || d.requiredQuantityKg, d.requiredQuantityKg) * (d.targetPricePerKg || farmerPrice),
        priceCompetitiveness: d.maxPricePerKg >= farmerPrice ? "HIGH_PROFIT" : "NEGOTIABLE"
      });
    }

    return JSON.stringify(matches.sort((a, b) => b.matchScore - a.matchScore));
  }

  /**
   * High-level analytics of the buyer network and open procurement demands
   * @returns {string} JSON-encoded buyer and demand statistics
   */
  static getBuyerStats() {
    const buyers = readBuyers();
    const demands = readDemands();

    const totalBuyers = buyers.length;
    const verifiedBuyers = buyers.filter(b => b.verified).length;
    const totalDemands = demands.length;
    const openDemands = demands.filter(d => d.status === "OPEN").length;
    const totalDemandVolumeKg = demands.reduce((sum, d) => sum + (d.requiredQuantityKg || 0), 0);
    const totalDemandValueInr = demands.reduce((sum, d) => sum + ((d.requiredQuantityKg || 0) * (d.targetPricePerKg || 0)), 0);

    const demandByCrop = {};
    demands.forEach(d => {
      demandByCrop[d.cropName] = (demandByCrop[d.cropName] || 0) + d.requiredQuantityKg;
    });

    const topDemandedCrops = Object.entries(demandByCrop)
      .map(([crop, volumeKg]) => ({ crop, volumeKg }))
      .sort((a, b) => b.volumeKg - a.volumeKg)
      .slice(0, 5);

    return JSON.stringify({
      totalBuyers,
      verifiedBuyers,
      totalDemands,
      openDemands,
      totalDemandVolumeKg,
      totalDemandValueInr,
      topDemandedCrops
    });
  }
}

module.exports = { BuyerService };
