import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { createContact } from '../services/contactService';

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { name: '', email: '', message: '' },
  });

  const submit = async (values) => {
    setServerError('');
    setSent(false);
    try {
      await createContact(values); // one call only
      setSent(true);
      reset();
    } catch (e) {
      setServerError(e.message);
    }
  };

  return (
    <section className="section page-top">
      <h2>Contact</h2>
      <p className="contact-text">
        Have a project or a role in mind? Send me a message and I'll reply within two days.
      </p>

      <form className="contact-form" onSubmit={handleSubmit(submit)} noValidate>
        <label>
          Name
          <input
            type="text"
            autoComplete="name"
            aria-invalid={!!errors.name}
            {...register('name', { required: 'Enter your name.' })}
          />
          {errors.name && <small className="field-error">{errors.name.message}</small>}
        </label>

        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            aria-invalid={!!errors.email}
            {...register('email', {
              required: 'Enter your email.',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' },
            })}
          />
          {errors.email && <small className="field-error">{errors.email.message}</small>}
        </label>

        <label>
          Message
          <textarea
            rows="5"
            aria-invalid={!!errors.message}
            {...register('message', {
              required: 'Write a message.',
              minLength: { value: 10, message: 'Use at least 10 characters.' },
            })}
          />
          {errors.message && <small className="field-error">{errors.message.message}</small>}
        </label>

        {serverError && <p className="form-error" role="alert">{serverError}</p>}
        {sent && <p className="notice" role="status">Thanks! Your message has been sent.</p>}

        <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Send message'}
        </button>
      </form>
    </section>
  );
}