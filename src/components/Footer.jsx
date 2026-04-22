import React from 'react';
import { FaFilm } from 'react-icons/fa';
import { Link, useLocation } from 'react-router-dom';

const Footer = () => {
    const location = useLocation();

    // Show footer on all pages including admin pages

    return (
        <footer className="site-footer">
            <div className="footer-container">
                {/* Brand */}
                <div className="footer-brand">
                    <div className="footer-logo">
                        <FaFilm className="footer-logo-icon" />
                        <span className="footer-logo-text">Filmmate</span>
                        <span className="footer-emoji">🎬</span>
                    </div>
                    <p className="footer-tagline">Find your next favorite movie.</p>
                </div>

                {/* Divider */}
                <div className="footer-divider" />


                {/* Copyright */}
                <div className="footer-bottom">
                    <p className="footer-copyright">&copy; 2026 Filmmate</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
