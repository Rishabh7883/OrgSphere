import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import axiosInstance from '../../api/axiosConfig';

const UserProfile = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { email, tenantId, role } = useSelector((state) => state.auth);

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState({ firstName: '', lastName: '' });
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const data = await axiosInstance.get('/api/users');
            // TENANT_USER gets only themselves
            const profile = Array.isArray(data.data) ? data.data[0] : data.data;
            setUser(profile);
            setFormData({
                firstName: profile.firstName,
                lastName: profile.lastName
            });
        } catch (err) {
            setError('Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setSaving(true);
        setSuccess('');
        setError('');
        try {
            await axiosInstance.put(`/api/users/${user.id}`, formData);
            setSuccess('Profile updated successfully');
            setEditing(false);
            fetchProfile();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    if (loading) return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
            <p className="text-slate-400">Loading...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50">

            {/* Navbar */}
            <nav className="bg-slate-900 px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">T</div>
                    <span className="text-white font-semibold text-lg">TenantFlow</span>
                    <span className="text-slate-400 text-sm ml-2">My Profile</span>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/tenantadmin')} className="text-sm text-slate-300 hover:text-white transition">Dashboard</button>
                    <button onClick={handleLogout} className="text-sm text-slate-300 hover:text-white transition">Sign out</button>
                </div>
            </nav>

            <div className="max-w-2xl mx-auto px-8 py-10">

                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
                    <p className="text-slate-500 text-sm mt-1">View and update your personal information</p>
                </div>

                {success && (
                    <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg text-sm mb-6">
                        ✓ {success}
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm mb-6">
                        ⚠ {error}
                    </div>
                )}

                {user && (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">

                        {/* Profile Header */}
                        <div className="bg-slate-900 px-8 py-8 flex items-center gap-5">
                            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                                {user.firstName[0]}{user.lastName[0]}
                            </div>
                            <div>
                                <h2 className="text-white text-xl font-semibold">
                                    {user.firstName} {user.lastName}
                                </h2>
                                <p className="text-slate-400 text-sm mt-1">{user.email}</p>
                            </div>
                        </div>

                        {/* Profile Details */}
                        <div className="px-8 py-6">

                            {!editing ? (
                                <>
                                    <div className="grid grid-cols-2 gap-6 mb-6">
                                        <div>
                                            <p className="text-xs font-medium text-slate-500 mb-1">First Name</p>
                                            <p className="text-sm font-medium text-slate-900">{user.firstName}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-slate-500 mb-1">Last Name</p>
                                            <p className="text-sm font-medium text-slate-900">{user.lastName}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-slate-500 mb-1">Email</p>
                                            <p className="text-sm font-medium text-slate-900">{user.email}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-slate-500 mb-1">Role</p>
                                            <p className="text-sm font-medium text-slate-900">{user.role}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-slate-500 mb-1">Organisation ID</p>
                                            <p className="text-sm font-medium text-slate-900">{user.tenantId}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-slate-500 mb-1">Status</p>
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${user.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {user.status}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => setEditing(true)}
                                        className="px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-700 transition"
                                    >
                                        Edit Profile
                                    </button>
                                </>
                            ) : (
                                <form onSubmit={handleUpdate} className="flex flex-col gap-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700 mb-1.5">First Name</label>
                                            <input
                                                type="text"
                                                value={formData.firstName}
                                                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none focus:border-blue-400 focus:bg-white transition"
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
                                                required
                                            />
                                        </div>
                                    </div>

                                    {/* Read only fields */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-slate-500 mb-1.5">Email (cannot change)</label>
                                            <input
                                                type="text"
                                                value={user.email}
                                                disabled
                                                className="w-full px-3.5 py-2.5 border border-slate-100 rounded-lg text-sm bg-slate-100 text-slate-400 cursor-not-allowed"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-500 mb-1.5">Role (cannot change)</label>
                                            <input
                                                type="text"
                                                value={user.role}
                                                disabled
                                                className="w-full px-3.5 py-2.5 border border-slate-100 rounded-lg text-sm bg-slate-100 text-slate-400 cursor-not-allowed"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex gap-3 mt-2">
                                        <button
                                            type="button"
                                            onClick={() => setEditing(false)}
                                            className="flex-1 py-2.5 border border-slate-200 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={saving}
                                            className={`flex-1 py-2.5 text-white text-sm font-medium rounded-lg transition
                                                ${saving ? 'bg-slate-400 cursor-not-allowed' : 'bg-slate-900 hover:bg-slate-700'}`}
                                        >
                                            {saving ? 'Saving...' : 'Save Changes'}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserProfile;