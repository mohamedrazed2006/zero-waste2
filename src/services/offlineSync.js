/**
 * Offline Sync Service — IndexedDB queue for offline report submissions
 *
 * When the user is offline:
 *   1. Reports are saved to IndexedDB
 *   2. When connectivity restores, they are synced to Firestore
 *   3. Status updates are pushed to the UI
 */

const DB_NAME = 'zerowaste_offline';
const DB_VERSION = 1;
const STORE_NAME = 'pending_reports';

/**
 * Open the IndexedDB database
 */
function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const store = db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
                store.createIndex('status', 'status', { unique: false });
                store.createIndex('createdAt', 'createdAt', { unique: false });
            }
        };
    });
}

/**
 * Queue a report for offline submission.
 *
 * @param {object} reportData - The report data to save
 * @returns {Promise<number>} - The ID of the queued report
 */
export async function queueOfflineReport(reportData) {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);

    const entry = {
        ...reportData,
        status: 'pending',
        createdAt: Date.now(),
        retryCount: 0,
    };

    return new Promise((resolve, reject) => {
        const request = store.add(entry);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

/**
 * Get all pending offline reports.
 */
export async function getPendingReports() {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const index = store.index('status');

    return new Promise((resolve, reject) => {
        const request = index.getAll('pending');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

/**
 * Mark a queued report as synced.
 */
export async function markAsSynced(id) {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
        const getRequest = store.get(id);
        getRequest.onsuccess = () => {
            const entry = getRequest.result;
            if (entry) {
                entry.status = 'synced';
                entry.syncedAt = Date.now();
                const putRequest = store.put(entry);
                putRequest.onsuccess = () => resolve();
                putRequest.onerror = () => reject(putRequest.error);
            } else {
                resolve();
            }
        };
        getRequest.onerror = () => reject(getRequest.error);
    });
}

/**
 * Mark a report as failed (increment retry count).
 */
export async function markAsFailed(id) {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
        const getRequest = store.get(id);
        getRequest.onsuccess = () => {
            const entry = getRequest.result;
            if (entry) {
                entry.retryCount = (entry.retryCount || 0) + 1;
                if (entry.retryCount >= 5) {
                    entry.status = 'failed';
                }
                const putRequest = store.put(entry);
                putRequest.onsuccess = () => resolve();
                putRequest.onerror = () => reject(putRequest.error);
            } else {
                resolve();
            }
        };
        getRequest.onerror = () => reject(getRequest.error);
    });
}

/**
 * Clear all synced reports from the queue.
 */
export async function clearSyncedReports() {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const index = store.index('status');

    return new Promise((resolve, reject) => {
        const request = index.openCursor('synced');
        request.onsuccess = (event) => {
            const cursor = event.target.result;
            if (cursor) {
                cursor.delete();
                cursor.continue();
            } else {
                resolve();
            }
        };
        request.onerror = () => reject(request.error);
    });
}

/**
 * Get count of pending reports.
 */
export async function getPendingCount() {
    const pending = await getPendingReports();
    return pending.length;
}

/**
 * Sync all pending reports to Firestore.
 *
 * @param {function} submitFn - Function to submit a report to Firestore
 * @param {function} onProgress - Progress callback (currentIndex, total)
 * @returns {Promise<{synced: number, failed: number}>}
 */
export async function syncPendingReports(submitFn, onProgress = null) {
    const pending = await getPendingReports();
    let synced = 0;
    let failed = 0;

    for (let i = 0; i < pending.length; i++) {
        const report = pending[i];
        try {
            await submitFn(report);
            await markAsSynced(report.id);
            synced++;
        } catch (error) {
            console.error(`Failed to sync report ${report.id}:`, error);
            await markAsFailed(report.id);
            failed++;
        }

        if (onProgress) {
            onProgress(i + 1, pending.length);
        }
    }

    // Clean up synced entries
    if (synced > 0) {
        await clearSyncedReports();
    }

    return { synced, failed };
}

/**
 * Register a background sync listener.
 * Automatically syncs pending reports when the browser goes online.
 *
 * @param {function} submitFn - Function to submit a report to Firestore
 * @param {function} onComplete - Called when sync completes
 * @returns {function} cleanup function
 */
export function registerOnlineSync(submitFn, onComplete = null) {
    const handler = async () => {
        console.log('🔄 Online detected — syncing pending reports...');
        const result = await syncPendingReports(submitFn);
        console.log(`✅ Sync complete: ${result.synced} synced, ${result.failed} failed`);
        if (onComplete) onComplete(result);
    };

    window.addEventListener('online', handler);

    return () => {
        window.removeEventListener('online', handler);
    };
}
