import React, { createContext, useContext, useEffect, useState } from 'react';
import { type User, onAuthStateChanged, signInWithEmailAndPassword, signInAnonymously } from 'firebase/auth';
import { auth } from '../firebase';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    signIn: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            if (currentUser) {
                // Optional: Check if currentUser.uid matches env var if strict enforcement is needed client-side
                const allowedUid = import.meta.env.VITE_FIREBASE_SINGLE_USER_UID;
                if (allowedUid && currentUser.uid !== allowedUid) {
                    console.error('Unauthorized user UID');
                    // potentially sign out or block access
                }
            }
            setUser(currentUser);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    const signIn = async () => {
        const email = import.meta.env.VITE_FIREBASE_SINGLE_USER_EMAIL;
        const password = import.meta.env.VITE_FIREBASE_SINGLE_USER_PASSWORD;

        if (email && password) {
            await signInWithEmailAndPassword(auth, email, password);
        } else {
            // Fallback to anonymous auth if no credentials provided (dev mode or simple setup)
            // In production for single user, you'd likely want a specific UID or email/pass.
            await signInAnonymously(auth);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, signIn }}>
            {children}
        </AuthContext.Provider>
    );
};
