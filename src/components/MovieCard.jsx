import api from '../services/api';
import { useNavigate } from 'react-router-dom';

const MovieCard = ({ title, posterPath, onClick, disableLink }) => {
    const navigate = useNavigate();

    const handleClick = async () => {
        if (disableLink) return;
        
        // Track the view interaction
        try {
            api.post('/api/movies/track_interaction', { 
                movie_title: title, 
                type: 'view' 
            });
        } catch (err) {
            console.error("View tracking failed", err);
        }

        if (onClick) {
            onClick();
        } else {
            navigate(`/recommend?movie=${encodeURIComponent(title)}`);
        }
    };

    return (
        <div className="movie-card" onClick={handleClick}>
            <div className="card-img-container">
                <img
                    src={posterPath || 'https://via.placeholder.com/200x300?text=No+Image'}
                    alt={title}
                />
            </div>
            <div className="card-body">
                <h5 className="card-title">{title}</h5>
            </div>
        </div>
    );
};

export default MovieCard;
