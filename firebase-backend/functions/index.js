/**
 * ZeroWaste Madurai — Cloud Functions (Gen 2)
 *
 * Triggers:
 *   1. onReportCreated  — Update ward stats, user report count, heatmap geohash
 *   2. onReportResolved — Recalculate worker score, update ward counts, log activity
 *   3. analyzeWasteImage — HTTPS callable: Gemini Vision waste classification + spoof detection
 *   4. generatePredictiveHotspots — Scheduled daily: regression-based risk scoring
 */

const { onDocumentCreated, onDocumentUpdated } = require("firebase-functions/v2/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const admin = require("firebase-admin");
const { classifyWasteImage, detectSpoof } = require("./services/geminiVision");
const { generateHotspots } = require("./services/predictiveEngine");

admin.initializeApp();
const db = admin.firestore();

// ─────────────────────────────────────────────
// 1. Trigger: New Report Created
// ─────────────────────────────────────────────
exports.onReportCreated = onDocumentCreated("reports/{reportId}", async (event) => {
    const reportData = event.data.data();
    const reportId = event.params.reportId;
    const batch = db.batch();

    try {
        // 1. Update Ward Statistics — increment open issues
        const wardRef = db.doc(`wards/${reportData.wardId}`);
        batch.update(wardRef, {
            totalOpenIssues: admin.firestore.FieldValue.increment(1),
        });

        // 2. Increment User Report Count
        const userRef = db.doc(`users/${reportData.reporterId}`);
        batch.update(userRef, {
            totalReports: admin.firestore.FieldValue.increment(1),
        });

        // 3. Update Ward Heatmap — geohash prefix aggregation
        if (reportData.geohash) {
            const prefix = reportData.geohash.substring(0, 5);
            batch.update(wardRef, {
                [`heatmapGeohashes.${prefix}`]: admin.firestore.FieldValue.increment(1),
            });
        }

        // 4. Trigger AI evaluation (async — non-blocking)
        if (reportData.images && reportData.images.length > 0) {
            const imageUrl = reportData.images[0];
            const classification = await classifyWasteImage(imageUrl);
            const spoofCheck = await detectSpoof(imageUrl);

            const aiEvalRef = db.doc(`ai_evaluations/${reportId}`);
            batch.set(aiEvalRef, {
                reportId,
                confidenceScore: classification.confidence,
                wasteType: classification.wasteType,
                tags: classification.tags,
                priorityLevel: classification.priority,
                isDuplicate: false,
                isSpoofed: spoofCheck.isSpoofed,
                spoofConfidence: spoofCheck.confidence,
                evaluatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });

            // Update report with AI evaluation reference
            const reportRef = db.doc(`reports/${reportId}`);
            batch.update(reportRef, {
                aiEvaluationId: reportId,
                aiCategory: classification.wasteType,
                aiPriority: classification.priority,
            });
        }

        // 5. Log activity
        const activityRef = db.collection("activity_logs").doc();
        batch.set(activityRef, {
            type: "REPORT_CREATED",
            reportId,
            userId: reportData.reporterId,
            wardId: reportData.wardId,
            category: reportData.category,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
        });

        await batch.commit();
        console.log(`✅ onReportCreated: ${reportId} processed for ward ${reportData.wardId}`);
    } catch (error) {
        console.error(`❌ onReportCreated error for ${reportId}:`, error);
    }
});

// ─────────────────────────────────────────────
// 2. Trigger: Report Updated → Check if RESOLVED
// ─────────────────────────────────────────────
exports.onReportResolved = onDocumentUpdated("reports/{reportId}", async (event) => {
    const before = event.data.before.data();
    const after = event.data.after.data();
    const reportId = event.params.reportId;

    // Idempotency: only run when status transitions TO "RESOLVED"
    if (before.status === "RESOLVED" || after.status !== "RESOLVED") {
        return null;
    }

    const batch = db.batch();

    try {
        // 1. Calculate resolution time
        const resolutionTimeMs = after.resolvedAt
            ? after.resolvedAt.toMillis() - after.createdAt.toMillis()
            : 0;

        // 2. Update Worker Score
        if (after.assignedWorkerId) {
            const scoreRef = db.doc(`scores/${after.assignedWorkerId}`);
            const scoreSnap = await scoreRef.get();

            if (scoreSnap.exists) {
                const scoreData = scoreSnap.data();
                const newResolvedCount = (scoreData.resolvedCount || 0) + 1;

                // Running average for resolution time
                const prevAvg = scoreData.averageResolutionTimeMs || 0;
                const newAvgTime = Math.round(
                    (prevAvg * (newResolvedCount - 1) + resolutionTimeMs) / newResolvedCount
                );

                // Performance score: higher resolved + faster = better
                // Score = min(100, (resolvedCount * 2) + max(0, 50 - avgTimeMinutes/2))
                const avgMinutes = newAvgTime / 60000;
                const performanceScore = Math.min(
                    100,
                    Math.round(newResolvedCount * 2 + Math.max(0, 50 - avgMinutes / 2))
                );

                batch.update(scoreRef, {
                    resolvedCount: newResolvedCount,
                    averageResolutionTimeMs: newAvgTime,
                    performanceScore,
                    lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
                });
            } else {
                // First resolution — create score doc
                batch.set(scoreRef, {
                    workerId: after.assignedWorkerId,
                    resolvedCount: 1,
                    averageResolutionTimeMs: resolutionTimeMs,
                    performanceScore: 52, // base score
                    lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
                });
            }
        }

        // 3. Update Ward Stats
        const wardRef = db.doc(`wards/${after.wardId}`);
        batch.update(wardRef, {
            totalOpenIssues: admin.firestore.FieldValue.increment(-1),
            totalResolvedIssues: admin.firestore.FieldValue.increment(1),
        });

        // 4. Log Activity
        const activityRef = db.collection("activity_logs").doc();
        batch.set(activityRef, {
            type: "REPORT_RESOLVED",
            reportId,
            workerId: after.assignedWorkerId,
            wardId: after.wardId,
            resolutionTimeMs,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
        });

        await batch.commit();
        console.log(`✅ onReportResolved: ${reportId} by worker ${after.assignedWorkerId} in ${Math.round(resolutionTimeMs / 60000)} min`);
    } catch (error) {
        console.error(`❌ onReportResolved error for ${reportId}:`, error);
    }
});

// ─────────────────────────────────────────────
// 3. Callable: Analyze Waste Image
// ─────────────────────────────────────────────
exports.analyzeWasteImage = onCall(async (request) => {
    // Auth check
    if (!request.auth) {
        throw new HttpsError("unauthenticated", "Must be logged in to analyze images.");
    }

    const { imageUrl } = request.data;
    if (!imageUrl) {
        throw new HttpsError("invalid-argument", "imageUrl is required.");
    }

    try {
        const [classification, spoofCheck] = await Promise.all([
            classifyWasteImage(imageUrl),
            detectSpoof(imageUrl),
        ]);

        return {
            success: true,
            classification,
            spoofCheck,
        };
    } catch (error) {
        console.error("analyzeWasteImage error:", error);
        throw new HttpsError("internal", "Failed to analyze image.");
    }
});

// ─────────────────────────────────────────────
// 4. Scheduled: Generate Predictive Hotspots (daily at 2am IST)
// ─────────────────────────────────────────────
exports.generatePredictiveHotspots = onSchedule(
    { schedule: "0 2 * * *", timeZone: "Asia/Kolkata" },
    async () => {
        try {
            const hotspots = await generateHotspots(db);

            const batch = db.batch();

            // Clear previous predictions
            const existingPredictions = await db.collection("predictive_hotspots").get();
            existingPredictions.docs.forEach((doc) => {
                batch.delete(doc.ref);
            });

            // Write new predictions
            hotspots.forEach((hotspot) => {
                const ref = db.collection("predictive_hotspots").doc();
                batch.set(ref, {
                    ...hotspot,
                    generatedAt: admin.firestore.FieldValue.serverTimestamp(),
                });
            });

            await batch.commit();
            console.log(`✅ generatePredictiveHotspots: ${hotspots.length} hotspots generated`);
        } catch (error) {
            console.error("❌ generatePredictiveHotspots error:", error);
        }
    }
);
