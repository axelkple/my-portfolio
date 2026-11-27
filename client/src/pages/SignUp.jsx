import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SignUp({ onSuccess }) {
  const [serverError, setServerError] = useState('');
  const navigate = useNavigate();
  const { register: registerUser } = useAuth(); // "register" est déjà pris par react-hook-form
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { name: '', email: '', password: '', confirm: '' },
  });

  const submit = async ({ name, email, password }) => {
    setServerError('');
    try {
      const data = await registerUser({ name, email, password }); // met à jour le contexte
      onSuccess?.(data.user);
      navigate('/');
    } catch (e) {
      setServerError(e.message);
    }
  };

  return (
    <form className="signup-form" onSubmit={handleSubmit(submit)} noValidate>
      <h2>Create an account</h2>

      <label>
        Full name
        <input autoComplete="name" {...register('name', { required: 'Enter your name.' })} />
        {errors.name && <small className="field-error">{errors.name.message}</small>}
      </label>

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
          autoComplete="new-password"
          {...register('password', {
            required: 'Choose a password.',
            minLength: { value: 6, message: 'Use at least 6 characters.' },
          })}
        />
        {errors.password && <small className="field-error">{errors.password.message}</small>}
      </label>

      <label>
        Confirm password
        <input
          type="password"
          autoComplete="new-password"
          {...register('confirm', {
            required: 'Re-enter your password.',
            validate: (v) => v === getValues('password') || 'Passwords do not match.',
          })}
        />
        {errors.confirm && <small className="field-error">{errors.confirm.message}</small>}
      </label>

      {serverError && <p className="form-error">{serverError}</p>}

      <button disabled={isSubmitting}>{isSubmitting ? 'Creating account…' : 'Sign up'}</button>
    </form>
  );
}