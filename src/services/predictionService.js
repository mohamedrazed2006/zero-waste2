/**
 * Prediction Service — Client-side interface to predictive hotspot data
 *
 * Reads from the `predictive_hotspots` collection populated
 * by the daily scheduled Cloud Function.
 */
import { collection, query, orderBy, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

// ─── Madurai Event Calendar (client-side reference) ───
const MADURAI_EVENTS = [
    { name: 'Chithirai Thiruvizha', period: 'April', type: 'festival', icon: '🎉' },
    { name: 'Aadi Perukku', period: 'July–August', type: 'festival', icon: '🌊' },
    { name: 'Pongal', period: 'January', type: 'festival', icon: '🏺' },
    { name: 'Deepavali', period: 'October–November', type: 'festival', icon: '🪔' },
    { name: 'Friday Market', period: 'Every Friday', type: 'market', icon: '🏪' },
    { name: 'Sunday Market', period: 'Every Sunday', type: 'market', icon: '🛒' },
];

/**
 * Subscribe to real-time predictive hotspots.
 */
export function subscribeToPredictions(callback) {
    const q = query(
        collection(db, 'predictive_hotspots'),
        orderBy('riskScore', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
        const hotspots = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
        callback(hotspots);
    }, (error) => {
        console.error('Prediction subscription error:', error);
        callback([]);
    });
}

/**
 * Get all predictions (one-time fetch)
 */
export async function getPredictions() {
    const q = query(
        collection(db, 'predictive_hotspots'),
        orderBy('riskScore', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    }));
}

/**
 * Get active events for the current date
 */
export function getActiveEvents() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDay();
    const activeEvents = [];

    const monthMap = {
        1: 'January', 4: 'April', 7: 'July–August', 8: 'July–August',
        10: 'October–November', 11: 'October–November',
    };

    MADURAI_EVENTS.forEach((event) => {
        if (event.type === 'festival' && monthMap[month] === event.period) {
            activeEvents.push(event);
        }
        if (event.type === 'market') {
            if ((event.name === 'Friday Market' && day === 5) ||
                (event.name === 'Sunday Market' && day === 0)) {
                activeEvents.push(event);
            }
        }
    });

    return activeEvents;
}

/**
 * Get risk level color for UI
 */
export function getRiskColor(riskLevel) {
    const colors = {
        CRITICAL: { text: 'var(--crimson-400)', bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.25)' },
        HIGH: { text: 'var(--amber-400)', bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.25)' },
        MEDIUM: { text: 'var(--blue-400)', bg: 'rgba(59, 130, 246, 0.1)', border: 'rgba(59, 130, 246, 0.25)' },
        LOW: { text: 'var(--emerald-400)', bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.25)' },
    };
    return colors[riskLevel] || colors.LOW;
}

/**
 * Get the full event calendar
 */
export function getEventCalendar() {
    return MADURAI_EVENTS;
}

/**
 * Mock weather data (replace with real weather API in production)
 */
export function getWeatherRisk() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const isMonsoon = month >= 6 && month <= 11;

    return {
        isMonsoon,
        riskLevel: isMonsoon ? 'HIGH' : 'LOW',
        description: isMonsoon
            ? '🌧️ Monsoon season — increased drainage risk'
            : '☀️ Dry season — normal operations',
        temperature: isMonsoon ? '28°C' : '35°C',
        humidity: isMonsoon ? '85%' : '55%',
    };
}
