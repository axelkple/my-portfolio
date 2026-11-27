import { useState } from 'react';
import { useForm } from 'react-hook-form';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Props: onSuccess(user) is called after a successful sign-in
export default function SignIn({ onSuccess }) {
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const submit = async (values) => {
    setServerError('');
    try {
      const res = await fetch(`${API}/users/signin`, {
        method: 'POST',
        credentials: 'include', // receive the httpOnly "token" cookie
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Sign-in failed.');
      localStorage.setItem('token', data.token);
      onSuccess?.(data.user);
    } catch (e) {
      setServerError(e.message);
    }
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit(submit)} noValidate style={{ display: 'grid', gap: 12, maxWidth: 360 }}>
      <h2>Sign in</h2>

      <label>
        Email
        <input
          type="email"
          autoComplete="email"
          {...register('email', {
            required: 'Enter your email.',
            pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' },
          })}
        />
        {errors.email && <small style={{ color: '#b3261e' }}>{errors.email.message}</small>}
      </label>

      <label>
        Password
        <input
          type="password"
          autoComplete="current-password"
          {...register('password', { required: 'Enter your password.' })}
        />
        {errors.password && <small style={{ color: '#b3261e' }}>{errors.password.message}</small>}
      </label>

      {serverError && <p style={{ color: '#b3261e', margin: 0 }}>{serverError}</p>}

      <button disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}