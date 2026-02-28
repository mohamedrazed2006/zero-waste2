/**
 * Predictive Waste Hotspot Engine
 *
 * Generates 24-hour risk predictions for each ward based on:
 *   1. Historical report frequency (last 30 days)
 *   2. Day-of-week patterns
 *   3. Madurai event calendar (festivals, market days)
 *   4. Weather risk multipliers (monsoon season)
 *
 * Uses a simple weighted linear model. In production, this
 * would integrate with a proper ML pipeline.
 */

// ─── Madurai Local Event Calendar ───
const MADURAI_EVENTS = [
    { name: "Chithirai Thiruvizha", months: [4], riskMultiplier: 1.8 },
    { name: "Aadi Perukku", months: [7], riskMultiplier: 1.5 },
    { name: "Pongal", months: [1], riskMultiplier: 1.7 },
    { name: "Deepavali", months: [10, 11], riskMultiplier: 1.6 },
    { name: "Friday Market Days", dayOfWeek: [5], riskMultiplier: 1.3 },
    { name: "Sunday Market", dayOfWeek: [0], riskMultiplier: 1.2 },
];

// ─── Monsoon Season Risk ───
const MONSOON_MONTHS = [6, 7, 8, 9, 10, 11]; // Jun-Nov
const MONSOON_MULTIPLIER = 1.4;

// ─── Day-of-Week Base Weights ───
const DAY_WEIGHTS = {
    0: 1.1, // Sunday
    1: 0.9, // Monday
    2: 0.85,
    3: 0.9,
    4: 1.0,
    5: 1.3,  // Friday
    6: 1.15, // Saturday
};

/**
 * Generate predictive hotspots from Firestore data.
 *
 * @param {FirebaseFirestore.Firestore} db - Firestore instance
 * @returns {Promise<Array<{wardId: string, wardName: string, riskScore: number, riskLevel: string, factors: string[]}>>}
 */
async function generateHotspots(db) {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // 1. Get all wards
    const wardsSnap = await db.collection("wards").get();
    const wards = [];
    wardsSnap.forEach((doc) => {
        wards.push({ id: doc.id, ...doc.data() });
    });

    // 2. For each ward, calculate risk
    const hotspots = [];

    for (const ward of wards) {
        const factors = [];

        // a. Historical frequency — reports in last 30 days
        let historicalScore = 0;
        try {
            const reportsSnap = await db
                .collection("reports")
                .where("wardId", "==", ward.id)
                .where("createdAt", ">=", thirtyDaysAgo)
                .get();
            const reportCount = reportsSnap.size;
            historicalScore = Math.min(40, reportCount * 1.5); // max 40 from history
            if (reportCount > 15) factors.push(`${reportCount} reports in 30 days`);
        } catch (e) {
            // If index not ready, use ward stats
            historicalScore = Math.min(40, (ward.totalOpenIssues || 0) * 3);
        }

        // b. Open issue ratio
        const openRatio =
            (ward.totalOpenIssues || 0) /
            Math.max(1, (ward.totalOpenIssues || 0) + (ward.totalResolvedIssues || 0));
        const openScore = openRatio * 25; // max 25 from unresolved ratio
        if (openRatio > 0.4) factors.push("High unresolved ratio");

        // c. Day-of-week adjustment
        const dayWeight = DAY_WEIGHTS[now.getDay()] || 1.0;
        if (dayWeight > 1.1) factors.push(`${getDayName(now.getDay())} surge pattern`);

        // d. Event calendar check
        let eventMultiplier = 1.0;
        const month = now.getMonth() + 1;
        const dayOfWeek = now.getDay();

        for (const event of MADURAI_EVENTS) {
            if (event.months && event.months.includes(month)) {
                eventMultiplier = Math.max(eventMultiplier, event.riskMultiplier);
                factors.push(event.name);
            }
            if (event.dayOfWeek && event.dayOfWeek.includes(dayOfWeek)) {
                eventMultiplier = Math.max(eventMultiplier, event.riskMultiplier);
                factors.push(event.name);
            }
        }

        // e. Monsoon adjustment
        let weatherMultiplier = 1.0;
        if (MONSOON_MONTHS.includes(month)) {
            weatherMultiplier = MONSOON_MULTIPLIER;
            factors.push("Monsoon season — drainage risk");
        }

        // f. Calculate final score (0-100)
        const baseScore = historicalScore + openScore + 10; // 10 = base ambient risk
        const riskScore = Math.min(
            100,
            Math.round(baseScore * dayWeight * eventMultiplier * weatherMultiplier)
        );

        // g. Determine risk level
        const riskLevel = getRiskLevel(riskScore);

        hotspots.push({
            wardId: ward.id,
            wardName: ward.name || ward.id,
            riskScore,
            riskLevel,
            factors: factors.length > 0 ? factors : ["Normal baseline"],
            forecastHours: 24,
        });
    }

    // Sort by risk (descending)
    hotspots.sort((a, b) => b.riskScore - a.riskScore);

    return hotspots;
}

function getRiskLevel(score) {
    if (score >= 80) return "CRITICAL";
    if (score >= 60) return "HIGH";
    if (score >= 40) return "MEDIUM";
    return "LOW";
}

function getDayName(dayIndex) {
    return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][dayIndex];
}

module.exports = { generateHotspots };
