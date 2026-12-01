const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, '../../data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

const INITIAL_ORDERS = [
  {
    id: "ord-401",
    orderNumber: "AGRI-2026-8801",
    buyerId: "byr-201",
    buyerName: "Haldiram Snacks & Processing Ltd",
    buyerPhone: "+91-98110-55667",
    farmerId: "frm-103",
    farmerName: "Rameshwar Sharma",
    farmerPhone: "+91-94250-98765",
    produceId: "prod-103",
    cropName: "Sharbati Gold Wheat",
    quantityKg: 2000,
    unitPrice: 38.0,
    totalAmount: 76000,
    status: "CONFIRMED", // "PENDING", "CONFIRMED", "IN_TRANSIT", "DELIVERED", "CANCELLED"
    paymentStatus: "ESCROW_LOCKED", // "ESCROW_LOCKED", "PAYMENT_RELEASED", "REFUNDED"
    deliveryAddress: "Haldiram Warehouse #4, Mathura Road, New Delhi",
    deliveryState: "Delhi NCR",
    trackingStage: "Packaging & Quality Inspection Completed at Farmgate",
    trackingUpdates: [
      {
        stage: "ORDER_PLACED",
        timestamp: "2026-11-20T14:00:00.000Z",
        notes: "Order validated remotely via Graftcode with Produce Service. Escrow payment locked."
      },
      {
        stage: "FARMER_ACCEPTED",
        timestamp: "2026-11-20T15:30:00.000Z",
        notes: "Farmer Rameshwar Sharma confirmed dispatch slot."
      },
      {
        stage: "QUALITY_INSPECTED",
        timestamp: "2026-11-21T10:00:00.000Z",
        notes: "Grade A certified: 10.5% moisture, zero foreign matter."
      }
    ],
    createdAt: "2026-11-20T14:00:00.000Z",
    updatedAt: "2026-11-21T10:00:00.000Z"
  },
  {
    id: "ord-402",
    orderNumber: "AGRI-2026-8802",
    buyerId: "byr-202",
    buyerName: "Reliance Retail Agri Sourcing",
    buyerPhone: "+91-98200-77889",
    farmerId: "frm-101",
    farmerName: "Gurpreet Singh",
    farmerPhone: "+91-98765-43210",
    produceId: "prod-101",
    cropName: "Basmati Rice 1121",
    quantityKg: 5000,
    unitPrice: 68.5,
    totalAmount: 342500,
    status: "DELIVERED",
    paymentStatus: "PAYMENT_RELEASED",
    deliveryAddress: "Reliance Fresh Hub, Ghansoli, Navi Mumbai",
    deliveryState: "Maharashtra",
    trackingStage: "Consignment Delivered & Verified at Hub",
    trackingUpdates: [
      {
        stage: "ORDER_PLACED",
        timestamp: "2026-11-10T09:00:00.000Z",
        notes: "Order validated and reserved."
      },
      {
        stage: "IN_TRANSIT",
        timestamp: "2026-11-12T08:00:00.000Z",
        notes: "Dispatched from Khanna APMC in GPS-tracked refrigerated container."
      },
      {
        stage: "DELIVERED",
        timestamp: "2026-11-15T18:00:00.000Z",
        notes: "Delivered to Navi Mumbai Hub. Escrow payment released directly to farmer account."
      }
    ],
    createdAt: "2026-11-10T09:00:00.000Z",
    updatedAt: "2026-11-15T18:00:00.000Z"
  }
];

function readOrders() {
  ensureDir();
  if (!fs.existsSync(ORDERS_FILE)) {
    writeOrders(INITIAL_ORDERS);
    return INITIAL_ORDERS;
  }
  try {
    return JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf-8'));
  } catch (err) {
    writeOrders(INITIAL_ORDERS);
    return INITIAL_ORDERS;
  }
}

function writeOrders(data) {
  ensureDir();
  const temp = `${ORDERS_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(temp, ORDERS_FILE);
}

module.exports = {
  readOrders,
  writeOrders
};
