import React from 'react';

const SkeletonCard = () => {
    return (
        <div className="movie-card" style={{ border: 'none', background: 'transparent' }}>
            <div className="skeleton-poster"></div>
            <div className="skeleton-text"></div>
        </div>
    );
};

export default SkeletonCard;
