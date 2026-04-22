import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TasteMovieCard from '../components/TasteMovieCard';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
    MIN_TASTE_SELECTIONS,
    getPostLoginRoute,
    hasTasteProfile,
    saveTasteProfile,
} from '../utils/tasteProfile';

const TasteOnboarding = () => {
    const { user, loading: authLoading, updateUser } = useAuth();
    const navigate = useNavigate();
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedIds, setSelectedIds] = useState(new Set());

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            navigate('/login');
            return;
        }

        if (hasTasteProfile(user)) {
            navigate(getPostLoginRoute(user), { replace: true });
            return;
        }

        const fetchOnboardingMovies = async () => {
            setLoading(true);
            setError('');
            try {
                const response = await api.get('/api/taste/onboarding');
                setMovies(response.data.movies || []);
            } catch (err) {
                setError(err.message || 'Failed to load taste onboarding movies.');
            } finally {
                setLoading(false);
            }
        };

        fetchOnboardingMovies();
    }, [authLoading, navigate, user]);

    const selectedCount = selectedIds.size;

    const selectedMovies = useMemo(
        () => movies.filter((movie) => selectedIds.has(movie.id)),
        [movies, selectedIds],
    );

    const toggleMovie = (movie) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(movie.id)) {
                next.delete(movie.id);
            } else {
                if (next.size >= 5) return prev;
                next.add(movie.id);
            }
            return next;
        });
    };

    const handlePersonalize = () => {
        if (!user || selectedCount !== 5) return;
        saveTasteProfile(user, selectedMovies);
        updateUser({ taste_completed: true });
        navigate('/feed');
    };

    if (authLoading || loading) {
        return (
            <div className="taste-page">
                <section className="taste-hero container">
                    <h1 className="taste-heading">Let&apos;s get to know your taste!</h1>
                    <p className="taste-subheading">Loading a cross-language slate of movies for you…</p>
                </section>
                <div className="container">
                    <div className="taste-grid">
                        {Array.from({ length: 18 }).map((_, index) => (
                            <div key={index} className="taste-skeleton-card">
                                <div className="skeleton-poster" />
                                <div className="skeleton-text" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="taste-page">
            <section className="taste-hero container">
                <div className="taste-copy">
                    <span className="taste-kicker">Your first watchlist moment</span>
                    <h1 className="taste-heading">Let&apos;s get to know your taste!</h1>
                </div>
            </section>

            <div className="container" style={{ paddingBottom: '160px' }}>
                {error ? (
                    <div className="taste-error-card">
                        <h2>Couldn&apos;t load the movie wall</h2>
                        <p>{error}</p>
                        <button className="btn btn-primary" onClick={() => window.location.reload()}>
                            Try Again
                        </button>
                    </div>
                ) : (
                    <div className="taste-grid">
                        {movies.map((movie) => (
                            <TasteMovieCard
                                key={movie.id}
                                movie={movie}
                                selectable
                                selected={selectedIds.has(movie.id)}
                                onSelect={toggleMovie}
                            />
                        ))}
                    </div>
                )}
            </div>

            <div className="taste-footer-bar">
                <div className="taste-footer-copy">
                    <span className="taste-footer-label">Selected</span>
                    <strong>{selectedCount} movies</strong>
                </div>
                <button
                    type="button"
                    className="btn btn-primary taste-footer-button"
                    disabled={selectedCount !== 5}
                    onClick={handlePersonalize}
                >
                    {`Personalize Feed (${selectedCount}/5)`}
                </button>
            </div>
        </div>
    );
};

export default TasteOnboarding;
