import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    // Initialize user from localStorage if available
    const [user, setUser] = useState(() => {
        try {
            const storedUser = localStorage.getItem('user');
            return storedUser ? JSON.parse(storedUser) : null;
        } catch (error) {
            console.error('Failed to parse user from localStorage', error);
            localStorage.removeItem('user');
            return null;
        }
    });
    const [loading, setLoading] = useState(false); // No need to be loading if we read sync from localStorage

    // Automatically verify and refresh the session from the backend on mount
    useEffect(() => {
        const verifySession = async () => {
            if (!user) return; // Only if we HAVE a local user but need to refresh it
            setLoading(true);
            try {
                const response = await api.get('/api/me');
                if (response.data.success && response.data.user) {
                    // Update local state with latest data from server
                    setUser(response.data.user);
                    localStorage.setItem('user', JSON.stringify(response.data.user));
                } else {
                    // Session might have expired on server
                    setUser(null);
                    localStorage.removeItem('user');
                }
            } catch (err) {
                console.error("Session verification failed", err);
                // If it's a 401, we should definitely clear the local user
                if (err.response?.status === 401) {
                    setUser(null);
                    localStorage.removeItem('user');
                }
            } finally {
                setLoading(false);
            }
        };

        verifySession();
    }, []);

    const login = async (email, password) => {
        const response = await api.post('/login/', { email, password });
        if (response.data.success) {
            setUser(response.data.user);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            return response.data;
        } else {
            throw new Error(response.data.message);
        }
    };

    const register = async (username, email, password, termsCheckbox) => {
        const response = await api.post('/register/', { username, email, password, termsCheckbox });
        if (response.data.success) {
            setUser(response.data.user);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            return response.data;
        } else {
            throw new Error(response.data.message);
        }
    };

    const logout = async () => {
        try {
            await api.get('/logout/');
            setUser(null);
            localStorage.removeItem('user');
        } catch (error) {
            console.error("Logout failed", error);
            // Force logout on client even if server fails
            setUser(null);
            localStorage.removeItem('user');
        }
    };

    const updateUser = (updates) => {
        setUser(prev => {
            if (!prev) return null;
            const updated = { ...prev, ...updates };
            localStorage.setItem('user', JSON.stringify(updated));
            return updated;
        });
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
