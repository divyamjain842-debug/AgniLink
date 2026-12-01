const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'produce.json');
const FARMERS_FILE = path.join(DATA_DIR, 'farmers.json');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

const INITIAL_FARMERS = [
  {
    id: "frm-101",
    name: "Gurpreet Singh",
    phone: "+91-98765-43210",
    village: "Samrala",
    district: "Ludhiana",
    state: "Punjab",
    mandi: "Khanna APMC",
    farmSizeAcres: 18,
    primaryCrops: ["Basmati Rice 1121", "Sharbati Gold Wheat"],
    organicCertified: true,
    verified: true,
    rating: 4.9,
    createdAt: "2026-10-10T08:00:00.000Z"
  },
  {
    id: "frm-102",
    name: "Balasaheb Patil",
    phone: "+91-98220-11223",
    village: "Niphad",
    district: "Nashik",
    state: "Maharashtra",
    mandi: "Lasalgaon APMC",
    farmSizeAcres: 12,
    primaryCrops: ["Nashik Red Onion", "Tomato Hybrid"],
    organicCertified: false,
    verified: true,
    rating: 4.8,
    createdAt: "2026-10-12T09:00:00.000Z"
  },
  {
    id: "frm-103",
    name: "Rameshwar Sharma",
    phone: "+91-94250-98765",
    village: "Ashta",
    district: "Sehore",
    state: "Madhya Pradesh",
    mandi: "Sehore Mandi",
    farmSizeAcres: 25,
    primaryCrops: ["Sharbati Gold Wheat"],
    organicCertified: true,
    verified: true,
    rating: 4.9,
    createdAt: "2026-10-14T10:00:00.000Z"
  },
  {
    id: "frm-104",
    name: "Anjaneyulu Reddy",
    phone: "+91-99890-44556",
    village: "Prathipadu",
    district: "Guntur",
    state: "Andhra Pradesh",
    mandi: "Guntur Market Yard",
    farmSizeAcres: 10,
    primaryCrops: ["Guntur Sannam Chilli"],
    organicCertified: false,
    verified: true,
    rating: 4.7,
    createdAt: "2026-10-18T11:00:00.000Z"
  },
  {
    id: "frm-105",
    name: "Sukhdev Choudhary",
    phone: "+91-97840-33221",
    village: "Ramgarh",
    district: "Alwar",
    state: "Rajasthan",
    mandi: "Alwar Mandi",
    farmSizeAcres: 15,
    primaryCrops: ["Yellow Mustard Seed"],
    organicCertified: true,
    verified: true,
    rating: 4.8,
    createdAt: "2026-10-20T12:00:00.000Z"
  },
  {
    id: "frm-106",
    name: "Manjunath Gowda",
    phone: "+91-94480-77889",
    village: "Sagar",
    district: "Shimoga",
    state: "Karnataka",
    mandi: "Shimoga APMC",
    farmSizeAcres: 9,
    primaryCrops: ["Shimoga Fresh Ginger"],
    organicCertified: false,
    verified: true,
    rating: 4.9,
    createdAt: "2026-10-22T14:00:00.000Z"
  }
];

