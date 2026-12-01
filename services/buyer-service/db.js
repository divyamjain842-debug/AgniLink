const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, '../../data');
const BUYERS_FILE = path.join(DATA_DIR, 'buyers.json');
const DEMANDS_FILE = path.join(DATA_DIR, 'demands.json');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

const INITIAL_BUYERS = [
  {
    id: "byr-201",
    companyName: "Haldiram Snacks & Processing Ltd",
    contactPerson: "Vikram Singhania",
    email: "procurement@haldiram.example.com",
    phone: "+91-98110-55667",
    businessType: "Food Processor & Manufacturer",
    categoryInterest: ["Grains & Cereals", "Vegetables", "Oilseeds"],
    gstNumber: "07AAACH1234F1Z5",
    address: "B-1/H-8, Mohan Co-op Industrial Estate, Mathura Road",
    city: "New Delhi",
    state: "Delhi NCR",
    deliveryPincode: "110044",
    verified: true,
    rating: 4.9,
    ordersCount: 42,
    createdAt: "2026-10-15T09:00:00.000Z"
  },
  {
    id: "byr-202",
    companyName: "Reliance Retail Agri Sourcing",
    contactPerson: "Sneha Mukherjee",
    email: "agri.fresh@ril.example.com",
    phone: "+91-98200-77889",
    businessType: "Modern Retail Chain",
    categoryInterest: ["Vegetables", "Fruits", "Grains & Cereals"],
    gstNumber: "27AABCR6789G1Z8",
    address: "Ghansoli Fulfillment Hub, Thane-Belapur Road",
    city: "Navi Mumbai",
    state: "Maharashtra",
    deliveryPincode: "400701",
    verified: true,
    rating: 4.8,
    ordersCount: 88,
    createdAt: "2026-10-20T11:30:00.000Z"
  },
  {
    id: "byr-203",
    companyName: "AgroStar Direct Mandi Export Hub",
    contactPerson: "Praveen Mehta",
    email: "exports@agrostar.example.com",
    phone: "+91-98790-22334",
    businessType: "Agri Exporter & Wholesaler",
    categoryInterest: ["Cash Crops", "Oilseeds", "Grains & Cereals"],
    gstNumber: "24AACCA4321E1Z2",
    address: "Mundra Port Logistics Park, Sector 4",
    city: "Mundra",
    state: "Gujarat",
    deliveryPincode: "370421",
    verified: true,
    rating: 4.7,
    ordersCount: 31,
    createdAt: "2026-11-01T14:15:00.000Z"
  },
  {
    id: "byr-204",
    companyName: "Kalyan Organic Supermarkets",
    contactPerson: "Ananya Swaminathan",
    email: "sourcing@kalyanorganic.example.com",
    phone: "+91-98400-33445",
    businessType: "Organic Retailer",
    categoryInterest: ["Vegetables", "Grains & Cereals", "Fruits"],
    gstNumber: "33AABCK9988H1Z1",
    address: "Whitefield Eco-Warehouse, Outer Ring Road",
    city: "Bengaluru",
    state: "Karnataka",
    deliveryPincode: "560066",
    verified: true,
    rating: 5.0,
    ordersCount: 19,
    createdAt: "2026-11-10T16:00:00.000Z"
  }
];

const INITIAL_DEMANDS = [
  {
    id: "dmd-301",
    buyerId: "byr-201",
    buyerName: "Haldiram Snacks & Processing Ltd",
    cropName: "Nashik Red Onion",
    requiredQuantityKg: 50000,
    targetPricePerKg: 34.0,
    maxPricePerKg: 36.0,
    deliveryDeadline: "2026-12-20",
    preferredGrade: "Grade A (Export / Premium)",
    deliveryState: "Delhi NCR",
    status: "OPEN",
    matchedVolumeKg: 0,
    notes: "Requires standard bulb size 45-55mm, 50kg ventilated mesh bags. Immediate payment upon inspection.",
    createdAt: "2026-11-20T10:00:00.000Z"
  },
  {
    id: "dmd-302",
    buyerId: "byr-202",
    buyerName: "Reliance Retail Agri Sourcing",
    cropName: "Sharbati Gold Wheat",
    requiredQuantityKg: 25000,
    targetPricePerKg: 39.5,
    maxPricePerKg: 41.0,
    deliveryDeadline: "2026-12-15",
    preferredGrade: "Grade A (Export / Premium)",
    deliveryState: "Maharashtra",
    status: "OPEN",
    matchedVolumeKg: 0,
    notes: "Moisture < 11%, machine cleaned, sound grains with zero weevil damage. Silo delivery.",
    createdAt: "2026-11-22T13:45:00.000Z"
  },
  {
    id: "dmd-303",
    buyerId: "byr-203",
    buyerName: "AgroStar Direct Mandi Export Hub",
    cropName: "Basmati Rice 1121",
    requiredQuantityKg: 40000,
    targetPricePerKg: 70.0,
    maxPricePerKg: 72.5,
    deliveryDeadline: "2026-12-25",
    preferredGrade: "Grade A (Export / Premium)",
    deliveryState: "Gujarat",
    status: "OPEN",
    matchedVolumeKg: 0,
    notes: "Export packaging in 25kg HDPE bags, Phytosanitary certification required.",
    createdAt: "2026-11-24T15:20:00.000Z"
  },
  {
    id: "dmd-304",
    buyerId: "byr-204",
    buyerName: "Kalyan Organic Supermarkets",
    cropName: "Shimoga Fresh Ginger",
    requiredQuantityKg: 8000,
    targetPricePerKg: 78.0,
    maxPricePerKg: 82.0,
    deliveryDeadline: "2026-12-10",
    preferredGrade: "Grade A (Export / Premium)",
    deliveryState: "Karnataka",
    status: "OPEN",
    matchedVolumeKg: 0,
    notes: "100% natural, unbleached, crated delivery to Bengaluru distribution center.",
    createdAt: "2026-11-25T11:00:00.000Z"
  }
];

function readBuyers() {
  ensureDir();
  if (!fs.existsSync(BUYERS_FILE)) {
    writeBuyers(INITIAL_BUYERS);
    return INITIAL_BUYERS;
  }
  try {
    return JSON.parse(fs.readFileSync(BUYERS_FILE, 'utf-8'));
  } catch (err) {
    writeBuyers(INITIAL_BUYERS);
    return INITIAL_BUYERS;
  }
}

function writeBuyers(data) {
  ensureDir();
  const temp = `${BUYERS_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(temp, BUYERS_FILE);
}

function readDemands() {
  ensureDir();
  if (!fs.existsSync(DEMANDS_FILE)) {
    writeDemands(INITIAL_DEMANDS);
    return INITIAL_DEMANDS;
  }
  try {
    return JSON.parse(fs.readFileSync(DEMANDS_FILE, 'utf-8'));
  } catch (err) {
    writeDemands(INITIAL_DEMANDS);
    return INITIAL_DEMANDS;
  }
}

function writeDemands(data) {
  ensureDir();
  const temp = `${DEMANDS_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(temp, DEMANDS_FILE);
}

module.exports = {
  readBuyers,
  writeBuyers,
  readDemands,
  writeDemands
};
