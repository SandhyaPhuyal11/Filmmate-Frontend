import { useEffect, useState } from 'react';
import { FaCheck, FaClock, FaPlus, FaStar } from 'react-icons/fa';
import { useNavigate, useSearchParams } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import SkeletonDetail from '../components/SkeletonDetail';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

/* ── Utility: format "2018-01-25" → "January 25, 2018" ── */
const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d)) return dateStr;
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const Recommend = () => {
    const [searchParams] = useSearchParams();
    const movieTitle = searchParams.get('movie');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (authLoading) return;
        if (!movieTitle) { navigate('/'); return; }

        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await api.post('/api/recommend', { movie: movieTitle });
                if (res.data?.success === false) {
                    setError(res.data.message || 'Movie not found');
                } else {
                    setData(res.data);
                }
            } catch (err) {
                setError(err.response?.data?.message || err.message || 'Error fetching movie details');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [movieTitle, navigate, user, authLoading]);

    const handleWatchlist = async () => {
        if (!user) { navigate('/login'); return; }
        try {
            if (data.in_watchlist) {
                await api.post('/api/remove_watchlist', { movie: movieTitle });
                setData(prev => ({ ...prev, in_watchlist: false }));
            } else {
                await api.post('/api/add_watchlist', { movie: movieTitle });
                setData(prev => ({ ...prev, in_watchlist: true }));
            }
        } catch (err) { console.error(err); }
    };

    const [reviewText, setReviewText] = useState('');
    const [rating, setRating] = useState(0);
    const [submittingReview, setSubmittingReview] = useState(false);
    const [hoverStar, setHoverStar] = useState(0);

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!user) { navigate('/login'); return; }
        if (!reviewText.trim()) return;
        if (rating === 0) { alert('Please select a rating (at least 1 star).'); return; }

        setSubmittingReview(true);
        try {
            const response = await api.post('/api/submit_review', {
                movie: movieTitle,
                review: reviewText,
                rating,
            });
            if (response?.data?.success) {
                setReviewText('');
                setRating(0);
                const res = await api.post('/api/recommend', { movie: movieTitle });
                if (res?.data) setData(res.data);
            } else {
                alert(response?.data?.message || 'Failed to submit review.');
            }
        } catch (err) {
            console.error(err);
            alert(`Failed to submit review: ${err.message}`);
        } finally {
            setSubmittingReview(false);
        }
    };

    if (loading) return <SkeletonDetail />;
    if (error) return <div style={{ color: '#e50914', padding: '2rem', textAlign: 'center', fontSize: '1.2rem' }}>{error}</div>;
    if (!data) return null;

    const { movie_details, recommendations = [], in_watchlist, reviews = [] } = data;

    // Safety check: if movie_details is missing or empty, data was not found in TMDB
    if (!movie_details || Object.keys(movie_details).length === 0) {
        return (
            <div className="container" style={{ padding: '8rem 2rem', textAlign: 'center', minHeight: '80vh' }}>
                <h2 style={{ color: '#e50914', fontSize: '2.5rem', marginBottom: '1rem' }}>Movie Not Found</h2>
                <p style={{ color: '#888', fontSize: '1.1rem' }}>We couldn't find detailed information for "{movieTitle}".</p>
                <button className="btn btn-primary" onClick={() => navigate('/')} style={{ marginTop: '2rem' }}>
                    Continue Browsing
                </button>
            </div>
        );
    }

    const posterUrl = movie_details.poster_path || 'https://via.placeholder.com/300x450?text=No+Poster';

    /* Compute average community rating from reviews */
    return (
        <div className="detail-page">
            {/* ── Cinematic Blurred Background ── */}
            <div
                className="detail-bg-blur"
                style={{ backgroundImage: `url(${posterUrl})` }}
            />
            <div className="detail-bg-overlay" />

            {/* ── Hero: Poster + Info Side-by-Side ── */}
            <section className="detail-hero container">
                {/* Left: Poster */}
                <div className="detail-poster-wrap">
                    <img
                        src={posterUrl}
                        alt={movie_details.title}
                        className="detail-poster"
                    />
                </div>

                {/* Right: Details */}
                <div className="detail-info">
                    <h1 className="detail-title">{movie_details.title}</h1>

                    <div className="detail-meta">
                        {movie_details.release_date && (
                            <span className="detail-meta-item">
                                📅 {formatDate(movie_details.release_date)}
                            </span>
                        )}
                        {movie_details.runtime && (
                            <span className="detail-meta-item">
                                <FaClock className="detail-meta-icon" /> {movie_details.runtime} min
                            </span>
                        )}
                    </div>

                    {/* Genre Pills */}
                    {movie_details.genres?.length > 0 && (
                        <div className="detail-genres">
                            {movie_details.genres.map((g, i) => (
                                <span key={i} className="detail-genre-pill">{g}</span>
                            ))}
                        </div>
                    )}

                    {/* Overview */}
                    <p className="detail-overview">{movie_details.overview}</p>

                    {/* Cast & Crew */}
                    <div className="detail-credits">
                        {movie_details.director && (
                            <div className="credit-item">
                                <span className="credit-label">Director:</span>
                                <span className="credit-value">{movie_details.director}</span>
                            </div>
                        )}
                        {movie_details.cast?.length > 0 && (
                            <div className="credit-item">
                                <span className="credit-label">Cast:</span>
                                <span className="credit-value">{movie_details.cast.join(', ')}</span>
                            </div>
                        )}
                    </div>

                    <div className="detail-actions">

                        <button
                            id="btn-watchlist"
                            onClick={handleWatchlist}
                            className={`detail-btn detail-btn-watchlist${in_watchlist ? ' added' : ''}`}
                            title={in_watchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
                        >
                            {in_watchlist ? <FaCheck /> : <FaPlus />}
                            <span>{in_watchlist ? 'Added' : 'Add to Watchlist'}</span>
                        </button>
                    </div>
                </div>
            </section>

            {/* ── Video Player ── */}
            <div className="container" style={{ marginBottom: '4rem' }}>
                <h2 className="detail-section-heading">Watch Movie</h2>
                <div className="detail-player-wrap">
                    <iframe
                        src={`https://vidfast.pro/movie/${movie_details.id}?autoPlay=false&theme=e50914`}
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
                        allowFullScreen
                        title="Movie Player"
                    />
                </div>
            </div>

            {/* ── Reviews ── */}
            <div className="container" style={{ marginBottom: '4rem' }}>
                <h2 className="detail-section-heading">Reviews &amp; Ratings</h2>

                {reviews && reviews.length > 0 ? (
                    <div className="detail-reviews-grid">
                        {reviews.map((r, i) => (
                            <div key={i} className="detail-review-card">
                                <div className="review-header">
                                    <div className="review-avatar">
                                        {r.username ? r.username[0].toUpperCase() : 'U'}
                                    </div>
                                    <div>
                                        <div className="review-username">
                                            {r.username}
                                            {user && r.username === user.username && <span style={{ color: 'var(--primary-color)', marginLeft: '5px', fontSize: '0.85rem' }}>(me)</span>}
                                        </div>
                                        <div className="review-stars">
                                            <span style={{ color: '#f5c518' }}>{'★'.repeat(r.rating || 0)}</span>
                                            <span style={{ color: '#333' }}>{'★'.repeat(5 - (r.rating || 0))}</span>
                                            <span className="review-date">
                                                {new Date(r.timestamp).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <p className="review-text">{r.review_text}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="detail-no-reviews">
                        <p style={{ color: '#888', fontSize: '1.1rem' }}>No reviews yet.</p>
                        <p style={{ color: '#555' }}>Be the first to share your thoughts!</p>
                    </div>
                )}

                {/* Review Form */}
                {user ? (
                    <div className="detail-review-form-wrap">
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.4rem' }}>Write a Review</h3>
                        <form onSubmit={handleSubmitReview}>
                            <label className="review-form-label">Your Rating</label>
                            <div style={{ display: 'flex', gap: '6px', marginBottom: '1.5rem' }}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <span
                                        key={star}
                                        onClick={() => setRating(star)}
                                        onMouseEnter={() => setHoverStar(star)}
                                        onMouseLeave={() => setHoverStar(0)}
                                        className="review-star-input"
                                        style={{ color: star <= (hoverStar || rating) ? '#f5c518' : '#333' }}
                                        title={`${star} stars`}
                                    >★</span>
                                ))}
                            </div>
                            <label className="review-form-label">Your Review</label>
                            <textarea
                                value={reviewText}
                                onChange={(e) => setReviewText(e.target.value)}
                                placeholder="Tell us what you liked or disliked..."
                                className="review-textarea"
                            />
                            <button
                                type="submit"
                                disabled={submittingReview}
                                className="btn btn-primary"
                                style={{ padding: '12px 32px', fontSize: '1rem', opacity: submittingReview ? 0.7 : 1 }}
                            >
                                {submittingReview ? 'Submitting…' : 'Post Review'}
                            </button>
                        </form>
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '2rem', background: '#1a1a1a', borderRadius: '12px' }}>
                        <p style={{ fontSize: '1.1rem' }}>
                            Please{' '}
                            <span style={{ color: '#e50914', cursor: 'pointer', fontWeight: 700 }} onClick={() => navigate('/login')}>
                                login
                            </span>{' '}
                            to leave a review.
                        </p>
                    </div>
                )}
            </div>

            {/* ── Recommended Movies ── */}
            <div className="container" style={{ paddingBottom: '4rem' }}>
                <h2 className="detail-section-heading">Recommended Movies</h2>
                <div className="movie-grid">
                    {recommendations.map((rec, index) => (
                        <MovieCard
                            key={index}
                            title={rec.title}
                            posterPath={rec.poster_path}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Recommend;