const INITIAL_PRODUCE = [
  {
    id: "prod-101",
    farmerId: "frm-101",
    farmerName: "Gurpreet Singh",
    farmerPhone: "+91-98765-43210",
    cropName: "Basmati Rice 1121",
    category: "Grains & Cereals",
    variety: "Pusa 1121 Extra Long",
    quantityKg: 15000,
    availableKg: 15000,
    reservedKg: 0,
    pricePerKg: 68.5,
    minOrderKg: 500,
    harvestDate: "2026-11-20",
    harvestStatus: "READY_TO_SHIP",
    locationState: "Punjab",
    locationMandi: "Khanna APMC",
    organicCertified: true,
    qualityGrade: "Grade A (Export / Premium)",
    availabilityStatus: "AVAILABLE",
    description: "Export grade aged Basmati with 8.3mm average grain length. Sun dried to 12% moisture.",
    createdAt: "2026-11-21T08:00:00.000Z",
    updatedAt: "2026-11-21T08:00:00.000Z"
  },
  {
    id: "prod-102",
    farmerId: "frm-102",
    farmerName: "Balasaheb Patil",
    farmerPhone: "+91-98220-11223",
    cropName: "Nashik Red Onion",
    category: "Vegetables",
    variety: "Garwa Winter Crop",
    quantityKg: 22000,
    availableKg: 22000,
    reservedKg: 0,
    pricePerKg: 32.0,
    minOrderKg: 1000,
    harvestDate: "2026-12-05",
    harvestStatus: "HARVESTING_SOON",
    locationState: "Maharashtra",
    locationMandi: "Lasalgaon APMC",
    organicCertified: false,
    qualityGrade: "Grade A (Export / Premium)",
    availabilityStatus: "AVAILABLE",
    description: "High pungency, deep red tight skins. Excellent for cold storage and interstate shipping.",
    createdAt: "2026-11-22T09:30:00.000Z",
    updatedAt: "2026-11-22T09:30:00.000Z"
  },
  {
    id: "prod-103",
    farmerId: "frm-103",
    farmerName: "Rameshwar Sharma",
    farmerPhone: "+91-94250-98765",
    cropName: "Sharbati Gold Wheat",
    category: "Grains & Cereals",
    variety: "Sehore MP C-306",
    quantityKg: 30000,
    availableKg: 28000,
    reservedKg: 2000,
    pricePerKg: 38.0,
    minOrderKg: 1000,
    harvestDate: "2026-11-15",
    harvestStatus: "READY_TO_SHIP",
    locationState: "Madhya Pradesh",
    locationMandi: "Sehore Mandi",
    organicCertified: true,
    qualityGrade: "Grade A (Export / Premium)",
    availabilityStatus: "AVAILABLE",
    description: "Premium heavy grain Sharbati wheat, rainfed black soil produce with high protein content.",
    createdAt: "2026-11-18T10:15:00.000Z",
    updatedAt: "2026-11-20T14:00:00.000Z"
  },
  {
    id: "prod-104",
    farmerId: "frm-104",
    farmerName: "Anjaneyulu Reddy",
    farmerPhone: "+91-99890-44556",
    cropName: "Guntur Sannam Chilli",
    category: "Cash Crops",
    variety: "S4 Sun-Dried",
    quantityKg: 8500,
    availableKg: 8500,
    reservedKg: 0,
    pricePerKg: 195.0,
    minOrderKg: 200,
    harvestDate: "2026-11-25",
    harvestStatus: "READY_TO_SHIP",
    locationState: "Andhra Pradesh",
    locationMandi: "Guntur Market Yard",
    organicCertified: false,
    qualityGrade: "Grade A (Export / Premium)",
    availabilityStatus: "AVAILABLE",
    description: "Deep red color, SHU 35000-40000, stemless option available. Ideal for oleoresin extraction.",
    createdAt: "2026-11-26T11:00:00.000Z",
    updatedAt: "2026-11-26T11:00:00.000Z"
  },
  {
    id: "prod-105",
    farmerId: "frm-105",
    farmerName: "Sukhdev Choudhary",
    farmerPhone: "+91-97840-33221",
    cropName: "Yellow Mustard Seed",
    category: "Oilseeds",
    variety: "Pusa Mustard 25",
    quantityKg: 12000,
    availableKg: 12000,
    reservedKg: 0,
    pricePerKg: 58.0,
    minOrderKg: 500,
    harvestDate: "2026-12-10",
    harvestStatus: "STANDING_CROP",
    locationState: "Rajasthan",
    locationMandi: "Alwar Mandi",
    organicCertified: true,
    qualityGrade: "Grade B (Standard Market)",
    availabilityStatus: "AVAILABLE",
    description: "High oil content (42%+). Cleaned and graded. Advance booking open for millers.",
    createdAt: "2026-11-27T12:45:00.000Z",
    updatedAt: "2026-11-27T12:45:00.000Z"
  },
  {
    id: "prod-106",
    farmerId: "frm-106",
    farmerName: "Manjunath Gowda",
    farmerPhone: "+91-94480-77889",
    cropName: "Shimoga Fresh Ginger",
    category: "Vegetables",
    variety: "Rio de Janeiro High Fiber",
    quantityKg: 10000,
    availableKg: 10000,
    reservedKg: 0,
    pricePerKg: 75.0,
    minOrderKg: 300,
    harvestDate: "2026-11-28",
    harvestStatus: "READY_TO_SHIP",
    locationState: "Karnataka",
    locationMandi: "Shimoga APMC",
    organicCertified: false,
    qualityGrade: "Grade A (Export / Premium)",
    availabilityStatus: "AVAILABLE",
    description: "Freshly harvested, washed and air dried. Zero chemical treatment.",
    createdAt: "2026-11-28T14:20:00.000Z",
    updatedAt: "2026-11-28T14:20:00.000Z"
  }
];

function readData() {
  ensureDir();
  if (!fs.existsSync(DB_FILE)) {
    writeData(INITIAL_PRODUCE);
    return INITIAL_PRODUCE;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error("[ProduceDB] Read error, resetting to initial:", err.message);
    writeData(INITIAL_PRODUCE);
    return INITIAL_PRODUCE;
  }
}

function writeData(data) {
  ensureDir();
  const tempFile = `${DB_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempFile, DB_FILE);
}

function readFarmers() {
  ensureDir();
  if (!fs.existsSync(FARMERS_FILE)) {
    writeFarmers(INITIAL_FARMERS);
    return INITIAL_FARMERS;
  }
  try {
    return JSON.parse(fs.readFileSync(FARMERS_FILE, 'utf-8'));
  } catch (err) {
    writeFarmers(INITIAL_FARMERS);
    return INITIAL_FARMERS;
  }
}

function writeFarmers(data) {
  ensureDir();
  const tempFile = `${FARMERS_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempFile, FARMERS_FILE);
}

module.exports = {
  readData,
  writeData,
  readFarmers,
  writeFarmers
};
