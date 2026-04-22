import { FaCheck } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const TasteMovieCard = ({
    movie,
    selectable = false,
    selected = false,
    onSelect,
    compact = false,
}) => {
    const navigate = useNavigate();

    const handleClick = () => {
        // Track the click interaction
        api.post('/api/movies/track_interaction', { 
            movie_title: movie.title, 
            type: 'click' 
        }).catch(() => {});

        if (selectable && onSelect) {
            onSelect(movie);
            return;
        }

        navigate(`/recommend?movie=${encodeURIComponent(movie.title)}`);
    };

    return (
        <article
            className={`taste-card${selected ? ' selected' : ''}${compact ? ' compact' : ''}`}
            onClick={handleClick}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    handleClick();
                }
            }}
        >
            <div className="taste-card-poster">
                <img
                    src={movie.poster_path || 'https://via.placeholder.com/300x450?text=No+Poster'}
                    alt={movie.title}
                />
                <div className="taste-card-overlay" />
                {(movie.language_label || movie.original_language) && (
                    <span className="taste-language-badge">
                        {movie.language_label || movie.original_language?.toUpperCase()}
                    </span>
                )}
                {selected && (
                    <span className="taste-card-check">
                        <FaCheck />
                    </span>
                )}
            </div>

            <div className="taste-card-body">
                <h3 className="taste-card-title">{movie.title}</h3>
                {movie.genres?.length > 0 && (
                    <p className="taste-card-meta">
                        {movie.genres.slice(0, compact ? 1 : 2).join(' • ')}
                    </p>
                )}
            </div>
        </article>
    );
};

export default TasteMovieCard;
