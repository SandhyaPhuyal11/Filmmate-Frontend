import { useEffect, useRef, useState } from 'react';
import { FaChevronDown, FaSearch } from 'react-icons/fa';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getPostLoginRoute, hasTasteProfile } from '../utils/tasteProfile';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const isAdminPage = location.pathname.startsWith('/admin');
    const isLoginPage = location.pathname === '/admin/login';
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const debounceRef = useRef(null);
    const wrapperRef = useRef(null);

    // Genre dropdown state
    const [genres, setGenres] = useState([]);
    const [showGenreMenu, setShowGenreMenu] = useState(false);
    const genreMenuRef = useRef(null);

    // Fetch genres on mount
    useEffect(() => {
        api.get('/api/genres')
            .then(res => setGenres(res.data.genres || []))
            .catch(() => { });
    }, []);

    // Close menus on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (genreMenuRef.current && !genreMenuRef.current.contains(e.target)) {
                setShowGenreMenu(false);
            }
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleGenreSelect = (genre) => {
        setShowGenreMenu(false);
        navigate(`/browse?genre=${encodeURIComponent(genre)}`);
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleAdminLogout = async () => {
        try {
            await api.post('/admin/api/logout');
        } catch (_) { }
        navigate('/');
    };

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

    const goToMovie = (title) => {
        setSearchTerm('');
        setSuggestions([]);
        setShowDropdown(false);
        navigate(`/recommend?movie=${encodeURIComponent(title)}`);
    };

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
            if (selected) {
                const targetTitle = typeof selected === 'object' ? selected.title : selected;
                goToMovie(targetTitle);
            }
        } else if (e.key === 'Escape') {
            setShowDropdown(false);
        }
    };

    // Split genres into columns of 8 for mega-menu
    const chunkSize = 8;
    const genreColumns = [];
    for (let i = 0; i < genres.length; i += chunkSize) {
        genreColumns.push(genres.slice(i, i + chunkSize));
    }

    return (
        <nav className="navbar">
            <div className="logo">
                <Link to={user ? getPostLoginRoute(user) : '/'} className="navbar-brand">Filmmate</Link>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
                {/* Search bar with live suggestions */}
                {user && (
                    <div ref={wrapperRef} style={{ position: 'relative', marginRight: '16px' }}>
                    <div className="navbar-search">
                        <input
                            type="text"
                             placeholder="search by title, actor or director .."
                            className="search-input"
                            value={searchTerm}
                            onChange={handleInputChange}
                            onKeyDown={handleKeyDown}
                            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                            autoComplete="off"
                        />
                        <FaSearch style={{ color: '#aaa', flexShrink: 0 }} />
                    </div>

                    {showDropdown && (
                        <ul className="search-dropdown">
                            {suggestions.length > 0 ? (
                                suggestions.map((item, i) => {
                                    const isObj = typeof item === 'object';
                                    const displayLabel = isObj ? item.label : item;
                                    const targetTitle = isObj ? item.title : item;
                                    const typeBadge = isObj && item.type !== 'movie' ? item.type : null;
                                    const key = isObj ? `${item.title}-${item.label}` : item;

                                    return (
                                        <li
                                            key={key}
                                            onMouseDown={() => goToMovie(targetTitle)}
                                            onMouseEnter={() => setActiveIndex(i)}
                                            className={`search-suggestion-item${i === activeIndex ? ' active' : ''}`}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <FaSearch style={{ fontSize: '0.75rem', opacity: 0.6 }} />
                                                    {displayLabel}
                                                </span>
                                                {typeBadge && (
                                                    <span style={{ 
                                                        fontSize: '0.65rem', 
                                                        background: '#333', 
                                                        padding: '2px 6px', 
                                                        borderRadius: '4px',
                                                        textTransform: 'capitalize',
                                                        opacity: 0.8
                                                    }}>
                                                        {typeBadge === 'actor' ? '🎭 Actor' : '🎬 Director'}
                                                    </span>
                                                )}
                                            </div>
                                        </li>
                                    );
                                })
                            ) : (
                                <li className="search-suggestion-item" style={{ cursor: 'default', color: '#777', padding: '15px', textAlign: 'center' }}>
                                    <div>No movies found matching "{searchTerm}"</div>
                                </li>
                            )}
                        </ul>
                    )}
                </div>
                )}

                <div className="nav-links">
                    {(!isAdminPage || isLoginPage) && (
                        <Link to={user ? getPostLoginRoute(user) : '/'} className="nav-link">Home</Link>
                    )}

                    {/* Netflix-style Genre Mega-Menu */}
                    {user && (
                        <div
                            ref={genreMenuRef}
                            className="genre-nav-wrapper"
                            onMouseEnter={() => setShowGenreMenu(true)}
                            onMouseLeave={() => setShowGenreMenu(false)}
                        >
                            <Link to="/browse" className={`nav-link genre-trigger${showGenreMenu || location.pathname === '/browse' ? ' active' : ''}`}>
                                Browse
                                <FaChevronDown className={`genre-chevron${showGenreMenu ? ' open' : ''}`} />
                            </Link>

                            <div className={`genre-mega-menu${showGenreMenu ? ' visible' : ''}`}>
                                <div className="genre-menu-arrow" />
                                <div className="genre-menu-header">Movie Genres</div>
                                <div className="genre-columns">
                                    {genreColumns.map((column, idx) => (
                                        <div key={idx} className="genre-column">
                                            {column.map(g => (
                                                <div
                                                    key={g}
                                                    className="genre-item"
                                                    onClick={() => handleGenreSelect(g)}
                                                >
                                                    {g}
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {isAdminPage && !isLoginPage ? (
                        <>
                            <Link 
                                to="/admin/dashboard" 
                                className="nav-link" 
                                style={{ marginLeft: '20px' }}
                                onClick={() => window.dispatchEvent(new Event('adminHomeClicked'))}
                            >Dashboard</Link>
                            <button
                                onClick={handleAdminLogout}
                                className="nav-link btn btn-primary"
                                style={{ padding: '8px 16px', marginLeft: '20px' }}
                            >
                                Logout
                            </button>
                        </>
                    ) : user ? (
                        <>
                            <Link to="/watchlist" className="nav-link">My List</Link>
                            <Link to="/leaderboard" className="nav-link">Leaderboard</Link>
                            <Link to="/profile" className="nav-link">Profile</Link>
                            <span className="nav-link" onClick={handleLogout} style={{ cursor: 'pointer' }}>Sign Out</span>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="nav-link btn btn-primary"
                                style={{ padding: '8px 16px', marginLeft: '20px' }}
                            >
                                Sign In
                            </Link>
                            <Link
                                to="/admin/login"
                                className="nav-link"
                                style={{ color: '#e50914', marginLeft: '14px', fontSize: '0.85rem' }}
                            >
                                Admin
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
