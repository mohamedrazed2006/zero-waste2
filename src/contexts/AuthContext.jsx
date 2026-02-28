import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

// Demo users for Phase 1 (no Firebase auth required)
const DEMO_USERS = {
    citizen: {
        uid: 'demo-citizen-001',
        displayName: 'Priya Murugan',
        email: 'priya@demo.com',
        role: 'citizen',
        wardId: 'ward-05',
        totalReports: 12,
    },
    worker: {
        uid: 'demo-worker-001',
        displayName: 'Karthik Selvam',
        email: 'karthik@demo.com',
        role: 'worker',
        wardId: 'ward-03',
        assignedCount: 5,
        resolvedCount: 47,
        score: 92,
    },
    admin: {
        uid: 'demo-admin-001',
        displayName: 'Meena Lakshmi',
        email: 'meena@admin.com',
        role: 'admin',
    },
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for saved demo session
        const savedRole = localStorage.getItem('zwm_demo_role');
        if (savedRole && DEMO_USERS[savedRole]) {
            setUser(DEMO_USERS[savedRole]);
        }
        setLoading(false);
    }, []);

    const loginAsDemo = (role) => {
        const demoUser = DEMO_USERS[role];
        if (demoUser) {
            setUser(demoUser);
            localStorage.setItem('zwm_demo_role', role);
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('zwm_demo_role');
    };

    const value = {
        user,
        loading,
        isAuthenticated: !!user,
        role: user?.role || null,
        loginAsDemo,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
