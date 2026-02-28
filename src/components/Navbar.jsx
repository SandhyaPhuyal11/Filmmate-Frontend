import { useEffect, useRef, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const debounceRef = useRef(null);
    const wrapperRef = useRef(null);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // Fetch suggestions as user types (debounced)
    const handleInputChange = (e) => {
        const val = e.target.value;
        setSearchTerm(val);
        setActiveIndex(-1);

        if (debounceRef.current) clearTimeout(debounceRef.current);

        if (val.trim().length < 2) {
            setSuggestions([]);
            setShowDropdown(false);
            return;
        }

        debounceRef.current = setTimeout(async () => {
            try {
                const res = await api.get(`/api/search?q=${encodeURIComponent(val.trim())}`);
                setSuggestions(res.data.results || []);
                setShowDropdown(true);
            } catch {
                setSuggestions([]);
            }
        }, 250);
    };

    // Navigate when user picks a suggestion
    const goToMovie = (title) => {
        setSearchTerm('');
        setSuggestions([]);
        setShowDropdown(false);
        navigate(`/recommend?movie=${encodeURIComponent(title)}`);
    };

    // Keyboard navigation inside dropdown
    const handleKeyDown = (e) => {
        if (!showDropdown || suggestions.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((prev) => Math.max(prev - 1, 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const selected = activeIndex >= 0 ? suggestions[activeIndex] : suggestions[0];
            if (selected) goToMovie(selected);
        } else if (e.key === 'Escape') {
            setShowDropdown(false);
        }
    };

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <nav className="navbar">
            <div className="logo">
                <Link to="/" className="navbar-brand">Filmmate</Link>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
                {/* Search with live dropdown */}
                <div ref={wrapperRef} style={{ position: 'relative', marginRight: '16px' }}>
                    <div className="navbar-search">
                        <input
                            type="text"
                            placeholder="Search movies..."
                            className="search-input"
                            value={searchTerm}
                            onChange={handleInputChange}
                            onKeyDown={handleKeyDown}
                            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                            autoComplete="off"
                        />
                        <FaSearch style={{ color: '#aaa', flexShrink: 0 }} />
                    </div>

                    {showDropdown && suggestions.length > 0 && (
                        <ul style={{
                            position: 'absolute',
                            top: 'calc(100% + 6px)',
                            left: 0,
                            right: 0,
                            background: '#1a1a1a',
                            border: '1px solid #333',
                            borderRadius: '10px',
                            listStyle: 'none',
                            margin: 0,
                            padding: '6px 0',
                            zIndex: 2000,
                            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                            minWidth: '260px',
                        }}>
                            {suggestions.map((title, i) => (
                                <li
                                    key={title}
                                    onMouseDown={() => goToMovie(title)}
                                    onMouseEnter={() => setActiveIndex(i)}
                                    style={{
                                        padding: '10px 16px',
                                        cursor: 'pointer',
                                        fontSize: '0.9rem',
                                        color: i === activeIndex ? '#fff' : '#ccc',
                                        background: i === activeIndex ? '#E50914' : 'transparent',
                                        borderRadius: i === activeIndex ? '6px' : '0',
                                        transition: 'background 0.15s',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                    }}
                                >
                                    <FaSearch style={{ fontSize: '0.75rem', opacity: 0.6 }} />
                                    {title}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="nav-links">
                    <Link to="/" className="nav-link">Home</Link>
                    {user ? (
                        <>
                            <Link to="/watchlist" className="nav-link">My List</Link>
                            <Link to="/profile" className="nav-link">Profile</Link>
                            <span className="nav-link" onClick={handleLogout}>Sign Out</span>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link btn btn-primary" style={{ padding: '8px 16px', marginLeft: '20px' }}>Sign In</Link>
                            <Link to="/admin/login" className="nav-link" style={{ color: '#e50914', marginLeft: '14px', fontSize: '0.85rem' }}>Admin</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
