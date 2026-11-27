import api from './api';

export async function signUpAndLogin({ name, email, password }) {
  // 1. create the user account -> POST /api/users
  await api.post('/users', { name, email, password });

  // 2. log the user in -> POST /api/users/signin
  return signIn({ email, password });
}

export async function signIn({ email, password }) {
  const { data } = await api.post('/users/signin', { email, password });

  if (data.token) {
    localStorage.setItem('token', data.token);
  }
  return data;
}

export async function logout() {
  try {
    await api.post('/users/signout'); // requires the token, handled by the interceptor
  } finally {
    localStorage.removeItem('token');
  }
}

export const getMe = async () => (await api.get('/users/me')).data;