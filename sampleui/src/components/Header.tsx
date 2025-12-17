import React from 'react';

interface HeaderProps {
    networkId: string | null;
}

const Header: React.FC<HeaderProps> = ({ networkId }) => {
    return (
        <header className="app-header">
            <div className="logo">Secure Dashboard</div>
            <div className="user-info">
                Welcome, **{networkId || 'Guest'}**
            </div>
        </header>
    );
};

export default Header;