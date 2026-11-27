import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { createEducation } from '../services/portofolioServices';

export default function EducationForm({ onSuccess }) {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: '',
      firstname: '',
      lastname: '',
      email: '',
      completion: '',
      description: '',
    },
  });

  const submit = async (values) => {
    setServerError('');
    setSent(false);
    try {
      const payload = {
        ...values,
        completion: values.completion || undefined, // don't send an empty date
      };
      const created = await createEducation(payload);
      setSent(true);
      reset();
      onSuccess?.(created);
    } catch (e) {
      setServerError(e.message);
    }
  };

  return (
    <form className="education-form" onSubmit={handleSubmit(submit)} noValidate>
      <h2>Add education</h2>

      <label>
        Title
        <input
          type="text"
          {...register('title', { required: 'Enter the title.' })}
        />
        {errors.title && <small className="field-error">{errors.title.message}</small>}
      </label>

      <label>
        First name
        <input
          type="text"
          autoComplete="given-name"
          {...register('firstname', { required: 'Enter the first name.' })}
        />
        {errors.firstname && <small className="field-error">{errors.firstname.message}</small>}
      </label>

      <label>
        Last name
        <input
          type="text"
          autoComplete="family-name"
          {...register('lastname', { required: 'Enter the last name.' })}
        />
        {errors.lastname && <small className="field-error">{errors.lastname.message}</small>}
      </label>

      <label>
        Email
        <input
          type="email"
          autoComplete="email"
          {...register('email', {
            required: 'Enter the email.',
            pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' },
          })}
        />
        {errors.email && <small className="field-error">{errors.email.message}</small>}
      </label>

      <label>
        Completion date
        <input type="date" {...register('completion')} />
      </label>

      <label>
        Description
        <textarea
          rows="4"
          {...register('description', {
            maxLength: { value: 500, message: 'Use at most 500 characters.' },
          })}
        />
        {errors.description && <small className="field-error">{errors.description.message}</small>}
      </label>

      {serverError && <p className="form-error" role="alert">{serverError}</p>}
      {sent && <p className="notice" role="status">Education saved.</p>}

      <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : 'Save'}
      </button>
    </form>
  );
}