/**
 * GeoFence Service — GPS proximity validation
 *
 * Used to verify that a worker is physically at the waste site
 * when submitting a resolution (within 10m radius).
 */

const EARTH_RADIUS_M = 6371000; // meters

/**
 * Calculate the Haversine distance between two GPS coordinates.
 *
 * @param {number} lat1
 * @param {number} lon1
 * @param {number} lat2
 * @param {number} lon2
 * @returns {number} Distance in meters
 */
export function haversineDistance(lat1, lon1, lat2, lon2) {
    const toRad = (deg) => (deg * Math.PI) / 180;

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return EARTH_RADIUS_M * c;
}

/**
 * Validate that the worker is within the allowed radius of the report location.
 *
 * @param {object} reportLocation - { lat, lng }
 * @param {object} workerLocation - { lat, lng }
 * @param {number} maxRadiusM - Maximum allowed radius in meters (default: 10)
 * @returns {{ isValid: boolean, distance: number, maxRadius: number, message: string }}
 */
export function validateGeoFence(reportLocation, workerLocation, maxRadiusM = 10) {
    const distance = haversineDistance(
        reportLocation.lat, reportLocation.lng,
        workerLocation.lat, workerLocation.lng
    );

    const isValid = distance <= maxRadiusM;

    return {
        isValid,
        distance: Math.round(distance * 10) / 10, // round to 1 decimal
        maxRadius: maxRadiusM,
        message: isValid
            ? `✅ Within range (${Math.round(distance)}m from site)`
            : `❌ Too far from report site (${Math.round(distance)}m away, max ${maxRadiusM}m)`,
    };
}

/**
 * Check GPS accuracy and return a warning if poor.
 *
 * @param {GeolocationPosition} position - Browser geolocation position
 * @returns {{ accuracy: number, isAccurate: boolean, message: string }}
 */
export function checkGpsAccuracy(position) {
    const accuracy = position.coords.accuracy;

    return {
        accuracy: Math.round(accuracy),
        isAccurate: accuracy <= 15,
        message: accuracy <= 15
            ? `GPS accuracy: ${Math.round(accuracy)}m (good)`
            : `⚠️ GPS accuracy: ${Math.round(accuracy)}m (inaccurate — move to an open area)`,
    };
}

/**
 * Get current GPS position as a promise.
 */
export function getCurrentPosition(options = {}) {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by this browser'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            resolve,
            reject,
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
                ...options,
            }
        );
    });
}
