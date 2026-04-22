import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash, FaEdit, FaUserCircle, FaCog, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const Profile = () => {
    const { user, logout, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);

    // Edit states
    const [editMode, setEditMode] = useState(null);
    const [formValues, setFormValues] = useState({
        new_username: '',
        new_email: '',
        old_password: '',
        new_password: '',
        confirm_password: '',
        password: '',
    });
    const [showPassword, setShowPassword] = useState({
        password: false,
        old_password: false,
        new_password: false,
        confirm_password: false,
    });
    const [actionLoading, setActionLoading] = useState(false);
    const [actionError, setActionError] = useState('');
    const [actionSuccess, setActionSuccess] = useState('');

    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
            return;
        }

        if (user) {
            const fetchProfile = async () => {
                try {
                    const res = await api.get('/profile');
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

    const handleInputChange = (e) => {
        setFormValues({ ...formValues, [e.target.name]: e.target.value });
    };

    const resetForm = () => {
        setEditMode(null);
        setFormValues({
            new_username: '',
            new_email: '',
            old_password: '',
            new_password: '',
            confirm_password: '',
            password: '',
        });
        setShowPassword({
            password: false,
            old_password: false,
            new_password: false,
            confirm_password: false,
        });
        setActionError('');
        setActionSuccess('');
    };

    const togglePasswordVisibility = (field) => {
        setShowPassword(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const renderPasswordInput = (name, placeholder) => (
        <div style={{ position: 'relative' }}>
            <input
                type={showPassword[name] ? "text" : "password"}
                name={name}
                placeholder={placeholder}
                required
                value={formValues[name]}
                onChange={handleInputChange}
                className="form-input"
                style={{ width: '100%', padding: '10px 48px 10px 10px', borderRadius: '4px', border: '1px solid #444', backgroundColor: '#222', color: '#fff', margin: 0 }}
            />
            <div
                onClick={() => togglePasswordVisibility(name)}
                style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    cursor: 'pointer',
                    color: '#b3b3b3',
                    transition: 'color 0.2s',
                    display: 'flex',
                    alignItems: 'center'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#b3b3b3'}
            >
                {showPassword[name] ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
            </div>
        </div>
    );

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        setActionError('');
        setActionSuccess('');

        try {
            if (editMode === 'username') {
                const res = await api.post('/change_username', {
                    new_username: formValues.new_username,
                    password: formValues.password,
                });
                setActionSuccess(res.data.message);
                setProfileData({
                    ...profileData,
                    user_info: { ...profileData.user_info, username: formValues.new_username },
                });
            } else if (editMode === 'email') {
                const res = await api.post('/change_email', {
                    new_email: formValues.new_email,
                    password: formValues.password,
                });
                setActionSuccess(res.data.message);
                setProfileData({
                    ...profileData,
                    user_info: { ...profileData.user_info, email: formValues.new_email },
                });
            } else if (editMode === 'password') {
                const res = await api.post('/change_password', {
                    old_password: formValues.old_password,
                    new_password: formValues.new_password,
                    confirm_password: formValues.confirm_password,
                });
                setActionSuccess(res.data.message);
            }

            setTimeout(async () => {
                resetForm();
                await logout();
                navigate('/login');
            }, 1500);
        } catch (err) {
            setActionError(err.response?.data?.message || err.message || 'An error occurred.');
        } finally {
            setActionLoading(false);
        }
    };



    if (loading) {
        return (
            <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', paddingTop: '100px' }}>
                <div style={{ backgroundColor: '#222', padding: '1.5rem', borderRadius: '10px', marginBottom: '2rem' }}>
                    <div className="skeleton-text" style={{ width: '30%', height: '24px', marginBottom: '1rem' }}></div>
                    <div className="skeleton-text" style={{ width: '50%', marginBottom: '10px' }}></div>
                    <div className="skeleton-text" style={{ width: '60%', marginBottom: '10px' }}></div>
                </div>
            </div>
        );
    }
    if (!profileData) return null;

    const { user_info } = profileData;
    const initial = user_info.username ? user_info.username.charAt(0).toUpperCase() : '?';

    return (
        <div style={{ padding: '2rem', maxWidth: '860px', margin: '0 auto', paddingTop: '80px', minHeight: '100vh' }}>
            
            {/* Header / Avatar Box */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', backgroundColor: '#181818', padding: '30px', borderRadius: '16px', boxShadow: '0 8px 30px rgba(0,0,0,0.5)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{
                        width: '90px', 
                        height: '90px', 
                        borderRadius: '50%', 
                        background: 'linear-gradient(135deg, #e50914 0%, #83050b 100%)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        fontSize: '3rem',
                        fontWeight: '800',
                        color: 'white',
                        boxShadow: '0 4px 15px rgba(229, 9, 20, 0.4)'
                    }}>
                        {initial}
                    </div>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <h1 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 'bold' }}>{user_info.username}</h1>
                            
                            {/* Elite Ranking Badges */}
                            {user_info.rank_badge && (
                                <div 
                                    title={`Rank ${user_info.rank_badge}`} 
                                    style={{ 
                                        background: user_info.rank_badge === '1' ? 'linear-gradient(135deg, #ffd700 0%, #b8860b 100%)' : 
                                                    user_info.rank_badge === '2' ? 'linear-gradient(135deg, #c0c0c0 0%, #708090 100%)' :
                                                    'linear-gradient(135deg, #cd7f32 0%, #8b4513 100%)', 
                                        color: '#000', 
                                        width: '32px', 
                                        height: '32px', 
                                        borderRadius: '50%', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center', 
                                        fontWeight: 'bold', 
                                        fontSize: '1.1rem', 
                                        boxShadow: '0 0 15px rgba(255, 255, 255, 0.2)' 
                                    }}
                                >
                                    {user_info.rank_badge}
                                </div>
                            )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '5px' }}>
                            <p style={{ margin: 0, color: '#b3b3b3', fontSize: '1.1rem' }}>Global Rank: <span style={{ color: '#fff', fontWeight: 'bold' }}>#{user_info.global_rank || 'N/A'}</span></p>
                            <span style={{ color: '#444' }}>•</span>
                            <p style={{ margin: 0, color: '#b3b3b3', fontSize: '1rem' }}>Active Filmmate Member</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Body */}
            <div style={{ display: 'grid', gridTemplateColumns: 'revert', gap: '2rem' }}>
                
                {/* Details Card */}
                <div style={{ backgroundColor: '#181818', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
                    <h3 style={{ borderBottom: '1px solid #333', paddingBottom: '15px', marginBottom: '20px', fontSize: '1.4rem', display: 'flex', justifyContent: 'space-between' }}>
                        Profile Information
                    </h3>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {/* Username Row */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0f0f0f', padding: '15px 20px', borderRadius: '8px' }}>
                            <div>
                                <span style={{ color: '#888', display: 'block', fontSize: '0.85rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>Username</span>
                                <span style={{ fontSize: '1.2rem', fontWeight: '500' }}>{user_info.username}</span>
                            </div>
                            <button className="btn btn-outline" style={{ padding: '8px 16px', borderRadius: '20px', border: '1px solid #555', color: '#fff' }} onClick={() => { resetForm(); setEditMode('username'); }}>
                                <FaEdit style={{ marginRight: '6px' }} /> Edit
                            </button>
                        </div>

                        {/* Email Row */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0f0f0f', padding: '15px 20px', borderRadius: '8px' }}>
                            <div>
                                <span style={{ color: '#888', display: 'block', fontSize: '0.85rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>Email Address</span>
                                <span style={{ fontSize: '1.2rem', fontWeight: '500' }}>{user_info.email}</span>
                            </div>
                            <button className="btn btn-outline" style={{ padding: '8px 16px', borderRadius: '20px', border: '1px solid #555', color: '#fff' }} onClick={() => { resetForm(); setEditMode('email'); }}>
                                <FaEdit style={{ marginRight: '6px' }} /> Edit
                            </button>
                        </div>

                        {/* Engagement Score Row */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 20px', borderRadius: '8px', background: 'linear-gradient(90deg, rgba(229,9,20,0.1) 0%, rgba(24,24,24,1) 100%)', borderLeft: '4px solid #e50914' }}>
                            <div>
                                <span style={{ color: '#fff', display: 'block', fontSize: '1.1rem', fontWeight: 'bold' }}>Engagement Score</span>
                                <span style={{ color: '#aaa', fontSize: '0.9rem' }}>Activity and contributions measured seamlessly.</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '1.6rem' }}>⭐️</span>
                                <span style={{ fontSize: '2rem', fontWeight: '900', color: '#e50914' }}>{user_info.engagement_score || 0}</span>
                            </div>
                        </div>
                    </div>

                    {/* Edit Form Dropdown */}
                    {editMode && (
                        <div style={{ marginTop: '2rem', padding: '2rem', backgroundColor: '#0a0a0a', borderRadius: '12px', border: '1px solid #333' }}>
                            <h4 style={{ marginBottom: '1.5rem', textTransform: 'capitalize', fontSize: '1.2rem', color: '#fff' }}>
                                {editMode === 'password' ? 'Change Password' : `Edit ${editMode}`}
                            </h4>
                            
                            {actionError && <div className="alert alert-danger" style={{ marginBottom: '1.5rem', color: '#ffb4b4', backgroundColor: '#3a0000', padding: '12px', borderRadius: '6px', border: '1px solid #ff4d4d' }}>{actionError}</div>}
                            {actionSuccess && <div className="alert alert-success" style={{ marginBottom: '1.5rem', color: '#bfffa6', backgroundColor: '#002a06', padding: '12px', borderRadius: '6px', border: '1px solid #28a745' }}>{actionSuccess}</div>}

                            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {editMode === 'username' && (
                                    <input type="text" name="new_username" placeholder="New Username" required value={formValues.new_username} onChange={handleInputChange} className="form-input" style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#222', color: '#fff' }} />
                                )}
                                {editMode === 'email' && (
                                    <input type="email" name="new_email" placeholder="New Email Address" required value={formValues.new_email} onChange={handleInputChange} className="form-input" style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#222', color: '#fff' }} />
                                )}
                                {editMode === 'password' && (
                                    <>
                                        {renderPasswordInput("old_password", "Current Password")}
                                        {renderPasswordInput("new_password", "New Password")}
                                        {renderPasswordInput("confirm_password", "Confirm New Password")}
                                    </>
                                )}
                                {(editMode === 'username' || editMode === 'email') && (
                                    renderPasswordInput("password", "Current Password (to verify)")
                                )}
                                <div style={{ display: 'flex', gap: '15px', marginTop: '15px' }}>
                                    <button type="submit" className="btn btn-primary" disabled={actionLoading} style={{ flex: 1, padding: '14px', borderRadius: '8px' }}>
                                        {actionLoading ? 'Saving...' : 'Save Changes'}
                                    </button>
                                    <button type="button" className="btn btn-outline" onClick={resetForm} style={{ flex: 1, padding: '14px', borderRadius: '8px' }}>Cancel</button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>

                {/* Advanced Account Controls */}
                    <button className="btn btn-primary" style={{ padding: '12px 30px', borderRadius: '30px' }} onClick={() => { resetForm(); setEditMode('password'); }}>Change Password</button>


            </div>
        </div>
    );
};

export default Profile;
