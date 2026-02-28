/**
 * Ward Health Index Service
 *
 * Calculates ward rankings for the leaderboard using:
 *   Score = (Resolved × Avg_Resolution_Speed) / (Open + Recidivism_Rate)
 *
 * Provides real-time Firestore listeners for live updates.
 */
import { collection, query, orderBy, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * Calculate Ward Health Index score.
 *
 * @param {object} ward - Ward data from Firestore
 * @returns {number} Score 0-100
 */
export function calculateWardHealthIndex(ward) {
    const resolved = ward.totalResolvedIssues || 0;
    const open = ward.totalOpenIssues || 0;
    const avgSLA = ward.avgSLAComplianceScore || 50;

    // Avoid division by zero
    const denominator = Math.max(1, open + 1);

    // Normalize resolved count
    const resolvedFactor = Math.min(resolved / 10, 10); // cap at 100 resolved for max factor

    // Speed factor from SLA compliance (0-100)
    const speedFactor = avgSLA / 100;

    // Final score (0-100)
    const rawScore = (resolvedFactor * speedFactor * 100) / denominator;
    return Math.min(100, Math.round(rawScore));
}

/**
 * Subscribe to real-time ward rankings.
 *
 * @param {function} callback - Called with sorted array of ward objects
 * @returns {function} Unsubscribe function
 */
export function subscribeToWardRankings(callback) {
    const q = query(collection(db, 'wards'));

    return onSnapshot(q, (snapshot) => {
        const wards = snapshot.docs.map((doc) => {
            const data = doc.data();
            return {
                id: doc.id,
                name: data.name || doc.id,
                totalOpenIssues: data.totalOpenIssues || 0,
                totalResolvedIssues: data.totalResolvedIssues || 0,
                avgSLAComplianceScore: data.avgSLAComplianceScore || 0,
                heatmapGeohashes: data.heatmapGeohashes || {},
                healthScore: calculateWardHealthIndex(data),
            };
        });

        // Sort by health score descending
        wards.sort((a, b) => b.healthScore - a.healthScore);

        // Assign ranks
        wards.forEach((ward, i) => {
            ward.rank = i + 1;
        });

        callback(wards);
    }, (error) => {
        console.error('Ward subscription error:', error);
        callback([]);
    });
}

/**
 * Get ward rankings (one-time fetch)
 */
export async function getWardRankings() {
    const snapshot = await getDocs(collection(db, 'wards'));
    const wards = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            healthScore: calculateWardHealthIndex(data),
        };
    });

    wards.sort((a, b) => b.healthScore - a.healthScore);
    wards.forEach((ward, i) => { ward.rank = i + 1; });

    return wards;
}

/**
 * Generate JSON feed for external dashboards
 */
export function generateWardFeedJSON(wards) {
    return {
        generated: new Date().toISOString(),
        wardCount: wards.length,
        wards: wards.map((w) => ({
            wardId: w.id,
            name: w.name,
            rank: w.rank,
            healthScore: w.healthScore,
            openIssues: w.totalOpenIssues,
            resolvedIssues: w.totalResolvedIssues,
        })),
    };
}
