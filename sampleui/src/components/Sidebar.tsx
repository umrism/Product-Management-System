import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar: React.FC = () => {
    return (
        <nav className="app-sidebar">
            <ul>
                <li>
                    <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
                        Dashboard
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/settings" className={({ isActive }) => isActive ? 'active' : ''}>
                        Settings (Future)
                    </NavLink>
                </li>
                {/* <li>
                    <NavLink to="/logout" className={({ isActive }) => isActive ? 'active' : ''}>
                        Logout
                    </NavLink>
                </li> */}
            </ul>
        </nav>
    );
};

export default Sidebar;