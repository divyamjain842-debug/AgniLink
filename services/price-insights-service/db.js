const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, '../../data');
const INSIGHTS_FILE = path.join(DATA_DIR, 'insights.json');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Seeded agricultural benchmarks clearly labeled as simulated APMC/e-NAM data
const INITIAL_DEMO_SUMMARIES = [
  {
    cropName: "Basmati Rice 1121",
    category: "Grains & Cereals",
    isSimulated: true,
    dataSource: "SIMULATED_AGMARKNET_BENCHMARK",
    disclaimer: "Simulated benchmark rate based on historical APMC mandi trading averages.",
    localMandiAvgPrice: 62.0,
    agriLinkDirectAvgPrice: 68.5,
    wholesaleTerminalPrice: 75.0,
    farmerAdvantagePercent: "+10.5%",
    priceTrendWeeklyPercent: "+3.2%",
    volatilityIndex: "LOW",
    demandIndex: "VERY_HIGH",
    historicalTrend30Days: [60, 61, 60.5, 62, 63, 65, 68.5]
  },
  {
    cropName: "Nashik Red Onion",
    category: "Vegetables",
    isSimulated: true,
    dataSource: "SIMULATED_AGMARKNET_BENCHMARK",
    disclaimer: "Simulated benchmark rate based on historical APMC mandi trading averages.",
    localMandiAvgPrice: 26.5,
    agriLinkDirectAvgPrice: 32.0,
    wholesaleTerminalPrice: 38.0,
    farmerAdvantagePercent: "+20.8%",
    priceTrendWeeklyPercent: "+6.8%",
    volatilityIndex: "HIGH",
    demandIndex: "CRITICAL_HIGH",
    historicalTrend30Days: [22, 24, 25, 27, 29, 30, 32]
  },
  {
    cropName: "Sharbati Gold Wheat",
    category: "Grains & Cereals",
    isSimulated: true,
    dataSource: "SIMULATED_AGMARKNET_BENCHMARK",
    disclaimer: "Simulated benchmark rate based on historical APMC mandi trading averages.",
    localMandiAvgPrice: 33.5,
    agriLinkDirectAvgPrice: 38.0,
    wholesaleTerminalPrice: 42.0,
    farmerAdvantagePercent: "+13.4%",
    priceTrendWeeklyPercent: "+1.5%",
    volatilityIndex: "LOW",
    demandIndex: "HIGH",
    historicalTrend30Days: [32, 33, 34, 35, 36, 37, 38]
  },
  {
    cropName: "Guntur Sannam Chilli",
    category: "Cash Crops",
    isSimulated: true,
    dataSource: "SIMULATED_AGMARKNET_BENCHMARK",
    disclaimer: "Simulated benchmark rate based on historical APMC mandi trading averages.",
    localMandiAvgPrice: 172.0,
    agriLinkDirectAvgPrice: 195.0,
    wholesaleTerminalPrice: 220.0,
    farmerAdvantagePercent: "+13.4%",
    priceTrendWeeklyPercent: "-1.8%",
    volatilityIndex: "MEDIUM",
    demandIndex: "HIGH",
    historicalTrend30Days: [180, 185, 190, 192, 195, 194, 195]
  },
  {
    cropName: "Yellow Mustard Seed",
    category: "Oilseeds",
    isSimulated: true,
    dataSource: "SIMULATED_AGMARKNET_BENCHMARK",
    disclaimer: "Simulated benchmark rate based on historical APMC mandi trading averages.",
    localMandiAvgPrice: 51.0,
    agriLinkDirectAvgPrice: 58.0,
    wholesaleTerminalPrice: 64.0,
    farmerAdvantagePercent: "+13.7%",
    priceTrendWeeklyPercent: "+2.1%",
    volatilityIndex: "LOW",
    demandIndex: "MEDIUM",
    historicalTrend30Days: [49, 50, 52, 54, 55, 57, 58]
  },
  {
    cropName: "Shimoga Fresh Ginger",
    category: "Vegetables",
    isSimulated: true,
    dataSource: "SIMULATED_AGMARKNET_BENCHMARK",
    disclaimer: "Simulated benchmark rate based on historical APMC mandi trading averages.",
    localMandiAvgPrice: 63.0,
    agriLinkDirectAvgPrice: 75.0,
    wholesaleTerminalPrice: 85.0,
    farmerAdvantagePercent: "+19.0%",
    priceTrendWeeklyPercent: "+5.4%",
    volatilityIndex: "MEDIUM",
    demandIndex: "HIGH",
    historicalTrend30Days: [60, 62, 65, 68, 70, 72, 75]
  },
  {
    cropName: "Tomato Hybrid",
    category: "Vegetables",
    isSimulated: true,
    dataSource: "SIMULATED_AGMARKNET_BENCHMARK",
    disclaimer: "Simulated benchmark rate based on historical APMC mandi trading averages.",
    localMandiAvgPrice: 18.0,
    agriLinkDirectAvgPrice: 24.0,
    wholesaleTerminalPrice: 30.0,
    farmerAdvantagePercent: "+33.3%",
    priceTrendWeeklyPercent: "+12.0%",
    volatilityIndex: "VERY_HIGH",
    demandIndex: "VERY_HIGH",
    historicalTrend30Days: [14, 16, 17, 19, 21, 22, 24]
  },
  {
    cropName: "Bt Cotton Medium Staple",
    category: "Cash Crops",
    isSimulated: true,
    dataSource: "SIMULATED_AGMARKNET_BENCHMARK",
    disclaimer: "Simulated benchmark rate based on historical APMC mandi trading averages.",
    localMandiAvgPrice: 64.0,
    agriLinkDirectAvgPrice: 72.0,
    wholesaleTerminalPrice: 80.0,
    farmerAdvantagePercent: "+12.5%",
    priceTrendWeeklyPercent: "-0.5%",
    volatilityIndex: "LOW",
    demandIndex: "MEDIUM",
    historicalTrend30Days: [68, 69, 70, 71, 71, 72, 72]
  }
];

function readSummaries() {
  ensureDir();
  if (!fs.existsSync(INSIGHTS_FILE)) {
    writeSummaries(INITIAL_DEMO_SUMMARIES);
    return INITIAL_DEMO_SUMMARIES;
  }
  try {
    return JSON.parse(fs.readFileSync(INSIGHTS_FILE, 'utf-8'));
  } catch (err) {
    writeSummaries(INITIAL_DEMO_SUMMARIES);
    return INITIAL_DEMO_SUMMARIES;
  }
}

function writeSummaries(data) {
  ensureDir();
  const temp = `${INSIGHTS_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(temp, INSIGHTS_FILE);
}

module.exports = {
  readSummaries,
  writeSummaries,
  INITIAL_DEMO_SUMMARIES
};
