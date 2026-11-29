import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginSuccess } from '../../redux/slices/authSlice';
import { login } from '../../api/authApi';

const LoginPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const data = await login(email, password);
            dispatch(loginSuccess({
                token: data.token,
                role: data.role,
                tenantId: data.tenantId,
                email: email,
            }));
            if (data.role === 'SUPER_ADMIN') {
                navigate('/superadmin');
            } else {
                navigate('/tenantadmin');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen font-sans">

            {/* Left Panel */}
            <div className="hidden lg:flex w-5/12 bg-slate-900 flex-col justify-center px-16">
                <div className="max-w-sm">
                    <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-white text-2xl font-bold mb-6">
                        T
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-4">
                        TenantFlow
                    </h1>
                    <p className="text-slate-400 text-sm leading-relaxed mb-10">
                        Multi-tenant platform for modern banking organisations.
                        Manage tenants, users, and access — all in one place.
                    </p>
                    <div className="flex flex-col gap-4">
                        {['Role-based access control', 'Tenant isolation', 'Secure JWT authentication'].map((f) => (
                            <div key={f} className="flex items-center gap-3 text-slate-300 text-sm">
                                <span className="text-blue-400 font-bold text-base">✓</span>
                                <span>{f}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Panel */}
            <div className="flex-1 flex items-center justify-center px-8 bg-white">
                <div className="w-full max-w-sm">

                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">
                            Welcome back
                        </h2>
                        <p className="text-slate-500 text-sm">
                            Sign in to your account to continue
                        </p>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm mb-5 flex items-center gap-2">
                            <span>⚠</span> {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="flex flex-col gap-5">
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1.5">
                                Email address
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-900 outline-none focus:border-blue-400 focus:bg-white transition"
                                placeholder="you@example.com"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1.5">
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-900 outline-none focus:border-blue-400 focus:bg-white transition"
                                placeholder="Enter your password"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-2.5 rounded-lg text-sm font-semibold text-white tracking-wide transition
                                ${loading
                                    ? 'bg-slate-400 cursor-not-allowed'
                                    : 'bg-slate-900 hover:bg-slate-700 cursor-pointer'
                                }`}
                        >
                            {loading ? 'Signing in...' : 'Sign in →'}
                        </button>
                    </form>

                    <p className="text-center text-xs text-slate-400 mt-8">
                        TenantFlow · Secure · Reliable · Scalable
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;