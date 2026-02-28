import React from 'react';

const SkeletonReview = () => {
    return (
        <li style={{ backgroundColor: '#222', padding: '1rem', marginBottom: '1rem', borderRadius: '8px' }}>
            <div className="skeleton-text" style={{ width: '40%', height: '24px', marginBottom: '10px' }}></div>
            <div className="skeleton-text" style={{ width: '100%', marginBottom: '0.5rem' }}></div>
            <div className="skeleton-text" style={{ width: '90%', marginBottom: '1rem' }}></div>
            <div className="skeleton-text" style={{ width: '20%', height: '14px' }}></div>
        </li>
    );
};

export default SkeletonReview;
