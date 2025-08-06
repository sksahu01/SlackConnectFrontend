import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const { user, logout } = useAuth();

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <div className="w-64 bg-white shadow-md">
                <div className="p-4">
                    <h1 className="text-xl font-bold text-slack-primary">Slack Connect</h1>
                    <p className="text-sm text-gray-600 mt-1">{user?.teamName}</p>
                </div>

                <nav className="mt-4">
                    <NavLink
                        to="/dashboard"
                        className={({ isActive }) =>
                            `block px-4 py-2 text-sm hover:bg-gray-100 ${isActive ? 'bg-slack-primary text-white hover:bg-purple-800' : 'text-gray-700'
                            }`
                        }
                    >
                        📊 Dashboard
                    </NavLink>

                    <NavLink
                        to="/message"
                        className={({ isActive }) =>
                            `block px-4 py-2 text-sm hover:bg-gray-100 ${isActive ? 'bg-slack-primary text-white hover:bg-purple-800' : 'text-gray-700'
                            }`
                        }
                    >
                        💬 Send Message
                    </NavLink>

                    <NavLink
                        to="/scheduled"
                        className={({ isActive }) =>
                            `block px-4 py-2 text-sm hover:bg-gray-100 ${isActive ? 'bg-slack-primary text-white hover:bg-purple-800' : 'text-gray-700'
                            }`
                        }
                    >
                        📅 Scheduled Messages
                    </NavLink>
                </nav>

                <div className="absolute bottom-4 left-4 right-4">
                    <div className="border-t pt-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-900">{user?.userName}</p>
                                <p className="text-xs text-gray-500">Connected</p>
                            </div>
                            <button
                                onClick={logout}
                                className="text-xs text-gray-400 hover:text-gray-600"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main content */}
            <div className="flex-1 overflow-auto">
                <main className="p-6">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;
