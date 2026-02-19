import { useEffect, useMemo, useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../services/api';

export default function AdminDashboard() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingUid, setUpdatingUid] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      setLoading(true);
      setError('');
      try {
        const data = await adminApi.getUsers(token);
        if (!cancelled) {
          setUsers(Array.isArray(data.users) ? data.users : []);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e.message || 'Failed to load users.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadUsers();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const username = (u.username || '').toLowerCase();
      const email = (u.email || '').toLowerCase();
      return username.includes(q) || email.includes(q);
    });
  }, [users, search]);

  const changeRole = async (uid, role) => {
    setUpdatingUid(uid);
    setError('');
    try {
      const data = await adminApi.updateRole(token, uid, role);
      const updated = data.user;
      setUsers((prev) =>
        prev.map((u) => (u.uid === uid ? { ...u, role: updated.role } : u))
      );
    } catch (e) {
      setError(e.message || 'Failed to update role.');
    } finally {
      setUpdatingUid('');
    }
  };

  return (
    <div className="min-h-screen bg-brand-black text-white">
      <Navbar scrolled />

      <main className="pt-24 px-4 md:px-8 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Admin User Management</h1>
              <p className="text-sm text-gray-400 mt-1">
                Manage registered users. Password values below are hashed only.
              </p>
            </div>

            <div className="w-full md:w-[360px]">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by username or email"
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red"
              />
            </div>
          </div>

          {loading && (
            <div className="glass rounded-xl p-6 text-gray-300">Loading users...</div>
          )}

          {error && !loading && (
            <div className="rounded-xl bg-red-500/20 text-red-300 p-4">{error}</div>
          )}

          {!loading && !error && (
            <div className="glass rounded-xl border border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px]">
                  <thead className="bg-white/5">
                    <tr className="text-left text-sm text-gray-300">
                      <th className="px-4 py-3 font-medium">Username</th>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">Registration Date</th>
                      <th className="px-4 py-3 font-medium">Role</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                      <th className="px-4 py-3 font-medium">Password (Hashed)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                          No users found.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => (
                        <tr key={`${u.uid}-${u.email}`} className="border-t border-white/10 align-top">
                          <td className="px-4 py-3 text-sm">{u.username}</td>
                          <td className="px-4 py-3 text-sm text-gray-300">{u.email}</td>
                          <td className="px-4 py-3 text-sm text-gray-300">
                            {u.createdAt ? new Date(u.createdAt).toLocaleString() : 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span className="px-2 py-1 rounded bg-white/10">{u.role || 'user'}</span>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {u.role === 'admin' ? (
                              <button
                                type="button"
                                onClick={() => changeRole(u.uid, 'user')}
                                disabled={updatingUid === u.uid}
                                className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 disabled:opacity-50"
                              >
                                Make User
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => changeRole(u.uid, 'admin')}
                                disabled={updatingUid === u.uid}
                                className="px-3 py-1.5 rounded bg-brand-red hover:bg-brand-redDark disabled:opacity-50"
                              >
                                Make Admin
                              </button>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-300 font-mono break-all">
                            {u.password || 'N/A'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
