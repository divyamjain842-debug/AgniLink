const { readOrders, writeOrders } = require('./db');
const {
  validateAndReserveProduce,
  releaseOrFulfillProduce
} = require('./produce-client');

function parseInput(val) {
  if (!val) return {};
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return {};
    return JSON.parse(trimmed);
  }
  return val;
}

class OrderService {
  /**
   * Explicitly validate produce availability via remote Graftcode call to ProduceService
   * @param {string} produceId
   * @param {number} quantityKg
   * @returns {Promise<string>} JSON-encoded remote validation response
   */
  static async validateProduceAvailabilityRemotely(produceId, quantityKg) {
    if (!produceId) throw new Error("produceId is required for validation.");
    const qty = Number(quantityKg);
    if (isNaN(qty) || qty <= 0) throw new Error("quantityKg must be greater than zero.");

    const validationResult = await validateAndReserveProduce(produceId, qty);

    if (validationResult.valid) {
      await releaseOrFulfillProduce(produceId, qty, false);
    }

    return JSON.stringify({
      success: true,
      produceId,
      requestedQuantityKg: qty,
      remoteValidation: validationResult,
      serviceCall: "OrderService -> Graftcode(@graft/npm-produce-service) -> ProduceService.validateAndReserveProduce"
    });
  }

  /**
   * Create an order with remote produce availability validation & reservation
   * @param {string} orderJson
   * @returns {Promise<string>} JSON-encoded created order record
   */
  static async createOrder(orderJson) {
    const orderData = parseInput(orderJson);
    if (!orderData || !orderData.produceId || !orderData.quantityKg || !orderData.buyerId) {
      throw new Error("Missing required order fields: produceId, quantityKg, and buyerId are mandatory.");
    }

    const qty = Number(orderData.quantityKg);
    if (isNaN(qty) || qty <= 0) {
      throw new Error("Order quantity must be a positive number.");
    }

    const reservation = await validateAndReserveProduce(orderData.produceId, qty);

    if (!reservation.valid) {
      throw new Error(`Order placement rejected by ProduceService: ${reservation.reason}`);
    }

    const orders = readOrders();
    const id = orderData.id || `ord-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const unitPrice = Number(orderData.unitPrice || reservation.unitPrice);
    const totalAmount = Number((unitPrice * qty).toFixed(2));

    const newOrder = {
      id,
      orderNumber: `AGRI-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      buyerId: orderData.buyerId,
      buyerName: orderData.buyerName || "Verified Buyer",
      buyerPhone: orderData.buyerPhone || "+91-90000-00000",
      farmerId: reservation.farmerId || orderData.farmerId || "frm-default",
      farmerName: reservation.farmerName || orderData.farmerName || "Partner Farmer",
      farmerPhone: orderData.farmerPhone || "+91-98765-43210",
      produceId: orderData.produceId,
      cropName: reservation.cropName || orderData.cropName || "Agricultural Produce",
      quantityKg: qty,
      unitPrice,
      totalAmount,
      status: "CONFIRMED",
      paymentStatus: "ESCROW_LOCKED",
      deliveryAddress: orderData.deliveryAddress || "Hub Warehouse Destination",
      deliveryState: orderData.deliveryState || "National",
      trackingStage: "Order Confirmed & Stock Reserved. Awaiting Farmer Dispatch.",
      trackingUpdates: [
        {
          stage: "ORDER_PLACED",
          timestamp: new Date().toISOString(),
          notes: `Stock reserved remotely via Graftcode (@graft/npm-produce-service): ${qty} kg reserved. Escrow payment locked.`
        }
      ],
      remoteInvocationDetails: reservation._invocationMetadata || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    orders.unshift(newOrder);
    writeOrders(orders);
    return JSON.stringify(newOrder);
  }

  /**
   * Retrieve order by ID
   * @param {string} id
   * @returns {string} JSON-encoded order record
   */
  static getOrder(id) {
    if (!id) throw new Error("Order ID is required.");
    const orders = readOrders();
    const order = orders.find(o => o.id === id);
    if (!order) throw new Error(`Order with ID '${id}' was not found.`);
    return JSON.stringify(order);
  }

  /**
   * List orders with optional filters
   * @param {string} filtersJson
   * @returns {string} JSON-encoded orders array
   */
  static listOrders(filtersJson) {
    let orders = readOrders();
    const filters = parseInput(filtersJson);

    if (filters.buyerId) {
      orders = orders.filter(o => o.buyerId === filters.buyerId);
    }
    if (filters.farmerId) {
      orders = orders.filter(o => o.farmerId === filters.farmerId);
    }
    if (filters.status && filters.status !== 'All') {
      orders = orders.filter(o => o.status === filters.status);
    }
    if (filters.cropName) {
      const q = String(filters.cropName).toLowerCase();
      orders = orders.filter(o => o.cropName.toLowerCase().includes(q));
    }

    return JSON.stringify(orders);
  }

  /**
   * Update order status & trigger fulfillment or release in ProduceService
   * @param {string} id
   * @param {string} newStatus
   * @param {string} trackingNotes
   * @returns {Promise<string>} JSON-encoded updated order record
   */
  static async updateOrderStatus(id, newStatus, trackingNotes) {
    if (!id) throw new Error("Order ID is required.");
    const valid = ["PENDING", "CONFIRMED", "IN_TRANSIT", "DELIVERED", "CANCELLED"];
    if (!valid.includes(newStatus)) {
      throw new Error(`Invalid order status '${newStatus}'. Allowed: ${valid.join(", ")}`);
    }

    const orders = readOrders();
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) throw new Error(`Order with ID '${id}' was not found.`);

    const order = orders[idx];
    const prevStatus = order.status;

    if (newStatus === "DELIVERED" && prevStatus !== "DELIVERED") {
      await releaseOrFulfillProduce(order.produceId, order.quantityKg, true);
      order.paymentStatus = "PAYMENT_RELEASED";
      order.trackingStage = "Consignment Delivered. Escrow Payment Released to Farmer.";
    } else if (newStatus === "CANCELLED" && prevStatus !== "CANCELLED") {
      await releaseOrFulfillProduce(order.produceId, order.quantityKg, false);
      order.paymentStatus = "REFUNDED";
      order.trackingStage = "Order Cancelled. Reserved Inventory Restored.";
    } else if (newStatus === "IN_TRANSIT") {
      order.trackingStage = "Dispatched in Cold-Chain Logistic Container.";
    }

    order.status = newStatus;
    order.updatedAt = new Date().toISOString();

    const note = trackingNotes || `Status advanced from ${prevStatus} to ${newStatus}.`;
    order.trackingUpdates.push({
      stage: newStatus,
      timestamp: new Date().toISOString(),
      notes: note
    });

    orders[idx] = order;
    writeOrders(orders);
    return JSON.stringify(order);
  }

  /**
   * Retrieve aggregate order statistics
   * @returns {string} JSON-encoded order analytics
   */
  static getOrderStats() {
    const orders = readOrders();
    const totalOrders = orders.length;
    const totalGmvInr = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const deliveredOrders = orders.filter(o => o.status === "DELIVERED").length;
    const activeOrders = orders.filter(o => o.status === "CONFIRMED" || o.status === "IN_TRANSIT").length;
    const escrowLockedInr = orders
      .filter(o => o.paymentStatus === "ESCROW_LOCKED")
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    return JSON.stringify({
      totalOrders,
      totalGmvInr,
      deliveredOrders,
      activeOrders,
      escrowLockedInr
    });
  }
}

module.exports = { OrderService };
