import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../redux/slices/authSlice';

const SuperAdminDashboard = () => {
    const { email } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-slate-50">

            {/* Navbar */}
            <nav className="bg-slate-900 px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                        T
                    </div>
                    <span className="text-white font-semibold text-lg">TenantFlow</span>
                    <span className="text-slate-400 text-sm ml-2">Super Admin</span>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-slate-400 text-sm">{email}</span>
                    <button
                        onClick={handleLogout}
                        className="text-sm text-slate-300 hover:text-white transition"
                    >
                        Sign out
                    </button>
                </div>
            </nav>

            {/* Content */}
            <div className="max-w-6xl mx-auto px-8 py-10">

                {/* Welcome */}
                <div className="mb-10">
                    <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage your tenants and platform settings</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-3 gap-6 mb-10">
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
                        <p className="text-sm text-slate-500 mb-1">Total Tenants</p>
                        <p className="text-3xl font-bold text-slate-900">2</p>
                        <p className="text-xs text-green-500 mt-1">↑ Active</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
                        <p className="text-sm text-slate-500 mb-1">Platform Status</p>
                        <p className="text-3xl font-bold text-slate-900">Live</p>
                        <p className="text-xs text-green-500 mt-1">↑ All services running</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
                        <p className="text-sm text-slate-500 mb-1">Your Role</p>
                        <p className="text-3xl font-bold text-slate-900">Admin</p>
                        <p className="text-xs text-blue-500 mt-1">Full access</p>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                    <h2 className="text-base font-semibold text-slate-900 mb-4">Quick Actions</h2>
                    <div className="flex gap-4">
                        <button
                            onClick={() => navigate('/superadmin/tenants')}
                            className="px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-700 transition"
                        >
                            Manage Tenants
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SuperAdminDashboard;