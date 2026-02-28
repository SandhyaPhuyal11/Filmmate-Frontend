import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get('/admin/api/dashboard');
                setData(res.data);
            } catch (err) {
                // Interceptor converts 401 → Error('Unauthorized access')
                navigate('/admin/login');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [navigate]);

    const handleLogout = async () => {
        try { await api.post('/admin/api/logout'); } catch (_) { }
        navigate('/admin/login');
    };

    if (loading) return <div style={{ color: 'white', padding: '2rem' }}>Loading admin data…</div>;
    if (!data) return null;

    return (
        <div style={{ padding: '2rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ background: '#e50914', color: 'white', fontSize: '0.7rem', fontWeight: '700', letterSpacing: '0.1em', padding: '3px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>Admin</span>
                    <h1 style={{ margin: 0 }}>Dashboard</h1>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <Link to="/admin/analytics" className="btn btn-outline" style={{ fontSize: '0.9rem' }}>Analytics</Link>
                    <button onClick={handleLogout} className="btn btn-primary" style={{ fontSize: '0.9rem' }}>Logout</button>
                </div>
            </div>

            {/* Stats */}
            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2.5rem' }}>
                <div style={{ backgroundColor: '#1f1f1f', padding: '2rem', borderRadius: '12px', flex: 1, border: '1px solid #333' }}>
                    <p style={{ color: '#888', fontSize: '0.85rem', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Users</p>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: '#fff' }}>{data.users.length}</p>
                </div>
                <div style={{ backgroundColor: '#1f1f1f', padding: '2rem', borderRadius: '12px', flex: 1, border: '1px solid #333' }}>
                    <p style={{ color: '#888', fontSize: '0.85rem', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Reviews</p>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: '#fff' }}>{data.reviews.length}</p>
                </div>
                <div style={{ backgroundColor: '#1f1f1f', padding: '2rem', borderRadius: '12px', flex: 1, border: '1px solid #333' }}>
                    <p style={{ color: '#888', fontSize: '0.85rem', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Deletion Requests</p>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: '#e50914' }}>{data.deletion_requests.length}</p>
                </div>
            </div>

            {/* Users Table */}
            <section style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ borderLeft: '4px solid #e50914', paddingLeft: '12px', marginBottom: '1rem' }}>Registered Users</h2>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid #333' }}>
                            <th style={{ textAlign: 'left', padding: '10px 12px', color: '#888' }}>ID</th>
                            <th style={{ textAlign: 'left', padding: '10px 12px', color: '#888' }}>Username</th>
                            <th style={{ textAlign: 'left', padding: '10px 12px', color: '#888' }}>Email</th>
                            <th style={{ textAlign: 'right', padding: '10px 12px', color: '#888' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.users.map((u) => (
                            <tr key={u.user_id} style={{ borderBottom: '1px solid #222' }}>
                                <td style={{ padding: '10px 12px', color: '#888' }}>{u.user_id}</td>
                                <td style={{ padding: '10px 12px' }}>{u.username}</td>
                                <td style={{ padding: '10px 12px', color: '#aaa' }}>{u.email}</td>
                                <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                                    <button
                                        onClick={async () => {
                                            if (!window.confirm(`Delete user "${u.username}"? This cannot be undone.`)) return;
                                            try {
                                                await api.post('/admin/api/delete_user', { user_id: u.user_id });
                                                setData(prev => ({ ...prev, users: prev.users.filter(x => x.user_id !== u.user_id) }));
                                            } catch (err) {
                                                alert(err.message || 'Failed to delete user');
                                            }
                                        }}
                                        style={{
                                            background: 'transparent',
                                            border: '1px solid #e50914',
                                            color: '#e50914',
                                            padding: '4px 12px',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            fontSize: '0.8rem',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={e => { e.target.style.background = '#e50914'; e.target.style.color = '#fff'; }}
                                        onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = '#e50914'; }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            {/* Deletion Requests */}
            {data.deletion_requests.length > 0 && (
                <section>
                    <h2 style={{ borderLeft: '4px solid #e50914', paddingLeft: '12px', marginBottom: '1rem' }}>Deletion Requests</h2>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #333' }}>
                                <th style={{ textAlign: 'left', padding: '10px 12px', color: '#888' }}>Username</th>
                                <th style={{ textAlign: 'left', padding: '10px 12px', color: '#888' }}>Email</th>
                                <th style={{ textAlign: 'left', padding: '10px 12px', color: '#888' }}>Requested At</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.deletion_requests.map((r, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid #222' }}>
                                    <td style={{ padding: '10px 12px' }}>{r.username}</td>
                                    <td style={{ padding: '10px 12px', color: '#aaa' }}>{r.email}</td>
                                    <td style={{ padding: '10px 12px', color: '#888', fontSize: '0.85rem' }}>
                                        {r.timestamp ? new Date(r.timestamp).toLocaleString() : '—'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            )}
        </div>
    );
};

export default AdminDashboard;
