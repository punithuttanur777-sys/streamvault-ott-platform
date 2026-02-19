import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    usernameOrEmail: '',
    password: '',
    rememberMe: false,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.usernameOrEmail.trim()) next.usernameOrEmail = 'Username or email is required';
    if (!form.password) next.password = 'Password is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || loading) return;
    setLoading(true);
    setErrors({});
    try {
      await login({
        usernameOrEmail: form.usernameOrEmail.trim(),
        password: form.password,
        rememberMe: form.rememberMe,
      });
      navigate('/browse', { replace: true });
    } catch (err) {
      setErrors({ submit: err.message || 'Login failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-black">
      <header className="p-6">
        <Link to="/" className="text-2xl font-bold text-brand-red">
          StreamVault
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-8">
        <div className="w-full max-w-md">
          <div className="glass rounded-2xl p-8 md:p-10 shadow-2xl">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Sign in</h1>
            <p className="text-gray-400 mb-6">Welcome back to StreamVault.</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {errors.submit && (
                <div className="p-3 rounded-lg bg-red-500/20 text-red-300 text-sm">
                  {errors.submit}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Username or Email
                </label>
                <input
                  type="text"
                  name="usernameOrEmail"
                  value={form.usernameOrEmail}
                  onChange={handleChange}
                  placeholder="johndoe or you@example.com"
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent"
                  autoComplete="username"
                />
                {errors.usernameOrEmail && (
                  <p className="mt-1 text-sm text-red-400">{errors.usernameOrEmail}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent"
                  autoComplete="current-password"
                />
                {errors.password && (
                  <p className="mt-1 text-sm text-red-400">{errors.password}</p>
                )}
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={form.rememberMe}
                  onChange={handleChange}
                  className="rounded border-white/20 bg-white/5 text-brand-red focus:ring-brand-red"
                />
                <span className="text-sm text-gray-400">Remember me</span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-brand-red text-white font-semibold hover:bg-brand-redDark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <p className="mt-6 text-center text-gray-400 text-sm">
              New to StreamVault?{' '}
              <Link to="/register" className="text-brand-red hover:underline font-medium">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
