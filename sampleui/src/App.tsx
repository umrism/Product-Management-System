import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import api, { setToken, clearToken } from './services/api'; 
import { isTokenExpired } from './utils/tokenUtils'; 
import Layout from './components/Layout'; // Import the new Layout component
import DashboardPage from './pages/DashboardPage'; // Import the new Page component
import './App.css'; 

// Global variable for the Network ID (Only needed here for the silent login)
//const NETWORK_ID_TO_LOGIN = "TESTDOMAIN\\userA"; 

const App: React.FC = () => {
    // ⭐ Global State: Managed here, used by Layout and routing logic
    const [isLoading, setIsLoading] = useState(true);
    const [statusMessage, setStatusMessage] = useState('Initializing...');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [networkId, setNetworkId] = useState<string | null>(null); 

    // --- Core Logic: Silent Auto-Login ---
    useEffect(() => {
        const initializeApp = async () => {
            setIsLoading(true);
            // const storageKey = 'accessToken';
            // const existingToken = localStorage.getItem(storageKey);

            const existingToken = localStorage.getItem('accessToken');
            const existingId = localStorage.getItem('networkId');

            // 1. Check Existing Valid Token
            if (existingToken && existingId && !isTokenExpired(existingToken)) {
                //setToken(existingToken); 
                setNetworkId(existingId); 
                setIsAuthenticated(true);
                setStatusMessage('Authentication successful. Session Restored.');
                setIsLoading(false);
                return; // Exit, as token is valid
            }

            // 2. Forced API Login (Token missing or expired)
            setStatusMessage('Attempting silent login to retrieve access token...');
            
            try {
                const response = await api.post('/auth/login');
                //const token = response.data.token;
                const { token, networkId: detectedId } = response.data;
                
                if (token) {
                    setToken(token, detectedId);
                    setNetworkId(detectedId);
                    setIsAuthenticated(true);
                    setStatusMessage('Login successful. Ready.');
                } else {
                    throw new Error("Token not found in login response.");
                }
            } catch (error:any) {
                clearToken();                
                setIsAuthenticated(false);
                // Extract error message from API if 401 or 400 occurs
                const errorMsg = error.response?.data?.message || 'Authentication Failed.';
                setStatusMessage(errorMsg);
                console.error('Initialization error:', error);
            } finally {
                setIsLoading(false);
            }
        };

        initializeApp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); 

    // --- Loading and Auth Render ---
    if (isLoading) {
        return <div className="loading-screen"><p>{statusMessage} Loading UI...</p></div>;
    }

    if (!isAuthenticated) {
        return (
            <div className="auth-failure">
                <h1>Authentication Required</h1>
                <p>🛑 Access Denied. {statusMessage}</p>
                <p>Please ensure the API is running on http://localhost:5097.</p>
            </div>
        );
    }

    // --- Router and Layout Render ---
    return (
        <BrowserRouter>
            <Routes>
                {/* The Route for the Layout component. It holds the Header, Sidebar, and Footer. */}
                <Route path="/" element={
                    <Layout 
                        networkId={networkId}                         
                    />
                }>
                    {/* Default Route: Redirect / to /dashboard */}
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    
                    {/* Main Dashboard Page (Content rendered inside Layout's <Outlet />) */}
                    <Route path="/dashboard" element={<DashboardPage />} />
                    
                    {/* Future Pages or Actions */}
                    <Route path="/settings" element={<h2>Settings Page Content (Under Construction)</h2>} />
                    <Route path="/logout" element={<h2>Logging out... (Implement clearToken logic here)</h2>} />
                    
                    {/* 404/Catch-all */}
                    <Route path="*" element={<h2>404 Page Not Found</h2>} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
};

export default App;