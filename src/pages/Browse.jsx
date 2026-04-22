import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FeedRow from '../components/FeedRow';
import TasteMovieCard from '../components/TasteMovieCard';
import api from '../services/api';

const Browse = () => {
    const [searchParams] = useSearchParams();
    const selectedGenre = searchParams.get('genre');
    
    const [overview, setOverview] = useState(null);
    const [genreMovies, setGenreMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError('');
            try {
                if (selectedGenre) {
                    // Fetch for a specific genre
                    const res = await api.get(`/api/movies_by_genre?genre=${encodeURIComponent(selectedGenre)}&limit=60`);
                    setGenreMovies(res.data.movies || []);
                } else {
                    // Fetch overview for all genres
                    const res = await api.get('/api/movies/genres_overview');
                    if (res.data.success) {
                        setOverview(res.data.genres_overview);
                    } else {
                        setError(res.data.message || 'Failed to load genres');
                    }
                }
            } catch (err) {
                setError('Unable to reach the server. Please try again later.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [selectedGenre]);

    if (loading) {
        return (
            <div className="browse-page loading">
                <div className="spinner"></div>
                <h2>Discovering {selectedGenre || 'genres'} for you...</h2>
            </div>
        );
    }

    if (error) {
        return (
            <div className="browse-page error">
                <div className="container" style={{ textAlign: 'center', paddingTop: '100px' }}>
                    <h1>Oops!</h1>
                    <p>{error}</p>
                    <button className="btn btn-primary" onClick={() => window.location.reload()}>Retry</button>
                </div>
            </div>
        );
    }

    return (
        <div className="browse-page">
            <div className="browse-header container">
                <h1 className="browse-title">
                    {selectedGenre ? `Genre: ${selectedGenre}` : 'Explore by Genre'}
                </h1>
                <p className="browse-subtitle">
                    {selectedGenre 
                        ? `Hand-picked ${selectedGenre} movies from our curated collection.` 
                        : 'Dive into our extensive library of movies categorized by genre.'}
                </p>
            </div>

            <div className="browse-content container">
                {selectedGenre ? (
                    <div className="movie-grid genre-grid-view">
                        {genreMovies.length > 0 ? (
                            genreMovies.map(movie => (
                                <TasteMovieCard key={movie.id} movie={movie} />
                            ))
                        ) : (
                            <p>No movies found for this genre.</p>
                        )}
                    </div>
                ) : (
                    overview && Object.entries(overview).map(([genre, movies]) => (
                        <div key={genre} style={{ marginBottom: '40px' }}>
                            <FeedRow 
                                title={genre} 
                                movies={movies} 
                                // Optional shortcut to see more
                                viewAllLink={`/browse?genre=${encodeURIComponent(genre)}`}
                            />
                        </div>
                    ))
                )}
            </div>
            
            <section className="browse-footer container" style={{ paddingBottom: '60px' }}>
                <p style={{ opacity: 0.5, fontSize: '0.9rem' }}>
                    Based on your local dataset and TMDB metadata.
                </p>
            </section>
        </div>
    );
};

export default Browse;
