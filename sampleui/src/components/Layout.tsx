import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';

interface LayoutProps {
    networkId: string | null;
    
}

const Layout: React.FC<LayoutProps> = ({ networkId }) => {
    return (
        <div className="app-container">
            <Header networkId={networkId} />
            
            <div className="main-content-wrapper">
                <Sidebar />
                
                <main className="app-main">
                    
                    <div className="page-content">
                        {/* The current page content (DashboardPage or SettingsPage) goes here */}
                        <Outlet /> 
                    </div>
                </main>
            </div>
            
            <Footer />
        </div>
    );
};

export default Layout;