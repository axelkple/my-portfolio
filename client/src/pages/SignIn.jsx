import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SignIn({ onSuccess }) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const submit = async ({ email, password }) => {
    setServerError('');
    try {
      const data = await login({ email, password }); 
      onSuccess?.(data.user);
      navigate(data.user.role === 'admin' ? '/contacts-admin' : '/');
    } catch (e) {
      setServerError(e.message);
    }
  };

  return (
    <form className="signin-form" onSubmit={handleSubmit(submit)} noValidate>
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
        {errors.email && <small className="field-error">{errors.email.message}</small>}
      </label>

      <label>
        Password
        <input
          type="password"
          autoComplete="current-password"
          {...register('password', { required: 'Enter your password.' })}
        />
        {errors.password && <small className="field-error">{errors.password.message}</small>}
      </label>

      {serverError && <p className="form-error">{serverError}</p>}

      <button disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : 'Sign in'}</button>

      <p className="auth-switch">
        Don&apos;t have an account? <Link to="/signup">Sign up</Link>
      </p>
    </form>
  );
}