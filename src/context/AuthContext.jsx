import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    // Initialize user from localStorage if available
    const [user, setUser] = useState(() => {
        const storedUser = localStorage.getItem('user');
        return storedUser ? JSON.parse(storedUser) : null;
    });
    const [loading, setLoading] = useState(false); // No need to be loading if we read sync from localStorage

    // Optional: We could still verify the session with the backend here in useEffect
    useEffect(() => {
        // Future enhancement: Verify cookie session with /api/me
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

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
