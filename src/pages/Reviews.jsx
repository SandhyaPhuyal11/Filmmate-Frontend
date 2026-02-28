import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

import SkeletonReview from '../components/SkeletonReview';

const Reviews = () => {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [reviews, setReviews] = useState({ user_reviews: [], all_reviews: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
            return;
        }

        if (user) {
            const fetchData = async () => {
                try {
                    const res = await api.get('/api/reviews');
                    setReviews(res.data);
                } catch (error) {
                    console.error("Error fetching reviews", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchData();
        }
    }, [user, authLoading, navigate]);

    if (loading) {
        return (
            <div style={{ padding: '2rem' }}>
                <h1 style={{ marginBottom: '2rem' }}>Reviews</h1>
                <section style={{ marginBottom: '3rem' }}>
                    <h2>My Reviews</h2>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {[...Array(3)].map((_, i) => <SkeletonReview key={i} />)}
                    </ul>
                </section>
                <section>
                    <h2>All Reviews</h2>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {[...Array(5)].map((_, i) => <SkeletonReview key={i} />)}
                    </ul>
                </section>
            </div>
        );
    }

    return (
        <div style={{ padding: '2rem' }}>
            <h1 style={{ marginBottom: '2rem' }}>Reviews</h1>

            <section style={{ marginBottom: '3rem' }}>
                <h2>My Reviews</h2>
                {reviews.user_reviews.length > 0 ? (
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {reviews.user_reviews.map((r, i) => (
                            <li key={i} style={{ backgroundColor: '#222', padding: '1rem', marginBottom: '1rem', borderRadius: '8px' }}>
                                <h4>{r.movie_name}</h4>
                                <p>{r.review_text}</p>
                                <small style={{ color: '#999' }}>Status: {r.status || 'Pending'}</small>
                            </li>
                        ))}
                    </ul>
                ) : <p>You haven't written any reviews yet.</p>}
            </section>

        </div>
    );
};

export default Reviews;
