import React from 'react';
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>

                <div className="social-links" style={{ marginBottom: '20px', display: 'flex', gap: '20px' }}>
                    <a href="#" style={{ color: 'white', fontSize: '1.5rem' }}><FaFacebookF /></a>
                    <a href="#" style={{ color: 'white', fontSize: '1.5rem' }}><FaInstagram /></a>
                    <a href="#" style={{ color: 'white', fontSize: '1.5rem' }}><FaTwitter /></a>
                    <a href="#" style={{ color: 'white', fontSize: '1.5rem' }}><FaYoutube /></a>
                </div>

                <div className="footer-links-grid" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '20px',
                    width: '100%',
                    marginBottom: '30px',
                    fontSize: '0.9rem'
                }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <a href="#" style={{ color: '#757575', textDecoration: 'none' }}>Audio Description</a>
                        <a href="#" style={{ color: '#757575', textDecoration: 'none' }}>Investor Relations</a>
                        <a href="#" style={{ color: '#757575', textDecoration: 'none' }}>Legal Notices</a>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <a href="#" style={{ color: '#757575', textDecoration: 'none' }}>Help Center</a>
                        <a href="#" style={{ color: '#757575', textDecoration: 'none' }}>Jobs</a>
                        <a href="#" style={{ color: '#757575', textDecoration: 'none' }}>Cookie Preferences</a>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <a href="#" style={{ color: '#757575', textDecoration: 'none' }}>Gift Cards</a>
                        <a href="#" style={{ color: '#757575', textDecoration: 'none' }}>Terms of Use</a>
                        <a href="#" style={{ color: '#757575', textDecoration: 'none' }}>Corporate Information</a>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <a href="#" style={{ color: '#757575', textDecoration: 'none' }}>Media Center</a>
                        <a href="#" style={{ color: '#757575', textDecoration: 'none' }}>Privacy</a>
                        <a href="#" style={{ color: '#757575', textDecoration: 'none' }}>Contact Us</a>
                    </div>
                </div>

                <div className="service-code" style={{ marginBottom: '20px' }}>
                    <button style={{
                        background: 'transparent',
                        border: '1px solid #757575',
                        color: '#757575',
                        padding: '5px 10px',
                        cursor: 'pointer'
                    }}>
                        Service Code
                    </button>
                </div>

                <div className="copyright" style={{ fontSize: '0.8rem', color: '#757575' }}>
                    &copy; 2026 Filmmate. All User Rights Reserved.
                </div>

                <div className="powered-by" style={{ marginTop: '10px', fontSize: '0.8rem', color: '#757575' }}>
                    <span>Powered by</span>
                    <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" style={{ color: '#90cea1', marginLeft: '5px' }}>TMDB</a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
