/**
 * Gemini Vision API Service (Mock Implementation)
 *
 * Simulates waste image classification and spoof detection.
 * Designed as a clean abstraction — swap to live Gemini API by
 * replacing the mock implementations below.
 *
 * Live implementation would use:
 *   const { GoogleGenerativeAI } = require('@google/generative-ai');
 */

const WASTE_TYPES = ["Plastic", "Organic", "Construction", "Electronic", "Hazardous", "Mixed"];

const WASTE_TAGS_MAP = {
    Plastic: ["bottles", "packaging", "polythene", "wrappers"],
    Organic: ["food waste", "garden waste", "decomposing", "leaves"],
    Construction: ["rubble", "cement", "bricks", "sand"],
    Electronic: ["circuit boards", "wires", "batteries", "appliances"],
    Hazardous: ["chemicals", "paint", "medical waste", "oil"],
    Mixed: ["household", "general waste", "unsorted"],
};

const PRIORITY_MAP = {
    Hazardous: "HIGH",
    Electronic: "HIGH",
    Construction: "MEDIUM",
    Organic: "MEDIUM",
    Plastic: "LOW",
    Mixed: "LOW",
};

/**
 * Classify waste type from an image URL.
 *
 * @param {string} imageUrl - URL of the uploaded waste image
 * @returns {Promise<{wasteType: string, confidence: number, tags: string[], priority: string}>}
 */
async function classifyWasteImage(imageUrl) {
    // Simulate API latency
    await delay(100 + Math.random() * 200);

    // Mock classification — in production, this calls Gemini Vision
    const wasteType = WASTE_TYPES[Math.floor(Math.random() * WASTE_TYPES.length)];
    const confidence = 0.7 + Math.random() * 0.28; // 70-98% confidence
    const tags = WASTE_TAGS_MAP[wasteType].slice(0, 2 + Math.floor(Math.random() * 2));
    const priority = PRIORITY_MAP[wasteType];

    return {
        wasteType,
        confidence: Math.round(confidence * 100) / 100,
        tags,
        priority,
    };
}

/**
 * Detect if an image is a screenshot/photo-of-screen (spoof detection).
 *
 * @param {string} imageUrl - URL of the image to check
 * @returns {Promise<{isSpoofed: boolean, confidence: number, reason: string}>}
 */
async function detectSpoof(imageUrl) {
    // Simulate API latency
    await delay(50 + Math.random() * 100);

    // Mock — 5% chance of detecting a spoof
    const isSpoofed = Math.random() < 0.05;
    const confidence = isSpoofed ? 0.8 + Math.random() * 0.18 : 0.9 + Math.random() * 0.09;

    return {
        isSpoofed,
        confidence: Math.round(confidence * 100) / 100,
        reason: isSpoofed
            ? "Detected screen pixel patterns — possible photo-of-screen"
            : "Image appears authentic",
    };
}

/**
 * Calculate the cleanliness delta between before/after images.
 * Used when a worker submits a resolution.
 *
 * @param {string} beforeImageUrl
 * @param {string} afterImageUrl
 * @returns {Promise<{delta: number, beforeScore: number, afterScore: number}>}
 */
async function calculateCleanlinessDelta(beforeImageUrl, afterImageUrl) {
    await delay(150 + Math.random() * 200);

    const beforeScore = 15 + Math.floor(Math.random() * 30); // 15-45 (dirty)
    const afterScore = 70 + Math.floor(Math.random() * 28);  // 70-98 (clean)
    const delta = afterScore - beforeScore;

    return {
        delta,
        beforeScore,
        afterScore,
    };
}

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = {
    classifyWasteImage,
    detectSpoof,
    calculateCleanlinessDelta,
};
