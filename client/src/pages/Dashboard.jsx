import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { Users, Upload, LogOut, LayoutDashboard } from 'lucide-react';

const Dashboard = () => {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname.includes(path);

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <div className="w-64 bg-white shadow-lg">
                <div className="p-6 border-b">
                    <h1 className="text-2xl font-bold text-indigo-600 flex items-center">
                        <LayoutDashboard className="mr-2" />
                        TaskMgr
                    </h1>
                </div>
                <nav className="mt-6">
                    <Link
                        to="/dashboard/agents"
                        className={`flex items-center px-6 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors ${isActive('agents') ? 'bg-indigo-50 text-indigo-600 border-r-4 border-indigo-600' : ''}`}
                    >
                        <Users className="h-5 w-5 mr-3" />
                        Manage Agents
                    </Link>
                    <Link
                        to="/dashboard/upload"
                        className={`flex items-center px-6 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors ${isActive('upload') ? 'bg-indigo-50 text-indigo-600 border-r-4 border-indigo-600' : ''}`}
                    >
                        <Upload className="h-5 w-5 mr-3" />
                        Upload & Distribute
                    </Link>
                </nav>
                <div className="absolute bottom-0 w-64 p-4 border-t bg-gray-50">
                    <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    >
                        <LogOut className="h-5 w-5 mr-3" />
                        Logout
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto">
                <header className="bg-white shadow px-6 py-4">
                    <h2 className="text-xl font-semibold text-gray-800">
                        {isActive('agents') ? 'Agent Management' : isActive('upload') ? 'Upload & Distribution' : 'Dashboard'}
                    </h2>
                </header>
                <main className="p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Dashboard;
