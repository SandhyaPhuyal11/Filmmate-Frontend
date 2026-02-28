import { useEffect, useState } from 'react';
import { FaCheck, FaHeart, FaPlus, FaRegHeart } from 'react-icons/fa';
import { useNavigate, useSearchParams } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import SkeletonDetail from '../components/SkeletonDetail';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Recommend = () => {
    const [searchParams] = useSearchParams();
    const movieTitle = searchParams.get('movie');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!movieTitle) {
            navigate('/');
            return;
        }

        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await api.post('/api/recommend', { movie: movieTitle });
                setData(res.data);
            } catch (err) {
                setError(err.message || 'Error fetching movie details');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [movieTitle, navigate]);

    const handleLike = async () => {
        if (!user) { navigate('/login'); return; }
        try {
            const res = await api.post('/api/toggle_like', { movie_title: movieTitle });
            setData(prev => ({ ...prev, is_liked: res.data.liked }));
        } catch (error) {
            console.error(error);
        }
    };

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
        } catch (error) {
            console.error(error);
        }
    };


    const [reviewText, setReviewText] = useState('');
    const [rating, setRating] = useState(0); // 0-5
    const [submittingReview, setSubmittingReview] = useState(false);

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!user) { navigate('/login'); return; }
        if (!reviewText.trim()) return;
        if (rating === 0) {
            alert("Please select a rating (at least 1 star).");
            return;
        }

        setSubmittingReview(true);
        try {
            await api.post('/api/submit_review', {
                movie: movieTitle,
                review: reviewText,
                rating: rating
            });
            alert('Review submitted successfully!');
            setReviewText('');
            setRating(0);
            // Optimistically add review to list or refetch? Refetching for simplicity
            const res = await api.post('/api/recommend', { movie: movieTitle });
            setData(res.data);
        } catch (error) {
            console.error("Error submitting review", error);
            alert('Failed to submit review.');
        } finally {
            setSubmittingReview(false);
        }
    };

    if (loading) return <SkeletonDetail />;
    if (error) return <div style={{ color: 'red', padding: '2rem' }}>{error}</div>;
    if (!data) return null;

    const { movie_details, recommendations, is_liked, in_watchlist, reviews } = data;

    return (
        <div style={{ padding: '2rem' }}>
            <div className="movie-details" style={{ display: 'flex', gap: '2rem', marginBottom: '3rem' }}>
                <img
                    src={movie_details.poster_path || 'https://via.placeholder.com/300x450'}
                    alt={movie_details.title}
                    style={{ width: '300px', borderRadius: '10px' }}
                />
                <div>
                    <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{movie_details.title}</h1>
                    <p style={{ fontSize: '1.2rem', color: '#ccc', marginBottom: '1rem' }}>{movie_details.release_date} • {movie_details.runtime} min</p>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '1.5rem' }}>
                        {movie_details.genres?.map((g, i) => (
                            <span key={i} style={{ padding: '5px 10px', backgroundColor: '#333', borderRadius: '15px', fontSize: '0.9rem' }}>{g}</span>
                        ))}
                    </div>
                    <p style={{ fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '2rem', maxWidth: '800px' }}>{movie_details.overview}</p>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button
                            onClick={handleLike}
                            style={{
                                padding: '10px 20px', borderRadius: '5px', border: 'none',
                                backgroundColor: is_liked ? '#e50914' : '#333', color: 'white',
                                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1rem'
                            }}
                        >
                            {is_liked ? <FaHeart /> : <FaRegHeart />} {is_liked ? 'Liked' : 'Like'}
                        </button>
                        <button
                            onClick={handleWatchlist}
                            style={{
                                padding: '10px 20px', borderRadius: '5px', border: 'none',
                                backgroundColor: in_watchlist ? '#444' : '#333', color: 'white',
                                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1rem'
                            }}
                        >
                            {in_watchlist ? <FaCheck /> : <FaPlus />} {in_watchlist ? 'In Watchlist' : 'Add to Watchlist'}
                        </button>
                    </div>
                </div>
            </div>

            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                <h2 style={{ marginBottom: '2rem', borderBottom: '1px solid #333', paddingBottom: '1rem' }}>Watch Movie</h2>
                <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', maxWidth: '100%', backgroundColor: '#000', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
                    <iframe
                        src={`https://vidfast.pro/movie/${movie_details.id}?autoPlay=false&theme=e50914`}
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
                        allowFullScreen
                        title="Movie Player"
                    />
                </div>
            </div>

            <section style={{ marginBottom: '3rem' }}>
                <h2 style={{ borderLeft: '4px solid #e50914', paddingLeft: '10px', marginBottom: '30px' }}>Reviews & Ratings</h2>

                {reviews && reviews.length > 0 ? (
                    <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', marginBottom: '3rem' }}>
                        {reviews.map((r, i) => (
                            <div key={i} style={{ backgroundColor: '#1a1a1a', padding: '20px', borderRadius: '12px', border: '1px solid #333' }}>
                                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                                    <div style={{
                                        width: '40px', height: '40px', borderRadius: '50%', background: '#e50914',
                                        color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontWeight: 'bold', fontSize: '1.2rem', marginRight: '15px'
                                    }}>
                                        {r.username ? r.username[0].toUpperCase() : 'U'}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{r.username}</div>
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                            <span style={{ color: '#f5c518', marginRight: '5px' }}>{'★'.repeat(r.rating || 0)}</span>
                                            <span style={{ color: '#555' }}>{'★'.repeat(5 - (r.rating || 0))}</span>
                                            <span style={{ color: '#888', fontSize: '0.8rem', marginLeft: '10px' }}>
                                                {new Date(r.timestamp).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <p style={{ color: '#ddd', lineHeight: '1.5', margin: 0 }}>{r.review_text}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '3rem', backgroundColor: '#1a1a1a', borderRadius: '12px', marginBottom: '3rem' }}>
                        <p style={{ color: '#888', fontSize: '1.2rem', marginBottom: '10px' }}>No reviews yet.</p>
                        <p style={{ color: '#666' }}>Be the first to share your thoughts on this movie!</p>
                    </div>
                )}

                {user ? (
                    <div style={{ backgroundColor: '#222', padding: '2rem', borderRadius: '12px', border: '1px solid #333' }}>
                        <h3 style={{ marginBottom: '20px', fontSize: '1.5rem' }}>Write a Review</h3>
                        <form onSubmit={handleSubmitReview} style={{ maxWidth: '100%' }}>
                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', marginBottom: '10px', color: '#ccc', fontWeight: 'bold' }}>Your Rating</label>
                                <div style={{ display: 'flex', gap: '5px' }}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <span
                                            key={star}
                                            onClick={() => setRating(star)}
                                            style={{
                                                cursor: 'pointer',
                                                fontSize: '2rem',
                                                color: star <= rating ? '#f5c518' : '#444',
                                                transition: 'color 0.2s'
                                            }}
                                            title={`${star} stars`}
                                        >
                                            ★
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', marginBottom: '10px', color: '#ccc', fontWeight: 'bold' }}>Your Review</label>
                                <textarea
                                    value={reviewText}
                                    onChange={(e) => setReviewText(e.target.value)}
                                    placeholder="Tell us what you liked or disliked..."
                                    style={{
                                        width: '100%', height: '120px', padding: '15px', borderRadius: '8px',
                                        border: '1px solid #444', backgroundColor: '#111', color: 'white',
                                        fontSize: '1rem', fontFamily: 'inherit', resize: 'vertical'
                                    }}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={submittingReview}
                                className="btn btn-primary"
                                style={{
                                    padding: '12px 30px', fontSize: '1.1rem', borderRadius: '6px',
                                    opacity: submittingReview ? 0.7 : 1
                                }}
                            >
                                {submittingReview ? 'Submitting...' : 'Post Review'}
                            </button>
                        </form>
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: '#222', borderRadius: '12px' }}>
                        <p style={{ fontSize: '1.2rem' }}>Please <span style={{ color: '#e50914', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => navigate('/login')}>login</span> to leave a review.</p>
                    </div>
                )}
            </section>

            <section>
                <h2 style={{ borderLeft: '4px solid #e50914', paddingLeft: '10px', marginBottom: '20px' }}>Recommended Movies</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                    {recommendations.map((rec, index) => (
                        <MovieCard
                            key={index}
                            title={rec.title}
                            posterPath={rec.poster_path}
                        />
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Recommend;
