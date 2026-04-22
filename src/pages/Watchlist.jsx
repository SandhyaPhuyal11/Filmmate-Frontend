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

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [movieToDelete, setMovieToDelete] = useState(null);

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
                <div className="watchlist-grid">
                    {[...Array(6)].map((_, i) => (
                        <SkeletonCard key={i} />
                    ))}
                </div>
            </div>
        );
    }

    const openConfirmModal = (e, movieTitle) => {
        e.stopPropagation();
        setMovieToDelete(movieTitle);
        setIsModalOpen(true);
    };

    const closeConfirmModal = () => {
        setIsModalOpen(false);
        setMovieToDelete(null);
    };

    const handleConfirmRemove = async () => {
        if (!movieToDelete) return;

        try {
            await api.post('/api/remove_watchlist', { movie: movieToDelete });
            setWatchlist(prev => prev.filter(m => m.title !== movieToDelete));
            closeConfirmModal();
        } catch (error) {
            console.error("Error removing from watchlist", error);
        }
    };

    return (
        <div style={{ padding: '2rem' }}>
            <h1 style={{ marginBottom: '2rem' }}>My Watchlist</h1>
            <div className="watchlist-grid">
                {watchlist.length > 0 ? (
                    watchlist.map((movie, index) => (
                        <div key={index} style={{ position: 'relative' }}>
                            <MovieCard
                                title={movie.title}
                                posterPath={movie.poster_path}
                            />
                            <button
                                onClick={(e) => openConfirmModal(e, movie.title)}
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

            {/* Premium Removal Modal */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={closeConfirmModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2 className="modal-title">Remove from Watchlist?</h2>
                        <p className="modal-message">
                            Are you sure you want to remove <strong>{movieToDelete}</strong>? <br/>
                            You can always add it back later.
                        </p>
                        <div className="modal-actions">
                            <button 
                                className="btn-modal-cancel" 
                                onClick={closeConfirmModal}
                            >
                                Cancel
                            </button>
                            <button 
                                className="btn-modal-confirm" 
                                onClick={handleConfirmRemove}
                            >
                                Remove
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Watchlist;
