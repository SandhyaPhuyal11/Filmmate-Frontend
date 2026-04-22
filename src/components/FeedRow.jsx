import TasteMovieCard from './TasteMovieCard';

const FeedRow = ({ title, movies }) => (
    <section className="feed-row-section">
        <div className="feed-row-header">
            <h2 className="feed-row-title">{title}</h2>
        </div>

        <div className="feed-row-scroller">
            {movies.map((movie) => (
                <div key={`${title}-${movie.id || movie.title}`} className="feed-row-item">
                    <TasteMovieCard movie={movie} compact />
                </div>
            ))}
        </div>
    </section>
);

export default FeedRow;
