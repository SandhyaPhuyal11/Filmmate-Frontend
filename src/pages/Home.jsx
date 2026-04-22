import { useEffect } from 'react';
import { FaFilm, FaHeart, FaMagic } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPostLoginRoute } from '../utils/tasteProfile';

const Home = () => {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (authLoading || !user) return;
        navigate(getPostLoginRoute(user), { replace: true });
    }, [authLoading, navigate, user]);

    if (user && authLoading) {
        return (
            <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (user) {
        return null;
    }

    return (
        <div>
            <header className="hero-section">
                <div className="container">
                    <h1 className="hero-title">Unlimited movies, TV shows, and more.</h1>
                    <p className="hero-subtitle">
                        Sign in, choose the movies you already love, and let Filmmate build a
                        personalized feed for yourself.
                    </p>

                    <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Link
                            to="/register"
                            className="btn btn-primary btn-glow"
                            style={{ fontSize: '1.2rem', padding: '12px 30px', borderRadius: '4px' }}
                        >
                            Get Started
                        </Link>
                        <Link
                            to="/login"
                            className="btn btn-outline"
                            style={{ fontSize: '1.2rem', padding: '12px 30px', borderRadius: '4px' }}
                        >
                            Sign In
                        </Link>
                    </div>
                </div>
            </header>

            <section className="features-section">
                <h2 className="features-heading">Why Choose FilmMate?</h2>
                <div className="features-grid">
                    <div className="feature-card">
                        <div className="feature-icon-wrapper">
                            <FaMagic className="feature-icon" />
                        </div>
                        <h3 className="feature-title">Taste-Driven Onboarding</h3>
                        <p className="feature-text">
                            Start with a cinematic poster wall and teach Filmmate your taste before we
                            recommend anything.
                        </p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon-wrapper">
                            <FaFilm className="feature-icon" />
                        </div>
                        <h3 className="feature-title">Global Movie Mix</h3>
                        <p className="feature-text">
                            Browse the best movies handpicked to match every taste, all in one hub.
                        </p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon-wrapper">
                            <FaHeart className="feature-icon" />
                        </div>
                        <h3 className="feature-title">Rows That Feel Personal</h3>
                        <p className="feature-text">
                            Your feed reshapes itself around the genres and languages you picked, not a
                            one-size-fits-all trending list.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
