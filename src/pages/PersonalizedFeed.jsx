import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import FeedRow from '../components/FeedRow';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
    clearTasteProfile,
    getStoredTasteSelections,
    hasTasteProfile,
} from '../utils/tasteProfile';

const PersonalizedFeed = () => {
    const { user, loading: authLoading, updateUser } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedMood, setSelectedMood] = useState(null);
    const [spotlightRow, setSpotlightRow] = useState(null);

    const selectedMovies = useMemo(
        () => (user ? getStoredTasteSelections(user) : []),
        [user],
    );

    const summary = useMemo(() => {
        const genreSet = new Set();
        const languageSet = new Set();

        selectedMovies.forEach((movie) => {
            (movie.genres || []).forEach((genre) => genreSet.add(genre));
            if (movie.language_label) {
                languageSet.add(movie.language_label);
            } else if (movie.original_language) {
                languageSet.add(movie.original_language.toUpperCase());
            }
        });

        return {
            genres: Array.from(genreSet).slice(0, 6),
            languages: Array.from(languageSet),
        };
    }, [selectedMovies]);

    const moodOptions = [
        { id: 'relaxed', label: '🍿 Relaxed', color: '#4CAF50' },
        { id: 'thrilled', label: '🔥 Thrilled', color: '#FF9800' },
        { id: 'romantic', label: '❤️ Romantic', color: '#E91E63' },
        { id: 'scared', label: '🧟 Scared', color: '#9C27B0' },
        { id: 'thoughtful', label: '🧠 Thoughtful', color: '#2196F3' }
    ];

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            navigate('/login');
            return;
        }

        if (!hasTasteProfile(user)) {
            navigate('/taste', { replace: true });
            return;
        }

        const fetchFeed = async () => {
            setLoading(true);
            setError('');
            try {
                const response = await api.post('/api/taste/personalized_feed', {
                    selected_movies: selectedMovies,
                    mood: selectedMood
                });
                setRows(response.data.rows || []);
            } catch (err) {
                setError(err.message || 'Failed to load your personalized feed.');
            } finally {
                setLoading(false);
            }
        };

        fetchFeed();
    }, [authLoading, navigate, selectedMovies, user, selectedMood]);

    const handleResetTaste = async () => {
        if (!window.confirm('Are you sure you want to reset your taste profile? This will clear your initial 5 movie picks.')) return;
        
        try {
            await api.post('/api/taste/reset');
            clearTasteProfile(user);
            updateUser({ taste_completed: false });
            navigate('/taste');
        } catch (err) {
            alert('Failed to reset taste profile. Please try again.');
        }
    };

    const handleRetakeTaste = () => {
        navigate('/taste');
    };

    if (authLoading || loading) {
        return (
            <div className="feed-page">
                <section className="feed-hero container">
                    <span className="taste-kicker">Personalized for you</span>
                    <h1 className="feed-heading">Building your shelves…</h1>
                    <p className="feed-subheading">
                        We&apos;re matching your favorite genres and languages with fresh picks.
                    </p>
                </section>
            </div>
        );
    }

    if (error) {
        return (
            <div className="feed-page">
                <section className="feed-hero container">
                    <span className="taste-kicker">Personalized for you</span>
                    <h1 className="feed-heading">Your feed hit a snag</h1>
                    <p className="feed-subheading">{error}</p>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <button className="btn btn-primary" onClick={() => window.location.reload()}>
                            Retry
                        </button>
                        <button className="btn btn-outline" onClick={handleResetTaste}>
                            Reset taste picks
                        </button>
                    </div>
                </section>
            </div>
        );
    }

    const allRows = spotlightRow ? [spotlightRow, ...rows] : rows;

    return (
        <div className="feed-page">
            <section className="feed-hero container">
                <div className="feed-hero-copy">
                    <span className="taste-kicker">Welcome back, {user?.username}</span>
                    <h1 className="feed-heading">Your Personalized Cinema Hub</h1>
                    
                    {/* Mood Selector Implementation */}
                    <div className="mood-selector-wrap" style={{ marginTop: '2rem' }}>
                        <p style={{ marginBottom: '1rem', fontSize: '0.9rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px' }}>
                            How are you feeling today?
                        </p>
                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
                            {moodOptions.map(mood => (
                                <button
                                    key={mood.id}
                                    onClick={() => setSelectedMood(selectedMood === mood.id ? null : mood.id)}
                                    className={`mood-pill ${selectedMood === mood.id ? 'active' : ''}`}
                                    style={{
                                        padding: '10px 20px',
                                        borderRadius: '30px',
                                        border: `2px solid ${selectedMood === mood.id ? mood.color : 'rgba(255,255,255,0.1)'}`,
                                        background: selectedMood === mood.id ? mood.color : 'rgba(255,255,255,0.05)',
                                        color: 'white',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s ease',
                                        fontWeight: 600,
                                        fontSize: '0.95rem'
                                    }}
                                >
                                    {mood.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '3rem', width: '100%', gap: '15px' }}>
                        <button className="btn btn-outline" onClick={handleResetTaste} style={{ padding: '10px 24px', fontSize: '0.9rem', borderRadius: '30px', opacity: 0.7 }}>
                            Reset Taste Profile
                        </button>
                    </div>
                </div>
            </section>

            <div className="container" style={{ paddingBottom: '4rem' }}>
                {allRows.map((row) => (
                    <FeedRow key={row.key} title={row.title} movies={row.movies || []} />
                ))}
            </div>
        </div>
    );
};

export default PersonalizedFeed;
