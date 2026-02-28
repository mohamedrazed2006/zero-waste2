/**
 * Report Service — CRUD operations on reports collection
 *
 * Provides real-time listeners for map/dashboard views
 * and offline-aware write operations.
 */
import {
    collection, doc, addDoc, updateDoc, deleteDoc,
    query, where, orderBy, limit, onSnapshot,
    serverTimestamp, GeoPoint, getDocs,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const REPORTS_COLLECTION = 'reports';

/**
 * Create a new waste report
 */
export async function createReport({ reporterId, wardId, location, geohash, category, images, description = '' }) {
    const reportData = {
        reporterId,
        wardId,
        location: new GeoPoint(location.lat, location.lng),
        geohash,
        category,
        images,
        description,
        status: 'PENDING',
        createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, REPORTS_COLLECTION), reportData);
    return docRef.id;
}

/**
 * Update report status (admin/worker)
 */
export async function updateReportStatus(reportId, status, additionalData = {}) {
    const reportRef = doc(db, REPORTS_COLLECTION, reportId);
    const updateData = { status, ...additionalData };

    if (status === 'RESOLVED') {
        updateData.resolvedAt = serverTimestamp();
    }

    await updateDoc(reportRef, updateData);
}

/**
 * Assign a report to a worker
 */
export async function assignReport(reportId, workerId) {
    await updateReportStatus(reportId, 'ASSIGNED', { assignedWorkerId: workerId });
}

/**
 * Resolve a report (worker)
 */
export async function resolveReport(reportId, resolutionImages) {
    await updateReportStatus(reportId, 'RESOLVED', { resolutionImages });
}

/**
 * Subscribe to reports with real-time updates
 *
 * @param {object} filters - { status, wardId, reporterId, limit: number }
 * @param {function} callback - Called with array of report docs
 * @returns {function} Unsubscribe function
 */
export function subscribeToReports(filters = {}, callback) {
    let q = collection(db, REPORTS_COLLECTION);
    const constraints = [];

    if (filters.status) {
        constraints.push(where('status', '==', filters.status));
    }
    if (filters.wardId) {
        constraints.push(where('wardId', '==', filters.wardId));
    }
    if (filters.reporterId) {
        constraints.push(where('reporterId', '==', filters.reporterId));
    }

    constraints.push(orderBy('createdAt', 'desc'));

    if (filters.limit) {
        constraints.push(limit(filters.limit));
    }

    const queryRef = query(q, ...constraints);

    return onSnapshot(queryRef, (snapshot) => {
        const reports = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
            location: doc.data().location
                ? { lat: doc.data().location.latitude, lng: doc.data().location.longitude }
                : null,
        }));
        callback(reports);
    }, (error) => {
        console.error('Report subscription error:', error);
        callback([]);
    });
}

/**
 * Subscribe to a single report
 */
export function subscribeToReport(reportId, callback) {
    const reportRef = doc(db, REPORTS_COLLECTION, reportId);

    return onSnapshot(reportRef, (snapshot) => {
        if (snapshot.exists()) {
            callback({ id: snapshot.id, ...snapshot.data() });
        } else {
            callback(null);
        }
    });
}

/**
 * Get all reports for map display (one-time fetch)
 */
export async function getReportsForMap(wardId = null) {
    let q;
    if (wardId) {
        q = query(
            collection(db, REPORTS_COLLECTION),
            where('wardId', '==', wardId),
            where('status', 'in', ['PENDING', 'ASSIGNED']),
            orderBy('createdAt', 'desc'),
            limit(500)
        );
    } else {
        q = query(
            collection(db, REPORTS_COLLECTION),
            where('status', 'in', ['PENDING', 'ASSIGNED']),
            orderBy('createdAt', 'desc'),
            limit(500)
        );
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    }));
}
