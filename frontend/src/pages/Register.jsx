import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    phone: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));

    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  // ---------- FRONTEND VALIDATION ----------
  const validate = () => {
    const next = {};

    if (!form.username.trim()) next.username = 'Username is required';
    else if (form.username.length < 2)
      next.username = 'At least 2 characters';

    if (!form.email.trim()) next.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      next.email = 'Invalid email';

    if (!form.password) next.password = 'Password is required';
    else if (form.password.length < 6)
      next.password = 'At least 6 characters';

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  // ---------- SUBMIT ----------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate() || loading) return;

    setLoading(true);
    setErrors({});

    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
      });
      // after registration, send user to login or browse
      navigate('/login');
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        submit: err.message || 'Registration failed',
      }));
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
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              Create an account
            </h1>

            <p className="text-gray-400 mb-6">
              Start streaming in seconds.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* GLOBAL ERROR */}
              {errors.submit && (
                <div className="p-3 rounded-lg bg-red-500/20 text-red-300 text-sm">
                  {errors.submit}
                </div>
              )}

              {/* USERNAME */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Username
                </label>

                <input
                  type="text"
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="johndoe"
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red"
                />

                {errors.username && (
                  <p className="mt-1 text-sm text-red-400">
                    {errors.username}
                  </p>
                )}
              </div>

              {/* EMAIL */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red"
                />

                {errors.email && (
                  <p className="mt-1 text-sm text-red-400">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* PASSWORD */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red"
                />

                {errors.password && (
                  <p className="mt-1 text-sm text-red-400">
                    {errors.password}
                  </p>
                )}
              </div>

              {/* PHONE */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Phone (optional)
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 9876543210"
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red"
                />
              </div>

              {/* BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-brand-red text-white font-semibold hover:bg-red-700 transition disabled:opacity-50"
              >
                {loading ? 'Creating account…' : 'Create account'}
              </button>
            </form>

            <p className="mt-6 text-center text-gray-400 text-sm">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-brand-red hover:underline font-medium"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
