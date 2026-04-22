import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { getPostLoginRoute } from '../utils/tasteProfile';

const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [terms, setTerms] = useState(false);
    const [error, setError] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (password.length < 8) {
            setError('Password must be at least 8 characters long.');
            return;
        }
        if (!terms) {
            setError('You must agree to the terms.');
            return;
        }
        try {
            const response = await register(username, email, password, terms);
            navigate(getPostLoginRoute(response.user));
        } catch (err) {
            setError(err.message || 'Failed to register');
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
                <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Sign Up</h2>
                {error && <div style={{ background: '#e87c03', padding: '10px', borderRadius: '4px', marginBottom: '15px' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        className="form-input"
                    />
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
                            style={{ paddingRight: '42px', marginBottom: 0 }}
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
                    <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
                        <input
                            type="checkbox"
                            checked={terms}
                            onChange={(e) => setTerms(e.target.checked)}
                            id="terms"
                            style={{ marginRight: '10px', width: 'auto' }}
                        />
                        <label htmlFor="terms" style={{ color: '#b3b3b3', fontSize: '0.9rem' }}>I agree to the Terms</label>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1rem' }}>Register</button>

                    <div style={{ marginTop: '20px', color: '#b3b3b3' }}>
                        Already have an account? <Link to="/login" style={{ color: 'white', fontWeight: 'bold' }}>Sign in now</Link>.
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
