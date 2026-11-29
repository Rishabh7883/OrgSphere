import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { getAllTenants, createTenant, updateTenantStatus, deleteTenant } from '../../api/tenantApi';

const TenantManagement = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [tenants, setTenants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', domain: '', contactEmail: '' });
    const [formError, setFormError] = useState('');
    const [formLoading, setFormLoading] = useState(false);

    useEffect(() => {
        fetchTenants();
    }, []);

    const fetchTenants = async () => {
        try {
            const data = await getAllTenants();
            setTenants(data);
        } catch (err) {
            setError('Failed to load tenants');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setFormError('');
        setFormLoading(true);
        try {
            await createTenant(formData);
            setShowModal(false);
            setFormData({ name: '', domain: '', contactEmail: '' });
            fetchTenants();
        } catch (err) {
            setFormError(err.response?.data?.error || 'Failed to create tenant');
        } finally {
            setFormLoading(false);
        }
    };

    const handleStatusChange = async (id, status) => {
        try {
            await updateTenantStatus(id, status);
            fetchTenants();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this tenant?')) return;
        try {
            await deleteTenant(id);
            fetchTenants();
        } catch (err) {
            alert('Failed to delete tenant');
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

    return (
        <div className="min-h-screen bg-slate-50">

            {/* Navbar */}
            <nav className="bg-slate-900 px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">T</div>
                    <span className="text-white font-semibold text-lg">TenantFlow</span>
                    <span className="text-slate-400 text-sm ml-2">Super Admin</span>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/superadmin')} className="text-sm text-slate-300 hover:text-white transition">Dashboard</button>
                    <button onClick={handleLogout} className="text-sm text-slate-300 hover:text-white transition">Sign out</button>
                </div>
            </nav>

            <div className="max-w-6xl mx-auto px-8 py-10">

                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Tenants</h1>
                        <p className="text-slate-500 text-sm mt-1">Manage all organisations on the platform</p>
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-700 transition"
                    >
                        + Add Tenant
                    </button>
                </div>

                {/* Error */}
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
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Domain</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Contact</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tenants.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-12 text-slate-400 text-sm">
                                            No tenants yet — add your first one
                                        </td>
                                    </tr>
                                ) : (
                                    tenants.map((tenant) => (
                                        <tr key={tenant.id} className="border-b border-slate-50 hover:bg-slate-50 transition">
                                            <td className="px-6 py-4 text-sm font-medium text-slate-900">{tenant.name}</td>
                                            <td className="px-6 py-4 text-sm text-slate-500">{tenant.domain}</td>
                                            <td className="px-6 py-4 text-sm text-slate-500">{tenant.contactEmail}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColor(tenant.status)}`}>
                                                    {tenant.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    {tenant.status === 'ACTIVE' ? (
                                                        <button
                                                            onClick={() => handleStatusChange(tenant.id, 'SUSPENDED')}
                                                            className="text-xs text-orange-500 hover:text-orange-700 font-medium transition"
                                                        >
                                                            Suspend
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleStatusChange(tenant.id, 'ACTIVE')}
                                                            className="text-xs text-green-500 hover:text-green-700 font-medium transition"
                                                        >
                                                            Activate
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleDelete(tenant.id)}
                                                        className="text-xs text-red-400 hover:text-red-600 font-medium transition"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Create Tenant Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-semibold text-slate-900">Add New Tenant</h2>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">✕</button>
                        </div>

                        {formError && (
                            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm mb-4">
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleCreate} className="flex flex-col gap-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1.5">Organisation Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none focus:border-blue-400 focus:bg-white transition"
                                    placeholder="e.g. Axis Bank"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1.5">Domain</label>
                                <input
                                    type="text"
                                    value={formData.domain}
                                    onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none focus:border-blue-400 focus:bg-white transition"
                                    placeholder="e.g. axisbank.com"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1.5">Contact Email</label>
                                <input
                                    type="email"
                                    value={formData.contactEmail}
                                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none focus:border-blue-400 focus:bg-white transition"
                                    placeholder="admin@axisbank.com"
                                    required
                                />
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
                                    {formLoading ? 'Creating...' : 'Create Tenant'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TenantManagement;