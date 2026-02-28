import React, { useEffect, useState } from 'react';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import SkeletonCard from '../components/SkeletonCard';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Watchlist = () => {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [watchlist, setWatchlist] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
            return;
        }

        if (user) {
            const fetchData = async () => {
                try {
                    const res = await api.get('/api/my_watchlist');
                    setWatchlist(res.data.watchlist || []);
                } catch (error) {
                    console.error("Error fetching watchlist", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchData();
        }
    }, [user, authLoading, navigate]);

    if (loading) {
        return (
            <div style={{ padding: '2rem' }}>
                <h1 style={{ marginBottom: '2rem' }}>My Watchlist</h1>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
                    {[...Array(6)].map((_, i) => (
                        <SkeletonCard key={i} />
                    ))}
                </div>
            </div>
        );
    }

    const handleRemove = async (e, movieTitle) => {
        e.stopPropagation(); // Prevent card click navigation
        if (!window.confirm(`Remove "${movieTitle}" from watchlist?`)) return;

        try {
            await api.post('/api/remove_watchlist', { movie: movieTitle });
            setWatchlist(prev => prev.filter(m => m.title !== movieTitle));
        } catch (error) {
            console.error("Error removing from watchlist", error);
        }
    };

    return (
        <div style={{ padding: '2rem' }}>
            <h1 style={{ marginBottom: '2rem' }}>My Watchlist</h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
                {watchlist.length > 0 ? (
                    watchlist.map((movie, index) => (
                        <div key={index} style={{ position: 'relative' }}>
                            <MovieCard
                                title={movie.title}
                                posterPath={movie.poster_path}
                            />
                            <button
                                onClick={(e) => handleRemove(e, movie.title)}
                                style={{
                                    position: 'absolute',
                                    top: '10px',
                                    right: '10px',
                                    background: 'rgba(0,0,0,0.7)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '30px',
                                    height: '30px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    fontSize: '16px',
                                    zIndex: 10
                                }}
                                title="Remove from Watchlist"
                            >
                                ✕
                            </button>
                        </div>
                    ))
                ) : (
                    <p>Your watchlist is empty.</p>
                )}
            </div>
        </div>
    );
};

export default Watchlist;
