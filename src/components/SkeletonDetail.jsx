import React from 'react';
import SkeletonCard from './SkeletonCard';

const SkeletonDetail = () => {
    return (
        <div style={{ padding: '2rem' }}>
            {/* Detail Section Skeleton */}
            <div className="movie-details" style={{ display: 'flex', gap: '2rem', marginBottom: '3rem' }}>
                <div className="skeleton-poster" style={{ width: '300px', height: '450px', flexShrink: 0 }}></div>
                <div style={{ flex: 1 }}>
                    <div className="skeleton-title"></div>
                    <div className="skeleton-text" style={{ width: '30%', marginBottom: '1rem' }}></div>
                    <div className="skeleton-text" style={{ width: '40%', marginBottom: '2rem' }}></div>

                    <div className="skeleton-text" style={{ width: '100%', marginBottom: '0.5rem' }}></div>
                    <div className="skeleton-text" style={{ width: '100%', marginBottom: '0.5rem' }}></div>
                    <div className="skeleton-text" style={{ width: '80%', marginBottom: '2rem' }}></div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div className="skeleton-button"></div>
                        <div className="skeleton-button"></div>
                    </div>
                </div>
            </div>

            {/* Recommendations Skeleton */}
            <section>
                <div className="skeleton-title" style={{ width: '250px', height: '30px', marginBottom: '20px' }}></div>
                {/* Reusing existing grid layout style from Recommend.jsx but generalized */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '2rem' }}>
                    {[...Array(6)].map((_, i) => (
                        <SkeletonCard key={i} />
                    ))}
                </div>
            </section>
        </div>
    );
};

export default SkeletonDetail;
