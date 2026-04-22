import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FaUserCircle, FaTrophy, FaMedal } from 'react-icons/fa';

const Leaderboard = () => {
    const { user: currentUser } = useAuth();
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 10;

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const res = await api.get('/api/leaderboard');
                if (res.data.success) {
                    setLeaderboard(res.data.leaderboard);
                }
            } catch (error) {
                console.error("Error fetching leaderboard", error);
            } finally {
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, []);

    const getRankColor = (rank) => {
        if (rank === 1) return 'linear-gradient(135deg, #ffd700 0%, #b8860b 100%)'; // Gold
        if (rank === 2) return 'linear-gradient(135deg, #c0c0c0 0%, #708090 100%)'; // Silver
        if (rank === 3) return 'linear-gradient(135deg, #cd7f32 0%, #8b4513 100%)'; // Bronze
        return '#2a2a2a';
    };

    if (loading) {
        return (
            <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', paddingTop: '100px', textAlign: 'center' }}>
                <h2 style={{ color: '#fff', marginBottom: '2rem' }}>Loading Leaderboard...</h2>
                <div className="skeleton-text" style={{ width: '100%', height: '50px', marginBottom: '10px' }}></div>
                <div className="skeleton-text" style={{ width: '100%', height: '50px', marginBottom: '10px' }}></div>
                <div className="skeleton-text" style={{ width: '100%', height: '50px', marginBottom: '10px' }}></div>
            </div>
        );
    }

    // Pagination logic
    const totalPages = Math.ceil(leaderboard.length / ITEMS_PER_PAGE);
    const currentUsers = leaderboard.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    return (
        <div style={{ 
            padding: '2rem', 
            maxWidth: '900px', 
            margin: '0 auto', 
            paddingTop: '100px', 
            minHeight: '100vh',
            color: '#fff'
        }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '0.5rem', background: 'linear-gradient(to right, #fff, #888)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Hall of Fame
                </h1>
                <p style={{ color: '#aaa', fontSize: '1.2rem' }}>Celebrating our top movie critics and enthusiasts</p>
            </div>

            <div style={{ backgroundColor: '#181818', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
                <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #333', display: 'grid', gridTemplateColumns: '60px 1fr 150px', fontWeight: 'bold', color: '#888', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.9rem' }}>
                    <span>Rank</span>
                    <span>User</span>
                    <span style={{ textAlign: 'right' }}>Score</span>
                </div>

                {currentUsers.length > 0 ? (
                    currentUsers.map((user, index) => {
                        const actualRank = (currentPage - 1) * ITEMS_PER_PAGE + index + 1;
                        return (
                            <div 
                                key={user.user_id} 
                                style={{ 
                                    padding: '1.2rem 2rem', 
                                    borderBottom: index === currentUsers.length - 1 ? 'none' : '1px solid #222',
                                    display: 'grid', 
                                    gridTemplateColumns: '60px 1fr 150px',
                                    alignItems: 'center',
                                    transition: 'background 0.2s',
                                    cursor: 'default',
                                    background: actualRank <= 3 ? 'rgba(255,255,255,0.02)' : 'transparent'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = actualRank <= 3 ? 'rgba(255,255,255,0.02)' : 'transparent'}
                            >
                                <div style={{ 
                                    width: '36px', 
                                    height: '36px', 
                                    borderRadius: '50%', 
                                    background: getRankColor(actualRank),
                                    color: actualRank <= 3 ? '#000' : '#fff',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 'bold',
                                    boxShadow: actualRank <= 3 ? '0 0 15px rgba(255,255,255,0.1)' : 'none'
                                }}>
                                    {actualRank}
                                </div>
                                
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <FaUserCircle size={28} style={{ color: actualRank === 1 ? '#ffd700' : '#555' }} />
                                    <div>
                                        <span style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                                            {user.username}
                                            {currentUser && currentUser.username === user.username && (
                                                <span style={{ color: '#e50914', marginLeft: '5px', fontSize: '0.9rem', fontStyle: 'italic' }}>(me)</span>
                                            )}
                                        </span>
                                        {actualRank === 1 && <span style={{ marginLeft: '10px', fontSize: '0.7rem', color: '#ffd700', border: '1px solid #ffd700', padding: '2px 6px', borderRadius: '10px', textTransform: 'uppercase' }}>Legend</span>}
                                    </div>
                                </div>

                                <div style={{ textAlign: 'right', fontSize: '1.3rem', fontWeight: '800', color: actualRank === 1 ? '#e50914' : '#fff' }}>
                                    {user.engagement_score} 
                                    <span style={{ fontSize: '0.8rem', color: '#555', marginLeft: '5px' }}>pts</span>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>
                        No users ranked yet.
                    </div>
                )}
                
                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div style={{ 
                        display: 'flex', justifyContent: 'center', alignItems: 'center', 
                        gap: '1.5rem', padding: '1.5rem 0', borderTop: '1px solid #222',
                        backgroundColor: '#111'
                    }}>
                        <button 
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            style={{
                                padding: '8px 16px', borderRadius: '20px', backgroundColor: currentPage === 1 ? '#222' : 'transparent',
                                color: currentPage === 1 ? '#555' : '#fff', border: '1px solid #333', cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            Previous
                        </button>
                        <span style={{ fontSize: '1rem', color: '#888' }}>
                            Page <span style={{ color: '#fff', fontWeight: 'bold' }}>{currentPage}</span> of {totalPages}
                        </span>
                        <button 
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            style={{
                                padding: '8px 16px', borderRadius: '20px', backgroundColor: currentPage === totalPages ? '#222' : 'transparent',
                                color: currentPage === totalPages ? '#555' : '#fff', border: '1px solid #333', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>

            <div style={{ marginTop: '3rem', padding: '2rem', backgroundColor: '#0f0f0f', borderRadius: '12px', border: '1px solid #333' }}>
                <h3 style={{ marginBottom: '1rem' }}>How to earn points?</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                    <div style={{ padding: '15px', borderRadius: '8px', backgroundColor: '#181818' }}>
                        <div style={{ color: '#e50914', fontWeight: 'bold', marginBottom: '5px' }}>+10 Points</div>
                        <div style={{ fontSize: '0.9rem', color: '#888' }}>Write a review with a star rating.</div>
                    </div>
                    <div style={{ padding: '15px', borderRadius: '8px', backgroundColor: '#181818' }}>
                        <div style={{ color: '#e50914', fontWeight: 'bold', marginBottom: '5px' }}>+5 Points</div>
                        <div style={{ fontSize: '0.9rem', color: '#888' }}>Add a movie to your watchlist.</div>
                    </div>
                    <div style={{ padding: '15px', borderRadius: '8px', backgroundColor: '#181818' }}>
                        <div style={{ color: '#e50914', fontWeight: 'bold', marginBottom: '5px' }}>+1 Point</div>
                        <div style={{ fontSize: '0.9rem', color: '#888' }}>Interact with movie details or search.</div>
                    </div>
                </div>
            </div>
        </div>
    );
};



export default Leaderboard;
