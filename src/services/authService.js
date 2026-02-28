/**
 * Auth Service — Firebase Authentication wrapper
 *
 * Handles email/password auth and user profile creation.
 * Phone OTP can be added in a future phase.
 */
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
    onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

/**
 * Register a new user with email and password
 */
export async function registerUser({ email, password, displayName, role = 'CITIZEN', wardId = null }) {
    // Create Firebase Auth user
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    const user = credential.user;

    // Update display name
    await updateProfile(user, { displayName });

    // Create user profile in Firestore
    const userProfile = {
        displayName,
        email,
        role,
        totalReports: 0,
        createdAt: serverTimestamp(),
    };

    if (role === 'WORKER' && wardId) {
        // Workers get a separate workers collection doc
        await setDoc(doc(db, 'workers', user.uid), {
            displayName,
            wardId,
            status: 'ACTIVE',
            createdAt: serverTimestamp(),
        });

        // Create initial score document
        await setDoc(doc(db, 'scores', user.uid), {
            workerId: user.uid,
            performanceScore: 50,
            resolvedCount: 0,
            averageResolutionTimeMs: 0,
            lastUpdated: serverTimestamp(),
        });
    }

    await setDoc(doc(db, 'users', user.uid), userProfile);

    return {
        uid: user.uid,
        email: user.email,
        displayName,
        role,
    };
}

/**
 * Sign in with email and password
 */
export async function loginUser(email, password) {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const user = credential.user;

    // Fetch user role from Firestore
    const profileSnap = await getDoc(doc(db, 'users', user.uid));
    const profile = profileSnap.exists() ? profileSnap.data() : {};

    return {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        role: profile.role || 'CITIZEN',
        ...profile,
    };
}

/**
 * Sign out
 */
export async function logoutUser() {
    await signOut(auth);
}

/**
 * Subscribe to auth state changes
 */
export function onAuthChange(callback) {
    return onAuthStateChanged(auth, async (user) => {
        if (user) {
            const profileSnap = await getDoc(doc(db, 'users', user.uid));
            const profile = profileSnap.exists() ? profileSnap.data() : {};
            callback({
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                role: profile.role || 'CITIZEN',
                ...profile,
            });
        } else {
            callback(null);
        }
    });
}

/**
 * Get user profile from Firestore
 */
export async function getUserProfile(uid) {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? { uid, ...snap.data() } : null;
}
