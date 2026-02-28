import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import SkeletonCard from '../components/SkeletonCard';
import { FaMagic, FaFilm, FaHeart } from 'react-icons/fa';

const Home = () => {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();

    // Joint State
    const [suggestions, setSuggestions] = useState([]); // Guests & Users
    const [posters, setPosters] = useState({});
    const [loading, setLoading] = useState(true);

    // Dashboard-specific State
    const [data, setData] = useState(null); // Full dashboard data
    const [selectedMovies, setSelectedMovies] = useState(new Set());
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (authLoading) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                if (user) {
                    // Logged in: Fetch Dashboard Data
                    const res = await api.get('/api/dashboard_data');
                    setData(res.data);
                    // Also populate suggestions/posters for consistency if needed, 
                    // though dashboard_data returns specific structures.
                    // We can map dashboard data to suggestions if we want to show generic ones too,
                    // but dashboard_data returns specific 'suggestions' list.
                    setSuggestions(res.data.suggestions || []);
                    setPosters(res.data.recommended_posters || {});
                } else {
                    // Guest: Fetch Home Data
                    const res = await api.get('/api/home_data');
                    setSuggestions(res.data.suggestions || []);
                    setPosters(res.data.recommended_posters || {});
                }
            } catch (error) {
                console.error("Error fetching data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, authLoading]);

    // Dashboard Functions
    const toggleSelection = (movieTitle) => {
        const newSelection = new Set(selectedMovies);
        if (newSelection.has(movieTitle)) {
            newSelection.delete(movieTitle);
        } else {
            newSelection.add(movieTitle);
        }
        setSelectedMovies(newSelection);
    };

    const submitPreferences = async () => {
        if (selectedMovies.size < 3) return;

        setSubmitting(true);
        try {
            const res = await api.post('/api/batch_like', { movie_titles: Array.from(selectedMovies) });
            if (res.data.success) {
                // Refresh data to show recommendations
                setLoading(true);
                setSelectedMovies(new Set());
                // Refetch same as useEffect
                const dashboardRes = await api.get('/api/dashboard_data');
                setData(dashboardRes.data);
                setPosters(dashboardRes.data.recommended_posters || {});
                setLoading(false);
            } else {
                alert(res.data.message);
            }
        } catch (error) {
            console.error(error);
            alert("Failed to save preferences.");
        } finally {
            setSubmitting(false);
        }
    };

    if (authLoading || (loading && !suggestions.length && !data)) {
        return (
            <div className="container" style={{ marginTop: '2rem', paddingBottom: '3rem' }}>
                <div className="movie-grid">
                    {[...Array(10)].map((_, i) => (
                        <SkeletonCard key={i} />
                    ))}
                </div>
            </div>
        );
    }

    // Render Variables
    let showOnboarding = false;
    let starterMovies = [];
    let recommendedMovies = [];

    if (user && data) {
        showOnboarding = data.show_onboarding;
        starterMovies = data.starter_movies || [];
        recommendedMovies = data.recommended_movies || [];
    }

    return (
        <div>
            {/* Hero Section - Always show for guests, optional for users? 
                Netflix shows a hero for users too (featured content). 
                Let's keep it for now but maybe personalize title? */}
            <header className="hero-section" style={{
                height: '70vh',
                marginBottom: 0,
                background: `linear-gradient(to bottom, rgba(20, 20, 20, 0.5) 0%, rgba(20, 20, 20, 1) 100%),
                url('https://assets.nflxext.com/ffe/siteui/vlv3/f841d4c7-10e1-40af-bcae-07a3f8dc141a/f6d7434e-d6de-4185-a6d4-c77a2d08737b/US-en-20220502-popsignuptwoweeks-perspective_alpha_website_medium.jpg') no-repeat center center/cover`
            }}>
                <div className="container" style={{ textAlign: 'center', paddingTop: '10vh' }}>
                    <h1 className="hero-title" style={{ fontSize: '3.5rem', marginBottom: '20px' }}>
                        {user ? `Welcome back, ${user.username}` : "Unlimited movies, TV shows, and more."}
                    </h1>
                    <p className="hero-subtitle" style={{ fontSize: '1.5rem', color: '#fff', marginBottom: '30px' }}>
                        {user ? "Here is what's trending and recommended for you." : "Watch anywhere. Cancel anytime."}
                    </p>

                    {!user && (
                        <div>
                            <Link to="/register" className="btn btn-primary" style={{ fontSize: '1.2rem', padding: '12px 30px', borderRadius: '4px' }}>
                                Get Started
                            </Link>
                        </div>
                    )}
                </div>
            </header>

            <div className="container" style={{ marginTop: '-100px', position: 'relative', zIndex: 2 }}>

                {/* Onboarding Section */}
                {user && showOnboarding && (
                    <section style={{ marginBottom: '3rem', textAlign: 'center', background: '#1f1f1f', padding: '2rem', borderRadius: '10px' }}>
                        <h2 style={{ marginBottom: '10px' }}>Let's get to know your taste!</h2>
                        <p style={{ color: '#b3b3b3', marginBottom: '20px' }}>Select at least 3 movies you like to get personalized recommendations.</p>

                        <button
                            className="btn btn-primary"
                            disabled={selectedMovies.size < 3 || submitting}
                            onClick={submitPreferences}
                            style={{ marginBottom: '30px', padding: '10px 30px', fontSize: '1.2rem', opacity: selectedMovies.size < 3 ? 0.6 : 1 }}
                        >
                            {submitting ? 'Personalizing...' : `Personalize Feed (${selectedMovies.size}/3)`}
                        </button>

                        <div className="movie-grid">
                            {starterMovies.map((title, index) => {
                                const isSelected = selectedMovies.has(title);
                                return (
                                    <div
                                        key={index}
                                        onClick={() => toggleSelection(title)}
                                        style={{
                                            cursor: 'pointer',
                                            border: isSelected ? '4px solid #e50914' : '4px solid transparent',
                                            borderRadius: '10px',
                                            transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                                            transition: 'all 0.2s',
                                            position: 'relative'
                                        }}
                                    >
                                        <MovieCard
                                            title={title}
                                            posterPath={posters?.[title]}
                                            disableLink={true}
                                        />
                                        {isSelected && (
                                            <div style={{
                                                position: 'absolute', top: '10px', right: '10px',
                                                background: '#e50914', borderRadius: '50%', padding: '5px',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                width: '30px', height: '30px', boxShadow: '0 2px 5px rgba(0,0,0,0.5)'
                                            }}>
                                                <span style={{ color: 'white', fontWeight: 'bold' }}>✓</span>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* Recommendations Section (User Only) */}
                {user && !showOnboarding && recommendedMovies.length > 0 && (
                    <section style={{ marginBottom: '3rem' }}>
                        <h2 style={{ borderLeft: '4px solid var(--primary-color)', paddingLeft: '15px', marginBottom: '20px' }}>Recommended for You</h2>
                        <div className="movie-grid">
                            {recommendedMovies.map((title, index) => (
                                <MovieCard
                                    key={index}
                                    title={title}
                                    posterPath={posters?.[title]}
                                />
                            ))}
                        </div>
                    </section>
                )}

                {/* Trending / General Suggestions (Everyone) */}
                <section>
                    <h2 style={{ borderLeft: '4px solid var(--primary-color)', paddingLeft: '15px', marginBottom: '20px' }}>
                        {user ? "More Suggestions" : "Trending Now"}
                    </h2>

                    {loading ? (
                        <div className="movie-grid">
                            {[...Array(10)].map((_, i) => (
                                <SkeletonCard key={i} />
                            ))}
                        </div>
                    ) : (
                        <div className="movie-grid">
                            {suggestions.map((title, index) => (
                                <MovieCard
                                    key={index}
                                    title={title}
                                    posterPath={posters[title]}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Features (Guest Only) */}
            {!user && (
                <section className="features-section" style={{ marginTop: '50px' }}>
                    <div className="features-grid">
                        <div className="feature-card">
                            <FaMagic className="feature-icon" />
                            <h3 className="feature-title">Smart Recommendations</h3>
                            <p className="feature-text">Our AI-powered engine analyzes your preferences to suggest movies you'll actually love.</p>
                        </div>
                        <div className="feature-card">
                            <FaFilm className="feature-icon" />
                            <h3 className="feature-title">Vast Library</h3>
                            <p className="feature-text">Explore a massive database of movies with detailed information, trailers, and reviews.</p>
                        </div>
                        <div className="feature-card">
                            <FaHeart className="feature-icon" />
                            <h3 className="feature-title">Personalized Watchlist</h3>
                            <p className="feature-text">Save movies for later and keep track of everything you want to watch in one place.</p>
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
};

export default Home;
