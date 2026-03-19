import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import RightPanel from './RightPanel';
import { AnimatedPage } from '../ui/Motion';

function Layout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();

    return (
        <div className="app-layout">
            <div
                className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
                onClick={() => setSidebarOpen(false)}
            />
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <main className="main-content">
                <div className="main-shell">
                    <Navbar onMenuClick={() => setSidebarOpen(true)} />
                    <AnimatePresence mode="wait">
                        <AnimatedPage key={location.pathname} className="page-content">
                            <Outlet />
                        </AnimatedPage>
                    </AnimatePresence>
                </div>
                <RightPanel />
            </main>
        </div>
    );
}

export default Layout;
