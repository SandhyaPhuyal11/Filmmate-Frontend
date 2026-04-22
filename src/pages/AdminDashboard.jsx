import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { 
    Chart as ChartJS, 
    CategoryScale, 
    LinearScale, 
    BarElement, 
    PointElement, 
    LineElement, 
    Title, 
    Tooltip, 
    Legend 
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const AdminDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showUserModal, setShowUserModal] = useState(false);
    const [userModalPage, setUserModalPage] = useState(1);
    const [userSearchQuery, setUserSearchQuery] = useState('');
    const [showActivityModal, setShowActivityModal] = useState(false);
    const [selectedActivityUser, setSelectedActivityUser] = useState(null);
    const [activityData, setActivityData] = useState(null);
    const [activityLoading, setActivityLoading] = useState(false);
    const [userModalFilter, setUserModalFilter] = useState('all'); // 'all' or 'blocked'
    const [showPointsModal, setShowPointsModal] = useState(false);
    const [pointsModalPage, setPointsModalPage] = useState(1);

    // Close all modals when clicking the Dashboard link in the navbar
    useEffect(() => {
        const handleAdminHomeClicked = () => {
            setShowUserModal(false);
            setShowActivityModal(false);
            setShowPointsModal(false);
        };
        
        // Listen for standard location changes or custom click events from Navbar
        window.addEventListener('adminHomeClicked', handleAdminHomeClicked);
        if (location.pathname === '/admin/dashboard') {
            handleAdminHomeClicked();
        }
        
        return () => window.removeEventListener('adminHomeClicked', handleAdminHomeClicked);
    }, [location]);

    // Reset pagination when search query changes
    useEffect(() => {
        setUserModalPage(1);
    }, [userSearchQuery]);

    const handleToggleBlock = async (user_id, is_blocked) => {
        const action = is_blocked ? 'unblock' : 'block';
        const confirmMsg = is_blocked ? "Do you want to active user?" : "Do you really want to inactive user?";
        
        if (!window.confirm(confirmMsg)) return;

        try {
            await api.post(`/admin/chat/${action}_user`, { user_id });
            fetchData();
            // Also refresh activity data if modal is open
            if (showActivityModal && selectedActivityUser?.user_id === user_id) {
                const res = await api.get(`/admin/api/user_activity/${user_id}`);
                setActivityData(res.data);
                // Also update the local state for the button label
                setSelectedActivityUser(prev => ({ ...prev, is_blocked: !is_blocked }));
            }
        } catch (err) {
            alert(`Failed to ${action} user`);
        }
    };

    const handleViewActivity = async (user) => {
        setSelectedActivityUser(user);
        setActivityLoading(true);
        setShowActivityModal(true);
        try {
            const res = await api.get(`/admin/api/user_activity/${user.user_id}`);
            setActivityData(res.data);
        } catch (err) {
            console.error("Error fetching user activity:", err);
            setActivityData(null);
        } finally {
            setActivityLoading(false);
        }
    };

    const fetchData = async () => {
        try {
            const res = await api.get('/admin/api/dashboard');
            setData(res.data);
        } catch (err) {
            navigate('/admin/login');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [location]); // Refresh data on every navigation/click (even redundant ones)

    const handleLogout = async () => {
        try { await api.post('/admin/api/logout'); } catch (_) { }
        navigate('/');
    };

    const handleBlockUnblock = async (user_id, isBlocked) => {
        try {
            const endpoint = isBlocked ? '/admin/chat/unblock_user' : '/admin/chat/block_user';
            await api.post(endpoint, { user_id });
            fetchData();
        } catch (err) {
            alert(err.response?.data?.error || 'Action failed');
        }
    };

    const handleApproveReview = async (review_id) => {
        try {
            await api.post('/admin/api/approve_review', { review_id });
            fetchData();
        } catch (err) {
            alert('Failed to approve review');
        }
    };

    const handleDeleteReview = async (review_id) => {
        if (!window.confirm('Delete this review?')) return;
        try {
            await api.post('/admin/api/delete_review', { review_id });
            fetchData();
        } catch (err) {
            alert('Failed to delete review');
        }
    };

    const handleApprovePoints = async (request_id) => {
        try {
            await api.post('/admin/api/approve_points', { request_id });
            fetchData();
        } catch (err) {
            alert('Failed to approve points');
        }
    };

    const handleRejectPoints = async (request_id) => {
        if (!window.confirm('Reject these points?')) return;
        try {
            await api.post('/admin/api/reject_points', { request_id });
            fetchData();
        } catch (err) {
            alert('Failed to reject points');
        }
    };

    const handleDeleteChatMessage = async (message_id) => {
        if (!window.confirm('Delete this chat message?')) return;
        try {
            await api.post('/admin/api/delete_chat_message', { message_id });
            fetchData();
        } catch (err) {
            alert('Failed to delete chat message');
        }
    };

    if (loading) return <div style={{ color: 'white', padding: '2rem' }}>Loading admin data…</div>;
    if (!data) return null;

    return (
        <main className="admin-dashboard-container" style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ background: '#e50914', color: 'white', fontSize: '0.7rem', fontWeight: '700', letterSpacing: '0.1em', padding: '3px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>Admin</span>
                    <h1 style={{ margin: 0 }}>Dashboard</h1>
                </div>
            </div>

            {/* Stats */}
            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2.5rem' }}>
                <div 
                    onClick={() => { 
                        setShowUserModal(true); 
                        setUserSearchQuery(''); 
                        setUserModalFilter('active'); 
                        setUserModalPage(1);
                    }}
                    style={{ 
                        backgroundColor: '#1f1f1f', padding: '1.5rem', borderRadius: '12px', flex: 1, 
                        border: '1px solid #333', cursor: 'pointer', transition: 'all 0.2s ease',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#2a2a2a';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.borderColor = '#2ecc71';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#1f1f1f';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.borderColor = '#333';
                    }}
                >
                    <p style={{ color: '#888', fontSize: '0.8rem', marginBottom: '4px', textTransform: 'uppercase' }}>Active Accounts</p>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>
                        {data.users.filter(u => !u.is_blocked).length}
                    </p>
                </div>

                <div 
                    onClick={() => {
                        // Open user modal filtered for blocked users
                        setShowUserModal(true);
                        setUserModalFilter('blocked');
                        setUserSearchQuery('');
                        setUserModalPage(1);
                    }}
                    style={{ 
                        backgroundColor: '#1f1f1f', padding: '1.5rem', borderRadius: '12px', flex: 1, 
                        border: '1px solid #e5091422', cursor: 'pointer', transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#2a2a2a';
                        e.currentTarget.style.borderColor = '#e50914';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#1f1f1f';
                        e.currentTarget.style.borderColor = '#e5091422';
                    }}
                >
                    <p style={{ color: '#e50914', fontSize: '0.8rem', marginBottom: '4px', textTransform: 'uppercase', fontWeight: 'bold' }}>Flagged Accounts</p>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#e50914' }}>
                        {data.users.filter(u => u.is_blocked).length}
                    </p>
                </div>

                <div 
                    onClick={() => {
                        setShowPointsModal(true);
                        setPointsModalPage(1);
                    }}
                    style={{ 
                        backgroundColor: '#1f1f1f', padding: '1.5rem', borderRadius: '12px', flex: 1, 
                        border: '1px solid #333', cursor: 'pointer', transition: 'all 0.2s ease',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#2a2a2a';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.borderColor = '#f1c40f';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#1f1f1f';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.borderColor = '#333';
                    }}
                >
                    <p style={{ color: '#888', fontSize: '0.8rem', marginBottom: '4px', textTransform: 'uppercase' }}>Points Approval</p>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#f1c40f' }}>
                        {data.pending_points.length}
                    </p>
                </div>

                <div 
                    onClick={() => { 
                        setShowUserModal(true); 
                        setUserSearchQuery(''); 
                        setUserModalFilter('points'); 
                        setUserModalPage(1);
                    }}
                    style={{ 
                        backgroundColor: '#1f1f1f', padding: '1.5rem', borderRadius: '12px', flex: 1, 
                        border: '1px solid #333', cursor: 'pointer', transition: 'all 0.2s ease',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#2a2a2a';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.borderColor = '#9b59b6';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#1f1f1f';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.borderColor = '#333';
                    }}
                >
                    <p style={{ color: '#888', fontSize: '0.8rem', marginBottom: '4px', textTransform: 'uppercase' }}>User Points</p>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#9b59b6' }}>
                        {data.users ? data.users.reduce((acc, curr) => acc + (curr.engagement_score || 0), 0) : 0}
                    </p>
                </div>
            </div>

            {/* Insights & Analytics */}
            <section style={{ marginBottom: '2.5rem' }}>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ color: '#e50914' }}>📊</span> Insights & Analytics
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        {/* Messages Trend Chart */}
                        <div style={{ backgroundColor: '#141414', padding: '1.5rem', borderRadius: '12px', border: '1px solid #222', minHeight: '300px' }}>
                            <h3 style={{ fontSize: '0.9rem', color: '#888', marginBottom: '1rem', textTransform: 'uppercase' }}>Messages Trend</h3>
                            <div style={{ height: '220px' }}>
                                <Line 
                                    data={{
                                        labels: (data.analytics?.daily_engagement?.labels || []).map(d => d.split('-').slice(1).join('/')),
                                        datasets: [{
                                            label: 'Messages',
                                            data: data.analytics?.daily_engagement?.chat || [],
                                            borderColor: '#e50914',
                                            backgroundColor: 'rgba(229, 9, 20, 0.1)',
                                            fill: true,
                                            tension: 0.4,
                                            pointRadius: 4,
                                            pointBackgroundColor: '#e50914'
                                        }]
                                    }}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: { legend: { display: false } },
                                        scales: {
                                            y: { beginAtZero: true, grid: { color: '#222' }, ticks: { color: '#666' } },
                                            x: { grid: { display: false }, ticks: { color: '#888', font: { size: 10 } } }
                                        }
                                    }}
                                />
                            </div>
                        </div>

                        {/* Reviews Trend Chart */}
                        <div style={{ backgroundColor: '#141414', padding: '1.5rem', borderRadius: '12px', border: '1px solid #222', minHeight: '300px' }}>
                            <h3 style={{ fontSize: '0.9rem', color: '#888', marginBottom: '1rem', textTransform: 'uppercase' }}>Reviews Trend</h3>
                            <div style={{ height: '220px' }}>
                                <Line 
                                    data={{
                                        labels: (data.analytics?.daily_engagement?.labels || []).map(d => d.split('-').slice(1).join('/')),
                                        datasets: [{
                                            label: 'Reviews',
                                            data: data.analytics?.daily_engagement?.reviews || [],
                                            borderColor: '#f1c40f',
                                            backgroundColor: 'rgba(241, 196, 15, 0.1)',
                                            fill: true,
                                            tension: 0.4,
                                            pointRadius: 4,
                                            pointBackgroundColor: '#f1c40f'
                                        }]
                                    }}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: { legend: { display: false } },
                                        scales: {
                                            y: { beginAtZero: true, grid: { color: '#222' }, ticks: { color: '#666' } },
                                            x: { grid: { display: false }, ticks: { color: '#888', font: { size: 10 } } }
                                        }
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Layout Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>

                {/* Left Column: Management Tables */}
                <div>
                    {/* Review Management */}

                    {/* Review Management (Archive of Approved Reviews) */}
                    <section style={{ backgroundColor: '#141414', padding: '1.5rem', borderRadius: '12px', border: '1px solid #222' }}>
                        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Review Management (Approved)</h2>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid #333', textAlign: 'left' }}>
                                        <th style={{ padding: '12px', color: '#888' }}>Movie / User</th>
                                        <th style={{ padding: '12px', color: '#888' }}>Review</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.reviews.filter(r => r.status === 'Approved').map((r, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid #222' }}>
                                            <td style={{ padding: '12px' }}>
                                                <div style={{ fontWeight: 'bold' }}>{r.movie_title}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#888' }}>by {r.username} • ⭐{r.rating}</div>
                                            </td>
                                            <td style={{ padding: '12px', maxWidth: '300px' }}>
                                                <div style={{ color: '#ccc', fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={r.review}>
                                                    "{r.review}"
                                                </div>
                                                <div style={{ fontSize: '0.7rem', color: r.status === 'Approved' ? '#2ecc71' : '#f39c12' }}>
                                                    {r.status || 'Pending'}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>

                {/* Right Column: Monitoring */}
                {/* Right Column: Monitoring */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Leaderboard: Top Reviewers */}
                    <section style={{ backgroundColor: '#141414', padding: '1.5rem', borderRadius: '12px', border: '1px solid #222' }}>
                        <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            🏆 Top Reviewers Leaderboard
                        </h2>
                        <div style={{ maxHeight: '300px', overflowY: 'auto', paddingRight: '5px' }}>
                            {data.top_reviewers && data.top_reviewers.length > 0 ? (
                                data.top_reviewers.map((tr, i) => (
                                    <div key={i} style={{ 
                                        display: 'flex', 
                                        justifyContent: 'space-between', 
                                        alignItems: 'center',
                                        padding: '10px 0', 
                                        borderBottom: '1px solid #222' 
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ 
                                                width: '24px', height: '24px', 
                                                borderRadius: '50%', 
                                                background: i === 0 ? 'linear-gradient(45deg, #ffd700, #ff8c00)' : i === 1 ? 'linear-gradient(45deg, #e0e0e0, #9e9e9e)' : i === 2 ? 'linear-gradient(45deg, #cd7f32, #8b4513)' : '#333',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontSize: '0.7rem', fontWeight: 'bold', color: i < 3 ? '#000' : '#888'
                                            }}>
                                                {i + 1}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: '600', fontSize: '0.9rem', color: '#fff' }}>{tr.username}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#888' }}>{tr.review_count} {tr.review_count === 1 ? 'Review' : 'Reviews'}</div>
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#666', marginBottom: '2px' }}>Score</div>
                                            <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#e50914' }}>{tr.engagement_score || 0}</div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={{ color: '#555', textAlign: 'center', marginTop: '1rem' }}>No data available</div>
                            )}
                        </div>
                    </section>

                    {/* Chat Monitor */}
                    <section style={{ backgroundColor: '#141414', padding: '1.5rem', borderRadius: '12px', border: '1px solid #222', height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                            View Community Chat
                            <button onClick={fetchData} style={{ background: 'transparent', border: 'none', color: '#e50914', cursor: 'pointer', fontSize: '0.8rem' }}>Refresh</button>
                        </h2>
                        <div style={{ flex: 1, overflowY: 'auto', maxHeight: '400px', paddingRight: '10px' }}>
                            {data.chat_history && data.chat_history.length > 0 ? (
                                data.chat_history.map((msg, i) => (
                                    <div key={i} style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #222' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                            <span style={{ fontWeight: 'bold', fontSize: '0.8rem', color: '#e50914' }}>{msg.username}</span>
                                            <span style={{ fontSize: '0.7rem', color: '#555' }}>
                                                {msg.timestamp.includes(' ') ? msg.timestamp.split(' ')[1] : msg.timestamp}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: '#ddd', wordBreak: 'break-word' }}>{msg.message}</div>
                                    </div>
                                ))
                            ) : (
                                <div style={{ color: '#555', textAlign: 'center', marginTop: '2rem' }}>No recent activity</div>
                            )}
                        </div>
                    </section>
                </div>

            </div>


            {/* User List Modal */}
            {showUserModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                    backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
                    zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '1rem'
                }}>
                    <div style={{
                        backgroundColor: '#141414', width: '100%', maxWidth: '950px',
                        maxHeight: '85vh', borderRadius: '16px', border: '1px solid #333',
                        display: 'flex', flexDirection: 'column', overflow: 'hidden',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.6)'
                    }}>
                        {/* Modal Header */}
                        <div style={{ padding: '1.5rem', borderBottom: '1px solid #222', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ margin: 0, fontSize: '1.4rem' }}>
                                {userModalFilter === 'blocked' ? 'Flagged Accounts' : userModalFilter === 'points' ? 'User Points Ranking' : 'Active Accounts'}
                            </h2>
                            <button 
                                onClick={() => { setShowUserModal(false); setUserSearchQuery(''); }}
                                style={{ background: 'transparent', border: 'none', color: '#888', fontSize: '1.5rem', cursor: 'pointer' }}
                            >
                                ✕
                            </button>
                        </div>
                        
                        {/* Search Bar */}
                        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #222', backgroundColor: '#181818' }}>
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                                <input 
                                    type="text"
                                    placeholder="search by user name or email .."
                                    value={userSearchQuery}
                                    onChange={(e) => setUserSearchQuery(e.target.value)}
                                    style={{
                                        flex: 1, padding: '10px 15px', borderRadius: '8px', 
                                        border: '1px solid #333', backgroundColor: '#000', 
                                        color: 'white', fontSize: '0.9rem', outline: 'none',
                                        transition: 'border-color 0.2s',
                                        width: '100%'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = '#e50914'}
                                    onBlur={(e) => e.target.style.borderColor = '#333'}
                                />
                                {userSearchQuery && (
                                    <button 
                                        onClick={() => setUserSearchQuery('')}
                                        style={{ position: 'absolute', right: '10px', background: 'transparent', border: 'none', color: '#555', cursor: 'pointer' }}
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                            <div style={{ marginTop: '8px', fontSize: '0.75rem', color: '#888', display: 'flex', justifyContent: 'space-between' }}>
                                <span>{(() => {
                                    const totalFiltered = (data.users || []).filter(u => 
                                        userModalFilter === 'blocked' ? u.is_blocked : !u.is_blocked
                                    ).length;
                                    return `${totalFiltered} Total ${userModalFilter === 'blocked' ? 'Flagged' : 'Active'} Users`;
                                })()}</span>
                                {userSearchQuery && <span style={{ color: '#e50914' }}>Found {(() => {
                                    const filtered = (data.users || []).filter(u => 
                                        (u.username || '').toLowerCase().includes(userSearchQuery.toLowerCase()) || 
                                        (u.email || '').toLowerCase().includes(userSearchQuery.toLowerCase())
                                    );
                                    return filtered.length;
                                })()} results</span>}
                            </div>
                        </div>

                        {/* Modal Body: User List */}
                        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
                            {(() => {
                                const filteredUsers = (data.users || []).filter(u => {
                                    let matchesFilter = true;
                                    if (userModalFilter === 'blocked') matchesFilter = u.is_blocked;
                                    if (userModalFilter === 'active' || userModalFilter === 'points') matchesFilter = !u.is_blocked;
                                    
                                    const matchesSearch = (u.username || '').toLowerCase().includes(userSearchQuery.toLowerCase()) || 
                                                         (u.email || '').toLowerCase().includes(userSearchQuery.toLowerCase());
                                    return matchesFilter && matchesSearch;
                                });
                                const sortedUsers = [...filteredUsers].sort((a, b) => {
                                    if (userModalFilter === 'points') {
                                        return (b.engagement_score || 0) - (a.engagement_score || 0);
                                    }
                                    return (a.username || '').toLowerCase().localeCompare((b.username || '').toLowerCase());
                                });
                                const itemsPerPage = 10;
                                const totalPages = Math.ceil(sortedUsers.length / itemsPerPage);
                                const displayedUsers = sortedUsers.slice((userModalPage - 1) * itemsPerPage, userModalPage * itemsPerPage);

                                return (
                                    <>
                                        {displayedUsers.map((u, i) => {
                                            const globalIndex = (userModalPage - 1) * itemsPerPage + i;
                                            const initial = u.username ? u.username.charAt(0).toUpperCase() : '?';
                                            const colors = [
                                                'linear-gradient(135deg, #e50914 0%, #a30b11 100%)',
                                                'linear-gradient(135deg, #3498db 0%, #2980b9 100%)',
                                                'linear-gradient(135deg, #2ecc71 0%, #27ae60 100%)',
                                                'linear-gradient(135deg, #f1c40f 0%, #f39c12 100%)',
                                                'linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%)'
                                            ];
                                            const bgColor = colors[globalIndex % colors.length];

                                            return (
                                                <div key={globalIndex} style={{ 
                                                    display: 'flex', alignItems: 'center', gap: '15px', 
                                                    padding: '12px', borderRadius: '10px', 
                                                    borderBottom: i === displayedUsers.length - 1 ? 'none' : '1px solid #222',
                                                    transition: 'background 0.2s'
                                                }}>
                                                    {/* Avatar Icon */}
                                                    <div style={{
                                                        width: '45px', height: '45px', borderRadius: '50%',
                                                        background: bgColor, display: 'flex', 
                                                        alignItems: 'center', justifyContent: 'center',
                                                        fontSize: '1.2rem', fontWeight: 'bold', color: 'white',
                                                        boxShadow: '0 4px 10px rgba(0,0,0,0.3)', flexShrink: 0
                                                    }}>
                                                        {initial}
                                                    </div>
                                                    
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ fontWeight: '600', fontSize: '1.05rem' }}>
                                                            {u.username}
                                                        </div>
                                                        <div style={{ color: '#888', fontSize: '0.85rem', marginTop: '4px' }}>
                                                            {u.email}
                                                        </div>
                                                    </div>
                                                    
                                                    {userModalFilter === 'points' && (
                                                        <div style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                            <span style={{ color: '#9b59b6' }}>
                                                                💎 {u.engagement_score || 0} Points
                                                            </span>
                                                            <span style={{ 
                                                                fontSize: '0.65rem', padding: '3px 8px', borderRadius: '6px',
                                                                background: u.is_blocked ? '#e5091422' : '#2ecc7122',
                                                                color: u.is_blocked ? '#e50914' : '#2ecc71',
                                                                border: `1px solid ${u.is_blocked ? '#e50914' : '#2ecc71'}`,
                                                                textTransform: 'uppercase', fontWeight: '800',
                                                                letterSpacing: '0.5px'
                                                            }}>
                                                                {u.is_blocked ? 'Blocked' : 'Active'}
                                                            </span>
                                                        </div>
                                                    )}
                                                    
                                                    {userModalFilter !== 'points' && (
                                                        <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                            <button 
                                                                style={{
                                                                    fontSize: '0.7rem', padding: '3px 8px', borderRadius: '4px',
                                                                    background: 'transparent', color: 'white',
                                                                    border: '1px solid #444', cursor: 'pointer',
                                                                    transition: 'border-color 0.2s', textTransform: 'uppercase'
                                                                }}
                                                                onMouseEnter={(e) => {
                                                                    e.currentTarget.style.borderColor = '#e50914';
                                                                    e.currentTarget.style.color = '#e50914';
                                                                }}
                                                                onMouseLeave={(e) => {
                                                                    e.currentTarget.style.borderColor = '#444';
                                                                    e.currentTarget.style.color = 'white';
                                                                }}
                                                                onClick={() => handleViewActivity(u)}
                                                            >
                                                                View Action
                                                            </button>
                                                            <span style={{ 
                                                                fontSize: '0.7rem', padding: '3px 8px', borderRadius: '4px',
                                                                background: u.is_blocked ? '#e5091422' : '#2ecc7122',
                                                                color: u.is_blocked ? '#e50914' : '#2ecc71',
                                                                border: `1px solid ${u.is_blocked ? '#e50914' : '#2ecc71'}`,
                                                                textTransform: 'uppercase', fontWeight: '700',
                                                                minWidth: '60px', textAlign: 'center'
                                                            }}>
                                                                {u.is_blocked ? 'Blocked' : 'Active'}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}

                                        {/* Pagination Controls */}
                                        {totalPages > 1 && (
                                            <div style={{ 
                                                display: 'flex', justifyContent: 'center', alignItems: 'center', 
                                                gap: '1.5rem', padding: '1.5rem 0', borderTop: '1px solid #222',
                                                marginTop: '1rem'
                                            }}>
                                                <button 
                                                    onClick={() => setUserModalPage(p => Math.max(1, p - 1))}
                                                    disabled={userModalPage === 1}
                                                    style={{
                                                        background: userModalPage === 1 ? '#222' : 'transparent',
                                                        border: '1px solid #333', color: userModalPage === 1 ? '#555' : 'white',
                                                        padding: '6px 12px', borderRadius: '4px', cursor: userModalPage === 1 ? 'not-allowed' : 'pointer'
                                                    }}
                                                >
                                                    Previous
                                                </button>
                                                <span style={{ fontSize: '0.9rem', color: '#888' }}>
                                                    Page <span style={{ color: 'white', fontWeight: 'bold' }}>{userModalPage}</span> of {totalPages}
                                                </span>
                                                <button 
                                                    onClick={() => setUserModalPage(p => Math.min(totalPages, p + 1))}
                                                    disabled={userModalPage === totalPages}
                                                    style={{
                                                        background: userModalPage === totalPages ? '#222' : 'transparent',
                                                        border: '1px solid #333', color: userModalPage === totalPages ? '#555' : 'white',
                                                        padding: '6px 12px', borderRadius: '4px', cursor: userModalPage === totalPages ? 'not-allowed' : 'pointer'
                                                    }}
                                                >
                                                    Next
                                                </button>
                                            </div>
                                        )}
                                    </>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}
            {/* Activity Detail Modal */}
            {showActivityModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                    backgroundColor: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(10px)',
                    zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '1rem'
                }}>
                    <div style={{
                        backgroundColor: '#141414', width: '100%', maxWidth: '800px',
                        height: '90vh', borderRadius: '16px', border: '1px solid #333',
                        display: 'flex', flexDirection: 'column', overflow: 'hidden',
                        boxShadow: '0 25px 50px rgba(0,0,0,0.8)'
                    }}>
                        {/* Header */}
                        <div style={{ padding: '1.5rem', borderBottom: '1px solid #222', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '1.4rem' }}>User Activity Detail</h2>
                                <p style={{ margin: '4px 0 0 0', color: '#888', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    Activity for: <span style={{ color: '#e50914', fontWeight: 'bold' }}>{selectedActivityUser?.username}</span>
                                    {selectedActivityUser?.is_blocked ? (
                                        <span style={{ 
                                            fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px',
                                            backgroundColor: '#e5091422', color: '#e50914', 
                                            border: '1px solid #e50914', fontWeight: 'bold', textTransform: 'uppercase'
                                        }}>
                                            Blocked (Permanent)
                                        </span>
                                    ) : (
                                        <button
                                            onClick={() => handleToggleBlock(selectedActivityUser?.user_id, false)}
                                            style={{
                                                fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px',
                                                backgroundColor: '#e50914',
                                                color: 'white', border: 'none', cursor: 'pointer',
                                                textTransform: 'uppercase', fontWeight: 'bold'
                                            }}
                                        >
                                            Flag Account (Inactive)
                                        </button>
                                    )}
                                </p>
                            </div>
                            <button 
                                onClick={() => { setShowActivityModal(false); setActivityData(null); }}
                                style={{ background: 'transparent', border: 'none', color: '#888', fontSize: '1.5rem', cursor: 'pointer' }}
                            >
                                ✕
                            </button>
                        </div>

                        {/* Content Area */}
                        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            {activityLoading ? (
                                <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: '#888' }}>Loading customer activity...</div>
                            ) : activityData ? (
                                <>
                                    {/* Section 1: Ratings & Reviews */}
                                    <section>
                                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ color: '#e50914' }}>★</span> Ratings & Reviews
                                        </h3>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            {activityData.reviews?.length > 0 ? activityData.reviews.map((r, i) => (
                                                <div key={i} style={{ backgroundColor: '#1f1f1f', padding: '1rem', borderRadius: '8px', border: '1px solid #333' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                        <span style={{ fontWeight: 'bold', color: '#e50914' }}>{r.movie_name}</span>
                                                        <span style={{ color: '#f1c40f' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</span>
                                                    </div>
                                                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#ccc' }}>{r.review_text || "No review text provided."}</p>
                                                    <div style={{ fontSize: '0.7rem', color: '#666', marginTop: '6px' }}>{r.timestamp}</div>
                                                </div>
                                            )) : (
                                                <div style={{ color: '#555', fontStyle: 'italic', padding: '10px' }}>No reviews found for this user.</div>
                                            )}
                                        </div>
                                    </section>

                                    {/* Section 2: Chat Interactions */}
                                    <section>
                                        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ color: '#e50914' }}>💬</span> Chat Interactions
                                        </h3>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                            {/* AI Chat History */}
                                            <div>
                                                <h4 style={{ fontSize: '0.85rem', color: '#888', marginBottom: '10px', textTransform: 'uppercase' }}>AI Chatbot Prompts</h4>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto', paddingRight: '5px' }}>
                                                    {activityData.ai_chats?.length > 0 ? activityData.ai_chats.map((c, i) => (
                                                        <div key={i} style={{ backgroundColor: '#000', padding: '10px', borderRadius: '8px', borderLeft: '3px solid #e50914', fontSize: '0.85rem' }}>
                                                            {c.content}
                                                            <div style={{ fontSize: '0.6rem', color: '#555', marginTop: '4px' }}>{c.timestamp}</div>
                                                        </div>
                                                    )) : (
                                                        <div style={{ color: '#555', fontSize: '0.8rem' }}>No AI chat activity.</div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Public Community Chat */}
                                            <div>
                                                <h4 style={{ fontSize: '0.85rem', color: '#888', marginBottom: '10px', textTransform: 'uppercase' }}>Community Chat</h4>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto', paddingRight: '5px' }}>
                                                    {activityData.public_chats?.length > 0 ? activityData.public_chats.map((c, i) => (
                                                        <div key={i} style={{ backgroundColor: '#1a1a1a', padding: '10px', borderRadius: '8px', borderLeft: '3px solid #3498db', fontSize: '0.85rem' }}>
                                                            {c.message}
                                                            <div style={{ fontSize: '0.6rem', color: '#555', marginTop: '4px' }}>{c.timestamp}</div>
                                                        </div>
                                                    )) : (
                                                        <div style={{ color: '#555', fontSize: '0.8rem' }}>No public chat messages.</div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </section>
                                </>
                            ) : (
                                <div style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>Failed to load activity data.</div>
                            )}
                        </div>
                    </div>
                </div>
            )}
            {/* Points Approval Modal */}
            {showPointsModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                    backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
                    zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '1rem'
                }}>
                    <div style={{
                        backgroundColor: '#141414', width: '100%', maxWidth: '950px',
                        maxHeight: '85vh', borderRadius: '16px', border: '1px solid #333',
                        display: 'flex', flexDirection: 'column', overflow: 'hidden',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.6)'
                    }}>
                        {/* Modal Header */}
                        <div style={{ padding: '1.5rem', borderBottom: '1px solid #222', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '1.4rem' }}>Points Approval Required</h2>
                                <p style={{ margin: '4px 0 0 0', color: '#888', fontSize: '0.8rem' }}>{data.pending_points?.length || 0} requests waiting for approval</p>
                            </div>
                            <button 
                                onClick={() => setShowPointsModal(false)}
                                style={{ background: 'transparent', border: 'none', color: '#888', fontSize: '1.5rem', cursor: 'pointer' }}
                            >
                                ✕
                            </button>
                        </div>
                        
                        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
                            {(() => {
                                const pointsPerPage = 6;
                                const totalPages = Math.ceil((data.pending_points || []).length / pointsPerPage);
                                const displayedPoints = (data.pending_points || []).slice((pointsModalPage - 1) * pointsPerPage, pointsModalPage * pointsPerPage);

                                return (
                                    <>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                            <thead>
                                                <tr style={{ borderBottom: '1px solid #333', textAlign: 'left', color: '#888' }}>
                                                    <th style={{ padding: '12px' }}>User / Action</th>
                                                    <th style={{ padding: '12px' }}>Details</th>
                                                    <th style={{ padding: '12px' }}>Points</th>
                                                    <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {displayedPoints.length > 0 ? (
                                                    displayedPoints.map((p) => (
                                                        <tr key={p._id} style={{ borderBottom: '1px solid #222' }}>
                                                            <td style={{ padding: '12px' }}>
                                                                <div style={{ fontWeight: '600', color: '#fff' }}>{p.username}</div>
                                                                <div style={{ fontSize: '0.75rem', color: '#e50914', textTransform: 'uppercase', fontWeight: 'bold' }}>{p.action_type || 'Activity'}</div>
                                                            </td>
                                                            <td style={{ padding: '12px' }}>
                                                                <div style={{ color: '#ccc' }}>{p.details || 'Point request'}</div>
                                                                <div style={{ fontSize: '0.75rem', color: '#555' }}>{p.timestamp ? new Date(p.timestamp).toLocaleString() : ''}</div>
                                                            </td>
                                                            <td style={{ padding: '12px' }}>
                                                                <span style={{ color: '#2ecc71', fontWeight: 'bold', fontSize: '1rem' }}>+{p.points}</span>
                                                            </td>
                                                            <td style={{ padding: '12px', textAlign: 'right' }}>
                                                                <button
                                                                    onClick={async () => {
                                                                        await handleApprovePoints(p._id);
                                                                        // Adjust page if it becomes empty
                                                                        if (displayedPoints.length === 1 && pointsModalPage > 1) {
                                                                            setPointsModalPage(p => p - 1);
                                                                        }
                                                                        fetchData();
                                                                    }}
                                                                    style={{ 
                                                                        padding: '6px 16px', borderRadius: '4px', border: 'none', 
                                                                        backgroundColor: '#2ecc71', color: 'white', 
                                                                        cursor: 'pointer', fontSize: '0.75rem', fontWeight: 'bold'
                                                                    }}
                                                                >
                                                                    ACCEPT
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: '#555' }}>
                                                            All items approved!
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>

                                        {/* Points Pagination Controls */}
                                        {totalPages > 1 && (
                                            <div style={{ 
                                                display: 'flex', justifyContent: 'center', alignItems: 'center', 
                                                gap: '1.5rem', padding: '1.5rem 0', borderTop: '1px solid #222',
                                                marginTop: '1rem'
                                            }}>
                                                <button 
                                                    onClick={() => setPointsModalPage(p => Math.max(1, p - 1))}
                                                    disabled={pointsModalPage === 1}
                                                    style={{
                                                        background: pointsModalPage === 1 ? '#1a1a1a' : 'transparent',
                                                        border: '1px solid #333', color: pointsModalPage === 1 ? '#444' : 'white',
                                                        padding: '6px 16px', borderRadius: '4px', cursor: pointsModalPage === 1 ? 'not-allowed' : 'pointer',
                                                        fontSize: '0.8rem'
                                                    }}
                                                >
                                                    Previous
                                                </button>
                                                <span style={{ fontSize: '0.85rem', color: '#888' }}>
                                                    Page <span style={{ color: 'white', fontWeight: 'bold' }}>{pointsModalPage}</span> of {totalPages}
                                                </span>
                                                <button 
                                                    onClick={() => setPointsModalPage(p => Math.min(totalPages, p + 1))}
                                                    disabled={pointsModalPage === totalPages}
                                                    style={{
                                                        background: pointsModalPage === totalPages ? '#1a1a1a' : 'transparent',
                                                        border: '1px solid #333', color: pointsModalPage === totalPages ? '#444' : 'white',
                                                        padding: '6px 16px', borderRadius: '4px', cursor: pointsModalPage === totalPages ? 'not-allowed' : 'pointer',
                                                        fontSize: '0.8rem'
                                                    }}
                                                >
                                                    Next
                                                </button>
                                            </div>
                                        )}
                                    </>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
};

export default AdminDashboard;
