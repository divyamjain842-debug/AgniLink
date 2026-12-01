/**
 * AgriLink End-to-End Distributed Graftcode Test Suite
 * Tests real WebSocket RPC calls across all 4 independent Graftcode Gateways:
 * - ProduceService (ws://localhost:8080/ws)
 * - BuyerService (ws://localhost:8082/ws)
 * - OrderService (ws://localhost:8084/ws) -> remotely calls ProduceService
 * - PriceInsightsService (ws://localhost:8086/ws) -> remotely calls ProduceService & BuyerService
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const { GraftConfig: PG, ProduceService } = require(path.resolve(__dirname, '../frontend/node_modules/@graft/npm-produce-service/index.cjs'));
const { GraftConfig: BG, BuyerService } = require(path.resolve(__dirname, '../frontend/node_modules/@graft/npm-buyer-service/index.cjs'));
const { GraftConfig: OG, OrderService } = require(path.resolve(__dirname, '../frontend/node_modules/@graft/npm-order-service/index.cjs'));
const { GraftConfig: IG, PriceInsightsService } = require(path.resolve(__dirname, '../frontend/node_modules/@graft/npm-price-insights-service/index.cjs'));

PG.host = process.env.GRAFT_PRODUCE_WS || 'ws://localhost:8080/ws';
PG.stateless = true;

BG.host = process.env.GRAFT_BUYER_WS || 'ws://localhost:8082/ws';
BG.stateless = true;

OG.host = process.env.GRAFT_ORDER_WS || 'ws://localhost:8084/ws';
OG.stateless = false;

IG.host = process.env.GRAFT_INSIGHTS_WS || 'ws://localhost:8086/ws';
IG.stateless = false;

function parse(res) {
  return typeof res === 'string' ? JSON.parse(res) : res;
}

const DATA_DIR = path.resolve(__dirname, '../data');

async function runTests() {
  console.log('\n=== AgriLink Distributed Graftcode E2E Test Suite ===\n');

  // Snapshot existing data files so we can restore clean demo state after test mutations
  const files = ['farmers.json', 'produce.json', 'buyers.json', 'demands.json', 'orders.json', 'insights.json'];
  const snapshots = {};
  for (const f of files) {
    const fp = path.join(DATA_DIR, f);
    if (fs.existsSync(fp)) snapshots[f] = fs.readFileSync(fp, 'utf-8');
  }

  try {
    // 1. Farmer profile registration & persistence
    const farmer = parse(await ProduceService.registerFarmer(JSON.stringify({
      name: 'Test Farmer Harpreet',
      phone: '+91-98111-22334',
      village: 'Khanna',
      district: 'Ludhiana',
      state: 'Punjab',
      mandi: 'Khanna APMC',
      farmSizeAcres: 14,
      organicCertified: true
    })));
    assert.ok(farmer.id, 'Farmer ID should be generated');
    const fetchedFarmer = parse(await ProduceService.getFarmerProfile(farmer.id));
    assert.strictEqual(fetchedFarmer.name, 'Test Farmer Harpreet');
    console.log('[PASS] 1. Farmer registration & DB persistence via Graftcode ProduceService');

    // 2. Produce listing creation
    const produce = parse(await ProduceService.createProduce(JSON.stringify({
      farmerId: farmer.id,
      farmerName: farmer.name,
      farmerPhone: farmer.phone,
      cropName: 'Basmati Rice 1121',
      category: 'Grains & Cereals',
      variety: 'Pusa 1121 Test Lot',
      quantityKg: 4000,
      pricePerKg: 70,
      minOrderKg: 200,
      locationState: 'Punjab',
      locationMandi: 'Khanna APMC',
      organicCertified: true
    })));
    assert.strictEqual(produce.availableKg, 4000);
    console.log('[PASS] 2. Produce listing creation via Graftcode ProduceService');

    // 3. Listing updates (updateProduce, managePrice, manageQuantity, manageAvailability)
    const updated = parse(await ProduceService.updateProduce(produce.id, JSON.stringify({ variety: 'Pusa 1121 Export Gold' })));
    assert.strictEqual(updated.variety, 'Pusa 1121 Export Gold');

    const repriced = parse(await ProduceService.managePrice(produce.id, 72.5));
    assert.strictEqual(repriced.pricePerKg, 72.5);

    const restocked = parse(await ProduceService.manageQuantity(produce.id, 1000));
    assert.strictEqual(restocked.availableKg, 5000);
    console.log('[PASS] 3. Produce listing updates (metadata, price, quantity) via Graftcode');

    // 4. Buyer registration & search
    const buyer = parse(await BuyerService.registerBuyer(JSON.stringify({
      companyName: 'Test Global Grains Pvt Ltd',
      contactPerson: 'Arjun Nair',
      phone: '+91-98999-00112',
      businessType: 'Agri Exporter & Wholesaler',
      city: 'Kochi',
      state: 'Kerala',
      deliveryPincode: '682001'
    })));
    assert.ok(buyer.id);
    const searchRes = parse(await BuyerService.searchBuyers('Global Grains', 'All', 'All'));
    assert.ok(searchRes.some(b => b.id === buyer.id));
    console.log('[PASS] 4. Buyer registration & search via Graftcode BuyerService');

    // 5. Demand registration & Pre-harvest matching
    const demand = parse(await BuyerService.createDemand(JSON.stringify({
      buyerId: buyer.id,
      buyerName: buyer.companyName,
      cropName: 'Basmati Rice 1121',
      requiredQuantityKg: 10000,
      targetPricePerKg: 73,
      maxPricePerKg: 75,
      deliveryState: 'Kerala'
    })));
    assert.strictEqual(demand.status, 'OPEN');

    const matches = parse(await BuyerService.findMatchingDemandsForProduce('Basmati Rice 1121', 5000, 72.5, 'Grade A'));
    assert.ok(matches.some(m => m.demand.id === demand.id), 'Should match newly registered demand');
    console.log('[PASS] 5. Demand registration & pre-harvest matching via Graftcode BuyerService');

    // 6. Remote produce availability validation (OrderService -> ProduceService via Graftcode)
    const validation = parse(await OrderService.validateProduceAvailabilityRemotely(produce.id, 1500));
    assert.strictEqual(validation.success, true);
    assert.strictEqual(validation.remoteValidation.valid, true);
    assert.strictEqual(validation.remoteValidation._invocationMetadata.channel, 'GRAFTCODE_HYPERTUBE_GATEWAY');

    const overValidation = parse(await OrderService.validateProduceAvailabilityRemotely(produce.id, 999999));
    assert.strictEqual(overValidation.remoteValidation.valid, false);
    console.log('[PASS] 6. Remote OrderService -> ProduceService availability validation over Graftcode');

    // 7. Order creation + remote stock reservation + order fulfillment
    const order = parse(await OrderService.createOrder(JSON.stringify({
      produceId: produce.id,
      quantityKg: 1500,
      buyerId: buyer.id,
      buyerName: buyer.companyName,
      buyerPhone: buyer.phone,
      deliveryAddress: 'Willingdon Island Warehouse, Kochi',
      deliveryState: 'Kerala'
    })));
    assert.strictEqual(order.status, 'CONFIRMED');
    assert.strictEqual(order.paymentStatus, 'ESCROW_LOCKED');
    assert.strictEqual(order.totalAmount, 1500 * 72.5);

    const afterOrderProduce = parse(await ProduceService.getProduce(produce.id));
    assert.strictEqual(afterOrderProduce.availableKg, 3500, 'Available stock should drop from 5000 to 3500');
    assert.strictEqual(afterOrderProduce.reservedKg, 1500, 'Reserved stock should be 1500');

    const deliveredOrder = parse(await OrderService.updateOrderStatus(order.id, 'DELIVERED', 'Verified at Kochi Hub'));
    assert.strictEqual(deliveredOrder.status, 'DELIVERED');
    assert.strictEqual(deliveredOrder.paymentStatus, 'PAYMENT_RELEASED');

    const afterDeliverProduce = parse(await ProduceService.getProduce(produce.id));
    assert.strictEqual(afterDeliverProduce.reservedKg, 0, 'Reserved stock should finalize to 0');
    assert.strictEqual(afterDeliverProduce.quantityKg, 3500, 'Total stock should deduct permanently on delivery');
    console.log('[PASS] 7. Order creation, remote reservation, and fulfillment settlement via Graftcode');

    // 8. Order cancellation stock restoration test
    const order2 = parse(await OrderService.createOrder(JSON.stringify({
      produceId: produce.id,
      quantityKg: 500,
      buyerId: buyer.id,
      buyerName: buyer.companyName
    })));
    const cancelledOrder = parse(await OrderService.updateOrderStatus(order2.id, 'CANCELLED', 'Cancelled in E2E test'));
    assert.strictEqual(cancelledOrder.status, 'CANCELLED');
    assert.strictEqual(cancelledOrder.paymentStatus, 'REFUNDED');
    const afterCancelProduce = parse(await ProduceService.getProduce(produce.id));
    assert.strictEqual(afterCancelProduce.availableKg, 3500, 'Cancelled order stock must restore to 3500 kg');
    console.log('[PASS] 8. Order cancellation remote stock restoration via Graftcode');

    // 9. Price Insights Service (simulated benchmarks + live cross-service aggregation)
    const comparison = parse(await PriceInsightsService.getMarketPriceComparison('Basmati Rice 1121'));
    assert.strictEqual(comparison.isSimulated, true);
    assert.ok(comparison.disclaimer.includes('simulated'));

    const averages = parse(await PriceInsightsService.calculateAveragePrices());
    assert.ok(averages.totalTrackedCrops >= 6);

    const trends = parse(await PriceInsightsService.analyzeDemandTrends());
    assert.strictEqual(trends.dataSource, 'GRAFTCODE_DISTRIBUTED_MICROSERVICE_INTEGRATION');
    assert.strictEqual(trends.integratedServices.length, 2);

    const rec = parse(await PriceInsightsService.getFarmerPricingRecommendation('Basmati Rice 1121', 'Grade A', 2000));
    assert.ok(rec.pricingGuidance.recommendedPricePerKg > 0);
    console.log('[PASS] 9. PriceInsightsService comparisons, B2B supply/demand trends & AI pricing');

    // 10. Database persistence files verified on disk
    for (const f of files) {
      const fp = path.join(DATA_DIR, f);
      assert.ok(fs.existsSync(fp), `Persisted DB file ${f} must exist`);
    }
    console.log('[PASS] 10. Database persistence verified across all JSON stores in data/');

    console.log('\nALL 10 DISTRIBUTED GRAFTCODE E2E TEST SUITES PASSED!\n');
  } finally {
    // Restore clean seeded demo state
    for (const [f, content] of Object.entries(snapshots)) {
      fs.writeFileSync(path.join(DATA_DIR, f), content, 'utf-8');
    }
    console.log('[Cleanup] Restored seeded demo database state.');
  }
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('\n[FAIL]', err);
    process.exit(1);
  });
