/**
 * Produce Service Remote Graft Client Adapter for Order Service
 * Communicates with ProduceService exclusively through the official Graftcode package over WebSocket.
 */

let produceServiceClient = null;

function parseResult(res) {
  if (typeof res === 'string') return JSON.parse(res);
  return res;
}

function getProduceServiceClient() {
  if (produceServiceClient) {
    return produceServiceClient;
  }

  const graftPkg = require('@graft/npm-produce-service');
  if (!graftPkg || !graftPkg.ProduceService) {
    throw new Error("@graft/npm-produce-service is not properly installed.");
  }

  const wsHost = process.env.GRAFT_PRODUCE_WS || "ws://localhost:8080/ws";
  if (graftPkg.GraftConfig) {
    graftPkg.GraftConfig.host = wsHost;
    graftPkg.GraftConfig.stateless = true;
  }

  produceServiceClient = graftPkg.ProduceService;
  return produceServiceClient;
}

async function validateAndReserveProduce(produceId, quantityKg) {
  const client = getProduceServiceClient();
  const wsHost = process.env.GRAFT_PRODUCE_WS || "ws://localhost:8080/ws";
  const raw = await client.validateAndReserveProduce(produceId, Number(quantityKg));
  const result = parseResult(raw);
  return {
    ...result,
    _invocationMetadata: {
      provider: "ProduceService",
      channel: "GRAFTCODE_HYPERTUBE_GATEWAY",
      package: "@graft/npm-produce-service",
      host: wsHost,
      timestamp: new Date().toISOString()
    }
  };
}

async function releaseOrFulfillProduce(produceId, quantityKg, fulfill) {
  const client = getProduceServiceClient();
  const wsHost = process.env.GRAFT_PRODUCE_WS || "ws://localhost:8080/ws";
  const raw = await client.releaseOrFulfillProduce(produceId, Number(quantityKg), Boolean(fulfill));
  const result = parseResult(raw);
  return {
    ...result,
    _invocationMetadata: {
      provider: "ProduceService",
      channel: "GRAFTCODE_HYPERTUBE_GATEWAY",
      package: "@graft/npm-produce-service",
      host: wsHost,
      timestamp: new Date().toISOString()
    }
  };
}

async function getProduce(produceId) {
  const client = getProduceServiceClient();
  const raw = await client.getProduce(produceId);
  return parseResult(raw);
}

module.exports = {
  getProduceServiceClient,
  validateAndReserveProduce,
  releaseOrFulfillProduce,
  getProduce
};
