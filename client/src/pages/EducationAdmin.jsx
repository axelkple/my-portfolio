import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext.jsx';
import {
  createEducation,
  getEducations,
  updateEducation,
  deleteEducation,
  deleteAllEducations,
} from '../services/educationService.js';
import '../styles/contacts-admin.css';

const EMPTY = {
  title: '',
  firstname: '',
  lastname: '',
  email: '',
  completion: '',
  description: '',
};

export default function Education() {
  const { isAdmin } = useAuth();
  const [educations, setEducations] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: EMPTY });

  const load = async () => {
    try {
      const list = await getEducations();
      if (!Array.isArray(list)) throw new Error('Unexpected response from the server.');
      setEducations(list);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // CREATE or UPDATE (admin)
  const submit = async (values) => {
    setError('');
    setNotice('');
    try {
      const payload = {
        ...values,
        completion: values.completion || undefined,
      };

      if (editingId) {
        const updated = await updateEducation(editingId, payload);
        setEducations((prev) => prev.map((e) => (e._id === editingId ? updated : e)));
        setNotice('Education updated.');
      } else {
        const created = await createEducation(payload);
        setEducations((prev) => [created, ...prev]);
        setNotice('Education created.');
      }
      cancelEdit();
    } catch (e) {
      setError(e.message);
    }
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setNotice('');
    reset({
      title: item.title ?? '',
      firstname: item.firstname ?? '',
      lastname: item.lastname ?? '',
      email: item.email ?? '',
      completion: item.completion ? item.completion.slice(0, 10) : '',
      description: item.description ?? '',
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    reset(EMPTY);
  };

  // DELETE one (admin)
  const remove = async (id) => {
    if (!window.confirm('Delete this education?')) return;
    setError('');
    setNotice('');
    try {
      await deleteEducation(id);
      setEducations((prev) => prev.filter((e) => e._id !== id));
      if (editingId === id) cancelEdit();
      setNotice('Education deleted.');
    } catch (e) {
      setError(e.message);
    }
  };

  // DELETE all (admin)
  const removeAll = async () => {
    if (!window.confirm('Delete ALL education entries? This cannot be undone.')) return;
    setError('');
    setNotice('');
    try {
      await deleteAllEducations();
      setEducations([]);
      cancelEdit();
      setNotice('All education entries deleted.');
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <section className="section page-top contacts-admin">
      <h2>Education</h2>

      {isAdmin && (
        <form className="contact-crud-form" onSubmit={handleSubmit(submit)} noValidate>
          <h3>{editingId ? 'Edit education' : 'New education'}</h3>

          <label>
            Title
            <input
              type="text"
              aria-invalid={!!errors.title}
              {...register('title', { required: 'Enter the title.' })}
            />
            {errors.title && <small className="field-error">{errors.title.message}</small>}
          </label>

          <label>
            First name
            <input
              type="text"
              autoComplete="given-name"
              aria-invalid={!!errors.firstname}
              {...register('firstname', { required: 'Enter the first name.' })}
            />
            {errors.firstname && <small className="field-error">{errors.firstname.message}</small>}
          </label>

          <label>
            Last name
            <input
              type="text"
              autoComplete="family-name"
              aria-invalid={!!errors.lastname}
              {...register('lastname', { required: 'Enter the last name.' })}
            />
            {errors.lastname && <small className="field-error">{errors.lastname.message}</small>}
          </label>

          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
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
              aria-invalid={!!errors.description}
              {...register('description', {
                maxLength: { value: 500, message: 'Use at most 500 characters.' },
              })}
            />
            {errors.description && (
              <small className="field-error">{errors.description.message}</small>
            )}
          </label>

          <div className="form-actions">
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : editingId ? 'Update' : 'Create'}
            </button>
            {editingId && (
              <button type="button" className="secondary" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="notice" role="status">{notice}</p>}

      <div className="list-header">
        <h3>All education ({educations.length})</h3>
        {isAdmin && educations.length > 0 && (
          <button type="button" className="danger" onClick={removeAll}>
            Delete all
          </button>
        )}
      </div>

      {loading ? (
        <p>Loading…</p>
      ) : educations.length === 0 ? (
        <p>No education yet.</p>
      ) : (
        <ul className="contact-list">
          {educations.map((item) => (
            <li key={item._id}>
              <div>
                <strong>{item.program}</strong> <span>{item.school}</span>
                {item.description && <p>{item.description}</p>}
                <small>
                  {item.startYear} – {item.endYear || 'Present'}
                </small>
              </div>

              {isAdmin && (
                <div className="row-actions">
                  <button type="button" className="secondary" onClick={() => startEdit(item)}>
                    Edit
                  </button>
                  <button type="button" className="danger" onClick={() => remove(item._id)}>
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}