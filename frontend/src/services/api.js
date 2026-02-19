const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  let res;
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch (err) {
    throw new Error('Cannot reach server. Is the backend running on port 8000?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const authApi = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: (token) =>
    request('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    }),
  logout: () => request('/auth/logout', { method: 'POST' }),
};

export const adminApi = {
  getUsers: (token) =>
    request('/admin/users', {
      headers: { Authorization: `Bearer ${token}` },
    }),
  updateRole: (token, uid, role) =>
    request(`/admin/users/${uid}/role`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ role }),
    }),
};

export const devApi = {
  makeMeAdmin: (token) =>
    request('/dev/make-admin', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }),
};

export function apiWithAuth(token) {
  return {
    get: (endpoint) =>
      request(endpoint, { headers: { Authorization: `Bearer ${token}` } }),
  };
}
