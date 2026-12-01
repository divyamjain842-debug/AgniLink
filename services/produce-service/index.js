const { readData, writeData, readFarmers, writeFarmers } = require('./db');

function parseInput(val) {
  if (!val) return {};
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return {};
    return JSON.parse(trimmed);
  }
  return val;
}

class ProduceService {
  /**
   * Register a new farmer profile
   * @param {string} farmerJson
   * @returns {string} JSON-encoded farmer profile
   */
  static registerFarmer(farmerJson) {
    const farmerData = parseInput(farmerJson);
    if (!farmerData || !farmerData.name || !farmerData.phone) {
      throw new Error("Missing mandatory fields: name and phone are required.");
    }
    const farmers = readFarmers();
    const id = farmerData.id || `frm-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const newFarmer = {
      id,
      name: String(farmerData.name).trim(),
      phone: String(farmerData.phone).trim(),
      village: farmerData.village || "Gram Panchayat",
      district: farmerData.district || "Agri District",
      state: farmerData.state || "National",
      mandi: farmerData.mandi || "Direct Farmgate",
      farmSizeAcres: Number(farmerData.farmSizeAcres) || 5,
      primaryCrops: Array.isArray(farmerData.primaryCrops) ? farmerData.primaryCrops : ["Grains & Cereals"],
      organicCertified: Boolean(farmerData.organicCertified),
      verified: true,
      rating: 5.0,
      createdAt: new Date().toISOString()
    };
    farmers.unshift(newFarmer);
    writeFarmers(farmers);
    return JSON.stringify(newFarmer);
  }

  /**
   * Retrieve a farmer profile by ID
   * @param {string} id
   * @returns {string} JSON-encoded farmer profile
   */
  static getFarmerProfile(id) {
    if (!id) throw new Error("Farmer ID is required.");
    const farmers = readFarmers();
    const farmer = farmers.find(f => f.id === id);
    if (!farmer) throw new Error(`Farmer profile '${id}' not found.`);
    return JSON.stringify(farmer);
  }

  /**
   * List all registered farmer profiles
   * @param {string} filtersJson
   * @returns {string} JSON-encoded array of farmer profiles
   */
  static listFarmers(filtersJson) {
    let farmers = readFarmers();
    const safeFilters = parseInput(filtersJson);
    if (safeFilters.state && safeFilters.state !== 'All') {
      farmers = farmers.filter(f => f.state.toLowerCase() === String(safeFilters.state).toLowerCase());
    }
    if (safeFilters.query) {
      const q = String(safeFilters.query).toLowerCase();
      farmers = farmers.filter(f =>
        f.name.toLowerCase().includes(q) ||
        f.district.toLowerCase().includes(q) ||
        f.mandi.toLowerCase().includes(q)
      );
    }
    return JSON.stringify(farmers);
  }

  /**
   * Create a new produce listing
   * @param {string} listingJson
   * @returns {string} JSON-encoded created produce record
   */
  static createProduce(listingJson) {
    const listingData = parseInput(listingJson);
    if (!listingData || !listingData.cropName || !listingData.pricePerKg || !listingData.quantityKg) {
      throw new Error("Missing mandatory fields: cropName, pricePerKg, and quantityKg are required.");
    }

    const items = readData();
    const id = listingData.id || `prod-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const quantity = Number(listingData.quantityKg);
    const price = Number(listingData.pricePerKg);

    const newListing = {
      id,
      farmerId: listingData.farmerId || "frm-101",
      farmerName: listingData.farmerName || "Registered Farmer",
      farmerPhone: listingData.farmerPhone || "+91-90000-00000",
      cropName: String(listingData.cropName).trim(),
      category: listingData.category || "General Produce",
      variety: listingData.variety || "Standard Variety",
      quantityKg: quantity,
      availableKg: quantity,
      reservedKg: 0,
      pricePerKg: price,
      minOrderKg: Number(listingData.minOrderKg) || 100,
      harvestDate: listingData.harvestDate || new Date().toISOString().split('T')[0],
      harvestStatus: listingData.harvestStatus || "READY_TO_SHIP",
      locationState: listingData.locationState || "National",
      locationMandi: listingData.locationMandi || "Direct Farmgate",
      organicCertified: Boolean(listingData.organicCertified),
      qualityGrade: listingData.qualityGrade || "Grade A (Export / Premium)",
      availabilityStatus: "AVAILABLE",
      description: listingData.description || "Farm fresh harvest ready for direct procurement.",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    items.unshift(newListing);
    writeData(items);
    return JSON.stringify(newListing);
  }

  /**
   * Update an existing produce listing
   * @param {string} id
   * @param {string} updateJson
   * @returns {string} JSON-encoded updated produce record
   */
  static updateProduce(id, updateJson) {
    if (!id) throw new Error("Produce ID is required for update.");
    const items = readData();
    const idx = items.findIndex(item => item.id === id);
    if (idx === -1) {
      throw new Error(`Produce with ID '${id}' was not found.`);
    }

    const current = items[idx];
    const safeUpdate = parseInput(updateJson);
    const updated = {
      ...current,
      ...safeUpdate,
      id: current.id,
      updatedAt: new Date().toISOString()
    };

    if (safeUpdate.quantityKg !== undefined) {
      const q = Number(safeUpdate.quantityKg);
      const diff = q - current.quantityKg;
      updated.quantityKg = q;
      updated.availableKg = Math.max(0, current.availableKg + diff);
    }

    if (safeUpdate.pricePerKg !== undefined) {
      updated.pricePerKg = Number(safeUpdate.pricePerKg);
    }

    if (updated.availableKg <= 0 && updated.reservedKg <= 0) {
      updated.availabilityStatus = "SOLD_OUT";
    }

    items[idx] = updated;
    writeData(items);
    return JSON.stringify(updated);
  }

  /**
   * Retrieve a specific produce listing by ID
   * @param {string} id
   * @returns {string} JSON-encoded produce record
   */
  static getProduce(id) {
    if (!id) throw new Error("Produce ID is required.");
    const items = readData();
    const item = items.find(p => p.id === id);
    if (!item) {
      throw new Error(`Produce with ID '${id}' was not found.`);
    }
    return JSON.stringify(item);
  }

  /**
   * List all produce items matching optional filters
   * @param {string} filtersJson
   * @returns {string} JSON-encoded array of produce records
   */
  static listProduce(filtersJson) {
    let items = readData();
    const filters = parseInput(filtersJson);

    if (filters.cropName) {
      const q = String(filters.cropName).toLowerCase();
      items = items.filter(i => i.cropName.toLowerCase().includes(q) || i.variety.toLowerCase().includes(q));
    }
    if (filters.category && filters.category !== 'All') {
      items = items.filter(i => i.category.toLowerCase() === String(filters.category).toLowerCase());
    }
    if (filters.farmerId) {
      items = items.filter(i => i.farmerId === filters.farmerId);
    }
    if (filters.locationState && filters.locationState !== 'All') {
      items = items.filter(i => i.locationState.toLowerCase() === String(filters.locationState).toLowerCase());
    }
    if (filters.availabilityStatus && filters.availabilityStatus !== 'All') {
      items = items.filter(i => i.availabilityStatus === filters.availabilityStatus);
    }
    if (filters.minPrice !== undefined && filters.minPrice !== null && filters.minPrice !== '') {
      items = items.filter(i => i.pricePerKg >= Number(filters.minPrice));
    }
    if (filters.maxPrice !== undefined && filters.maxPrice !== null && filters.maxPrice !== '') {
      items = items.filter(i => i.pricePerKg <= Number(filters.maxPrice));
    }
    if (filters.organicOnly) {
      items = items.filter(i => i.organicCertified === true);
    }

    return JSON.stringify(items);
  }

  /**
   * Adjust produce quantity
   * @param {string} id
   * @param {number} deltaKg
   * @returns {string} JSON-encoded updated produce
   */
  static manageQuantity(id, deltaKg) {
    if (!id) throw new Error("Produce ID is required.");
    const delta = Number(deltaKg);
    if (isNaN(delta)) throw new Error("Invalid quantity delta.");

    const items = readData();
    const idx = items.findIndex(item => item.id === id);
    if (idx === -1) throw new Error(`Produce with ID '${id}' not found.`);

    const current = items[idx];
    const newAvailable = current.availableKg + delta;
    if (newAvailable < 0) {
      throw new Error(`Insufficient stock. Available: ${current.availableKg} kg, requested reduction: ${Math.abs(delta)} kg.`);
    }

    current.availableKg = newAvailable;
    current.quantityKg = Math.max(current.quantityKg + delta, current.reservedKg + newAvailable);
    if (current.availableKg === 0 && current.reservedKg === 0) {
      current.availabilityStatus = "SOLD_OUT";
    } else {
      current.availabilityStatus = "AVAILABLE";
    }
    current.updatedAt = new Date().toISOString();

    items[idx] = current;
    writeData(items);
    return JSON.stringify(current);
  }

  /**
   * Update price per kg
   * @param {string} id
   * @param {number} newPricePerKg
   * @returns {string} JSON-encoded updated produce
   */
  static managePrice(id, newPricePerKg) {
    if (!id) throw new Error("Produce ID is required.");
    const price = Number(newPricePerKg);
    if (isNaN(price) || price <= 0) throw new Error("Price per kg must be greater than zero.");

    const items = readData();
    const idx = items.findIndex(item => item.id === id);
    if (idx === -1) throw new Error(`Produce with ID '${id}' not found.`);

    items[idx].pricePerKg = price;
    items[idx].updatedAt = new Date().toISOString();
    writeData(items);
    return JSON.stringify(items[idx]);
  }

  /**
   * Update availability status
   * @param {string} id
   * @param {string} newStatus
   * @returns {string} JSON-encoded updated produce
   */
  static manageAvailability(id, newStatus) {
    if (!id) throw new Error("Produce ID is required.");
    const validStatuses = ["AVAILABLE", "RESERVED", "SOLD_OUT", "HARVESTED"];
    if (!validStatuses.includes(newStatus)) {
      throw new Error(`Invalid status '${newStatus}'. Allowed: ${validStatuses.join(", ")}`);
    }

    const items = readData();
    const idx = items.findIndex(item => item.id === id);
    if (idx === -1) throw new Error(`Produce with ID '${id}' not found.`);

    items[idx].availabilityStatus = newStatus;
    items[idx].updatedAt = new Date().toISOString();
    writeData(items);
    return JSON.stringify(items[idx]);
  }

  /**
   * Validates produce availability and reserves it for an order.
   * Remote-friendly contract method called by OrderService via Graftcode.
   * @param {string} id
   * @param {number} quantityKg
   * @returns {string} JSON-encoded verification and reservation result
   */
  static validateAndReserveProduce(id, quantityKg) {
    if (!id) throw new Error("Produce ID is required.");
    const qty = Number(quantityKg);
    if (isNaN(qty) || qty <= 0) throw new Error("Requested quantity must be greater than 0 kg.");

    const items = readData();
    const idx = items.findIndex(item => item.id === id);
    if (idx === -1) {
      return JSON.stringify({
        valid: false,
        reason: `Produce '${id}' not found in active listings.`,
        produce: null
      });
    }

    const p = items[idx];
    if (p.availabilityStatus === "SOLD_OUT" || p.availableKg < qty) {
      return JSON.stringify({
        valid: false,
        reason: `Insufficient availability. Requested: ${qty} kg, Available: ${p.availableKg} kg.`,
        availableKg: p.availableKg,
        produce: p
      });
    }

    p.availableKg -= qty;
    p.reservedKg = (p.reservedKg || 0) + qty;
    if (p.availableKg === 0) {
      p.availabilityStatus = "RESERVED";
    }
    p.updatedAt = new Date().toISOString();

    items[idx] = p;
    writeData(items);

    return JSON.stringify({
      valid: true,
      reason: "Produce validated and quantity successfully reserved.",
      produceId: p.id,
      cropName: p.cropName,
      unitPrice: p.pricePerKg,
      farmerId: p.farmerId,
      farmerName: p.farmerName,
      reservedKg: qty,
      remainingAvailableKg: p.availableKg
    });
  }

  /**
   * Releases or fulfills reserved produce.
   * @param {string} id
   * @param {number} quantityKg
   * @param {boolean} fulfill
   * @returns {string} JSON-encoded updated produce
   */
  static releaseOrFulfillProduce(id, quantityKg, fulfill) {
    const qty = Number(quantityKg);
    const shouldFulfill = Boolean(fulfill);
    const items = readData();
    const idx = items.findIndex(item => item.id === id);
    if (idx === -1) throw new Error(`Produce with ID '${id}' not found.`);

    const p = items[idx];
    const actualReserved = p.reservedKg || 0;
    const adjust = Math.min(actualReserved, qty);

    p.reservedKg = Math.max(0, actualReserved - adjust);

    if (shouldFulfill) {
      p.quantityKg = Math.max(0, p.quantityKg - adjust);
      if (p.availableKg === 0 && p.reservedKg === 0) {
        p.availabilityStatus = "SOLD_OUT";
      }
    } else {
      p.availableKg += adjust;
      p.availabilityStatus = "AVAILABLE";
    }

    p.updatedAt = new Date().toISOString();
    items[idx] = p;
    writeData(items);
    return JSON.stringify(p);
  }

  /**
   * Summarized statistics of all produce listings
   * @returns {string} JSON-encoded produce statistics
   */
  static getProduceStats() {
    const items = readData();
    const farmers = readFarmers();
    const totalListings = items.length;
    const totalVolumeKg = items.reduce((sum, i) => sum + (i.quantityKg || 0), 0);
    const availableVolumeKg = items.reduce((sum, i) => sum + (i.availableKg || 0), 0);
    const totalValueInr = items.reduce((sum, i) => sum + ((i.availableKg || 0) * (i.pricePerKg || 0)), 0);

    const cropCounts = {};
    const stateCounts = {};

    items.forEach(i => {
      cropCounts[i.cropName] = (cropCounts[i.cropName] || 0) + (i.availableKg || 0);
      stateCounts[i.locationState] = (stateCounts[i.locationState] || 0) + 1;
    });

    const topCrops = Object.entries(cropCounts)
      .map(([crop, volumeKg]) => ({ crop, volumeKg }))
      .sort((a, b) => b.volumeKg - a.volumeKg)
      .slice(0, 5);

    return JSON.stringify({
      totalFarmers: farmers.length,
      totalListings,
      totalVolumeKg,
      availableVolumeKg,
      totalValueInr,
      topCrops,
      stateBreakdown: stateCounts
    });
  }
}

module.exports = { ProduceService };
