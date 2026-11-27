import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext.jsx';
import {
  createContact,
  getContacts,
  updateContact,
  deleteContact,
  deleteAllContacts,
} from '../services/contactService';
import '../styles/contacts-admin.css';

const EMPTY = { name: '', email: '', message: '' };

export default function ContactsAdmin() {
  const { isAdmin } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [editingId, setEditingId] = useState(null); // null = create mode
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: EMPTY });

  // READ (admin et user)
  const load = async () => {
    try {
      setContacts(await getContacts());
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
      if (editingId) {
        const updated = await updateContact(editingId, values);
        setContacts((prev) => prev.map((c) => (c._id === editingId ? updated : c)));
        setNotice('Contact updated.');
      } else {
        const created = await createContact(values);
        setContacts((prev) => [created, ...prev]);
        setNotice('Contact created.');
      }
      cancelEdit();
    } catch (e) {
      setError(e.message);
    }
  };

  const startEdit = (c) => {
    setEditingId(c._id);
    setNotice('');
    reset({ name: c.name, email: c.email, message: c.message });
  };

  const cancelEdit = () => {
    setEditingId(null);
    reset(EMPTY);
  };

  // DELETE one (admin)
  const remove = async (id) => {
    if (!window.confirm('Delete this contact?')) return;
    setError('');
    try {
      await deleteContact(id);
      setContacts((prev) => prev.filter((c) => c._id !== id));
      if (editingId === id) cancelEdit();
      setNotice('Contact deleted.');
    } catch (e) {
      setError(e.message);
    }
  };

  // DELETE all (admin)
  const removeAll = async () => {
    if (!window.confirm('Delete ALL contacts? This cannot be undone.')) return;
    setError('');
    try {
      await deleteAllContacts();
      setContacts([]);
      cancelEdit();
      setNotice('All contacts deleted.');
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <section className="section page-top contacts-admin">
      <h2>Contacts</h2>

      {/* Formulaire Create / Update : admin seulement */}
      {isAdmin && (
        <form className="contact-crud-form" onSubmit={handleSubmit(submit)} noValidate>
          <h3>{editingId ? 'Edit contact' : 'New contact'}</h3>

          <label>
            Name
            <input
              type="text"
              aria-invalid={!!errors.name}
              {...register('name', { required: 'Enter a name.' })}
            />
            {errors.name && <small className="field-error">{errors.name.message}</small>}
          </label>

          <label>
            Email
            <input
              type="email"
              aria-invalid={!!errors.email}
              {...register('email', {
                required: 'Enter an email.',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' },
              })}
            />
            {errors.email && <small className="field-error">{errors.email.message}</small>}
          </label>

          <label>
            Message
            <textarea
              rows="4"
              aria-invalid={!!errors.message}
              {...register('message', {
                required: 'Write a message.',
                minLength: { value: 10, message: 'Use at least 10 characters.' },
              })}
            />
            {errors.message && <small className="field-error">{errors.message.message}</small>}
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

      {/* Messages visibles par tous (erreurs de chargement incluses) */}
      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="notice" role="status">{notice}</p>}

      <div className="list-header">
        <h3>All contacts ({contacts.length})</h3>
        {isAdmin && contacts.length > 0 && (
          <button type="button" className="danger" onClick={removeAll}>
            Delete all
          </button>
        )}
      </div>

      {loading ? (
        <p>Loading…</p>
      ) : contacts.length === 0 ? (
        <p>No contacts yet.</p>
      ) : (
        <ul className="contact-list">
          {contacts.map((c) => (
            <li key={c._id}>
              <div>
                <strong>{c.name}</strong> <span>{c.email}</span>
                <p>{c.message}</p>
                <small>{new Date(c.createdAt).toLocaleString()}</small>
              </div>

              {/* Edit / Delete : admin seulement */}
              {isAdmin && (
                <div className="row-actions">
                  <button type="button" className="secondary" onClick={() => startEdit(c)}>
                    Edit
                  </button>
                  <button type="button" className="danger" onClick={() => remove(c._id)}>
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