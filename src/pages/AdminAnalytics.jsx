import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Bar, Pie } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

const AdminAnalytics = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get('/admin/api/analytics');
                setData(res.data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div style={{ color: 'white', padding: '2rem' }}>Loading...</div>;
    if (!data) return null;

    const likedChartData = {
        labels: data.liked.labels,
        datasets: [{
            label: 'Likes',
            data: data.liked.data,
            backgroundColor: 'rgba(255, 99, 132, 0.5)',
        }]
    };

    const genreChartData = {
        labels: data.genres.labels,
        datasets: [{
            label: 'Movies',
            data: data.genres.data,
            backgroundColor: [
                'rgba(255, 99, 132, 0.5)',
                'rgba(54, 162, 235, 0.5)',
                'rgba(255, 206, 86, 0.5)',
                'rgba(75, 192, 192, 0.5)',
                'rgba(153, 102, 255, 0.5)',
            ],
        }]
    };

    return (
        <div style={{ padding: '2rem' }}>
            <h1>Analytics</h1>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div style={{ backgroundColor: '#222', padding: '1rem', borderRadius: '8px' }}>
                    <h3>Top Liked Movies</h3>
                    <Bar data={likedChartData} />
                </div>
                <div style={{ backgroundColor: '#222', padding: '1rem', borderRadius: '8px' }}>
                    <h3>Top Genres</h3>
                    <div style={{ width: '300px', margin: '0 auto' }}>
                        <Pie data={genreChartData} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminAnalytics;
