/**
 * Remote Graftcode Client Adapter for Price Insights Service
 * Communicates with ProduceService and BuyerService through official Graftcode packages.
 */

let produceClient = null;
let buyerClient = null;

function parseResult(res) {
  if (typeof res === 'string') return JSON.parse(res);
  return res;
}

function getProduceClient() {
  if (produceClient) return produceClient;
  const graftPkg = require('@graft/npm-produce-service');
  if (!graftPkg || !graftPkg.ProduceService) {
    throw new Error("@graft/npm-produce-service is not properly installed.");
  }
  if (graftPkg.GraftConfig) {
    graftPkg.GraftConfig.host = process.env.GRAFT_PRODUCE_WS || "ws://localhost:8080/ws";
    graftPkg.GraftConfig.stateless = true;
  }
  produceClient = graftPkg.ProduceService;
  return produceClient;
}

function getBuyerClient() {
  if (buyerClient) return buyerClient;
  const graftPkg = require('@graft/npm-buyer-service');
  if (!graftPkg || !graftPkg.BuyerService) {
    throw new Error("@graft/npm-buyer-service is not properly installed.");
  }
  if (graftPkg.GraftConfig) {
    graftPkg.GraftConfig.host = process.env.GRAFT_BUYER_WS || "ws://localhost:8082/ws";
    graftPkg.GraftConfig.stateless = true;
  }
  buyerClient = graftPkg.BuyerService;
  return buyerClient;
}

async function fetchProduceStats() {
  const client = getProduceClient();
  const raw = await client.getProduceStats();
  const stats = parseResult(raw);
  return {
    ...stats,
    _source: "GRAFTCODE_PRODUCE_SERVICE",
    _host: process.env.GRAFT_PRODUCE_WS || "ws://localhost:8080/ws"
  };
}

async function fetchBuyerStats() {
  const client = getBuyerClient();
  const raw = await client.getBuyerStats();
  const stats = parseResult(raw);
  return {
    ...stats,
    _source: "GRAFTCODE_BUYER_SERVICE",
    _host: process.env.GRAFT_BUYER_WS || "ws://localhost:8082/ws"
  };
}

async function fetchAllProduce() {
  const client = getProduceClient();
  const raw = await client.listProduce("{}");
  return parseResult(raw);
}

async function fetchAllDemands() {
  const client = getBuyerClient();
  const raw = await client.listDemands("{}");
  return parseResult(raw);
}

module.exports = {
  fetchProduceStats,
  fetchBuyerStats,
  fetchAllProduce,
  fetchAllDemands
};
