import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="app-footer">
            © {new Date().getFullYear()} Secure Product Application | Version 1.0
        </footer>
    );
};

export default Footer;