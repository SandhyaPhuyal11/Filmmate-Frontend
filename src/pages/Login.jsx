import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { getPostLoginRoute } from '../utils/tasteProfile';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        if (!email.trim() || !password.trim()) {
            setError('Please enter both email and password.');
            return;
        }

        try {
            const response = await login(email, password);
            navigate(getPostLoginRoute(response.user));
        } catch (err) {
            setError(err.message || 'Failed to login');
        }
    };

    return (
        <div className="hero-section" style={{ height: '90vh', background: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(https://assets.nflxext.com/ffe/siteui/vlv3/f841d4c7-10e1-40af-bcae-07a3f8dc141a/f6d7434e-d6de-4185-a6d4-c77a2d08737b/US-en-20220502-popsignuptwoweeks-perspective_alpha_website_medium.jpg) no-repeat center center/cover' }}>
            <div style={{
                background: 'rgba(0,0,0,0.75)',
                padding: '60px',
                borderRadius: '4px',
                width: '100%',
                maxWidth: '450px',
                textAlign: 'left'
            }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Sign In</h2>
                {error && <div style={{ background: '#e87c03', padding: '10px', borderRadius: '4px', marginBottom: '15px' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="form-input"
                    />
                    <div style={{ position: 'relative', marginBottom: '1rem' }}>
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="form-input"
                            style={{ paddingRight: '48px', marginBottom: 0 }}
                        />
                        <div
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                                position: 'absolute',
                                right: '12px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                cursor: 'pointer',
                                color: '#b3b3b3',
                                transition: 'color 0.2s',
                                display: 'flex',
                                alignItems: 'center'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
                            onMouseLeave={(e) => e.currentTarget.style.color = '#b3b3b3'}
                        >
                            {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', marginTop: '1rem', fontSize: '1rem' }}>Sign In</button>

                    <div style={{ marginTop: '20px', color: '#b3b3b3' }}>
                        New to Filmmate? <Link to="/register" style={{ color: 'white', fontWeight: 'bold' }}>Sign up now</Link>.
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
