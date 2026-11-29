import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { getAllUsers, createUser, updateUserStatus, deleteUser } from '../../api/userApi';

const UserManagement = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { email, tenantId, role  } = useSelector((state) => state.auth);

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        email: '', password: '', firstName: '', lastName: '', role: 'TENANT_USER'
    });
    const [formError, setFormError] = useState('');
    const [formLoading, setFormLoading] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const data = await getAllUsers();
            setUsers(data);
        } catch (err) {
            setError('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setFormError('');
        setFormLoading(true);
        try {
            await createUser(formData);
            setShowModal(false);
            setFormData({ email: '', password: '', firstName: '', lastName: '', role: 'TENANT_USER' });
            fetchUsers();
        } catch (err) {
            setFormError(err.response?.data?.error || 'Failed to create user');
        } finally {
            setFormLoading(false);
        }
    };

    const handleStatusChange = async (id, status) => {
        try {
            await updateUserStatus(id, status);
            fetchUsers();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            await deleteUser(id);
            fetchUsers();
        } catch (err) {
            alert('Failed to delete user');
        }
    };

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    const statusColor = (status) => {
        if (status === 'ACTIVE') return 'bg-green-100 text-green-700';
        if (status === 'SUSPENDED') return 'bg-red-100 text-red-700';
        return 'bg-slate-100 text-slate-600';
    };

    const isTenantAdmin = role === 'TENANT_ADMIN';

    return (
        <div className="min-h-screen bg-slate-50">

            {/* Navbar */}
            <nav className="bg-slate-900 px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">T</div>
                    <span className="text-white font-semibold text-lg">TenantFlow</span>
                    <span className="text-slate-400 text-sm ml-2">{role === 'TENANT_ADMIN' ? 'Tenant Admin' : 'Tenant User'}</span>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/tenantadmin')} className="text-sm text-slate-300 hover:text-white transition">Dashboard</button>
                    <button onClick={handleLogout} className="text-sm text-slate-300 hover:text-white transition">Sign out</button>
                </div>
            </nav>

            <div className="max-w-6xl mx-auto px-8 py-10">

                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Users</h1>
                        <p className="text-slate-500 text-sm mt-1">Manage users within your organisation</p>
                    </div>
                    {isTenantAdmin && (
                        <button
                            onClick={() => setShowModal(true)}
                            className="px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-700 transition"
                        >
                            + Add User
                        </button>
                    )}
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm mb-6">
                        {error}
                    </div>
                )}

                {/* Table */}
                {loading ? (
                    <div className="text-center py-20 text-slate-400">Loading...</div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-100">
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Name</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Email</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Role</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                                    {isTenantAdmin && (
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {users.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-12 text-slate-400 text-sm">
                                            No users yet — add your first one
                                        </td>
                                    </tr>
                                ) : (
                                    users.map((user) => (
                                        <tr key={user.id} className="border-b border-slate-50 hover:bg-slate-50 transition">
                                            <td className="px-6 py-4 text-sm font-medium text-slate-900">
                                                {user.firstName} {user.lastName}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-500">{user.email}</td>
                                            <td className="px-6 py-4 text-sm text-slate-500">{user.role}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColor(user.status)}`}>
                                                    {user.status}
                                                </span>
                                            </td>
                                            {isTenantAdmin && (
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        {user.status === 'ACTIVE' ? (
                                                            <button
                                                                onClick={() => handleStatusChange(user.id, 'SUSPENDED')}
                                                                className="text-xs text-orange-500 hover:text-orange-700 font-medium transition"
                                                            >
                                                                Suspend
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleStatusChange(user.id, 'ACTIVE')}
                                                                className="text-xs text-green-500 hover:text-green-700 font-medium transition"
                                                            >
                                                                Activate
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => handleDelete(user.id)}
                                                            className="text-xs text-red-400 hover:text-red-600 font-medium transition"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Create User Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-semibold text-slate-900">Add New User</h2>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">✕</button>
                        </div>

                        {formError && (
                            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm mb-4">
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleCreate} className="flex flex-col gap-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-700 mb-1.5">First Name</label>
                                    <input
                                        type="text"
                                        value={formData.firstName}
                                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none focus:border-blue-400 focus:bg-white transition"
                                        placeholder="John"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Last Name</label>
                                    <input
                                        type="text"
                                        value={formData.lastName}
                                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none focus:border-blue-400 focus:bg-white transition"
                                        placeholder="Doe"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1.5">Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none focus:border-blue-400 focus:bg-white transition"
                                    placeholder="john@hdfc.com"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1.5">Password</label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none focus:border-blue-400 focus:bg-white transition"
                                    placeholder="Set a password"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1.5">Role</label>
                                <select
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none focus:border-blue-400 focus:bg-white transition"
                                >
                                    <option value="TENANT_USER">Tenant User</option>
                                    <option value="TENANT_ADMIN">Tenant Admin</option>
                                </select>
                            </div>
                            <div className="flex gap-3 mt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-2.5 border border-slate-200 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={formLoading}
                                    className={`flex-1 py-2.5 text-white text-sm font-medium rounded-lg transition
                                        ${formLoading ? 'bg-slate-400 cursor-not-allowed' : 'bg-slate-900 hover:bg-slate-700'}`}
                                >
                                    {formLoading ? 'Creating...' : 'Create User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;