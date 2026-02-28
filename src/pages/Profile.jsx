import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
            return;
        }

        if (user) {
            const fetchProfile = async () => {
                try {
                    const res = await api.get('/profile'); // Endpoint in auth.py
                    setProfileData(res.data);
                } catch (error) {
                    console.error("Error fetching profile", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchProfile();
        }
    }, [user, authLoading, navigate]);

    if (loading) {
        return (
            <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
                <h1 style={{ marginBottom: '2rem' }}>Profile</h1>
                <div style={{ backgroundColor: '#222', padding: '1.5rem', borderRadius: '10px', marginBottom: '2rem' }}>
                    <div className="skeleton-text" style={{ width: '30%', height: '24px', marginBottom: '1rem' }}></div>
                    <div className="skeleton-text" style={{ width: '50%', marginBottom: '10px' }}></div>
                    <div className="skeleton-text" style={{ width: '60%', marginBottom: '10px' }}></div>
                </div>
                <div style={{ backgroundColor: '#222', padding: '1.5rem', borderRadius: '10px' }}>
                    <div className="skeleton-text" style={{ width: '40%', height: '24px', marginBottom: '1rem' }}></div>
                    <div className="skeleton-text" style={{ width: '100%', marginBottom: '10px' }}></div>
                    <div className="skeleton-text" style={{ width: '100%', marginBottom: '10px' }}></div>
                    <div className="skeleton-text" style={{ width: '100%', marginBottom: '10px' }}></div>
                </div>
            </div>
        );
    }
    if (!profileData) return null;

    const { user_info, search_history } = profileData;

    return (
        <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '2rem' }}>Profile</h1>

            <div style={{ backgroundColor: '#222', padding: '1.5rem', borderRadius: '10px', marginBottom: '2rem' }}>
                <h3 style={{ borderBottom: '1px solid #444', paddingBottom: '10px', marginBottom: '1rem' }}>User Info</h3>
                <p><strong>Username:</strong> {user_info.username}</p>
                <p><strong>Email:</strong> {user_info.email}</p>
                {/* Add edit functionality here later */}
            </div>

            <div style={{ backgroundColor: '#222', padding: '1.5rem', borderRadius: '10px' }}>
                <h3 style={{ borderBottom: '1px solid #444', paddingBottom: '10px', marginBottom: '1rem' }}>Recent Search History</h3>
                {search_history && search_history.length > 0 ? (
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {search_history.map((item, index) => (
                            <li key={index} style={{ padding: '8px 0', borderBottom: '1px solid #333' }}>
                                {item}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p>No search history yet.</p>
                )}
            </div>
        </div>
    );
};

export default Profile;
